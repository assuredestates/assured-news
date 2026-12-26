import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { ofstedText, ofstedBucket, schoolSummary, topicPage, sitemapXml, TOPICS, shownTopics } from "../src/topics.js";
import { kv, res } from "./helpers.mjs";

// All figures here are made up.
const FRAME = '<html><head><title>Glossary</title><meta name="description" content="old"><link rel="canonical" href="https://assuredestates.co.uk/glossary"><script type="application/ld+json">{"@type":"DefinedTermSet"}</script></head><body><header>H</header><main id="po2-main"><h1>Property glossary</h1></main><footer>F</footer></body></html>';
const SCH = { built: "2026-12-21", towns: [{ slug: "testtown", name: "Testtown", count: { primary: 2, secondary: 3, special: 1, nursery: 0 },
  sec: [{ n: "Alpha High", u: 1, p: "S", t: "Academy", a: "11-18", pu: 900, o: { od: "2023-01-01", oe: "Good" } },
    { n: "Beta School", u: 2, p: "S", t: "Council", a: "11-16", pu: 600, o: { od: "2022-01-01", oe: "Outstanding" } },
    { n: "Gamma Academy", u: 3, p: "S", t: "Academy", a: "11-16", pu: 500, o: { rc: "2026-03-01", g: { a: "Expected standard", b: "Strong standard" } } }],
  special: [{ n: "Delta School", u: 4, t: "Special", a: "3-19" }] }] };
const TOWNS = { built: "2026-12-21", towns: [{ slug: "testtown", name: "Testtown", rail: [{ n: "Testtown Central", mi: 0.4 }], tram: [], crime: { month: "2026-10", n: 120, cats: [["Shoplifting", 40]], prevMonth: "2025-10", prev: 100 } }] };
const PRI = { built: "2026-12-21", name: "Testtown", schools: [{ n: "Small Primary", u: 9, p: "P", t: "Council", a: "4-11", pu: 200 }] };

const CT = { year: "2030 to 2031", src: "https://www.gov.uk/example", england: { d: 2000, prev: 1900 },
  la: { Lichfield: { b: [1000, 1166.67, 1333.33, 1500, 1833.33, 2166.67, 2500, 3000], prev: 1400 }, Tamworth: { b: [900, 1050, 1200, 1350, 1650, 1950, 2250, 2700], prev: null } } };

function env(on = "topics") {
  return { AD_ON: on, AD: kv(), DATA_URL: "https://data.test",
    SITE: { fetch: async () => new Response(FRAME, { headers: { "content-type": "text/html" } }) } };
}
function data(url) {
  if (url.endsWith("/topics/schools.json")) return res(200, SCH);
  if (url.endsWith("/topics/towns.json")) return res(200, TOWNS);
  if (url.endsWith("/topics/primary/testtown.json")) return res(200, PRI);
  if (url.endsWith("/topics/ctax.json")) return res(200, CT);
  if (url.endsWith("/area/connect.json")) return res(200, CN);
  return res(404, {});
}

test("Ofsted wording and buckets match the area pages", () => {
  assert.equal(ofstedText({ o: { od: "2023-01-01", oe: "Good" } }), "Good (2023)");
  assert.match(ofstedText({ o: { rc: "2026-03-01", g: { a: "Expected standard", b: "Strong standard" } } }), /^Report card Mar 2026: 1 Strong, 1 Expected$/);
  assert.equal(ofstedText({}), "Not inspected yet");
  assert.equal(ofstedBucket({ o: { rc: "2026-03-01", od: "2020-01-01", oe: "Good" } }), "rc");
  assert.deepEqual(schoolSummary(SCH.towns[0]), { good: 2, graded: 2, outstanding: 1, rc: 1 });
  assert.equal(ofstedBucket({ o: { od: "2025-03-01", qe: "Good" } }), "Good");
  assert.equal(ofstedBucket({ o: { ud: "2023-05-01", uo: "School remains Good" } }), "Good");
});

test("schools page builds inside the frame with a section per town and links down to the town report", async () => {
  const p = await topicPage(env(), {}, "/local-data/schools", data);
  assert.equal(p.status, 200);
  assert.ok(p.main.includes('id="testtown"') && p.main.includes("Alpha High") && p.main.includes('href="/house-prices/testtown"'));
  assert.ok(p.main.includes("provider/ELS/1") && p.main.includes("Show the 2 primary schools in Testtown"));
  assert.equal(p.main.includes("Small Primary"), false);
});

test("topic routes: off switch, trailing slash, unknown topic, sitemap and primary schools", async () => {
  globalThis.fetch = async (u) => data(String(u));
  let r = await worker.fetch(new Request("https://assuredestates.co.uk/local-data/schools"), env("rates"), {});
  assert.equal(r.status, 302);
  r = await worker.fetch(new Request("https://assuredestates.co.uk/local-data/schools/"), env(), {});
  assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "https://assuredestates.co.uk/local-data/schools");
  r = await worker.fetch(new Request("https://assuredestates.co.uk/local-data/nothing"), env(), {});
  assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "https://assuredestates.co.uk/local-data");
  r = await worker.fetch(new Request("https://assuredestates.co.uk/local-data/stations"), env(), { waitUntil() {} });
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.ok(html.includes("<header>H</header>") && html.includes("Testtown Central") && html.includes('<link rel="canonical" href="https://assuredestates.co.uk/local-data/stations">'));
  assert.ok(html.includes("BreadcrumbList") && !html.includes("DefinedTermSet"));
  r = await worker.fetch(new Request("https://assuredestates.co.uk/local-data/sitemap.xml"), env(), {});
  const xml = await r.text();
  assert.equal((xml.match(/<loc>/g) || []).length, TOPICS.filter((t) => !t.part).length + 1);
  assert.ok(!xml.includes("broadband-and-mobile"));
  r = await worker.fetch(new Request("https://assuredestates.co.uk/ae-data/topic/primary?t=testtown"), env(), {});
  assert.ok((await r.json()).html.includes("Small Primary"));
  r = await worker.fetch(new Request("https://assuredestates.co.uk/ae-data/topic/primary?t=../x"), env(), {});
  assert.equal(r.status, 404);
});

test("sitemap lists the hub and every topic", () => {
  const x = sitemapXml("2026-12-21");
  assert.ok(x.includes("<loc>https://assuredestates.co.uk/local-data</loc><lastmod>2026-12-21</lastmod>"));
  for (const t of TOPICS) assert.ok(x.includes("/local-data/" + t.slug + "</loc>"));
});

const CN = { url: "https://ofcom.test/downloads", date: "2030-07", england: { sf: 98.4, u100: 91.6, ff: 84.6, gig: 90.9, nod: 0.1, g4all: 90.4, g4any: 99.7, g5any: 99.2, g5all: 68.8, vall: 91.6 },
  la: { E1: { n: "Lichfield", p: 1, sf: 98, u100: 91.2, ff: 81.4, gig: 90.1, nod: 0, g4all: 76.6, g4any: 99.5, g5any: 100, g5all: 56.8, vall: 79.5 },
        E2: { n: "Tamworth", p: 1, sf: 99.8, u100: 99, ff: 93, gig: 98.9, nod: 0, g4all: 97, g4any: 100, g5any: 100, g5all: 96.7, vall: 98.7 } } };

test("broadband and mobile page: hidden until its part is on, then council rows with England", async () => {
  globalThis.fetch = async (u) => data(String(u));
  assert.ok(!shownTopics(env()).some((t) => t.slug === "broadband-and-mobile"));
  assert.ok(shownTopics(env("topics,connect")).some((t) => t.slug === "broadband-and-mobile"));
  let r = await worker.fetch(new Request("https://assuredestates.co.uk/local-data/broadband-and-mobile"), env(), {});
  assert.equal(r.status, 301);
  r = await worker.fetch(new Request("https://assuredestates.co.uk/local-data/sitemap.xml"), env("topics,connect"), {});
  assert.ok((await r.text()).includes("/local-data/broadband-and-mobile</loc>"));
  const p = await topicPage(env("topics,connect"), {}, "/local-data/broadband-and-mobile", async (u) => data(String(u)));
  assert.equal(p.status, 200);
  assert.match(p.main, /Most full fibre: <b>Tamworth<\/b> \(93% of homes\)\. Least: <b>Lichfield<\/b> \(81%\)/);
  assert.match(p.main, /July 2030/);
  assert.match(p.main, /<tr class="tp-eng"><td>England<\/td><td data-l="Full fibre">85%<\/td>/);
  assert.match(p.main, /<td data-l="5G outdoors">100%<\/td>/);
  assert.match(p.main, /<td data-l="4G indoors, all networks">over 99%|<td data-l="Superfast, 30 Mbps\+">over 99%/);
  const hub = await topicPage(env("topics,connect"), {}, "/local-data", async (u) => data(String(u)));
  assert.ok(hub.main.includes('href="/local-data/broadband-and-mobile"'));
  assert.ok(p.main.includes('<li><a href="/local-data/council-tax">'));
  const hub0 = await topicPage(env(), {}, "/local-data", async (u) => data(String(u)));
  assert.ok(!hub0.main.includes("broadband-and-mobile"));
  const ct0 = await topicPage(env(), {}, "/local-data/council-tax", async (u) => data(String(u)));
  assert.ok(!ct0.main.includes("broadband-and-mobile"));
  const ct1 = await topicPage(env("topics,connect"), {}, "/local-data/council-tax", async (u) => data(String(u)));
  assert.ok(ct1.main.includes('<li><a href="/local-data/broadband-and-mobile">Broadband and mobile signal</a></li>'));
});

test("council tax page: bands A to H per council, Band D change, lowest and highest, source", async () => {
  const p = await topicPage(env(), {}, "/local-data/council-tax", async (u) => data(String(u)));
  assert.equal(p.status, 200);
  assert.match(p.main, /<h1>Council tax by council area<\/h1>/);
  assert.match(p.main, /Council tax for 2030 to 2031/);
  assert.match(p.main, /Lowest Band D: <b>Tamworth<\/b> \(£1,350\)\. Highest: <b>Lichfield<\/b> \(£1,500\)/);
  assert.match(p.main, /average Band D across England is £2,000, up 5\.3% on last year/);
  assert.match(p.main, /<td>Lichfield<small>Band D up 7\.1%<\/small><\/td><td data-l="A">£1,000<\/td><td data-l="B">£1,167<\/td>/);
  assert.match(p.main, /<td data-l="D" class="tp-d">£1,500<\/td>/);
  assert.match(p.main, /<td>Tamworth<\/td>/);
  assert.match(p.main, /id="staffordshire"/);
  assert.doesNotMatch(p.main, /id="shropshire"/);
  assert.match(p.main, /Table 9/);
  const hub = await topicPage(env(), {}, "/local-data", async (u) => data(String(u)));
  assert.match(hub.main, /<b>£1,350<\/b><span>lowest Band D bill, in Tamworth, 2030 to 2031<\/span>/);
  assert.match(hub.main, /<li><b>2<\/b><span>council areas, every band A to H<\/span><\/li>/);
  // The hub keeps one h1 (in the photo band) and a p.lede, which the postcode checker is placed after.
  assert.equal((hub.main.match(/<h1/g) || []).length, 1);
  assert.match(hub.main, /<p class="lede">/);
  assert.ok(!hub.main.includes("More local facts"));
});
