// node behave-probate-property-auction.js old|new [width]: works every control on /probate-property-auction and prints what a visitor sees after each step.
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
  const fig = (pg) => pg.evaluate(() => { const f = document.querySelector('figure.cltw'); return { figures: document.querySelectorAll('figure.cltw').length, cls: f.className, big: [...f.querySelectorAll('.cltw-big')].map((e) => e.innerText), bars: [...f.querySelectorAll('.cltw-bar')].map((e) => Math.round(e.getBoundingClientRect().width)).join(','), when: document.querySelectorAll('.plv-when').length, cta: [...document.querySelectorAll('.plv-cta')].map((e) => e.textContent + ' ' + getComputedStyle(e).display) }; });
  const faq = (pg) => pg.evaluate(() => { const b = [...document.querySelectorAll('.ae-page button')].find((x) => /Do all executors/.test(x.textContent)).parentElement.parentElement; return b.innerText.replace(/\s+/g, ' ') + ' || focus ' + document.activeElement.textContent.slice(0, 30); });
  let pg = await fresh('/probate-property-auction'); say('chart start', await fig(pg)); say('faq start', await faq(pg));
  const Q = '.ae-page article button';
  say('questions', await pg.locator(Q).count());
  for (const i of [1, 1, 0, 2, 3, 3, 0]) { await pg.locator(Q).nth(i).click(); await pg.waitForTimeout(100); say('faq click', i, await faq(pg)); }
  await pg.locator(Q).nth(2).focus(); await pg.keyboard.press('Enter'); await pg.waitForTimeout(100); say('faq Enter 2', await faq(pg)); await pg.keyboard.press('Space'); await pg.waitForTimeout(100); say('faq Space 2', await faq(pg));
  const tips = await pg.evaluate(() => { const o = []; document.querySelectorAll('.cltw-bar').forEach((e) => { e.focus(); const c = getComputedStyle(e, '::after'); o.push(c.content + ' ' + c.width + ' ' + c.left); }); return o; }); say('tips', tips);
  say('errors', pg.errs); await pg.context().close();
  // with motion: the chart draws itself when it comes into view and the number counts up to 10
  { const c = await L.ctxFor(b, w); await L.route(c, worker); const g = await L.open(c, '/probate-property-auction', { walk: false }); await g.waitForTimeout(4000); say('motion, before it is seen', (await fig(g)).cls); await g.evaluate(() => document.querySelector('figure.cltw').scrollIntoView({ block: 'center', behavior: 'instant' })); await g.waitForTimeout(2600); say('motion, after', await fig(g), g.errs); await c.close(); }
  if (w < 1000) { pg = await fresh('/probate-property-auction'); await pg.click('.plv-cta'); await pg.waitForTimeout(900); say('button goes to', await pg.evaluate(() => Math.round(document.getElementById('plv-form').getBoundingClientRect().top) + ' ' + location.hash)); await pg.context().close(); }
  // ---- the form
  const F = { address: '1 Test Street', postcode: 'st4 5ab', name: 'Test <Person>', phone: '07000 000000', email: 'test@example.com' };
  const msg = (p) => p.evaluate(() => { const m = document.querySelector('.lb-msg'); return (m.hidden ? '(hidden) ' : '') + m.textContent + ' | bad: ' + [...document.querySelectorAll('.lb-bad')].map((e) => e.name).join(',') + ' | focus ' + (document.activeElement.name || document.activeElement.tagName) + ' | aria ' + [...document.querySelectorAll('[aria-invalid]')].map((e) => e.name); });
  pg = await fresh('/probate-property-auction'); const send = () => pg.click('#plv-form button');
  await send(); await pg.waitForTimeout(100); say('\n## form empty:', await msg(pg));
  for (const k in F) await pg.fill('[name=' + k + ']', F[k]);
  say('fields', await pg.evaluate(() => [...document.querySelectorAll('#plv-form input,#plv-form button')].map((e) => [e.name, e.type, e.required, e.autocomplete, e.getAttribute('aria-label')].join('/')))); say('after filling:', await msg(pg));
  for (const [k, v] of [['email', 'nope'], ['phone', '123'], ['postcode', 'ST4']]) { await pg.fill('[name=' + k + ']', v); await send(); await pg.waitForTimeout(100); say('bad ' + k + ':', await msg(pg)); await pg.fill('[name=' + k + ']', F[k]); }
  const parts = (l) => l.map((x) => x.method + ' ' + x.url + ' ' + [...x.body.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)].map((m) => m[1] + '=' + m[2]).join(' ; ') + (/name=/.test(x.body) ? '' : x.body));
  await pg.check('[data-me]'); await send(); await pg.waitForTimeout(700); say('sent:', parts(pg.log)); say('done box:', await pg.evaluate(() => { const d = document.querySelector('.lb-done'); return d ? d.outerHTML : 'NONE'; }), 'form display', await pg.evaluate(() => document.getElementById('plv-form').style.display));
  say('events', await pg.evaluate(() => window.__ev), 'errors', pg.errs); await pg.context().close();
  for (const [t, path, o, act] of [
    ['server says no', '/probate-property-auction', { reply: { ok: false, error: 'x' } }, null],
    ['server: check failed', '/probate-property-auction', { reply: { ok: false, error: 'security check' } }, null],
    ['?postcode + commercial', '/probate-property-auction?postcode=b91%203aa&type=commercial', {}, null],
    ['old #form address', '/probate-property-auction#form', {}, null],
    ['#plv-form address', '/probate-property-auction#plv-form', {}, null],
    ['saved postcode', '/probate-property-auction', { init: () => { if (location.hostname) sessionStorage.setItem('aePostcode', 'WS1 1AA'); } }, null]]) {
    pg = await fresh(path, o); await pg.waitForTimeout(3200);
    say('\n## ' + t + ': before', await pg.evaluate(() => ({ pc: document.querySelector('[name=postcode]').value, formTop: Math.round(document.getElementById('plv-form').getBoundingClientRect().top), y: scrollY > 0 })));
    if (act) await act(pg); for (const k in F) if (k !== 'postcode' || !/postcode/.test(t)) await pg.fill('[name=' + k + ']', F[k]);
    await send(); await pg.waitForTimeout(700); say(parts(pg.log)); say(await msg(pg), await pg.evaluate(() => [document.querySelector('#plv-form button').textContent, document.querySelector('#plv-form button').disabled, window.__resets, !!document.querySelector('.lb-done')]), pg.errs); await pg.context().close();
  }
  await b.close();
})().catch((e) => { console.log('STOPPED', e.message); process.exit(1); });
