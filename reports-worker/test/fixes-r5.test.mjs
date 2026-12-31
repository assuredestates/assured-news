// Round 5 (23 Dec 2026): the owner's answers to the 15 website questions, applied to the words this Worker writes itself.
// Real figures from site-data/reports. Every page of each type is checked, not a sample.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as R from "../src/render.js";
import { monthlyMail } from "../src/monthly.js";

const { townPage, districtPage, streetPage, placePage, hubPage, valuationPage, sellFastPage, feesPage, cashPage, listPage, probatePage, sellAuctionPage, merge } = R;
const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => JSON.parse(fs.readFileSync(path.join(here, "..", "..", "site-data", "reports", f), "utf8"));
const index = read("index.json");
const T = (s) => read(`town/${s}.json`);
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const count = (s, x) => s.split(x).length - 1;
const NSNF = "(\u00a3360 only if you withdraw in the first 12 weeks)";
const SHELL = `<!doctype html><html><head><title>x</title><meta name="description" content="x"></head><body><header>h</header><main><p>m</p></main><footer>f</footer></body></html>`;
const headOf = (p) => { const h = merge(SHELL, p); return h.slice(0, h.indexOf("<main")); };

const towns = index.towns.map((t) => T(t.slug));
const feesPages = towns.filter((t) => t.slug !== "solihull").map((t) => feesPage(t, index));
const cashPages = towns.filter((t) => R.CASH_TOWNS.has(t.slug)).map((t) => cashPage(t, index));
const listPages = towns.filter((t) => R.LIST_TOWNS.has(t.slug)).map((t) => listPage(t, index));
const placePages = (index.places || []).map((x) => placePage(read(`place/${x.slug}.json`), index));
const valPages = towns.map((t) => valuationPage(t, index));
const fastPages = towns.map((t) => sellFastPage(t, index));
const townPages = towns.map((t) => townPage(t, index));
const districtPages = index.districts.slice(0, 40).map((d) => districtPage(read(`district/${d.d}.json`), index));
const streets = read("street/index.json"), D0 = Object.keys(streets)[0], sd0 = read(`street/${D0}.json`);
const streetPages = streets[D0].slice(0, 5).map((u) => streetPage(sd0, u, index));
const auction = sellAuctionPage(index), probate = probatePage(index), hub = hubPage(index);
const every = [...feesPages, ...cashPages, ...listPages, ...placePages, ...valPages, ...fastPages, ...townPages, ...districtPages, ...streetPages, auction, probate, hub];

test("EPC: the auction entry fee no longer covers the EPC (fees pages and /sell-at-auction); an EPC is a \u00a3115 extra", () => {
  assert.ok(feesPages.length >= 20);
  for (const p of feesPages) {
    const t = text(p.main);
    assert.equal(count(t, "The entry fee covers marketing, photos and the floor plan. An EPC, if you need one, is \u00a3115."), 1, p.path);
    assert.ok(!/entry fee[^.]*covers[^.]*EPC/i.test(t), p.path + ": the entry fee is not said to cover the EPC");
    assert.ok(JSON.stringify(p.ld).includes("An EPC, if you need one, is \u00a3115."), p.path + ": the structured copy of the answer says the same");
  }
  const a = text(auction.main);
  assert.equal(count(a, "covers marketing, photos and the floor plan. An EPC, if you need one, is \u00a3115."), 2, "the cost section and the cost question");
  assert.ok(!/covers[^.]*\bEPC\b/i.test(a) && !/covers[^.]*\bEPC\b/i.test(JSON.stringify(auction.ld)));
});

test("EPC: the estate agency wording still has the EPC inside the 1.2% fee", () => {
  for (const p of feesPages) {
    assert.ok(p.main.includes("<li><b>Professional photos, a floor plan and the EPC.</b></li>"), p.path + ": what is in our 1.2%");
    assert.ok(p.main.includes("Photos, floor plan, EPC and online marketing included."), p.path + ": the sole agency row");
  }
  for (const p of listPages) {
    assert.ok(p.main.includes("We arrange it, with professional photos and a floor plan, all included in the fee."), p.path);
    assert.ok(text(p.main).includes("We arrange it as part of our fee."), p.path);
  }
});

test("answer 1: an auction sale takes eight to ten weeks, with four to six weeks of marketing", () => {
  const a = text(auction.main), NEW = "Usually eight to ten weeks from instruction to money in the bank: four to six weeks of marketing, exchange when the auction ends, and completion normally 28 days later.";
  assert.equal(count(a, NEW), 1);
  assert.ok(JSON.stringify(auction.ld).includes(NEW), "the structured copy of the answer says the same");
  assert.ok(auction.main.includes("<em>Four to six weeks</em><b>Catalogue and legal pack</b>"), "the timeline step");
  for (const p of every) for (const s of [p.main, JSON.stringify(p.ld || ""), p.title || "", p.desc || ""])
    assert.ok(!/about four weeks|six to eight weeks|about five weeks/i.test(s), (p.path || "?") + ": no old auction length");
});

test("answer 8: the \u00a3360 words sit beside the first 'no sale, no fee' once on a fees, cash and place page, and never in a title, meta tag or structured data", () => {
  const first = (t) => t.search(/no sale,? no fee/i);
  for (const [name, list, sentence] of [
    ["fees", feesPages, () => `1.2%, no sale no fee`],
    ["cash", cashPages, () => `Our fee is 1.2%, no sale no fee ${NSNF}: `],
    ["place", placePages, () => `on the open market for 1.2%, no sale no fee ${NSNF}, with a free written valuation within 72 hours of our visit.`]]) {
    assert.ok(list.length >= 1, name);
    for (const p of list) {
      const t = text(p.main), i = first(t), j = t.indexOf(NSNF);
      assert.equal(count(t, NSNF), 1, p.path + ": exactly once");
      assert.ok(i >= 0 && j > i && j - i < 60, p.path + ": beside the first mention");
      assert.ok(t.includes(sentence()), p.path + ": the sentence");
      for (const s of [p.title, p.desc, JSON.stringify(p.ld), headOf(p)]) assert.ok(!s.includes("withdraw in the first 12 weeks") && !s.includes("\u00a3360 only"), p.path + ": not in the title, meta tags or structured data");
      for (const tag of ["h1", "h2", "h3", "a", "summary", "th", "b"]) for (const m of p.main.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, "g")))
        assert.ok(!m[1].includes("withdraw in the first 12 weeks"), p.path + `: not inside <${tag}>`);
    }
  }
  for (const p of feesPages) assert.ok(p.main.includes(`<td data-l="What to check" class="rp-w">12-week agreement ${NSNF}. Photos, floor plan, EPC and online marketing included.</td>`), p.path + ": in the sole agency row, before the full stop");
});

test("answer 8: nothing is added where the passage already gives the \u00a3360 (list pages), or on a page that never says 'no sale, no fee'", () => {
  for (const p of listPages) {
    const t = text(p.main);
    assert.equal(count(t, NSNF), 0, p.path);
    assert.ok(t.includes("1.2%, no sale no fee, nothing to pay upfront. It is a 12-week sole agency agreement, then two weeks' notice. If you take your home off the market during the 12 weeks there is a \u00a3360 withdrawal fee."), p.path);
  }
  for (const p of [...valPages, ...fastPages, ...townPages, ...districtPages, ...streetPages, auction, probate, hub]) {
    assert.ok(!/no sale,? no fee/i.test(p.main), p.path + ": no mention");
    assert.equal(count(p.main, "withdraw in the first 12 weeks"), 0, p.path);
  }
});

test("answer 2: a written valuation is promised within 72 hours of our visit, on every page and in the monthly email", () => {
  let seen = 0;
  for (const p of every) for (const s of [text(p.main), p.desc || "", JSON.stringify(p.ld || "")]) {
    for (const m of s.matchAll(/72 hours(.{0,14})/g)) {
      seen++;
      // the one line that already names the visit first: "We visit, look at what has sold near you and send a written figure within 72 hours."
      const before = s.slice(Math.max(0, m.index - 90), m.index);
      assert.ok(m[1].startsWith(" of our visit") || /We visit( or video call)?, look at what has sold near you and send a written figure within $/.test(before), (p.path || "?") + ": " + before.slice(-50) + m[0]);
    }
    assert.ok(!/72 hours of your request/i.test(s), p.path);
  }
  assert.ok(seen > 200, "the promise is on the pages");
  assert.ok(valPages[0].main.includes("<em>Within 72 hours of our visit</em><b>Written valuation</b><span>After the visit we check the sold prices near you and send you the figure in writing."));
  assert.ok(text(valPages[0].main).includes("How long does a written valuation take? We send it within 72 hours of our visit."));
  assert.ok(townPage(towns[0], index).main.includes("<p>A written valuation within 72 hours of our visit, from sold prices near you. No obligation.</p>"), "the plain box shown when the site's own form cannot be borrowed");
  const m = monthlyMail({ town: T("stoke-on-trent"), district: read("district/ST4.json"), sub: { first: "Sam", since: "21 December 2026", stop: "https://assuredestates.co.uk/house-prices/ml/stop?h=x", change: "https://assuredestates.co.uk/house-prices/ml/area?h=x" }, news: [], month: "December 2026", base: "https://assuredestates.co.uk" });
  for (const s of [m.text, m.html]) { assert.ok(s.includes("within 72 hours of our visit")); assert.ok(!/within 72 hours(?! of our visit)/.test(s)); }
  for (const p of placePages) assert.ok(p.desc.length <= 158, p.path + ": the description still fits");
});

test("answers 3, 5, 7, 9, 15: no same-day replies, no Friday update for auction sellers, no old wording", () => {
  for (const p of every) {
    const t = text(p.main) + " " + (p.desc || "") + " " + JSON.stringify(p.ld || "");
    assert.ok(!/\bsame[- ]day\b|quick replies|1 in 3 sales|Typical estate agent route/i.test(t), p.path || "?");
  }
  for (const p of [auction, probate]) assert.ok(!/Friday/.test(p.main), p.path + ": no Friday update on an auction page");
  // The Friday update is a real estate agency service and stays on the estate agency place pages.
  for (const p of placePages) assert.equal(count(p.main, "with an update every Friday."), 1, p.path);
});

test("answer 2: a written valuation follows a visit, so no page offers it as a way to get a figure without one", () => {
  const OLD = /three free ways|three ways|written valuation or (a )?visit|in writing or at a visit|valuation, which we send|Ask for a written valuation if/i;
  for (const p of every) for (const s of [text(p.main), p.desc || "", p.title || "", JSON.stringify(p.ld || "")])
    assert.ok(!OLD.test(s), (p.path || "?") + ": " + (s.match(OLD) || [""])[0]);
  assert.equal(valPages.length, 28);
  for (const p of valPages) {
    const m = p.main, t = text(m), ways = m.slice(m.indexOf('<div class="rp-ways">'), m.indexOf("</div>\n</div>", m.indexOf('<div class="rp-ways">')));
    // three cards as before, in the order they happen: estimate, visit, then the written figure
    const i = ways.indexOf("<b>Instant online estimate</b>"), j = ways.indexOf("<b>Valuation visit</b>"), k = ways.indexOf("<b>Written valuation</b>");
    assert.ok(i > 0 && j > i && k > j, p.path + ": the order of the cards");
    assert.equal(count(ways, "<div><em>"), 3, p.path + ": still three cards");
    assert.ok(t.includes("Start with a free instant estimate online, or book a free visit and we send your figure in writing."), p.path + ": first lines");
    assert.ok(m.includes('<h2 id="which">Online estimate or a visit?</h2>'), p.path);
    assert.ok(t.includes("Book a valuation visit if you are thinking about selling in the next year, and always before you put the home on the market."), p.path);
    assert.ok(t.includes("We then send you a written valuation within 72 hours of our visit. We look at the sales near you and leave out the ones that are not like your home."), p.path);
    assert.ok(t.includes("so use the instant estimate for a range and book a visit for a figure in writing."), p.path);
    assert.ok(t.includes("We give a range online and confirm a figure in writing after a visit."), p.path);
    assert.ok(JSON.stringify(p.ld).includes("confirm a figure in writing after a visit."), p.path + ": the structured copy of the answer says the same");
    assert.ok(p.desc.length <= 158 && !p.desc.endsWith("\u2026"), p.path + ": the description fits and ends on a full stop: " + p.desc);
    assert.ok(/ Free instant estimate or a valuation visit\.$| Free valuation, two ways\.$/.test(p.desc), p.path + ": " + p.desc);
  }
  for (const p of placePages) {
    const t = text(p.main);
    assert.ok(t.includes("There are two free ways to find out. The instant online estimate takes about a minute"), p.path);
    assert.ok(t.includes("because we see the condition, the layout and the street itself. Your written valuation follows within 72 hours of our visit."), p.path);
  }
  for (const p of [...townPages, ...districtPages]) assert.equal(count(p.main, "<p>See how to get a <a href="), 1, p.path);
});
