// node capture-old.js </path>: saves the final state of the present page (after unpacking) for the builder:
// ref/<name>/final-<width>.html, .txt, .png and errors. Reference only.
const L = require('./lib'); const fs = require('fs'); const { chromium } = require('playwright');
(async () => {
  const p = process.argv[2], d = L.RB + 'ref/' + L.slug(p) + '/'; fs.mkdirSync(d, { recursive: true });
  const ws = (process.argv[3] || '320,390,768,1024,1440').split(',').map(Number);
  const b = await chromium.launch();
  for (const w of ws) {
    const c = await L.ctxFor(b, w); await L.route(c, L.OLD); const t = Date.now(); const pg = await L.open(c, p);
    fs.writeFileSync(d + 'final-' + w + '.html', await pg.content()); fs.writeFileSync(d + 'final-' + w + '.txt', await pg.evaluate(() => document.body.innerText));
    await pg.screenshot({ path: d + 'final-' + w + '.png', fullPage: true });
    console.log(w, Date.now() - t, 'ms', await pg.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]), pg.errs);
    await c.close();
  }
  await b.close();
})();
