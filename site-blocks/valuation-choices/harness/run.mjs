// Local check: runs block.js over the live site (VC_PREV = the live site), writes the outputs to out/.
import fs from "node:fs";
const src = fs.readFileSync(new URL("../block.js", import.meta.url), "utf8");
const VC_PREV = { fetch: (req) => fetch(new Request(req.url.replace(/^https?:\/\/[^/]+/, "https://assuredestates.co.uk"), { method: req.method, redirect: "manual" })) };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
const mod = new Function("VC_PREV", src.replace(/^export default VC_INNER;$/m, "return VC_INNER;"))(VC_PREV);
fs.mkdirSync(new URL("./out/", import.meta.url), { recursive: true });
const paths = ["/valuation", "/virtual-staging", "/valuation/", "/sell", "/instruct", "/how-we-market", "/instant-valuation", "/sitemap.xml", "/glossary", "/_vc/63bb00a/instant-phone.jpg", "/_vc/63bb00a/nope.jpg", "/_vc/403e5c4/staging-before.jpg", "/_vc/403e5c4/staging-after.jpg", "/_vc/403e5c4/staging-after-800.jpg", "/_vc/403e5c4/nope.jpg"];
let bad = 0;
for (const p of paths) {
  const r = await mod.fetch(new Request("https://assuredestates.co.uk" + p), {}, { waitUntil() {} });
  const ct = r.headers.get("content-type") || "";
  const body = ct.includes("image") ? Buffer.from(await r.arrayBuffer()) : await r.text();
  const name = (p.replace(/\//g, "_") || "_root") + (ct.includes("image") ? ".jpg" : ct.includes("xml") ? ".xml" : ".html");
  fs.writeFileSync(new URL("./out/" + name, import.meta.url), body);
  console.log(p, r.status, ct.split(";")[0], body.length, r.headers.get("location") || "");
}
const t = (n) => fs.readFileSync(new URL("./out/" + n, import.meta.url), "utf8");
const checks = [
  ["valuation title", t("_valuation.html").includes("<title>How much is my house worth? Free valuation | Assured Estates</title>")],
  ["valuation canonical", t("_valuation.html").includes('<link rel="canonical" href="https://assuredestates.co.uk/valuation">')],
  ["valuation one main", (t("_valuation.html").match(/<main/g) || []).length === 1],
  ["valuation no glossary ld", !t("_valuation.html").includes("DefinedTermSet")],
  ["valuation form", t("_valuation.html").includes('id="vc-form"')],
  ["staging page", t("_virtual-staging.html").includes("<h1>Free virtual staging for empty rooms</h1>")],
  ["staging pair labelled", ["Example room, empty", "Virtually staged"].every((l) => t("_virtual-staging.html").includes("<figcaption>" + l + "</figcaption>"))],
  ["sell link", t("_sell.html").includes('<a href="/valuation">at your home or by video call</a>')],
  ["sell staging", t("_sell.html").includes("<dt>Empty rooms</dt>")],
  ["sell staging pair", (t("_sell.html").match(/<section class="sx-sec sx-show vc-st">/g) || []).length === 1 && t("_sell.html").includes("staging-after.jpg")],
  ["iv link", t("_instant-valuation.html").includes('<a href="/valuation">at your home or by video call</a>')],
  ["instruct staging", t("_instruct.html").includes("<b>Free virtual staging.</b>")],
  ["hwm staging", t("_how-we-market.html").includes("<summary>What if my home is empty?</summary>")],
  ["sitemap", t("_sitemap.xml.xml").includes("/valuation</loc>") && t("_sitemap.xml.xml").includes("/virtual-staging</loc>")],
  ["glossary untouched", t("_glossary.html").includes("DefinedTermSet")],
  ["no 'buyers pay nothing'", !/buyers pay nothing|no referral fee/i.test(t("_valuation.html") + t("_virtual-staging.html"))],
];
for (const [n, ok] of checks) { console.log((ok ? "PASS " : "FAIL ") + n); if (!ok) bad++; }
process.exit(bad ? 1 : 0);
