// Pictures of the page from the local copy (start harness/serve.mjs first).
//   node harness/shots.cjs <out folder> [port] [path]
const { chromium } = require("playwright");
(async () => {
  const out = process.argv[2] || "/tmp/mk-shots", port = process.argv[3] || 8799, path = process.argv[4] || "/how-we-market";
  require("node:fs").mkdirSync(out, { recursive: true });
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "127.0.0.1,localhost" } : undefined;
  const b = await chromium.launch({ proxy });
  for (const [w, h, scale] of [[1440, 900, 1], [390, 844, 2], [320, 640, 2]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, isMobile: w < 500, hasTouch: w < 500 });
    const pg = await ctx.newPage();
    await pg.goto("http://127.0.0.1:" + port + path, { waitUntil: "load", timeout: 90000 });
    await pg.waitForTimeout(1500);
    // scroll through so lazy photos load and reveal-on-scroll parts show
    await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); });
    await pg.waitForTimeout(1500);
    await pg.addStyleTag({ content: "elevenlabs-convai,.hx-askb{display:none!important}" });
    const name = out + "/" + (path.replace(/\//g, "_").replace(/^_/, "") || "home") + "-" + w + ".jpg";
    await pg.screenshot({ path: name, fullPage: true, type: "jpeg", quality: 80 });
    console.log(name);
    await ctx.close();
  }
  await b.close();
})();
