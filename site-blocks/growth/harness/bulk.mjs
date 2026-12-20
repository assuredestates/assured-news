// node harness/bulk.mjs [filter]   Loads every page in the sitemap (plus the new calculator pages) at computer and
// iPhone widths through the test Worker and checks its shape. Writes shots/bulk.json.
import fs from "node:fs";
import { open, ORIGIN } from "./lib.mjs";
const filter = process.argv[2] || "";
const first = await open({});
const xml = await (await first.worker.fetch(new Request(ORIGIN + "/sitemap.xml"), {})).text();
let paths = [...xml.matchAll(/<loc>https:\/\/assuredestates\.co\.uk([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
paths = [...new Set(paths)].filter((p) => !filter || p.includes(filter));
console.log(paths.length, "pages");
const out = [];
async function pass(s, mode) {
  await s.context.route(/\.(mp4|webm|mov)(\?|$)/, (r) => r.abort());
  let i = 0;
  async function worker() {
    while (i < paths.length) {
      const path = paths[i++], page = await s.context.newPage(), errs = [];
      page.on("pageerror", (e) => errs.push(e.message));
      let r;
      try {
        const res = await page.goto(ORIGIN + path, { waitUntil: "domcontentloaded", timeout: 45000 });
        await page.waitForLoadState("load", { timeout: 20000 }).catch(() => {});
        await page.waitForTimeout(1500);
        r = await page.evaluate(() => {
          const n = (s) => document.querySelectorAll(s).length, de = document.documentElement;
          let ld = 0, bad = 0, faq = 0;
          document.querySelectorAll('script[type="application/ld+json"]').forEach((x) => { ld++; try { const j = JSON.parse(x.textContent); if (JSON.stringify(j).includes('"FAQPage"')) faq++; } catch (e) { bad++; } });
          const f = document.getElementById("gf-form"), fr = f ? f.getBoundingClientRect() : null;
          const ids = {}; document.querySelectorAll("[id]").forEach((e) => { if (/^g[fclqvr]/.test(e.id)) ids[e.id] = (ids[e.id] || 0) + 1; });
          return { h1: n("h1"), side: de.scrollWidth - de.clientWidth, form: n("#gf-form"), v: f ? f.getAttribute("data-v") : "", inSide: f ? !!f.closest("aside") : false, formW: fr ? Math.round(fr.width) : 0,
            anyForm: n("form"), band: n(".gl-band"), calc: n("#gc"), k: (document.getElementById("gc") || { getAttribute() { return ""; } }).getAttribute("data-k"), q: n("#gr-qa"), rel: n("#gr-rel"), ld, bad, faq,
            dup: Object.keys(ids).filter((k) => ids[k] > 1), title: document.title.length, lang: de.lang };
        });
        r.status = res ? res.status() : 0;
      } catch (e) { r = { fail: e.message.split("\n")[0] }; }
      r.path = path; r.mode = mode; r.errs = errs; out.push(r);
      await page.close();
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
}
await pass(first, "computer"); await first.browser.close();
const ph = await open({ phone: true }); await pass(ph, "iphone"); await ph.browser.close();
fs.writeFileSync(new URL("../shots/bulk.json", import.meta.url), JSON.stringify(out));
const bad = out.filter((r) => r.fail || r.status !== 200 || r.h1 !== 1 || r.side > 0 || r.form > 1 || r.band !== 1 || r.calc > 1 || r.q > 1 || r.rel > 1 || r.bad || r.faq > 1 || r.dup.length || r.errs.length || (r.form && r.formW < 240));
console.log(out.length, "loads,", bad.length, "with something to look at");
for (const r of bad) console.log(JSON.stringify(r));
const d = out.filter((r) => r.mode === "computer");
console.log("no enquiry form of ours:", d.filter((r) => !r.form).map((r) => r.path + "(" + r.anyForm + ")").join(" "));
console.log("form kinds:", JSON.stringify(d.reduce((a, r) => { const k = (r.v || "none") + (r.inSide ? "/side" : r.form ? "/band" : ""); a[k] = (a[k] || 0) + 1; return a; }, {})));
console.log("calculators:", JSON.stringify(d.reduce((a, r) => { const k = r.k || "none"; a[k] = (a[k] || 0) + 1; return a; }, {})));
console.log("questions on", d.filter((r) => r.q).length, "related block on", d.filter((r) => r.rel).length);
