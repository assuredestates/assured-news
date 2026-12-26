// Usage: node harness/first-test.mjs <pagesDir>
// Checks the first page view on a fresh copy of the Worker (PO2_FIRST): it must come out light, from a saved list or a fresh build,
// must never wait more than about 1.5 s, and must give byte-for-byte the same page as a later view.
import fs from 'fs'; import os from 'os'; import path from 'path';
const dir = process.argv[2];
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
const toPath = f => f === 'home.html' ? '/' : '/' + f.replace(/\.html$/, '').replace(/_/g, '/');
const byPath = new Map(files.map(f => [toPath(f), fs.readFileSync(path.join(dir, f), 'utf8')]));
const src0 = fs.readFileSync(new URL('../dist/polish-block.js', import.meta.url), 'utf8');
let n = 0, inner = 0, delay = 0;
const store = new Map();
globalThis.caches = { default: { match: async (u) => { const v = store.get(String(u.url || u)); return v === undefined ? undefined : new Response(v); }, put: async (u, r) => { store.set(String(u.url || u), await r.text()); } } };
globalThis.__PL_INNER = { fetch: async (req) => { inner++; const p = new URL(req.url).pathname; if (delay && (p === '/glossary')) await new Promise(r => setTimeout(r, delay)); const s = byPath.get(p); return s ? new Response(s, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }) : new Response('nf', { status: 404 }); } };
async function fresh(edit) {   // a new copy of the Worker: module state starts empty
  let src = edit ? edit(src0) : src0;
  const f = path.join(os.tmpdir(), 'po2-first-' + process.pid + '-' + (++n) + '.mjs');
  fs.writeFileSync(f, 'const PO2_INNER = globalThis.__PL_INNER;\n' + src + '\nexport { po2Fetch };\n');
  const m = await import(f); const waits = []; const ctx = { waitUntil: p => waits.push(p), passThroughOnException() {} };
  return { get: async (p) => { const t0 = Date.now(), i0 = inner; const r = await m.po2Fetch(new Request('https://assuredestates.co.uk' + p, { headers: { 'user-agent': 'Mozilla/5.0 Chrome/131.0' } }), {}, ctx, globalThis.__PL_INNER); const text = await r.text(); return { status: r.status, text, ms: Date.now() - t0, inner: inner - i0, light: (text.match(/(?:href|src)="\/_po2\//g) || []).length, kb: Math.round(Buffer.byteLength(text) / 1024), link: r.headers.get('link') ? 1 : 0 }; }, settle: async () => { for (let i = 0; i < 5; i++) { await Promise.allSettled(waits.splice(0)); } } };
}
const row = (k, r) => console.log(k.padEnd(52), JSON.stringify({ status: r.status, kb: r.kb, links: r.light, innerFetches: r.inner, ms: r.ms }));
let ok = true; const need = (c, m) => { if (!c) { ok = false; console.log('  FAIL', m); } };
// 1. nothing saved: the first view builds the list and comes out light
let w = await fresh(); let a = await w.get('/about'); row('1 fresh copy, nothing saved: first view', a); need(a.light > 3, 'first view not light'); need(a.inner === 3, 'expected 3 inner fetches');
await w.settle(); const saved = store.get('https://assuredestates.co.uk/_po2/k/ref-list.json'); need(!!saved, 'list not saved'); console.log('  saved list', saved ? Math.round(saved.length / 1024) + ' KB' : 'none', '| saved items', store.size);
let b = await w.get('/about'); row('  same copy, second view', b); need(b.text === a.text, 'first and second view differ'); need(b.inner === 1, 'second view should fetch once');
// 2. saved list: a fresh copy reads it, one inner fetch, same page
w = await fresh(); let c = await w.get('/about'); row('2 fresh copy, saved list: first view', c); need(c.text === a.text, 'saved-list page differs'); need(c.inner === 1, 'expected 1 inner fetch'); await w.settle();
// 3. saved list is old (11 minutes): used at once, rebuilt behind the scenes
store.set('https://assuredestates.co.uk/_po2/k/ref-list.json', saved.replace(/"at":\d+/, '"at":' + (Date.now() - 660000)));
w = await fresh(); let d = await w.get('/contact'); row('3 fresh copy, old saved list: first view', d); need(d.light > 3, 'old list not used'); const i0 = inner; await w.settle(); const reb = inner - i0 + d.inner - 1; console.log('  rebuilt behind the scenes: pages fetched for the new list', reb, '| first view took', d.ms, 'ms'); need(reb === 2 && d.ms < 300, 'expected a 2-page rebuild that the first view did not wait for');
// 4. saved list is damaged: ignored, list is built
store.set('https://assuredestates.co.uk/_po2/k/ref-list.json', '{"v":1,"e":[["x","css","x.zz","short"]]'); w = await fresh(); let e = await w.get('/about'); row('4 fresh copy, damaged saved list: first view', e); need(e.text === a.text, 'damaged list changed the page'); await w.settle();
// 5. slow build (3 s) and nothing saved: answers after about 1.5 s in the heavy form, never hangs; light once the build lands
store.clear(); delay = 3000; w = await fresh(); let f = await w.get('/about'); row('5 slow build, nothing saved: first view', f); need(f.ms < 2200 && f.ms > 1300, 'timeout not ~1.5 s'); need(f.light === 0 && f.status === 200, 'expected heavy page');
let g = await w.get('/faq'); row('  second view while the build runs', g); need(g.ms < 300, 'second view waited'); await w.settle(); delay = 0;
let h = await w.get('/about'); row('  after the build lands', h); need(h.text === a.text, 'page differs after build');
// 6. the four old template pages never wait
store.clear(); w = await fresh(); let t = await w.get('/fees'); row('6 fresh copy, old template page (/fees)', t); need(t.ms < 300 && t.light === 0, 'template page waited'); await w.settle();
// 7. switch off: first view answers at once in the heavy form, as before
store.clear(); w = await fresh(s => { if (!s.includes('const PO2_FIRST = true,')) throw new Error('switch not found'); return s.replace('const PO2_FIRST = true,', 'const PO2_FIRST = false,'); }); let x = await w.get('/about'); row('7 switch off: first view', x); need(x.light === 0 && x.ms < 300, 'switch off should be heavy and immediate'); await w.settle(); need(!store.has('https://assuredestates.co.uk/_po2/k/ref-list.json'), 'list saved with switch off');
let y = await w.get('/about'); row('  switch off: second view', y); need(y.text === a.text, 'switch-off second view differs');
// 8. every saved page: first view on a fresh copy with the saved list equals a later view
store.clear(); w = await fresh(); await w.get('/about'); await w.settle(); let diff = 0, heavy = 0;
for (const p of byPath.keys()) { const warm = await w.get(p); const w2 = await fresh(); const cold = await w2.get(p); await w2.settle(); if (cold.text !== warm.text) { diff++; console.log('  differs', p); } if (!cold.light && !warm.text.includes('__bundler/template')) heavy++; }
console.log('8 all', byPath.size, 'pages, fresh copy vs later view: differing', diff, '| heavy first views', heavy); need(diff === 0 && heavy === 0, 'page set mismatch');
console.log(ok ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED');
for (let i = 1; i <= n; i++) try { fs.unlinkSync(path.join(os.tmpdir(), 'po2-first-' + process.pid + '-' + i + '.mjs')); } catch (e) {}
