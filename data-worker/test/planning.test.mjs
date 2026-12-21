import test from "node:test";
import assert from "node:assert/strict";
import { wktRings, wktPoint, inside, boxWkt, metres, middle } from "../src/geo.js";
import { summarise, planningUrl, planningForStreet, titleCase } from "../src/planning.js";
import { nearest, stationsNear } from "../src/transport.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up shapes and places only.
const SQUARE = "MULTIPOLYGON(((-2.20 53.00,-2.10 53.00,-2.10 53.10,-2.20 53.10,-2.20 53.00)))";
const HOLED = "POLYGON((-2.20 53.00,-2.10 53.00,-2.10 53.10,-2.20 53.10,-2.20 53.00),(-2.17 53.03,-2.13 53.03,-2.13 53.07,-2.17 53.07,-2.17 53.03))";
const IN = { lat: 53.05, lng: -2.19 }, OUT = { lat: 53.2, lng: -2.15 }, HOLE = { lat: 53.05, lng: -2.15 };

test("WKT shapes: rings, points, inside and holes", () => {
  assert.equal(wktRings(SQUARE).length, 1);
  assert.equal(wktRings(HOLED).length, 2);
  assert.equal(inside(wktRings(SQUARE), IN), true);
  assert.equal(inside(wktRings(SQUARE), OUT), false);
  assert.equal(inside(wktRings(HOLED), HOLE), false, "a hole is outside");
  assert.equal(inside(wktRings(HOLED), IN), true);
  assert.deepEqual(wktPoint("POINT (-2.15 53.05)"), { lng: -2.15, lat: 53.05 });
  assert.equal(wktPoint("nonsense"), null);
  assert.deepEqual(wktRings(""), []);
});

test("distances and the box sent to Planning Data", () => {
  const m = metres({ lat: 53, lng: -2 }, { lat: 53.009, lng: -2 });
  assert.ok(m > 990 && m < 1010, String(m));
  assert.deepEqual(middle([{ lat: 1, lng: 2 }, { lat: 3, lng: 4 }]), { lat: 2, lng: 3 });
  assert.equal(middle([]), null);
  const box = boxWkt([{ lat: 53, lng: -2 }], 120);
  assert.match(box, /^POLYGON\(\(-2\.00\d+ 52\.99\d+,/);
  const u = planningUrl([{ lat: 53, lng: -2 }]);
  assert.match(u, /dataset=conservation-area&dataset=article-4-direction-area&dataset=listed-building&dataset=tree-preservation-zone/);
  assert.match(u, /geometry_relation=intersects/);
});

test("summary: in or near a conservation area, listed buildings close by, no house numbers", () => {
  const pts = [IN];
  const v = summarise([
    { dataset: "conservation-area", name: "Old Town", geometry: SQUARE },
    { dataset: "conservation-area", name: "Canal Side", geometry: "POLYGON((-2.30 53.00,-2.25 53.00,-2.25 53.05,-2.30 53.00))" },
    { dataset: "article-4-direction-area", name: "Old Town Article 4", geometry: SQUARE },
    { dataset: "tree-preservation-zone", name: "TPO 1", geometry: SQUARE },
    { dataset: "listed-building", name: "CHURCH OF ST MARY", "listed-building-grade": "II*", point: "POINT (-2.1905 53.0502)" },
    { dataset: "listed-building", name: "12 HIGH STREET", "listed-building-grade": "II", point: "POINT (-2.1901 53.0501)" },
    { dataset: "listed-building", name: "OLD DELISTED BARN", "listed-building-grade": "II", "end-date": "2020-01-01", point: "POINT (-2.1902 53.0501)" },
    { dataset: "listed-building", name: "FAR AWAY HALL", "listed-building-grade": "I", point: "POINT (-2.10 53.20)" },
  ], pts);
  assert.deepEqual(v.ca, [{ n: "Old Town", in: true }, { n: "Canal Side", in: false }]);
  assert.equal(v.a4.n, 1);
  assert.equal(v.tpz, 1);
  assert.equal(v.lb.n, 2, "the far one is left out");
  assert.deepEqual(v.lb.g, { "II*": 1, II: 1 });
  assert.deepEqual(v.lb.names, [["Church of St Mary", "II*"]], "names with a number are not shown");
  assert.equal(titleCase("HALL OF THE TOWN"), "Hall of the Town");
});

test("planning for a street: points from postcodes.io, kept in KV, pending if the service is down", async () => {
  const env = { AD: kv() };
  let up = true;
  const log = stubFetch([
    ["api.postcodes.io/postcodes", () => res(200, { result: [{ result: { postcode: "ZZ1 1ZZ", latitude: 53.05, longitude: -2.19 } }, { result: null }] })],
    ["planning.data.gov.uk", () => (up ? res(200, { entities: [{ dataset: "conservation-area", name: "Old Town", geometry: SQUARE }] }) : res(503, "down", "text/plain"))],
  ]);
  const v = await planningForStreet(env, "ZZ1", "test-street", "Test Street", ["ZZ1 1ZZ", "ZZ1 9ZZ"]);
  assert.equal(v.name, "Test Street");
  assert.equal(v.pcs, 1);
  assert.deepEqual(v.ca, [{ n: "Old Town", in: true }]);
  const n = log.length;
  await planningForStreet(env, "ZZ1", "test-street", "Test Street", ["ZZ1 1ZZ"]);
  assert.equal(log.length, n, "second visit uses the stored summary");
  up = false;
  const p = await planningForStreet({ AD: kv() }, "ZZ1", "other-street", "Other Street", ["ZZ1 1ZZ"]);
  assert.equal(p.pending, true);
});

test("nearest stations: rail and tram, closest first, within the limit", () => {
  const data = { built: "2026-12-21", s: [
    ["Near Halt", 53.06, -2.19, "r"], ["Middle Junction", 53.10, -2.19, "r"], ["Far Central", 53.6, -2.19, "r"], ["Tram Stop", 53.051, -2.19, "t"],
  ] };
  const at = { lat: 53.05, lng: -2.19 };
  const n = nearest(data.s, at, "r", 3, 8);
  assert.deepEqual(n.map((s) => s.n), ["Near Halt", "Middle Junction"]);
  assert.equal(n[0].mi, 0.7);
  const v = stationsNear(data, at, false);
  assert.equal(v.tram[0].n, "Tram Stop");
  assert.equal(v.built, "2026-12-21");
  assert.equal(stationsNear({ s: [["Far Central", 53.6, -2.19, "r"]] }, at, true), null);
  const twin = nearest([["Middleton High Level", 53.0601, -2.19, "r"], ["Middleton", 53.06, -2.19, "r"]], at, "r", 3, 8);
  assert.deepEqual(twin.map((s) => s.n), ["Middleton"], "high-level platforms are the same station");
});
