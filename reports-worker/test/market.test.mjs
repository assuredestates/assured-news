// The "market right now" figures: the summary maths, the storage rules and the page sections.
// Every figure in this file is made up for the test. No PropertyData reply is kept in this repository.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { summarise, listings, usable, show, refresh, forPage, KEEP_DAYS, FRESH_DAYS, COST, _test } from "../src/market.js";
import { districtPage as R_districtPage, townPage as R_townPage, merge, formCard } from "../src/render.js";
// Table cells carry their column name (data-l) for the phone card layout; these checks look at the content.
const noL = (o) => { if (o && typeof o.main === "string") o.main = o.main.replace(/ data-l="[^"]*"/g, ""); return o; };
const districtPage = (...a) => noL(R_districtPage(...a));
const townPage = (...a) => noL(R_townPage(...a));


const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => JSON.parse(fs.readFileSync(path.join(here, "..", "..", "site-data", "reports", f), "utf8"));
const index = read("index.json");
const NOW = Math.floor(Date.UTC(2026, 11, 20, 12) / 1000), DAY = 86400;

// ---- made-up replies in the shape the API sends ----
const listing = (price, beds, dom, sstc) => `{"address":"1 Test Street, AB1 2CD","price":${price},"lat":"53.00000000","lng":"-2.00000000","bedrooms":${beds},"type":"terraced_house","days_on_market":${dom},"sstc":${sstc},"portal":"example.test","url":"https://example.test/1"}`;
function pricesReply() {
  const rows = [];
  for (let i = 0; i < 6; i++) rows.push(listing(90000 + i * 1000, 1, 20 + i, 0));          // 1 bed: middle 92,500
  for (let i = 0; i < 9; i++) rows.push(listing(120000 + i * 5000, 2, 40 + i * 10, i % 3 === 0 ? 1 : 0));   // 2 beds: middle 140,000
  for (let i = 0; i < 11; i++) rows.push(listing(160000 + i * 10000, 3, 30 + i * 5, 0));   // 3 beds: middle 210,000
  for (let i = 0; i < 5; i++) rows.push(listing(300000 + i * 50000, 4 + (i % 2), 100 + i, 0)); // 4 or more: middle 400,000
  rows.push(listing(9000, "null", 12, 0));                                                  // a garage: left out
  rows.push(listing(250000, "null", 15, 0));
  return `{"status":"success","postcode":"ZZ1","postcode_type":"district","data":{"points_analysed":${rows.length},"average":180000,"raw_data":[${rows.join(",")}]}}`;
}
const demandReply = { status: "success", total_for_sale: 28, total_sstc: 4, sstc_percentage: "13%", average_sales_per_month: 7, turnover_per_month: "25%", months_of_inventory: "4.0", days_on_market: 90, demand_rating: "Balanced market" };
const sqfReply = `{"status":"success","postcode":"ZZ1","postcode_type":"district","max_age":18,"data":{"points_analysed":120,"date_earliest":"2025-06-01","date_latest":"2026-10-01","average":210,"70pc_range":[150,280],"80pc_range":[140,300],"raw_data":[{"date":"2026-01-01","price":1}]}}`;
const yieldsReply = { status: "success", data: { long_let: { points_analysed: 60, gross_yield: "5.4%" } } };
// Made-up lettings: 8 two-bedroom homes at 150 a week, 6 three-bedroom homes at 200 a week and one room at 30 a week.
const rentsReply = JSON.stringify({ status: "success", postcode: "ZZ1", data: { long_let: { points_analysed: 15, unit: "gbp_per_week", average: 170,
  raw_data: [...Array.from({ length: 8 }, (_, i) => ({ address: `${i + 1} Test Street`, price: 150, bedrooms: 2, type: "terraced_house" })), ...Array.from({ length: 6 }, (_, i) => ({ address: `${i + 20} Test Street`, price: 200, bedrooms: 3, type: "semi-detached_house" })), { address: "Room, Test Street", price: 30, bedrooms: 1, type: "flat" }] } } });

test("listings are read from the reply text, and a changed layout falls back to parsing", () => {
  const ls = listings(pricesReply());
  assert.equal(ls.length, 33);
  assert.deepEqual(ls[0], { p: 90000, b: 1, dom: 20, sstc: false });
  const odd = JSON.stringify({ data: { points_analysed: 2, raw_data: [{ sstc: 1, price: 100000, bedrooms: 2, days_on_market: 5 }, { price: 120000, sstc: 0, days_on_market: null, bedrooms: null }] } });
  assert.deepEqual(listings(odd), [{ p: 100000, b: 2, dom: 5, sstc: true }, { p: 120000, b: null, dom: null, sstc: false }]);
});

test("the summary holds middle asking prices, time on the market, demand, price per square foot and yield", () => {
  const s = summarise({ pricesText: pricesReply(), demand: demandReply, sqfHead: sqfReply.slice(0, 400), yields: yieldsReply }, NOW);
  assert.equal(s.an, 32, "the 9,000 garage is left out");
  assert.deepEqual(s.beds, [[1, 92500, 6], [2, 140000, 9], [3, 210000, 11], [4, 400000, 5]]);
  assert.equal(s.fs, 28); assert.equal(s.so, 4); assert.equal(s.sp, 13); assert.equal(s.spm, 7); assert.equal(s.moi, 4); assert.equal(s.dr, "E");
  assert.equal(s.sqf, 210); assert.equal(s.sql, 150); assert.equal(s.sqh, 280); assert.equal(s.sqn, 120); assert.equal(s.sqm, 18);
  assert.equal(s.y, 5.4); assert.equal(s.yn, 60);
  assert.ok(Number.isInteger(s.dom) && s.dom > 20 && s.dom < 110);
  assert.ok(JSON.stringify(s).length < 1024, "fits KV key metadata");
  assert.ok(usable(s));
  assert.ok(!usable(summarise({ pricesText: "", demand: { status: "error" }, sqfHead: "", yields: null }, NOW)));
  assert.equal(summarise({ demand: { ...demandReply, demand_rating: "Seller's market" } }, NOW).dr, "S");
  assert.equal(summarise({ demand: { ...demandReply, demand_rating: "Buyer\u2019s market" } }, NOW).dr, "B");
});

test("figures are never shown past 58 days and are refreshed after 30", () => {
  const s = { t: NOW - 40 * DAY, fs: 10, rv: 1 };
  assert.ok(show(s, NOW)); assert.ok(_test.due(s, NOW));
  assert.equal(show({ t: NOW - (KEEP_DAYS + 1) * DAY, fs: 10 }, NOW), null);
  assert.ok(!_test.due({ t: NOW - (FRESH_DAYS - 1) * DAY, fs: 10, rv: 1 }, NOW));
  assert.ok(!_test.due({ t: NOW - 3 * DAY, err: 1 }, NOW) && _test.due({ t: NOW - 8 * DAY, err: 1 }, NOW), "a district with too little data is retried after a week");
});

// ---- a stand-in for KV and for the API ----
function fakeKV() {
  const m = new Map();
  return { m,
    async get(k, type) { const e = m.get(k); if (!e) return null; return type === "json" ? JSON.parse(e.v) : e.v; },
    async put(k, v, o = {}) { m.set(k, { v: String(v), metadata: o.metadata || null, ttl: o.expirationTtl || 0 }); },
    async list({ prefix }) { return { keys: [...m.entries()].filter(([k]) => k.startsWith(prefix)).map(([name, e]) => ({ name, metadata: e.metadata })) }; } };
}
function withApi(fn, statusFor = () => 200) {
  const real = globalThis.fetch, calls = [];
  globalThis.fetch = async (u, init) => {
    const url = new URL(u), ep = url.pathname.slice(1);
    calls.push({ ep, pc: url.searchParams.get("postcode"), key: init.headers["X-API-Key"] });
    const st = statusFor(ep);
    if (st !== 200) return new Response(JSON.stringify({ status: "error", code: st === 404 ? "X08" : "X14" }), { status: st });
    const body = ep === "prices" ? pricesReply() : ep === "demand" ? JSON.stringify(demandReply) : ep === "sold-prices-per-sqf" ? sqfReply : ep === "rents" ? rentsReply : JSON.stringify(yieldsReply);
    return new Response(body, { status: 200 });
  };
  return fn(calls).finally(() => { globalThis.fetch = real; });
}
const reset = () => { _test.mem.snap = null; _test.mem.at = 0; _test.mem.busy.clear(); };

test("a refresh makes five lookups, stores only the summary for 58 days and counts the credits", () => withApi(async (calls) => {
  reset();
  const PD = fakeKV(), env = { PD, PROPERTYDATA_KEY: "test-key" };
  const s = await refresh(env, "ZZ1", NOW);
  assert.equal(calls.length, COST);
  assert.deepEqual(calls.map((c) => c.ep).sort(), ["demand", "prices", "rents", "sold-prices-per-sqf", "yields"]);
  assert.ok(calls.every((c) => c.pc === "ZZ1" && c.key === "test-key"));
  assert.equal(s.fs, 28);
  const kept = PD.m.get("a:ZZ1");
  assert.equal(kept.v, "1", "no reply text is kept, only the summary in the key's metadata");
  assert.equal(kept.ttl, KEEP_DAYS * DAY);
  assert.equal(PD.m.get("use:2026-12").v, "5"); assert.equal(PD.m.get("use:2026-12-20").v, "5");
  assert.deepEqual([s.rv, s.rt, s.rn, s.rb], [1, 650, 14, [[2, 650, 8], [3, 865, 6]]], "rents: a month's figure by bedrooms, the room left out");
  assert.equal(PD.m.get("gate").ttl, 60);
  const all = JSON.parse(PD.m.get("all").v);
  assert.deepEqual(Object.keys(all.d), ["ZZ1"]);
  for (const [, e] of PD.m) assert.ok(!e.v.includes("Test Street") && !JSON.stringify(e.metadata || {}).includes("Test Street"), "no address is stored");

  // straight afterwards the gate is closed, so a second district waits its turn and costs nothing
  assert.equal(await refresh(env, "ZZ2", NOW + 5), null);
  assert.equal(calls.length, COST);
  reset();
  const page = await forPage(env, ["ZZ1", "ZZ2"], NOW + 10);
  assert.deepEqual(Object.keys(page.live), ["ZZ1"]); assert.deepEqual(page.todo, ["ZZ2"]); assert.deepEqual(page.missing, ["ZZ2"]);
}));

test("the ceilings stop a refresh before any lookup is made", () => withApi(async (calls) => {
  reset();
  const PD = fakeKV();
  await PD.put("use:2026-12", "1247");
  assert.equal(await refresh({ PD, PROPERTYDATA_KEY: "k" }, "ZZ1", NOW), null);
  await PD.put("use:2026-12", "0"); await PD.put("use:2026-12-20", "236");
  assert.equal(await refresh({ PD, PROPERTYDATA_KEY: "k" }, "ZZ1", NOW), null);
  assert.equal(await refresh({ PD }, "ZZ1", NOW), null, "no key, no lookups");
  assert.equal(await refresh({ PD, PROPERTYDATA_KEY: "k" }, "not a postcode", NOW), null);
  assert.equal(calls.length, 0);
  assert.ok(await refresh({ PD, PROPERTYDATA_KEY: "k", PD_DAILY_CREDITS: "400" }, "ZZ1", NOW), "a raised ceiling lets it through");
}));

test("a rate limit keeps nothing and costs nothing; too little data is remembered for a week", async () => {
  await withApi(async () => {
    reset();
    const PD = fakeKV();
    assert.equal(await refresh({ PD, PROPERTYDATA_KEY: "k" }, "ZZ1", NOW), null);
    assert.ok(!PD.m.has("a:ZZ1") && !PD.m.has("use:2026-12"));
  }, () => 429);
  await withApi(async () => {
    reset();
    const PD = fakeKV(), env = { PD, PROPERTYDATA_KEY: "k" };
    const s = await refresh(env, "ZZ1", NOW);
    assert.equal(s.err, 1);
    assert.equal(PD.m.get("use:2026-12").v, "5", "a not-enough-data answer is charged");
    reset();
    const page = await forPage(env, ["ZZ1"], NOW + DAY);
    assert.deepEqual(page.live, {}); assert.deepEqual(page.todo, []);
  }, () => 404);
});

// ---- the pages ----
const LIVE = summarise({ pricesText: pricesReply(), demand: demandReply, sqfHead: sqfReply.slice(0, 400), yields: yieldsReply }, NOW);

test("a postcode report shows the market section only when there are figures", () => {
  const d = read("district/ST4.json");
  const plain = districtPage(d, index);
  assert.ok(!plain.main.includes('id="now"') && !plain.main.includes("PropertyData"));
  const p = districtPage(d, index, undefined, { live: { ST4: LIVE } });
  for (const want of ['<h2 id="now">The ST4 market right now</h2>', "As at 20 December 2026", "<b>28</b><span>homes for sale now, plus 4 under offer</span>", "<b>13%</b>",
    "middle asking price, from a separate sample of 32 listings", "<b>\u00a3210</b>", "most between \u00a3150 and \u00a3280", "<b>5.4%</b>", "Around 7 homes a month sell in ST4",
    "about 4 months to sell, which points to a balanced market", "<td>4 or more bedrooms</td><td class=\"rp-n\">\u00a3400,000</td><td class=\"rp-n\">5</td>",
    'href="#now">The market right now</a>', "How many homes are for sale in ST4?", "What is the price per square foot in ST4?", "gathered from the main property portals and change every day"]) {
    assert.ok(!p.main.includes("PropertyData"), "never names the data supplier");
    assert.ok(p.main.includes(want), want);
  }
  const faq = p.ld["@graph"].find((g) => g["@type"] === "FAQPage").mainEntity.map((q) => q.name);
  assert.ok(faq.includes("How many homes are for sale in ST4?"), "the added questions are in the page data too");
  assert.ok(!/1% ?\+ ?VAT|no sale,? no fee/i.test(p.main), "no fee is quoted");
  assert.ok(!p.main.includes('class="rp-map"'), "no map without a key");
  const m = districtPage(d, index, undefined, { mapKey: "MAPKEY" }).main;
  assert.ok(m.includes('data-src="https://www.google.com/maps/embed/v1/place?key=MAPKEY&amp;q=ST4%2C%20Stoke-on-Trent%2C%20UK"') && m.includes("Show ST4 on a map") && m.includes("&amp;maptype=satellite"));
  assert.ok(/<button type="button" class="rp-sv" data-rp-sv="ST4 \d[A-Z]{2}"/.test(m) && !plain.main.includes('class="rp-sv"'), "Street View buttons only with a key");
});

test("a town report lists its postcodes that have figures", () => {
  const t = read("town/stoke-on-trent.json");
  const core = t.dists.filter((d) => d.core).map((d) => d.d);
  assert.ok(!townPage(t, index).main.includes('id="now"'));
  const live = Object.fromEntries(core.map((D, i) => [D, { ...LIVE, fs: 10 + i, so: 2 }]));
  const p = townPage(t, index, undefined, { live });
  assert.ok(p.main.includes('<h2 id="now">The Stoke-on-Trent market right now</h2>'));
  assert.ok(p.main.includes(`Across these ${core.length} postcodes there are ${core.reduce((a, _, i) => a + 10 + i, 0)} homes for sale now and ${core.length * 2} under offer.`));
  assert.ok(p.main.includes('<a href="/house-prices/st4#now">ST4</a>'));
  const part = townPage(t, index, undefined, { live: { [core[0]]: LIVE, [core[1]]: LIVE } }).main;
  assert.ok(part.includes(`in 2 of the ${core.length} postcodes`));
  assert.ok(!townPage(t, index, undefined, { live: { [core[0]]: LIVE } }).main.includes('id="now"'), "one postcode of several is not enough to show");
});

test("the site's own enquiry form is lifted into the side column", () => {
  const card = `<div class="box gf-card" id="gf"><h3>Free valuation</h3><p>Intro.</p><form id="gf-form" class="gf-form" data-v="seller" novalidate><label>Your name<input type="text" name="name"></label><div class="gf-two"><label>Phone<input type="tel" name="phone"></label></div><div class="gf-ts"></div><button type="submit">Request my free valuation</button></form><small>Or call us.</small></div>`;
  const shell = (side) => `<!doctype html><html lang="en-GB"><head><title>Glossary</title><style id="gf-css">.gf-card{}</style></head><body><header>H</header><main><div class="layout"><article>x</article><aside class="side gf-side"><div class="box"><h3>Talk to us</h3></div>\n${side}\n<div class="box toc">t</div></aside></div></main><footer>F</footer><script>/*form script*/</script></body></html>`;
  assert.equal(formCard(shell(card)), card);
  const page = districtPage(read("district/ST4.json"), index);
  const html = merge(shell(card), page);
  assert.equal(html.split('id="gf-form"').length - 1, 1, "exactly one form");
  assert.ok(html.includes('<aside class="side gf-side">\n' + card) && !html.includes("data-rp-form"));
  assert.ok(html.includes("Talk to us") === false, "nothing else is taken from the borrowed page");
  const none = merge(shell(""), page);
  assert.ok(none.includes('data-rp-form') && none.includes('href="/sell#form">Request my free valuation</a>') && !none.includes('id="gf-form"'), "without a form to borrow the button box stays");
  assert.equal(formCard(`<div class="box gf-card" id="gf"><form id="gf-form"><script>x</script></form></div>`), "", "a card with a script in it is not lifted");
});
