import test from "node:test";
import assert from "node:assert/strict";
import { suggest, resolve, listPostcode } from "../src/address.js";
import { res, stubFetch } from "./helpers.mjs";

test("suggestions: key in a header, postcode filter, short list", async () => {
  const log = stubFetch([["/autocomplete/addresses?", () => res(200, { result: { hits: [{ id: "paf_1", suggestion: "12 Test Street, Stoke-on-Trent, ST4" }, { id: "", suggestion: "x" }] }, code: 2000 })]]);
  const r = await suggest({ IDEAL_KEY: "ak_x" }, "12 test", "st4 9zz");
  assert.deepEqual(r.hits, [{ id: "paf_1", s: "12 Test Street, Stoke-on-Trent, ST4" }]);
  assert.equal(log[0].headers.authorization, "Bearer ak_x");
  assert.match(log[0].url, /query=12\+test/);
  assert.match(log[0].url, /postcode=ST49ZZ/);
  assert.doesNotMatch(log[0].url, /api_key/);
});

test("nothing typed, or no key: no call", async () => {
  const log = stubFetch([]);
  assert.deepEqual(await suggest({ IDEAL_KEY: "k" }, "1", ""), { hits: [] });
  assert.deepEqual(await suggest({}, "12 test street", ""), { hits: [] });
  assert.equal(log.length, 0);
});

test("resolve gives the lines, postcode and UPRN; refuses odd ids", async () => {
  stubFetch([["/autocomplete/addresses/paf_1/gbr", () => res(200, { code: 2000, result: { line_1: "12 Test Street", line_2: "", line_3: "", post_town: "STOKE-ON-TRENT", postcode: "ST4 9ZZ", uprn: "100001" } })]]);
  assert.deepEqual(await resolve({ IDEAL_KEY: "k" }, "paf_1"), { line1: "12 Test Street", line2: "", line3: "", town: "STOKE-ON-TRENT", postcode: "ST4 9ZZ", uprn: "100001" });
  assert.equal(await resolve({ IDEAL_KEY: "k" }, "../keys"), null);
});

test("postcode list: every address, sorted by house number, duplicates dropped, bad postcodes refused", async () => {
  const log = stubFetch([["/autocomplete/addresses?", () => res(200, { code: 2000, result: { hits: [
    { id: "paf_3", suggestion: "10 Test Street, Stoke-on-Trent, ST4" },
    { id: "paf_1", suggestion: "2 Test Street, Stoke-on-Trent, ST4" },
    { id: "paf_9", suggestion: "Rose Cottage, Test Street, Stoke-on-Trent, ST4" },
    { id: "paf_2", suggestion: "2 Test Street, Stoke-on-Trent, ST4" },
    { id: "paf_4", suggestion: "Flat 1, 4 Test Street, Stoke-on-Trent, ST4" },
  ] } })]]);
  const r = await listPostcode({ IDEAL_KEY: "k" }, "st4 9zz");
  assert.deepEqual(r.hits.map((h) => h.id), ["paf_4", "paf_1", "paf_3", "paf_9"]);
  assert.match(log[0].url, /limit=100/);
  assert.match(log[0].url, /postcode=ST49ZZ/);
  assert.deepEqual(await listPostcode({ IDEAL_KEY: "k" }, "ST4"), { hits: [], bad: true });
  assert.deepEqual(await listPostcode({}, "ST4 9ZZ"), { hits: [] });
});
