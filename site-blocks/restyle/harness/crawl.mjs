// node harness/crawl.mjs <width> <out.jsonl> [paths-file]: loads every page through the test Worker and records its health.
import fs from "node:fs";
import { open, settle, ORIGIN } from "./lib.mjs";
const [, , w = "1440", out = "/tmp/rs/crawl.jsonl", list] = process.argv;
let paths;
if (list) paths = fs.readFileSync(list, "utf8").split("\n").filter(Boolean);
else { const x = await (await fetch(ORIGIN + "/sitemap.xml")).text(); paths = [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname); paths.push("/sold", "/sold/market-street-longton-3-bed", "/sold/market-street-longton-1-bed", "/sold/shenstone-valley-road-halesowen", "/sold/pitcairn-road-smethwick", "/sold/regent-drive-tividale", "/calculators/stamp-duty-calculator", "/instant-valuation", "/no-such-page"); paths = [...new Set(paths)]; }
const phone = +w < 500;
const s = await open({ width: +w, height: phone ? 844 : 900, phone, env: { GOOGLE_MAPS_KEY: "TESTKEY" }, scale: 1 });
await s.context.route(/elevenlabs|umami|cloudflareinsights|google\.com\/maps/, (r) => r.abort());
fs.writeFileSync(out, "");
for (const p of paths) {
  s.errors.length = 0; let r;
  try {
    await s.page.goto(ORIGIN + p, { waitUntil: "load", timeout: 60000 }); await settle(s.page);
    r = await s.page.evaluate(() => {
      const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; } return [h, s, l]; };
      const bad = {}; const wide = [];
      const cw = document.documentElement.clientWidth;
      for (const e of document.querySelectorAll("body *")) {
        if (/^(SCRIPT|STYLE|IMG|VIDEO|PATH|IFRAME)$/i.test(e.tagName) || e.closest("elevenlabs-convai")) continue;
        const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden") continue;
        const rc = e.getBoundingClientRect(); if (!rc.width || !rc.height) continue;
        if (rc.right > cw + 2 && rc.left < cw && wide.length < 3 && !e.closest(".hx-wordmark,.hx-panel")) wide.push(e.tagName + "." + String(e.className).slice(0, 30) + " " + (rc.right | 0));
        for (const k of ["color", "backgroundColor", "borderTopColor"]) {
          if (k === "borderTopColor" && c.borderTopWidth === "0px") continue;
          const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(c[k]); if (!m || m[4] === "0") continue;
          const [h, sa, l] = hsl(+m[1], +m[2], +m[3]);
          const gold = h >= 22 && h <= 58 && sa > 0.22 && l > 0.2 && l < 0.92, navy = h >= 212 && h <= 240 && sa > 0.42 && l < 0.4;
          if (gold || navy) { const key = (gold ? "gold " : "navy ") + k + " " + m[1] + "," + m[2] + "," + m[3]; (bad[key] = bad[key] || { n: 0, eg: e.tagName.toLowerCase() + "." + String(e.className).slice(0, 40) + (e.id ? "#" + e.id : "") }).n++; }
        }
      }
      const round = [...document.querySelectorAll("main *, #ae-foot *")].filter((e) => { const c = getComputedStyle(e); const v = parseFloat(c.borderTopLeftRadius); const rc = e.getBoundingClientRect(); return v > 3 && rc.width > 60 && rc.width !== rc.height && !c.borderTopLeftRadius.includes("%") && c.display !== "none" && (c.backgroundColor !== "rgba(0, 0, 0, 0)" || c.borderTopWidth !== "0px" || /IMG|VIDEO/.test(e.tagName)); }).slice(0, 3).map((e) => e.tagName.toLowerCase() + "." + String(e.className).slice(0, 30));
      const t = document.title, d = (document.querySelector('meta[name="description"]') || {}).content || "", h1 = [...document.querySelectorAll("h1")].map((x) => x.textContent.trim().slice(0, 90));
      return { sw: document.documentElement.scrollWidth - cw, h1n: h1.length, h1, hdr: document.querySelectorAll(".hx-hdr").length, oldhdr: [...document.querySelectorAll("header.site,.ae-page header")].filter((e) => e.getBoundingClientRect().height > 0).length, foot: document.querySelectorAll("#ae-foot").length, pct: /1% ?\+ ?VAT|1\.5%/.test(t + " " + d + " " + h1.join(" ")) ? (t + " || " + d).slice(0, 200) : "", bad, wide, round, font: getComputedStyle(document.querySelector("h1") || document.body).fontFamily.slice(0, 20), bodyFont: getComputedStyle(document.body).fontFamily.slice(0, 16) };
    });
  } catch (e) { r = { fail: String(e.message).slice(0, 200) }; }
  r.p = p; r.err = s.errors.slice(0, 3);
  fs.appendFileSync(out, JSON.stringify(r) + "\n");
}
await s.browser.close();
console.log("done", paths.length);
