// Round 3 bug fixes (23 Dec 2026), one test per readthrough finding (reports#n). Real figures from site-data/reports,
// made-up "market right now" summaries (never PropertyData's own replies).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { townPage, districtPage, streetPage, sellFastPage, feesPage, placePage, hubPage, cashPage, listPage, valuationPage, CSS, domAcross } from "../src/render.js";
import { CHARTS_V2 } from "../src/charts2.js";
// These tests read the markup of the old charts; test/charts2.test.mjs and test/charts2-pages.test.mjs cover the new ones.
const OLD_CHARTS = { skip: CHARTS_V2 && "the new charts are on" };

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => JSON.parse(fs.readFileSync(path.join(here, "..", "..", "site-data", "reports", f), "utf8"));
const index = read("index.json");
const T = (s) => read(`town/${s}.json`);
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const NOW = Date.UTC(2026, 11, 20) / 1000;
const S = (o) => ({ t: NOW, ...o });

test("reports#0: on a phone the postcode is each card's title and stays a link; only rank numbers are hidden", () => {
  const t = T("birmingham");
  const m = townPage(t, index).main;
  const pc = /<table class="rp-tb rp-cards rp-pk" id="rp-pc">[\s\S]*?<\/table>/.exec(m);
  assert.ok(pc, "the postcode table is marked as postcode-led");
  assert.ok(pc[0].includes('<td data-l="Postcode" class="rp-k"><a href="/house-prices/b1">B1</a></td>'));
  assert.ok(!/td\.rp-k:first-child\{position:absolute;opacity:0/.test(CSS), "postcode cells are no longer hidden on phones");
  assert.ok(CSS.includes(".rp .rp-tb.rp-cards td.rp-r:first-child{position:absolute;opacity:0;pointer-events:none}"), "rank cells still are");
  assert.ok(CSS.includes(".rp .rp-tb.rp-cards.rp-pk td.rp-k:first-child a:after{content:\"\";position:absolute;inset:0}"), "the whole card is the link");
  assert.ok(/<td data-l="#" class="rp-k rp-r">1<\/td><td data-l="Street" class="rp-s"/.test(m), "the street ranking keeps its rank cell, with its own class");
  const top = /<h2 id="top">[\s\S]*?<\/table>/.exec(m)[0];
  assert.ok(!top.includes("rp-pk"), "a ranked street table is not postcode-led");
});

test("reports#1: no page links to the missing Solihull fee page; the links go to the Solihull fees guide", () => {
  const pages = [...index.towns.filter((t) => t.slug !== "solihull").map((t) => feesPage(T(t.slug), index)), townPage(T("solihull"), index), sellFastPage(T("solihull"), index)];
  for (const p of pages) assert.ok(!p.main.includes('href="/estate-agent-fees-solihull"'), p.path);
  assert.ok(feesPage(T("birmingham"), index).main.includes('<a href="/guides/estate-agent-fees-solihull-compared">Estate agent fees in Solihull</a>'));
  assert.ok(townPage(T("solihull"), index).main.includes('<a href="/guides/estate-agent-fees-solihull-compared">Estate agent fees in Solihull</a>'));
});

test("reports#2: the town report, fee page and sell-fast page give the same days on the market", () => {
  const t = T("west-bromwich");
  const live = { B70: S({ fs: 73, so: 31, sp: 30, dom: 143, spm: 11, moi: 6.6, ask: 220000, an: 99 }), B71: S({ fs: 115, so: 49, sp: 30, dom: 111, spm: 16, moi: 7.2, ask: 245000, an: 158 }) };
  const da = domAcross([live.B70, live.B71]);
  assert.deepEqual(da, { dom: 123, dn: 2, n: 2, fs: 188, so: 80 }, "weighted by the homes for sale in each postcode");
  const town = text(townPage(t, index, undefined, { live }).main), fees = text(feesPage(t, index, undefined, { live }).main), fast = text(sellFastPage(t, index, undefined, { live }).main);
  assert.ok(town.includes("Homes still listed have been on the market for a typical 123 days."));
  assert.ok(fees.includes("About 188 homes are for sale now, and they have been listed for a typical 123 days."));
  assert.ok(fast.includes("have been on the market for a typical 123 days, and the quickest postcode is B71 at 111 days."));
  assert.ok(fast.includes("Homes for sale in West Bromwich today have been on the market for a typical 123 days."));
  for (const h of [town, fees, fast]) assert.ok(!/middle (?:time )?of 1(?:43|11) days/.test(h));
  // one postcode: its own middle figure, and no "quickest postcode" clause that repeats it
  const one = text(sellFastPage(t, index, undefined, { live: { B71: live.B71 } }).main);
  assert.ok(one.includes("for a middle of 111 days.") && !one.includes("quickest postcode"));
  assert.equal(domAcross([S({ dom: 50 }), null]), null, "no count of homes for sale, no figure");
  assert.deepEqual(domAcross([S({ fs: 10, so: 2, dom: 50 }), S({ fs: 30, so: 5 })]), { dom: 50, dn: 1, n: 2, fs: 40, so: 7 }, "a count without days is counted, but not in the days figure");
});

test("reports#2: every page about a town gives the same count of homes for sale, even when a postcode has no days figure", () => {
  const t = T("staffordshire");
  const core = t.dists.filter((d) => d.core).map((d) => d.d);
  const live = Object.fromEntries(core.map((D, i) => [D, S({ fs: 100 + i, so: 10, sp: 9, dom: 80 + i, spm: 12, moi: 8 })]));
  delete live.ST11.dom;                                     // ST11: a count but no days figure, as on the live site
  const fs = Object.values(live).reduce((a, s) => a + s.fs, 0), want = fs.toLocaleString("en-GB");
  const town = text(townPage(t, index, undefined, { live }).main), list = text(listPage(t, index, undefined, { live }).main);
  const fees = text(feesPage(t, index, undefined, { live }).main), fast = text(sellFastPage(t, index, undefined, { live }).main);
  assert.ok(town.includes(`At today's pace, the ${want} homes for sale would all sell in`), "town: plain-English card");
  assert.ok(town.includes(`there are ${want} homes for sale now`), "town: market table");
  assert.ok(list.includes(`${want} homes are listed for sale in ${core.length} Staffordshire postcodes.`), "list page");
  assert.ok(fees.includes(`About ${want} homes are for sale now`), "fee page");
  assert.ok(fast.includes(`Across ${core.length} postcodes there are ${want} homes for sale`), "sell-fast page");
  assert.ok(fast.includes("ST11 has no time-on-the-market figure yet, so it is left out of the chart and the table."));
  assert.ok(!sellFastPage(t, index, undefined, { live }).main.includes('href="/house-prices/st11#now"'), "and it is not in the table");
  const da = domAcross(core.map((D) => live[D]));
  for (const h of [town, fees, fast]) assert.ok(h.includes(`a typical ${da.dom} days`));
});

test("sell-fast descriptions keep the whole days figure and stay within 158 characters", () => {
  for (const x of index.towns) {
    const t = T(x.slug);
    const live = Object.fromEntries(t.dists.filter((d) => d.core).map((d) => [d.d, S({ fs: 100, so: 10, sp: 9, dom: 110 })]));
    const one = Object.fromEntries(Object.entries(live).slice(0, 1));
    for (const l of [live, one, {}]) {
      const d = sellFastPage(t, index, undefined, { live: l }).desc;
      assert.ok(d.length <= 158, `${x.slug}: ${d.length}`);
      assert.ok(!/\d\u2026$|of\u2026$|typical\u2026$/.test(d), `${x.slug}: ${d}`);
      if (l !== live || Object.keys(live).length) assert.ok(/(?:listed for a (?:typical|middle of) 110 days|middle price of £[\d,]+)\.$/.test(d), `${x.slug}: ${d}`);
    }
  }
});

test("reports#3: the asking-price count is labelled as its own sample, not as the homes for sale", () => {
  const live = { B74: S({ fs: 301, so: 29, sp: 9, ask: 465000, an: 319, dom: 97, spm: 31, moi: 9.7, dr: "E", beds: [[2, 215000, 81], [3, 415000, 93]] }) };
  const m = text(districtPage(read("district/B74.json"), index, undefined, { live }).main);
  assert.ok(m.includes("301 homes for sale now, plus 29 under offer"));
  assert.ok(m.includes("middle asking price, from a separate sample of 319 listings"));
  assert.ok(!m.includes("of the 319 homes listed"));
  assert.ok(m.includes("The asking prices come from a separate sample of listings, so their number differs from the count of homes for sale."));
});

test("reports#5 and #19: the sell-fast chart is quickest first, says when it shows only the quickest, and skips postcodes with no count", OLD_CHARTS, () => {
  const t = T("birmingham");
  const core = t.dists.filter((d) => d.core).map((d) => d.d);
  const live = Object.fromEntries(core.map((D, i) => [D, S({ fs: 20 + i, so: 3, sp: 10, dom: 200 - i * 3 })]));
  live.B4 = S({ dom: 5 });                                  // days but no count of homes for sale (reports#19)
  const m = sellFastPage(t, index, undefined, { live }).main;
  const fig = /<figure class="rp-viz"[^>]*><figcaption>Middle time on the market[\s\S]*?<\/figure>/.exec(m)[0];
  const days = [...fig.matchAll(/<b>(\d+) days<\/b>/g)].map((x) => +x[1]);
  assert.equal(days.length, 14);
  assert.deepEqual(days, days.slice().sort((a, b) => a - b), "quickest first");
  assert.ok(fig.includes(`The 14 quickest of the ${core.length - 1} postcodes, quickest first. The table lists them all.`));
  assert.ok(!m.includes('href="/house-prices/b4#now"'), "B4 has days on the market but no count, so it is left out");
  assert.ok(text(m).includes(`Across ${core.length - 1} postcodes`));
  assert.ok(!/<td class="rp-n"[^>]*>\u2013<\/td><td class="rp-n"[^>]*>\u2013<\/td><td class="rp-n"[^>]*>\d+<\/td>/.test(m));
});

// The bars of the quarterly chart: [label, height %, part?]
const bars = (m) => [...m.split('id="trend"')[1].split("</h2>")[1].split(/<h2 /)[0].matchAll(/<div class="rp-bar( rp-part)?"[^>]*><i style="height:(\d+)%"><\/i><b[^>]*>[^<]*<\/b><span>(Q\d) <small>(\d{4})<\/small>/g)].map((x) => [`${x[3]} ${x[4]}`, +x[2], !!x[1]]);
const median = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

test("reports#6: a latest quarter with too few sales is left out of the chart and its scale, and the text says why", OLD_CHARTS, () => {
  const cases = [["place/endon.json", (o) => placePage(o, index)], ["town/lichfield.json", (o) => townPage(o, index)], ["district/WS13.json", (o) => districtPage(o, index)],
    ["district/DE15.json", (o) => districtPage(o, index)], ["district/B60.json", (o) => districtPage(o, index)], ["town/birmingham.json", (o) => townPage(o, index)]];
  for (const [f, page] of cases) {
    const o = read(f), part = o.quarters.find((q) => q.part), full = o.quarters.filter((q) => !q.part);
    assert.ok(part && part.n * 2 < median(full.map((q) => q.n)), `${f}: the latest quarter has under half a typical quarter's sales in the data`);
    const m = page(o).main, b = bars(m);
    assert.equal(b.length, full.length, f);
    assert.ok(!b.some((x) => x[2]), `${f}: no striped bar`);
    assert.equal(Math.max(...b.map((x) => x[1])), 100, `${f}: the highest full quarter sets the scale`);
    assert.ok(text(m).includes(`Q${part.q} ${part.y} is left out until more of its sales reach the register: ${part.n.toLocaleString("en-GB")} so far, against a typical ${median(full.map((q) => q.n)).toLocaleString("en-GB")} in a full quarter, so its middle price would not be a fair guide yet.`), f);
  }
  // Lichfield's Q4 2026: £440k from 22 sales, against full quarters of £325k to £355k (the bar that towered over the rest)
  assert.ok(!townPage(T("lichfield"), index).main.includes("£440k"));
});

test("reports#6: a part quarter with enough sales shows striped with its count, and never sets the scale", OLD_CHARTS, () => {
  const o = read("town/lichfield.json"), full = o.quarters.filter((q) => !q.part), top = Math.max(...full.map((q) => q.med));
  const typical = median(full.map((q) => q.n));
  for (const [n, med] of [[Math.ceil(typical / 2), top + 90000], [typical, top - 50000], [Math.ceil(typical / 2) - 1, top]]) {
    const q = { ...o.quarters.find((x) => x.part), n, med };
    const m = townPage({ ...o, quarters: [...full, q] }, index).main, b = bars(m), p = b.find((x) => x[2]);
    if (n * 2 < typical) { assert.ok(!p, `${n} sales: left out`); continue; }
    assert.ok(p, `${n} sales: shown`);
    assert.ok(p[1] <= 100, "capped at the top of the scale");
    assert.equal(Math.max(...b.filter((x) => !x[2]).map((x) => x[1])), 100, "the scale comes from the full quarters");
    if (med < top) assert.equal(p[1], Math.round((med / top) * 100));
    assert.ok(m.includes(`title="Q${q.q} ${q.y} so far: £${med.toLocaleString("en-GB")} from ${n} sales"`));
    assert.ok(text(m).includes(`The striped bar is Q${q.q} ${q.y}, which is still filling up because sales take a few weeks to reach the register: £${med.toLocaleString("en-GB")} from ${n} sales so far.`));
  }
});

test("reports#8: an unchanged price and fee are said plainly, and changes have one decimal place", () => {
  const wb = text(feesPage(T("west-bromwich"), index).main);
  assert.ok(wb.includes("The middle sold price in West Bromwich was unchanged over the year, at £225,000, across 325 sales."));
  assert.ok(wb.includes("so our fee on a middle home is the same as a year ago: £2,700."));
  for (const t of index.towns.filter((x) => x.slug !== "solihull")) {
    const h = text(feesPage(T(t.slug), index).main);
    assert.ok(!/rose 0%|fell 0%|(?:rose|fell) \d+% over/.test(h), t.slug);
    assert.ok(!/went from (£[\d,]+) to \1\b/.test(h), t.slug);
  }
  assert.ok(text(feesPage(T("stafford"), index).main).includes("fell 2.0% over the year"));
});

test("reports#9: 'mostly' only above half the sales, and tied types are named together", () => {
  const sd = read("street/B14.json");
  const ars = text(streetPage(sd, "alcester-road-south", index).main);
  assert.ok(ars.includes("Semi-detached homes and flats were the joint most sold types on Alcester Road South, with 9 of the 27 sales each"));
  assert.ok(ars.includes("a mix: semi-detached homes and flats were joint most sold, 9 each of 27 sales."));
  assert.ok(!ars.includes("mostly semi-detached"));
  let checked = 0;
  for (const D of Object.keys(read("street/index.json"))) {
    const s = read(`street/${D}.json`);
    for (const u of Object.keys(s.streets).slice(0, 40)) {
      const h = streetPage(s, u, index).main, m = /mostly [a-z -]+: ([\d,]+) of ([\d,]+) sales/.exec(h);
      if (m) { checked++; assert.ok(+m[1].replace(/,/g, "") * 2 > +m[2].replace(/,/g, ""), `${D}/${u}`); }
    }
  }
  assert.ok(checked > 100);
  assert.ok(text(districtPage(read("district/DY2.json"), index).main).includes("joint most sold types in DY2"));
});

test("reports#10 and #11: no 'seller's market' beside 0% under offer, and the market explanation is said once", () => {
  const D = read("district/B6.json");
  const b6 = text(districtPage(D, index, undefined, { live: { B6: S({ fs: 23, so: 0, sp: 0, ask: 182475, an: 32, dom: 115, spm: 4, moi: 5.8, dr: "S", sqf: 186, sql: 140, sqh: 236 }) } }).main);
  assert.ok(b6.includes("0% of homes listed are under offer"));
  assert.ok(!b6.includes("seller's market") && !b6.includes("Who has the upper hand"));
  assert.ok(b6.includes("At that pace the homes for sale now would take about 6 months to sell."));
  const b31 = text(districtPage(read("district/B31.json"), index, undefined, { live: { B31: S({ fs: 265, so: 107, sp: 29, ask: 250000, an: 369, dom: 70, spm: 40, moi: 6.6, dr: "E", sqf: 280, sql: 218, sqh: 342 }) } }).main);
  assert.equal(b31.split("where neither buyers nor sellers have the upper hand").length - 1, 1, "said once");
  assert.ok(b31.includes("This rating is based on how many homes are for sale in B31 against how many sell each month."));
  assert.ok(!b31.includes("going under offer:"));
  // with no pace sentence to carry the explanation, the card gives it in a full sentence
  const nopace = text(districtPage(read("district/B31.json"), index, undefined, { live: { B31: S({ fs: 265, so: 107, sp: 29, ask: 250000, an: 369, dom: 70, dr: "E", sqf: 280, sql: 218, sqh: 342 }) } }).main);
  assert.ok(nopace.includes("Going by how many homes are for sale in B31 against how many sell each month, this is a balanced market, where neither buyers nor sellers have the upper hand."));
});

test("reports#16: phone layouts keep 'What to check', tenure and the price range instead of hiding them", () => {
  const fees = feesPage(T("birmingham"), index).main;
  assert.ok(fees.includes('<td data-l="What to check" class="rp-w">12-week agreement (\u00a3360 only if you withdraw in the first 12 weeks).'));
  assert.ok(!fees.includes("#rp-fee-tb td.rp-h{display:none}"));
  assert.ok(CSS.includes(".rp .rp-tb.rp-cards td.rp-w{flex-basis:100%"));
  const st = streetPage(read("street/B14.json"), "alcester-road-south", index).main;
  assert.ok(st.includes('<table class="rp-tb rp-l2 rp-l2t" id="rp-sales" style="--rp-l2:6.4em 6.4em minmax(0,1fr)">'));
  assert.ok(CSS.includes(".rp .rp-tb.rp-l2#rp-sales td:first-child{white-space:nowrap}"), "a month such as 'May 2025' never wraps");
  const d = districtPage(read("district/B14.json"), index).main;
  assert.ok(d.includes('<table class="rp-tb rp-l2" id="rp-streets" style="--rp-l2:minmax(0,1fr) 7.4em 3.8em">'));
  assert.ok(CSS.includes(".rp .rp-tb.rp-l2 td.rp-h{display:block;grid-column:1/-1"));
  assert.ok(CSS.includes("td.rp-h:not(.rp-n):before{display:none}"), "number columns such as yield keep their label on a card");
  const cash = cashPage(T("stoke-on-trent"), index).main;
  assert.ok(cash.includes('<table class="rp-tb rp-cards" id="rp-cash-tb">'), "the four-price cash table is cards on a phone");
});

test("reports#17: the list page does not say 'across' twice", () => {
  const t = T("staffordshire");
  const live = Object.fromEntries(t.dists.filter((d) => d.core).map((d, i) => [d.d, S({ fs: 100 + i, sp: 20 })]));
  const m = text(listPage(t, index, undefined, { live }).main);
  assert.ok(/[\d,]+ homes are listed for sale in 24 Staffordshire postcodes\./.test(m));
  assert.ok(!/across Staffordshire, across/.test(m));
});

test("reports#4: district counts are explained where the table has fewer rows than the lede counts", () => {
  const b = text(townPage(T("birmingham"), index).main);
  assert.ok(b.includes("every sale in 41 Birmingham postcode districts"));
  assert.ok(b.includes("The table has 38 of the 41 postcode districts this report covers. The other 3 had fewer than 20 sales in the year, too few for a figure of their own; any sales they had are counted in the figures for Birmingham as a whole."));
  assert.ok(b.includes("Show all 38 postcodes"));
  assert.ok(text(townPage(T("shropshire"), index).main).includes("The table has 28 of the 29 postcode districts this report covers. The other one had fewer than 20 sales in the year, too few for a figure of its own; any sales it had are counted"));
  assert.ok(!text(townPage(T("dudley"), index).main).includes("The table has"), "nothing to explain when every district has a row");
  assert.ok(text(hubPage(index).main).includes("Each postcode is listed under the town or county report it appears in. Some sit just outside the town itself, and that report lists them as postcodes around it."));
});

test("ties are named in the questions too", () => {
  const h = text(districtPage(read("district/DY2.json"), index).main);
  assert.ok(h.includes("They are joint most sold with terraced homes in DY2."));
});

test("fee pages never write '+ VAT' (brief: fees include VAT), and phone second lines sit close under their row", () => {
  const f = feesPage(T("birmingham"), index);
  const all = f.main + JSON.stringify(f.faq || "") + (f.head || "");
  assert.ok(!all.includes("+ VAT"));
  assert.ok(text(f.main).includes("Most high-street agents charge 1.2% to 1.8% including VAT, often quoted as 1% to 1.5% before VAT is added."));
  assert.ok(CSS.includes(".rp .rp-tb.rp-l2 td{height:auto}"));
  assert.ok(CSS.includes(".rp .rp-tb.rp-l2 th,.rp .rp-tb.rp-l2 td{padding-left:8px;padding-right:8px}"));
});

test("reports#5: the sell-fast chart note is small print, and screen readers hear that it shows only the quickest", OLD_CHARTS, () => {
  assert.ok(CSS.includes(".rp .rp-viz p.rp-vs{font-size:13.5px;line-height:1.5;color:#56606A}"), "beats the 17px paragraph rule");
  const t = T("birmingham");
  const live = Object.fromEntries(t.dists.filter((d) => d.core).map((d, i) => [d.d, S({ fs: 20 + i, so: 3, sp: 10, dom: 200 - i * 3 })]));
  const fig = /<figure class="rp-viz" role="img" aria-label="([^"]*)"><figcaption>Middle time on the market/.exec(sellFastPage(t, index, undefined, { live }).main);
  assert.ok(fig[1].endsWith(". The 14 quickest of the 38 postcodes, quickest first. The table lists them all."), fig[1]);
});

test("phone card labels are dark enough to read (4.5:1 on white)", () => {
  assert.ok(CSS.includes('.rp .rp-tb.rp-cards td[data-l]:before{content:attr(data-l) " ";font-size:13px;color:#6B7580}'));
  assert.ok(CSS.includes('.rp .rp-tb.rp-l2 td.rp-h:before{content:attr(data-l) ": ";color:#6B7580}'));
  assert.ok(!/td\[data-l\]:before\{[^}]*#8E96A0|rp-l2 td\.rp-h:before\{[^}]*#8E96A0/.test(CSS));
});

test("reports#7 (same bug in our charts): one sale is 'sale', not 'sales'", OLD_CHARTS, () => {
  const sd = read("street/B10.json");
  const m = streetPage(sd, "heather-road", index).main;
  assert.ok(m.includes('title="Semi-detached: £226,000 from 1 sale"'));
  assert.ok(m.includes('title="Semi-detached: 1 sale, 11%"'));
  assert.ok(!/\b1 sales\b/.test(m));
});
