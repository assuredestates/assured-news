// Builds dist/fixes-block.js (the block for the site's Worker) and dist/test-worker.mjs (for local tests: the live
// site as the "inner" Worker, the Growth form step it leans on, and this block wrapped around it the way it is wired
// into the real Worker).
import fs from "node:fs";
const root = new URL(".", import.meta.url).pathname, rd = (f) => fs.readFileSync(root + "src/" + f, "utf8");
const css = rd("fixes.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").replace(/\n+/g, "").trim();
const js = rd("client.js").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\n\s*/g, "\n").trim();
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw new Error("closing tag inside the script or styles");
const min = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").replace(/\n+/g, "").trim();
const pxcss = min(fs.readFileSync(root + "../pictures/src/pictures.css", "utf8"));
if (/<\/style/i.test(pxcss)) throw new Error("closing tag inside the picture styles");
const pictures = rd("pictures.js").trimEnd().replace("__PXCSS__", () => JSON.stringify(pxcss));
const block = rd("block.js").replace("__PICTURES__", () => pictures).replace("__CSS__", () => JSON.stringify(css)).replace("__JS__", () => JSON.stringify(js));
if (block.split("export default").length !== 2) throw new Error("the block must have exactly one export default");
fs.mkdirSync(root + "dist", { recursive: true });
fs.writeFileSync(root + "dist/fixes-block.js", block);
// Test Worker. The live site already has every older block applied, so it stands in for RS_INNER and rsFetch.
const forms = fs.readFileSync(root + "../growth/block/01-forms.js", "utf8");
const stubs = String.raw`
const LIVE = "https://assuredestates.co.uk";
const SNAP = (typeof process !== "undefined" && process.env && process.env.FX_SNAP) || "", SNAP_FS = SNAP ? await import("node:fs") : null;
// Like the real inner Worker, it hands back plain (not compressed) pages.
const RS_INNER = { async fetch(request) {
  const u = new URL(request.url), key = (u.pathname + u.search).slice(1).replace(/[\/?=&]/g, "_") || "home";
  // FX_SNAP=<folder of saved pages, named as the address with / ? = & turned into _> keeps test loads off the live
  // site, which is on a small CPU allowance. A page that is not in the folder still comes from the live site.
  if (SNAP && SNAP_FS.existsSync(SNAP + "/" + key + ".html")) return new Response(unfix(SNAP_FS.readFileSync(SNAP + "/" + key + ".html", "utf8"), u.pathname.length > 1 ? u.pathname.replace(/\/+$/, "") : "/"), { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
  const r = await fetch(LIVE + u.pathname + u.search, { redirect: "manual", headers: { accept: "text/html" } });
  const hd = new Headers(r.headers); hd.delete("content-encoding"); hd.delete("content-length");
  if (r.status === 204 || r.status === 304 || (r.status > 300 && r.status < 309)) return new Response(null, { status: r.status, headers: hd });
  if (!(hd.get("content-type") || "").includes("text/html")) return new Response(r.body, { status: r.status, headers: hd });
  return new Response(unfix(await r.text(), u.pathname.length > 1 ? u.pathname.replace(/\/+$/, "") : "/"), { status: r.status, headers: hd });
} };
// The live site already carries an earlier build of this block. For a local test its pieces are taken out again, so
// the page is what the inner Worker hands over and the block under test adds its own.
function unfix(html, p) {
  html = html.replace(/<style id="fx-css">[\s\S]*?<\/style>/, "");
  const b = html.lastIndexOf("</body>"), s = html.lastIndexOf("<script>", b);
  if (b > -1 && s > -1 && html.slice(s, b).includes("W.__fx")) html = html.slice(0, s) + html.slice(b);
  if (p === "/") html = html.replace('<a class="hx-circle" href="/which-route"><span>Not sure which route?', '<a class="hx-circle" href="/contact"><span>Not sure which route?');
  if (p === "/sold" || p.indexOf("/sold/") === 0) html = html.replace(/(<\/main>)\s*<section class="gf-band"[\s\S]*?<\/section>/, "$1");
  return html;
}
function rsFetch(request, env, ctx, inner) { return inner.fetch(request, env, ctx); }
// The new-look block's sold list and card maker, as they are in that block (test copy of the list in harness/).
const RS_SOLD = ${fs.readFileSync(root + "harness/sold-fixture.json", "utf8")};
function rsEsc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function rsImg(slug, n, small) { return "/sold-media/" + slug + "/" + String(n).padStart(2, "0") + (small ? "-s" : "") + ".jpg"; }
function rsSoldCard(h) {
  return '<li class="hx-ours-card"><a href="/sold/' + h.slug + '"><div class="hx-ours-img"><img src="' + rsImg(h.slug, 1, true) + '" alt="' + rsEsc(h.alt[0]) + '" loading="lazy" width="800" height="600"><span class="hx-ours-tag">Sold</span></div><p class="hx-sold-price">&pound;' + h.price.toLocaleString("en-GB") + '</p><p class="hx-sold-st">' + h.street + ", " + h.town + '</p><p class="hx-sold-meta">' + h.kind + (h.ours ? " &middot; Sold by Assured Estates" : "") + '</p><p class="hx-ours-g">' + h.note + "</p></a></li>";
}
const LB_SITEKEY = "test";
`;
fs.writeFileSync(root + "dist/test-worker.mjs", forms + "\n" + stubs + "\n" + block + "\nexport { fxPage, fxFind, fxSplice, gfBand, pxComPage, RS_SOLD, rsSoldCard };\n");
console.log("built", block.length, "chars; css", css.length, "; js", js.length);
