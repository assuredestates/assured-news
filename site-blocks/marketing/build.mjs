// Builds dist/marketing-block.js (the block for the site's Worker) and dist/test-worker.mjs (for local tests: the
// live site, or saved copies of its pages, as the "inner" Worker, with this block wrapped around it the way it is
// wired into the real Worker).
import fs from "node:fs";
const root = new URL(".", import.meta.url).pathname, rd = (f) => fs.readFileSync(root + "src/" + f, "utf8");
const css = rd("market.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").replace(/\n+/g, "").trim();
if (/<\/style/i.test(css)) throw new Error("closing tag inside the styles");
const block = rd("market.js").replace("__CSS__", () => JSON.stringify(css));
if (block.split("export default").length !== 2) throw new Error("the block must have exactly one export default");
if (/__[A-Z]+__/.test(block)) throw new Error("a placeholder was left in the block");
fs.mkdirSync(root + "dist", { recursive: true });
fs.writeFileSync(root + "dist/marketing-block.js", block);
// Test Worker. The live site already has every older block applied, so it stands in for the wrapped Worker.
// MK_SNAP=<folder of saved pages, named as the address with / ? = & turned into _, the homepage as home.html> keeps
// test loads off the live site, which is on a small CPU allowance. A page not in the folder comes from the live site.
const forms = fs.readFileSync(root + "../growth/block/01-forms.js", "utf8");
const stubs = String.raw`
const LIVE = "https://assuredestates.co.uk";
const ENV = (typeof process !== "undefined" && process.env) || {};
const SNAP = ENV.MK_SNAP || "", SNAP_FS = SNAP ? await import("node:fs") : null;
const snap = (name) => (SNAP && SNAP_FS.existsSync(SNAP + "/" + name) ? SNAP_FS.readFileSync(SNAP + "/" + name, "utf8") : null);
// The live site may already carry an earlier build of this block. For a local test its pieces are taken out again.
function unmark(html) {
  return html.replace(/<style id="mk-css">[\s\S]*?<\/style>/, "").split(' <a href="/how-we-market">How we market your home</a>.').join("")
    .replace('<p><a href="/how-we-market">See how we market your home</a>, step by step.</p>', "").replace(' See <a href="/how-we-market-commercial">how we market commercial property</a>.', "")
    .replace(' See <a href="/how-we-market-auction">how we market your property at auction</a>.', "");
}
const MK_INNER = { async fetch(request) {
  const u = new URL(request.url), key = (u.pathname + u.search).slice(1).replace(/[\/?=&]/g, "_") || "home";
  if (u.pathname.startsWith("/how-we-market")) return new Response("not found", { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
  const saved = snap(key + ".html");
  if (saved !== null) return new Response(unmark(saved), { status: 200, headers: { "content-type": (key.endsWith(".xml") ? "application/xml" : "text/html") + "; charset=utf-8" } });
  const r = await fetch(LIVE + u.pathname + u.search, { redirect: "manual", headers: { accept: request.headers.get("accept") || "*/*" } });
  const hd = new Headers(r.headers); hd.delete("content-encoding"); hd.delete("content-length");
  if (r.status === 204 || r.status === 304 || (r.status > 300 && r.status < 309)) return new Response(null, { status: r.status, headers: hd });
  if (!(hd.get("content-type") || "").includes("text/html")) return new Response(r.body, { status: r.status, headers: hd });
  return new Response(unmark(await r.text()), { status: r.status, headers: hd });
} };
// The shared picture-page styles and the sold strip, as the live site serves them today (saved by harness/snap.mjs).
// With MK_NOPX=1 they are left out, to test that the page is then not answered.
const PX_CSS = snap("px.css"), PX_STRIP = snap("sold-strip.html");
const PX_STYLE = ENV.MK_NOPX || PX_CSS === null ? undefined : new TextEncoder().encode('<style id="px-css">' + PX_CSS + "</style>");
// The saved strip has six cards; the "mix" strip the page asks for has three, so the last three are dropped.
function pxSold(key, cls) {
  if (PX_STRIP === null) return "";
  const cards = PX_STRIP.split('<li class="hx-ours-card">');
  const three = cards.length > 4 ? cards.slice(0, 4).join('<li class="hx-ours-card">') + "</ul></div></section>" : PX_STRIP;
  return three.replace('<section class="px-sold">', '<section class="px-sold' + (cls ? " " + cls : "") + '">');
}
const LB_SITEKEY = "test";
`;
// MK_AG=<path to the Agreement block's dist/agreement-block.js> wraps that block round this one, as on the live
// site, where it swaps sentences on some of the pages this block adds links to. The tests then show the two still fit.
let wired = block;
if (process.env.MK_AG) {
  const last = "export default Object.assign({}, MK_INNER,";
  if (block.split(last).length !== 2) throw new Error("the block's last line has changed");
  wired = block.replace(last, "const AG_INNER = Object.assign({}, MK_INNER,") + "\n" + fs.readFileSync(process.env.MK_AG, "utf8");
}
fs.writeFileSync(root + "dist/test-worker.mjs", forms + "\n" + stubs + "\n" + wired + "\nexport { mkPage, mkMain, mkLinked, mkSitemap, mkFind, mkSplice, MK_PAGES, MK_FAQ, MK_CFAQ, MK_AFAQ, MK_LINKS, MK_PHOTO };\n");
console.log("built", block.length, "chars; css", css.length);
