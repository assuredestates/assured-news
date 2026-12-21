import test from "node:test";
import assert from "node:assert/strict";
import { parseBoeCsv, summarise, getRates, boeUrl } from "../src/rates.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// The shape of the Bank of England database's CSV (CSVF=TN). Figures made up.
const CSV = `DATE,IUDBEDR,IUMBV34,IUMBV42
31 Oct 2026,3.75,4.11,4.25
03 Nov 2026,3.75,,
05 Nov 2026,4,,
06 Nov 2026,4,,
30 Nov 2026,4,4.33,4.41
17 Dec 2026,4,,
18 Dec 2026,4,,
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
  assert.equal(log.length, 1);
  assert.match(log[0].url, /SeriesCodes=IUDBEDR,IUMBV34,IUMBV42/);
  await getRates(env);
  assert.equal(log.length, 1, "second call from KV");
  // Make the stored copy 7 hours old and the Bank unreachable: the old figures are still served.
  const rec = JSON.parse(env.AD.m.get("rates")); rec.at -= 7 * 3600000; env.AD.m.set("rates", JSON.stringify(rec));
  stubFetch([["bankofengland.co.uk", () => res(403, "no")]]);
  const b = await getRates(env, { waitUntil: (p) => p });
  assert.equal(b.bank.rate, 4);
  // 50 days old and unreachable: nothing rather than an old rate.
  rec.at -= 50 * 86400000; env.AD.m.set("rates", JSON.stringify(rec));
  assert.equal(await getRates(env), null);
});

test("asks for three years of figures", () => {
  assert.match(boeUrl(new Date("2026-12-21")), /Datefrom=01\/Jan\/2023/);
});
