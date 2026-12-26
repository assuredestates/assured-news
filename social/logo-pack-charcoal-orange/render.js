// Draws the pages listed by build.py. Usage: node render.js jobs.json [filter]
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter(j => !process.argv[3] || new RegExp(process.argv[3]).test(j.out));
  const browser = await chromium.launch();
  for (const j of jobs) {
    const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: j.scale });
    const page = await ctx.newPage();
    await page.goto('file://' + j.html); await page.evaluate(() => document.fonts.ready);
    const jpg = j.out.endsWith('.jpg');
    await page.screenshot({ path: j.out, type: jpg ? 'jpeg' : 'png', ...(jpg ? { quality: 93 } : {}), omitBackground: j.clear, clip: { x: 0, y: 0, width: j.w, height: j.h } });
    await ctx.close();
  }
  await browser.close(); console.log('drawn', jobs.length);
})();
