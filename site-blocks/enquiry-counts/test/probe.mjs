// Tests the block on live pages in a test browser. Nothing real is sent: every POST is answered here.
import fs from 'fs'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const src = fs.readFileSync(new URL('../block.js', import.meta.url), 'utf8');
const eqcHtml = new Function(src.slice(0, src.lastIndexOf('export default')) + '; return eqcHtml;')();
const B = 'https://assuredestates.co.uk';
const browser = await chromium.launch();
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
async function open(path, mode, vw = 390) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: 800 } });
  await ctx.addInitScript(() => { window.__ev = []; window.umami = { track: (n, d) => window.__ev.push([n, d]) }; });
  await ctx.route('**/*', async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (u.hostname.includes('umami') || u.hostname.includes('googletagmanager')) return route.abort();
    if (u.hostname.includes('challenges.cloudflare.com')) return route.abort();
    if (req.method() === 'POST') {
      if (mode === 'ok') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
      if (mode === 'no') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":false,"error":"check failed for B62 2TQ someone@example.com"}' });
      if (mode === '500') return route.fulfill({ status: 500, contentType: 'text/plain', body: 'x' });
      return route.abort();
    }
    if (req.resourceType() === 'document' && u.origin === B) {
      const r = await route.fetch(); const h = await r.text();
      return route.fulfill({ response: r, body: eqcHtml(h) });
    }
    return route.continue();
  });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(B + path, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  return { ctx, page, errs, ev: () => page.evaluate(() => window.__ev) };
}
const names = (e) => e.map(x => x[0] + (x[1] && x[1].form ? '[' + x[1].form + ']' : '') + (x[1] && x[1].why ? '{' + x[1].why + '}' : '') + (x[1] && x[1].kind ? '<' + x[1].kind + '>' : ''));
const which = process.argv[2] || 'all';

if (which === 'all' || which === 'static') {
  for (const p of ['/', '/contact', '/sell', '/fees', '/instant-valuation', '/account/login', '/news/all', '/properties', '/house-prices/stoke-on-trent', '/lettings', '/valuation', '/local-data']) {
    const h = await (await fetch(B + p)).text(); const o = eqcHtml(h);
    ok(o.split('id="eqc-js"').length === 2 && !o.includes('t(n,{page:p})},true)})()') && o.includes('"Form button pressed",{page:p,form:k') && eqcHtml(o) === o && o.length - h.length > 3000, 'static ' + p + ' (+' + (o.length - h.length) + ' chars)');
  }
}
if (which === 'all' || which === 'press') {
  // empty presses
  for (const [p, sel] of [['/contact', '#aec-form'], ['/lettings', '#lt-form'], ['/', '#gf-form'], ['/sell', 'form.lb-form, #form, #gf-form']]) {
    const t = await open(p, 'ok');
    const n = await t.page.evaluate((s) => { const f = [...document.querySelectorAll(s)].find(x => x.getBoundingClientRect().height > 0) || document.querySelector(s); if (!f) return 'none'; f.scrollIntoView(); (f.querySelector('button:not([type=button]),input[type=submit]') || f).click(); return f.id || f.className; }, sel);
    await t.page.waitForTimeout(2600); const e = names(await t.ev()).filter(x => !/Scrolled|Stayed|Section/.test(x));
    ok(e.filter(x => x.startsWith('Form button pressed')).length === 1 && e.some(x => x.startsWith('Form stopped')) && !e.some(x => x.startsWith('Form sent') || x.startsWith('Enquiry')), p + ' empty press (' + n + '): ' + e.join(' | ')); ok(!t.errs.length, p + ' no page errors ' + t.errs.join(';').slice(0, 200));
    await t.ctx.close();
  }
  // login is only a press
  { const t = await open('/account/login', 'ok'); await t.page.evaluate(() => { const f = document.querySelector('main form, form[action*=account], form'); const all = [...document.querySelectorAll('form')]; const g = all.find(x => /login|sign|account/i.test(x.outerHTML.slice(0, 400)) && !x.matches('.hx-bar')) || f; g.requestSubmit ? g.requestSubmit() : g.submit(); }).catch(() => {}); await t.page.waitForTimeout(2500); const e = names(await t.ev().catch(() => [])); ok(!e.some(x => /^(Form sent|Enquiry|Form stopped)/.test(x)), '/account/login press: ' + e.join(' | ')); await t.ctx.close(); }
}
if (which === 'all' || which === 'send') {
  for (const [mode, want] of [['ok', 'Enquiry sent[valuation]'], ['no', 'Enquiry failed[valuation]{check failed for (postcode) (email)}'], ['500', 'Enquiry failed[valuation]{server 500}'], ['abort', 'Enquiry failed[valuation]{no connection}']]) {
    const t = await open('/contact', mode);
    await t.page.evaluate(() => { const fd = new FormData(); fd.append('form', 'seller'); return fetch('/register/submit', { method: 'POST', body: fd }).then(r => r.text()).catch(() => 0); });
    await t.page.waitForTimeout(600); const e = names(await t.ev()).filter(x => /Enquiry|Sign|Account/.test(x));
    ok(e.length === 1 && e[0] === want, 'send ' + mode + ': ' + e.join(' | ')); await t.ctx.close();
  }
  const t = await open('/contact', 'ok');
  await t.page.evaluate(async () => { const fd = new FormData(); fd.append('form', 'buyer'); await fetch('/register/submit', { method: 'POST', body: fd }); await fetch('/register/monthly', { method: 'POST', body: '{}' }); await fetch('/properties/api/enquire', { method: 'POST', body: JSON.stringify({ kind: 'viewing' }) }); await fetch('/account/api/signup', { method: 'POST', body: '{}' }); await fetch('/instant-valuation/email', { method: 'POST', body: '{}' }); });
  await t.page.waitForTimeout(600); const e = names(await t.ev()).filter(x => /Enquiry|Sign|Account/.test(x));
  ok(e.join('|') === 'Enquiry sent[buyer]|Sign-up sent[monthly prices]|Enquiry sent[viewing]|Account created[account]', 'kinds: ' + e.join(' | ')); await t.ctx.close();
}
await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
