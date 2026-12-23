// PI_ONLY=google node build.mjs && node test/google-pw.mjs [out.json]
// Browser proof for the google part. For each page, at 1440 and 390 wide, loads the SAME saved live document twice:
//  before: the live page as it is (Google's font CSS answered with Google's own reply to Chrome, saved 22 Dec 2026,
//          and its font files from byte-identical copies; Google's static map picture answered with a stand-in),
//  after:  the page through the block (dist/only-google.js via harness/load.mjs): document, /fonts/ae/* and /_po2/*.css
//          answered by the block, other same-origin files from live (one GET at a time, cached), other hosts
//          logged and NOT loaded.
// Records third-party requests by phase (load, idle, scroll; no tap), the web fonts each text element is drawn with
// (Chrome DevTools CSS.getPlatformFontsForNode), the loaded font faces, and screenshots (/home/user/pi/shots/google-*.png).
// Then taps "Open map" / "Street View" on sold pages (after) to show Google loads only then.
// PI_G_CONTROL=1 (with PI_G_SHOTS set to another folder): both runs are "before", to see the screenshot noise.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("/usr/local/lib/node_modules_global/playwright");
import fs from "node:fs";
import { loadBlock } from "../harness/load.mjs";
import { liveGet, passHeaders, hostOf, ORIGIN, stats } from "./google-lib.mjs";

const SHOTS = process.env.PI_G_SHOTS || "/home/user/pi/shots";
const CONTROL = !!process.env.PI_G_CONTROL;
const OUT = process.argv[2] || "/home/user/pi/work/google/pw.json";
const GCSS = fs.readFileSync("/home/user/pi/work/google/gfonts/css2-chrome.css");
// round 2: the Restyle block's Google link (Fraunces + DM Sans): Google's own reply to Chrome, saved 23 Dec 2026
const RSCSS = fs.readFileSync("/home/user/pi/work/main-r2/gfonts/css2-rs-chrome.css");
const FONTS = new URL("../../../site-assets/fonts/", import.meta.url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(SHOTS, { recursive: true });
const PAGES = (process.env.PAGES ? process.env.PAGES.split(",").map((x) => x.split("=")) : [["home", "/"], ["privacy", "/privacy"], ["sell", "/sell"],
  ["guide", "/guides/selling-a-house-in-stoke-on-trent"], ["sold", "/sold/pitcairn-road-smethwick"], ["sold2", "/sold/drayton-road-longton"],
  ["town", "/estate-agents-stoke-on-trent"], ["fees", "/fees"]]);

// Google file id -> our copy (same bytes as Google sends), for the "before" run and the Worker's server-side fetch
const src = fs.readFileSync(new URL("../src/google.js", import.meta.url), "utf8");
const byId = {};
for (const m of src.matchAll(/"([a-z0-9-]+\.woff2)": \{ g: "([^"]+)"/g)) byId[m[2].split("/").pop()] = m[1];
const serverFetches = [];
globalThis.fetch = async (u) => {
  const s = String(u); serverFetches.push(s);
  let name = null;
  if (s.startsWith("https://fonts.gstatic.com/s/")) name = byId[s.split("/").pop().replace(".woff2", "")];
  if (s.startsWith("https://raw.githubusercontent.com/assuredestates/assured-news/")) name = s.split("/").pop();
  return name ? new Response(fs.readFileSync(new URL(name, FONTS))) : new Response("no", { status: 404 });
};
const inner = { fetch: null };
const B = await loadBlock(async (request) => {
  const g = await liveGet(request.url.replace("://www.", "://"));
  if (!g.status) return new Response("upstream failed", { status: 502 });
  const h = new Headers(); for (const [k, v] of Object.entries(passHeaders(g.headers))) { try { h.set(k, v); } catch (e) {} }
  return new Response(request.method === "HEAD" || g.status === 304 ? null : g.body, { status: g.status, headers: h });
}, new URL("../dist/only-google.js", import.meta.url));
const MAP_STANDIN = '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 640 400"><rect width="640" height="400" fill="#e6eae4"/><path d="M0 120 640 160M0 300 640 250M180 0 220 400M430 0 400 400" stroke="#fff" stroke-width="14"/><text x="320" y="210" font-family="sans-serif" font-size="18" text-anchor="middle" fill="#56606a">Google static map (stand-in: not fetched in tests)</text></svg>';

async function fontsByElement(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
  const out = {};
  for (const sel of ["header a", "h1", "h2", "h3", "main p", "p", "button", "li", "td", "label", "footer a", ".rs-map-small", ".hx-btn span"]) {
    let ids = [];
    try { ids = (await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: sel })).nodeIds.slice(0, 8); } catch (e) {}
    for (let i = 0; i < ids.length; i++) {
      try {
        const r = await cdp.send("CSS.getPlatformFontsForNode", { nodeId: ids[i] });
        if (r.fonts && r.fonts.length) out[sel + "#" + i] = r.fonts.map((f) => f.familyName + (f.isCustomFont ? " (web font)" : " (system)") + ":" + f.glyphCount).join(", ");
      } catch (e) {}
    }
  }
  await cdp.detach();
  return out;
}

const browser = await chromium.launch();
const results = [];
for (const [name, p] of PAGES) {
  for (const width of [1440, 390]) {
    const pair = {};
    for (const variant of ["before", "after"]) {
      const ctx = await browser.newContext({ viewport: { width, height: width > 600 ? 900 : 844 }, deviceScaleFactor: 1, isMobile: width < 600, hasTouch: width < 600, reducedMotion: "reduce",
        userAgent: width < 600 ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" : undefined });
      const rec = { name, path: p, width, variant, third: [], ours: [], media: 0 };
      let phase = "load";
      await ctx.route("**/*", async (route) => {
        const r = route.request(), u = r.url(), h = hostOf(u);
        if (h === "assuredestates.co.uk" || h === "www.assuredestates.co.uk") {
          if (r.resourceType() === "media") { rec.media++; return route.abort("blockedbyclient"); }
          if (r.method() !== "GET" && r.method() !== "HEAD") return route.abort("blockedbyclient");
          if (variant === "before" || CONTROL) {
            const g = await liveGet(u.replace("://www.", "://"));
            if (!g.status) return route.abort("failed");
            return route.fulfill({ status: g.status, headers: passHeaders(g.headers), body: g.body });
          }
          const pth = new URL(u).pathname;
          if (pth.startsWith("/fonts/ae/") || (pth.startsWith("/_po2/") && pth.endsWith(".css"))) rec.ours.push(pth + new URL(u).search);
          const res = await B.worker.fetch(new Request(u.replace("://www.", "://"), { method: r.method() }), {}, { waitUntil() {}, passThroughOnException() {} });
          const hd = {}; res.headers.forEach((v, k) => { if (!/^(content-length|content-encoding)$/.test(k)) hd[k] = v; });
          return route.fulfill({ status: res.status, headers: hd, body: Buffer.from(await res.arrayBuffer()) });
        }
        rec.third.push({ phase, host: h, type: r.resourceType(), url: u.slice(0, 200) });
        const asBefore = variant === "before" || CONTROL;
        if (asBefore && h === "fonts.googleapis.com") return route.fulfill({ status: 200, headers: { "content-type": "text/css; charset=utf-8", "access-control-allow-origin": "*" }, body: /Fraunces|DM\+Sans/.test(new URL(u).search) ? RSCSS : GCSS });
        if (asBefore && h === "fonts.gstatic.com") {
          const f = byId[u.split("/").pop().replace(".woff2", "")];
          if (f) return route.fulfill({ status: 200, headers: { "content-type": "font/woff2", "access-control-allow-origin": "*" }, body: fs.readFileSync(new URL(f, FONTS)) });
        }
        if (asBefore && h === "maps.googleapis.com" && u.indexOf("/staticmap") !== -1) return route.fulfill({ status: 200, headers: { "content-type": "image/svg+xml" }, body: MAP_STANDIN });
        return route.abort("blockedbyclient");
      });
      const page = await ctx.newPage();
      try {
        await page.goto(ORIGIN + p, { waitUntil: "load", timeout: 180000 });
        phase = "idle"; await sleep(2500);
        phase = "scroll";
        await page.evaluate(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await s(100); } window.scrollTo(0, 0); await s(300); });
        await page.evaluate(() => document.fonts.ready);
        await sleep(1500);
        await page.addStyleTag({ content: "elevenlabs-convai{display:none!important}*{caret-color:transparent!important}" });
        rec.fonts = await page.evaluate(() => { const a = []; document.fonts.forEach((f) => { if (f.status === "loaded") a.push(f.family.replace(/["']/g, "") + " " + f.weight + " " + f.unicodeRange.slice(0, 14)); }); return [...new Set(a)].sort(); });
        rec.elements = await fontsByElement(page);
        rec.links = await page.evaluate(() => [...document.querySelectorAll("link")].filter((l) => /fonts|_po2.*css/.test(l.href)).map((l) => l.rel + " " + l.getAttribute("href")));
        await page.screenshot({ path: `${SHOTS}/google-${name}-${width}-${variant}.png` });
        await page.screenshot({ path: `${SHOTS}/google-${name}-${width}-${variant}-full.png`, fullPage: true });
        const box = await page.$(".rs-mapx, .rs-mapband");
        if (box) { await box.scrollIntoViewIfNeeded(); await sleep(400); const where = await page.$(".cs-where") || box; await where.screenshot({ path: `${SHOTS}/google-${name}-${width}-${variant}-map.png` }); }
        // tap test (after only): Google loads only now, the buttons still work, the note hides under the open map
        if (variant === "after" && await page.$("[data-rs-map]")) {
          rec.tap = [];
          for (const kind of ["map", "sv"]) {
            const b = await page.$(`[data-rs-map="${kind}"]`);
            if (!b) continue;
            phase = "tap-" + kind;
            const n0 = rec.third.length;
            await b.click(); await sleep(1200);
            const st = await page.evaluate(() => { const box = document.querySelector("[data-rs-map]").closest(".rs-map"); const f = box.querySelector("iframe"); const n = box.querySelector(".pi-gm-note"); return { iframe: f ? f.src.replace(/key=[^&]+/, "key=K").slice(0, 90) : null, on: box.classList.contains("rs-map-on"), noteShown: n ? getComputedStyle(n).display !== "none" : null }; });
            rec.tap.push({ kind, ...st, newHosts: [...new Set(rec.third.slice(n0).map((x) => x.host))] });
          }
          const w = await page.$(".cs-where") || await page.$(".rs-map");
          if (w) await w.screenshot({ path: `${SHOTS}/google-${name}-${width}-after-tap.png` });
        }
      } catch (e) { rec.error = String(e).slice(0, 400); }
      await ctx.close();
      pair[variant] = rec;
      results.push(rec);
    }
    const b = pair.before, a = pair.after;
    const gBefore = b.third.filter((x) => /^(fonts\.googleapis|fonts\.gstatic|maps\.googleapis)\.com$/.test(x.host) && !x.phase.startsWith("tap")).length;
    const gAfter = a.third.filter((x) => /google|gstatic/.test(x.host) && !x.phase.startsWith("tap"));
    const sameFonts = JSON.stringify(b.fonts) === JSON.stringify(a.fonts);
    const diffEl = Object.keys({ ...b.elements, ...a.elements }).filter((k) => b.elements && a.elements && b.elements[k] !== a.elements[k]);
    console.log(`${name} ${width}: Google requests before tap: before ${gBefore}, after ${gAfter.length}${gAfter.length ? " " + gAfter.map((x) => x.url).join(" ") : ""} | loaded faces same: ${sameFonts} (${(a.fonts || []).length}) | elements checked ${Object.keys(a.elements || {}).length}, font differences ${diffEl.length}${diffEl.length ? " " + diffEl.slice(0, 5).map((k) => k + ": " + b.elements[k] + " -> " + a.elements[k]).join(" | ") : ""} | ours ${[...new Set(a.ours)].length} | ${a.tap ? "tap " + JSON.stringify(a.tap) : ""} ${b.error || a.error || ""}`);
  }
}
await browser.close();
fs.writeFileSync(OUT, JSON.stringify({ results, serverFetches, stats }, null, 1));
console.log("server-side font fetches by the Worker (stand-in):", serverFetches.length ? serverFetches.join(" ") : "none", "| live GETs", stats.live, "cached", stats.cached, "->", OUT);
