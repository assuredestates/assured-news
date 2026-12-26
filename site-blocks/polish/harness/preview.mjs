// Usage: node harness/preview.mjs <outdir> [paths...]   Loads live pages in Chromium with the block applied to the
// HTML (route), at 1440 and iPhone 14, takes pictures and checks the fixes. Nothing is deployed.
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium, devices } = require('playwright');
import fs from 'fs'; import { loadBlock } from './load.mjs';
const { po2Page } = await loadBlock();
const out = process.argv[2] || '/tmp/po2-preview'; fs.mkdirSync(out, { recursive: true });
const paths = process.argv.slice(3).length ? process.argv.slice(3) : ['/', '/sell', '/fees', '/faq', '/estate-agency', '/contact', '/how-we-market'];
const OFF = process.env.PO2_OFF === '1';
const LIVE = process.env.PO2_LIVE === '1'; // check the deployed site as served (no routing, full checks)
const browser = await chromium.launch();
let problems = 0;
for (const mode of ['desktop', 'phone']) {
  const ctx = mode === 'phone' ? await browser.newContext({ ...devices['iPhone 14'] }) : await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.route('https://assuredestates.co.uk/**', async (route) => {
    const r = route.request();
    if (r.resourceType() !== 'document' || OFF || LIVE) return route.continue();
    const resp = await route.fetch();
    const ct = resp.headers()['content-type'] || '';
    if (resp.status() !== 200 || !ct.includes('text/html')) return route.fulfill({ response: resp });
    let p = new URL(r.url()).pathname; if (p.length > 1) p = p.replace(/\/+$/, '');
    const body = po2Page(await resp.text(), p);
    return route.fulfill({ response: resp, body, headers: { ...resp.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  for (const p of paths) {
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(String(e)));
    const imgs = []; page.on('request', q => { if (q.resourceType() === 'image') imgs.push(q.url()); });
    await page.goto('https://assuredestates.co.uk' + p, { waitUntil: 'networkidle', timeout: 60000 }).catch(e => errs.push('goto ' + e.message));
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 600) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(80); }
    await page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('.hx-rv').forEach(e => e.classList.add('hx-in-v')); });
    await page.waitForTimeout(500);
    const m = await page.evaluate((mode) => {
      const q = s => document.querySelector(s), r = {};
      r.h = document.documentElement.scrollHeight; r.sideways = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      r.h1 = document.querySelectorAll('h1').length; r.css = !!q('#po2-css'); r.js = !!q('#po2-js');
      const sk = q('.po2-skip'); r.skip = sk ? (q(sk.getAttribute('href')) ? 'ok' : 'NO TARGET') : 'none';
      const mb = q('.hx-menu'); r.menuLabel = mb ? mb.getAttribute('aria-label') : 'no button';
      const cta = q('.hx-cta'); r.cta = cta ? Math.round(cta.getBoundingClientRect().top) : null;
      const btns = [...document.querySelectorAll('.hx-svc3 .hx-svc .hx-btn')].map(b => Math.round(b.getBoundingClientRect().top + scrollY)); r.svcBtnTops = btns.join(',');
      const wa = [...document.querySelectorAll('a[href*="wa.me/"]')].filter(a => a.offsetParent && getComputedStyle(a).backgroundColor === 'rgb(37, 211, 102)' && a.textContent.trim()).map(a => getComputedStyle(a).color); r.waText = [...new Set(wa)].join('|');
      const gl = q('.gl-band'); r.gl = gl ? (gl.classList.contains('po2-fold') ? 'folded ' + gl.querySelectorAll('.po2-glb').length : 'open') : 'none';
      const sb = q('.px-sellbg'); r.sellImg = sb ? sb.currentSrc.replace(/.*\?/, '').slice(0, 30) : null;
      r.preload = !!q('link[rel=preload][as=image]');
      return r;
    }, mode);
    // phone: open the first folded link row
    if (mode === 'phone' && m.gl.startsWith('folded')) {
      const b = page.locator('.gl-band .po2-glb').first(); await b.scrollIntoViewIfNeeded(); await b.click();
      m.glClick = await page.evaluate(() => { const b = document.querySelector('.gl-band .po2-glb'); const ul = document.getElementById(b.getAttribute('aria-controls')); return b.getAttribute('aria-expanded') + '/' + (ul && ul.offsetHeight > 0); });
    }
    m.sellRequests = imgs.filter(u => u.includes('1771153607888')).length;
    const bad = [];
    if (m.sideways) bad.push('sideways'); if (m.h1 !== 1) bad.push('h1=' + m.h1); if (!OFF && (!m.css || !m.js)) bad.push('css/js missing');
    if (!OFF && m.menuLabel !== 'Menu') bad.push('menu label'); if (m.skip === 'NO TARGET') bad.push('skip target');
    if (!OFF && m.waText && m.waText !== 'rgb(11, 36, 22)') bad.push('wa text ' + m.waText);
    if (p === '/' && !OFF && (m.cta === null || new Set(m.svcBtnTops.split(',')).size !== (mode === 'phone' ? 3 : 1))) bad.push('hero/svc');
    if (m.sellRequests > 1) bad.push('sell photo fetched ' + m.sellRequests + 'x');
    if (errs.length) bad.push('errors: ' + errs.slice(0, 2).join(' | '));
    problems += bad.length;
    console.log(mode.padEnd(7), p.padEnd(16), JSON.stringify(m), bad.length ? 'PROBLEMS: ' + bad.join('; ') : 'ok');
    const name = (p === '/' ? 'home' : p.slice(1).replace(/\//g, '_')) + '-' + mode + (OFF ? '-off' : LIVE ? '-live' : '');
    await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 70, fullPage: true });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log('problems:', problems);
