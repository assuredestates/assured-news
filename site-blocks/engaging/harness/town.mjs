// node harness/town.mjs <width> <before|after> <outdir> <path...>
// Town pages with the glance tiles and folds: live HTML through enPage, /_en/ files served from the build.
// Prints the layout (strip, tiles, folds), sideways scroll and page errors; saves a shot of the "Living in" part.
import { createRequire } from "module";
import { mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { enPage, EN_CSS, EN_TOWN_JS, EN_TOWN_PATH } = await import(new URL("../dist/test-block.mjs", import.meta.url));
const [width, mode, outdir, ...paths] = [+process.argv[2], process.argv[3], process.argv[4], ...process.argv.slice(5)];
mkdirSync(outdir, { recursive: true });
const browser = await chromium.launch();
const mobile = width < 800;
const ctx = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 }, deviceScaleFactor: +(process.env.DSF || 1), isMobile: mobile, hasTouch: mobile });
await ctx.route(/umami|elevenlabs|cloudflareinsights|challenges\.cloudflare|calendar\.google|unpkg/, (r) => r.abort());
if (mode === "after") {
  await ctx.route((u) => u.hostname === "assuredestates.co.uk", async (route) => {
    const req = route.request(); const pth = new URL(req.url()).pathname;
    if (pth === EN_TOWN_PATH) return route.fulfill({ status: 200, contentType: "text/javascript", body: EN_TOWN_JS });
    if (pth.startsWith("/_en/")) return route.fulfill({ status: 200, contentType: "text/css", body: EN_CSS });
    if (req.resourceType() !== "document") return route.continue();
    const res = await route.fetch();
    const ct = res.headers()["content-type"] || "";
    if (!ct.includes("text/html")) return route.fulfill({ response: res });
    const body = enPage((await res.text()).replace(/<link rel="stylesheet" href="\/_en\/[^"]+" id="en-css">/, "").replace(/<script src="\/_en\/town\.[a-z0-9]+\.js" defer><\/script>/, ""), pth.length > 1 ? pth.replace(/\/+$/, "") : "/");
    return route.fulfill({ response: res, body, headers: { ...res.headers(), "content-length": String(Buffer.byteLength(body)) } });
  });
}
for (const path of paths) {
  const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(e.message.slice(0, 120)));
  const name = path.replace(/^\//, "") + "-" + width + "-" + mode;
  try {
    await p.goto("https://assuredestates.co.uk" + path, { waitUntil: "networkidle", timeout: 90000 });
    await p.addStyleTag({ content: "elevenlabs-convai,[id*=chat],[class*=chat-]{display:none!important}" });
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 800) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(40); }
    await p.waitForTimeout(2500);
    const info = await p.evaluate(() => {
      const top = (el) => el ? Math.round(el.getBoundingClientRect().top + scrollY) : null;
      const g = document.getElementById("en-glance");
      const tiles = [...document.querySelectorAll("a.en-tile")].filter((a) => !a.hidden).map((a) => a.textContent.replace(/\s+/g, " ").trim());
      const folds = [...document.querySelectorAll("details.en-fold")].map((d) => d.getAttribute("data-k") + " :: " + (d.querySelector(".en-take") || {}).textContent);
      const loose = [...document.querySelectorAll("section.ae-d")].filter((s) => !s.hidden).map((s) => s.id || (s.firstElementChild || {}).id);
      const h2s = [...document.querySelectorAll("h2")].map((h) => [h.textContent.trim().slice(0, 30), top(h)]);
      const living = top(document.getElementById("living")); let nextH = null;
      for (const [t, y] of h2s) if (y > living && /^Local prices/.test(t)) { nextH = y; break; }
      const fig = document.querySelector("figure.en-lm img");
      return { fig: fig ? [fig.complete, fig.naturalWidth, Math.round(fig.getBoundingClientRect().width), Math.round(fig.getBoundingClientRect().height), top(fig)] : null, H: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth - document.documentElement.clientWidth, glance: g && !g.hidden, n: g && g.getAttribute("data-n"), tiles, folds, loose, living, nextH, gTop: top(g) };
    });
    console.log(name, "height", info.H, info.sw ? "SIDEWAYS " + info.sw : "no sideways", "errors", errs.length, "| living", info.living, "-> next", info.nextH, "=", info.nextH - info.living, "px");
    console.log("  photo", JSON.stringify(info.fig));
    console.log("  glance", info.glance, info.n, "\n   - " + info.tiles.join("\n   - "));
    console.log("  folds\n   - " + info.folds.join("\n   - "));
    if (info.loose.length) console.log("  NOT FOLDED", info.loose);
    if (errs.length) console.log("  errors", errs);
    if (process.env.SHOT) {
      const y0 = Math.max(0, info.living - 30), h = Math.min((info.nextH || info.living + 2500) - y0 + 40, 6000);
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
      await p.screenshot({ path: `${outdir}/${name}.jpg`, fullPage: true, clip: { x: 0, y: y0, width, height: h }, type: "jpeg", quality: 80 });
    }
    if (process.env.OPEN) {
      await p.evaluate((k) => { const d = document.querySelector('details.en-fold[data-k="' + k + '"]'); if (d) d.open = true; }, process.env.OPEN);
      await p.waitForTimeout(300);
      const y0 = Math.max(0, info.living - 30);
      const end = await p.evaluate(() => { let y = 0; document.querySelectorAll("h2").forEach((h) => { if (/^Local prices/.test(h.textContent.trim())) y = h.getBoundingClientRect().top + scrollY; }); return Math.round(y); });
      await p.screenshot({ path: `${outdir}/${name}-open.jpg`, fullPage: true, clip: { x: 0, y: y0, width, height: Math.min(end - y0 + 40, 7000) }, type: "jpeg", quality: 80 });
    }
  } catch (e) { console.log("fail", name, e.message.slice(0, 160)); }
  await p.close();
}
await browser.close();
