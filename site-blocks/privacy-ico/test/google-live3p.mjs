// node test/google-live3p.mjs [out.json]: loads key main-Worker pages as they are LIVE now (browser variant, fetched
// one request at a time through test/google-lib.mjs), at 1440 and 390 wide, with no tap or click: load, wait, scroll
// to the bottom, wait. Every request to another host is logged and NOT loaded (aborted). Also records which web
// fonts each page tried to load (document.fonts), to see whether Montserrat is used anywhere.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("/usr/local/lib/node_modules_global/playwright");
import fs from "node:fs";
import { liveGet, passHeaders, hostOf, ORIGIN, stats } from "./google-lib.mjs";

export const PAGES = ["/", "/privacy", "/cookies", "/sell", "/fees", "/contact", "/about", "/auctions", "/instant-valuation",
  "/register", "/calculators", "/price-guide", "/sold", "/sold/pitcairn-road-smethwick", "/sold/drayton-road-longton",
  "/estate-agents-stoke-on-trent", "/property-auction-birmingham", "/areas", "/guides/selling-a-house-in-stoke-on-trent",
  "/probate-property-auction", "/lot-14-32-lode-lane-solihull", "/which-route", "/local-data", "/glossary", "/faq"];
const out = process.argv[2] || "/home/user/pi/work/google/live3p.json";
const pages = process.env.PAGES ? process.env.PAGES.split(",") : PAGES;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch();
const res = [];
for (const width of [1440, 390]) {
  for (const p of pages) {
    const ctx = await browser.newContext({ viewport: { width, height: width > 600 ? 900 : 844 }, isMobile: width < 600, hasTouch: width < 600,
      userAgent: width < 600 ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" : undefined });
    const rec = { path: p, width, third: [], media: [], failed: [], fonts: [] };
    let phase = "load";
    await ctx.route("**/*", async (route) => {
      const r = route.request(), u = r.url(), h = hostOf(u);
      if (h !== "assuredestates.co.uk" && h !== "www.assuredestates.co.uk") {
        rec.third.push({ phase, host: h, type: r.resourceType(), url: u.slice(0, 300) });
        return route.abort("blockedbyclient");
      }
      if (r.method() !== "GET") { rec.failed.push({ url: u, why: "non-GET blocked" }); return route.abort("blockedbyclient"); }
      if (r.resourceType() === "media") { rec.media.push(u); return route.abort("blockedbyclient"); }
      const g = await liveGet(u.replace("://www.", "://"));
      if (!g.status) { rec.failed.push({ url: u, why: "fetch failed" }); return route.abort("failed"); }
      return route.fulfill({ status: g.status, headers: passHeaders(g.headers), body: g.body });
    });
    const pg = await ctx.newPage();
    try {
      await pg.goto(ORIGIN + p, { waitUntil: "load", timeout: 120000 });
      phase = "idle"; await sleep(4000);
      phase = "scroll";
      await pg.evaluate(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await s(120); } window.scrollTo(0, document.body.scrollHeight); });
      await sleep(3500);
      rec.fonts = await pg.evaluate(() => { const a = []; document.fonts.forEach((f) => a.push({ family: f.family.replace(/["']/g, ""), weight: f.weight, status: f.status })); return a; });
    } catch (e) { rec.error = String(e).slice(0, 300); }
    await ctx.close();
    res.push(rec);
    const hosts = [...new Set(rec.third.map((x) => x.host))];
    console.log(width, p, "third-party hosts:", hosts.join(" ") || "-", "| fonts tried:", [...new Set(rec.fonts.filter((f) => f.status !== "unloaded").map((f) => f.family + " " + f.weight))].join(", "), rec.error ? "ERROR " + rec.error : "");
  }
}
await browser.close();
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log("live GETs", stats.live, "cache hits", stats.cached, "->", out);
