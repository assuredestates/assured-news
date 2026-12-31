// The new report charts (src/charts2.js), tested on their own, so these run whether or not CHARTS_V2 is on.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { trendSection, changeChart, townChart, feeChart, fastBars, streetYears } from "../src/charts2.js";

const D = new URL("../../site-data/reports/", import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, D), "utf8"));
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/ ([.,;)])/g, "$1");
const index = read("index.json");
const trend = (o, qs) => { const full = qs.filter((q) => !q.part); return trendSection({ o, place: "X", shown: qs, hi: full.slice().sort((a, b) => b.med - a.med)[0], note: "", label: "l" }); };

test("the trend chart names every quarter that shares the highest price", () => {
  const o = read("town/birmingham.json"), full = o.quarters.filter((q) => !q.part), top = Math.max(...full.map((q) => q.med)), ties = full.filter((q) => q.med === top);
  const t = text(trend(o, full));
  if (ties.length > 1) assert.ok(t.includes("were the joint highest full quarters") && !t.includes(" High "));
  for (const q of ties) assert.ok(t.includes(`Q${q.q} ${q.y}`));
});

test("the end figure's box never covers another point on a phone or a computer", () => {
  for (const x of index.towns) {
    const o = read(`town/${x.slug}.json`), full = o.quarters.filter((q) => !q.part), h = trend(o, full);
    const pts = [...h.matchAll(/class="c2-pt[^"]*" style="left:([\d.]+)%;top:([\d.]+)%"/g)].map((m) => [+m[1], +m[2]]);
    const [, ex, t1, t2] = /class="c2-end[^"]*" style="left:([\d.]+)%;--t:(\d+)px;--tm:(\d+)px"/.exec(h).map(Number);
    for (const [W, H, top, bw, bh] of [[250, 180, t2, 74, 20], [600, 210, t1, 80, 21]]) {
      assert.ok(top >= 0 && top + bh <= H, x.slug + ": inside the plot");
      const r = ex / 100 * W + 10;
      for (const [px, py] of pts) { const a = px / 100 * W, b = py / 100 * H; assert.ok(a < r - bw - 5 || a > r + 5 || b < top - 5 || b > top + bh + 5, `${x.slug} at ${W}: a point under the box`); }
    }
  }
});

test("a part quarter is a hollow point and never sets the price scale", () => {
  const o = read("town/lichfield.json"), full = o.quarters.filter((q) => !q.part), part = { q: 4, y: 2026, part: true, n: 90, med: 900000 };
  const scale = (h) => [...h.matchAll(/class="c2-g"[^>]*><em>([^<]+)/g)].map((m) => m[1]).join();
  const h = trend(o, [...full, part]);
  assert.equal(scale(h), scale(trend(o, full)));
  assert.ok(h.includes("c2-po u") && text(h).includes("so far, at £900,000, is above the top of the scale"));
});

test("the change charts never lead with 0, count every row, and carry links and the warning on big swings", () => {
  const link = (d) => `<a href="/x">${d.d}</a>`, row = (d, chg) => ({ d, name: d, chg, n: 9, med: 1e5 });
  let h = changeChart([row("A1", -1), row("A2", -2), row("A3", -3)], "Rugby", link, "NOTE");
  assert.ok(text(h).includes("3 of the 3 Rugby postcodes with figures for both years fell in a year.") && !h.includes("NOTE"));
  h = changeChart([row("A1", 12), row("A2", 0), row("A3", -3)], "X", link, "NOTE");
  assert.ok(text(h).includes("1 of the 3 X postcodes with figures for both years rose in a year; 1 fell and 1 stayed level.") && h.includes("NOTE"));
  assert.ok(!h.includes('role="img"') && h.split("<a ").length === 4);
  const hub = text(townChart(index.towns, "October 2026")), m = /(\d+) of the (\d+) towns (?:rose|fell|stayed level) in a year((?:;| and) .*?)?\./.exec(hub);
  assert.equal(+m[1] + (m[3] || "").match(/\d+/g).reduce((a, x) => a + +x, 0), +m[2]);
});

test("the fee chart compares both fees including VAT and adds no 'no sale, no fee' line", () => {
  const h = text(feeChart("in Birmingham", 232000, [{ lo: 2780 }]));
  assert.ok(h.includes("£2,780") && h.includes("£3,480") && h.includes("£700") && h.includes("All figures include VAT"));
  assert.ok(!/no sale|\+ ?VAT/i.test(h));
});

test("the sell-fast chart says 'across' once for a county", () => {
  const h = text(fastBars("c", [["ST1", 40, "40 days", "Hanley"], ["ST2", 60, "60 days", "Bucknall"]], "", "", "", { dom: 50, dn: 2 }, "across Staffordshire"));
  assert.ok(h.includes("across Staffordshire, from 2 postcodes"));
});

test("a year with too few sales keeps its gap on a street chart", () => {
  const h = streetYears("Middle sold price", [["2023", 2e5, "£200,000", "4 sales"], ["2024", 21e4, "£210,000", "5 sales"], ["2026 so far", 22e4, "£220,000", "3 sales"]]);
  assert.equal(h.split("<li").length - 1, 4);
  assert.ok(text(h).includes("2025 –") && text(h).includes("A dash marks a year with too few sales"));
  assert.ok(!streetYears("x", [["2025", 2e5, "a", "4 sales"], ["2026 so far", 2e5, "a", "4 sales"]]).includes("A dash marks"));
});
