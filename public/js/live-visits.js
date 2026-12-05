/* Live Visits — panel de visitas en vivo desde GoatCounter.
   IIFE, vanilla ES5, sin dependencias. Actualiza el panel #metricas cada 60 s
   cuando la pestaña está visible; sin token el script ni se carga. */
(function () {
  'use strict';

  var configEl = document.getElementById('visits-live-config');
  if (!configEl) return;

  var config;
  try { config = JSON.parse(configEl.textContent); } catch (e) { return; }
  var base = config.endpoint; // .../api/v0/stats/total
  var token = config.token;
  var locale = config.locale || 'es-PE';

  var liveUpdating = config.liveUpdating || 'Actualizando...';
  var liveOk = config.liveOk || 'En vivo';
  var liveOffline = config.liveOffline || 'Sin conexión';
  var liveUnavailable = config.liveUnavailable || 'No disponible';

  var section = document.getElementById('metricas');
  if (!section) return;
  var panel = section.querySelector('.pjpanel');
  var totalEl = section.querySelector('.metrics-kpis-3 > div:nth-child(1) dd');
  var last30El = section.querySelector('.metrics-kpis-3 > div:nth-child(2) dd');
  var pctEsEl = section.querySelector('.kpi-lang .lang-num');
  var pctEnEl = section.querySelector('.kpi-lang .lang-num--en');
  var barEsEl = section.querySelector('.lang-bar-es');
  var chartEl = document.getElementById('panel-visitas');
  var cols = chartEl ? chartEl.querySelectorAll('.barchart-col') : [];
  var rows = chartEl ? chartEl.querySelectorAll('.barchart-table tbody tr') : [];

  var statusEl = section.querySelector('.live-status');
  if (!statusEl) {
    statusEl = document.createElement('p');
    statusEl.className = 'live-status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    var dot = document.createElement('span');
    dot.className = 'live-dot';
    dot.setAttribute('aria-hidden', 'true');
    statusEl.appendChild(dot);
    statusEl.appendChild(document.createTextNode(''));
    if (panel) {
      var head = panel.querySelector('.pjpanel-head');
      if (head && head.nextSibling) panel.insertBefore(statusEl, head.nextSibling);
      else panel.insertBefore(statusEl, panel.firstChild);
    }
  }

  function fmt(n) { return new Intl.NumberFormat(locale).format(n); }
  function clock() {
    try {
      return new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }
  function setStatus(text, state) {
    if (!statusEl) return;
    statusEl.lastChild.nodeValue = text;
    statusEl.setAttribute('data-state', state || 'ok');
  }

  var cache = null;
  var failures = 0;
  var timer = null;

  function iso(d) { return d.toISOString().replace(/\.\d{3}Z$/, 'Z'); }

  function request(url) {
    return fetch(url, {
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined
    }).then(function (res) {
      if (res.status === 401 || res.status === 403) {
        var err = new Error('auth'); err.auth = true; throw err;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function paint() {
    if (!cache) return;
    if (totalEl) totalEl.textContent = fmt(cache.total);
    if (last30El) last30El.textContent = fmt(cache.last30);
    if (cache.pctEs !== null) {
      if (pctEsEl) pctEsEl.textContent = cache.pctEs + '% ' + (config.langEs || 'Español');
      if (pctEnEl) pctEnEl.textContent = (100 - cache.pctEs) + '% ' + (config.langEn || 'Inglés');
      if (barEsEl) barEsEl.style.setProperty('--w', cache.pctEs + '%');
    }

    var days = cache.days;
    if (!chartEl || !cols.length || !days.length) return;
    // Alinear los últimos 30 días con las 30 columnas (más antigua → más nueva).
    var window = days.slice(-cols.length);
    var max = 1;
    for (var k = 0; k < window.length; k++) if (window[k].count > max) max = window[k].count;
    var offset = cols.length - window.length;

    for (var i = 0; i < cols.length; i++) {
      var col = cols[i];
      var day = window[i - offset];
      var val = day ? day.count : 0;
      var bar = col.querySelector('.barchart-bar');
      if (bar) bar.style.setProperty('--h', Math.round((val / max) * 100) + '%');
      // Las etiquetas de fecha del eje no se tocan: las puso el build.
      var valueEl = col.querySelector('.barchart-value');
      if (valueEl) valueEl.textContent = fmt(val);
    }

    // Tabla: solo la celda de valor; la fecha la puso el build.
    for (var j = 0; j < rows.length; j++) {
      var d = days[days.length - rows.length + j];
      var cells = rows[j].querySelectorAll('td');
      if (d && cells.length > 1) cells[1].textContent = fmt(d.count);
    }
  }

  function run() {
    if (navigator.onLine === false) { setStatus(liveOffline, 'offline'); return; }
    setStatus(liveUpdating, 'updating');

    var end = new Date();
    var start = new Date(end.getTime() - 400 * 86400000);
    var range = '?start=' + encodeURIComponent(iso(start)) + '&end=' + encodeURIComponent(iso(end));
    var hitsParams = range + '&limit=100&group=day';

    Promise.all([
      request(base + range),
      request(base.replace('/stats/total', '/stats/hits') + hitsParams).catch(function () { return null; })
    ]).then(function (out) {
      var totalData = out[0] || {};
      var hitsData = out[1];

      var days = Array.isArray(totalData.stats) ? totalData.stats.map(function (r) {
        return { date: String(r.day || ''), count: Number(r.daily) || 0 };
      }).filter(function (d) { return d.date; }) : [];

      var last30 = 0;
      for (var i = Math.max(0, days.length - 30); i < days.length; i++) last30 += days[i].count;

      var pctEs = null;
      if (hitsData && Array.isArray(hitsData.hits)) {
        var es = 0, en = 0;
        for (var h = 0; h < hitsData.hits.length; h++) {
          var path = String(hitsData.hits[h].path || '');
          var n = Number(hitsData.hits[h].count) || 0;
          if (path === '/en' || path.indexOf('/en/') === 0) en += n; else es += n;
        }
        if (es + en > 0) pctEs = Math.round((es / (es + en)) * 100);
      }

      cache = {
        total: Number(totalData.total) || days.reduce(function (a, d) { return a + d.count; }, 0),
        last30: last30,
        pctEs: pctEs,
        days: days
      };
      failures = 0;
      paint();
      setStatus(liveOk + ' · ' + clock(), 'ok');
      try {
        sessionStorage.setItem('visits-live-cache-v1', JSON.stringify({ ts: Date.now(), data: cache }));
      } catch (e) {}
    }).catch(function (err) {
      if (err && err.auth) {
        setStatus(liveUnavailable, 'offline');
        clearInterval(timer); timer = null;
        return;
      }
      failures++;
      setStatus(liveOffline, 'offline');
      if (failures >= 3) { clearInterval(timer); timer = null; }
    });
  }

  // Pintar al instante si hay una respuesta de los últimos 45 s.
  try {
    var saved = JSON.parse(sessionStorage.getItem('visits-live-cache-v1') || 'null');
    if (saved && saved.data && Date.now() - saved.ts < 45000) { cache = saved.data; paint(); }
  } catch (e) {}

  timer = setInterval(function () {
    if (!document.hidden) run();
  }, 60000);

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) run();
  });

  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run);

  window.liveVisits = { refresh: run };
})();
