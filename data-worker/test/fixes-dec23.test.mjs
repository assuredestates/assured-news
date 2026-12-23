import test from "node:test";
import assert from "node:assert/strict";
import { centreFor, centreKey } from "../src/area.js";
import { stationsNear } from "../src/transport.js";
import { ofstedText, isCollege, schoolRows, _mains, AIR_COUNCILS } from "../src/topics.js";
import { kv } from "./helpers.mjs";

// Made-up stations and schools only.
test("the two towns with a misplaced centre use the pinned point and fresh cache keys", async () => {
  const env = { AD: kv() };
  const noFetch = () => { throw new Error("no lookup expected"); };
  assert.deepEqual(await centreFor(env, { key: "t:sutton-coldfield", name: "Sutton Coldfield", parts: [] }, noFetch), { lat: 52.5636, lng: -1.8224 });
  assert.deepEqual(await centreFor(env, { key: "t:leamington-spa", name: "Leamington Spa", parts: [] }, noFetch), { lat: 52.289, lng: -1.5356 });
  assert.equal(centreKey({ key: "t:sutton-coldfield" }), "t:sutton-coldfield@c2");
  assert.equal(centreKey({ key: "t:lichfield" }), "t:lichfield");
});

test("stations: every station in range is counted, only the nearest few listed", () => {
  const s = [];
  for (let i = 0; i < 9; i++) s.push(["Stop " + i, 52.5 + i * 0.004, -1.9, "r"]);
  const v = stationsNear({ s, built: "2026-12-01" }, { lat: 52.5, lng: -1.9 }, true);
  assert.equal(v.rail.length, 6);
  assert.equal(v.railN, 9);
});

test("colleges are not called 'not inspected yet', and Ofsted codes read as words", () => {
  assert.equal(isCollege({ p: "16" }), true);
  assert.equal(isCollege({ p: "S", a: "16-19" }), true);
  assert.equal(isCollege({ p: "S", a: "11-18" }), false);
  assert.equal(ofstedText({ p: "16" }), "Inspected as a college: see Ofsted");
  assert.equal(ofstedText({ p: "S", a: "11-16" }), "Not inspected yet");
  assert.equal(ofstedText({ p: "S", o: { ud: "2024-05-10", uo: "School remains Good (Improving) - S5 Next" } }), "Checked May 2024: School remains Good, with signs of improvement");
  assert.match(schoolRows([{ n: "Sample School", u: "1", p: "S", a: "11-16" }]), /Not given/);
});

test("schools page total counts a shared school once", () => {
  const t = (slug, sec, pri) => ({ slug, name: slug, sec: [], special: [], count: { secondary: sec, primary: pri, special: 0, nursery: 0 } });
  const h = _mains.schoolsMain({ towns: [t("a", 3, 10), t("b", 2, 5)], total: { secondary: 4, primary: 12 } });
  assert.match(h, /4 secondary and 12 primary schools in all/);
});

test("air quality names every council tied at the top or bottom", () => {
  const names = AIR_COUNCILS.flatMap(([, ns]) => ns);
  const la = {};
  names.forEach((n, i) => { la[i] = { n, v: 5, y: "2024" }; });
  la[0].v = 4.1; la[1].v = 6.04; la[2].v = 5.96;
  const h = _mains.airMain({ la, england: { v: 5.5, y: "2024" } });
  const hi = [names[1], names[2]].sort();
  assert.match(h, new RegExp("Highest: <b>" + hi[0] + " and " + hi[1] + "</b> \\(6\\.0\\)"));
});
