// Privacy wording on the report pages (22 Dec 2026): W21, the note beside map and Street View buttons, W20, the
// small print of the enquiry form borrowed from the main site, and the news-v3 wording id for the new W8 tick box
// (lead's decisions D4 and D5, 23 Dec). Run: node --test test/privacy.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { townPage, districtPage, streetPage, valuationPage, placePage, merge, formCard, formSmallPrint, GM_NOTE, FORM_SMALL } from "../src/render.js";
import { WORDING, clean, add, seal, hashOf } from "../src/mlist.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(here, "..", "..", "site-data", "reports");
const read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));
const index = read("index.json");
const B = "https://assuredestates.co.uk";
const KEY = { mapKey: "MAPKEY" };
const streets = read("street/index.json");
const firstD = Object.keys(streets)[0];
const build = (opt) => [
  ...index.towns.map((t) => townPage(read(`town/${t.slug}.json`), index, B, opt)),
  ...index.districts.map((d) => districtPage(read(`district/${d.d}.json`), index, B, opt)),
  ...index.towns.map((t) => valuationPage(read(`town/${t.slug}.json`), index, B, opt)),
  ...index.places.map((x) => placePage(read(`place/${x.slug}.json`), index, B, opt)),
  ...streets[firstD].slice(0, 5).map((u) => streetPage(read(`street/${firstD}.json`), u, index, B, opt)),
];
const count = (s, t) => s.split(t).length - 1;
const MAP_NOTE = "<small>Loads Google Maps, which may set cookies.</small>";
const TABLE_NOTE = `<span>${GM_NOTE}</span></p>`;

test("W21: the approved note is word for word", () => {
  assert.equal(GM_NOTE, "Loads Google Maps, which may set cookies.");
});

test("W21 (D5): the map box shows only the approved note, not the old 'only load when you tap' line", () => {
  for (const p of build(KEY)) {
    assert.equal(p.main.includes("only load when you tap"), false, p.path);
    assert.equal(p.main.includes("Maps and Street View come from Google"), false, p.path);
  }
});

test("W21: every map box carries the note under its buttons; button words are unchanged", () => {
  const pages = build(KEY);
  let boxes = 0;
  for (const p of pages) {
    const n = count(p.main, "data-rp-map ");
    boxes += n;
    assert.equal(count(p.main, MAP_NOTE), n, p.path);
    // the note sits inside the same box, straight after the buttons
    for (const m of p.main.matchAll(/<div class="rp-map" data-rp-map[\s\S]*?<\/small><\/div>/g)) {
      assert.ok(/<div class="rp-mapb"><button type="button" class="rp-show" data-src="[^"]+" data-t="Map of [^"]+">Show [^<]+ on a map<\/button><button type="button" class="rp-show" data-src="[^"]+" data-t="Satellite view of [^"]+">See [^<]+ from above<\/button>/.test(m[0]), p.path);
      assert.ok(m[0].endsWith(MAP_NOTE + "</div>"), p.path);
    }
  }
  assert.ok(boxes >= index.towns.length + index.districts.length, "map boxes checked: " + boxes);
});

test("W21: every street table with Street View buttons has the note just above it (seen before any button)", () => {
  const pages = build(KEY);
  let tables = 0;
  for (const p of pages) {
    // each table region that holds a Street View button
    const regions = [...p.main.matchAll(/<div class="rp-sc"[\s\S]*?<\/table><\/div>/g)].map((m) => m);
    for (const r of regions) {
      if (!r[0].includes('class="rp-sv"')) continue;
      tables++;
      const before = p.main.slice(Math.max(0, r.index - 400), r.index);
      assert.ok(before.endsWith(TABLE_NOTE) || /<p class="rp-gm">[\s\S]*<\/p>$/.test(before), p.path + " table without the note");
    }
    assert.equal(count(p.main, '<p class="rp-gm">'), regions.filter((r) => r[0].includes('class="rp-sv"')).length, p.path);
    // the first Street View button in a table comes after a note (the map box has its own note under its buttons)
    const firstBtn = p.main.indexOf('class="rp-sv"');
    if (firstBtn >= 0) assert.ok(p.main.lastIndexOf(TABLE_NOTE, firstBtn) >= 0, p.path + " a Street View button before any note");
  }
  assert.ok(tables >= index.districts.length, "street tables checked: " + tables);
});

test("W21: without a Maps key there are no map buttons and no note", () => {
  for (const p of build({})) {
    assert.equal(p.main.includes(GM_NOTE), false, p.path);
    assert.equal(p.main.includes('class="rp-sv"') || p.main.includes('class="rp-map"') || p.main.includes('class="rp-gm"'), false, p.path);
  }
});

// The site's form card as the main site served it before the privacy change, and the shell page around it.
const CARD = (v, small) => `<div class="box gf-card" id="gf"><h3>Free valuation</h3><p>A written valuation within 72 hours, from sold prices near you. No obligation.</p><form id="gf-form" class="gf-form" data-v="${v}" novalidate><label>Your name<input type="text" name="name"></label><div class="gf-ts"></div><button type="submit">Request my free valuation</button><small>${small}</small></form><p class="gf-cw"><a class="gf-call" href="tel:+441218150208">Call 0121 815 0208</a></p></div>`;
const OLD = 'We use these details to contact you about your enquiry and never share them. <a href="/privacy">Privacy notice</a>.';
const SHELL = (card) => `<!doctype html><html lang="en-GB"><head><title>Glossary</title></head><body><header>H</header><main><div class="layout"><article>x</article><aside class="side gf-side">${card}</aside></div></main><footer>F</footer></body></html>`;

test("W20: borrowed form small print that says we never share is replaced with the approved line", () => {
  assert.equal(FORM_SMALL.replace(/<[^>]+>/g, ""), "We use these details to arrange your valuation and contact you about it. See our privacy notice.");
  const page = districtPage(read(`district/${index.districts[0].d}.json`), index);
  const html = merge(SHELL(CARD("seller", OLD)), page);
  assert.equal(/never share/i.test(html), false);
  assert.ok(html.includes(`<small>${FORM_SMALL}</small></form>`));
  assert.equal(count(html, 'id="gf-form"'), 1);
  // everything else in the card is untouched
  assert.equal(formSmallPrint(CARD("seller", OLD)), CARD("seller", FORM_SMALL));
});

test("W20: small print the main site has already changed (or any other small print) is left exactly as it is", () => {
  for (const small of [FORM_SMALL, "Or call us.", 'We use these details to arrange your valuation and contact you about it. See our <a href="/privacy">privacy notice</a>.']) {
    const card = CARD("seller", small);
    assert.equal(formSmallPrint(card), card);
    assert.equal(formSmallPrint(formSmallPrint(card)), card);
  }
  assert.equal(formSmallPrint(""), "");
  assert.equal(formCard(SHELL(CARD("seller", OLD)).slice(0, 10)), "");
});

test("W20: a form of another kind gets the general line, never the valuation one", () => {
  const out = formSmallPrint(CARD("buyer", OLD));
  assert.ok(out.includes('<small>We use these details to contact you about your enquiry. See our <a href="/privacy">privacy notice</a>.</small>'));
  assert.equal(/never share/i.test(out), false);
});

test("D4: news-v3 is the new W8 tick box label word for word; the older ids still work", () => {
  assert.equal(WORDING["news-v3"], "Also email me our monthly house price update for my area and occasional news (optional). Unsubscribe any time.");
  assert.equal(WORDING["news-v1"], "Also email me occasional news, market updates and auction dates (optional)");
  assert.equal(WORDING["news-v2"], "Also email me occasional news and market updates (optional)");
  for (const w of ["news-v1", "news-v2", "news-v3"]) {
    const x = clean({ e: "a@example.com", first: "ann", pc: "ST16 1AA", src: "register", w });
    assert.ok(x, w);
    assert.equal(x.w, w);
  }
  assert.equal(clean({ e: "a@example.com", src: "register", w: "news-v4" }), null);
});

test("D4: a ticked W8 box sent with news-v3 is added, and the record names news-v3", async () => {
  const m = new Map();
  const PD = { async get(k, type) { const v = m.get(k); return v == null ? null : type === "json" ? JSON.parse(v) : v; }, async put(k, v) { m.set(k, String(v)); } };
  const env = { PD, PROPERTYDATA_KEY: "test-key" };
  const NOW = Date.UTC(2026, 11, 23, 9, 0);
  const req = async (w) => new Request("https://x.test/house-prices/ml/add", { method: "POST", headers: { "content-type": "application/json" },
    body: await seal(env, { e: "Pat@Example.com", first: "pat", pc: "ST16 2AB", src: "contact", w }, NOW) });
  assert.deepEqual(await (await add(env, await req("news-v3"), NOW)).json(), { ok: true, added: true });
  const rec = JSON.parse(m.get("ml:" + (await hashOf("pat@example.com"))));
  assert.equal(rec.asked.at(-1).w, "news-v3");
  assert.equal(rec.d, "ST16");
  // an id this Worker doesn't know is refused, which is why this Worker must be live before the main site sends news-v3
  assert.equal((await add(env, await req("news-v9"), NOW)).status, 403);
});
