// node chrome.js </path>: the shared parts (menus, search, phone panel, phone link rows, footer rows, chat button, #anchor
// jumps, keyboard skip link, real scrollbar, slow line) on the old final page and the rebuilt one; prints both when they differ.
const L = require('./lib'); const { chromium } = require('playwright'); const p = process.argv[2];
(async () => {
  let bad = 0; const res = {}; const b = await chromium.launch();
  for (const [t, k] of [['old', L.OLD], ['new', L.newWorker()]]) {
    const o = res[t] = {}; let c = await L.ctxFor(b, 1440); await L.route(c, k); let pg = await L.open(c, p);
    const vis = (s) => pg.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.5).map((e) => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)), s);
    for (let i = 0; i < await pg.locator('#hx-hdr .nv-i').count(); i++) { await pg.locator('#hx-hdr .nv-h').nth(i).hover(); await pg.waitForTimeout(450); o['menu ' + i] = await vis('#hx-hdr .nv-p a'); }
    await pg.mouse.move(5, 800); await pg.click('.hx-srch'); await pg.waitForTimeout(200); await pg.fill('#hx-search-q', 'stoke'); await pg.waitForTimeout(900); o.search = await vis('.hx-search-res a'); await pg.keyboard.press('Escape'); await pg.waitForTimeout(150); o.searchShut = await vis('.hx-search');
    o.chat = await pg.evaluate(() => [document.querySelectorAll('elevenlabs-convai').length, document.querySelectorAll('.ae-chat-ph').length]);
    o.header = await pg.evaluate(() => [...document.querySelectorAll('header')].map((e) => e.id + '/' + (e.getClientRects().length > 0)).filter((x) => /true/.test(x)));
    o.errs = pg.errs; await c.close();
    c = await L.ctxFor(b, 390); await L.route(c, k); pg = await L.open(c, p);
    await pg.click('.hx-menu'); await pg.waitForTimeout(400); o.panel = await vis('#hx-panel a, #hx-panel summary'); o.open = await pg.evaluate(() => document.documentElement.className.split(' ').includes('hx-open')); await pg.locator('#hx-panel summary').first().click(); await pg.waitForTimeout(300); o.panelRow = await vis('#hx-panel details[open] a'); await pg.click('.hx-menu').catch(() => {}); await pg.waitForTimeout(200);
    if (await pg.locator('.gl-band .po2-glb').count()) { await pg.locator('.gl-band .po2-glb').first().click(); await pg.waitForTimeout(200); o.rows = await vis('.gl-band ul a'); }
    await pg.locator('#ae-foot label.aef-h').first().click(); await pg.waitForTimeout(300); o.foot = await vis('#ae-foot .aef-col a'); await c.close();
    for (const h of (process.argv[3] || '#form').split(',')) for (const w of [390, 1440]) { c = await L.ctxFor(b, w); await L.route(c, k); pg = await L.open(c, p + h, { walk: false }); await pg.waitForTimeout(3300); o['jump ' + h + ' ' + w] = await pg.evaluate((q) => Math.round(document.querySelector(q).getBoundingClientRect().top), h); await c.close(); }
  }
  for (const x in res.old) { const s = JSON.stringify(res.old[x]) === JSON.stringify(res.new[x]); console.log((s ? 'same ' : 'DIFF ') + x, s ? JSON.stringify(res.new[x]).slice(0, 110) : '\n  old ' + JSON.stringify(res.old[x]).slice(0, 700) + '\n  new ' + JSON.stringify(res.new[x]).slice(0, 700)); if (!s) bad++; }
  await b.close(); const b2 = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
  for (const w of [1024, 1440]) { const c = await L.ctxFor(b2, w); await L.route(c, L.newWorker()); const pg = await L.open(c, p); console.log('real scrollbar at', w, await pg.evaluate(() => ({ bar: innerWidth - document.documentElement.clientWidth, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, bands: [...document.querySelectorAll('.px-b,.px-hero,.px-sellhero')].map((e) => { const r = e.getBoundingClientRect(); return Math.round(r.left) + '-' + Math.round(r.right); }).join(' ') }))); await c.close(); }
  await b2.close(); console.log(bad ? bad + ' differ' : 'all the same'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('STOPPED', e.message); process.exit(1); });
