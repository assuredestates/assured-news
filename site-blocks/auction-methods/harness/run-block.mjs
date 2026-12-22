// Runs the block against saved copies of live pages with a fake inner Worker, and reports which swaps hit where.
// node harness/run-block.mjs <dir of saved pages: <path with "/" as "__">.html, home.html for "/"> [outDir]
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
const dir = process.argv[2], outDir = process.argv[3] || "";
const src = readFileSync(new URL("../src/block.js", import.meta.url), "utf8");
const pages = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith(".html"))) pages[f === "home.html" ? "/" : "/" + f.slice(0, -5).replace(/__/g, "/")] = readFileSync(dir + "/" + f, "utf8");
const po2 = process.env.PO2 || ""; // dir of saved /_po2/ scripts
const AMB_INNER = { async fetch(request) { const p = new URL(request.url).pathname.replace(/\/+$/, "") || "/"; const h = pages[p];
  if (p.startsWith("/_po2/")) { if (new URL(request.url).search) return new Response("query reached inner", { status: 500 }); try { return new Response(readFileSync(po2 + "/" + p.slice(6), "utf8"), { headers: { "content-type": "text/javascript", etag: "y", "cache-control": "public, max-age=31536000, immutable" } }); } catch (e) { return new Response("nope", { status: 404 }); } }
  if (p === "/sitemap.xml") return new Response('<urlset><url><loc>https://assuredestates.co.uk/auctions/buying-guide</loc><lastmod>2026-12-20</lastmod></url></urlset>', { headers: { "content-type": "application/xml" } });
  if (h == null) return new Response("nope", { status: 404, headers: { "content-type": "text/html" } });
  return new Response(h, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "content-length": "1", etag: "x" } }); } };
const W = new Function("AMB_INNER", src.replace(/\nexport default /, "\nreturn ") + "\n//")(AMB_INNER);
const rules = new Function("AMB_INNER", src.replace(/\nexport default [^\n]*/, "\nreturn { AMB_RULES, ambJson, AMF_RULES, AMF_JS, amfRx, amfFill, AMF_V };"))(AMB_INNER);
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const hits = new Map(); // pair index -> [pages]
const outs = {};
for (const p of Object.keys(pages).sort()) {
  const before = pages[p];
  const res = await W.fetch(new Request("https://assuredestates.co.uk" + p), {}, {});
  const out = await res.text(); outs[p] = out;
  rules.AMB_RULES.forEach(([test, pairs], gi) => { if (!test(p)) return; pairs.forEach(([a, b], i) => {
    const n = before.split(a).length - 1 + (rules.ambJson(a) !== a ? before.split(rules.ambJson(a)).length - 1 : 0);
    const m = out.split(b).length - 1; // a rule whose anchor only exists after an earlier rule ran
    if (n || m) { const k = gi + "." + i; hits.set(k, [...(hits.get(k) || []), p + "x" + n]); } }); });
  for (const m of out.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { ok(false, p + " search data no longer parses: " + e.message); } }
  const t = out.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/); if (t) { try { JSON.parse(t[1]); } catch (e) { ok(false, p + " bundler copy no longer parses"); } }
  const again = await W.fetch(new Request("https://assuredestates.co.uk" + p), {}, {}); ok((await again.text()) === out, p + " stable");
  if (out !== before) { ok(res.headers.get("etag") === null, p + " etag dropped"); if (outDir) { mkdirSync(outDir, { recursive: true }); writeFileSync(outDir + "/" + (p === "/" ? "home" : p.slice(1).replace(/\//g, "__")) + ".html", out); } }
  const left = ["contracts exchange when the hammer falls", "modern method and traditional auction compared"].filter((x) => out.toLowerCase().includes(x));
  console.log(p.padEnd(52), out === before ? "unchanged" : "changed +" + (out.length - before.length), left.length ? "LEFT: " + left.join(", ") : "");
}
rules.AMB_RULES.forEach(([, pairs], gi) => pairs.forEach(([a], i) => { const h = hits.get(gi + "." + i); if (!h) { fails++; console.log("NO HIT", gi + "." + i, a.slice(0, 110)); } else if (process.env.V) console.log("hit", gi + "." + i, h.length, h.slice(0, 4).join(" "), a.slice(0, 60)); }));
// fee rules: count matches of each old text in the pages before the block ran
const amfHits = new Map(), cnt = (t, a) => (t.match(typeof a === "string" ? rules.amfRx(a) : new RegExp(a.source, "g")) || []).length;
for (const p of Object.keys(pages)) rules.AMF_RULES.forEach(([test, pairs], gi) => { if (!test(p)) return; pairs.forEach(([a, b], i) => {
  const n = cnt(pages[p], a) + (typeof a === "string" && rules.ambJson(a) !== a ? cnt(pages[p], rules.ambJson(a)) : 0) + (typeof b === "string" ? outs[p].split(rules.amfFill(b)).length - 1 : 0);
  if (n) amfHits.set(gi + "." + i, (amfHits.get(gi + "." + i) || 0) + n); }); });
const jsHits = new Map(), jsSrc = { ...pages };
if (po2) for (const f of readdirSync(po2).filter((f) => f.endsWith(".js"))) {
  jsSrc["/_po2/" + f] = readFileSync(po2 + "/" + f, "utf8");
  const r = await W.fetch(new Request("https://assuredestates.co.uk/_po2/" + f + "?amf=" + rules.AMF_V), {}, {}); const t = await r.text();
  ok(r.status === 200 && r.headers.get("etag") === null, f + " served with swaps");
  if (t !== jsSrc["/_po2/" + f]) { console.log(("/_po2/" + f).padEnd(52), "changed " + (t.length - jsSrc["/_po2/" + f].length)); if (outDir) { mkdirSync(outDir + "/_po2", { recursive: true }); writeFileSync(outDir + "/_po2/" + f, t); } }
}
for (const t of Object.values(jsSrc)) rules.AMF_JS.forEach(([a], i) => { const n = cnt(t, a); if (n) jsHits.set(i, (jsHits.get(i) || 0) + n); });
rules.AMF_RULES.forEach(([, pairs], gi) => pairs.forEach(([a], i) => { if (!amfHits.get(gi + "." + i)) { fails++; console.log("FEE NO HIT", gi + "." + i, String(a).slice(0, 110)); } else if (process.env.V) console.log("fee hit", gi + "." + i, amfHits.get(gi + "." + i), String(a).slice(0, 60)); }));
rules.AMF_JS.forEach(([a], i) => { if (!jsHits.get(i)) { fails++; console.log("SCRIPT NO HIT", i, String(a).slice(0, 110)); } });
const sm = await (await W.fetch(new Request("https://assuredestates.co.uk/sitemap.xml"), {}, {})).text(); ok(sm.includes("/auctions/selling-guide</loc>") === !!pages["/auctions/selling-guide"], "sitemap has the selling guide only when it is served");
ok(sm.includes("/auction-guides</loc>") && sm.includes("/bidder-code-of-conduct</loc>") && sm.includes("/traditional-or-conditional-auction</loc>"), "sitemap has the new auction pages");
if (pages["/auction-terms"]) for (const np of ["/auction-guides", "/bidder-code-of-conduct", "/traditional-or-conditional-auction"]) {
  const r = await W.fetch(new Request("https://assuredestates.co.uk" + np), {}, {}); const t = await r.text();
  ok(r.status === 200 && t.includes('<link rel="canonical" href="https://assuredestates.co.uk' + np + '">') && !/\{[A-Z][A-Za-z0-9]*(?::\d+)?\}/.test(t) && !t.includes("Auction terms for buyers and bidders</h1>"), np + " built");
  for (const m of t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { ok(false, np + " search data parses"); } }
  if (outDir) writeFileSync(outDir + "/" + np.slice(1) + ".html", t);
}
const sg = await W.fetch(new Request("https://assuredestates.co.uk/auctions/selling-guide"), {}, {});
ok(pages["/auctions/selling-guide"] ? sg.status === 200 : sg.status === 302 && sg.headers.get("location") === "https://assuredestates.co.uk/sell-at-auction", "selling guide served or sent to the selling page");
console.log(fails ? fails + " FAILED" : "all passed");
