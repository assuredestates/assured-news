// Rebuilds the header search index (/search-index.json) from the live pages, with the Facts-fix rules applied, and
// writes it as a Page-lift asset part: site-blocks/page-lift/parts/search-index.js (PL_ASSETS["/search-index.json"]).
// Why: the old file was a hand-uploaded static copy that drifted (old fees, old wording, 64 pages missing; readthrough
// 23 Dec 2026). Re-run after big wording changes:  node site-blocks/page-lift/tools/search-index.mjs
// Pages: the main sitemap, everything already in the old index, the 28 town price reports and the news articles.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
const ROOT = new URL("../../", import.meta.url);
const SITE = "https://assuredestates.co.uk";
const more = new URL("facts-fix/src/more/", ROOT);
const ffCode = readFileSync(new URL("facts-fix/src/rules.js", ROOT), "utf8") + "\n" +
  (existsSync(more) ? readdirSync(more).filter((f) => f.endsWith(".js")).sort().map((f) => readFileSync(new URL(f, more), "utf8")).join("\n") : "");
const { ffText } = new Function(ffCode + "\nreturn { ffText };")();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u) => { const r = await fetch(u, { headers: { "user-agent": "ae-search-index-builder" } }); return { status: r.status, url: r.url, text: await r.text() }; };
const dec = (s) => s.replace(/&amp;/g, "&").replace(/&#39;|&rsquo;|&#8217;/g, "\u2019").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&pound;/g, "£").replace(/&middot;/g, "·").replace(/&ndash;/g, "–").replace(/&mdash;/g, "—").replace(/\s+/g, " ").trim();
const kindOf = (p) => {
  if (p === "/market-reports" || p.startsWith("/house-prices/")) return "House prices";
  if (p.startsWith("/news")) return "News";
  if (p.startsWith("/sold/")) return "Sold property";
  if (p.startsWith("/guides") || p === "/glossary" || p === "/faq" || p === "/auction-guides" || p === "/auction-help") return "Guides";
  if (p.startsWith("/calculators") || ["/price-guide", "/which-route", "/instant-valuation"].includes(p)) return "Calculators";
  if (p.startsWith("/auctions") || p === "/auction-terms" || p.startsWith("/lot-")) return "Auctions";
  if (p === "/areas" || p.startsWith("/estate-agents-") || p.startsWith("/property-auction-")) return "Areas";
  return "Pages";
};
const old = JSON.parse((await get(SITE + "/search-index.json")).text);
const paths = new Set(old.map((x) => x.p));
const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, "") || "/");
for (const p of locs((await get(SITE + "/sitemap.xml")).text)) paths.add(p);
const hub = (await get(SITE + "/market-reports")).text;
for (const m of hub.matchAll(/href="(\/house-prices\/[a-z-]+)"/g)) paths.add(m[1]);
const news = (await get(SITE + "/news")).text;
for (const m of news.matchAll(/href="(\/news\/[a-z0-9-]+)"/g)) paths.add(m[1]);
const out = [];
const skipped = [];
const seen = new Set();
for (let p of [...paths]) {
  if (/\.(pdf|xml|json|txt)$/.test(p)) continue;
  await sleep(250);
  let r;
  try { r = await get(SITE + p); } catch (e) { skipped.push(p + " (fetch failed)"); continue; }
  const fp = new URL(r.url).pathname;
  if (r.status !== 200 || (fp !== p && fp !== p + "/")) { skipped.push(`${p} (${r.status}${fp !== p ? " -> " + fp : ""})`); continue; }
  p = fp; // a hub that lives at /x/ is listed at /x/
  if (seen.has(p)) continue; seen.add(p);
  const html = ffText(r.text, p);
  if (/<meta[^>]+name="robots"[^>]+noindex/i.test(html)) { skipped.push(p + " (noindex)"); continue; }
  const t = dec((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "").replace(/\s*\|\s*Assured Estates\s*$/, "");
  let d = dec((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
  if (d.length > 92) d = d.slice(0, 91).replace(/\s+\S*$/, "") + "\u2026";
  if (!t) { skipped.push(p + " (no title)"); continue; }
  out.push({ p, t, k: kindOf(p), d });
}
const order = ["Pages", "Areas", "Guides", "Calculators", "Auctions", "House prices", "Sold property", "News"];
out.sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k) || (a.p === "/" ? -1 : b.p === "/" ? 1 : 0) || a.p.localeCompare(b.p));
const json = JSON.stringify(out);
const part = `// ---- Page lift part: header search index (built ${new Date().toISOString().slice(0, 10)} by tools/search-index.mjs; ${out.length} pages) ----
// Serves /search-index.json from the Worker so header search shows today's titles, fees and wording (the old static
// copy had drifted). Rebuild with: node site-blocks/page-lift/tools/search-index.mjs
PL_ASSETS["/search-index.json"] = ["application/json; charset=utf-8", ${JSON.stringify(json)}];
`;
writeFileSync(new URL("page-lift/parts/search-index.js", ROOT), part);
console.log("pages", out.length, "old", old.length, "skipped", skipped.length);
for (const s of skipped) console.log("  skipped", s);
const bad = out.filter((x) => /\+ VAT|1% \+|West Midlands|one working day|late June|no tie-in|honest/i.test(x.t + " " + x.d));
console.log("entries still with rule words:", bad.length); for (const b of bad) console.log("  ", b.p, "|", b.t, "|", b.d);
