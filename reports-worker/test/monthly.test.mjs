import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { monthlyMail, districtOf } from "../src/monthly.js";

const read = (p) => JSON.parse(readFileSync(new URL("../../" + p, import.meta.url), "utf8"));
const base = "https://assuredestates.co.uk";
const sub = { first: "Sam", since: "21 December 2026", stop: base + "/house-prices/ml/stop?h=x", change: base + "/house-prices/ml/area?h=x" };

test("builds a town + postcode email with the real figures", () => {
  const m = monthlyMail({ town: read("site-data/reports/town/stoke-on-trent.json"), district: read("site-data/reports/district/ST4.json"), sub, news: [], month: "December 2026", base });
  assert.equal(m.subject, "Stoke-on-Trent house prices: December 2026");
  assert.match(m.text, /middle price £165,000, up 3\.1%/);
  assert.match(m.text, /ST4 \(Stoke and Trent Vale\): middle price £170,000, up 5\.9%/);
  assert.match(m.html, /utm_source=monthly-email/);
  assert.ok(m.html.includes(sub.stop) && m.text.includes(sub.stop), "unsubscribe link in both versions");
  assert.match(m.text, /company number 17612381/);
  assert.match(m.text, /Open Government Licence v3\.0/);
});

test("works with only a town, and without a first name", () => {
  const m = monthlyMail({ town: read("site-data/reports/town/birmingham.json"), district: null, sub: { ...sub, first: "" }, news: [], month: "December 2026", base });
  assert.match(m.text, /^Birmingham house prices: December 2026\n\nHello,\n/);
  assert.doesNotMatch(m.html, /Your postcode area/);
});

test("escapes the name and keeps to the site's wording rules", () => {
  const m = monthlyMail({ town: read("site-data/reports/town/stoke-on-trent.json"), district: read("site-data/reports/district/ST4.json"), sub: { ...sub, first: "<b>Sam</b>" }, news: [], month: "December 2026", base });
  assert.ok(!m.html.includes("<b>Sam</b>") && m.html.includes("&lt;b&gt;Sam&lt;/b&gt;"));
  for (const bad of [/honest/i, /genuine/i, /real person/i, /we reply/i, /launching soon/i, /one working day/i, /West Midlands/, /no referral/i, /buyers pay nothing/i])
    assert.doesNotMatch(m.text + m.html, bad, String(bad));
  assert.match(m.text, /within 72 hours/);
  assert.match(m.text, /around mid 2027/);
});

test("postcode district", () => {
  assert.equal(districtOf("st4 7lp"), "ST4");
  assert.equal(districtOf("B13 9AB"), "B13");
  assert.equal(districtOf("nonsense"), null);
});
