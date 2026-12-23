// node compare.js </path>: old final page (live + new Page lift, unpacked) against the rebuilt page.
// Words (one by one, as a visitor sees them, at 390 and 1440), links, ids, form fields, JSON-LD, title and head tags,
// headings, picture texts; plus: errors, sideways scroll 320-1920, one visible h1, layout shift, readable without scripts.
// tools/allow/<name>.json lists accepted differences: [{ "match": "text the printed line contains", "why": "..." }].
// Exit 1 when a difference is not in that list.
const L = require('./lib'); const fs = require('fs'); const { chromium } = require('playwright');
const p = process.argv[2]; if (!p) { console.log('usage: node compare.js /sell'); process.exit(2); }
const af = L.RB + 'tools/allow/' + L.slug(p) + '.json', allow = fs.existsSync(af) ? JSON.parse(fs.readFileSync(af, 'utf8')) : [];
let bad = 0, okd = 0; const diff = (s) => { const a = allow.find((x) => s.includes(x.match)); if (a) { okd++; console.log('allowed  ' + s + '   (' + a.why + ')'); } else { bad++; console.log('DIFF     ' + s); } };
const okay = (s) => console.log('same     ' + s);
function words(a, b) { // shortest edit between two word lists, printed with a little context
  const n = a.length, m = b.length, max = n + m, v = { 1: 0 }, tr = []; let d, k, x, y;
  outer: for (d = 0; d <= max; d++) { tr.push({ ...v }); for (k = -d; k <= d; k += 2) { x = k === -d || (k !== d && v[k - 1] < v[k + 1]) ? v[k + 1] : v[k - 1] + 1; y = x - k; while (x < n && y < m && a[x] === b[y]) { x++; y++; } v[k] = x; if (x >= n && y >= m) break outer; } if (d > 2500) return ['more than 2,500 words differ']; }
  const ops = []; x = n; y = m; for (; d > 0; d--) { const w = tr[d]; k = x - y; const pk = k === -d || (k !== d && w[k - 1] < w[k + 1]) ? k + 1 : k - 1, px = w[pk], py = px - pk; while (x > px && y > py) { x--; y--; } if (x === px) ops.unshift(['+', px, b[py]]); else ops.unshift(['-', px, a[px]]); x = px; y = py; }
  const out = []; let g = null; for (const o of ops) { if (g && g.s === o[0] && o[1] - g.l <= 1) { g.t.push(o[2]); g.l = o[1]; } else { g = { s: o[0], at: o[1], l: o[1], t: [o[2]] }; out.push(g); } } return out.map((o) => (o.s === '+' ? 'added' : 'missing') + ' words after "' + a.slice(Math.max(0, o.at - 5), o.at).join(' ') + '": "' + o.t.join(' ') + '"');
}
function sets(name, a, b) { const c = (l) => l.reduce((o, x) => (o[x] = (o[x] || 0) + 1, o), {}), A = c(a), B = c(b); let d = 0; for (const x of new Set([...a, ...b])) if ((A[x] || 0) !== (B[x] || 0)) { d++; diff(name + ': ' + x + '  before ' + (A[x] || 0) + ', after ' + (B[x] || 0)); } if (!d) okay(name + ' (' + a.length + ')'); }
const look = () => {
  const vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', q = (s) => [...document.querySelectorAll(s)], t = (e) => (e.textContent || '').replace(/\s+/g, ' ').trim();
  const skip = (e) => e.closest('x-dc,elevenlabs-convai,svg defs');
  return { words: document.body.innerText.split(/\s+/).filter(Boolean), title: document.title, lang: document.documentElement.lang,
    links: q('a[href]').filter((e) => vis(e) && !skip(e)).map((e) => e.getAttribute('href') + ' | ' + t(e) + (e.target ? ' | ' + e.target + ' ' + e.rel : '')), hrefs: [...new Set(q('a[href]').filter((e) => !skip(e)).map((e) => e.getAttribute('href')))],
    ids: q('body [id]').filter((e) => !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && !skip(e)).map((e) => e.id).filter((i) => !/^(dc-root|rb-page|ae-ac-\w+|egh-|cf-)/.test(i)), vids: q('body [id]').filter((e) => vis(e) && !skip(e)).map((e) => e.id).filter((i) => !/^(dc-root|rb-page)$/.test(i)),
    fields: q('form,input,select,textarea,form button').filter((e) => !e.closest('.hx-search,.hx-panel')).map((e) => e.tagName + ' ' + [...e.attributes].filter((a) => !/^(style|class|data-rb|data-dc|data-ae|aria-controls|aria-expanded|aria-autocomplete|role$)/.test(a.name)).map((a) => a.name + '=' + a.value).sort().join(' ') + (e.tagName === 'SELECT' ? ' [' + [...e.options].map((o) => o.value + '/' + o.text).join(', ') + ']' : e.tagName === 'BUTTON' ? ' ' + t(e) : '')),
    heads: q('h1,h2,h3,h4').filter(vis).map((e) => e.tagName + ' ' + t(e)), h1: q('h1').filter(vis).length, imgs: q('img').filter(vis).map((e) => (e.getAttribute('src') || '').slice(0, 90) + ' | ' + e.alt), labels: q('body [aria-label]').filter((e) => vis(e) && !skip(e)).map((e) => e.tagName + ' ' + e.getAttribute('aria-label')),
    broken: q('img').filter((e) => vis(e) && e.complete && !e.naturalWidth).map((e) => e.src.slice(0, 80)) };
};
const heads = (h) => { h = h.split('__bundler/manifest')[0].split('</head>')[0]; const o = [...h.matchAll(/<(?:meta (?:name|property)="[^"]*"[^>]*|link rel="(?:canonical|icon|apple-touch-icon|manifest)"[^>]*)>/g)].map((m) => m[0]); return { meta: o.filter((x) => !/name="viewport"/.test(x)), title: (/<title>([^<]*)<\/title>/.exec(h) || [])[1], ld: [...h.matchAll(/<script\b[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.stringify(JSON.parse(m[1]))) }; };
(async () => {
  const N = L.newWorker(), raw = async (w) => (await w.fetch(L.REQ(p), {}, { waitUntil() {} })).text(), o = await raw(L.OLD), n = await raw(N);
  if (!/id="rb-page"/.test(n)) { console.log('DIFF     the block served the OLD page (fault or switched off)'); process.exit(1); }
  const a = heads(o), b = heads(n); sets('head tags', a.meta, b.meta); sets('JSON-LD', a.ld, b.ld); sets('title', [a.title], [b.title]);
  const br = await chromium.launch();
  for (const w of [1440, 390]) {
    const r = []; for (const k of [L.OLD, N]) { const c = await L.ctxFor(br, w); await L.route(c, k); const pg = await L.open(c, p); await pg.waitForTimeout(1500); r.push({ ...(await pg.evaluate(look)), errs: pg.errs }); await c.close(); }
    const [x, y] = r; const d = words(x.words, y.words); if (d.length) d.forEach((s) => diff(w + ' ' + s)); else okay(w + ' every visible word, in order (' + x.words.length + ')');
    sets(w + ' visible links', x.links, y.links); sets(w + ' addresses linked (hidden ones too)', x.hrefs, y.hrefs); sets(w + ' ids on visible parts', x.vids, y.vids); sets(w + ' ids', [...new Set(x.ids)], y.ids); sets(w + ' form fields', x.fields, y.fields); sets(w + ' headings', x.heads, y.heads); sets(w + ' pictures', x.imgs, y.imgs); sets(w + ' spoken labels', x.labels, y.labels);
    if (y.h1 !== 1) diff(w + ' visible h1: ' + y.h1); y.errs.forEach((e) => diff(w + ' error: ' + e)); y.broken.forEach((e) => diff(w + ' broken picture: ' + e)); if (x.title !== y.title) diff('title in the browser: ' + y.title);
  }
  const c = await L.ctxFor(br, 1440); await L.route(c, N); await c.addInitScript(() => { window.__cls = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls.push([+e.value.toFixed(4), e.sources.map((s) => s.node && (s.node.className || s.node.nodeName)).join('+')]); })).observe({ type: 'layout-shift', buffered: true }); });
  const pg = await L.open(c, p); const over = []; for (const w of [320, 360, 390, 430, 600, 700, 701, 768, 900, 901, 1024, 1100, 1101, 1280, 1440, 1600, 1920]) { await pg.setViewportSize({ width: w, height: 900 }); await pg.waitForTimeout(120); const s = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (s > 0) over.push(w + ': ' + s); }
  if (over.length) diff('sideways scroll ' + over.join(', ')); else okay('no sideways scroll at 17 widths, 320 to 1920'); await c.close();
  for (const w of [390, 1440]) { const s = []; for (const k of [L.OLD, N]) { const c2 = await L.ctxFor(br, w); await L.route(c2, k, { delay: 40 }); await c2.addInitScript(() => { window.__cls = 0; window.__src = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) { window.__cls += e.value; e.sources.forEach((q) => window.__src.push(q.node && (q.node.className || q.node.nodeName))); } })).observe({ type: 'layout-shift', buffered: true }); }); const g = await L.open(c2, p, { walk: false }); await g.waitForTimeout(1500); s.push(await g.evaluate(() => [+window.__cls.toFixed(4), window.__src.slice(0, 5)])); await c2.close(); } console.log('info     ' + w + ' layout shift while loading: before', JSON.stringify(s[0]), 'after', JSON.stringify(s[1])); if (s[1][0] > 0.02) diff(w + ' something jumps after load: ' + s[1][0]); }
  const c3 = await br.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }); await L.route(c3, N); const g = await c3.newPage(); await g.goto(L.SITE + p); const txt = await g.locator('#rb-page').innerText(); await c3.close();
  console.log('info     without scripts: ' + txt.split(/\s+/).length + ' words of the page can be read'); if (/\{\{/.test(txt) || txt.split(/\s+/).length < 300) diff('without scripts: too little text');
  await br.close(); console.log((bad ? bad + ' DIFFERENCES NOT ALLOWED' : 'NO DIFFERENCES') + (okd ? ', ' + okd + ' allowed' : '')); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('STOPPED', e.message); process.exit(1); });
