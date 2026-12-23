// PI_ONLY=google node build.mjs && node test/google-crawl.mjs <saved dir> [<saved dir> ...]
// Runs the google part over saved live pages and checks, page by page: no fonts.googleapis.com / fonts.gstatic.com /
// maps.googleapis.com left; the JSON page copy of bundler pages still parses and is clean too; every map box has the
// W21 note and its buttons; no <img> from Google; every /_po2/ stylesheet is asked for with pig=1;
// idempotent. Prints per-rule counts.
import { readFileSync, readdirSync } from "node:fs";
import { loadBlock } from "../harness/load.mjs";
const B = await loadBlock(null, new URL("../dist/only-google.js", import.meta.url));
const dirs = process.argv.slice(2);
const NOTE = "Loads Google Maps, which may set cookies.";
const total = {}; let pages = 0, fail = 0, bundler = 0, boxes = 0;
const bad = (f, why) => { fail++; console.log("FAIL", f, why); };
for (const dir of dirs) {
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".html"))) {
    const s = readFileSync(dir + "/" + f, "utf8");
    const path = f === "__.html" ? "/" : f.replace(/\.html$/, "").replace(/~.*$/, "").replace(/_/g, "/");
    globalThis.__piCounts = {};
    const o = B.piHtml(s, path, new URL("https://assuredestates.co.uk" + path));
    for (const [k, v] of Object.entries(globalThis.__piCounts)) total[k] = (total[k] || 0) + v;
    globalThis.__piCounts = null;
    pages++;
    const left = o.match(/fonts\.googleapis\.com|fonts\.gstatic\.com|maps\.googleapis\.com/g);
    if (left) bad(dir + "/" + f, "Google addresses left: " + left.length);
    if (/<img\b[^>]*googleapis/.test(o)) bad(f, "Google <img> left");
    if (B.piHtml(o, path, new URL("https://assuredestates.co.uk" + path)) !== o) bad(f, "not idempotent");
    const t = /<script type="__bundler\/template">([\s\S]*?)<\/script>/.exec(o);
    if (t) {
      bundler++;
      try {
        const tpl = JSON.parse(t[1]);
        if (/fonts\.googleapis\.com|fonts\.gstatic\.com|maps\.googleapis\.com/.test(tpl)) bad(f, "Google address in JSON copy");
        if (tpl.indexOf("/fonts/ae/site.css?v=1") === -1 && tpl.indexOf("/fonts/ae/rs.css?v=1") === -1) bad(f, "JSON copy lacks our CSS");
        if (/fonts\.googleapis\.com\/css2\?family=Fraunces/.test(JSON.parse(/<script type="__bundler\/template">([\s\S]*?)<\/script>/.exec(s)[1])) && tpl.indexOf("/fonts/ae/rs.css?v=1") === -1) bad(f, "JSON copy: Restyle font link not on rs.css");
      } catch (e) { bad(f, "JSON page copy no longer parses: " + e.message); }
    }
    const before = (s.match(/<div class="rs-map[ "]/g) || []).length;
    const after = (o.match(new RegExp(NOTE.replace(/\./g, "\\."), "g")) || []).length;
    boxes += before;
    if (before !== after) bad(f, "map boxes " + before + " but notes " + after);
    if ((s.match(/data-rs-map="/g) || []).length !== (o.match(/data-rs-map="/g) || []).length) bad(f, "map buttons changed");
    // round 2: every /_po2/ stylesheet is asked for with pig=1 (parts' names change as their blocks change)
    const po2css = o.match(/\/_po2\/[A-Za-z0-9._~-]+\.css(?:\?[^"]*)?"/g) || [];
    if (po2css.some((x) => !/[?&]pig=1"$/.test(x))) bad(f, "/_po2/ stylesheet without pig=1");
    if (/rel="stylesheet" href="\/fonts\/ae\/site\.css/.test(o) && /fonts\.googleapis\.com\/css2\?family=Fraunces/.test(s) && o.indexOf("/fonts/ae/rs.css?v=1") === -1) bad(f, "Restyle font link not on rs.css");
  }
}
console.log("pages", pages, "bundler pages", bundler, "map boxes", boxes, "failures", fail);
for (const k of Object.keys(total).sort()) console.log(" ", k, total[k]);
process.exit(fail ? 1 : 0);
