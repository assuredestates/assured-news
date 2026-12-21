import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { parsePlace, googleReviews } from "../src/reviews.js";
import { res, stubFetch } from "./helpers.mjs";

// Made-up scores only.
test("nothing shows below the minimum number of reviews", () => {
  assert.deepEqual(parsePlace({ rating: 5, userRatingCount: 2 }, 5), { none: true, why: "few", count: 2 });
  assert.deepEqual(parsePlace({}, 5), { none: true, why: "few", count: 0 });
  assert.deepEqual(parsePlace({ rating: 4.86, userRatingCount: 12, googleMapsUri: "https://maps.google.com/?cid=1" }, 5), { rating: 4.9, count: 12, url: "https://maps.google.com/?cid=1" });
  assert.equal(parsePlace({ rating: 4.5, userRatingCount: 9, googleMapsUri: "https://evil.example/" }, 5).url, "");
});

test("off without a key or a place id, and nothing is fetched", async () => {
  const log = stubFetch([]);
  assert.deepEqual(await googleReviews({ PLACE_ID: "ChIJabcdefghijk" }), { none: true, why: "off" });
  assert.deepEqual(await googleReviews({ PLACES_KEY: "k", PLACE_ID: "bad id!" }), { none: true, why: "off" });
  assert.equal(log.length, 0);
});

test("asks Google for three fields only, with the key in a header", async () => {
  const log = stubFetch([["places.googleapis.com", () => res(200, { rating: 4.7, userRatingCount: 31, googleMapsUri: "https://maps.google.com/?cid=9" })]]);
  const v = await googleReviews({ PLACES_KEY: "made-up", PLACE_ID: "ChIJabcdefghijk", REVIEWS_MIN: "10" });
  assert.deepEqual(v, { rating: 4.7, count: 31, url: "https://maps.google.com/?cid=9" });
  assert.equal(log[0].url, "https://places.googleapis.com/v1/places/ChIJabcdefghijk");
  assert.equal(log[0].headers["X-Goog-Api-Key"], "made-up");
  assert.equal(log[0].headers["X-Goog-FieldMask"], "rating,userRatingCount,googleMapsUri");
});

test("the route caches a score for 6 hours and a miss for 1 hour", async () => {
  stubFetch([["places.googleapis.com", () => res(200, { rating: 5, userRatingCount: 6 })]]);
  const r = await worker.fetch(new Request("https://assuredestates.co.uk/ae-data/reviews"), { PLACES_KEY: "k", PLACE_ID: "ChIJabcdefghijk" }, {});
  assert.equal(r.headers.get("cache-control"), "public, max-age=21600");
  const r2 = await worker.fetch(new Request("https://assuredestates.co.uk/ae-data/reviews"), {}, {});
  assert.equal(r2.headers.get("cache-control"), "public, max-age=3600");
});
