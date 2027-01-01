// Usage: node harness/light-test.mjs <pagesDir> [outJson]
// Runs the lighter-pages step over saved live pages (file name = path, "home" = /, "_" = /), with a stand-in inner
// Worker that serves those files, and prints the size table (raw and brotli) plus the /_po2/ files each page needs.
import fs from 'fs'; import zlib from 'zlib'; import path from 'path';
import { loadBlock } from './load.mjs';
const dir = process.argv[2]; const outJson = process.argv[3];
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
const toPath = f => f === 'home.html' ? '/' : '/' + f.replace(/\.html$/, '').replace(/_/g, '/');
const byPath = new Map(files.map(f => [toPath(f), fs.readFileSync(path.join(dir, f), 'utf8')]));
globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
globalThis.__PL_INNER = { fetch: async (req) => {
  const p = new URL(req.url).pathname; const s = byPath.get(p);
  return s ? new Response(s, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }) : new Response('nf', { status: 404 });
} };
const { po2Fetch } = await loadBlock();
const waits = []; const ctx = { waitUntil: p => waits.push(p), passThroughOnException() {} };
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const get = async (p) => { const r = await po2Fetch(new Request('https://assuredestates.co.uk' + p, { headers: { 'user-agent': UA } }), {}, ctx, globalThis.__PL_INNER); return { status: r.status, headers: r.headers, text: await r.text() }; };
await get('/_po2/a.000000000000.css'); await Promise.all(waits);
const br = s => zlib.brotliCompressSync(Buffer.from(s), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }).length;
const fileCache = new Map();
const rows = [];
for (const [p, before] of byPath) {
  const after = (await get(p)).text;
  const refs = [...after.matchAll(/(?:href|src)="(\/_po2\/[^"]+)"/g)].map(m => m[1]);
  for (const u of refs) if (!fileCache.has(u)) { const r = await get(u); fileCache.set(u, { status: r.status, raw: Buffer.byteLength(r.text), br: br(r.text), cc: r.headers.get('cache-control') }); }
  rows.push({ p, beforeRaw: Buffer.byteLength(before), afterRaw: Buffer.byteLength(after), beforeBr: br(before), afterBr: br(after), files: refs });
}
const bad = [...fileCache].filter(([u, f]) => f.status !== 200);
console.log('page'.padEnd(46), 'before KB', 'after KB', '| br before', 'br after', '| files');
for (const r of rows) console.log(r.p.padEnd(46), String((r.beforeRaw / 1024).toFixed(0)).padStart(9), String((r.afterRaw / 1024).toFixed(0)).padStart(8), '|', String((r.beforeBr / 1024).toFixed(1)).padStart(9), String((r.afterBr / 1024).toFixed(1)).padStart(8), '|', r.files.length);
console.log('files', fileCache.size, 'not 200:', bad.length, bad.slice(0, 3));
for (const [u, f] of fileCache) console.log(' ', u.slice(0, 110), (f.raw / 1024).toFixed(1) + 'KB', 'br ' + (f.br / 1024).toFixed(1) + 'KB', f.cc);
if (outJson) fs.writeFileSync(outJson, JSON.stringify({ rows, files: [...fileCache] }, null, 1));
