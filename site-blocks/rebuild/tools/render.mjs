// node render.mjs </path> [out.html]: runs the built block (block/dist/rebuild-block.js, or BLOCK=/abs/file.js) over
// inner = the live site (GET) + the new Page lift build, writes the HTML and checks its shape. Also proves the safety
// net: with a broken frame, a POST, a HEAD or another path the answer is the inner one, untouched. Exit 1 on a fault.
import { createRequire } from "node:module"; import { writeFileSync, mkdirSync } from "node:fs"; import { gzipSync } from "node:zlib";
const L = createRequire(import.meta.url)("./lib.js");
const p = process.argv[2] || "/sell", out = process.argv[3] || L.RB + "out/" + L.slug(p) + ".html"; mkdirSync(L.RB + "out", { recursive: true });
let bad = 0; const ok = (t, c, x = "") => { console.log((c ? "ok   " : "FAIL ") + t, x); if (!c) bad++; };
const ctx = { waitUntil() {} }, W = L.newWorker(), res = await W.fetch(L.REQ(p), {}, ctx), t = await res.text(); writeFileSync(out, t);
const old = await (await L.OLD.fetch(L.REQ(p), {}, ctx)).text();
console.log(p, "->", out);
ok("status and type", res.status === 200 && /text\/html/.test(res.headers.get("content-type")), res.headers.get("cache-control"));
ok("ordinary page, not the old one", !/__bundler/.test(t) && /id="rb-page"/.test(t));
ok("under 260 KB", Buffer.byteLength(t) < 260 * 1024, (Buffer.byteLength(t) / 1024).toFixed(1) + " KB (gzip " + (gzipSync(t).length / 1024).toFixed(1) + "); before " + (Buffer.byteLength(old) / 1024).toFixed(1) + " KB (gzip " + (gzipSync(old).length / 1024).toFixed(1) + ")");
ok("no placeholders", !/\{\{|\[object/.test(t));
ok("no link to /lettings", !/href=["']?\/lettings/.test(t));
const ids = [...t.replace(/<script[\s\S]*?<\/script>/g, "").matchAll(/\sid=["']?([\w-]+)/g)].map((m) => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
ok("no id twice", !dup.length, dup.join(","));
const keys = [...t.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).filter((x) => x.length > 60), twice = keys.filter((x, i) => keys.indexOf(x) !== i);
ok("no script twice", !twice.length, twice.map((x) => x.slice(0, 50)).join(" | "));
for (const m of t.matchAll(/ld\+json"?[^>]*>([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { ok("JSON-LD", false, e.message); } }
// the safety net
const same = async (name, inner, req) => { const w = L.wrap(L.NEWBLOCK, "RB_INNER", inner).worker, a = await (await w.fetch(req, {}, ctx)).text(), b = await (await inner.fetch(req, {}, ctx)).text(); ok("safety: " + name, a === b); };
const broken = (f) => ({ async fetch(r, e, c) { const x = await L.OLD.fetch(r, e, c); if (!/\/glossary$/.test(new URL(r.url).pathname)) return x; return f(x); } });
const txt = (f) => broken(async (x) => new Response(f(await x.text()), { headers: { "content-type": "text/html" } }));
await same("frame page gone", broken(() => new Response("no", { status: 404 })), L.REQ(p));
await same("frame throws", broken(() => { throw new Error("x"); }), L.REQ(p));
for (const m of ['<section id="ae-give"', "</main>", "ae-mobile.", 'id="po2-js"', 'id="hx-hdr"', "</head>", 'class="rs rs-in"']) await same("frame without " + m, txt((s) => s.split(m).join("")), L.REQ(p));
await same("another page", L.OLD, L.REQ("/contact"));
const echo = { async fetch(r) { return new Response(r.method + " " + new URL(r.url).pathname); } };
for (const m of ["POST", "HEAD"]) { const w = L.wrap(L.NEWBLOCK, "RB_INNER", echo).worker; const r = await (await w.fetch(new Request(L.SITE + p, { method: m }), {}, ctx)).text(); ok("safety: " + m + " goes to the inner Worker", r === m + " " + p); }
console.log(bad ? bad + " FAULTS" : "all good"); process.exit(bad ? 1 : 0);
