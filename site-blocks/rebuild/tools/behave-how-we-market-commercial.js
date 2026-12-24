// node tools/behave-how-we-market-commercial.js [width]: works every control of the new page and checks the result (BLOCK=/abs/file.js).
// POSTs are caught and answered here: nothing is sent. What the form sends is compared with today's live page, typed the same way.
const L = require('./lib'), { chromium } = require('playwright');
const w = +(process.argv.slice(2).find((x) => /^\d+$/.test(x)) || 390), PATH = '/how-we-market-commercial', PICS = !!process.env.PICS;
const TS = 'window.turnstile={render:function(b,o){setTimeout(function(){o.callback&&o.callback("TESTTOKEN")},50);return 1},reset:function(){},getResponse:function(){return "TESTTOKEN"}};setTimeout(function(){window.__aeLbTs&&window.__aeLbTs()},0);';
let bad = 0, errs = []; const ok = (t, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + t, c ? '' : x); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), NEW = L.newWorker(), OLD = L.LIVE;
  const fresh = async (path, o = {}) => {
    const c = await L.ctxFor(b, w, o.h, { reducedMotion: 'reduce', ...(o.ctx || {}) }), log = []; if (o.init) await c.addInitScript(o.init);
    await L.route(c, o.worker || NEW, { log, stub: { 'turnstile/v0/api.js': TS }, onPost: async (r) => o.drop ? r.abort() : (o.slow && await new Promise((k) => setTimeout(k, o.slow)), r).fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o.reply || { ok: true }) }) });
    let p; if (o.ctx) { p = await c.newPage(); p.errs = []; await p.goto(L.SITE + path); } else p = await L.open(c, path, { walk: false });
    p.log = log; p.shut = async () => { errs = errs.concat(p.errs); await c.close(); }; return p;
  };
  const vis = (p, s) => p.locator(s).first().isVisible(), msg = (p) => p.locator('#gf .gf-msg').innerText().catch(() => '');
  const fields = (p) => p.log.filter((x) => /register\/submit/.test(x.url)).map((x) => [['(address)', x.method + ' ' + x.url], ['(kind)', x.type.split(';')[0]], ...[...x.body.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)].map((m) => [m[1], m[2]])]);
  const differ = (a, c) => { const out = []; if (a.length !== 1 || c.length !== 1) return ['sends: today ' + a.length + ', new ' + c.length]; for (let i = 0; i < Math.max(a[0].length, c[0].length); i++) { const x = a[0][i] || ['-', '-'], y = c[0][i] || ['-', '-']; if (x[0] !== y[0] || x[1] !== y[1]) out.push(i + ': today ' + x.join('=') + ', new ' + y.join('=')); } return out; };
  const top = (p, s = '#gf') => p.evaluate((q) => Math.round(document.querySelector(q).getBoundingClientRect().top), s);
  const box = (p, s) => p.evaluate((q) => { const e = document.querySelector(q), r = e && e.getBoundingClientRect(); return r && [r.left, r.top, r.right, r.bottom].map(Math.round); }, s);
  const near = (y) => y > 55 && y < 190;
  const ALL = { name: 'Test <Person>', phone: '07000 000000', postcode: 'st4 5ab', email: 'test@example.com', address: '1 Test Street' };
  const fill = async (p, f) => { for (const k in f) await p.fill('#gf-form [name=' + k + ']', f[k]); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(350); }; // the site's address list closes when the box is left
  const BTN = '#gf-form button';

  // the form: errors
  let p = await fresh(PATH); const H = p.viewportSize().height;
  ok('it is the new page', await p.locator('.mc-hero').count() === 1 && await p.locator('h1').count() === 1);
  if (w < 768 || w > 900) ok('first screen: the ask is in view', (await box(p, '.mc-say .sx-b'))[3] < H, JSON.stringify([await box(p, '.mc-say .sx-b'), H]));
  ok('monthly email starts unticked', !(await p.isChecked('#gf-form [data-me]')));
  await p.click(BTN); await p.waitForTimeout(150); ok('empty form: five boxes marked, nothing sent', await p.locator('#gf .gf-bad').count() === 5 && /marked in red/.test(await msg(p)) && !p.log.length, await p.locator('#gf .gf-bad').count() + await msg(p));
  await fill(p, { ...ALL, postcode: 'ST4' }); await p.click(BTN); ok('short postcode', /full postcode/.test(await msg(p)), await msg(p));
  await fill(p, { postcode: ALL.postcode, phone: '123' }); await p.click(BTN); ok('short phone', /phone/.test(await msg(p)), await msg(p));
  await fill(p, { phone: ALL.phone, email: 'nope' }); await p.click(BTN); ok('bad email', /email/.test(await msg(p)), await msg(p)); if (PICS) await p.screenshot({ path: L.RB + 'out/s-error-' + w + '.png' });
  ok('nothing sent while there are errors', !p.log.length); await p.shut();
  // the form: what is sent, today and new
  const run = async (worker, set) => { const q = await fresh(PATH, { worker, init: set.init, reply: set.reply, slow: set.slow, drop: set.drop }), f = { ...ALL, ...(set.f || {}) }; if (set.pre) delete f.postcode;
    if (worker === NEW && set.pick) { await q.locator('.mc-w:has([value=land])').click(); await q.click('.mc-yes'); await q.locator('.mc-dr').click(); await q.fill('#mc-p', '900000'); }
    await fill(q, f); if (set.tick) await q.check('#gf-form [data-me]'); if (set.enter) { await q.focus('#gf-form [name=address]'); await q.keyboard.press('Enter'); } else await q.click(BTN);
    if (set.twice) { await q.evaluate(() => { const f = document.getElementById('gf-form'); for (let i = 0; i < 3; i++) { f.querySelector('button').click(); f.requestSubmit && f.requestSubmit(); } }); await q.keyboard.press('Enter'); }
    await q.waitForTimeout(set.slow ? set.slow + 900 : 900); return q; };
  const pair = async ([t, set]) => { const [o, n] = await Promise.all([run(OLD, set), run(NEW, set)]), a = fields(o), c = fields(n), d = differ(a, c);
    const all = (q) => JSON.stringify(q.log.map((x) => x.method + ' ' + x.url)); ok('sends what today\'s page sends, field by field: ' + t, !d.length && c[0].length > 8, d.join(' | ')); ok('  and the same requests in all', all(o) === all(n), all(o) + all(n));
    if (t === 'plain') { for (const [k, v] of c[0] || []) console.log('       ' + k + ' = ' + v); const y = await box(n, '.gf-done'); ok('done panel in view', y && y[1] > 55 && y[1] < H - 100, JSON.stringify(y)); if (PICS) await n.screenshot({ path: L.RB + 'out/s-done-' + w + '.png' }); await n.evaluate(() => { scrollTo(0, 0); document.querySelector('.mc-say .sx-b').click(); }); await n.waitForTimeout(300); ok('afterwards the links go to the note', near(await top(n)), await top(n)); }
    await o.context().close(); await n.shut(); };
  await Promise.all([['plain', {}], ['ticked, sent with Enter', { tick: 1, enter: 1 }], ['everything on the page used first', { pick: 1 }], ['postcode kept from another page', { init: () => { sessionStorage.setItem('aeLbPc', 'WS1 1AA'); }, pre: 1 }], ['odd typing', { f: { name: "  O'Neil-Žák ", phone: '+44 7000 000000', postcode: 'st45ab', email: ' Test@Example.com ', address: 'Unit 3, "The Yard" & Co' } }]].map(pair));
  p = await run(NEW, { reply: { ok: false, error: 'x' } }); ok('refused send: says so, can be tried again', /did not send/.test(await msg(p)) && await p.isEnabled(BTN) && await p.innerText(BTN) === 'Request my free appraisal', await msg(p) + await p.innerText(BTN)); await p.shut();
  p = await run(NEW, { drop: 1 }); ok('no connection: says so, keeps the typing, can be tried again', /did not send/.test(await msg(p)) && await p.isEnabled(BTN) && await p.inputValue('#gf-form [name=email]') === ALL.email, await msg(p)); if (PICS) await p.screenshot({ path: L.RB + 'out/s-failed-' + w + '.png' }); await p.shut();
  p = await run(NEW, { twice: 1, slow: 700 }); ok('pressed again and again: one send', fields(p).length === 1 && await vis(p, '.gf-done'), fields(p).length); await p.shut();

  // the property type
  p = await fresh(PATH); await p.waitForTimeout(900);
  const st = () => p.evaluate(() => { const v = (s) => [...document.querySelectorAll(s)].filter((e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map((e) => e.textContent.replace(/\s+/g, ' ').trim()); return { radio: document.querySelector('.mc-w input:checked').value, tabs: [...document.querySelectorAll('[data-pick][aria-pressed=true]')].map((e) => e.dataset.pick).join(), pic: [...document.querySelectorAll('.mc-pic picture.mc-on')].map((e) => e.dataset.t).join(), got: (() => { const i = document.querySelector('.mc-pic picture.mc-on img'); return i.complete && i.naturalWidth > 0; })(), h2: document.querySelector('.mc-plan h2').innerText.replace(/\s+/g, ' ').trim(), plate: v('.mc-plate [data-t]').join('/'), cur: [...new Set([...document.querySelectorAll('.mc-cur')].map((e) => e.dataset.t))].join(), title: v('.mc-ft [data-t]').join('/'), route: document.querySelector('.mc-routes').dataset.route }; });
  const seen = new Set(), RT = { land: 'auc', let: 'open' };
  for (const k of ['shop', 'industrial', 'land', 'let', 'office']) { await p.locator('.mc-w:has([value=' + k + '])').click(); await p.waitForTimeout(250); const s = await st(); seen.add(s.h2 + s.plate); ok('first screen pick ' + k + ': photo, buyers, plan, listing and route follow', s.radio === k && s.tabs === k && s.pic === k && s.cur === k && s.got && s.route === (RT[k] || 'both') && !/what\?/.test(s.h2), JSON.stringify(s)); }
  ok('five different answers', seen.size === 5, [...seen].join(' | ')); console.log('       ' + [...seen].join('\n       '));
  for (const k of ['land', 'let', 'shop']) { await p.click('[data-pick=' + k + ']'); await p.waitForTimeout(100); const s = await st(); ok('plan tab ' + k + ' moves the first screen too', s.radio === k && s.pic === k && s.tabs === k, JSON.stringify(s)); }
  await p.focus('.mc-w [value=shop]'); await p.keyboard.press('ArrowDown'); ok('arrow keys', (await st()).cur === 'office', JSON.stringify(await st())); await p.waitForTimeout(600); ok('read out once', /buyers: /.test(await p.textContent('#mc-told')), await p.textContent('#mc-told'));
  if (await vis(p, '.mc-see')) { await p.click('.mc-see'); await p.waitForTimeout(400); ok('See the plan', (await top(p, '#plan')) < 190 && (await top(p, '#plan')) > -10, await top(p, '#plan')); }
  // the example listing
  const li = () => p.locator('.mc-out li span').allInnerTexts().then((a) => a.join());
  ok('listing starts as a draft', await li() === 'Waiting,Waiting,Waiting' && await vis(p, '.mc-s0')); await p.click('.mc-yes'); await p.waitForTimeout(700); ok('yes puts it live', await li() === 'Live,Live,Live' && /Live on/.test(await p.textContent('#mc-said')) && await p.innerText('.mc-yes') === 'Back to the draft' && await p.locator('.mc-here b').innerText() === 'Viewings', await li()); await p.click('.mc-yes'); ok('and back', await li() === 'Waiting,Waiting,Waiting');
  ok('drone starts off', !(await p.isChecked('#mc-drone'))); await p.locator('.mc-dr').click(); await p.waitForTimeout(500); ok('drone tick shows the drone frame', await p.isChecked('#mc-drone') && await vis(p, '#mc-fly') && (await box(p, '#mc-fly'))[3] - (await box(p, '#mc-fly'))[1] > 40); await p.locator('.mc-dr').click();
  // the fee
  const g = (n) => '£' + Math.round(n).toLocaleString('en-GB'), fee = () => p.evaluate(() => ['fee', 'price', 'why'].map((k) => document.querySelector('[data-mc=' + k + ']').textContent).join(' '));
  ok('fee at the start', await fee() === '£9,600 £400,000 2.4% of the sale price', await fee());
  for (const v of [50000, 240000, 250000, 260000, 1230000, 2000000]) { await p.fill('#mc-p', String(v)); ok('fee at ' + v, (await fee()).startsWith(g(Math.max(6000, v * 0.024)) + ' ' + g(v)) && /smallest/.test(await fee()) === v < 250000, await fee()); }
  await p.focus('#mc-p'); await p.keyboard.press('Home'); ok('fee: keyboard', (await fee()).startsWith('£6,000 £50,000')); await p.keyboard.press('ArrowRight'); ok('fee: 10,000 a step', (await fee()).startsWith('£6,000 £60,000'));
  // questions
  if (w < 901) { ok('phone: three questions first', await p.locator('.mc-ql details:visible').count() === 3); await p.click('.mc-more'); ok('all 9 on a tap, the button goes, focus on the fourth', await p.locator('.mc-ql details:visible').count() === 9 && !(await vis(p, '.mc-more')) && await p.evaluate(() => document.activeElement === document.querySelectorAll('.mc-ql summary')[3])); } else ok('computer: all questions show', await p.locator('.mc-ql details:visible').count() === 9 && !(await vis(p, '.mc-more')));
  { const n = await p.locator('.mc-ql details').count(); let good = 0; for (let i = 0; i < n; i++) { const d = p.locator('.mc-ql details').nth(i); await d.locator('summary').click(); if (await d.evaluate((e) => e.open && e.lastElementChild.offsetHeight > 20)) good++; await d.locator('summary').click(); if (await d.evaluate((e) => !e.open)) good++; } ok('every question opens and closes (' + n + ')', n > 7 && good === 2 * n, good); }
  // links, words, photos
  const need = ['/', '/commercial', '/fees', '/guides/buying-commercial-property-use-classes-and-leases', '/guides/commercial-property-costs-tax-and-checks', '/auctions', '/how-we-market-auction', '/how-we-market', '/privacy', '/book-a-valuation', 'tel:+441218150208', 'https://wa.me/441218150208'], have = await p.evaluate(() => [...document.querySelectorAll('#po2-main a')].map((a) => a.getAttribute('href')));
  ok('all links kept', need.every((x) => have.includes(x)), need.filter((x) => !have.includes(x)).join()); ok('one booking link only', have.filter((x) => x === '/book-a-valuation').length === 1);
  { const ids = await p.evaluate(() => [...document.querySelectorAll('#po2-main img')].map((i) => ((i.currentSrc || i.src || i.dataset.src || '').match(/photo-([\w-]+)/) || [])[1])); ok('no photo twice', new Set(ids).size === ids.length && !ids.includes(undefined), ids.join()); }
  { const r = await p.evaluate(() => { const t = document.getElementById('po2-main').textContent; return (t.match(/honest|genuine|guarantee|hassle|stress-free|lettings|[—!]/gi) || []).join(); }); ok('no barred words', !r, r); }
  // phone bar, taps, cut text
  const at = async (s) => { await p.evaluate((q) => { document.activeElement.blur(); scrollTo(0, q === 0 ? 0 : document.querySelector(q).getBoundingClientRect().top + scrollY - 100); }, s); await p.waitForTimeout(450); return p.evaluate(() => { const c = getComputedStyle(document.getElementById('sx-bar')); return c.display !== 'none' && c.visibility === 'visible'; }); };
  if (w < 901) ok('bar: off at the top, on lower down, off at the form', !(await at(0)) && await at('.mc-time') && !(await at('#sx-end'))); else ok('no bar on a computer', !(await at('.mc-time')));
  if (w < 901) { const s = await p.evaluate(() => [...document.querySelectorAll('#po2-main :is(a,button,input,select,summary)')].filter((e) => e.offsetWidth && !e.matches('.gf-hp')).filter((e) => (e.closest('label') || e).getBoundingClientRect().height < 43.5).map((e) => e.outerHTML.slice(0, 90))); ok('tap targets 44px', !s.length, s.join(' | ')); }
  for (const k of ['shop', 'industrial', 'land', 'let', 'office']) { await p.evaluate((v) => document.querySelector('[data-pick=' + v + ']').click(), k); const r = await p.evaluate(() => { const c = [...document.querySelectorAll('#po2-main :is(h1,h2,h3,p,a,b,span,dt,dd,button,input,li)')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && !e.matches('.gf-hp,.sx-vh,.mc-s1') && !e.closest('.mc-tabs') && getComputedStyle(e).visibility !== 'hidden' && (r.right > innerWidth + 1 || r.left < -1); }).map((e) => e.outerHTML.slice(0, 90)); if (document.documentElement.scrollWidth > document.documentElement.clientWidth) c.push('sideways'); return c; }); ok('nothing cut off: ' + k, !r.length, r.join(' | ')); }
  await p.evaluate(() => { scrollTo(0, 0); document.querySelector('.mc-say .sx-b').click(); }); await p.waitForTimeout(400); ok('the ask goes to the form', near(await top(p)), await top(p));
  if (w < 901) { await at('.mc-time'); await p.click('#sx-bar a[href="#gf"]'); await p.waitForTimeout(400); ok('the bar goes to the form', near(await top(p)), await top(p)); } await p.shut();
  // anchors, big text, scripts off
  await Promise.all(['gf', 'mk-inc', 'plan', 'fee', 'gf-form'].map(async (s) => { const q = await fresh(PATH + '#' + s); await q.waitForTimeout(2600); const y = await top(q, '#' + s); ok('arriving at #' + s, y > -5 && y < 330, y); await q.shut(); }));
  p = await fresh(PATH); { const r = await p.evaluate(() => { const a = [...document.querySelectorAll('#po2-main, #po2-main *')].map((e) => [e, parseFloat(getComputedStyle(e).fontSize)]); a.forEach(([e, s]) => e.style.setProperty('font-size', s * 2 + 'px', 'important')); return [...document.querySelectorAll('#po2-main :is(h1,p,button,summary,dd,label,input)')].filter((e) => { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); return q.width > 2 && !e.closest('.mc-tabs,.sx-vh,.mc-gan,.mc-pic,.mc-stamp,.mc-big') && getComputedStyle(e).visibility !== 'hidden' && q.right > innerWidth + 1; }).map((e) => e.outerHTML.slice(0, 80)); }); ok('text at 200%: reading text and buttons stay on the page', !r.length, r.join(' | ')); } await p.shut();
  p = await fresh(PATH, { ctx: { javaScriptEnabled: false } });
  { const n = async (s) => p.locator(s + ':visible').count(); const r = [await n('.mc-plans > *'), await n('.mc-tabs'), await n('.mc-yes'), await n('.mc-ch input'), await n('#gf-form input[type=text],#gf-form input[type=tel],#gf-form input[type=email]'), await n('.sx-off')]; ok('scripts off: every plan reads, no dead controls, form boxes and a note show', r[0] >= 5 && !r[1] && !r[2] && !r[3] && r[4] >= 5 && r[5] === 1, r.join()); if (PICS) await p.screenshot({ path: L.RB + 'out/s-nojs-' + w + '.png', fullPage: true }); } await p.shut();
  ok('no script errors', !errs.length, errs.join(' | ')); await b.close(); console.log(w + ': ' + (bad ? bad + ' FAULTS' : 'all good')); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('STOPPED', e); process.exit(1); });
