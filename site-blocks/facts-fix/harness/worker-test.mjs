// node harness/worker-test.mjs: loads dist/facts-fix-block.js behind a fake inner Worker and checks each path type.
import { readFileSync } from "node:fs";
const block = readFileSync(new URL("../dist/facts-fix-block.js", import.meta.url), "utf8");
const pages = { "/": '<html><head></head><body><ul class="px-tiles"><li class="px-dark px-cta">x</li></ul><p>First auction late June 2027.</p><script src="/_po2/be50030.3c0c82f6a371.js?amf=6ei0u"></script><img src="/sold-media/auction-examples/ex2.jpg"></body></html>' };
const js = readFileSync("/home/user/nxt/ff/po2/be50030.3c0c82f6a371.js", "utf8");
const seen = [];
const FF_INNER = { async fetch(req) { const u = new URL(req.url); seen.push(u.pathname + u.search);
  if (u.pathname === "/") return new Response(pages["/"], { headers: { "content-type": "text/html; charset=utf-8", "content-length": "1", etag: "x" } });
  if (u.pathname.startsWith("/_po2/")) return new Response(js, { headers: { "content-type": "application/javascript", "cache-control": "public, max-age=31536000, immutable" } });
  if (u.pathname === "/llms.txt") return new Response("Our first auction is in late June 2027.", { headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response("other", { status: 404, headers: { "content-type": "text/plain" } }); }, other: 1 };
const src = block.slice(0, block.lastIndexOf("export default")) + "return Object.assign({}, FF_INNER, { fetch(request, env, ctx) { return ffFetch(request, env, ctx, FF_INNER); } });";
const W = new Function("FF_INNER", src)(FF_INNER);
const g = (p, init) => W.fetch(new Request("https://assuredestates.co.uk" + p, init), {}, {});
let r = await g("/"); let t = await r.text();
console.log("home", r.status, r.headers.get("content-length"), r.headers.get("etag"), /around mid 2027/.test(t), /ff-css/.test(t), (t.match(/amf=6ei0u&amp;ff=[a-z0-9]+"/) || [])[0], /ex2-ff\.jpg/.test(t));
const v = (t.match(/ff=([a-z0-9]+)/) || [])[1];
r = await g("/_po2/be50030.3c0c82f6a371.js?amf=6ei0u&ff=" + v); t = await r.text();
console.log("js", r.status, r.headers.get("cache-control"), /incl\. VAT/.test(t), !/VAT on the fee/.test(t), "inner saw", seen[seen.length - 1]);
for (const p of ["/sold-media/auction-examples/ex2-ff.jpg", "/sold-media/auction-examples/ex3.jpg"]) { r = await g(p); const b = new Uint8Array(await r.arrayBuffer()); console.log("img", p, r.status, r.headers.get("content-type"), b.length, b[0] === 0xff && b[1] === 0xd8); }
r = await g("/llms.txt"); console.log("llms", await r.text());
r = await g("/", { method: "HEAD" }); console.log("head", r.status, r.headers.get("etag"));
r = await g("/nothing"); console.log("404 text", r.status, await r.text());
console.log("other export kept", W.other === 1);
