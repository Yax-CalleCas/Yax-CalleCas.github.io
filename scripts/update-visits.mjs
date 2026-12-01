/**
 * Guarda en data/visits.json el tráfico del repositorio según GitHub.
 * Se ejecuta en el workflow (con GITHUB_TOKEN) y también en local si defines
 * el token. Sin token, GitHub devuelve 403 y no se toca el archivo.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const OWNER = 'Yax-CalleCas';
const REPO = 'Yax-CalleCas.github.io';
const FILE = resolve('data/visits.json');
const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.log('Sin GITHUB_TOKEN: se conserva el último dato guardado.');
  process.exit(0);
}

const headers = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'User-Agent': 'portfolio-visits',
};

const get = async (path) => {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}${path}`, {
    headers,
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json();
};

const [clones, views] = await Promise.all([get('/traffic/clones'), get('/traffic/views')]);

const previous = JSON.parse(readFileSync(FILE, 'utf-8'));
const data = {
  total: Number(clones.count) || 0,
  uniques: Number(clones.uniques) || 0,
  views: Number(views.count) || 0,
  updated: new Date().toISOString(),
  days: (clones.clones || []).map((d) => ({ date: d.timestamp, count: d.count })),
  $comment: previous.$comment,
};

writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`Visitas actualizadas: ${data.total} clones, ${data.views} vistas (últimos 14 días).`);
