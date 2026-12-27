// node harness/run-block.mjs <saved pages dir> <out dir>   (/guides/x is saved as guides__x.html)
// Runs the built block over saved live pages (one file per address: /about -> about.html) with a stand-in for the
// rest of the Worker, writes the changed pages, and checks the photo route, idempotence and pass-through.
import fs from "node:fs";
import assert from "node:assert/strict";
const root = new URL("..", import.meta.url).pathname;
const [raw, out] = process.argv.slice(2);
if (!raw || !out) { console.error("usage: node harness/run-block.mjs <raw dir> <out dir>"); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const dist = fs.readFileSync(root + "dist/viewing-photos-block.js", "utf8");
const sha = fs.readFileSync(root + "MEDIA_SHA", "utf8").trim();
const media = root + "../../site-media/photos/viewings/";
let fetched = [];
globalThis.fetch = async (u) => {
  fetched.push(String(u));
  const pre = "https://raw.githubusercontent.com/assuredestates/assured-news/" + sha + "/site-media/photos/viewings/";
  if (!String(u).startsWith(pre)) return new Response("no", { status: 404 });
  const f = media + String(u).slice(pre.length);
  return fs.existsSync(f) ? new Response(fs.readFileSync(f), { status: 200, headers: { "content-type": "text/plain" } }) : new Response("no", { status: 404 });
};
const store = new Map();
globalThis.caches = { default: { async match(k) { const r = store.get(k.url); return r ? r.clone() : undefined; }, async put(k, r) { store.set(k.url, r); } } };
let innerCalls = 0;
const inner = `const VW_INNER = { async fetch(request) { globalThis.__inner++; const p = new URL(request.url).pathname;
  const f = ${JSON.stringify(raw)} + "/" + (p === "/" ? "index" : p.slice(1).replace(/\\//g, "__")) + ".html";
  const fs = globalThis.__fs; if (!fs.existsSync(f)) return new Response("<p>404</p>", { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
  return new Response(fs.readFileSync(f, "utf8"), { status: 200, headers: { "content-type": "text/html; charset=utf-8", "x-inner": "1" } }); } };\n`;
globalThis.__fs = fs; globalThis.__inner = 0;
const mod = await import("data:text/javascript;base64," + Buffer.from(inner + dist).toString("base64"));
const W = mod.default;
const ctx = { waitUntil() {} };
const get = (p, method = "GET") => W.fetch(new Request("https://assuredestates.co.uk" + p, { method }), {}, ctx);
const want = { "/buy": ["front-door"], "/book-a-valuation": ["doorstep"], "/our-promise": ["garden"],
  "/how-we-market": ["townhouse", "tablet-room", "floor-plan"], "/instant-valuation": ["kitchen-table"],
  "/guides/what-to-check-at-a-viewing": ["back-doors"] };
// photos that take the place of an existing <img> (key -> the start of the old tag)
const swaps = { "tablet-room": '<img src="https://images.unsplash.com/photo-1740220501390-90302389b06a?',
  "floor-plan": '<img src="https://images.unsplash.com/photo-1610650394144-a778795cf585?' };
const file = (dir, p) => dir + "/" + p.slice(1).replace(/\//g, "__") + ".html";
let ok = 0;
for (const [p, keys] of Object.entries(want)) {
  const f = file(raw, p);
  if (!fs.existsSync(f)) { console.log("MISSING saved page", p); continue; }
  const before = fs.readFileSync(f, "utf8");
  const r = await get(p);
  const html = await r.text();
  assert.equal(r.status, 200); assert.equal(r.headers.get("x-inner"), "1");
  const inserted = keys.filter((k) => !swaps[k]);
  const figs = html.split('<figure class="vw-pic').length - 1;
  const css = html.split('id="vw-css"').length - 1;
  // cutting out what the block added, and putting each swapped tag back, gives the page back
  let back = html;
  for (const k of keys) {
    const n = back.split("/site-photos/viewings/" + k + "-").length - 1;
    assert.ok(n >= 4, p + " " + k + " photo urls " + n);
    if (swaps[k]) {
      const at = before.indexOf(swaps[k]); assert.ok(at > -1 && before.indexOf(swaps[k], at + 1) < 0, "old tag once on " + p);
      const old = before.slice(at, before.indexOf(">", at) + 1);
      const ns = back.indexOf('<img src="/site-photos/viewings/' + k + "-");
      back = back.slice(0, ns) + old + back.slice(back.indexOf(">", ns) + 1);
      assert.equal(html.indexOf(swaps[k]), -1, "old photo gone from " + p);
    }
  }
  if (inserted.length) {
    const s = back.indexOf('<style id="vw-css">');
    let e = back.indexOf("</figure>", s) + 9; if (p === "/buy") e = back.indexOf("</i>", e) + 4;
    back = back.slice(0, s) + back.slice(e);
  }
  console.log(p.padEnd(36), keys.join("+").padEnd(31), "figures", figs, "css", css, "restores", back === before, "bytes +" + (html.length - before.length));
  assert.equal(figs, inserted.length); assert.equal(css, inserted.length ? 1 : 0); assert.ok(back === before);
  fs.writeFileSync(file(out, p), html);
  ok++;
}
// photo route
for (const k of [...Object.values(want).flat(), "mews"]) {
  const r = await get("/site-photos/viewings/" + k + "-640.jpg");
  assert.equal(r.status, 200); assert.equal(r.headers.get("content-type"), "image/jpeg");
  assert.ok(Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(media + k + "-640.jpg")));
}
fetched = [];
const again = await get("/site-photos/viewings/mews-640.jpg"); assert.equal(again.status, 200); assert.equal(fetched.length, 0, "second request comes from the cache");
const head = await get("/site-photos/viewings/mews-1024.jpg", "HEAD"); assert.equal(head.status, 200); assert.equal(head.body, null);
let before = globalThis.__inner;
const bad = await get("/site-photos/viewings/garden-2400.jpg"); assert.equal(bad.status, 404); assert.equal(globalThis.__inner, before + 1, "unknown size goes to the rest of the Worker");
const bad2 = await get("/site-photos/other/x.jpg"); assert.equal(bad2.status, 404);
// pages not on the list pass straight through, POST passes through
before = globalThis.__inner;
if (fs.existsSync(raw + "/about.html")) { const ab = await (await get("/about")).text(); assert.equal(ab, fs.readFileSync(raw + "/about.html", "utf8"), "/about is left alone"); assert.equal(ab.indexOf("vw-pic"), -1); console.log("/about             no photo, page unchanged"); }
before = globalThis.__inner;
const other = await get("/contact"); assert.equal(globalThis.__inner, before + 1); assert.equal(other.headers.get("x-inner"), fs.existsSync(raw + "/contact.html") ? "1" : null);
const post = await W.fetch(new Request("https://assuredestates.co.uk/about", { method: "POST", body: "x" }), {}, ctx); assert.equal(post.status, 200);
// a page that already has the photos is served unchanged (run the block over its own output)
const inner2 = inner.replace(JSON.stringify(raw), JSON.stringify(out));
const mod2 = await import("data:text/javascript;base64," + Buffer.from(inner2 + dist + "\n//2").toString("base64"));
for (const p of Object.keys(want)) {
  if (!fs.existsSync(file(out, p))) continue;
  const r = await mod2.default.fetch(new Request("https://assuredestates.co.uk" + p), {}, ctx);
  assert.equal(await r.text(), fs.readFileSync(file(out, p), "utf8"), "second pass changes nothing on " + p);
}
console.log("checks passed for", ok, "pages + photo route + second pass");
