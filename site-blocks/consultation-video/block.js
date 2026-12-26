// ==== Consultation video (26 Dec 2026): silent auto-playing video on /sell, "What happens next" ====
// CV_ prefix. Wraps the handler above. Thanby sent a 15-second clip of a valuation chat at a kitchen table and asked
// for it to be used somewhere and to start by itself. On /sell it sits beside the three steps ("We visit" ...).
// It plays muted, loops, plays inline on iPhone, loads only when the visitor scrolls near it, and stays still for
// visitors who ask their phone for less motion. No caption under it (Thanby: no "illustrative" labels).
// Files: site-media/consultation/ in assuredestates/assured-news at commit CV_SHA, served from /_cv/<sha>/<file>.
// Wiring: the block above ends with `export default X;` -> change that line to `const CV_INNER_PREV = X;`, then paste
// this block after it (it holds the only `export default`). To undo: set CV_ON = false.
const CV_ON = true;
const CV_SHA = "635a45301fbda87281f098c61c9d8bf31b823e66";
const CV_BASE = "/_cv/" + CV_SHA.slice(0, 7) + "/";
const CV_RAW = "https://raw.githubusercontent.com/assuredestates/assured-news/" + CV_SHA + "/site-media/consultation/";
const CV_FILES = { "consultation.mp4": "video/mp4", "consultation-phone.mp4": "video/mp4", "consultation.webm": "video/webm", "consultation.jpg": "image/jpeg" };
const CV_CSS = `<style data-cv>
.sx-how .cv-row{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:56px;align-items:center}
.sx-how .cv-vid{margin:0;position:relative;background:#23262B;aspect-ratio:16/9;overflow:hidden}
.sx-how .cv-vid video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.sx-how .cv-row ol{display:block;margin:0;padding:0}
.sx-how .cv-row li{grid-template-columns:60px 1fr;padding:18px 0 20px}
.sx-how .cv-row li:first-child{padding-top:0;border-top:0}
.sx-how .cv-row li:last-child{padding-bottom:0}
.sx-how .cv-row i{font-size:52px}
.sx-how .cv-row p{max-width:none}
@media (max-width:900px){.sx-how .cv-row{grid-template-columns:1fr;gap:8px}.sx-how .cv-row li:first-child{padding-top:16px;border-top:1px solid #23262B}}
</style>`;
function cvFigure() {
  const b = CV_BASE;
  return '<figure class="cv-vid"><video muted loop playsinline autoplay preload="none" poster="' + b + 'consultation.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture data-cv>' +
    '<source data-src="' + b + 'consultation-phone.mp4" type="video/mp4" media="(max-width: 700px)">' +
    '<source data-src="' + b + 'consultation.webm" type="video/webm">' +
    '<source data-src="' + b + 'consultation.mp4" type="video/mp4"></video></figure>';
}
// Loads the video when it comes near the screen; keeps it still for "reduce motion"; pauses when off screen.
const CV_JS = `<script data-cv>(function(){var v=document.querySelector("video[data-cv]");if(!v)return;
var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,on=false;
function load(){if(on)return;on=true;v.querySelectorAll("source[data-src]").forEach(function(s){s.src=s.getAttribute("data-src");});
if(still){v.removeAttribute("autoplay");v.preload="metadata";}v.load();if(!still){var p=v.play();if(p&&p.catch)p.catch(function(){});}}
if(!("IntersectionObserver" in window)){load();return;}
new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){load();if(!still&&v.paused){var p=v.play();if(p&&p.catch)p.catch(function(){});}}else if(on&&!v.paused){v.pause();}});},{rootMargin:"300px 0px"}).observe(v);})();</script>`;
function cvHtml(h) {
  if (h.includes("data-cv")) return h;
  const s = h.indexOf('<section class="sx-sec sx-how">');
  if (s < 0) return h;
  const a = h.indexOf("<ol>", s), b = h.indexOf("</ol>", a), end = h.indexOf("</section>", s);
  if (a < 0 || b < 0 || end < 0 || b > end) return h;
  h = h.slice(0, a) + '<div class="cv-row">' + cvFigure() + h.slice(a, b + 5) + "</div>" + h.slice(b + 5);
  const hd = h.indexOf("</head>");
  if (hd > 0) h = h.slice(0, hd) + CV_CSS + h.slice(hd);
  const bd = h.lastIndexOf("</body>");
  return bd > 0 ? h.slice(0, bd) + CV_JS + h.slice(bd) : h + CV_JS;
}
async function cvMedia(request, path, ctx) {
  const name = path.slice(CV_BASE.length), type = CV_FILES[name];
  if (!path.startsWith(CV_BASE) || !type) return new Response("Not found", { status: 404 });
  const base = { "content-type": type, "cache-control": "public, max-age=2592000, immutable", "accept-ranges": "bytes", "x-content-type-options": "nosniff" };
  const key = new Request(new URL(request.url).origin + path);
  let cache = null, full = null;
  try { cache = caches.default; full = await cache.match(key); } catch (e) { /* no cache here */ }
  if (!full) {
    const r = await fetch(CV_RAW + name, { cf: { cacheTtl: 2592000, cacheEverything: true } });
    if (!r.ok) return new Response("Not available", { status: 502, headers: { "cache-control": "no-store" } });
    full = new Response(await r.arrayBuffer(), { status: 200, headers: base });
    try { if (cache) { const put = cache.put(key, full.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(put); } } catch (e) { /* served anyway */ }
  }
  if (request.method === "HEAD") return new Response(null, { status: 200, headers: full.headers });
  const rg = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (!rg || (rg[1] === "" && rg[2] === "")) return full;
  const buf = await full.arrayBuffer(), n = buf.byteLength;
  const a = rg[1] === "" ? Math.max(0, n - Number(rg[2])) : Number(rg[1]);
  const b = rg[1] !== "" && rg[2] !== "" ? Math.min(Number(rg[2]), n - 1) : n - 1;
  if (a >= n || a > b) return new Response(null, { status: 416, headers: { "content-range": "bytes */" + n } });
  return new Response(buf.slice(a, b + 1), { status: 206, headers: Object.assign({}, base, { "content-range": "bytes " + a + "-" + b + "/" + n, "content-length": String(b - a + 1) }) });
}
const CV_INNER = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (CV_ON && url.pathname.startsWith("/_cv/") && (request.method === "GET" || request.method === "HEAD")) {
      try { return await cvMedia(request, url.pathname, ctx); } catch (e) { return new Response("Not available", { status: 502 }); }
    }
    const res = await CV_INNER_PREV.fetch(request, env, ctx);
    if (!CV_ON || request.method !== "GET" || res.status !== 200) return res;
    try {
      const path = url.pathname.replace(/\/+$/, "") || "/";
      if (path !== "/sell" || !(res.headers.get("content-type") || "").includes("text/html")) return res;
      const t = await res.text(), h = new Headers(res.headers); h.delete("content-length");
      return new Response(cvHtml(t), { status: 200, headers: h });
    } catch (e) {}
    return res;
  }
};
export default CV_INNER;
// ==== end Consultation video ====
