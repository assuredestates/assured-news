// node harness/run-block.mjs <raw pages dir> <expected dir from check.py>
// Runs the built block through a stand-in Worker on saved live pages and compares with check.py's output.
import { readFileSync, readdirSync } from "node:fs";
const [raw, exp] = process.argv.slice(2);
const block = readFileSync(new URL("../dist/valuation72-block.js", import.meta.url), "utf8");
const pages = Object.fromEntries(readdirSync(raw).map((f) => [f, readFileSync(raw + "/" + f)]));
const name = (p) => (p === "/" ? "index.html" : p.slice(1).replace(/\//g, "__"));
const VP_INNER = {
  async fetch(req) {
    const p = new URL(req.url).pathname, b = pages[name(p)];
    if (p === "/plain.txt") return new Response("valuation within one working day", { headers: { "content-type": "text/plain" } });
    if (!b) return new Response("nf", { status: 404, headers: { "content-type": "text/html" } });
    return new Response(b, { headers: { "content-type": "text/html; charset=utf-8", "content-length": String(b.length), etag: '"x"' } });
  },
  scheduled() { return "kept"; },
};
const mod = new Function("VP_INNER", block.replace("export default", "return") );
const W = mod(VP_INNER);
let same = 0, diff = 0, t0 = Date.now();
for (const f of Object.keys(pages)) {
  const p = f === "index.html" ? "/" : "/" + f.replace(/__/g, "/");
  const res = await W.fetch(new Request("https://assuredestates.co.uk" + p), {}, {});
  const got = Buffer.from(await res.arrayBuffer());
  const want = readFileSync(exp + "/" + f);
  if (got.equals(want)) same++; else { diff++; console.log("DIFF", f); }
  if (res.headers.get("content-length") || (res.headers.get("etag") && !got.equals(pages[f]))) console.log("HEADER LEFT", f);
}
const ms = Date.now() - t0;
const post = await W.fetch(new Request("https://assuredestates.co.uk/sell", { method: "POST" }), {}, {});
const plain = await (await W.fetch(new Request("https://assuredestates.co.uk/plain.txt"), {}, {})).text();
console.log(`pages same as check.py: ${same}, different: ${diff}, ${ms} ms for all pages`);
console.log("POST passed through untouched:", (await post.text()).includes("working day"));
console.log("non-HTML untouched:", plain === "valuation within one working day");
console.log("scheduled kept:", W.scheduled && W.scheduled() === "kept");
