// Run: node --test reports-worker/test/
// Renders every report from the real figures in site-data/reports and checks each page, then drives the Worker
// with a stand-in for the main site and for GitHub.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MERGED, hubPage, townPage, districtPage, streetPage, valuationPage, sellFastPage, feesPage, placePage, auctionPlacePage, typePage, editorialPage, siteMapPage, probatePage, sellAuctionPage, cashPage, listPage, CASH_TOWNS, LIST_TOWNS, notFoundPage, sitemapXml, merge, esc, gbp, pxKey, agentsUrl } from "../src/render.js";
import * as R from "../src/render.js";
import worker from "../src/index.js";
import { CHARTS_V2 } from "../src/charts2.js";
// These tests read the markup of the old charts; test/charts2.test.mjs and test/charts2-pages.test.mjs cover the new ones.
const OLD_CHARTS = { skip: CHARTS_V2 && "the new charts are on" };

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(here, "..", "..", "site-data", "reports");
const read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));
const SHELL = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Property glossary</title>
<meta name="description" content="old description"><link rel="canonical" href="https://assuredestates.co.uk/glossary">
<meta property="og:title" content="old"><meta property="og:description" content="old"><meta property="og:url" content="https://assuredestates.co.uk/glossary"><meta property="og:type" content="website">
<meta property="og:image" content="https://assuredestates.co.uk/og-share.jpg">
<script type="application/ld+json">{"@type":"DefinedTermSet"}</script></head>
<body><header id="hdr">HEADER</header><main><div class="wrap"><h1>Property glossary</h1></div></main><footer id="ae-foot">FOOTER</footer></body></html>`;

const index = read("index.json");
const pages = [hubPage(index), ...index.towns.map((t) => townPage(read(`town/${t.slug}.json`), index)), ...index.districts.map((d) => districtPage(read(`district/${d.d}.json`), index)), ...index.towns.map((t) => valuationPage(read(`town/${t.slug}.json`), index)), ...index.towns.map((t) => sellFastPage(read(`town/${t.slug}.json`), index)), ...index.towns.filter((t) => t.slug !== "solihull").map((t) => feesPage(read(`town/${t.slug}.json`), index)),
  ...index.places.map((x) => placePage(read(`place/${x.slug}.json`), index)), ...index.places.filter((x) => x.ap).map((x) => auctionPlacePage(read(`place/${x.slug}.json`), index)), probatePage(index), sellAuctionPage(index), ...["", "bungalows", "period-and-listed-homes", "new-build-resales", "mixed-use-and-flats-above-shops", "short-lease-flats"].map((x) => typePage(x, read("types.json"))), editorialPage(), siteMapPage([], index), ...[...CASH_TOWNS].map((s) => cashPage(read(`town/${s}.json`), index)), ...[...LIST_TOWNS].map((s) => listPage(read(`town/${s}.json`), index))];
const streets = read("street/index.json");
const streetPages = Object.keys(streets).flatMap((d) => { const sd = read(`street/${d}.json`); return streets[d].map((u) => streetPage(sd, u, index)); });
const nReports = pages.length;
pages.push(...streetPages);
const known = new Set(pages.map((p) => p.path));
const isPlace = (p) => index.places.some((x) => p.path === "/estate-agents-" + x.slug);
// pages of the main site that these pages link to: one estate agency and one auction page per town
const mainSite = new Set(index.towns.flatMap((t) => ["/estate-agents-" + t.slug, "/property-auction-" + t.slug]));

test("there is a page for the hub, every town (report and valuation), every postcode, every neighbourhood and probate valuations", () => {
  assert.equal(nReports, 1 + 4 * index.towns.length - 1 + index.districts.length + index.places.length + index.places.filter((x) => x.ap).length + 2 + 8 + CASH_TOWNS.size + LIST_TOWNS.size);   // + fees pages (not Solihull, which has its own guide) + probate valuation + selling at auction
  assert.equal(streetPages.length, index.street_pages);
  assert.ok(streetPages.length >= 1000);
  assert.ok(index.places.length >= 10);
  assert.equal(known.size, pages.length, "page addresses are unique");
  assert.ok(index.towns.length >= 20 && index.districts.length >= 100);
});

test("every page is complete and tidy", () => {
  const titles = new Set(), descs = new Set();
  for (const p of pages) {
    const where = p.path;
    assert.equal((p.main.match(/<h1[\s>]/g) || []).length, 1, where + ": one h1");
    assert.ok(!/undefined|NaN|\bnull\b|\[object/.test(p.main), where + ": no blanks leaking into the page");
    assert.ok(!/\u00a30(?![\d,.])/.test(p.main), where + ": no zero prices");
    // Our estate agency fees are shown with VAT already in (22 Dec 2026 13:47: 1.2%, \u00a3360 withdrawal fee).
    // only /sell-at-auction states a fee: our published auction fee (22 Dec 2026), as /fees and the auction pages do
    if (p.path === "/sell-at-auction") assert.ok(p.main.includes(`${R.AUC_E}, then ${R.AUC_T} of the sale price (minimum ${R.AUC_TM})`) && p.main.includes(`${R.AUC_CTEXT} for a conditional one`) && !/no VAT/i.test(p.main) && !/estate agency[^.]{0,40}\b1%/i.test(p.main) && !/included in our fee|no entry fee/i.test(p.main), where + ": auction fee only");
    else if (p.path.startsWith("/cash-house-buyers-")) assert.ok(p.main.includes("Our fee is 1.2%,") && p.main.includes(`Our fee is a ${R.AUC_E}, then ${R.AUC_T} (minimum ${R.AUC_TM})`) && p.main.includes("do not buy homes ourselves"), where + ": our fees, and that we do not buy homes")
    else if (p.path.startsWith("/estate-agent-fees-") || p.path.startsWith("/list-my-house-")) assert.ok(p.main.includes("1.2%") && p.main.includes("\u00a3360") && !/[Oo]ur (?:fee is )?1% \+ VAT|\u00a3300(?![\d,])/.test(p.main) && p.main.includes("12 weeks"), where + ": our published fee and terms");
    else assert.ok(!/\d\s*%\s*\+\s*VAT/i.test(p.main), where + ": no fee figure");
    if (!isPlace(p) && !p.path.startsWith("/sell-by-property-type") && !/^\/(estate-agent-fees|cash-house-buyers|list-my-house)-/.test(p.path)) assert.ok(!/no sale,? no fee/i.test(p.main), where + ": no fee promises on a report");
    assert.ok(p.title.length >= 20 && p.title.length <= 70, where + ": title length " + p.title.length);
    assert.ok(p.desc.length >= 70 && p.desc.length <= 160, where + ": description length " + p.desc.length);
    assert.ok(!titles.has(p.title), where + ": title is unique"); titles.add(p.title);
    assert.ok(!descs.has(p.desc), where + ": description is unique"); descs.add(p.desc);
    if (!["/probate-valuation", "/sell-at-auction", "/how-we-write-our-guides", "/site-map"].includes(where)) assert.ok(p.main.includes("Contains HM Land Registry data"), where + ": licence line");
    if (where === "/sell-at-auction") assert.ok(p.main.includes('href="/auctions/appraisal"') && p.main.includes('href="tel:'), where + ": ways to enquire");
    else if (!["/how-we-write-our-guides", "/site-map"].includes(where)) assert.ok(p.main.includes('href="/sell#form"') && p.main.includes('href="/instant-valuation"'), where + ": ways to enquire");
    for (const m of p.main.matchAll(/href="(\/(?:house-prices|market-reports|house-valuation-|estate-agents-|property-auction-|probate-valuation)[^"#]*)/g)) assert.ok(known.has(m[1]) || mainSite.has(m[1]), where + ": link to a page that exists: " + m[1]);
    for (const m of p.main.matchAll(/href="#([^"]+)"/g)) assert.ok(m[1] === "gf" /* the main site adds its valuation form, id gf, to every page */ || p.main.includes(`id="${m[1]}"`), where + ": jump link has a target: " + m[1]);
    const ids = [...p.main.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, where + ": ids are unique");
    const ld = JSON.parse(JSON.stringify(p.ld));
    assert.equal(ld["@graph"][0]["@type"], "BreadcrumbList");
    if (!["/how-we-write-our-guides", "/site-map"].includes(where)) assert.ok(ld["@graph"].some((g) => g["@type"] === "FAQPage" && g.mainEntity.length >= 3), where + ": questions in structured data");
  }
});

test("figures on the page match the data", () => {
  const t = read("town/stoke-on-trent.json"), p = townPage(t, index);
  assert.ok(p.main.includes(gbp(t.med)) && p.title.startsWith("Stoke-on-Trent house prices"));
  const v = valuationPage(t, index);
  assert.ok(v.main.includes(gbp(t.med)) && v.main.includes('href="/house-prices/stoke-on-trent"') && v.main.includes('href="/estate-agents-stoke-on-trent"') && p.main.includes('href="/house-valuation-stoke-on-trent"'));
  assert.ok(!v.main.includes('id="now"') && valuationPage(t, index, undefined, { live: Object.fromEntries(t.core.map((D) => [D, { t: 1797724800, fs: 20, so: 5, sp: 20, ask: 150000, sqf: 150 + D.length }])) }).main.includes('id="now"'), "market section only with figures");
  for (const d of t.dists) assert.ok(p.main.includes(`href="/house-prices/${d.d.toLowerCase()}"`), "links to " + d.d);
  const d = read("district/ST4.json"), q = districtPage(d, index);
  assert.ok(q.main.includes(gbp(d.med)) && q.main.includes('href="/house-prices/stoke-on-trent"') && q.main.includes('href="/price-guide#ST4"'));
  assert.equal((q.main.match(/data-k="/g) || []).length, d.streets.length, "every street is listed");
});

test("a neighbourhood page shows its own figures and says what they cover", () => {
  const st6 = read("district/ST6.json"), st1 = read("district/ST1.json"), town = read("town/stoke-on-trent.json");
  const tun = read("place/tunstall.json"), bur = read("place/burslem.json"), han = read("place/hanley.json");
  assert.ok(!tun.whole && !bur.whole && han.whole);
  assert.ok(tun.n > 20 && bur.n > 20 && tun.n + bur.n <= st6.n, "the two halves of ST6 are counted apart, and no sale twice");
  assert.equal(han.n, st1.n); assert.equal(han.med, st1.med);
  assert.equal(tun.parent.med, town.med);
  const p = placePage(tun, index);
  assert.equal(p.h1, "Estate agents in Tunstall, Stoke-on-Trent");
  assert.ok(p.main.includes(gbp(tun.med)) && p.main.includes(esc(tun.covers)) && p.main.includes(esc(tun.about[0])));
  for (const h of ["/estate-agents-stoke-on-trent", "/house-prices/st6", "/house-prices/stoke-on-trent", "/house-valuation-stoke-on-trent", "/property-auction-stoke-on-trent", "/estate-agents-burslem", "/probate-valuation", "/fees"]) assert.ok(p.main.includes(`href="${h}"`), "links to " + h);
  assert.equal((p.main.match(/class="rp-s"/g) || []).length, tun.streets.length);
  const live = { ST6: { t: 1797724800, fs: 20, so: 5, sp: 20, ask: 150000 } };
  assert.ok(!p.main.includes('id="now"'));
  const q = placePage(tun, index, undefined, { live }).main;
  assert.ok(q.includes('id="now"') && q.includes("These live figures are for the whole of ST6, which is wider than Tunstall."));
  assert.ok(placePage(han, index, undefined, { live: { ST1: live.ST6 } }).main.includes("ST1, the postcode district for Hanley."));
  // the reports link back to the neighbourhood pages
  assert.ok(townPage(town, index).main.includes('href="/estate-agents-tunstall"') && districtPage(st6, index).main.includes('href="/estate-agents-burslem"') && valuationPage(town, index).main.includes('href="/estate-agents-hanley"'));
  assert.ok(!districtPage(read("district/B1.json"), index).main.includes("We also have a page for"));
  const far = placePage(read("place/eccleshall.json"), index);
  assert.ok(far.main.includes("nearby Stafford") && !far.main.includes("the rest of Stafford"), "a place outside its town is never said to be in it");
});

test("the probate page gives the thresholds and does not move its checked date with the sales data", () => {
  const p = probatePage(index), later = probatePage({ ...index, built: "2027-06-20" });
  assert.equal(p.main, later.main);
  assert.ok(p.main.includes("\u00a3325,000") && p.main.includes("\u00a3175,000") && p.main.includes("not tax or legal advice"));
  assert.ok(p.main.includes('href="/probate-property-auction"') && p.main.includes('href="/guides/probate-sales-steps-for-executors"'));
});

test("text from the data is escaped", () => {
  assert.equal(esc(`<b a="1">&'`), "&lt;b a=&quot;1&quot;&gt;&amp;&#39;");
  const d = JSON.parse(JSON.stringify(read("district/ST4.json")));
  d.streets[0].s = `<script>alert(1)</script>`; d.recent[0].street = `"><img src=x>`;
  const p = districtPage(d, index);
  assert.ok(!p.main.includes("<script>alert(1)") && !p.main.includes("<img src=x>"));
});

test("merge puts a page inside the site's header and footer", () => {
  const html = merge(SHELL, pages[1]);
  assert.ok(html.includes("HEADER") && html.includes("FOOTER") && html.includes("og-share.jpg"));
  assert.ok(html.includes(`<title>${esc(pages[1].title)}</title>`) && !html.includes("Property glossary") && !html.includes("old description") && !html.includes("DefinedTermSet"));
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  assert.ok(html.includes(`<link rel="canonical" href="https://assuredestates.co.uk${pages[1].path}">`));
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  const nf = merge(SHELL, notFoundPage());
  assert.ok(nf.includes('name="robots" content="noindex"') && !nf.includes('rel="canonical"'));
  assert.throws(() => merge("<html><body>no main</body></html>", pages[0]));
});

test("estate agent fees pages work out the fees on the local middle price", () => {
  const t = read("town/stoke-on-trent.json"), p = feesPage(t, index);
  assert.equal(p.path, "/estate-agent-fees-stoke-on-trent");
  assert.ok(p.title.length <= 60);
  const fee = "\u00a3" + String(Math.round(t.med * 0.012 / 10) * 10).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  assert.ok(p.main.includes(fee), fee);
  assert.match(p.main, /\u00a3360/); assert.doesNotMatch(p.main, /\u00a3300(?![\d,])|[Oo]ur (?:fee is )?1% \+ VAT/); assert.match(p.main, /12 weeks/);
  assert.doesNotMatch(p.main, /no tie-in|no withdrawal fee|buyers pay nothing/i);
});

test("estate agent fees pages open with the town's photo and chart our fee against generic options", OLD_CHARTS, () => {
  const r10 = (x) => Math.round(x / 10) * 10;
  for (const x of index.towns.filter((x) => x.slug !== "solihull")) {
    const t = read(`town/${x.slug}.json`), p = feesPage(t, index);
    const fig = p.main.match(/<figure class="rp-viz rp-fc"[\s\S]*?<\/figure>/)[0];
    // Four bars: ours, then three kinds of agent, never a named firm; every figure includes VAT.
    assert.deepEqual([...fig.matchAll(/<div class="rp-fc-l"><span>([^<]+)</g)].map((m) => m[1]), ["Assured Estates", "Typical high-street agent", "Multi-agency", "Fixed-fee online agent"], x.slug);
    assert.ok(fig.includes("All figures include VAT") && !/\+\s*VAT/.test(fig), x.slug + ": including VAT");
    assert.ok(fig.includes(`<b>${gbp(r10(t.med * 0.012))}</b>`) && fig.includes(`${gbp(r10(t.med * 0.024))} to ${gbp(r10(t.med * 0.036))}`), x.slug + ": the chart matches the table");
    // On a phone the comparison shows as cards, so no name is split to fit a narrow column.
    assert.ok(p.main.includes('<table class="rp-tb rp-cards" id="rp-fee-tb">'), x.slug);
    assert.equal((p.main.match(/class="px-hero /g) || []).length, 1, x.slug + ": one photo top");
  }
  assert.ok(feesPage(read("town/stoke-on-trent.json"), index).main.includes('class="px-hero px-k-rep"><img src="https://images.unsplash.com/photo-1584132214649-86e5d5f185c9?'), "Stoke's own photo, as on its town page");
  assert.ok(feesPage(read("town/burton-upon-trent.json"), index).main.includes('class="px-hero px-k-rep px-nop">'), "no photo where the town has none of its own");
});

test("the hub opens with a price chart and town cards, with the postcodes in one closed section", OLD_CHARTS, () => {
  const p = hubPage(index), towns = index.towns.filter((t) => !t.county);
  const chart = p.main.match(/<figure class="rp-viz rp-tw">[\s\S]*?<\/figure>/)[0];
  assert.equal((chart.match(/<div class="rp-tw-r">/g) || []).length, towns.length, "one bar per town");
  assert.ok(!chart.includes("<a "), "the bars are not links: the cards under them are");
  for (const t of index.towns) assert.ok(p.main.includes(`<a class="rp-tc" href="/house-prices/${t.slug}"><b>${esc(t.name)}</b><em>${gbp(t.med)}</em>`), "a card for " + t.slug);
  assert.equal((p.main.match(/<div class="rp-ps">[\s\S]*?<\/div>/)[0].match(/<img /g) || []).length, 6, "six photo tiles");
  assert.ok(p.main.includes('<details class="rp-fold"><summary><h2 id="all-postcodes">All postcode reports</h2></summary>'), "postcodes in a closed section");
  assert.ok(p.main.indexOf('id="all-postcodes"') > p.main.lastIndexOf('class="rp-tc"'), "after the town cards");
  assert.equal((p.main.match(/<a href="\/house-prices\/[a-z]+\d[a-z\d]*" data-k="/g) || []).length, index.districts.length, "every postcode is still listed");
});

test("sitemap lists every report once", () => {
  const xml = sitemapXml(index, undefined, streets);
  const live = pages.filter((p) => !Object.hasOwn(MERGED, p.path));   // pages merged into another are left out
  assert.equal((xml.match(/<loc>/g) || []).length, live.length); assert.equal(pages.length - live.length, 2);
  for (const p of live) assert.ok(xml.includes(`<loc>https://assuredestates.co.uk${p.path}</loc>`));
  assert.ok(xml.includes(`<lastmod>${index.built}</lastmod>`));
});

// ---------- the Worker ----------
const realFetch = globalThis.fetch;
function env(o = {}) {
  return { SITE_ORIGIN: "https://assuredestates.co.uk", DATA_URL: "https://data.test/reports",
    SITE: { fetch: async (req) => new Response(new URL(req.url).pathname === "/glossary" ? SHELL : "MAIN SITE " + new URL(req.url).pathname, { status: 200 }) }, ...o };
}
const get = (p, e = env(), init) => worker.fetch(new Request("https://assuredestates.co.uk" + p, init), e);

test("worker serves the reports and leaves everything else to the main site", async () => {
  let dataCalls = 0;
  globalThis.fetch = async (u) => {
    dataCalls++;
    const f = String(u).replace("https://data.test/reports/", "").replace(/\?.*$/, "");
    return fs.existsSync(path.join(DATA, f)) ? new Response(fs.readFileSync(path.join(DATA, f), "utf8"), { status: 200 }) : new Response("no", { status: 404 });
  };
  try {
    let r = await get("/market-reports");
    assert.equal(r.status, 200); assert.match(await r.text(), /House price reports/);
    r = await get("/house-prices/stoke-on-trent");
    assert.equal(r.status, 200); assert.equal(r.headers.get("cache-control"), "public, max-age=300");
    const html = await r.text();
    assert.ok(html.includes("HEADER") && html.includes("Stoke-on-Trent house prices: sold price report"));
    r = await get("/house-prices/st4");
    assert.equal(r.status, 200); assert.match(await r.text(), /ST4 house prices: Stoke and Trent Vale/);
    r = await get("/house-prices/ST4");
    assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "/house-prices/st4");
    r = await get("/house-prices/st4/");
    assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "/house-prices/st4");
    r = await get("/house-valuation-wolverhampton?x=1");
    assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "/news/house-valuation-wolverhampton?x=1");
    r = await get("/house-prices");
    assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "/market-reports");
    r = await get("/house-prices/zz99");
    assert.equal(r.status, 404); assert.equal(r.headers.get("x-robots-tag"), "noindex");
    r = await get("/house-prices/sitemap.xml");
    assert.equal(r.status, 200); const thinN = Object.values(read("street/thin.json")).reduce((a, v) => a + v.length, 0);
    assert.ok(thinN > 0); assert.equal(((await r.text()).match(/<loc>/g) || []).length, pages.length - thinN + 1 - 2);   // + /track-my-home
    r = await get("/glossary");
    assert.equal(await r.text(), SHELL, "other addresses go to the main site untouched");
    r = await get("/house-prices-guide");
    assert.equal(await r.text(), "MAIN SITE /house-prices-guide");
    r = await get("/house-valuation-stoke-on-trent");
    assert.equal(r.status, 200);
    const val = await r.text();
    assert.ok(val.includes("HEADER") && val.includes("<h1>House valuation in Stoke-on-Trent</h1>") && val.includes('rel="canonical" href="https://assuredestates.co.uk/house-valuation-stoke-on-trent"'));
    r = await get("/house-valuation-Stoke-on-Trent/");
    assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "/house-valuation-stoke-on-trent");
    r = await get("/house-valuation-nowhere");
    assert.equal(await r.text(), "MAIN SITE /house-valuation-nowhere", "an unknown town is left to the main site");
    r = await get("/market-reports", env(), { method: "POST" });
    assert.equal(r.status, 405);
    r = await get("/estate-agents-tunstall");
    assert.equal(r.status, 200);
    const pl = await r.text();
    assert.ok(pl.includes("HEADER") && pl.includes("<h1>Estate agents in Tunstall, Stoke-on-Trent</h1>") && pl.includes('rel="canonical" href="https://assuredestates.co.uk/estate-agents-tunstall"'));
    r = await get("/estate-agents-Tunstall/?x=1");
    assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "/estate-agents-tunstall?x=1");
    r = await get("/estate-agents-stoke-on-trent");
    assert.equal(await r.text(), "MAIN SITE /estate-agents-stoke-on-trent", "a town page stays with the main site");
    r = await get("/estate-agents-stoke-on-trent", env(), { method: "POST" });
    assert.equal(await r.text(), "MAIN SITE /estate-agents-stoke-on-trent", "whatever the method");
    r = await get("/probate-valuation");
    assert.equal(r.status, 200); assert.match(await r.text(), /<h1>Probate valuation and selling a probate house<\/h1>/);
    r = await get("/probate-valuation/");
    assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "/probate-valuation");
    const before = dataCalls;
    await get("/house-prices/st4");
    assert.equal(dataCalls, before, "figures are kept in memory between requests");
  } finally { globalThis.fetch = realFetch; }
});

test("a street page shows its own sales and never a house number", () => {
  const sd = read("street/ST4.json"), u = streets.ST4[0], o = sd.streets[u];
  const p = streetPage(sd, u, index, undefined, { mapKey: "k" });
  assert.equal(p.path, "/house-prices/st4/" + u);
  assert.ok(p.h1.startsWith(o.s + ", ST4"));
  assert.ok(p.main.includes(gbp(o.med)) && p.main.includes(`Show ${esc(o.s)} on a map`) && p.main.includes("data-rp-svh"));
  assert.equal((p.main.match(/<tr[ >]/g) || []).length >= o.sales.length, true);
  assert.ok(o.n >= 8 && o.sales.length >= o.n);
  // the data holds a month, a price, a type, a tenure and a new-build flag for each sale: nothing that names a house
  for (const d of Object.keys(streets)) for (const x of Object.values(read(`street/${d}.json`).streets)) {
    for (const r of x.sales) assert.ok(r.length === 5 && r[0] > 202000 && r[0] < 210000 && typeof r[1] === "number" && "DSTF".includes(r[2]));
    assert.ok(!/^\d/.test(x.s), x.s);
  }
  // the postcode report links to it
  const dp = districtPage(read("district/ST4.json"), index);
  assert.ok(dp.main.includes(`href="/house-prices/st4/${u}"`));
});

test("worker serves a street page and answers 404 for a street it does not have", async () => {
  globalThis.fetch = async (u) => {
    const f = String(u).replace("https://data.test/reports/", "").replace(/\?.*$/, "");
    return fs.existsSync(path.join(DATA, f)) ? new Response(fs.readFileSync(path.join(DATA, f), "utf8"), { status: 200 }) : new Response("no", { status: 404 });
  };
  try {
    const u = streets.ST4[0];
    const ok = await get("/house-prices/st4/" + u);
    assert.equal(ok.status, 200);
    const html = await ok.text();
    assert.ok(html.includes(`<link rel="canonical" href="https://assuredestates.co.uk/house-prices/st4/${u}">`) && html.includes(">HEADER<"));
    assert.equal((await get("/house-prices/st4/no-such-street")).status, 404);
    assert.equal((await get("/house-prices/zz99/" + u)).status, 404);
    assert.equal((await get("/house-prices/ST4/" + u.toUpperCase())).status, 301);
  } finally { globalThis.fetch = realFetch; }
});

test("a sell fast page makes no claim it cannot keep: no fee figure, no promise, and it says we do not buy homes", () => {
  const t = read("town/stoke-on-trent.json");
  const live = { ST4: { t: 1797700000, fs: 300, so: 80, sp: 21, dom: 70 }, ST6: { t: 1797700000, fs: 200, so: 60, sp: 23, dom: 55 } };
  const p = sellFastPage(t, index, undefined, { live });
  assert.equal(p.path, "/sell-my-house-fast-stoke-on-trent");
  assert.ok(p.main.includes('id="speed"') && p.main.includes("55 days") && p.main.includes("We do not buy homes ourselves"));
  assert.ok(!/\d(\.\d)?% \+ VAT|guarantee/i.test(p.main));
  assert.ok(!sellFastPage(t, index).main.includes('id="speed"'));
});

test("every sell fast page has the 'What's my home worth?' band straight after the intro (page lift, 22 Dec 2026)", () => {
  const fast = pages.filter((p) => p.path.startsWith("/sell-my-house-fast-"));
  assert.equal(fast.length, index.towns.length);
  for (const p of fast) {
    const m = p.main, at = m.indexOf('<section class="rp-worth"'), end = m.indexOf("</section>", at), band = m.slice(at, end);
    assert.equal((m.match(/<section class="rp-worth"/g) || []).length, 1, p.path + ": one band");
    assert.ok(at > m.indexOf('<div class="meta">') && at < m.indexOf('<form class="rp-go"') && at < m.indexOf('<div class="rp-ways">'), p.path + ": after the intro, before the postcode box and the route cards");
    for (const h of ['href="/instant-valuation"', 'href="/sell#form"', 'href="tel:+441218150208"', 'href="https://wa.me/441218150208"']) assert.ok(band.includes(h), p.path + ": band links " + h);
    assert.ok(band.includes("What's my home worth?") && band.includes("Within 72 hours") && band.includes("Call 0121 815 0208") && band.includes('class="gf-wa') && band.includes(gbp(read(`town/${p.path.slice(20)}.json`).med)), p.path);
  }
});

test("/sell-at-auction opens with a photo, draws the sale as a timeline and shows the seller fees as cards (page lift, 22 Dec 2026)", () => {
  const m = sellAuctionPage(index).main;
  // a street photo first, with no caption or credit under it
  const ph = /<div class="rp-auc-ph"><img src="https:\/\/images\.unsplash\.com\/photo-[0-9a-f-]+\?auto=format&amp;fit=crop&amp;w=\d+&amp;q=70"[^>]* alt="[^"]+"[^>]*><\/div>/.exec(m);
  assert.ok(ph && ph.index < m.indexOf("<h1>"), "photo band above the heading");
  assert.ok(!/<figcaption|[Pp]hoto(graph)? by|Unsplash<|[Ii]llustrative|\bAI\b/.test(m.replace(/<script>[\s\S]*?<\/script>/g, "")));
  // buttons under the intro, before the first section
  const top = m.slice(m.indexOf("<h1>"), m.indexOf('<h2 id="how">'));
  assert.ok(top.includes('href="/auctions/appraisal"') && top.includes('href="tel:+441218150208"') && top.includes('href="https://wa.me/441218150208"'));
  // the timeline: three steps, then the two kinds of auction
  const tl = m.slice(m.indexOf('<div class="rp-tl">'), m.indexOf('<div class="rp-tl">') + 3000);
  for (const s of ["Appraisal", "Catalogue and legal pack", "Online bidding", "Traditional auction", "Conditional auction", "About 28 days later", "Within 28 days", "Your solicitor prepares the legal pack"]) assert.ok(tl.includes(s), "timeline: " + s);
  assert.ok(!/We get the legal pack ready|legal pack included|auction room|late June|\bphone bidding|\bproxy/i.test(m));
  // fee cards with the published figures, and a worked example that fits a phone (three columns)
  const fee = m.slice(m.indexOf('<div class="rp-fee">'), m.indexOf("</div><p class=\"rp-fee-n\">"));
  for (const s of ["\u00a3350", "1.5%", "minimum \u00a32,100", "0%", R.AUC_AGENCY]) assert.ok(fee.includes(s), "fee cards: " + s);
  // the cards and the timeline steps stack when the column is narrow (a phone, or a laptop with the side column)
  assert.ok(m.includes('<div class="rp-fee-w"><div class="rp-fee">') && /@container \(max-width:640px\)\{\.rp-fee\{grid-template-columns:1fr/.test(m) && /@container \(max-width:540px\)\{\.rp-tl-s\{grid-template-columns:1fr/.test(m));
  assert.ok(m.includes("All our fees include VAT.") && !/\+ VAT/.test(m));
  const tb = /<table class="rp-tb">[\s\S]*?<\/table>/.exec(m.slice(m.indexOf('<h2 id="cost">')))[0];
  assert.equal((tb.match(/<th[\s>]/g) || []).length, 3);
  for (const [v, tr, co] of [["\u00a3100,000", "\u00a32,450", "\u00a3350"], ["\u00a3150,000", "\u00a32,600", "\u00a3350"], ["\u00a3250,000", "\u00a34,100", "\u00a3350"]]) assert.ok(tb.includes(`<td data-l="Sale price">${v}</td><td data-l="Traditional" class="rp-n rp-p">${tr}</td><td data-l="Conditional" class="rp-n rp-p">${co}</td>`), v);
});

// ---------- photo top and sold homes (Pictures v1) ----------
test("report, valuation and neighbourhood pages open with the photo top and take the site's sold homes", async () => {
  const { merge, pxFill, pxFeedOf, pxKey } = await import("../src/render.js");
  assert.equal(pxKey("stoke-on-trent"), "stoke"); assert.equal(pxKey(undefined, "B62"), "wm"); assert.equal(pxKey(undefined, "CV31"), "mix"); assert.equal(pxKey(undefined, "ST4"), "stoke");
  const feed = { stoke: { sold: '<section class="px-sold">CARDS</section>', rep: '<img src="/sold-media/x/01.jpg" alt="A">', val: '<img src="/sold-media/y/01.jpg" alt="B">' } };
  const shell = `<html><head><title>x</title></head><body><main>old</main><template id="px-feed">${JSON.stringify(feed).replace(/</g, "\\u003c")}</template></body></html>`;
  assert.deepEqual(pxFeedOf(shell), feed); assert.equal(pxFeedOf("<main></main>"), null);
  const main = '<section class="px-hero px-k-rep"><!--px-photo:stoke:rep--><div>t</div></section><div class="wrap rp"></div><!--px-sold:stoke-->';
  const html = merge(shell, { path: "/house-prices/st4", title: "t", desc: "d", main });
  assert.ok(html.includes('class="px-hero px-k-rep"><img src="/sold-media/x/01.jpg" alt="A">') && html.includes("CARDS") && !html.includes("px-feed") && !html.includes("<!--px-"));
  const bare = pxFill(main, null);
  assert.ok(bare.includes('class="px-hero px-k-rep px-nop"><div>') && !bare.includes("<!--px-"), "with no feed the top has no photo and there is no strip");
  assert.ok(pxFill(main.replace(/stoke/g, "mix"), null).includes("images.unsplash.com"), "Warwickshire pages use the Leamington photo");
});

test("wording the owner ruled out is on no page: 'honest', 'real person', 'launching soon'", () => {
  for (const p of pages) assert.ok(!/\bhonest(ly|y)?\b|real person|launching soon|\bwe reply\b/i.test(p.main + " " + p.title + " " + p.desc), p.path);
});

test("valuations are promised within 72 hours, never within one working day (owner, 21 Dec 2026)", () => {
  for (const p of pages) assert.ok(!/(one|1) working day/i.test(p.main + " " + p.title + " " + p.desc), p.path);
  assert.ok(pages.some((p) => p.main.includes("within 72 hours")), "the new wording is on the pages");
});

test("pages open with a postcode box, fold long sections, and end with three cards", async () => {
  const { foldBody, cmpHtml } = await import("../src/render.js");
  const d = districtPage(read("district/ST4.json"), index), t = townPage(read("town/stoke-on-trent.json"), index);
  for (const p of [d, t, hubPage(index), probatePage(index), valuationPage(read("town/stoke-on-trent.json"), index)]) {
    assert.equal((p.main.match(/<form class="rp-go"/g) || []).length, 1, p.path + ": one postcode box");
    assert.ok(p.main.includes(' ST4 ') && !/<form class="rp-go"[^>]*name=/.test(p.main), p.path + ": the box knows the postcodes and sends nothing in the address");
    assert.equal((p.main.match(/<nav class="wrap rp-next"/g) || []).length, 1, p.path + ": one row of cards");
    assert.equal((p.main.match(/class="rp-next-g">[\s\S]*?<\/nav>/)[0].match(/<a href="\//g) || []).length, 3, p.path + ": three cards");
    assert.equal((p.main.match(/<details class="rp-fold">/g) || []).length, (p.main.match(/<\/details>/g) || []).length - (p.main.match(/<details class="rp-faq"/g) || []).length, p.path + ": every fold closes");
  }
  // the selling-at-auction guide has no postcode box (it is not about sold prices) but keeps the three cards
  const sa = sellAuctionPage(index);
  assert.ok(!sa.main.includes('<form class="rp-go"') && (sa.main.match(/class="rp-next-g">[\s\S]*?<\/nav>/)[0].match(/<a href="\//g) || []).length === 3);
  // The first two sections and the ones people come for stay open; the rest fold, with the heading kept as it was.
  const f = foldBody('<h2 id="a">A</h2><p>1</p><h2 id="b">B</h2><p>2</p><h2 id="now">N</h2><p>3</p><h2 id="faq">Q</h2><p>4</p><h2 id="selling">S</h2><p>5</p>');
  assert.equal(f, '<h2 id="a">A</h2><p>1</p><h2 id="b">B</h2><p>2</p><details class="rp-fold"><summary><h2 id="now">N</h2></summary><p>3</p></details><h2 id="faq">Q</h2><p>4</p><details class="rp-fold"><summary><h2 id="selling">S</h2></summary><p>5</p></details>');
  assert.ok(!/<details class="rp-fold"><summary><h2 id="(types|trend|compare|streets|faq|nearby|postcodes)"/.test(d.main + t.main));
  // Compare two areas: on town and postcode reports only, first pair drawn in the page, each option carries its figures.
  for (const p of [d, t]) {
    assert.equal((p.main.match(/<h2 id="compare">/g) || []).length, 1, p.path);
    assert.ok(/<option value="\/house-prices\/[a-z0-9-]+" data-l="[^"]+" data-m="\d+" data-c="[-0-9.]*" data-n="\d+" selected>/.test(p.main), p.path + ": a first pick");
    assert.ok(p.main.includes('class="rp-cmp-say"') && p.main.includes("var cmpHtml=function cmpHtml("), p.path);
  }
  assert.ok(d.main.includes('selected>Stoke-on-Trent</option>'));
  const out = cmpHtml({ l: "A<", m: 200000, c: 2, n: 1234 }, { l: "B", m: 160000, c: "", n: 50, u: "/house-prices/b" });
  assert.ok(out.includes("\u00a340,000 (25%) higher than in <b>B</b>") && out.includes("A&lt;") && out.includes("Up 2.0%") && out.includes("1,234") && out.includes('href="/house-prices/b"'));
  assert.ok(cmpHtml({ l: "A", m: 100000, c: -1, n: 5 }, { l: "B", m: 101000, c: 0, n: 5 }).includes("about the same middle price"));
});

test("Worcestershire and Shropshire reports use their own photos and never link to a missing agency page", () => {
  assert.equal(pxKey("worcester"), "wo");
  assert.equal(pxKey("", "WR11"), "wo");
  assert.equal(pxKey("", "TF9"), "sh");
  assert.equal(pxKey("", "DY14"), "sh");
  assert.equal(pxKey("", "DY1"), "wm");
  // Since 25 Dec 2026 Worcester has its own agency page (served here), so the report links to it.
  assert.equal(agentsUrl("worcester"), "/estate-agents-worcester");
  assert.equal(agentsUrl("stoke-on-trent"), "/estate-agents-stoke-on-trent");
  const t = read("town/worcester.json");
  const p = townPage(t, index);
  assert.ok(p.main.includes('href="/estate-agents-worcester"') && p.main.includes('href="/property-auction-worcester"'));
  assert.ok(index.places.some((x) => x.slug === "worcester" && x.ap), "the page it links to exists");
});

test("the walk-away calculator is never folded or cut in two", async () => {
  const { foldBody } = await import("../src/render.js");
  const calc = '<style id="rp-net-css"></style><section class="rp-net" id="rp-net"><h2 id="rp-net-h">Walk away</h2><input id="rp-net-p"></section><p>after</p>';
  const out = foldBody('<h2 id="a">A</h2>1<h2 id="b">B</h2>2<h2 id="c">C</h2>3' + calc + '<h2 id="d">D</h2>4');
  assert.ok(out.includes(calc));
  assert.equal((out.match(/<details/g) || []).length, 2);
  assert.ok(out.indexOf("</details>") < out.indexOf('<section class="rp-net"'));
});
