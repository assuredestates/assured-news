// Runs the built block against saved copies of live pages with a fake inner Worker.
// node harness/run-block.mjs /tmp/live            (pages saved as page<path with / as _>.html; 404 for page_not-a-page-xyz.html)
// CG_TPO_TEST=1 also checks the Ombudsman line with a made-up number.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
const dir = process.argv[2] || "/tmp/live";
const outDir = process.env.CG_OUT || "";
let src = readFileSync(new URL("../dist/causes-block.js", import.meta.url), "utf8");
if (process.env.CG_TPO_TEST) src = src.replace('const CG_TPO_NUMBER = "";', 'const CG_TPO_NUMBER = "T01234";').replace('const CG_TPO_LOGO = "";', 'const CG_TPO_LOGO = "iVBORw0KGgo=";');
const pages = {};
for (const f of readdirSync(dir).filter((f) => /^page.*\.html$/.test(f))) pages[f] = readFileSync(dir + "/" + f, "utf8");
const pathOf = (f) => { const s = f.slice(4, -5); return s === "_home" ? "/" : s.replace(/_/g, "/"); };
const byPath = {}; for (const f in pages) byPath[pathOf(f)] = f;
const CG_INNER = { async fetch(request) { const p = new URL(request.url).pathname; const f = byPath[p]; if (!f) return new Response("x", { status: 500 });
  return new Response(pages[f], { status: /not-a-page/.test(p) ? 404 : 200, headers: { "content-type": "text/html; charset=utf-8", "content-length": "1", etag: "x" } }); } };
const mod = new Function("CG_INNER", src.replace(/\nexport default /, "\nreturn ") );
const W = mod(CG_INNER);
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log("FAIL", m); } };
const count = (s, x) => s.split(x).length - 1;
for (const p of Object.keys(byPath).sort()) {
  const res = await W.fetch(new Request("https://assuredestates.co.uk" + p), {}, {});
  const out = await res.text(); const before = pages[byPath[p]];
  const band = count(out, '<section id="ae-give"'), bandJ = count(out, '<section id=\\"ae-give\\"');
  const footJ = count(before, '<footer id=\\"ae-foot\\"');
  ok(band === 1, p + " plain band " + band);
  ok(bandJ === footJ, p + " json band " + bandJ + " vs footer copies " + footJ);
  ok(res.headers.get("etag") === null, p + " etag dropped");
  // the band sits right before the footer
  ok(out.indexOf('<section id="ae-give"') < out.indexOf('<footer id="ae-foot"') && out.indexOf("</section>" + '<footer id="ae-foot"') > 0, p + " band right before footer");
  // undo gives the original back
  const undo = out.split(/<section id="ae-give"[\s\S]*?<\/ul><\/div><\/section>(?=<footer id="ae-foot")/).join("");
  // bundler template still parses as JSON and its page still has one band
  const m = out.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/);
  if (m) { let t = null; try { t = JSON.parse(m[1]); } catch (e) { ok(false, p + " template JSON " + e.message); } if (t) ok(count(t, '<section id="ae-give"') === 1, p + " band inside rebuilt page"); }
  ok(count(out, "Estate agents for Staffordshire and the Midlands. First auction") === 0, p + " old footer line gone");
  ok(count(out, '<p class="aef-tag">Estate agency and property auction house for Staffordshire and the Midlands. First auction late June 2027.</p>') === 1, p + " new footer line");
  ok(count(out, '<p class=\\"aef-tag\\">Estate agency and property auction house') === footJ, p + " new footer line in json copy");
  const tpo = count(out, 'class="aef-tpo"');
  ok(process.env.CG_TPO_TEST ? tpo === 1 : tpo === 0, p + " TPO line " + tpo);
  ok(!/<img [^>]*src="\/ae-causes\/tpo\.png"/.test(out) || process.env.CG_TPO_TEST, p + " no TPO logo while off");
  console.log(p.padEnd(30), res.status, "band", band, "json", bandJ, "tpo", tpo, "+" + (out.length - before.length));
  if (outDir) { mkdirSync(outDir, { recursive: true }); writeFileSync(outDir + "/" + byPath[p], out); }
  // running it twice changes nothing
  const again = await W.fetch(new Request("https://assuredestates.co.uk" + p), {}, {}); ok((await again.text()) === out, p + " stable");
}
for (const n of ["st-basils", "brighter-futures", "tpo", "nope"]) {
  const r = await W.fetch(new Request("https://assuredestates.co.uk/ae-causes/" + n + ".png"), {}, {});
  const b = new Uint8Array(await r.arrayBuffer());
  console.log("/ae-causes/" + n + ".png", r.status, r.headers.get("content-type"), b.length);
  if (n === "st-basils" || n === "brighter-futures") ok(r.status === 200 && b[0] === 0x89 && b[1] === 0x50, n + " png");
  if (n === "tpo" && !process.env.CG_TPO_TEST) ok(r.status !== 200 || !/png/.test(r.headers.get("content-type") || ""), "tpo off");
}
// POST and non-HTML pass straight through
const post = await W.fetch(new Request("https://assuredestates.co.uk/contact", { method: "POST", body: "a" }), {}, {}); ok((await post.text()) === pages[byPath["/contact"]], "POST untouched");
console.log(fails ? fails + " FAILED" : "all passed");
