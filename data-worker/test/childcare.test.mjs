import test from "node:test";
import assert from "node:assert/strict";
import { childcareGrade, childcareNear, childcareFor } from "../src/childcare.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up settings only. One degree of latitude is about 69 miles.
const AT = { lat: 52.5, lng: -1.9 };
const CC = {
  built: "2030-01-06", src: "ofsted", asAt: "30 June 2030", rc: ["Inclusion", "Curriculum and teaching"],
  n: [
    ["Acorn Nursery", 52.505, -1.9, "ZZ1 1AA", "N", "r:SE:2030-03", "EY000001"],
    ["Bell Pre-School", 52.51, -1.9, "ZZ1 1AB", "P", "o:2:2027-05", "EY000002"],
    ["Far Nursery", 52.54, -1.9, "ZZ1 1AC", "N", "", "EY000003"],
    ["Too Far Nursery", 52.6, -1.9, "ZZ2 1AA", "N", "o:1:2026-01", "EY000004"],
  ],
};

test("childcare grades: report cards are counted, older grades named, blanks are null", () => {
  assert.deepEqual(childcareGrade("r:SSE-:2030-03"), { t: "r", d: "2030-03", c: ["2 Strong", "1 Expected"] });
  assert.deepEqual(childcareGrade("o:3:2024-11"), { t: "o", d: "2024-11", o: "Requires improvement" });
  assert.equal(childcareGrade(""), null);
  assert.equal(childcareGrade("r:--:2030-03"), null);
});

test("childcare near: counted within 1.5 miles by kind, nearest first, nothing over 4 miles", () => {
  const v = childcareNear(CC.n, AT);
  assert.equal(v.n, 2);
  assert.equal(v.nN, 1);
  assert.equal(v.nP, 1);
  assert.deepEqual(v.near.map((x) => x.n), ["Acorn Nursery", "Bell Pre-School", "Far Nursery"]);
  assert.equal(v.near[1].k, "P");
  assert.equal(v.near[2].g, null);
  assert.equal(v.near[0].u, "EY000001");
});

test("childcareFor: towns get the list; counties and missing data get none", async () => {
  stubFetch([
    ["/outcodes/ZZ1", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/area/childcare.json", () => res(200, CC)],
  ]);
  const env = { AD: kv(), DATA_URL: "https://data.example/site-data" };
  const v = await childcareFor(env, { key: "d:ZZ1", name: "ZZ1", parts: [{ d: "ZZ1" }] });
  assert.equal(v.name, "ZZ1");
  assert.equal(v.asAt, "30 June 2030");
  assert.equal(v.near.length, 3);
  assert.deepEqual(await childcareFor(env, { key: "c:x", name: "X", county: true, parts: [] }), { none: true });
});
