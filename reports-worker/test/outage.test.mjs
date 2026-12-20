// A separate file so this Worker instance starts with nothing remembered.
import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

test("worker answers 503, not a broken page, when the figures cannot be fetched", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("down", { status: 500 });
  try {
    const r = await worker.fetch(new Request("https://assuredestates.co.uk/house-prices/st4"), { SITE: { fetch: async () => new Response("x") } });
    assert.equal(r.status, 503);
    assert.equal(r.headers.get("retry-after"), "120");
    assert.equal(r.headers.get("x-robots-tag"), "noindex");
  } finally { globalThis.fetch = realFetch; }
});
