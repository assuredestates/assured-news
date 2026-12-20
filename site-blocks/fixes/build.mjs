// Builds dist/fixes-block.js (the block for the site's Worker) and dist/test-worker.mjs (for local tests: the live
// site as the "inner" Worker, the Growth form step it leans on, and this block wrapped around it the way it is wired
// into the real Worker).
import fs from "node:fs";
const root = new URL(".", import.meta.url).pathname, rd = (f) => fs.readFileSync(root + "src/" + f, "utf8");
const css = rd("fixes.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").replace(/\n+/g, "").trim();
const js = rd("client.js").split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\n\s*/g, "\n").trim();
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw new Error("closing tag inside the script or styles");
const block = rd("block.js").replace("__CSS__", () => JSON.stringify(css)).replace("__JS__", () => JSON.stringify(js));
if (block.split("export default").length !== 2) throw new Error("the block must have exactly one export default");
fs.mkdirSync(root + "dist", { recursive: true });
fs.writeFileSync(root + "dist/fixes-block.js", block);
// Test Worker. The live site already has every older block applied, so it stands in for RS_INNER and rsFetch.
const forms = fs.readFileSync(root + "../growth/block/01-forms.js", "utf8");
const stubs = `
const LIVE = "https://assuredestates.co.uk";
// Like the real inner Worker, it hands back plain (not compressed) pages.
const RS_INNER = { async fetch(request) {
  const u = new URL(request.url), r = await fetch(LIVE + u.pathname + u.search, { redirect: "manual", headers: { accept: "text/html" } });
  const hd = new Headers(r.headers); hd.delete("content-encoding"); hd.delete("content-length");
  return new Response(r.status === 204 || r.status === 304 || (r.status > 300 && r.status < 309) ? null : r.body, { status: r.status, headers: hd });
} };
function rsFetch(request, env, ctx, inner) { return inner.fetch(request, env, ctx); }
const LB_SITEKEY = "test";
`;
fs.writeFileSync(root + "dist/test-worker.mjs", forms + "\n" + stubs + "\n" + block + "\nexport { fxPage, fxFind, fxSplice, gfBand };\n");
console.log("built", block.length, "chars; css", css.length, "; js", js.length);
