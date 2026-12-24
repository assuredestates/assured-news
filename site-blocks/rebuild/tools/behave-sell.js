// node tools/behave-sell.js [new] [width]: works every control on the new /sell at one width and checks the result.
// POSTs are caught and answered here: nothing is sent. What the form sends is compared with what today's page sends
// (today's build: /home/user/rebuild/block/dist/rebuild-block.js, or TODAY=/abs/file.js). PICS=1 also saves the states to pics/.
const L = require('./lib'), { chromium } = require('playwright');
const w = +(process.argv.slice(2).find((x) => /^\d+$/.test(x)) || 390), PICS = !!process.env.PICS;
const TODAY = process.env.TODAY || '/home/user/rebuild/block/dist/rebuild-block.js';
const TS = 'window.turnstile={render:function(b,o){setTimeout(function(){o.callback&&o.callback("TESTTOKEN")},50);return 1},reset:function(){},getResponse:function(){return "TESTTOKEN"}};setTimeout(function(){window.__aeLbTs&&window.__aeLbTs()},0);';
let bad = 0, errs = []; const ok = (t, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + t, x); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), NEW = L.newWorker(), OLD = Object.assign(L.wrap(TODAY, 'RB_INNER', L.OLD, 'RB_PAGES').worker, { __rb: 1 });
  const fresh = async (path, o = {}) => {
    const c = await L.ctxFor(b, w, o.h, { reducedMotion: 'reduce', ...(o.ctx || {}) }), log = []; if (o.init) await c.addInitScript(o.init);
    await L.route(c, o.worker || NEW, { log, stub: { 'turnstile/v0/api.js': TS }, onPost: (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o.reply || { ok: true }) }) });
    let p; if (o.ctx) { p = await c.newPage(); p.errs = []; await p.goto(L.SITE + path); } else p = await L.open(c, path, { walk: false });
    p.log = log; p.shut = async () => { errs = errs.concat(p.errs); await c.close(); }; return p;
  };
  const vis = (p, s) => p.locator(s).first().isVisible(), msg = (p) => p.locator('.lb-msg').innerText().catch(() => '');
  const sent = (p) => p.log.filter((x) => /register\/submit/.test(x.url)).map((x) => [...x.body.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)].map((m) => m[1] + '=' + m[2]).join(' ; ')).join(' || ');
  const pic = (p, n) => PICS ? p.screenshot({ path: L.RB + 'pics/' + n + '-' + w + '.png' }) : 0;
  const top = (p, s = '#form') => p.evaluate((q) => Math.round(document.querySelector(q).getBoundingClientRect().top), s);
  const box = (p, s) => p.evaluate((q) => { const e = document.querySelector(q), r = e && e.getBoundingClientRect(); return r && [r.left, r.top, r.right, r.bottom].map(Math.round); }, s);
  const hit = (a, c) => a && c && a[0] < c[2] && a[2] > c[0] && a[1] < c[3] && a[3] > c[1];
  const ONE = { address: '1 Test Street', postcode: 'st4 5ab' }, TWO = { name: 'Test <Person>', phone: '07000 000000', email: 'test@example.com' };
  const fill = async (p, f) => { for (const k in f) await p.fill('[name=' + k + ']', f[k]); };

  // the form: steps, errors, sending
  let p = await fresh('/sell');
  ok('step 1: address and postcode only', await vis(p, '[name=address]') && await vis(p, '[name=postcode]') && !(await vis(p, '[name=name]')) && !(await vis(p, '.sx-send')) && await vis(p, '.sx-alt a') && await vis(p, '.plv-call'));
  await p.click('.sx-next'); ok('empty step 1 marks both boxes', await p.locator('.lb-bad:visible').count() === 2 && /marked in red/.test(await msg(p)), await msg(p)); await pic(p, 'error');
  await fill(p, { address: '1 Test Street', postcode: 'ST4' }); await p.click('.sx-next'); ok('short postcode', /full postcode/.test(await msg(p)) && await vis(p, '[name=postcode].lb-bad'));
  await p.fill('[name=postcode]', 'st4 5ab'); ok('the message goes when the box is put right', !(await msg(p)) && !(await p.locator('.lb-bad').count()));
  const bg = await box(p, '.sx-bg'); await p.focus('[name=postcode]'); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  ok('Enter opens step 2 and sends nothing', await vis(p, '[name=name]') && await vis(p, '.sx-send') && !(await vis(p, '[name=address]')) && !p.log.length && await p.evaluate(() => document.activeElement.name) === 'name');
  ok('step 2 shows the address and hides the other ways in', /1 Test Street, ST4 5AB/.test(await p.innerText('.sx-for')) && /2/.test(await p.innerText('.sx-count')) && !(await vis(p, '.sx-alt')) && !(await vis(p, '.plv-cw')));
  await p.waitForTimeout(200); await pic(p, 'step2'); const chat = await box(p, '.ae-chat-ph'), s2 = await box(p, '.sx-send'), tk = await box(p, '.me-tick input'), h = p.viewportSize().height;
  ok('send button and tick box on the screen, clear of the chat button', s2[3] <= h && !hit(chat, s2) && !hit(chat, tk), JSON.stringify({ chat, send: s2, tick: tk, h }));
  if (w > 900) { const n = await box(p, '.sx-bg'), y = await p.evaluate(() => scrollY); ok('the photo did not move or change size', n[3] - n[1] === bg[3] - bg[1] && n[1] + y === bg[1]); }
  await p.click('.sx-back'); ok('Change brings step 1 back, still filled', await vis(p, '[name=address]') && await p.inputValue('[name=address]') === '1 Test Street' && await vis(p, '.plv-call')); await p.click('.sx-next');
  await p.click('.sx-send'); ok('empty step 2 marks three boxes', await p.locator('.lb-bad:visible').count() === 3, await msg(p)); await pic(p, 'error2');
  await fill(p, { ...TWO, email: 'nope' }); await p.click('.sx-send'); ok('bad email', /email/.test(await msg(p)));
  await fill(p, { ...TWO, phone: '123' }); await p.click('.sx-send'); ok('short phone', /phone/.test(await msg(p))); await fill(p, TWO);
  ok('monthly email starts unticked', !(await p.isChecked('[data-me]')));
  await p.evaluate(() => { document.querySelector('[name=postcode]').value = 'ST4'; }); await p.click('.sx-send'); await p.waitForTimeout(150);
  ok('a fault in the hidden step brings it back', await vis(p, '[name=postcode].lb-bad') && /full postcode/.test(await msg(p)) && !p.log.length);
  await p.shut();
  // the same answers on today's page and on this one must send the same fields, in the same order
  const run = async (worker, set) => { const isNew = worker === NEW, q = await fresh(set.path || '/sell', { worker, init: set.init, reply: set.reply }); await q.waitForTimeout(set.wait || 300); const f = { ...ONE, ...TWO }; if (set.pre) delete f.postcode;
    if (isNew) { await fill(q, set.pre ? { address: f.address } : ONE); await q.click('.sx-next'); await fill(q, TWO); } else await fill(q, f);
    if (set.route) await q.selectOption('[name=route]', set.route); if (set.sit) await q.selectOption('[name=situation]', { index: set.sit }); if (set.tick) await q.check('[data-me]');
    if (set.enter) { await q.focus('[name=email]'); await q.keyboard.press('Enter'); } else await q.click(isNew ? '.sx-send' : '#form button'); await q.waitForTimeout(900); return q; };
  for (const [t, set] of [['plain', {}], ['every choice, ticked, sent with Enter', { route: 'Auction', sit: 1, tick: 1, enter: 1 }], ['not sure', { route: 'Not sure yet, advise me', sit: 5 }], ['open market', { route: 'Open market' }],
    ['?postcode=ST4 1AA', { path: '/sell?postcode=ST4%201AA', pre: 1, wait: 3000 }], ['from the homepage, commercial', { path: '/sell?postcode=b91%203aa&type=commercial', pre: 1, wait: 3000 }], ['postcode kept from another page', { init: () => { sessionStorage.setItem('aePostcode', 'WS1 1AA'); }, pre: 1, wait: 900 }]]) {
    const o = await run(OLD, set), n = await run(NEW, set), a = sent(o), c = sent(n); ok('sends what today\'s page sends: ' + t, a && a === c, c === a ? c : '\n   today ' + a + '\n   new   ' + c);
    if (t === 'plain') { ok('thank-you note shown, in view', await vis(n, '.lb-done') && Math.abs(await top(n, '.lb-done') - 96) < 120, await top(n, '.lb-done')); await pic(n, 'done');
      await n.evaluate(() => { document.activeElement.blur(); document.querySelector('#sx-end a.sx-b').click(); }); await n.waitForTimeout(300); ok('after sending, "Free valuation" goes to the note', Math.abs(await top(n, '.lb-done') - 96) < 120); }
    await o.context().close(); await n.shut();
  }
  p = await run(NEW, { reply: { ok: false, error: 'x' } }); ok('a refused send says so and can be tried again', /did not send/.test(await msg(p)) && await p.innerText('.sx-send') === 'Request my free valuation' && await p.isEnabled('.sx-send')); await p.shut();
  for (const [t, u, init, pc] of [['/sell#form', '/sell#form', null, ''], ['/sell?postcode=ST4 1AA', '/sell?postcode=ST4%201AA', null, 'ST4 1AA'], ['carried over + #form', '/sell#form', () => { sessionStorage.setItem('aeLbPc', 'ST1 1AA'); }, 'ST1 1AA']]) {
    p = await fresh(u, { init }); await p.waitForTimeout(3000); const y = await top(p), n = await box(p, '.sx-next'), v = await p.inputValue('[name=postcode]'); ok('arriving at ' + t, v === pc && y > 60 && y < 130 && n[3] < h, JSON.stringify({ postcode: v, formTop: y, button: n[3] })); await p.shut();
  }

  // the take-home tool
  p = await fresh('/sell'); const I = '[data-rb-price]', net = async () => [await p.inputValue(I), ...(await p.evaluate(() => ['fee', 'vat', 'net', 'fee2', 'vat2', 'net2'].map((k) => document.querySelector('[data-rb=' + k + ']').textContent)))].join(' ');
  const gbp = (n) => (Math.round(n) < 0 ? '-£' : '£') + Math.abs(Math.round(n)).toLocaleString('en-GB'), sums = (v) => { const a = v * 0.012, c = Math.max(2100, v * 0.015) + 350; return [v.toLocaleString('en-GB'), gbp(a), gbp(a / 6), gbp(v - a), gbp(c), gbp(c / 6), gbp(v - c)].join(' '); };
  ok('sums at the start', await net() === sums(185000) && /£182,780/.test(await net()) && /£181,875/.test(await net()), await net());
  for (const [v, e] of [['250k', 250000], ['£325,500', 325500], ['1.5m', 1500000], ['0.5m', 500000], ['325000.50', 325000], ['140000', 140000], ['139999', 139999], ['99999999', 99999999]]) { await p.click(I); await p.fill(I, ''); await p.keyboard.type(v); ok('typed ' + v, await net() === sums(e), await net()); }
  await p.fill(I, ''); await p.waitForTimeout(1100); ok('empty box: a hint, no figures', await vis(p, '.sx-hint') && !(await vis(p, '.sx-vs')) && await p.inputValue(I) === '' && !(await p.textContent('#sx-said'))); await pic(p, 'empty');
  await p.keyboard.type('300000'); await p.waitForTimeout(1200); const said = await p.textContent('#sx-said'); ok('both routes are read out, once', said === 'Open market, you receive £296,400. Traditional auction, you receive £295,150.' && !(await p.evaluate(() => (document.getElementById('plr4f-fee') || {}).textContent)), said);
  ok('slider follows the box', await p.inputValue('.sx-range input') === '300000');
  await p.locator('.sx-range input').scrollIntoViewIfNeeded(); const sl = await p.locator('.sx-range input').boundingBox(); await p.mouse.move(sl.x + sl.width / 2, sl.y + sl.height / 2); await p.mouse.down(); await p.mouse.move(sl.x + sl.width - 2, sl.y + sl.height / 2, { steps: 5 }); await p.mouse.up(); ok('dragging the slider', await net() === sums(500000), await net());
  await p.focus('.sx-range input'); await p.keyboard.press('Home'); ok('slider by keyboard', await net() === sums(50000)); await p.keyboard.press('ArrowRight'); ok('one step is £5,000', await net() === sums(55000));
  await p.fill(I, ''); await p.keyboard.type('345678'); await p.goto(L.SITE + '/fees'); await p.goBack(); await p.waitForTimeout(1600); { const v = Number((await p.inputValue(I)).replace(/\D/g, '')); ok('Back: the typed price is kept, and box, slider and sums agree', v === 345678 && await net() === sums(345678) && Math.abs(await p.inputValue('.sx-range input') - v) <= 2500, await net()); }

  // which route suits me
  const pick = async (a) => { for (let i = 0; i < 3; i++) await p.click('[data-q="' + i + '"] [data-a="' + a[i] + '"]'); };
  const res = async () => (await p.innerText('.sx-res h3')) + ' / ' + (await p.locator('.sx-res li:visible').count()) + ' / ' + (await p.innerText('.sx-res a.sx-b'));
  for (const [a, re, i, txt] of [[[0, 0, 0], /^Open market looks/, 2, 'open market'], [[2, 2, 2], /^Auction is worth/, 1, 'auction'], [[1, 1, 1], /^Both routes/, 3, 'not sure yet']]) {
    await pick(a); const r = await res(); await p.waitForTimeout(150); await pic(p, 'result' + i); await p.click('[data-use]'); await p.waitForTimeout(400);
    ok('route check ' + a, re.test(r) && await p.evaluate(() => document.querySelector('[name=route]').selectedIndex) === i && await p.innerText('.sx-chip b') === txt && Math.abs(await top(p) - 96) < 90, r + ' -> ' + await p.innerText('.sx-chip')); if (i === 1) await pic(p, 'chip'); await p.click('[data-again]'); }
  await p.click('[data-q="0"] [data-a="1"]'); await p.click('[data-q="1"] .sx-prev'); ok('Back in the check', await vis(p, '[data-q="0"]') && await p.locator('.sx-was').count() === 1);

  // questions, links, last ask
  const n = await p.locator('.sx-q').count(); for (let i = 0; i < n; i++) await p.locator('.sx-q summary').nth(i).click(); ok('all ' + n + ' questions open', n === 7 && await p.locator('.sx-q[open] p:visible').count() === 7);
  const faq = await p.evaluate(() => { const t = document.querySelector('.sx-faq').innerText.replace(/\s+/g, ' '); return JSON.parse(document.getElementById('gr-qa-ld').textContent).mainEntity.filter((x) => !t.includes(x.name) || !t.includes(x.acceptedAnswer.text)).map((x) => x.name); }); ok('JSON-LD words are on the page', !faq.length, faq.join());
  const need = ['/fees', '/sold', '/how-we-market', '/our-promise', '/which-route', '/price-guide', '/book-a-valuation', '/instant-valuation', '/probate-property-auction', '/guides/how-to-sell-a-property-fast', '/guides/selling-a-house-during-divorce', '/guides/landlords-selling-up-2026', '/guides/is-auction-right-for-my-property', 'tel:+441218150208', 'https://wa.me/441218150208'];
  const have = await p.evaluate(() => [...document.querySelectorAll('#po2-main a')].map((a) => a.getAttribute('href'))); ok('all links kept', need.every((x) => have.includes(x)), need.filter((x) => !have.includes(x)).join());
  await p.click('#sx-end a.sx-b'); await p.waitForTimeout(500); { const y = await top(p); ok('last ask goes to the form', y >= 60 && y < 190, y); }

  // the phone bar
  const bar = () => p.evaluate(() => { const c = getComputedStyle(document.getElementById('sx-bar')); return c.display !== 'none' && c.visibility === 'visible'; });
  const at = async (s, off = 100) => { await p.evaluate(([q, o]) => { if (document.activeElement) document.activeElement.blur(); scrollTo(0, q === 'top' ? 0 : q === 'foot' ? 1e6 : document.querySelector(q).getBoundingClientRect().top + scrollY - o); }, [s, off]); await p.waitForTimeout(450); return bar(); };
  if (w < 901) {
    ok('bar: not over the form', !(await at('top'))); const on = await at('.sx-show'), c = await box(p, '.ae-chat-ph'), v = await box(p, '#sx-bar a:last-child'); ok('bar: shown lower down, clear of the chat button', on && !hit(c, v) && (!c || v[2] <= c[0]), JSON.stringify({ call: v, chat: c })); await pic(p, 'bar');
    ok('bar: not over the route answers', !(await at('.sx-stage', 600))); ok('bar: back at the questions', await at('.sx-faq')); ok('bar: not at the last ask', !(await at('#sx-end'))); ok('bar: not at the footer', !(await at('foot')));
    await at('.sx-take'); await p.focus(I); await p.waitForTimeout(450); ok('bar: not while typing', !(await bar())); await at('.sx-faq'); await p.click('#sx-bar a'); await p.waitForTimeout(500); ok('bar: goes to the form', Math.abs(await top(p) - 96) < 6);
  } else ok('no bar on a computer', !(await at('.sx-show')));
  // layout
  ok('no sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  if (w < 901) { const small = await p.evaluate(() => [...document.querySelectorAll('#po2-main :is(a,button,input,select,summary)')].filter((e) => e.offsetWidth && !e.matches('.lb-hp') && !e.closest('.sx-q p')).filter((e) => { const r = (e.closest('label') || e).getBoundingClientRect(); return r.height < 43.5; }).map((e) => e.outerHTML.slice(0, 80))); ok('tap targets 44px', !small.length, small.join(' | ')); }
  const cut = await p.evaluate(() => [...document.querySelectorAll('#po2-main :is(h1,h2,h3,p,a,b,span,dt,dd,strong,button,input)')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && !e.matches('.lb-hp') && !e.closest('.sx-sold ul') && (r.right > innerWidth + 1 || r.left < -1 || (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && !/visible/.test(getComputedStyle(e).overflow))); }).map((e) => e.outerHTML.slice(0, 80))); ok('nothing cut off', !cut.length, cut.join(' | ')); await p.shut();
  // scripts off
  p = await fresh('/sell', { ctx: { javaScriptEnabled: false } }); ok('scripts off: every box, both sums and the route guide show', await vis(p, '[name=address]') && await vis(p, '[name=email]') && await vis(p, '[name=situation]') && await vis(p, '.sx-send') && !(await vis(p, '.sx-next')) && !(await vis(p, '.sx-stage')) && await vis(p, '.sx-plain') && await vis(p, '[data-rb=net2]') && !(await vis(p, '.sx-range'))); await pic(p, 'nojs'); await p.shut();
  ok('no script errors', !errs.length, errs.join(' | ')); await b.close(); console.log(w + ': ' + (bad ? bad + ' FAULTS' : 'all good')); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('STOPPED', e); process.exit(1); });
