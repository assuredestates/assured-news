// Schools, crime, flood risk, maps and Street View. Every figure and name here is made up: nothing from
// PropertyData is kept in this repository.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { summariseLocal, localMeta, refreshLocal, refreshFlood, localFor, whereIs, tidyPc, L_KEEP, _test } from "../src/local.js";
import { townPage as R_townPage, districtPage as R_districtPage, placePage as R_placePage, valuationPage as R_valuationPage } from "../src/render.js";
// Table cells carry their column name (data-l) for the phone card layout; these checks look at the content.
const noL = (o) => { if (o && typeof o.main === "string") o.main = o.main.replace(/ data-l="[^"]*"/g, ""); return o; };
const townPage = (...a) => noL(R_townPage(...a));
const districtPage = (...a) => noL(R_districtPage(...a));
const placePage = (...a) => noL(R_placePage(...a));
const valuationPage = (...a) => noL(R_valuationPage(...a));

import worker from "../src/index.js";

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "site-data", "reports");
const read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));
const index = read("index.json");
const NOW = Date.UTC(2026, 11, 20, 12) / 1000, DAY = 86400;

const crimeReply = { status: "success", postcode: "ZZ1", population: 20000, crimes_last_12m: 1800, crimes_per_thousand: 90, crime_rating: "Low crime",
  types: { "Violence and sexual offences": 700, "Anti-social behaviour": 400, Burglary: 200, "Vehicle crime": 150, Drugs: 50, Robbery: 0 } };
const school = (name, phase, pc, n, six, urn) => ({ name, postcode: pc, lat: "52.1", lng: "-2.1", type: "Community School", phase, sixth_form: six ? "Has a sixth form" : "Does not have a sixth form", num_pupils: n, url: `http://reports.ofsted.gov.uk/inspection-reports/find-inspection-report/provider/ELS/${urn}` });
const schoolsReply = { status: "success", data: { state: { nearest: [school("Test Primary School", "Primary", "ST6 5AA", 210, 0, 100001), school("Example High School", "Secondary", "ST6 1AA", 900, 1, 100002),
  school("Sample Infant School", "Primary", "ST6 6BB", 150, 0, 100003), school("Made-up Special School", "Special", "ST6 2CC", 80, 0, 100004), { name: "No phase", phase: "Not applicable" }] }, independent: { nearest: [] } } };

function fakeKV() {
  const m = new Map();
  return { m,
    async get(k, type) { const e = m.get(k); if (!e) return null; return type === "json" ? JSON.parse(e.v) : e.v; },
    async put(k, v, o = {}) { m.set(k, { v: String(v), metadata: o.metadata || null, ttl: o.expirationTtl || 0 }); },
    async list({ prefix }) { return { keys: [...m.entries()].filter(([k]) => k.startsWith(prefix)).map(([name, e]) => ({ name, metadata: e.metadata })) }; } };
}
function withApi(fn, reply) {
  const real = globalThis.fetch, calls = [];
  globalThis.fetch = async (u) => {
    const url = new URL(u), ep = url.pathname.slice(1);
    calls.push({ ep, pc: url.searchParams.get("postcode") });
    const r = reply ? reply(ep, url) : null;
    if (r) return r;
    if (ep === "crime") return Response.json(crimeReply);
    if (ep === "schools") return Response.json(schoolsReply);
    if (ep === "flood-risk") return Response.json({ status: "success", flood_risk: url.searchParams.get("postcode").endsWith("A") ? "Medium" : "Very Low" });
    if (url.hostname === "api.postcodes.io") return Response.json({ status: 200, result: { latitude: 53.0601234, longitude: -2.2101234 } });
    return new Response("{}", { status: 500 });
  };
  return fn(calls).finally(() => { globalThis.fetch = real; });
}
const reset = () => { _test.mem.clear(); _test.busy.clear(); };
const LOC = summariseLocal({ crime: crimeReply, schools: schoolsReply }, NOW);

test("only a short summary of schools and crime is kept", () => {
  assert.deepEqual(LOC.cr, { r: 90, n: 1800, pop: 20000, g: "low", top: [["Violence and sexual offences", 700], ["Anti-social behaviour", 400], ["Burglary", 200], ["Vehicle crime", 150], ["Drugs", 50]] });
  assert.deepEqual(LOC.sc[1], ["Example High School", "S", "ST6 1AA", 900, 1, "100002"]);
  assert.equal(LOC.sc.length, 4, "a school with no phase is left out");
  assert.deepEqual(localMeta(LOC), { t: NOW, r: 90, g: "low", np: 2, ns: 1 });
  assert.ok(!JSON.stringify(LOC).includes("52.1"), "no positions are kept");
  assert.equal(summariseLocal({ crime: { status: "error" }, schools: null }, NOW).cr, undefined);
});

test("a refresh makes two lookups, keeps the summary for 58 days and shares the gate and the counters", () => withApi(async (calls) => {
  reset();
  const PD = fakeKV(), env = { PD, PROPERTYDATA_KEY: "k" };
  const o = await refreshLocal(env, "ST6", NOW);
  assert.deepEqual(calls.map((c) => c.ep).sort(), ["crime", "schools"]);
  assert.equal(o.cr.r, 90);
  assert.equal(PD.m.get("l:ST6").ttl, L_KEEP * DAY); assert.equal(PD.m.get("use:2026-12").v, "2"); assert.equal(PD.m.get("gate").ttl, 60);
  assert.deepEqual(JSON.parse(PD.m.get("lall").v).d.ST6, { t: NOW, r: 90, g: "low", np: 2, ns: 1 });
  assert.equal(await refreshLocal(env, "ST4", NOW + 5), null, "the gate is closed for a minute");
  assert.equal(calls.length, 2);
  reset();
  const page = await localFor(env, { districts: ["ST6"] }, NOW + 10);
  assert.equal(page.loc.ST6.cr.r, 90); assert.equal(page.job, null);
  const town = await localFor(env, { districts: ["ST6", "ST4"], table: true }, NOW + 10);
  assert.deepEqual(Object.keys(town.all), ["ST6"]); assert.equal(typeof town.job, "function");
  PD.m.set("use:2026-12", { v: "1249" }); PD.m.delete("gate");
  assert.equal(await refreshLocal(env, "ST4", NOW + 100), null, "the monthly ceiling stops it");
  assert.equal(calls.length, 2);
  assert.equal((await localFor({ PD }, { districts: ["ST4"] }, NOW)).job, null, "no key, no job");
}));

test("flood risk is looked up at no more than eight street postcodes", () => withApi(async (calls) => {
  reset();
  const PD = fakeKV(), env = { PD, PROPERTYDATA_KEY: "k" };
  const streets = Array.from({ length: 12 }, (_, i) => ({ s: `Test Road ${i}`, pc: `ST6 ${i % 10}A${i % 2 ? "A" : "B"}` })).concat([{ s: "No postcode" }]);
  const f = await refreshFlood(env, "tunstall", streets, NOW);
  assert.equal(calls.length, 8); assert.ok(calls.every((c) => c.ep === "flood-risk" && /^ST6 \d[A-Z]{2}$/.test(c.pc)));
  assert.equal(f.s.length, 8); assert.deepEqual(f.s[1], ["Test Road 1", "ST6 1AA", "Medium"]);
  assert.equal(PD.m.get("use:2026-12").v, "8");
  reset();
  const page = await localFor(env, { districts: [], place: { slug: "tunstall", streets } }, NOW + 10);
  assert.equal(page.flood.s.length, 8); assert.equal(page.job, null);
}));

test("a postcode report shows schools, crime and how to check flood risk only when there are figures", () => {
  const d = read("district/ST6.json");
  assert.ok(!districtPage(d, index).main.includes('id="local"'));
  const p = districtPage(d, index, undefined, { loc: { ST6: LOC } });
  for (const want of ['<h2 id="local">Schools, crime and flood risk in ST6</h2>', "As at 20 December 2026", "4 state schools have an ST6 address: 2 primary, 1 secondary and 1 special",
    '<a href="https://reports.ofsted.gov.uk/inspection-reports/find-inspection-report/provider/ELS/100002" rel="noopener">Example High School</a></td><td>Secondary, with a sixth form</td><td class="rp-n">900</td>',
    "<b>90</b><span>crimes reported for every 1,000 residents", "<b>Low</b>", "violence and sexual offences (700), anti-social behaviour (400), burglary (200) and vehicle crime (150)",
    'href="https://www.gov.uk/check-long-term-flood-risk"', 'href="#local">Schools, crime and flood risk</a>', "What is the crime rate in ST6?", "Which schools are in ST6?", "The secondary school is Example High School."]) assert.ok(p.main.includes(want), want);
  assert.ok(!/undefined|NaN|\bnull\b/.test(p.main));
  const faq = p.ld["@graph"].find((g) => g["@type"] === "FAQPage").mainEntity.map((q) => q.name);
  assert.ok(faq.includes("What is the crime rate in ST6?"));
});

test("a neighbourhood page keeps to its own schools and shows its flood table", () => {
  const pl = read("place/tunstall.json");
  const flood = { t: NOW, s: [["Test Road", "ST6 5AA", "Very Low"], ["Sample Street", "ST6 6AB", "Medium"], ["Made-up Lane", "ST6 6AC", "Low"]] };
  const p = placePage(pl, index, undefined, { loc: { ST6: LOC }, flood, mapKey: "MAPKEY" }).main;
  assert.ok(p.includes("2 state schools have an address in Tunstall: 2 primary") && !p.includes("Example High School"), "only schools in the ST6 5 and ST6 6 sectors");
  assert.ok(p.includes("Crime is counted for the whole of ST6, which is wider than Tunstall."));
  assert.ok(p.includes('<span class="rp-risk rp-r2">Medium</span>') && p.includes('<span class="rp-risk">Very low</span>') && p.includes("the highest long-term risk from rivers and the sea was medium"));
  assert.ok(p.includes("q=Tunstall%2C%20Stoke-on-Trent%2C%20UK") && /class="rp-sv" data-rp-sv="ST6 \d[A-Z]{2}" data-n="/.test(p), "map and Street View buttons");
  const bare = placePage(pl, index, undefined, {}).main;
  assert.ok(!bare.includes('id="local"') && !bare.includes('class="rp-map"') && !bare.includes('class="rp-sv"'));
  assert.ok(placePage(pl, index, undefined, { flood }).main.includes('<h2 id="local">Flood risk in Tunstall</h2>'), "flood alone still shows");
});

test("a town report gets a by-postcode table and the valuation page a map", () => {
  const t = read("town/stoke-on-trent.json");
  const all = { ST1: { t: NOW, r: 278, g: "high", np: 6, ns: 1 }, ST6: localMeta(LOC) };
  const p = townPage(t, index, undefined, { all, mapKey: "MAPKEY" }).main;
  assert.ok(p.includes('<h2 id="local">Schools and crime in Stoke-on-Trent by postcode</h2>') && p.includes('<a href="/house-prices/st1#local">ST1</a>') && p.includes("<td>High</td>"));
  assert.ok(/Figures for 2 of the \d+ postcodes so far/.test(p) && p.includes('class="rp-sv"'));
  assert.ok(!townPage(t, index, undefined, { all: { ST1: all.ST1 } }).main.includes('id="local"') || t.dists.filter((d) => d.core).length === 1);
  assert.ok(valuationPage(t, index, undefined, { mapKey: "MAPKEY" }).main.includes("See Stoke-on-Trent from above"));
});

test("asking rents are shown for buyers, with no lettings service implied", () => {
  const d = read("district/ST6.json");
  const live = { ST6: { t: NOW, fs: 100, so: 20, sp: 17, ask: 150000, an: 120, y: 6.1, rv: 1, rt: 750, rn: 140, rb: [[2, 700, 80], [3, 850, 40]] } };
  const p = districtPage(d, index, undefined, { live }).main;
  for (const want of ['<h3 id="rents">Asking rents in ST6 by number of bedrooms</h3>', "the 140 homes advertised to let in ST6 is \u00a3750 a month", '<td>3 bedrooms</td><td class="rp-n">\u00a3850</td><td class="rp-n">40</td>',
    "Our own lettings service is opening soon", "What is the average rent in ST6?"]) assert.ok(p.includes(want), want);
  assert.ok(!districtPage(d, index, undefined, { live: { ST6: { ...live.ST6, rt: undefined, rb: undefined } } }).main.includes('id="rents"'));
});

test("the Street View lookup answers only with a key and only for our postcodes, and writes nothing", () => withApi(async (calls) => {
  reset();
  assert.equal(tidyPc("st66ta"), "ST6 6TA"); assert.equal(tidyPc("ST6"), ""); assert.equal(tidyPc("<x>"), "");
  assert.equal(await whereIs({}, "ST6 6TA"), "53.060123,-2.210123");
  const PD = fakeKV();
  const SITE = { fetch: async () => new Response("main site", { status: 200 }) };
  const dataFetch = globalThis.fetch;
  globalThis.fetch = async (u, i) => (String(u).startsWith("https://data.test/") ? Response.json(read(String(u).slice("https://data.test/".length).replace(/\?.*$/, ""))) : dataFetch(u, i));
  const env = { PD, SITE, DATA_URL: "https://data.test", GMAPS_KEY: "MAPKEY" };
  const get = (q, e = env) => worker.fetch(new Request("https://assuredestates.co.uk/house-prices/sv" + q), e, { waitUntil() {} });
  let r = await get("?pc=ST66TA");
  assert.equal(r.status, 200); assert.deepEqual(await r.json(), { ll: "53.060123,-2.210123" }); assert.equal(r.headers.get("x-robots-tag"), "noindex");
  assert.equal((await get("?pc=SW1A1AA")).status, 404, "not one of our postcodes");
  assert.equal((await get("?pc=nonsense")).status, 404);
  assert.equal((await get("?pc=ST66TA", { ...env, GMAPS_KEY: "" })).status, 404, "no key, no lookup");
  assert.equal(PD.m.size, 0, "nothing is written to KV");
  assert.equal(calls.filter((c) => c.ep.startsWith("postcodes")).length, 1, "the position is remembered");
}));

test("the investor block for the auction pages needs yields and implies no lettings service", async () => {
  const { investFragment } = await import("../src/render.js");
  const t = read("town/stoke-on-trent.json");
  const live = { ST1: { t: NOW, fs: 50, ask: 140000, y: 6.3 }, ST6: { t: NOW, fs: 90, ask: 150000, y: 6.0, rv: 1, rt: 750, rn: 140 } };
  const h = investFragment(t, index, live);
  assert.ok(h.startsWith('<section class="gi"') && h.endsWith("</section>"));
  for (const want of ["Buying to let in Stoke-on-Trent: rents and yields by postcode", '<a href="/house-prices/st6#now">ST6</a>', '<td class="gi-n">\u00a3750</td><td class="gi-n">6.0%</td>', "ST1 (Hanley) has the highest typical gross yield, at 6.3%", "We sell property, and our lettings service is opening soon."]) assert.ok(h.includes(want), want);
  assert.ok(!/undefined|NaN|\bnull\b/.test(h));
  assert.equal(investFragment(t, index, { ST1: live.ST1 }), "", "one postcode of several is too little");
  assert.equal(investFragment(t, index, {}), "");
});
