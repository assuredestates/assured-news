// node behave-sell.js old|new [width]: works every control on /sell and prints what a visitor sees after each step.
// Run it for both and diff the two outputs. Nothing leaves this machine: POSTs are caught and answered here.
const L = require('./lib'); const { chromium } = require('playwright');
const TS = 'window.turnstile={render:function(b,o){setTimeout(function(){o.callback&&o.callback(window.__noTok?"":"TESTTOKEN")},50);return 1},reset:function(){window.__resets=(window.__resets||0)+1},getResponse:function(){return window.__noTok?"":"TESTTOKEN"}};setTimeout(function(){window.__aeLbTs&&window.__aeLbTs()},0);';
(async () => {
  const which = process.argv[2], w = +(process.argv[3] || 1440), worker = which === 'old' ? L.OLD : L.newWorker();
  const b = await chromium.launch(); const say = (...a) => console.log(...a);
  const fresh = async (path, o = {}) => {
    const c = await L.ctxFor(b, w, undefined, { reducedMotion: 'reduce' }); const log = []; let reply = o.reply || { ok: true };
    if (o.init) await c.addInitScript(o.init);
    await c.addInitScript(() => { window.umami = { track: (n, d) => { (window.__ev = window.__ev || []).push(n + ' ' + JSON.stringify(d || {})); } }; });
    await L.route(c, worker, { log, stub: { 'turnstile/v0/api.js': TS }, onPost: (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(reply) }) });
    const pg = await L.open(c, path, { walk: false }); pg.log = log; return pg;
  };
  const vis = (pg, sel) => pg.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : 'NONE'; }, sel);
  const HERO = '.px-sellhero>div', CALC = 'section:has(>div input[aria-label="Expected sale price in pounds"])', INP = 'input[aria-label="Expected sale price in pounds"]';
  const state = async (pg, t) => { say('\n## ' + t); say('hero:', await vis(pg, HERO)); say('calc:', await vis(pg, CALC), '| input', await pg.inputValue(INP), '| blank', await pg.evaluate((i) => document.querySelector(i).closest('section').classList.contains('fx-blank2'), INP), '| route', await pg.evaluate(() => { const s = document.querySelector('select[name=route]'); return s.value + ' / ' + s.options[0].text; }));
    say('styles:', await pg.evaluate(() => [...document.querySelectorAll('.px-sellhero>div>div:nth-of-type(1) button, .ae-page>section:not(.px-b) button')].slice(0, 7).map((e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, c.borderTopColor].join('/'); }).join(' '))); };
  let pg = await fresh('/sell'); await state(pg, 'start');
  await pg.click('.px-sellhero button:has-text("Sell at auction")'); await pg.waitForTimeout(1200); await state(pg, 'hero: auction');
  await pg.click('.px-sellhero button:has-text("Sell on the open market")'); await pg.waitForTimeout(200); await state(pg, 'hero: back to open market');
  await pg.click(CALC + ' button:has-text("Auction")'); await pg.waitForTimeout(200); await state(pg, 'calc: auction');
  for (const x of ['£50,000', '£150,000', '£300,000']) { await pg.click('button:has-text("' + x + '")'); await pg.waitForTimeout(100); await state(pg, 'preset ' + x); }
  for (const v of ['0', '1', '140000', '139999', '99999999', '', 'abc', '250k', '1.5m', '£325,500', '325000.50', '0123']) { await pg.click(INP); await pg.fill(INP, ''); await pg.keyboard.type(v); await pg.waitForTimeout(1100); say('typed', JSON.stringify(v), '=>', await pg.inputValue(INP), await vis(pg, CALC), 'live:', await pg.evaluate(() => (document.getElementById('plr4f-fee') || {}).textContent)); }
  await pg.fill(INP, '345678'); await pg.click(CALC + ' button:has-text("Open market")'); await pg.waitForTimeout(100); await state(pg, 'calc: open market 345678');
  await pg.evaluate((i) => { const e = document.querySelector(i); e.focus(); e.setSelectionRange(3, 3); }, INP); await pg.keyboard.type('9'); say('caret after typing in the middle:', await pg.inputValue(INP), await pg.evaluate((i) => document.querySelector(i).selectionStart, INP));
  const Q = 'section:has(h2:text-is("The questions every seller asks first"))';
  for (const i of [1, 1, 0, 2, 3, 3]) { await pg.locator(Q + ' button').nth(i).click(); await pg.waitForTimeout(100); say('\nfaq click', i, await vis(pg, '.ae-page>section:not(.px-b):not(.px-sellhero):nth-of-type(n+4)') + ' || ' + await pg.evaluate(() => [...document.querySelectorAll('h2')].find((h) => /every seller/.test(h.textContent)).parentElement.innerText.replace(/\s+/g, ' '))); }
  say('\nevents', await pg.evaluate(() => window.__ev), 'posts', pg.log, 'errors', pg.errs); await pg.context().close();
  // ---- the form
  const F = { address: '1 Test Street', postcode: 'st4 5ab', name: 'Test <Person>', phone: '07000 000000', email: 'test@example.com' };
  const msg = (p) => p.evaluate(() => { const m = document.querySelector('.lb-msg'); return (m.hidden ? '(hidden) ' : '') + m.textContent + ' | bad: ' + [...document.querySelectorAll('.lb-bad')].map((e) => e.name).join(',') + ' | focus ' + (document.activeElement.name || document.activeElement.tagName) + ' | aria ' + [...document.querySelectorAll('[aria-invalid]')].map((e) => e.name); });
  pg = await fresh('/sell'); const send = () => pg.click('#form button');
  await send(); await pg.waitForTimeout(100); say('\n## form empty:', await msg(pg));
  for (const k in F) await pg.fill('[name=' + k + ']', F[k]);
  say('after filling:', await msg(pg));
  for (const [k, v] of [['email', 'nope'], ['phone', '123'], ['postcode', 'ST4']]) { await pg.fill('[name=' + k + ']', v); await send(); await pg.waitForTimeout(100); say('bad ' + k + ':', await msg(pg)); await pg.fill('[name=' + k + ']', F[k]); }
  const parts = (l) => l.map((x) => x.method + ' ' + x.url + ' ' + [...x.body.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)].map((m) => m[1] + '=' + m[2]).join(' ; ') + (/name=/.test(x.body) ? '' : x.body));
  await pg.check('[data-me]'); await pg.selectOption('[name=situation]', { index: 1 }); await send(); await pg.waitForTimeout(700); say('sent:', parts(pg.log)); say('done box:', await pg.evaluate(() => { const d = document.querySelector('.lb-done'); return d ? d.outerHTML : 'NONE'; }), 'form display', await pg.evaluate(() => document.getElementById('form').style.display));
  say('events', await pg.evaluate(() => window.__ev), 'errors', pg.errs); await pg.context().close();
  for (const [t, path, o, act] of [
    ['auction card, server says no', '/sell', { reply: { ok: false, error: 'x' } }, (p) => p.click('.px-sellhero button:has-text("Sell at auction")')],
    ['server: check failed', '/sell', { reply: { ok: false, error: 'security check' } }, (p) => p.selectOption('[name=route]', 'Not sure yet, advise me')],
    ['from homepage: ?postcode + commercial', '/sell?postcode=b91%203aa&type=commercial', {}, null],
    ['open market picked', '/sell#form', {}, (p) => p.selectOption('[name=route]', 'Open market')],
    ['saved postcode', '/sell', { init: () => { if (location.hostname) sessionStorage.setItem('aePostcode', 'WS1 1AA'); } }, null]]) {
    pg = await fresh(path, o); await pg.waitForTimeout(3200);
    say('\n## ' + t + ': before', await pg.evaluate(() => ({ pc: document.querySelector('[name=postcode]').value, sit: document.querySelector('[name=situation]').value, formTop: Math.round(document.getElementById('form').getBoundingClientRect().top), y: scrollY > 0 })));
    if (act) await act(pg); for (const k in F) if (k !== 'postcode' || !/postcode/.test(t)) await pg.fill('[name=' + k + ']', F[k]);
    await send(); await pg.waitForTimeout(700); say(parts(pg.log)); say(await msg(pg), await pg.evaluate(() => [document.querySelector('#form button').textContent, document.querySelector('#form button').disabled, window.__resets, !!document.querySelector('.lb-done')]), pg.errs); await pg.context().close();
  }
  await b.close();
})().catch((e) => { console.log('STOPPED', e.message); process.exit(1); });
