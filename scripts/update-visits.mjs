/**
 * Trae las visitas reales desde GoatCounter y las guarda en data/visits.json.
 *
 * Variables de entorno:
 *   GOATCOUNTER_CODE   subdominio de la cuenta (https://<code>.goatcounter.com)
 *   GOATCOUNTER_TOKEN  token de API con permiso de lectura
 *
 * Sin ellas, o si la API falla, no se toca el archivo: el sitio muestra su
 * último dato guardado o el estado vacío, nunca cifras inventadas.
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
if (!/^[a-z0-9-]+$/i.test(CODE)) {
  console.warn('GOATCOUNTER_CODE inválido: se conserva el último dato guardado.');
  process.exit(0);
}

const BASE = `https://${CODE}.goatcounter.com/api/v0`;
const headers = {
  Authorization: `Bearer ${TOKEN}`,
  'Content-Type': 'application/json',
};

async function get(path) {
  const url = BASE + path;
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(25000) });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`${path}: HTTP ${res.status} (URL: ${url})${body ? ` — ${body.slice(0, 300)}` : ''}`);
  }
  return res.json();
}

// La API espera fechas redondeadas a la hora; se envían en ISO UTC sin milisegundos.
const isoHour = (d) => {
  const x = new Date(d);
  x.setUTCMinutes(0, 0, 0);
  return x.toISOString().replace(/\.\d{3}Z$/, 'Z');
};

const today = new Date();
const start = isoHour(new Date(today.getTime() - 400 * 86400_000));
const end = isoHour(today);

const loadPrevious = () => {
  try { return JSON.parse(readFileSync(FILE, 'utf-8')); } catch { return null; }
};

// /stats/total → { total: número, total_utc, stats: [{ day, daily, hourly, ... }] }
async function fetchTotal() {
  return get(`/stats/total?start=${start}&end=${end}`);
}

// /stats/hits → { hits: [{ path, path_id, count, ... }], more }
// limit máximo de la API v0 es 100, así que se pagina con exclude_paths.
async function fetchHits() {
  const all = [];
  let exclude = [];
  for (let page = 0; page < 20; page++) {
    const params = new URLSearchParams({ start, end, limit: '100', group: 'day' });
    for (const id of exclude) params.append('exclude_paths', String(id));
    const data = await get(`/stats/hits?${params}`);
    const hits = Array.isArray(data.hits) ? data.hits : [];
    all.push(...hits);
    if (!data.more || hits.length === 0) break;
    exclude = all.map((h) => h.path_id).filter((id) => id != null);
  }
  return { hits: all };
}

async function main() {
  const previous = loadPrevious();

  let totalData = null;
  let hitsData = null;

  try {
    totalData = await fetchTotal();
  } catch (e) {
    console.warn('No se pudo obtener /stats/total:', e.message);
  }

  try {
    hitsData = await fetchHits();
  } catch (e) {
    console.warn('No se pudo obtener /stats/hits:', e.message);
  }

  if (!totalData && !hitsData) {
    console.warn('GoatCounter no respondió: se conserva data/visits.json sin cambios.');
    return;
  }

  // Serie diaria: los días están en stats[], no en total.total (que es un número).
  const days = totalData
    ? (Array.isArray(totalData.stats) ? totalData.stats : [])
        .filter((r) => r && typeof r.day === 'string')
        .map((r) => ({ date: r.day, count: Number(r.daily) || 0 }))
        .sort((a, b) => a.date.localeCompare(b.date))
    : (Array.isArray(previous?.days) ? previous.days : []);

  // Reparto ES/EN a partir de los paths de /stats/hits.
  let es = 0;
  let en = 0;
  for (const row of Array.isArray(hitsData?.hits) ? hitsData.hits : []) {
    const path = String(row.path || '');
    const count = Number(row.count) || 0;
    if (path === '/en' || path.startsWith('/en/')) en += count;
    else es += count;
  }

  const sum = days.reduce((a, b) => a + b.count, 0);
  const hitsTotal = (hitsData?.hits || []).reduce((a, r) => a + (Number(r.count) || 0), 0);
  const total = totalData
    ? (Number.isFinite(Number(totalData.total)) ? Number(totalData.total) : sum)
    : (hitsTotal || Number(previous?.total) || 0);

  const byLang = hitsData
    ? (es + en > 0 ? { es, en } : null)
    : (previous?.byLang ?? null);

  const firstDay = totalData
    ? (days.find((d) => d.count > 0)?.date ?? null)
    : (previous?.firstDay ?? null);

  const data = {
    total,
    updated: new Date().toISOString(),
    firstDay,
    byLang,
    days,
    $comment: 'Lo actualiza scripts/update-visits.mjs con la API de GoatCounter. El build solo lee este archivo.',
  };

  // Si cambió, se guarda; si no, el archivo queda igual y el build es reproducible.
  const same = previous
    && previous.total === data.total
    && previous.firstDay === data.firstDay
    && JSON.stringify(previous.days) === JSON.stringify(data.days)
    && JSON.stringify(previous.byLang) === JSON.stringify(data.byLang);

  if (!same) writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
  const langLog = byLang ? `ES ${byLang.es} / EN ${byLang.en}` : 'sin reparto ES/EN';
  console.log(`Visitas: ${total} totales, ${days.length} días, ${langLog}.${same ? ' (sin cambios)' : ''}`);
}

main().catch((e) => {
  // Nunca romper el build por la API de GoatCounter.
  console.warn('No se pudo actualizar data/visits.json:', e?.message || e);
});
