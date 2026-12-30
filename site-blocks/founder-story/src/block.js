// ---------- Founder story (21 December 2026) ----------
// The owner asked on 21 December 2026 to "make our founder story better" (thread "Improve our founder story").
// This block rewrites the story part of /about only: the photo top (the photo itself is kept), "Where we come from"
// with three facts and three of the founders' own projects, "Why we started Assured Estates", "What we do
// differently" and one quoted rule. Everything from "Recently sold" down is left as it is. It also points the
// "On this page" box at the new sections and updates the page's search description.
// It wraps the finished Worker, so it sees /about last. If the page no longer has the two markers it looks for
// (the start of the photo top and the start of "Recently sold"), nothing is changed.
// Source, tests and preview: site-blocks/founder-story in the assured-news repository.
// OFF SWITCH: set FS_ON to false. Nothing else needs undoing.
const FS_ON = true;
const FS_TOP = __TOP__;
const FS_TOC = __TOC__;
const FS_DESC = __DESC__;
const FS_A = /<section class="px-hero(?: [^"]*)? px-k-about(?: [^"]*)?">/;
const FS_B = '<section class="px-sold">';
const FS_MARK = '<i class="ae-hero-img" hidden></i>';
// The page with the new story, or null when the markers are missing.
function fsPage(h) {
  const m = FS_A.exec(h);
  if (!m) return null;
  const a = m.index;
  const b = h.indexOf(FS_B, a);
  if (b === -1) return null;
  const old = h.slice(a, b);
  const img = (old.slice(m[0].length).match(/^<img [^>]*>/) || [""])[0];
  const top = FS_TOP.split("__OPEN__").join(m[0]).split("__IMG__").join(img).split("__MARK__").join(old.includes(FS_MARK) ? FS_MARK : "");
  let out = h.slice(0, a) + top + h.slice(b);
  out = out.replace(/<div class="box toc"><h3>On this page<\/h3>[\s\S]*?<\/div>/, () => FS_TOC);
  out = out.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g, (m, x, y) => x + FS_DESC + y);
  return out;
}
async function fsFetch(request, env, ctx, inner) {
  if (!FS_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  let p = "/";
  try { p = new URL(request.url).pathname; if (p.length > 1) p = p.replace(/\/+$/, ""); } catch (e) { return inner.fetch(request, env, ctx); }
  if (p !== "/about") return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let html = null;
    try {
      html = await res.text();
      const out = fsPage(html);
      if (!out) return new Response(html, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return html !== null ? new Response(html, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
export default Object.assign({}, FS_INNER, { fetch(request, env, ctx) { return fsFetch(request, env, ctx, FS_INNER); } });
// ---------- end of Founder story ----------
