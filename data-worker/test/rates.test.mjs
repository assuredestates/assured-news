import test from "node:test";
import assert from "node:assert/strict";
import { parseBoeCsv, summarise, getRates, boeUrl, newest, copyUrl } from "../src/rates.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// The shape of the Bank of England database's CSV (CSVF=TN). Figures made up.
const CSV = `DATE,IUDBEDR,IUMBV34,IUMBV37,IUMBV42,IUM2WTL,IUMTLMV
31 Oct 2026,3.75,4.11,4.05,4.25,4.9,6.6
03 Nov 2026,3.75,,,,,
05 Nov 2026,4,,,,,
06 Nov 2026,4,,,,,
30 Nov 2026,4,4.33,4.29,4.41,5.02,6.73
17 Dec 2026,4,,,,,
18 Dec 2026,4,,,,,
`;

test("reads the Bank of England CSV", () => {
  const s = parseBoeCsv(CSV);
  assert.deepEqual(s.IUDBEDR[0], ["2026-10-31", 3.75]);
  assert.equal(s.IUMBV34.length, 2);
  assert.deepEqual(s.IUMBV42.at(-1), ["2026-11-30", 4.41]);
});

test("works out the rate, when it was set, the next decision and the fixed rates", () => {
  const r = summarise(parseBoeCsv(CSV), "2026-12-21");
  assert.equal(r.bank.rate, 4);
  assert.equal(r.bank.since, "2026-11-05");
  assert.equal(r.bank.prev, 3.75);
  assert.equal(r.bank.next, "2027-02-04");
  assert.deepEqual(r.fix2, { rate: 4.33, month: "2026-11" });
  assert.deepEqual(r.fix5, { rate: 4.41, month: "2026-11" });
  assert.deepEqual(r.fix3, { rate: 4.29, month: "2026-11" });
  assert.deepEqual(r.fix2s, { rate: 5.02, month: "2026-11" });
  assert.deepEqual(r.svr, { rate: 6.73, month: "2026-11" });
});

test("rubbish in, nothing out", () => {
  assert.equal(parseBoeCsv("<html>blocked</html>"), null);
  assert.equal(summarise(null), null);
});

test("fetches once, then serves from KV; keeps old figures if the Bank cannot be reached", async () => {
  const env = { AD: kv() };
  const log = stubFetch([["bankofengland.co.uk", () => res(200, CSV, "text/csv")]]);
  const a = await getRates(env);
  assert.equal(a.bank.rate, 4);
  const boe = () => log.filter((x) => x.url.includes("bankofengland"));
  assert.equal(boe().length, 1);
  assert.match(boe()[0].url, /SeriesCodes=IUDBEDR,IUMBV34,IUMBV37,IUMBV42,IUM2WTL,IUMTLMV/);
  assert.equal(log.length, 2, "the Bank and the repo copy, once each");
  await getRates(env);
  assert.equal(log.length, 2, "second call from KV");
  // Make the stored copy 7 hours old and the Bank unreachable: the old figures are still served.
  const rec = JSON.parse(env.AD.m.get("rates")); rec.at -= 7 * 3600000; env.AD.m.set("rates", JSON.stringify(rec));
  stubFetch([["bankofengland.co.uk", () => res(403, "no")]]);
  const b = await getRates(env, { waitUntil: (p) => p });
  assert.equal(b.bank.rate, 4);
  // 50 days old and unreachable: nothing rather than an old rate.
  rec.at -= 50 * 86400000; env.AD.m.set("rates", JSON.stringify(rec));
  assert.equal(await getRates(env), null);
});

test("asks for three years of figures, up to today's date so no old copy is served", () => {
  const u = boeUrl(new Date("2026-12-21T15:00:00Z"));
  assert.match(u, /Datefrom=01\/Jan\/2023/);
  assert.match(u, /Dateto=21\/Dec\/2026&/);
  assert.match(boeUrl(new Date("2027-03-05T00:10:00Z")), /Dateto=05\/Mar\/2027&/);
});

test("a record from before the extra rates is refreshed at once", async () => {
  const old = { bank: { rate: 4, since: "2026-11-05", prev: 3.75, asOf: "2026-12-03", next: "2027-02-04" }, fix2: { rate: 5.39, month: "2026-10" }, fix5: { rate: 5.19, month: "2026-10" } };
  const env = { AD: kv() };
  env.AD.m.set("rates", JSON.stringify({ at: Date.now(), v: old }));
  const log = stubFetch([["bankofengland.co.uk", () => res(200, CSV, "text/csv")]]);
  const r = await getRates(env);
  assert.equal(log.filter((x) => x.url.includes("bankofengland")).length, 1);
  assert.equal(r.bank.asOf, "2026-12-18");
  assert.deepEqual(r.svr, { rate: 6.73, month: "2026-11" });
});

test("uses the repo copy when the Bank gives the Worker an old copy or nothing", async () => {
  const OLD = CSV.split("\n").slice(0, 5).join("\n"); // Bank Rate figures end 6 Nov, mortgage figures October
  const series = parseBoeCsv(CSV);
  const env = { AD: kv(), DATA_URL: "https://data.example/site-data/" };
  assert.equal(copyUrl(env), "https://data.example/site-data/rates/boe.json");
  stubFetch([["bankofengland.co.uk", () => res(200, OLD, "text/csv")], ["data.example/site-data/rates/boe.json", () => res(200, { built: "2026-12-21T17:00:00Z", series })]]);
  const r = await getRates(env);
  assert.equal(r.bank.asOf, "2026-12-18");
  assert.equal(r.fix5.month, "2026-11");
  stubFetch([["bankofengland.co.uk", () => res(403, "no")], ["data.example/site-data/rates/boe.json", () => res(200, { series })]]);
  assert.equal((await getRates({ AD: kv(), DATA_URL: "https://data.example/site-data" })).svr.rate, 6.73);
});

test("newest: later Bank Rate day wins, then later mortgage month", () => {
  const a = { bank: { asOf: "2026-12-18" }, fix5: { month: "2026-10" } }, b = { bank: { asOf: "2026-12-18" }, fix5: { month: "2026-11" } }, c = { bank: { asOf: "2026-12-03" }, fix5: { month: "2026-11" } };
  assert.equal(newest(a, b), b);
  assert.equal(newest(c, a), a);
  assert.equal(newest(null, c), c);
  assert.equal(newest(null, null), null);
});
