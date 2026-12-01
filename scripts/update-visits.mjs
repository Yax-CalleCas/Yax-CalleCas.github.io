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
const headers = { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' };

async function get(path) {
  const res = await fetch(BASE + path, { headers, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
}

const iso = (d) => d.toISOString().slice(0, 10);
const today = new Date();
// GoatCounter guarda en UTC; 400 días cubren el histórico y el mes en curso.
const start = iso(new Date(today.getTime() - 400 * 86400_000));
const end = iso(today);

const [total, hits] = await Promise.all([
  get(`/stats/total?start=${start}&end=${end}`),
  get(`/stats/hits?start=${start}&end=${end}&limit=100000`),
]);

const dayRows = Array.isArray(total.total) ? total.total : [];
const days = dayRows
  .filter((d) => d && typeof d.day === 'string')
  .map((d) => ({ date: d.day, count: Number(d.count) || 0 }))
  .sort((a, b) => a.date.localeCompare(b.date));

// Reparto por idioma a partir de la ruta: /en/... es inglés, el resto español.
let es = 0;
let en = 0;
for (const row of Array.isArray(hits.hits) ? hits.hits : []) {
  const path = String(row.path_name || row.path || '');
  const count = Number(row.count) || 0;
  if (path === '/en/' || path.startsWith('/en/')) en += count;
  else es += count;
}

const sum = days.reduce((a, b) => a + b.count, 0);
const data = {
  total: sum,
  updated: new Date().toISOString(),
  firstDay: days.find((d) => d.count > 0)?.date ?? null,
  byLang: es + en > 0 ? { es, en } : null,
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
