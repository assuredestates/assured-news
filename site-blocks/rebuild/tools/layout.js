// node layout.js </path> [widths]: pairs every visible piece of text and every picture of the old final page with the
// new one and prints where place, size, font, colour or background differ (more than 1 px). Exit 1 on differences.
const L = require('./lib'); const { chromium } = require('playwright');
const scan = () => {
  const out = [], bg = (e) => { while (e) { const c = getComputedStyle(e).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)') return c; e = e.parentElement; } return ''; };
  const go = (e) => { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|ELEVENLABS-CONVAI)$/.test(e.tagName)) return;
    const t = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.replace(/\s+/g, ' ').trim()).join(' '), isM = /^(IMG|svg|INPUT|SELECT|TEXTAREA|VIDEO)$/.test(e.tagName);
    if (t || isM) { const r = e.getBoundingClientRect(); if (r.width && r.height) out.push({ k: (isM ? e.tagName + ' ' + (e.getAttribute('src') || e.getAttribute('name') || e.getAttribute('aria-label') || '').slice(0, 40) : t.slice(0, 50)), x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height), s: [c.fontFamily.split(',')[0], c.fontWeight, c.fontSize, c.lineHeight, c.letterSpacing, c.color, bg(e), c.textDecorationLine, c.opacity, c.borderTopWidth + c.borderTopColor, c.textAlign, c.textTransform].join('|') }); }
    if (e.tagName !== 'svg') [...e.children].forEach(go); };
  go(document.body); return { out, h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth };
};
(async () => {
  const p = process.argv[2], ws = (process.argv[3] || '320,390,768,1024,1440').split(',').map(Number), b = await chromium.launch(); let bad = 0;
  for (const w of ws) {
    const r = []; for (const k of [L.OLD, L.newWorker()]) { const c = await L.ctxFor(b, w, undefined, { reducedMotion: 'reduce' }); await L.route(c, k); const pg = await L.open(c, p); r.push(await pg.evaluate(scan)); if (pg.errs.length) console.log(w, pg.errs); await c.close(); }
    const [a, n] = r; let i = 0, j = 0, d = 0, shown = 0; const say = (s) => { d++; if (shown++ < 25) console.log('  ' + w + ' ' + s); };
    while (i < a.out.length || j < n.out.length) { const x = a.out[i], y = n.out[j];
      if (x && y && x.k === y.k) { const g = ['x', 'y', 'w', 'h'].filter((k) => Math.abs(x[k] - y[k]) > 1).map((k) => k + ' ' + x[k] + '>' + y[k]); if (x.s !== y.s) { const q = x.s.split('|'), z = y.s.split('|'); q.forEach((v, m) => { if (v !== z[m]) g.push(v + ' > ' + z[m]); }); } if (g.length) say(x.k + ': ' + g.join(', ')); i++; j++; continue; }
      const jj = n.out.findIndex((v, m) => m > j && x && v.k === x.k), ii = a.out.findIndex((v, m) => m > i && y && v.k === y.k);
      if (x && (jj < 0 || (ii >= 0 && ii - i <= jj - j))) { say('only before: ' + x.k); i++; } else { say('only after: ' + y.k); j++; } }
    console.log(w, 'pieces', a.out.length, n.out.length, 'height', a.h, n.h, 'width', a.w, n.w, 'differences', d); bad += d;
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
