import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { kv, res, stubFetch } from "./helpers.mjs";

const req = (path, h = {}) => new Request("https://assuredestates.co.uk" + path, { headers: h });

test("site.js carries the switched-on parts", async () => {
  const r = await worker.fetch(req("/ae-data/site.js"), { AD_ON: "rates, epc,nonsense" }, {});
  const t = await r.text();
  assert.match(r.headers.get("content-type"), /javascript/);
  assert.ok(t.startsWith('window.__aeDataOn=["rates","epc"];window.__aeBook="";'));
  const t2 = await (await worker.fetch(req("/ae-data/site.js"), { AD_ON: "planning,transport" }, {})).text();
  assert.ok(t2.startsWith('window.__aeDataOn=["planning","transport"];'));
  assert.ok(t.includes("__aeData"));
});

test("site.js only passes on a Google booking page link", async () => {
  const get = async (env) => (await (await worker.fetch(req("/ae-data/site.js"), env, {})).text()).split("\n")[0];
  assert.ok((await get({ AD_ON: "book", BOOK_URL: " https://calendar.app.google/AbC123 " })).includes('window.__aeBook="https://calendar.app.google/AbC123";'));
  assert.ok((await get({ AD_ON: "book", BOOK_URL: "https://calendar.google.com/calendar/appointments/schedules/x" })).includes("calendar.google.com"));
  assert.ok((await get({ AD_ON: "book", BOOK_URL: "https://evil.example/calendar.app.google/" })).includes('window.__aeBook="";'));
  assert.ok((await get({ AD_ON: "book" })).includes('window.__aeBook="";'));
});

test("health says true/false only", async () => {
  const r = await worker.fetch(req("/ae-data/health"), { EPC_TOKEN: "secret-value", AD: kv() }, {});
  const t = await r.text();
  assert.equal(t.includes("secret-value"), false);
  assert.deepEqual(JSON.parse(t), { on: [], epc: true, ofcom: false, ideal: false, pd: false, ch: false, places: false, ocm: false, kv: true, bbpc: false });
});

test("lookups refuse other sites' pages", async () => {
  stubFetch([]);
  for (const p of ["/ae-data/address/find?q=12+test", "/ae-data/address/get?id=paf_1", "/ae-data/epc/home?pc=ST4+9ZZ&a=1", "/ae-data/ctax/home?pc=ST4+9ZZ&a=1"]) {
    const r = await worker.fetch(req(p, { "sec-fetch-site": "cross-site" }), { IDEAL_KEY: "k", EPC_TOKEN: "t" }, {});
    assert.equal(r.status, 403, p);
  }
});

test("street and broadband check their inputs", async () => {
  stubFetch([]);
  assert.equal((await worker.fetch(req("/ae-data/epc/street?d=../&s=x"), {}, {})).status, 400);
  assert.equal((await worker.fetch(req("/ae-data/broadband?p=/about"), {}, {})).status, 404);
  assert.equal((await worker.fetch(req("/ae-data/planning/street?d=ST4&s=../x"), {}, {})).status, 400);
  assert.equal((await worker.fetch(req("/ae-data/transport/street?d=../&s=x"), {}, {})).status, 400);
  assert.equal((await worker.fetch(req("/ae-data/transport?p=/about"), {}, {})).status, 404);
  assert.equal((await worker.fetch(req("/ae-data/nothing"), {}, {})).status, 404);
  assert.equal((await worker.fetch(new Request("https://assuredestates.co.uk/ae-data/rates.json", { method: "POST" }), {}, {})).status, 405);
});

test("rates: empty object when the Bank cannot be reached and nothing is stored", async () => {
  stubFetch([["bankofengland", () => res(503, "x")]]);
  const r = await worker.fetch(req("/ae-data/rates.json"), { AD: kv() }, {});
  assert.deepEqual(await r.json(), {});
});
