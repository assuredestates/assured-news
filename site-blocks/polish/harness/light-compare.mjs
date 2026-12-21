// Usage: node harness/light-compare.mjs <pagesDir> <outDir> [paths...]
// Loads each saved page twice in Chromium (as served today, and with the lighter-pages step; /_po2/ files served by
// the block itself), at 1440 wide and as an iPhone 14, and compares every element's position, size and main computed
// styles. Prints the differences. Nothing is deployed.
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium, devices } = require('playwright');
import fs from 'fs'; import path from 'path'; import { loadBlock } from './load.mjs';
const dir = process.argv[2], out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
const toPath = f => f === 'home.html' ? '/' : '/' + f.replace(/\.html$/, '').replace(/_/g, '/');
const byPath = new Map(files.map(f => [toPath(f), fs.readFileSync(path.join(dir, f), 'utf8')]));
globalThis.caches = { default: { match: async () => undefined, put: async () => {} } };
const inner = { fetch: async (req) => { const s = byPath.get(new URL(req.url).pathname); return s ? new Response(s, { headers: { 'content-type': 'text/html; charset=utf-8' } }) : new Response('nf', { status: 404 }); } };
globalThis.__PL_INNER = inner;
const { po2Fetch } = await loadBlock();
const w = []; const ctx = { waitUntil: p => w.push(p) };
const call = async (u) => po2Fetch(new Request(u, { headers: { 'user-agent': 'Mozilla/5.0' } }), {}, ctx, inner);
await call('https://assuredestates.co.uk/_po2/a.000000000000.css'); await Promise.all(w);
const paths = process.argv.slice(4).length ? process.argv.slice(4) : [...byPath.keys()];
const browser = await chromium.launch();
const BLOCK = /(unpkg\.com|umami|cloudflareinsights|challenges\.cloudflare|elevenlabs|googletagmanager|google-analytics)/;
async function snap(mode, dev, p) {
  const ctxB = dev === 'phone' ? await browser.newContext({ ...devices['iPhone 14'] }) : await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  let po2Req = 0, po2Bad = 0;
  await ctxB.route('**/*', async (route) => {
    const r = route.request(), u = new URL(r.url());
    if (BLOCK.test(u.hostname)) return route.abort();
    if (u.hostname === 'assuredestates.co.uk' && r.resourceType() === 'document') {
      const s = byPath.get(u.pathname.length > 1 ? u.pathname.replace(/\/+$/, '') : '/');
      if (!s) return route.continue();
      const body = mode === 'after' && !process.env.SAME ? await (await call(u.href)).text() : s;
      return route.fulfill({ status: 200, headers: { 'content-type': 'text/html; charset=utf-8' }, body });
    }
    if (u.hostname === 'assuredestates.co.uk' && u.pathname.startsWith('/_po2/')) {
      po2Req++; const res = process.env.NEG && u.pathname.includes('rs-css') ? new Response('', { status: 404 }) : await call(u.href); if (res.status !== 200) po2Bad++;
      return route.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: await res.text() });
    }
    return route.continue();
  });
  const page = await ctxB.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await page.goto('https://assuredestates.co.uk' + p, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => errs.push('goto ' + e.message.slice(0, 80)));
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(60); }
  await page.evaluate(() => { scrollTo(0, 0); document.querySelectorAll('.hx-rv').forEach(e => e.classList.add('hx-in-v')); document.querySelectorAll('video').forEach(v => { try { v.pause(); v.currentTime = 0; } catch (e) {} }); });
  await page.waitForTimeout(900);
  if (process.env.INTERACT) {
    if (dev === 'phone') { await page.locator('.hx-menu').first().click().catch(() => {}); }
    else { const t = page.locator('header nav >> text=Residential').first(); await t.hover().catch(() => {}); }
    await page.waitForTimeout(700);
  }
  const data = await page.evaluate(() => {
    const P = ['display', 'position', 'color', 'backgroundColor', 'fontSize', 'fontFamily', 'fontWeight', 'lineHeight', 'marginTop', 'marginLeft', 'paddingTop', 'paddingLeft', 'borderTopWidth', 'borderTopColor', 'opacity', 'visibility', 'textAlign', 'gridTemplateColumns', 'flexDirection', 'zIndex', 'transform', 'backgroundImage', 'boxShadow', 'borderRadius', 'textDecorationLine', 'letterSpacing', 'textTransform', 'objectFit', 'overflowX'];
    const out = []; const all = document.body.querySelectorAll('*'); let i = 0;
    for (const el of all) {
      if (el.closest('script,style,link,noscript,template')) continue;
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      const name = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
      out.push(name + '|' + [Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)].join(',') + '|' + P.map(k => cs[k]).join(';'));
      if (++i > 6000) break;
    }
    return { n: all.length, rows: out, h: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth > document.documentElement.clientWidth, links: document.querySelectorAll('link[href^="/_po2/"]').length, scripts: document.querySelectorAll('script[src^="/_po2/"]').length, sheets: document.styleSheets.length };
  });
  if (dev === 'desktop' && (p === '/' || p === '/glossary' || p.startsWith('/house-prices'))) await page.screenshot({ path: `${out}/${p.replace(/\//g, '_') || 'home'}-${dev}-${mode}.jpg`, type: 'jpeg', quality: 70, fullPage: true });
  await ctxB.close();
  return { ...data, errs, po2Req, po2Bad };
}
let total = 0;
for (const p of paths) for (const dev of ['desktop', 'phone']) {
  const a = await snap('before', dev, p), b = await snap('after', dev, p);
  const diffs = [];
  const n = Math.max(a.rows.length, b.rows.length);
  for (let i = 0; i < n; i++) if (a.rows[i] !== b.rows[i]) diffs.push([a.rows[i], b.rows[i]]);
  total += diffs.length;
  console.log(p.padEnd(44), dev.padEnd(7), 'els', a.rows.length, b.rows.length, 'h', a.h, b.h, 'diff', diffs.length, '| po2 files', b.po2Req, 'bad', b.po2Bad, 'links', b.links, 'scripts', b.scripts, '| errors', a.errs.length, b.errs.length, b.errs.filter(e => !a.errs.includes(e)).slice(0, 2).join(' / '));
  for (const [x, y] of diffs.slice(0, 4)) {
    const xa = (x || '').split('|'), ya = (y || '').split('|');
    const pa = (xa[2] || '').split(';'), pb = (ya[2] || '').split(';');
    const changed = pa.map((v, k) => v !== pb[k] ? k + ':' + v + '->' + pb[k] : null).filter(Boolean).slice(0, 4);
    console.log('    ', xa[0], xa[1], '->', ya[0] === xa[0] ? '' : ya[0], ya[1], changed.join(' '));
  }
}
console.log('TOTAL DIFFS', total);
await browser.close();
