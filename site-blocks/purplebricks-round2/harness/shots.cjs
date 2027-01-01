const { chromium, devices } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'out');
(async () => {
  const br = await chromium.launch();
  for (const [name, opts] of [["computer", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }], ["iphone", { ...devices["iPhone 14"] }]]) {
    const c = await br.newContext(opts);
    await c.route("https://assuredestates.co.uk/fees", (r) => r.fulfill({ body: fs.readFileSync(path.join(OUT, "fees.html")), contentType: "text/html; charset=utf-8" }));
    await c.route(/elevenlabs|umami|convai/, (r) => r.abort());
    const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
    await p.goto("https://assuredestates.co.uk/fees", { waitUntil: "load" }); await p.waitForTimeout(1500);
    await p.addStyleTag({ content: "a[href=\"#main\"],.skip,[class*=skip]{display:none!important}" }); await p.evaluate(() => { for (const e of document.querySelectorAll("body *")) { const cs = getComputedStyle(e); if (cs.position === "fixed" || cs.position === "sticky") e.style.setProperty("display", "none", "important"); } });
    const s = await p.$("#what-you-save"); await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    await s.screenshot({ path: `/tmp/sh/5-calculator-${name}.png` });
    await p.fill("#ws-p", "320000"); await p.fill("#ws-r", "1.8");
    const v = await p.evaluate(() => [document.getElementById("ws-us").textContent, document.getElementById("ws-them").textContent, document.getElementById("ws-keep").textContent, document.documentElement.scrollWidth - document.documentElement.clientWidth]);
    console.log(name, v, errs.slice(0, 2));
  }
  await br.close();
})();
