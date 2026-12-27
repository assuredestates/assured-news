// Pictures of the new pages: the built HTML from out/ is served in place of the live address, everything else comes from the live site.
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
(async () => {
  const out = process.argv[2] || "/tmp/ti-shots";
  fs.mkdirSync(out, { recursive: true });
  const pages = ["sale-ready", "early-access", "part-exchange-and-assisted-move"];
  const b = await chromium.launch();
  for (const [name, w, h, dsf] of [["computer", 1440, 900, 1], ["iphone", 390, 844, 2]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, ignoreHTTPSErrors: false });
    for (const p of pages) {
      const pg = await ctx.newPage();
      await pg.route("https://assuredestates.co.uk/" + p, (r) => r.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: fs.readFileSync(path.join(__dirname, "out", "_" + p + ".html"), "utf8") }));
      await pg.goto("https://assuredestates.co.uk/" + p, { waitUntil: "load", timeout: 60000 }).catch((e) => console.log("goto", e.message));
      await pg.waitForTimeout(2500);
      await pg.addStyleTag({ content: "elevenlabs-convai,#ae-chat,.ae-chat,[class*=cookie],#ck-banner{display:none!important}" });
      await pg.evaluate(() => { for (const el of document.querySelectorAll("body *")) { if (/^Can we use Google cookies/.test((el.textContent || "").trim()) && getComputedStyle(el).position === "fixed") el.style.display = "none"; } });
      const ov = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight }));
      // step down the page so lazy pictures and scroll effects settle
      for (let y = 0; y < ov.h; y += 700) { await pg.evaluate((yy) => window.scrollTo(0, yy), y); await pg.waitForTimeout(120); }
      await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(400);
      await pg.screenshot({ path: path.join(out, p + "-" + name + ".jpg"), fullPage: true, type: "jpeg", quality: 72 });
      console.log(name, p, JSON.stringify(ov));
      await pg.close();
    }
    await ctx.close();
  }
  await b.close();
})();
