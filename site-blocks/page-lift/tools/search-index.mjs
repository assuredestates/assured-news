// Rebuilds the header search index (/search-index.json) from the live pages, with the Facts-fix rules applied, and
// writes it as a Page-lift asset part: site-blocks/page-lift/parts/search-index.js (PL_ASSETS["/search-index.json"]).
// Why: the old file was a hand-uploaded static copy that drifted (old fees, old wording, 64 pages missing; readthrough
// 23 Dec 2026). Re-run after big wording changes:  node site-blocks/page-lift/tools/search-index.mjs
// Pages: the main, news and local data sitemaps, everything already in the old index, the 28 town price reports, the
// news articles linked from /news, and the EXTRA and FIXED lists below (pages that are in no sitemap).
// Round 4 (23 Dec 2026, gaps-6, journeys-3 and journeys-4): the local data and news sitemaps are read too, so the ten
// /local-data/<topic> pages and every news post are in; /auctions/selling-guide and "Log in" are added by hand; /fees
// is listed under the name people know it by ("Our fees"); and the main pages carry "w": words a visitor may type that
// the title does not hold ("opening hours", "phone number", "login", "sold prices"). "w" is never shown. The page-lift
// part r4-search.js reads it for matching and for its "Best match" row; the older header script ignores it.
// OUT=<file> writes the part to that file instead (to look at it first). The run ends with the checks: pages that were
// in the old index and are not in the new one, entries with rule words, and the size before and after.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
const ROOT = new URL("../../", import.meta.url);
const SITE = "https://assuredestates.co.uk";
// Pages that are in no sitemap and that no listed page links to in a way this tool follows.
const EXTRA = ["/auctions/selling-guide"];
// Entries written by hand: pages that are marked noindex or have no description of their own. Only added if the page answers 200.
const FIXED = [{ p: "/account/login", t: "Log in", k: "Pages", d: "Log in to your Assured Estates account." }];
// Names used in place of the page title (the title is written for search engines; this is the name in our own menus).
const TITLES = { "/fees": "Our fees" };
// Descriptions used in place of the page's own, where the words people type are not in it ("opening hours", "phone number").
const DESCS = { "/contact": "Phone number 0121 815 0208, WhatsApp or email. Opening hours 8am to 6pm, Monday to Saturday." };
// Words a visitor may type for a page, separated by "|". Whole phrases: "Best match" needs the typed words to equal one
// of them (a final "s" more or less is allowed). The first phrase of a page counts most when two pages share one.
// Only pages listed here can be a "Best match", so add a page here when people look for it by a word of its own.
// Add new phrases at the END of a page's list (the place in the list is the rank), and only for what the page really
// answers. Round 4 repair (23 Dec 2026): "next auction", "vat", "withdrawal fee", "proxy bid", "holding deposit",
// "value my house" and "how long does it take to sell" (answered on /faq) were added this way.
const KEYWORDS = {
  "/": "homepage|home page|assured estates",
  "/about": "about|about us|who we are|team|our team",
  "/accessibility": "accessibility",
  "/account/login": "login|log in|sign in|signin|account|my account|password",
  "/areas": "areas|areas we cover|area|where do you cover",
  "/auctions": "auctions|property auctions|online auctions|auction house|next auction|auction date|auction dates",
  "/auctions/appraisal": "auction appraisal|appraisal",
  "/auctions/buying-guide": "buying guide|buy at auction|how to bid|bidding|proxy bid|phone bid|telephone bid|holding deposit",
  "/auctions/lots": "lots|auction lots|catalogue|auction catalogue",
  "/auctions/results": "auction results|results",
  "/auctions/selling-guide": "selling guide|sell at auction",
  "/book-a-valuation": "valuation|free valuation|book a valuation|book valuation|valuation visit|home visit",
  "/buy": "buy|buying|buyers|register as a buyer",
  "/calculators": "calculators|calculator",
  "/calculators/rental-yield-calculator": "rental yield|yield|yield calculator",
  "/calculators/stamp-duty-calculator": "stamp duty|stamp duty calculator|sdlt",
  "/commercial": "commercial|commercial property|shops|offices",
  "/complaints": "complaints|complain|complaints procedure",
  "/contact": "contact|contact us|phone|phone number|telephone|telephone number|call|call us|opening hours|opening times|hours|email|email address|whatsapp|address|office",
  "/cookies": "cookies|cookie policy",
  "/developers-and-land": "land|developers|development sites|plots",
  "/estate-agency": "estate agency|estate agents|open market",
  "/faq": "faq|faqs|questions|frequently asked questions|how long does it take to sell",
  "/fees": "fees|our fees|estate agent fees|costs|commission|charges|price list|how much|vat|withdrawal fee|buyer fee|admin fee",
  "/glossary": "glossary|jargon",
  "/guides/": "guides|property guides|advice",
  "/instant-valuation": "valuation|instant valuation|online valuation|house valuation|what is my house worth|how much is my house worth|value my house",
  "/instruct": "instruct|instruct us|start my sale",
  "/landlords-and-investors": "landlords|investors",
  "/legal": "company information|company number|registered office",
  "/local-data": "local data|local area|local area facts|area facts",
  "/local-data/air-quality": "air quality|pollution",
  "/local-data/broadband-and-mobile": "broadband|mobile signal|mobile|internet|fibre|5g|4g",
  "/local-data/census": "census|population",
  "/local-data/commercial-rents": "commercial rents|office rents|shop rents",
  "/local-data/council-tax": "council tax|council tax bands",
  "/local-data/crime": "crime|crime rates|police",
  "/local-data/gps-and-dentists": "dentists|gps|gp|doctors|nhs dentists|gp surgery",
  "/local-data/mortgage-rates": "mortgage rates|base rate|interest rates",
  "/local-data/schools": "schools|ofsted",
  "/local-data/stations": "stations|train stations|trains|trams|tram stops",
  "/market-reports": "house prices|house price reports|market reports|price reports",
  "/news": "news|property news",
  "/our-promise": "promise|our promise|commitments",
  "/price-guide": "sold prices|price guide|sold house prices|house prices|what homes sold for",
  "/privacy": "privacy|privacy notice|privacy policy|data protection",
  "/register": "register|sign up|signup|create an account|create account",
  "/sell": "sell|selling|sell my house|sell my home|sell house",
  "/sold": "sold|recently sold|sold property|sold homes",
  "/terms-of-business": "terms of business",
  "/which-route": "which route|auction or estate agent|estate agency or auction",
};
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
// /house-prices/sitemap.xml is left out on purpose: the header search reads that one itself (about 2,000 pages).
for (const sm of ["/sitemap.xml", "/news/sitemap.xml", "/local-data/sitemap.xml"]) {
  let r = null;
  try { r = await get(SITE + sm); } catch (e) { /* reported below */ }
  if (!r || r.status !== 200 || !r.text.includes("<loc>")) { console.log("  sitemap not read:", sm, r ? r.status : "fetch failed"); continue; }
  for (const p of locs(r.text)) if (p.startsWith("/")) paths.add(p);
}
const hub = (await get(SITE + "/market-reports")).text;
for (const m of hub.matchAll(/href="(\/house-prices\/[a-z-]+)"/g)) paths.add(m[1]);
const news = (await get(SITE + "/news")).text;
for (const m of news.matchAll(/href="(\/news\/[a-z0-9-]+)"/g)) paths.add(m[1]);
for (const p of EXTRA) paths.add(p);
const fixedPaths = new Set(FIXED.map((x) => x.p));
const out = [];
const skipped = [];
const seen = new Set();
for (let p of [...paths]) {
  if (/\.(pdf|xml|json|txt)$/.test(p) || fixedPaths.has(p)) continue;
  await sleep(250);
  let r;
  // The owner wants the lettings pages hidden: reachable from Google only, never from our own menus or search.
  if (/^\/lettings(\/|$)/.test(p)) { skipped.push(p + " (hidden on purpose)"); continue; }
  try { r = await get(SITE + p); } catch (e) { skipped.push(p + " (fetch failed)"); continue; }
  const fp = new URL(r.url).pathname;
  if (r.status !== 200 || (fp !== p && fp !== p + "/")) { skipped.push(`${p} (${r.status}${fp !== p ? " -> " + fp : ""})`); continue; }
  p = fp; // a hub that lives at /x/ is listed at /x/
  if (seen.has(p)) continue; seen.add(p);
  const html = ffText(r.text, p);
  if (/<meta[^>]+name="robots"[^>]+noindex/i.test(html)) { skipped.push(p + " (noindex)"); continue; }
  const t = TITLES[p] || dec((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "").replace(/\s*\|\s*Assured Estates\s*$/, "");
  let d = dec((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
  if (d.length > 92) d = d.slice(0, 91).replace(/\s+\S*$/, "") + "\u2026";
  if (DESCS[p]) d = DESCS[p];
  if (!t) { skipped.push(p + " (no title)"); continue; }
  out.push({ p, t, k: kindOf(p), d });
}
for (const f of FIXED) {
  await sleep(250);
  let r = null;
  try { r = await get(SITE + f.p); } catch (e) { /* reported below */ }
  if (!r || r.status !== 200 || new URL(r.url).pathname !== f.p) { skipped.push(`${f.p} (hand-written entry left out: ${r ? r.status : "fetch failed"})`); continue; }
  if (!seen.has(f.p)) { seen.add(f.p); out.push({ p: f.p, t: f.t, k: f.k, d: f.d }); }
}
for (const x of out) if (KEYWORDS[x.p]) x.w = KEYWORDS[x.p];
const order = ["Pages", "Areas", "Guides", "Calculators", "Auctions", "House prices", "Sold property", "News"];
out.sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k) || (a.p === "/" ? -1 : b.p === "/" ? 1 : 0) || a.p.localeCompare(b.p));
const json = JSON.stringify(out);
const part = `// ---- Page lift part: header search index (built ${new Date().toISOString().slice(0, 10)} by tools/search-index.mjs; ${out.length} pages) ----
// Serves /search-index.json from the Worker so header search shows today's titles, fees and wording (the old static
// copy had drifted). Rebuild with: node site-blocks/page-lift/tools/search-index.mjs
PL_ASSETS["/search-index.json"] = ["application/json; charset=utf-8", ${JSON.stringify(json)}];
`;
const target = process.env.OUT || new URL("page-lift/parts/search-index.js", ROOT);
writeFileSync(target, part);
console.log("pages", out.length, "old", old.length, "skipped", skipped.length, "written to", String(process.env.OUT || "page-lift/parts/search-index.js"));
for (const s of skipped) console.log("  skipped", s);
// Checks. 1: nothing that was findable may drop out without a reason shown above.
const now = new Set(out.map((x) => x.p));
const lost = old.map((x) => x.p).filter((p) => !now.has(p));
console.log("in the old index but not in the new one:", lost.length); for (const p of lost) console.log("  ", p);
console.log("new in this index:", out.filter((x) => !old.some((o) => o.p === x.p)).map((x) => x.p).join(" ") || "none");
const unused = Object.keys(KEYWORDS).filter((p) => !now.has(p));
if (unused.length) console.log("keywords for pages that are not in the index:", unused.join(" "));
// 2: house wording. A hit is not always wrong ("one working day" for replies and a county's own name are fine): read each one.
const bad = out.filter((x) => /\+ VAT|1% \+|West Midlands|one working day|late June|no tie-in|honest|genuinely|hammer|auction room|in the room|we reply|real person|we(?:'|\u2019)ve sold|sold by assured|no withdrawal fee|buyers pay nothing|no referral|combined 20|ombudsman|propertymark|client money|star rating/i.test(x.t + " " + x.d));
console.log("entries still with rule words:", bad.length); for (const b of bad) console.log("  ", b.p, "|", b.t, "|", b.d);
// 3: size.
console.log("size: old index", JSON.stringify(old).length, "characters, new index", json.length, "characters");
