import test from "node:test";
import assert from "node:assert/strict";
import { nhsFor, censusFor, practicesNear } from "../src/area.js";
import { _mains } from "../src/topics.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up practices and figures only. One degree of latitude is about 69 miles.
const AT = { lat: 52.5, lng: -1.9 };
const NHS = {
  built: "2030-01-06",
  g: [["Near Surgery", 52.505, -1.9, "ZZ1 1AA"], ["Mid Practice", 52.52, -1.9, "ZZ1 2BB"], ["Far Practice", 52.56, -1.9, "ZZ9 9ZZ"], ["Too Far", 52.7, -1.9, "ZZ8 8ZZ"]],
  d: [["Smile Dental", 52.501, -1.9, "ZZ1 3CC"]],
};

test("practices: counted within 2 miles, nearest first, none beyond 5 miles", () => {
  const v = practicesNear(NHS.g, AT);
  assert.equal(v.n, 2);
  assert.deepEqual(v.near.map((x) => x.n), ["Near Surgery", "Mid Practice", "Far Practice"]);
  assert.equal(v.near[0].pc, "ZZ1 1AA");
  assert.ok(v.near[0].mi >= 0.3 && v.near[0].mi <= 0.4);
});

test("nhsFor uses the place's centre and the monthly NHS file; counties get none", async () => {
  stubFetch([
    ["/outcodes/ZZ1", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/area/nhs.json", () => res(200, NHS)],
  ]);
  const env = { AD: kv(), DATA_URL: "https://data.example/site-data" };
  const v = await nhsFor(env, { key: "d:ZZ1", name: "ZZ1", parts: [{ d: "ZZ1" }] });
  assert.equal(v.name, "ZZ1");
  assert.equal(v.r, 2);
  assert.equal(v.gp.n, 2);
  assert.equal(v.dent.near[0].n, "Smile Dental");
  assert.deepEqual(await nhsFor(env, { key: "c:x", name: "X", county: true, parts: [] }), { none: true });
});

const TOWN = { bua: "Sampletown", code: "E63000001", pop: 32000, med: 46, age: { u15: 15.8, o65: 24.4 }, homes: { det: 32, semi: 27, ter: 18, flat: 22 },
  ten: { out: 39, mort: 29, priv: 14, soc: 18 }, deg: 39.3, noq: 15.9, emp: 55.3 };
const CEN = { built: "2030-01-15", towns: { sampletown: TOWN }, eng: { med: 40, age: { u15: 17.5, o65: 19.2 }, homes: { det: 23, semi: 33, ter: 24, flat: 19 }, ten: { out: 34, mort: 30, priv: 19, soc: 17 }, deg: 31, emp: 57 },
  work: { E07000194: { n: "Lichfield", car: 56, pass: 6, home: 24, walk: 6, bus: 1, train: 0.6, tram: 0, cycle: 1.5 }, E92000001: { n: "England", car: 44, pass: 4, home: 31, walk: 8, bus: 4, train: 2, tram: 2, cycle: 2 } } };

test("censusFor: towns only, with travel to work for the town's council", async () => {
  stubFetch([
    ["/outcodes/ZZ1", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/postcodes?limit=1", () => res(200, { result: [{ admin_district: "Lichfield", codes: { admin_district: "E07000194" } }] })],
    ["/area/census.json", () => res(200, CEN)],
  ]);
  const env = { AD: kv(), DATA_URL: "https://data.example/site-data" };
  const v = await censusFor(env, { key: "t:sampletown", name: "Sampletown", parts: [{ d: "ZZ1" }] });
  assert.equal(v.t.pop, 32000);
  assert.equal(v.work.n, "Lichfield");
  assert.equal(v.workEng.n, "England");
  assert.deepEqual(await censusFor(env, { key: "d:ZZ1", name: "ZZ1", parts: [{ d: "ZZ1" }] }), { none: true });
  assert.deepEqual(await censusFor(env, { key: "t:elsewhere", name: "Elsewhere", parts: [{ d: "ZZ1" }] }), { none: true });
});

test("GPs and dentists page: counts table, a section per town and the NHS links", () => {
  const near = practicesNear(NHS.g, AT), dent = practicesNear(NHS.d, AT);
  const h = _mains.nhsMain({ built: "2030-01-06", towns: [{ slug: "sampletown", name: "Sampletown", gp: near, dent }] });
  assert.match(h, /id="sampletown"/);
  assert.match(h, /Near Surgery/);
  assert.match(h, /find-a-dentist/);
  assert.match(h, /January 2030/);
  assert.doesNotMatch(h, /Too Far/);
});

test("Census page: people, homes, owning and travel tables with England rows", () => {
  const h = _mains.censusMain(CEN);
  for (const id of ["people", "homes", "owning"]) assert.match(h, new RegExp('id="' + id + '"'));
  assert.match(h, /32,000/);
  assert.match(h, /tp-eng/);
  assert.match(h, /lockdown/);
  assert.doesNotMatch(h, /undefined|NaN/);
});
