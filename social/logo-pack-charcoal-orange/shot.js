const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1680, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('file://' + process.argv[2]); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[3], type: 'jpeg', quality: 88, fullPage: true }); await b.close(); })();
