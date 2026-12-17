const { chromium } = require('playwright');
const B = require('/tmp/hdrjs/load.js')(process.argv[2]);
(async () => {
  const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.route(/unpkg|umami|cloudflareinsights|elevenlabs|challenges\.cloudflare|assured-media/, r => r.abort());
  const posts = [];
  await p.route(/^https:\/\/assuredestates\.co\.uk\//, async r => {
    if (r.request().resourceType() !== 'document') return r.continue();
    const res = await r.fetch(); const body = B.hdr4(await res.text(), new URL(r.request().url()).pathname);
    r.fulfill({ response: res, body, headers: { ...res.headers(), 'content-length': String(Buffer.byteLength(body)) } });
  });
  await p.route(/\/register\/submit/, async r => { posts.push(r.request().postData()); r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  const run = async (topic, fill) => {
    await p.goto('https://assuredestates.co.uk/contact', { waitUntil: 'load' });
    await p.locator('.aec-topics label', { hasText: topic }).click();
    // empty submit first: should block
    await p.locator('.aec-send').click();
    const badCount = await p.locator('.aec-ff.bad').count();
    await p.fill('#aec-name', 'Test Person'); await p.fill('#aec-phone', '07000 000000'); await p.fill('#aec-email', 'test@example.com');
    for (const [sel, v] of fill) await p.fill(sel, v);
    await p.fill('#aec-msg', 'Hello there');
    const before = posts.length;
    await p.locator('.aec-send').click();
    await p.waitForTimeout(500);
    const doneVisible = await p.locator('#aec-done').isVisible();
    const pd = posts.length > before ? posts[posts.length - 1] : '';
    const fields = [...pd.matchAll(/name="([^"]+)"\r\n\r\n([^\r]*)/g)].map(m => m[1] + '=' + m[2]);
    console.log(topic, '| blocked fields on empty:', badCount, '| done:', doneVisible, '\n  ', fields.join(' ; '));
  };
  await run('Selling', [['#aec-addr', '1 Test Street'], ['#aec-pc', 'ST1 1AA']]);
  await run('Buying', [['#aec-areas', 'Stoke'], ['#aec-budget', '200000']]);
  await run('Our auctions', [['#aec-prop', '2 Test Road ST4']]);
  await b.close();
})();
