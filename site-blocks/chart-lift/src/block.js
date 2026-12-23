// ---------- Chart lift (23 December 2026) ----------
// The owner asked on 23 Dec 2026 (01:14-01:16 UTC, thread "Find next website improvements"): "make all the graphs engaging and
// exciting to look at" and "i dont just want pages full of text". Each part in site-blocks/chart-lift/parts/ registers an
// HTML transform in CL_PARTS (and optional files in CL_ASSETS, served at /_cl/...). Runs on main-site HTML pages (status 200).
// OFF SWITCH: set CL_ON to false. Nothing else needs undoing.
const CL_ON = true;
const CL_PARTS = [];
const CL_ASSETS = {};
__PARTS__
// A block file asked for with ?v=<hash of its content> never changes under that address, so browsers may keep it for a year.
function clHasV(u) { try { return new URL(u).searchParams.has("v"); } catch (e) { return false; } }
async function clFetch(request, env, ctx, inner) {
  if (!CL_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let path = "/";
  try { path = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  if (CL_ASSETS[path]) {
    const [type, body] = CL_ASSETS[path];
    return new Response(request.method === "HEAD" ? null : body, { status: 200, headers: { "content-type": type, "cache-control": clHasV(request.url) ? "public, max-age=31536000, immutable" : "public, max-age=3600" } });
  }
  const res = await inner.fetch(request, env, ctx);
  if (request.method !== "GET") return res;
  try {
    if (!res || (res.status !== 200) || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    let text = null;
    try {
      text = await res.text();
      let out = text;
      for (const fn of CL_PARTS) { try { const o = fn(path, out); if (typeof o === "string" && o.length > out.length / 2) out = o; } catch (e) { /* a part that fails leaves the page as it was */ } }
      if (out === text) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, CL_INNER, { fetch(request, env, ctx) { return clFetch(request, env, ctx, CL_INNER); } });
// ---------- end of Chart lift ----------
