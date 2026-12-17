const { chromium } = require('playwright');
const B = require('/tmp/hdrjs/load.js')(process.argv[2]);
const OUT = process.argv[3];
async function page(b, w, h, opts = {}) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: opts.dsf || 1, isMobile: !!opts.mobile, hasTouch: !!opts.mobile });
  await p.route(/unpkg|umami|cloudflareinsights|elevenlabs|challenges\.cloudflare/, r => r.abort());
  await p.route(/^https:\/\/assuredestates\.co\.uk\//, async r => {
    if (r.request().resourceType() !== 'document') return r.continue();
    const res = await r.fetch();
    const ct = res.headers()['content-type'] || '';
    if (!ct.includes('text/html')) return r.fulfill({ response: res });
    const u = new URL(r.request().url());
    const body = B.hdr4(await res.text(), u.pathname);
    r.fulfill({ response: res, body, headers: { ...res.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  return p;
}
async function measure(p) {
  return p.evaluate(() => {
    const bar = document.querySelector('header>div:first-child');
    const r = bar.getBoundingClientRect();
    const items = [...bar.querySelectorAll(':scope>*, :scope>nav>*')].filter(e => e.offsetParent || e.getClientRects().length);
    const maxRight = Math.max(...items.map(e => e.getBoundingClientRect().right));
    const nav = bar.querySelector('nav');
    return { barRight: Math.round(r.right), maxRight: Math.round(maxRight), navOverflow: nav ? nav.scrollWidth - nav.clientWidth : null,
      docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      kids: nav ? [...nav.children].filter(e => e.getClientRects().length).map(e => (e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().left) + '-' + Math.round(e.getBoundingClientRect().right)).join(' ') : '' };
  });
}
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  // computer widths
  for (const w of [1200, 1260, 1340, 1440, 1920]) {
    const p = await page(b, w, 760);
    await p.goto('https://assuredestates.co.uk/', { waitUntil: 'load', timeout: 60000 });
    await p.waitForTimeout(800);
    console.log(w, JSON.stringify(await measure(p)));
    await p.screenshot({ path: `${OUT}/bar-${w}.png`, clip: { x: 0, y: 0, width: w, height: 110 } });
    if (w === 1440 || w === 1200) {
      for (const name of ['Estate agency', 'Auctions', 'News', 'Resources']) {
        const s = p.locator('header nav summary', { hasText: name }).first();
        await s.hover(); await p.waitForTimeout(400);
        await p.screenshot({ path: `${OUT}/menu-${w}-${name.replace(' ', '-')}.png`, clip: { x: 0, y: 0, width: w, height: 600 } });
      }
      // move away: menu should close
      await p.mouse.move(w / 2, 700); await p.waitForTimeout(600);
      console.log('open after leaving:', await p.evaluate(() => document.querySelectorAll('header details.ae-ct[open]').length));
    }
    await p.close();
  }
  // bundler page
  {
    const p = await page(b, 1440, 760);
    await p.goto('https://assuredestates.co.uk/fees', { waitUntil: 'load', timeout: 60000 });
    await p.waitForTimeout(1500);
    console.log('fees', JSON.stringify(await measure(p)));
    const s = p.locator('header nav summary', { hasText: 'Auctions' }).first();
    await s.hover(); await p.waitForTimeout(400);
    await p.screenshot({ path: `${OUT}/fees-auctions-1440.png`, clip: { x: 0, y: 0, width: 1440, height: 600 } });
    await p.close();
  }
  // phone
  {
    const p = await page(b, 390, 844, { mobile: true, dsf: 2 });
    await p.goto('https://assuredestates.co.uk/', { waitUntil: 'load', timeout: 60000 });
    await p.waitForTimeout(800);
    await p.locator('header .ae-mm>summary').tap();
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/phone-menu.png` });
    await p.locator('header .ae-mm-g>summary', { hasText: 'Auctions' }).tap();
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/phone-menu-auctions.png` });
    console.log('phone', JSON.stringify(await p.evaluate(() => ({ docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }))));
    await p.close();
  }
  // contact page
  for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
    const p = await page(b, w, h, { mobile: mob, dsf: mob ? 2 : 1 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('https://assuredestates.co.uk/contact', { waitUntil: 'load', timeout: 60000 });
    await p.waitForTimeout(1200);
    await p.evaluate(() => { const c = document.querySelector('[id*=elevenlabs], elevenlabs-convai'); if (c) c.remove(); });
    await p.screenshot({ path: `${OUT}/contact-${w}.png`, fullPage: true });
    // switch topic to buying and auctions, screenshot form
    await p.locator('.aec-topics label', { hasText: 'Buying' }).click();
    await p.locator('#enquiry').screenshot({ path: `${OUT}/contact-${w}-buying.png` });
    await p.locator('.aec-topics label', { hasText: 'Something else' }).click();
    await p.locator('#enquiry').screenshot({ path: `${OUT}/contact-${w}-else.png` });
    console.log('contact', w, JSON.stringify(await p.evaluate(() => ({ docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, h1: document.querySelectorAll('h1').length, footers: document.querySelectorAll('footer').length, disabledAreas: [...document.querySelectorAll('[name=areas]')].map(i => i.disabled) }))), errs);
    await p.close();
  }
  await b.close();
})();
