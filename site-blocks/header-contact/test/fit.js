const { chromium } = require('playwright');
const B = require('/tmp/hdrjs/load.js')(process.argv[2]);
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  for (const path of ['/', '/fees', '/news', '/guides/selling']) for (const w of [1200, 1250, 1299, 1300, 1340, 1400, 1440, 1920]) {
    const p = await b.newPage({ viewport: { width: w, height: 700 } });
    await p.route(/unpkg|umami|cloudflareinsights|elevenlabs|challenges\.cloudflare|assured-media/, r => r.abort());
    await p.route(/^https:\/\/assuredestates\.co\.uk\//, async r => {
      if (r.request().resourceType() !== 'document') return r.continue();
      const res = await r.fetch(); const body = B.hdr4(await res.text(), new URL(r.request().url()).pathname);
      r.fulfill({ response: res, body, headers: { ...res.headers(), 'content-length': String(Buffer.byteLength(body)) } });
    });
    await p.goto('https://assuredestates.co.uk' + path, { waitUntil: 'load', timeout: 60000 }); await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const bar = document.querySelector('header>div:first-child');
      const els = [bar.querySelector(':scope>a:first-child'), ...bar.querySelectorAll(':scope>nav>details, :scope>nav>a'), bar.querySelector(':scope>a.btn')].filter(e => e && e.getClientRects().length);
      let minGap = 999, where = '';
      for (let i = 1; i < els.length; i++) { const g = els[i].getBoundingClientRect().left - els[i - 1].getBoundingClientRect().right; if (g < minGap) { minGap = g; where = els[i - 1].className + '|' + els[i].className; } }
      const br = bar.getBoundingClientRect(), last = els[els.length - 1].getBoundingClientRect();
      return { minGap: Math.round(minGap), where, rightSpace: Math.round(br.right - last.right), h: Math.round(br.height) };
    });
    console.log(path, w, JSON.stringify(r));
    await p.close();
  }
  await b.close();
})();
