// node harness/run-block.mjs <saved dir> <expected dir>
// Runs the BUILT block (dist/no-vat-block.js and dist/no-vat-outer.js) as the Worker would: a fake inner Worker
// serves each saved file, the request goes through the outer wrapper, then (as Polish v2 would) the inner one.
// HTML and /llms*.txt must come out equal to harness/apply.mjs's output in <expected dir>; anything else
// (scripts, CSS) must come out unchanged. Prints the slowest pages.
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const here = path.dirname(new URL(import.meta.url).pathname);
const [inDir, expDir] = process.argv.slice(2);
const block = fs.readFileSync(path.join(here, "../dist/no-vat-block.js"), "utf8");
const outer = fs.readFileSync(path.join(here, "../dist/no-vat-outer.js"), "utf8");
const files = fs.readdirSync(inDir);
const typeOf = (f) => f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".txt") ? "text/plain; charset=utf-8"
  : f.endsWith(".js") ? "text/javascript; charset=utf-8" : "application/octet-stream";
const pathOf = (f) => f.endsWith(".txt") ? "/" + f.slice(1) : "/" + f.replace(/\.html$/, "");
const ctx = { Response, Headers, Request, URL, TextEncoder, console,
  NV_INNER: { fetch: async (req) => { const f = decodeURIComponent(new URL(req.url).searchParams.get("f"));
    return new Response(fs.readFileSync(path.join(inDir, f)), { status: 200, headers: { "content-type": typeOf(f), etag: "x" } }); } } };
vm.createContext(ctx);
vm.runInContext(block + "\nconst NV2_INNER = { fetch: (r, e, c) => PO2_INNER.fetch(r, e, c) };\n" +
  outer.replace("export default", "this.__w =") + "\nthis.nvText = nvText;", ctx);
let ok = 0, bad = 0, same = 0; const times = [];
for (const f of files) {
  const url = "https://www.assuredestates.co.uk" + pathOf(f).replace(/^\/\/+/, "/") + "?f=" + encodeURIComponent(f);
  const t0 = performance.now();
  const r = await ctx.__w.fetch(new Request(url), {}, { waitUntil() {} });
  const got = await r.text();
  times.push([performance.now() - t0, f]);
  const raw = fs.readFileSync(path.join(inDir, f), "utf8");
  const isText = typeOf(f).startsWith("text/html") || (typeOf(f).startsWith("text/plain") && /^\/llms(-full)?\.txt$/.test(pathOf(f)));
  const want = isText ? fs.readFileSync(path.join(expDir, f), "utf8") : raw;
  if (got === want) { ok++; if (got === raw) same++; } else { bad++; console.log("DIFFERENT", f); }
  if (isText && got !== raw && r.headers.get("etag")) { bad++; console.log("ETAG KEPT", f); }
}
times.sort((a, b) => b[0] - a[0]);
console.log({ files: files.length, ok, unchanged: same, bad, slowest: times.slice(0, 3).map(([t, f]) => f + " " + t.toFixed(1) + " ms"),
  totalMs: Math.round(times.reduce((a, b) => a + b[0], 0)) });
