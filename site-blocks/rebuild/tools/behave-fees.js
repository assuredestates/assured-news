// node behave-fees.js old|new [width]: the calculator (84 sums), fee chart, comparison, links and the form, printed step by step.
// Run for both and diff. Nothing leaves this machine: POSTs are caught and answered here.
const L = require('./lib'); const { chromium } = require('playwright'); const P = '/fees';
const TS = 'window.turnstile={render:function(b,o){window.__renders=(window.__renders||0)+1;setTimeout(function(){o.callback&&o.callback(window.__noTok?"":"TESTTOKEN")},50);return 1},reset:function(){window.__resets=(window.__resets||0)+1},getResponse:function(){return window.__noTok?"":"TESTTOKEN"}};setTimeout(function(){window.__aeLbTs&&window.__aeLbTs()},0);';
(async () => {
  const part = process.argv[4] || 'all', which = process.argv[2], w = +(process.argv[3] || 1440), worker = which === 'old' ? L.OLD : L.newWorker(), b = await chromium.launch(), say = (...a) => console.log(...a);
  const fresh = async (path, o = {}) => {
    const c = await L.ctxFor(b, w, undefined, { reducedMotion: o.motion ? 'no-preference' : 'reduce' }), log = [];
    await c.addInitScript(() => { window.umami = { track: (n, d) => { (window.__ev = window.__ev || []).push(n + ' ' + JSON.stringify(d || {})); } }; }); if (o.init) await c.addInitScript(o.init);
    await L.route(c, worker, { log, stub: { 'turnstile/v0/api.js': TS }, onPost: (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o.reply || { ok: true }) }) });
    const pg = await L.open(c, path, { walk: false }); pg.log = log; return pg;
  };
  const F = { name: 'Test <Person>', phone: '07000 000000', postcode: 'b91 3aa', email: 'test@example.com', address: '1 Test Street' };
  const fill = async (pg, not) => { for (const k in F) if (k !== not) await pg.fill('#gf-form [name=' + k + ']', F[k]); };
  const send = (pg) => pg.click('#gf-form button[type=submit]');
  const msg = (pg) => pg.evaluate(() => { const f = document.getElementById('gf-form'); if (!f) return 'form replaced: ' + document.querySelector('.gf-done').outerHTML; return f.querySelector('.gf-msg').textContent + ' | bad ' + [...f.querySelectorAll('.gf-bad')].map((e) => e.name) + ' | aria ' + [...f.querySelectorAll('[aria-invalid]')].map((e) => e.name) + ' | focus ' + (document.activeElement.name || document.activeElement.tagName) + ' | button ' + f.querySelector('button').textContent + ' ' + f.querySelector('button').disabled; });
  const sent = (l) => l.map((x) => x.method + ' ' + x.url + ' ' + ([...x.body.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)].map((m) => m[1] + '=' + m[2]).join(' ; ') || x.body));
  if (part !== 'form') { // ---- calculator, chart, comparison
  let pg = await fresh(P); const INP = 'input[aria-label="Price in pounds"]', T = (s) => s.replace(/\s+/g, ' ').trim();
  const calc = () => pg.evaluate((q) => { const s = document.querySelector(q).closest('section'); return s.innerText.replace(/\s+/g, ' ') + ' | box ' + document.querySelector(q).value + ' | blank ' + s.classList.contains('fx-blank2') + ' | tabs ' + [...s.querySelectorAll('button')].slice(0, 2).map((e) => getComputedStyle(e).backgroundColor + '/' + getComputedStyle(e).color) + ' | height ' + Math.round(s.getBoundingClientRect().height); }, INP);
  say('start', await calc()); let n = 0;
  for (const r of ['Auction', 'Open market', 'Auction']) { await pg.click('section:has(' + INP + ') button:text-is("' + r + '")'); await pg.waitForTimeout(80); say('\n## ' + r, await calc());
    for (const x of ['£50,000', '£150,000', '£300,000']) { await pg.click('section:has(' + INP + ') button:text-is("' + x + '")'); await pg.waitForTimeout(60); n++; say(n, r, 'button', x, await calc()); }
    for (const v of ['0', '1', '29', '1000', '41667', '99999', '100000', '139999', '140000', '140001', '149950', '185000', '233333', '250000', '399999', '400000', '1000000', '99999999', '', 'abc', '250k', '1.5m', '£325,500', '325000.50', '0123']) { await pg.click(INP); await pg.fill(INP, ''); await pg.keyboard.type(v); await pg.waitForTimeout(60); n++; say(n, r, 'typed', JSON.stringify(v), await calc()); if (n % 9 === 0) { await pg.waitForTimeout(1000); say('spoken line:', await pg.evaluate(() => (document.getElementById('plr4f-fee') || {}).textContent)); } } }
  await pg.fill(INP, '345678'); await pg.evaluate((q) => { const e = document.querySelector(q); e.focus(); e.setSelectionRange(3, 3); }, INP); await pg.keyboard.type('9'); say('typing in the middle', await pg.inputValue(INP), await pg.evaluate((q) => document.querySelector(q).selectionStart, INP)); await pg.keyboard.press('Backspace'); say('backspace', await pg.inputValue(INP));
  await pg.focus('section:has(' + INP + ') button:text-is("Open market")'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(80); say('Enter key on Open market', await calc());
  const chart = () => pg.evaluate(() => { const p = document.querySelector('.clch-fl-plot'); return [document.querySelectorAll('.clch-fl-plot').length, p.getAttribute('aria-valuenow'), p.getAttribute('aria-valuetext'), document.querySelector('.clch-fl-read').innerText.replace(/\s+/g, ' '), ...[...p.querySelectorAll('[data-u]')].map((e) => e.style.left + ' ' + e.style.top)].join(' | '); });
  say('\n## fee chart', await chart()); await pg.locator('.clch-fl-plot').scrollIntoViewIfNeeded(); await pg.waitForTimeout(300); const bx = await pg.locator('.clch-fl-plot').boundingBox();
  for (let i = 0; i <= 20; i++) { await pg.mouse.move(bx.x + 0.5 + (bx.width - 1) * i / 20, bx.y + 60); await pg.waitForTimeout(30); say('pointer', i * 5 + '%', await chart()); }
  await pg.mouse.move(2, 2); await pg.focus('.clch-fl-plot'); for (const k of ['Home', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'End', 'ArrowRight', 'ArrowLeft']) { await pg.keyboard.press(k); say('key', k, await chart()); }
  const cmp = () => pg.evaluate(() => { const b = document.getElementById('fee-comparison'); return b.innerText.replace(/\s+/g, ' ') + ' | bars ' + [...b.querySelectorAll('.amfc-b')].map((e) => e.style.width + '/' + Math.round(e.getBoundingClientRect().width)) + ' | tips ' + [...b.querySelectorAll('.amfc-tip')].map((e) => e.textContent) + ' | pressed ' + [...b.querySelectorAll('[aria-pressed=true]')].map((e) => e.textContent) + ' | lowest ' + [...b.querySelectorAll('.clch-low')].map((e) => !e.hidden); });
  say('\n## comparison'); for (const p of [100000, 150000, 250000, 400000, 150000]) { await pg.click('#fee-comparison button[data-p="' + p + '"]'); await pg.waitForTimeout(700); say(p, await cmp()); }
  for (const [i, r] of (await pg.locator('#fee-comparison li.amfc-row').all()).entries()) { await r.focus(); await pg.waitForTimeout(60); say('row', i, await r.evaluate((e) => { const t = e.querySelector('.amfc-tip'), c = getComputedStyle(t), x = t.getBoundingClientRect(); return [c.display, c.position, c.backgroundColor, c.color, Math.round(x.width), Math.round(x.height)].join(' '); })); }
  say('events', await pg.evaluate(() => window.__ev), 'posts', pg.log, 'errors', pg.errs);
  await pg.click('#po2-main a[href="#match"]'); await pg.waitForTimeout(900); say('match link', await pg.evaluate(() => [location.hash, Math.round(document.getElementById('match').getBoundingClientRect().top)])); await pg.context().close();
  // grow-in of the chart, with motion on
  pg = await fresh(P, { motion: 1 }); const gr = () => pg.evaluate(() => [document.querySelectorAll('.clch-feefig .clch-pre').length, getComputedStyle(document.querySelector('.clch-fl .clch-g')).clipPath]); say('\n## motion: before', await gr()); await pg.locator('.clch-fl-plot').scrollIntoViewIfNeeded(); await pg.waitForTimeout(1800); say('after', await gr(), 'errors', pg.errs); await pg.context().close();
  }
  if (part !== 'calc') { // ---- the form
  let pg = await fresh(P); await pg.click('#po2-main section a[href="/sell#form"]'); await pg.waitForTimeout(700); say('\n## free appraisal button', await pg.evaluate(() => [location.pathname + location.hash, Math.round(document.getElementById('gf').getBoundingClientRect().top), document.activeElement.name, document.getElementById('gf').className]));
  await pg.goBack(); await pg.waitForTimeout(400); say('back', await pg.evaluate(() => location.pathname + location.hash));
  await send(pg); await pg.waitForTimeout(100); say('empty:', await msg(pg)); await fill(pg); say('filled:', await msg(pg));
  for (const [k, v] of [['email', 'nope'], ['phone', '123'], ['postcode', 'B91']]) { await pg.fill('#gf-form [name=' + k + ']', v); await send(pg); await pg.waitForTimeout(100); say('bad', k, await msg(pg)); await pg.fill('#gf-form [name=' + k + ']', F[k]); }
  say('posts so far', pg.log.length); await pg.check('#gf-form [data-me]'); await send(pg); await pg.waitForTimeout(900); say('sent:', sent(pg.log)); say(await msg(pg)); say('events', await pg.evaluate(() => window.__ev), 'boxes', await pg.evaluate(() => window.__renders), 'errors', pg.errs); await pg.context().close();
  for (const [t, o] of [['no monthly tick', {}], ['server says no', { reply: { ok: false, error: 'x' } }], ['check failed', { reply: { ok: false, error: 'security check' } }], ['no token', { init: () => { window.__noTok = 1; } }], ['postcode from the homepage', { init: () => { if (location.hostname) sessionStorage.setItem('aeLbPc', 'WS1 1AA'); } }]]) {
    pg = await fresh(P, o); say('\n## ' + t, 'postcode box', await pg.inputValue('#gf-form [name=postcode]')); await fill(pg, /postcode/.test(t) ? 'postcode' : ''); await send(pg); await pg.waitForTimeout(o.init && /token/.test(t) ? 13000 : 900); say(sent(pg.log), await msg(pg), 'resets', await pg.evaluate(() => window.__resets), 'events', await pg.evaluate(() => window.__ev), pg.errs); await pg.context().close(); }
  }
  await b.close();
})().catch((e) => { console.log('STOPPED', e.message); process.exit(1); });
