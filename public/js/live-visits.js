/* Live Visits — panel de visitas en vivo desde GoatCounter
   IIFE, vanilla ES5, sin dependencias, estilo main.js.
   Actualiza el panel #metricas cada 60 s cuando la pestaña es visible.
*/
(function () {
  'use strict';

  // --- Configuración desde el JSON inyectado por Astro ---
  var configEl = document.getElementById('visits-live-config');
  if (!configEl) return; // nothing to do

  var config = JSON.parse(configEl.textContent);
  var baseEndpoint = config.endpoint;
  var token = config.token;
  var locale = config.locale; // 'es-PE' o 'en-US'

  // Traducciones (mismo orden que metricsPanel)
  var liveUpdating = config.liveUpdating || 'Updating...';
  var liveOk = config.liveOk || 'Live';
  var liveUpdatedTemplate = config.liveUpdated || 'Updated at {time}';
  var liveOffline = config.liveOffline || 'Offline';
  var liveUnavailable = config.liveUnavailable || 'Unavailable';

  // Elementos del DOM del panel de métricas
  var metricsSection = document.getElementById('metricas');
  if (!metricsSection) return;

  var kpiTotalEl = metricsSection.querySelector('.pjpanel-kpis .metrics-kpis-3 div:first-child dd');
  var kpiLast30El = metricsSection.querySelector('.pjpanel-kpis .metrics-kpis-3 div:nth-child(2) dd');
  var kpiPctEsEl = metricsSection.querySelector('.kpi-lang .lang-num');
  var kpiPctEnEl = metricsSection.querySelector('.kpi-lang .lang-num--en');
  var langBarEsEl = metricsSection.querySelector('.lang-bar .lang-bar-es');
  var barChartEl = metricsSection.querySelector('.barchart');
  var statusEl = metricsSection.querySelector('[role="status"]');
  var detailsEl = barChartEl ? barChartEl.querySelector('.barchart-table') : null;

  // Estado interno
  var cache = null; // { total, last30, pctEs, days, firstDay, updated }
  var failureCount = 0;
  var pollingInterval = null;
  var isHidden = false;

  // Contenedores del gráfico (30 columnas existentes)
  var cols = null;
  var maxValue = 1; // para calcular --h%

  // Inicializar colecciones de columnas después de un micro-tick
  function initCols() {
    cols = document.querySelectorAll('#panel-visitas .barchart-col');
    // Recalcular máximo de los datos actuales (del build o del cache)
    if (cache && cache.days) {
      var max = 0;
      cache.days.forEach(function (d) { if (d.count > max) max = d.count; });
      maxValue = max || 1;
    } else {
      maxValue = 1;
    }
  }

  // Formatear número con Intl
  function formatNumber(num) {
    return new Intl.NumberFormat(locale).format(num);
  }

  // Formetear tiempo HH:MM en UTC
  function formatTime(isoString) {
    if (!isoString) return '';
    var d = new Date(isoString);
    var h = ('0' + d.getUTCHours()).slice(-2);
    var m = ('0' + d.getUTCMinutes()).slice(-2);
    return h + ':' + m;
  }

  // Actualizar KPIs principales
  function updateKpis() {
    if (!cache) return;
    if (kpiTotalEl) kpiTotalEl.textContent = formatNumber(cache.total);
    if (kpiLast30El) kpiLast30El.textContent = formatNumber(cache.last30);
    // Porcentaje ES/EN
    if (kpiPctEsEl) kpiPctEsEl.textContent = cache.pctEs === null ? '' : cache.pctEs;
    if (kpiPctEnEl) kpiPctEnEl.textContent = cache.pctEs !== null ? (100 - cache.pctEs) : '';
    // Barra de idioma
    if (langBarEsEl) langBarEsEl.style.width = (cache.pctEs !== null ? cache.pctEs : 0) + '%';
  }

  // Actualizar gráfico: 30 columnas reutilizadas
  function updateBarChart() {
    if (!cols || !cache || !cache.days) return;

    // Llenar valores en las 30 columnas (huecos a 0)
    for (var i = 0; i < 30; i++) {
      var day = cache.days[i];
      var val = day ? day.count : 0;
      var col = cols[i];
      if (col) {
        // Actualizar valor (solo donde ya había etiqueta; conservar regla de etiquetado)
        var valSpan = col.querySelector('.barchart-value');
        if (valSpan) {
          valSpan.textContent = formatNumber(val);
        }
        // Actualizar barra height
        var pct = (val / maxValue) * 100;
        var bar = col.querySelector('.barchart-bar');
        if (bar) bar.style.height = pct + '%';
        // Etiqueta bajo la barra (regla: cada ~5 días, siempre el último)
        var labelSpan = col.querySelector('.barchart-label');
        if (labelSpan) {
          // Simular la regla del build: etiqueta cada ~5 días (y siempre el último i===29)
          var show = (i === 29) || (i % 5 === 0);
          labelSpan.textContent = show ? formatNumber(val) : '';
          labelSpan.style.display = 'block';
        }
        // Asegurar_display none para los que no deben tener label
        if (labelSpan && !show) labelSpan.style.display = 'none';
      }
    }

    // Actualizar aria-label del contenedor principal
    var ariaText = 'Visitas por día';
    if (cache.total && cache.total > 0) {
      ariaText = cache.total + ' ' + locale + ' visits per day';
    }
    var barchartEl = document.getElementById('panel-visitas');
    if (barchartEl) barchartEl.setAttribute('aria-label', ariaText);

    // Actualizar tabla detalles
    if (detailsEl) {
      var rows = detailsEl.querySelectorAll('tbody tr');
      // Llenar filas con datos de los últimos días
      var daysToShow = cache.days.slice(0, 30);
      rows.forEach(function (row, idx) {
        if (daysToShow[idx]) {
          row.querySelector('td:first-child') ? row.querySelector('td:first-child').textContent = daysToShow[idx].date.slice(5) : '';
          row.querySelectorAll('td')[1] ? row.querySelectorAll('td')[1].textContent = formatNumber(daysToShow[idx].count) : '';
        }
      });
    }
  }

  // Actualizar estado visible
  function updateStatus(message, isError) {
    if (!statusEl) {
      // Crear elemento de estado si no existe
      statusEl = document.createElement('div');
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');
      statusEl.className = 'live-status';
      metricsSection.insertBefore(statusEl, metricsSection.firstElementChild);
    }
    statusEl.textContent = message;
    if (isError) statusEl.classList.add('live-status--offline');
    else statusEl.classList.remove('live-status--offline');
  }

  // Fetch datos de GoatCounter
  function fetchStats() {
    if (navigator.onLine === false) {
      updateStatus(liveOffline, true);
      return null;
    }

    var abort = new AbortController();
    var timeoutId = setTimeout(function () { abort.abort(); }, 10000);

    return fetch(baseEndpoint + '?start=' + new Date().toISOString().slice(0, 10) + 'T00:00:00Z' + '&end=' + new Date().toISOString().slice(0, 10) + 'T23:59:59Z', {
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
      signal: abort.signal
    })
    .then(function (res) {
      clearTimeout(timeoutId);
      if (!res.ok) {
        var text = res.statusText || '';
        if (res.status === 401 || res.status === 403) {
          updateStatus(liveUnavailable, true);
          failureCount++;
          if (failureCount >= 2) {
            clearInterval(pollingInterval);
            pollingInterval = null;
            updateStatus(liveOffline, true);
          }
          return null;
        }
        throw new Error('HTTP ' + res.status);
      }
      return res.json();
    })
    .then(function (data) {
      failureCount = 0; // reset failures on success

      // /stats/total
      var total = 0;
      var days = [];
      var pctEs = null;
      var firstDay = null;
      var last30 = 0;

      if (data && data.total !== undefined) {
        total = Number(data.total);
      }
      // Si no viene total, intentar sumar daily de stats
      if (!total && data && data.stats && Array.isArray(data.stats)) {
        var sums = data.stats.reduce(function (sum, r) { return sum + (Number(r.daily) || 0); }, 0);
        total = sums;
      }

      // Daily series: stats[].daily
      if (data && data.stats && Array.isArray(data.stats)) {
        days = data.stats.map(function (r) { return { date: r.day, count: Number(r.daily) || 0 }; });
      }

      // Reparto ES/EN desde hits
      var es = 0, en = 0;
      if (data && data.hits && Array.isArray(data.hits)) {
        for (var _i = 0; _i < data.hits.length; _i++) {
          var path = String(data.hits[_i].path || '');
          var count = Number(data.hits[_i].count) || 0;
          if (path === '/en' || path.startsWith('/en/')) en += count;
          else es += count;
        }
      }
      if (es + en > 0) pctEs = Math.round((es / (es + en)) * 100);

      // firstDay: primer día con count > 0
      if (days && days.length > 0) {
        var firstWithData = days.find(function (d) { return d.count > 0; });
        firstDay = firstWithData ? firstWithData.date : null;
      }

      // últimos 30 días sumando
      if (days && days.length > 0) {
        var _last30 = 0;
        for (var _j = 0; _j < Math.min(days.length, 30); _j++) {
          _last30 += days[_j].count;
        }
        last30 = _last30;
      }

      return {
        total: total,
        last30: last30,
        pctEs: pctEs,
        days: days,
        firstDay: firstDay,
        updated: new Date().toISOString()
      };
    })
    .catch(function (err) {
      clearTimeout(timeoutId);
      // 401/403: parar definitivamente
      if (err && err.message && (err.message.includes('HTTP 401') || err.message.includes('HTTP 403'))) {
        failureCount = 99; // marker para parar
        updateStatus(liveUnavailable, true);
        if (pollingInterval) {
          clearInterval(pollingInterval);
          pollingInterval = null;
        }
        return null;
      }
      // Otro error: contar fallos
      failureCount++;
      if (failureCount >= 2) {
        updateStatus(liveOffline, true);
        if (pollingInterval) {
          clearInterval(pollingInterval);
          pollingInterval = null;
        }
      }
      return null;
    });
  }

  // Ejecutar una petición y actualizar DOM
  function runCycle() {
    updateStatus(liveUpdating, false);
    return fetchStats().then(function (data) {
      if (!data) return; // error o sin token

      // Guardar en cache
      cache = data;

      // Actualizar KPIs
      updateKpis();

      // Actualizar gráfico
      updateBarChart();

      // Actualizar estado "En vivo · actualizado HH:MM"
      var updatedStr = liveOk + ' · ' + formatTime(cache.updated);
      updateStatus(updatedStr, false);
    });
  }

  // --- Cycling y polling ---

  // Primera ejecución después de window.load + requestIdleCallback
  function startFirstCycle() {
    if (window.requestIdleCallback) {
      window.requestIdleCallback(function () { setTimeout(runCycle, 200); });
    } else {
      setTimeout(runCycle, 1200);
    }
  }

  // Polling cada 60 s
  function startPolling() {
    if (pollingInterval) clearInterval(pollingInterval);
    pollingInterval = setInterval(function () {
      if (!isHidden) runCycle();
    }, 60000);
  }

  // Visibility change handling
  document.addEventListener('visibilitychange', function () {
    isHidden = document.hidden;
    if (!isHidden && pollingInterval) {
      // Reanudar y refrescar al volver a primer plano
      runCycle();
    }
  });

  // --- Init ---

  // Cache sessionStorage por navegar / /en/
  try {
    var cached = sessionStorage.getItem('visits-live-cache-v1');
    if (cached) {
      var now = Date.now();
      var meta = JSON.parse(cached);
      if (now - meta.ts < 45000) {
        cache = meta.data;
        // Aplicar inmediatamente sin hacer petición
        updateKpis();
        updateBarChart();
        var updatedStr = liveOk + ' · ' + formatTime(cache.updated);
        updateStatus(updatedStr, false);
      }
    }
  } catch (e) {}

  // Empezar después de load
  window.addEventListener('load', function () {
    initCols();
    startFirstCycle();
    startPolling();
  });

  // Exposición mínima para pruebas (opcional)
  window.liveVisits = { updateStatus: updateStatus, refresh: runCycle };

})();
