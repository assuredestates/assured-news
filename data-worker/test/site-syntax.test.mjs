import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// The page script is shipped as text, so the bundler never parses it: check it is valid JavaScript.
test("site.js: the page script parses", () => {
  const src = readFileSync(new URL("../src/site.browser.js", import.meta.url), "utf8");
  assert.doesNotThrow(() => new Function(src));
});
