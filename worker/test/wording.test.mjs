// Page wording on /news (lead's decision D21, 23 Dec 2026): the Worker's own page text says "Staffordshire and the
// Midlands" (not "the West Midlands") and "straightforward advice" (house style: never "honest"). Only the page
// template text changed: what a published edition or guide says (stored in D1) is shown exactly as written.
// Run from worker/: npm test   (Node 22 or later; uses node:sqlite)
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/index.js";

const B = "https://assuredestates.co.uk";
const db = new DatabaseSync(":memory:");
const DB = { prepare: (sql) => { let args = []; const st = {
  bind: (...a) => { args = a; return st; },
  run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  first: async () => db.prepare(sql).get(...args) || null,
  all: async () => ({ results: db.prepare(sql).all(...args) }) }; return st; } };
globalThis.fetch = async () => new Response("{}", { status: 404 });
const env = { DB, NEWS_KEY: "k1", SITE_ORIGIN: B, FEED_URL: "" };
const ctx = { waitUntil() {} };
const get = async (p) => { const r = await worker.fetch(new Request(B + p), env, ctx); return { status: r.status, text: await r.text() }; };

// Stored article text that mentions the West Midlands region and the word "honest": shown as written.
const STORED = "Sold prices in the West Midlands rose 1.2% in a year, an honest sign of steady demand.";
const art = (title, area) => ({ title, description: "A local guide.", summary: STORED, ...(area ? { area } : {}),
  sections: [{ heading: "Prices", blocks: [{ p: STORED }] }], sources: [{ name: "HM Land Registry", url: "https://www.gov.uk/", date: "2026-12-01" }] });
const put = (slug, a, at) => db.prepare("INSERT INTO nw_articles (slug, data, status, published_at, created_at, updated_at) VALUES (?, ?, 'published', ?, ?, ?)")
  .run(slug, JSON.stringify(a), at, at, at);
const NEW = "Staffordshire and the Midlands";
const outsideStored = (t) => t.split(STORED).join("");

test("setup: the tables exist and two published guides (one with no area of its own)", async () => {
  assert.equal((await get("/news")).status, 200); // creates the tables
  const now = Date.now();
  put("selling-in-the-area", art("Selling in the area", ""), now - 1000);
  put("selling-in-walsall", art("Selling in Walsall", "West Midlands"), now);
});

test("/news: hero and description say Staffordshire and the Midlands", async () => {
  const { status, text } = await get("/news");
  assert.equal(status, 200);
  assert.ok(text.includes(`explain what it means if you're selling in ${NEW}.</p>`));
  assert.ok(text.includes(`what they mean for sellers in ${NEW}.`));
  assert.equal(/West Midlands/.test(outsideStored(text).replace(/<span class="nw-k">West Midlands<\/span>/g, "")), false);
  assert.equal(/honest/i.test(outsideStored(text)), false);
});

test("/news/guides: straightforward advice, Staffordshire and the Midlands in the label, title and description", async () => {
  const { status, text } = await get("/news/guides");
  assert.equal(status, 200);
  assert.ok(text.includes(`<span class="nw-k">${NEW}</span><h1>Local property guides</h1>`));
  assert.ok(text.includes("and straightforward advice on timing and costs."));
  assert.ok(text.includes(`Local property guides for ${NEW} | Assured Estates`));
  assert.ok(text.includes(`across ${NEW}: prices, timings, costs and checks.`));
  assert.equal(/honest/i.test(outsideStored(text)), false);
  // the only "West Midlands" left is the stored area of one guide, shown on its card
  assert.equal(outsideStored(text).split("West Midlands").length - 1, 1);
  assert.ok(text.includes('<span class="nw-k">West Midlands</span><b>Selling in Walsall</b>'));
});

test("a guide with no area of its own: the label and the selling box name Staffordshire and the Midlands", async () => {
  const { status, text } = await get("/news/selling-in-the-area");
  assert.equal(status, 200);
  assert.ok(text.includes(`Local guide · ${NEW}</span>`));
  assert.ok(text.includes("Selling in Staffordshire or the Midlands?"));
  assert.equal(/West Midlands|honest/i.test(outsideStored(text)), false);
});

test("stored article text and a guide's own area are shown exactly as written (never rewritten)", async () => {
  const { text } = await get("/news/selling-in-walsall");
  assert.ok(text.includes(`<p>${STORED}</p>`));
  assert.ok(text.includes("Local guide · West Midlands</span>"));
  assert.ok(text.includes("Selling in West Midlands?"));
});

test("the RSS feed describes the news as for Staffordshire and the Midlands", async () => {
  const { status, text } = await get("/news/feed.xml");
  assert.equal(status, 200);
  assert.ok(text.includes(`<description>Weekly UK property news and local selling guides for ${NEW}.</description>`));
});
