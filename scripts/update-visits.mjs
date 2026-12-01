/**
 * Trae las visitas reales desde GoatCounter y las guarda en data/visits.json.
 *
 * Variables de entorno:
 *   GOATCOUNTER_CODE   subdominio de la cuenta (https://<code>.goatcounter.com)
 *   GOATCOUNTER_TOKEN  token de API con permiso de lectura
 *
 * Sin ellas no se toca el archivo: el sitio muestra su último dato guardado
 * o el estado vacío, nunca cifras inventadas.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CODE = (process.env.GOATCOUNTER_CODE || '').trim();
const TOKEN = (process.env.GOATCOUNTER_TOKEN || '').trim();
const FILE = resolve('data/visits.json');

if (!CODE || !TOKEN) {
  console.log('Sin GOATCOUNTER_CODE/GOATCOUNTER_TOKEN: se conserva el último dato guardado.');
  process.exit(0);
}
if (!/^[a-z0-9-]+$/i.test(CODE)) throw new Error('GOATCOUNTER_CODE inválido');

const BASE = `https://${CODE}.goatcounter.com/api/v0`;
const headers = { Authorization: `Bearer ${TOKEN}` };

async function get(path) {
  const url = BASE + path;
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status} (URL: ${url})`);
  return res.json();
}

const today = new Date();
// GoatCounter API v0 espera fechas en formato completo ISO con hora en UTC.
// Ejemplo: "2025-10-27T00:00:00.000Z". Usamos el string completo en lugar de solo la fecha.
const isoFull = (d) => d.toISOString(); // "2026-12-01T00:00:00.000Z" (o la hora actual)
const start = isoFull(new Date(today.getTime() - 400 * 86400_000));
const end = isoFull(today);

// Intentamos total primero, luego hits. Si total falla, usamos hits para obtener datos.
// Esto evita que todo el script falle si un endpoint está temporalmente indisponible.
let totalData = null;
let hitsData = null;

try {
  totalData = await get(`/stats/total?start=${start}&end=${end}`);
} catch (e) {
  console.warn('No se pudo obtener /stats/total, intentando /stats/hits:', e.message);
}

try {
  hitsData = await get(`/stats/hits?start=${start}&end=${end}&limit=100000`);
} catch (e) {
  console.warn('No se pudo obtener /stats/hits, usando datos vacíos:', e.message);
}

// Procesar datos obtenidos
const hits = hitsData || { hits: [] };
const total = totalData || { total: [] };

// Obtener días de la respuesta total (o vacíos si total falló)
let dayRows = [];
if (total.total && Array.isArray(total.total)) {
  dayRows = total.total;
} else if (hits.hits && Array.isArray(hits.hits)) {
  // Si total falló, usamos hits para obtener datos de días
  dayRows = hits.hits;
}

// Extraer días y contar por idioma
let es = 0;
let en = 0;
const processedDays = [];

if (Array.isArray(dayRows)) {
  for (const row of dayRows) {
    const path = String(row.path_name || row.path || '');
    const count = Number(row.count) || 0;
    const date = row.day || row.date || '';

    if (path === '/en/' || path.startsWith('/en/')) {
      en += count;
    } else {
      es += count;
    }

    if (date && typeof date === 'string') {
      processedDays.push({ date, count });
    }
  }
}

// Ordenar días de la más antigua a la más reciente
processedDays.sort((a, b) => a.date.localeCompare(b.date));

// Calcular total y días con conteo
const days = processedDays
  .filter((d) => d && typeof d.date === 'string')
  .map((d) => ({ date: d.date, count: d.count || 0 }))
  .sort((a, b) => a.date.localeCompare(b.date));

const sum = days.reduce((a, b) => a + b.count, 0);

// Determinar firstDay
const firstDay = days.find((d) => d.count > 0)?.date ?? null;

const byLang = es + en > 0 ? { es, en } : null;

const data = {
  total: sum,
  updated: new Date().toISOString(),
  firstDay: firstDay,
  byLang,
  days,
  $comment: 'Lo actualiza scripts/update-visits.mjs con la API de GoatCounter. El build solo lee este archivo.',
};

// Si cambió, se guarda; si no, el archivo queda igual y el build es reproducible.
const previous = (() => {
  try { return JSON.parse(readFileSync(FILE, 'utf-8')); } catch { return null; }
})();
const same = previous
  && previous.total === data.total
  && previous.firstDay === data.firstDay
  && JSON.stringify(previous.days) === JSON.stringify(data.days)
  && JSON.stringify(previous.byLang) === JSON.stringify(data.byLang);

if (!same) writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`Visitas: ${sum} totales, ${days.length} días, ES ${es} / EN ${en}.${same ? ' (sin cambios)' : ''}`);