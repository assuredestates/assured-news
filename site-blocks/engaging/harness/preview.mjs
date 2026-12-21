// node harness/preview.mjs <width> <before|after> <outdir> <path...>
// Loads each live page; with "after", the HTML is passed through the built block's enPage before the browser sees it.
import { createRequire } from "module";
import { mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { enPage, EN_CSS, EN_CSS_PATH } = await import(new URL("../dist/test-block.mjs", import.meta.url));
const [width, mode, outdir, ...paths] = [+process.argv[2], process.argv[3], process.argv[4], ...process.argv.slice(5)];
mkdirSync(outdir, { recursive: true });
const browser = await chromium.launch();
const mobile = width < 800;
const ctx = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
await ctx.route(/umami|elevenlabs|cloudflareinsights|challenges\.cloudflare|calendar\.google/, (r) => r.abort());
if (mode === "after") {
  await ctx.route((u) => u.hostname === "assuredestates.co.uk", async (route) => {
    const req = route.request();
    if (new URL(req.url()).pathname.startsWith("/_en/")) return route.fulfill({ status: 200, contentType: "text/css", body: EN_CSS });
    if (req.resourceType() !== "document") return route.continue();
    const res = await route.fetch();
    const ct = res.headers()["content-type"] || "";
    if (!ct.includes("text/html")) return route.fulfill({ response: res });
    const pth = new URL(req.url()).pathname; const body = enPage((await res.text()).replace(/<link rel="stylesheet" href="\/_en\/[^"]+" id="en-css">/, ""), pth.length > 1 ? pth.replace(/\/+$/, "") : "/");
    return route.fulfill({ response: res, body, headers: { ...res.headers(), "content-length": String(Buffer.byteLength(body)) } });
  });
}
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
for (const path of paths) {
  const name = (path === "/" ? "home" : path.replace(/^\//, "").replace(/\/$/, "").replace(/\//g, "__")) + "-" + width + "-" + mode;
  try {
    await p.goto("https://assuredestates.co.uk" + path, { waitUntil: "load", timeout: 60000 });
    await p.addStyleTag({ content: "elevenlabs-convai,[id*=chat],[class*=chat-]{display:none!important}" });
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 800) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(50); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
    const sw = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await p.screenshot({ path: `${outdir}/${name}.jpg`, fullPage: true, type: "jpeg", quality: 70 });
    console.log("ok", name, h, sw ? "SIDEWAYS " + sw : "");
  } catch (e) { console.log("fail", name, e.message.slice(0, 120)); }
}
if (errs.length) console.log("page errors:", [...new Set(errs)].slice(0, 5));
await browser.close();
