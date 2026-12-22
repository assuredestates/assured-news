// Runs the block against saved copies of live pages with a fake inner Worker, and reports which swaps hit where.
// node harness/run-block.mjs <dir of saved pages: <path with "/" as "__">.html, home.html for "/"> [outDir]
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
const dir = process.argv[2], outDir = process.argv[3] || "";
const src = readFileSync(new URL("../src/block.js", import.meta.url), "utf8");
const pages = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith(".html"))) pages[f === "home.html" ? "/" : "/" + f.slice(0, -5).replace(/__/g, "/")] = readFileSync(dir + "/" + f, "utf8");
const AMB_INNER = { async fetch(request) { const p = new URL(request.url).pathname.replace(/\/+$/, "") || "/"; const h = pages[p];
  if (p === "/sitemap.xml") return new Response('<urlset><url><loc>https://assuredestates.co.uk/auctions/buying-guide</loc><lastmod>2026-12-20</lastmod></url></urlset>', { headers: { "content-type": "application/xml" } });
  if (h == null) return new Response("nope", { status: 404, headers: { "content-type": "text/html" } });
  return new Response(h, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "content-length": "1", etag: "x" } }); } };
const W = new Function("AMB_INNER", src.replace(/\nexport default /, "\nreturn ") + "\n//")(AMB_INNER);
const rules = new Function("AMB_INNER", src.replace(/\nexport default [^\n]*/, "\nreturn { AMB_RULES, ambJson };"))(AMB_INNER);
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const hits = new Map(); // pair index -> [pages]
for (const p of Object.keys(pages).sort()) {
  const before = pages[p];
  const res = await W.fetch(new Request("https://assuredestates.co.uk" + p), {}, {});
  const out = await res.text();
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
const sm = await (await W.fetch(new Request("https://assuredestates.co.uk/sitemap.xml"), {}, {})).text(); ok(sm.includes("/auctions/selling-guide</loc>"), "sitemap has the selling guide");
console.log(fails ? fails + " FAILED" : "all passed");
