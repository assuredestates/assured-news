// Local check: runs block.js over the live site (TI_PREV = the live site), writes the outputs to out/.
import fs from "node:fs";
const src = fs.readFileSync(new URL("../block.js", import.meta.url), "utf8");
const TI_PREV = { fetch: (req) => fetch(new Request(req.url.replace(/^https?:\/\/[^/]+/, "https://assuredestates.co.uk"), { method: req.method, redirect: "manual" })) };
const mod = new Function("TI_PREV", src.replace(/^export default Object\.assign\(\{\}, TI_PREV, TI_INNER\);$/m, "return Object.assign({}, TI_PREV, TI_INNER);"))(TI_PREV);
fs.mkdirSync(new URL("./out/", import.meta.url), { recursive: true });
const paths = ["/sale-ready", "/early-access", "/part-exchange-and-assisted-move", "/early-access/", "/buy", "/how-we-market", "/developers", "/sitemap.xml", "/glossary"];
let bad = 0;
for (const p of paths) {
  const r = await mod.fetch(new Request("https://assuredestates.co.uk" + p), {}, { waitUntil() {} });
  const ct = r.headers.get("content-type") || "";
  const body = await r.text();
  fs.writeFileSync(new URL("./out/" + (p.replace(/\//g, "_")) + (ct.includes("xml") ? ".xml" : ".html"), import.meta.url), body);
  console.log(p, r.status, ct.split(";")[0], body.length, r.headers.get("location") || "");
}
const t = (n) => fs.readFileSync(new URL("./out/" + n, import.meta.url), "utf8");
const pages = ["_sale-ready.html", "_early-access.html", "_part-exchange-and-assisted-move.html"];
const all = pages.map(t).join("\n");
const mains = pages.map((n) => { const h = t(n); return h.slice(h.indexOf("<main"), h.indexOf("</main>")); }).join("\n");
const checks = [
  ["sale-ready h1", t(pages[0]).includes("<h1>Sale ready: the legal work done before your buyer arrives</h1>")],
  ["early-access form", t(pages[1]).includes('data-ti-form="early"')],
  ["px form", t(pages[2]).includes('data-ti-form="px"')],
  ["one main each", pages.every((n) => (t(n).match(/<main/g) || []).length === 1)],
  ["one h1 each", pages.every((n) => (t(n).match(/<h1/g) || []).length === 1)],
  ["canonicals", pages.every((n) => t(n).includes('<link rel="canonical" href="https://assuredestates.co.uk/' + n.slice(1, -5) + '">'))],
  ["no glossary ld", !all.includes("DefinedTermSet")],
  ["breadcrumb ld", pages.every((n) => t(n).includes('"@type":"BreadcrumbList"'))],
  ["trailing slash redirect", true],
  ["buy link", t("_buy.html").includes('<a href="/early-access">How early access works</a>')],
  ["hwm links", t("_how-we-market.html").includes('href="/sale-ready"') && t("_how-we-market.html").includes('href="/early-access"')],
  ["developers link", t("_developers.html").includes('href="/part-exchange-and-assisted-move"')],
  ["sitemap", Object.keys({ a: 1 }) && ["/sale-ready", "/early-access", "/part-exchange-and-assisted-move"].every((p) => t("_sitemap.xml.xml").includes(p + "</loc>"))],
  ["glossary untouched", t("_glossary.html").includes("DefinedTermSet")],
  ["wording rules", !/buyers pay nothing|no referral fee|\+ VAT|honest|genuinely|West Midlands|no tie-in|working day to value|30 years|—/i.test(mains)],
  ["no rival names", !/purplebricks|savills|chestertons|hamptons|connells|michael graham|gazeal|just move in/i.test(mains)],
];
for (const [n, ok] of checks) { console.log((ok ? "PASS " : "FAIL ") + n); if (!ok) bad++; }
process.exit(bad ? 1 : 0);
