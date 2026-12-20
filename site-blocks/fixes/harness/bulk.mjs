// Every page through the block at a phone width, plus a sample at computer and small-phone widths, looking for
// page errors, sideways scroll, a missing or second h1, and for any change in page height against the live page
// (only sold pages, which gain the form, should differ). Also lists every link the block underlines.
// Run: NODE_USE_ENV_PROXY=1 node harness/bulk.mjs <file with one path per line> [sample size]
import fs from "node:fs";
import { launch, open, sideways } from "./lib.mjs";
const paths = fs.readFileSync(process.argv[2], "utf8").split("\n").map((s) => s.trim().replace("https://assuredestates.co.uk", "")).filter((s) => s.startsWith("/"));
const sampleN = +(process.argv[3] || 40), step = Math.max(1, Math.floor(paths.length / sampleN));
const must = ["/", "/sell", "/fees", "/probate-property-auction", "/property-auction-solihull", "/lot-14-32-lode-lane-solihull", "/sold", "/guides/", "/calculators", "/register", "/instruct", "/instant-valuation", "/price-guide", "/contact", "/news", "/auctions", "/auctions/appraisal", "/account/login", "/market-reports", "/buy"];
const sample = [...new Set(must.filter((m) => paths.includes(m)).concat(paths.filter((_, i) => i % step === 0)))];
const jobs = paths.map((p) => [p, 390]).concat(sample.flatMap((p) => [[p, 1440], [p, 320]]));
const b = await launch(), bad = [], under = {}, heights = [];
let done = 0;
async function measure(path, w, raw) {
  const p = await open(b, path, w, { raw, wait: /^\/(sell|fees|probate-property-auction|property-auction-solihull|lot-14)/.test(path) ? 2500 : 700 });
  const r = await p.evaluate(() => ({ h1: document.querySelectorAll("h1").length, h: document.documentElement.scrollHeight, fx: !!window.__fx, u: [...document.querySelectorAll("a.fx-u")].map((a) => (a.closest("[class]") ? "." + String(a.closest("[class]").className).split(" ")[0] : a.parentNode.tagName) + " > " + a.textContent.trim().slice(0, 40)) }));
  r.side = await sideways(p); r.errs = p.errs.slice(0, 3); r.status = (p.docs[0] || {}).status;
  await p.context().close();
  return r;
}
async function run(q) {
  for (;;) {
    const j = q.shift(); if (!j) return;
    const [path, w] = j;
    try {
      const r = await measure(path, w, false);
      if (r.errs.length || r.side > 0 || (r.h1 !== 1 && r.status === 200) || !r.fx) bad.push({ path, w, ...r, u: undefined });
      if (w === 390 && r.u.length) under[path] = r.u;
      if (w !== 390 || sample.includes(path)) { const o = await measure(path, w, true); if (Math.abs(o.h - r.h) > 2) heights.push({ path, w, live: o.h, block: r.h }); }
    } catch (e) { bad.push({ path, w, err: String(e.message).slice(0, 160) }); }
    if (++done % 50 === 0) console.log(done + "/" + jobs.length);
  }
}
const q = jobs.slice();
await Promise.all([run(q), run(q), run(q), run(q)]);
await b.close();
console.log("\nloads", jobs.length, "problems", bad.length); bad.forEach((x) => console.log(JSON.stringify(x)));
console.log("\nheight differences against the live page", heights.length); heights.forEach((x) => console.log(JSON.stringify(x)));
const groups = {}; Object.entries(under).forEach(([p, u]) => u.forEach((x) => { (groups[x] = groups[x] || []).push(p); }));
console.log("\nlinks underlined by the block: " + Object.keys(groups).length + " different links on " + Object.keys(under).length + " pages");
Object.entries(groups).sort((a, z) => z[1].length - a[1].length).forEach(([k, v]) => console.log(v.length + "x " + k + "   e.g. " + v[0]));
if (bad.length) process.exit(1);
