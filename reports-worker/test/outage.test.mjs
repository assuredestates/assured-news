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
    // The main site's own town pages have the same kind of address as the neighbourhood pages. They must never
    // depend on these figures: with no index to say otherwise, the request goes straight to the main site.
    const site = { SITE: { fetch: async (req) => new Response("MAIN " + new URL(req.url).pathname) } };
    const town = await worker.fetch(new Request("https://assuredestates.co.uk/estate-agents-stoke-on-trent"), site);
    assert.equal(town.status, 200); assert.equal(await town.text(), "MAIN /estate-agents-stoke-on-trent");
    const lost = { SITE: { fetch: async () => new Response("no such page", { status: 404 }) } };
    const place = await worker.fetch(new Request("https://assuredestates.co.uk/estate-agents-hanley"), lost);
    assert.equal(place.status, 503, "a neighbourhood page says try again, never not found");
    assert.equal(place.headers.get("retry-after"), "120");
  } finally { globalThis.fetch = realFetch; }
});
