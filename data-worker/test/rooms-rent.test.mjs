import test from "node:test";
import assert from "node:assert/strict";
import { parseRooms, districtOf, roomsFor, ageBand, rvParams, rentEstimate, ltTown } from "../src/lettings.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up figures only.
const ROOMS = { status: "success", data: {
  "double-ensuite": { points_analysed: 30, average: 120.4, "70pc_range": [100, 140] },
  "double-shared-bath": { points_analysed: 50, average: 95, "70pc_range": [80, 110] },
  "single-ensuite": { points_analysed: "Insufficient data" },
  "single-shared-bath": { points_analysed: 3, average: 70, "70pc_range": [60, 80] },
  attributes: { bills_inc: 85 } } };

test("rooms: reply reduced to averages, ranges and counts; thin room types dropped", () => {
  const v = parseRooms(ROOMS);
  assert.deepEqual(v, { rooms: { de: [120, 100, 140, 30], ds: [95, 80, 110, 50] }, bills: 85 });
  assert.equal(parseRooms({ status: "error", code: "X08" }), null);
  assert.equal(parseRooms({ status: "success", data: { "double-ensuite": { points_analysed: "Insufficient data" } } }), null);
  assert.equal(JSON.stringify(v).includes("address"), false);
});

test("rooms: district from a postcode, cached, capped and only inside our area", async () => {
  assert.equal(districtOf("te1 1aa"), "TE1");
  assert.equal(districtOf("ST4"), "ST4");
  assert.equal(districtOf("ST4 2"), "");
  const log = stubFetch([["rents-hmo", () => res(200, ROOMS)]]);
  const env = { AD: kv(), PROPERTYDATA_KEY: "x", LT_ROOMS_DAY: "1" };
  assert.equal((await roomsFor(env, "SW1A 1AA")).why, "outside");
  const v = await roomsFor(env, "ST4 1AA");
  assert.equal(v.d, "ST4");
  assert.equal(v.rooms.de[0], 120);
  await roomsFor(env, "ST4 9ZZ");
  assert.equal(log.length, 1, "second lookup in the district comes from the cache");
  assert.equal((await roomsFor(env, "ST5 1AA")).why, "later", "daily cap");
});

test("rooms: town pages only fetch room rents once the part is switched on", async () => {
  const log = stubFetch([["demand-rent", () => res(200, { status: "error", code: "X08" })], ["rents-hmo", () => res(200, ROOMS)]]);
  const off = await ltTown({ AD: kv(), PROPERTYDATA_KEY: "x", AD_ON: "lettings" }, "stoke-on-trent");
  assert.equal(off.rooms, undefined);
  assert.equal(log.filter((l) => l.url.includes("rents-hmo")).length, 0);
  const on = await ltTown({ AD: kv(), PROPERTYDATA_KEY: "x", AD_ON: "lettings,rooms" }, "stoke-on-trent");
  assert.equal(on.rooms.d, "ST4");
});

test("rent estimate: certificate age bands", () => {
  assert.equal(ageBand("England and Wales: 1930-1949"), "1914_2000");
  assert.equal(ageBand("England and Wales: before 1900"), "pre_1914");
  assert.equal(ageBand("England and Wales: 1900-1929"), "pre_1914");
  assert.equal(ageBand("England and Wales: 2003-2006"), "2000_onwards");
  assert.equal(ageBand("England and Wales: 1996-2002"), "1914_2000");
  assert.equal(ageBand("2012 onwards"), "2000_onwards");
  assert.equal(ageBand(""), "");
});

test("rent estimate: form answers become the model's inputs", () => {
  const a = rvParams({ type: "S", beds: "3", cond: "R" }, { area: 90, age: "England and Wales: 1950-1966" });
  assert.deepEqual(a.p, { property_type: "semi-detached_house", bedrooms: 3, bathrooms: 1, internal_area: 969, construction_date: "1914_2000", finish_quality: "high", outdoor_space: "garden", off_street_parking: 1 });
  assert.equal(a.areaFrom, "epc");
  const b = rvParams({ type: "F", beds: "0", cond: "N" }, null);
  assert.equal(b.p.internal_area, 400);
  assert.equal(b.p.outdoor_space, "none");
  assert.equal(b.p.off_street_parking, 0);
  assert.equal(b.p.finish_quality, "unmodernised");
  assert.equal(b.areaFrom, "typical");
  assert.equal(b.ageFrom, "assumed");
  assert.equal(rvParams({ type: "X", beds: 2 }, null), null);
  assert.equal(rvParams({ type: "D", beds: 5 }, null).p.bathrooms, 2);
});

test("rent estimate: one model call, cached, monthly figure worked out", async () => {
  const log = stubFetch([["valuation-rent", () => res(200, { status: "success", result: { estimate: 200, unit: "gbp_per_week" } })]]);
  const env = { AD: kv(), PROPERTYDATA_KEY: "x", LT_RV_DAY: "2" };
  const epc = async () => ({ band: "D", area: 80, age: "England and Wales: 1900-1929" });
  const v = await rentEstimate(env, { pc: "ST4 1AA", a: "1 Example Road", type: "T", beds: "2", cond: "G" }, epc);
  assert.equal(v.week, 200);
  assert.equal(v.month, 867);
  assert.equal(v.used.construction_date, "pre_1914");
  assert.equal(v.band, "D");
  assert.match(log[0].url, /valuation-rent\?postcode=ST4%201AA&property_type=terraced_house&bedrooms=2/);
  await rentEstimate(env, { pc: "ST4 1AA", a: "1 Example Road", type: "T", beds: "2", cond: "G" }, epc);
  assert.equal(log.length, 1);
  assert.equal((await rentEstimate(env, { pc: "SW1A 1AA", type: "T", beds: 2 }, epc)).why, "outside");
  assert.equal((await rentEstimate(env, { pc: "ST4 1AA", type: "H", beds: 2 }, epc)).why, "input");
});
