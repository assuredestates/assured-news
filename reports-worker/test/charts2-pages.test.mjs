// The rules the old-chart tests check, on whole pages with the new charts (skipped while CHARTS_V2 is off).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CHARTS_V2 } from "../src/charts2.js";
import { townPage, districtPage, placePage, streetPage, feesPage, sellFastPage, hubPage } from "../src/render.js";

const NEW = { skip: !CHARTS_V2 && "the new charts are off" };
const D = new URL("../../site-data/reports/", import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, D), "utf8"));
const index = read("index.json"), T = (s) => read(`town/${s}.json`), S = (o) => ({ t: Date.now(), ...o });
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/ ([.,;)])/g, "$1");
const gbp = (n) => "\u00a3" + Math.round(n).toLocaleString("en-GB"), r10 = (x) => Math.round(x / 10) * 10;
const fig = (m, c) => (new RegExp(`<figure class="rp-viz c2 ${c}"[\\s\\S]*?</figure>`).exec(m) || [""])[0];
const median = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

test("sell-fast: quickest first, says it shows only the quickest, skips postcodes with no count", NEW, () => {
  const t = T("birmingham"), core = t.dists.filter((d) => d.core).map((d) => d.d);
  const live = Object.fromEntries(core.map((k, i) => [k, S({ fs: 20 + i, so: 3, sp: 10, dom: 200 - i * 3 })]));
  live.B4 = S({ dom: 5 });
  const m = sellFastPage(t, index, undefined, { live }).main, f = fig(m, "c2-fast"), days = [...f.matchAll(/<b>(\d+) days<\/b>/g)].map((x) => +x[1]);
  assert.equal(days.length, 14);
  assert.deepEqual(days, days.slice().sort((a, b) => a - b));
  assert.ok(f.includes(`The 14 quickest of the ${core.length - 1} postcodes, quickest first. The table lists them all.`));
  assert.ok(!m.includes('href="/house-prices/b4#now"'));
});

test("a latest quarter with too few sales is left out, and the text says why; one with enough is a hollow point", NEW, () => {
  for (const [f, page] of [["place/endon.json", placePage], ["town/lichfield.json", townPage], ["district/WS13.json", districtPage], ["district/B60.json", districtPage], ["town/birmingham.json", townPage]]) {
    const o = read(f), part = o.quarters.find((q) => q.part), full = o.quarters.filter((q) => !q.part), typical = median(full.map((q) => q.n)), m = page(o, index).main;
    assert.ok(part.n * 2 < typical, f);
    assert.equal((fig(m, "c2-tr").match(/class="c2-pt/g) || []).length, full.length, f);
    assert.ok(!fig(m, "c2-tr").includes("so far"), f);
    assert.ok(text(m).includes(`Q${part.q} ${part.y} is left out until more of its sales reach the register`), f);
    const on = page({ ...o, quarters: [...full, { ...part, n: typical }] }, index).main;
    assert.equal((fig(on, "c2-tr").match(/c2-pp/g) || []).length, 1, f);
    assert.ok(text(on).includes(`The dashed end of the line is Q${part.q} ${part.y}, which is still filling up`), f);
  }
});

test("one sale is 'sale' on a street page", NEW, () => {
  const m = streetPage(read("street/B10.json"), "heather-road", index).main;
  assert.ok(m.includes("Semi-detached: £226,000, from 1 sale (11% of the"));
  assert.ok(!/\b1 sales\b/.test(m));
});

test("change by postcode: a chart that holds links is not marked as a picture", NEW, () => {
  let n = 0;
  for (const t of index.towns) {
    const m = townPage(T(t.slug), index).main, f = fig(m, "c2-chg");
    if (f) { n++; assert.ok((f.match(/<a href="\/house-prices\//g) || []).length >= 3, t.slug); }
    for (const x of m.match(/<(figure|div)[^>]*role="img"[^>]*>[\s\S]*?<\/\1>/g) || []) assert.ok(!x.includes("<a "), t.slug);
  }
  assert.ok(n >= 19, String(n));
});

test("fees: the chart matches the table, includes VAT and names no firm; the page keeps its cards and photo", NEW, () => {
  for (const x of index.towns.filter((t) => t.slug !== "solihull")) {
    const t = T(x.slug), m = feesPage(t, index).main, f = fig(m, "c2-fee"), ours = r10(Math.round(t.med * 0.012)), typ = r10(Math.round(t.med * 0.015));
    assert.ok(f.includes(`<b>${gbp(ours)}</b>`) && f.includes(`<b>${gbp(typ)}</b>`) && f.includes(`>${gbp(typ - ours)}</b>`), x.slug);
    assert.ok(f.includes("All figures include VAT") && !/\+\s*VAT/.test(f), x.slug);
    assert.ok(text(m).includes("Multi-agency") && text(m).includes("Fixed-fee online agent"), x.slug + ": the other options stay in the table");
    assert.ok(m.includes('<table class="rp-tb rp-cards" id="rp-fee-tb">'), x.slug);
    assert.equal((m.match(/class="px-hero /g) || []).length, 1, x.slug);
  }
  assert.ok(feesPage(T("stoke-on-trent"), index).main.includes('class="px-hero px-k-rep"><img src="https://images.unsplash.com/photo-1584132214649-86e5d5f185c9?'));
  assert.ok(feesPage(T("burton-upon-trent"), index).main.includes('class="px-hero px-k-rep px-nop">'));
});

test("the hub: a bar per town, then its cards, then every postcode in one closed section", NEW, () => {
  const m = hubPage(index).main, towns = index.towns.filter((t) => !t.county), f = fig(m, "c2-town");
  assert.equal((f.match(/class="c2-r"/g) || []).length, towns.length);
  assert.ok(!f.includes("<a "));
  for (const t of index.towns) assert.ok(m.includes(`<a class="rp-tc" href="/house-prices/${t.slug}">`), t.slug);
  assert.equal((m.match(/<div class="rp-ps">[\s\S]*?<\/div>/)[0].match(/<img /g) || []).length, 6);
  assert.ok(m.includes('<details class="rp-fold"><summary><h2 id="all-postcodes">All postcode reports</h2></summary>'));
  assert.ok(m.indexOf('id="all-postcodes"') > m.lastIndexOf('class="rp-tc"'));
  assert.equal((m.match(/<a href="\/house-prices\/[a-z]+\d[a-z\d]*" data-k="/g) || []).length, index.districts.length);
});
