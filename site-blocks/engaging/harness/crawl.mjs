// node harness/crawl.mjs <width> <before|after> <urls file> <out.json>
// One tab, one page at a time (the live Worker throws 1102 under parallel load). Records sideways scroll, page errors,
// whether the stylesheet is on the page, and the order of the site-links band and the portal logos.
import { createRequire } from "module"; import { readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const { enPage, EN_CSS, EN_CSS_PATH } = await import(new URL("../dist/test-block.mjs", import.meta.url));
const [width, mode, file, outFile] = [+process.argv[2], process.argv[3], process.argv[4], process.argv[5]];
const paths = readFileSync(file, "utf8").trim().split("\n").map((u) => u.replace("https://assuredestates.co.uk", "") || "/");
const b = await chromium.launch(); const mobile = width < 800;
const ctx = await b.newContext({ viewport: { width, height: 900 }, isMobile: mobile, hasTouch: mobile });
await ctx.route(/umami|elevenlabs|cloudflareinsights|challenges\.cloudflare|calendar\.google|unpkg/, (r) => r.abort());
if (mode === "after") await ctx.route((u) => u.hostname === "assuredestates.co.uk", async (route) => {
  const req = route.request(), pth = new URL(req.url()).pathname;
  if (pth.startsWith("/_en/")) return route.fulfill({ status: 200, contentType: "text/css", body: EN_CSS });
  if (req.resourceType() !== "document") return route.continue();
  const res = await route.fetch(); const ct = res.headers()["content-type"] || "";
  if (!ct.includes("text/html")) return route.fulfill({ response: res });
  const body = enPage((await res.text()).replace(/<link rel="stylesheet" href="\/_en\/[^"]+" id="en-css">/, ""), pth.length > 1 ? pth.replace(/\/+$/, "") : "/");
  return route.fulfill({ response: res, body, headers: { ...res.headers(), "content-length": String(Buffer.byteLength(body)) } });
});
const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message.slice(0, 100)));
const out = [];
for (const path of paths) {
  errs.length = 0;
  try {
    const r0 = await p.goto("https://assuredestates.co.uk" + path, { waitUntil: "load", timeout: 60000 }); await p.waitForTimeout(700);
    const r = await p.evaluate(() => ({ title: document.title.slice(0, 50), sw: document.documentElement.scrollWidth - document.documentElement.clientWidth, en: !!document.getElementById("en-css"), h: document.documentElement.scrollHeight, tiles: document.querySelectorAll("ul.px-tiles").length, steps: document.querySelectorAll("ol.px-steps").length,
      order: (() => { const n = document.querySelector("nav.gl-band"), s = document.querySelector("section.pt-band-portals"); if (!n || !s) return "-"; return (n.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_PRECEDING) ? "portals-first" : "links-first"; })() }));
    out.push({ path, status: r0.status(), ...r, errs: [...errs] });
  } catch (e) { out.push({ path, fail: e.message.slice(0, 80) }); }
  await p.waitForTimeout(300);
}
writeFileSync(outFile, JSON.stringify(out));
const bad = out.filter((o) => o.fail || o.status !== 200 || o.sw > 0 || (o.errs && o.errs.length) || (mode === "after" && !o.en));
console.log(width, mode, "pages", out.length, "flagged", bad.length); for (const o of bad.slice(0, 40)) console.log(JSON.stringify(o));
await b.close();
