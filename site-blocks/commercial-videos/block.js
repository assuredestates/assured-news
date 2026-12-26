// ==== Commercial videos (26 Dec 2026): three silent auto-playing office videos Thanby sent "for the commmerical stuff" ====
// VO_ prefix. Wraps the handler above. Same set-up as the Site videos block (VD_):
//  - /commercial: office floor plan clip beside the three steps in "What happens next" (like /sell).
//  - /commercial: office walkthrough clip in place of the photo behind "One named person, start to finish".
//  - /how-we-market-commercial: office entrance clip in place of the wide photo above "Every Friday, an update".
// Muted, loop, inline on iPhone, loads near the screen, pauses off screen, still for reduce-motion. No captions.
// Files: site-media/commercial-videos/ at commit VO_SHA, served from /_vo/<first 7>/<file>.
// Wiring: the block above ends with `export default X;` -> change that line to `const VO_INNER_PREV = X;`, then paste
// this block after it (it holds the only `export default`). Off switch: VO_ON = false.
const VO_ON = true;
const VO_SHA = "f678ce7ca4114fa460e547a218cce06671c0098d";
const VO_BASE = "/_vo/" + VO_SHA.slice(0, 7) + "/";
const VO_RAW = "https://raw.githubusercontent.com/assuredestates/assured-news/" + VO_SHA + "/site-media/commercial-videos/";
const VO_NAMES = ["office-floor-plan", "office-entrance", "office-walkthrough"];
const VO_TYPES = { mp4: "video/mp4", webm: "video/webm", jpg: "image/jpeg" };
function voVideo(n, extra) {
  const b = VO_BASE + n;
  return '<video class="vo-v" muted loop playsinline autoplay preload="none" poster="' + b + '.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture data-vo' + (extra || "") + '>' +
    '<source data-src="' + b + '-phone.mp4" type="video/mp4" media="(max-width: 700px)">' +
    '<source data-src="' + b + '.webm" type="video/webm">' +
    '<source data-src="' + b + '.mp4" type="video/mp4"></video>';
}
const VO_JS = `<script data-vo-js>(function(){var vs=document.querySelectorAll("video[data-vo]");if(!vs.length)return;
var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function play(v){if(still)return;var p=v.play();if(p&&p.catch)p.catch(function(){});}
function load(v){if(v.__vo)return;v.__vo=1;v.querySelectorAll("source[data-src]").forEach(function(s){s.src=s.getAttribute("data-src");});
if(still){v.removeAttribute("autoplay");v.preload="metadata";}v.load();play(v);}
if(!("IntersectionObserver" in window)){vs.forEach(load);return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){load(v);if(v.paused)play(v);}else if(v.__vo&&!v.paused){v.pause();}});},{rootMargin:"300px 0px"});
vs.forEach(function(v){io.observe(v);});})();</script>`;
// Clip beside "What happens next" on /commercial. Was the floor plan clip; Thanby asked 26 Dec 2026 to swap it for something
// that fits the steps (we visit, appraisal in writing, you decide), so it is now the arrival at an office building.
const VO_HOW_CLIP = "office-entrance";
// Thanby 26 Dec 2026: videos only in small spaces. The two full-width clips (walkthrough behind "One named person" on
// /commercial, entrance on /how-we-market-commercial) are off, so the original photos show again.
const VO_BIG = false;
const VO_PAGES = {
  "/commercial": {
    css: `.sx-how .vo-row{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:56px;align-items:center}
.sx-how .vo-fig{margin:0;position:relative;background:#23262B;aspect-ratio:16/9;overflow:hidden}
.sx-how .vo-fig .vo-v,.sx-fri .vo-v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.sx-how .vo-row ol{display:block;margin:0;padding:0}.sx-how .vo-row li{grid-template-columns:60px 1fr;padding:18px 0 20px}
.sx-how .vo-row li:first-child{padding-top:0;border-top:0}.sx-how .vo-row li:last-child{padding-bottom:0}
.sx-how .vo-row i{font-size:52px}.sx-how .vo-row p{max-width:none}
@media (max-width:900px){.sx-how .vo-row{grid-template-columns:1fr;gap:8px}.sx-how .vo-row li:first-child{padding-top:16px;border-top:1px solid #23262B}}`,
    edit(h) {
      const s = h.indexOf('<section class="sx-sec sx-how">'); if (s < 0) return null;
      const a = h.indexOf("<ol>", s), b = h.indexOf("</ol>", a), end = h.indexOf("</section>", s);
      if (a < 0 || b < 0 || end < 0 || b > end) return null;
      h = h.slice(0, a) + '<div class="vo-row"><figure class="vo-fig">' + voVideo(VO_HOW_CLIP) + '</figure>' + h.slice(a, b + 5) + "</div>" + h.slice(b + 5);
      const f = h.indexOf('<section class="sx-fri">');
      if (VO_BIG && f > 0) {
        const p0 = h.indexOf("<picture", f), p1 = h.indexOf("</picture>", p0), d = h.indexOf('<div class="sx-in">', f);
        if (p0 > 0 && p1 > p0 && p1 < d) h = h.slice(0, p0) + '<picture class="vo-pic">' + voVideo("office-walkthrough") + "</picture>" + h.slice(p1 + 10);
      }
      return h;
    }
  },
  "/how-we-market-commercial": {
    css: `.mc-fp .vo-v{display:block;width:100%;height:clamp(320px,36vw,600px);object-fit:cover;object-position:50% 40%}@media (max-width:900px){.mc-fp .vo-v{height:auto;aspect-ratio:16/9}}`,
    edit(h) {
      if (!VO_BIG) return null;
      const s = h.indexOf('<div class="mc-fp">'); if (s < 0) return null;
      const p0 = h.indexOf("<picture", s), p1 = h.indexOf("</picture>", p0), e = h.indexOf("</div>", s);
      if (p0 < 0 || p1 < 0 || p1 > e) return null;
      return h.slice(0, p0) + '<picture class="vo-pic">' + voVideo("office-entrance") + "</picture>" + h.slice(p1 + 10);
    }
  }
};
function voHtml(h, path) {
  const pg = VO_PAGES[path];
  if (!pg || h.includes("data-vo-js")) return h;
  const out = pg.edit(h); if (!out) return h;
  h = out;
  const hd = h.indexOf("</head>");
  if (hd > 0) h = h.slice(0, hd) + "<style data-vo>" + pg.css + "</style>" + h.slice(hd);
  const bd = h.lastIndexOf("</body>");
  return bd > 0 ? h.slice(0, bd) + VO_JS + h.slice(bd) : h + VO_JS;
}
async function voMedia(request, path, ctx) {
  const name = path.slice(VO_BASE.length);
  const m = /^([a-z-]+?)(-phone)?\.(mp4|webm|jpg)$/.exec(name);
  if (!path.startsWith(VO_BASE) || !m || !VO_NAMES.includes(m[1]) || (m[2] && m[3] !== "mp4")) return new Response("Not found", { status: 404 });
  const base = { "content-type": VO_TYPES[m[3]], "cache-control": "public, max-age=2592000, immutable", "accept-ranges": "bytes", "x-content-type-options": "nosniff" };
  const key = new Request(new URL(request.url).origin + path);
  let cache = null, full = null;
  try { cache = caches.default; full = await cache.match(key); } catch (e) { /* no cache here */ }
  if (!full) {
    const r = await fetch(VO_RAW + name, { cf: { cacheTtl: 2592000, cacheEverything: true } });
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
const VO_INNER = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (VO_ON && url.pathname.startsWith("/_vo/") && (request.method === "GET" || request.method === "HEAD")) {
      try { return await voMedia(request, url.pathname, ctx); } catch (e) { return new Response("Not available", { status: 502 }); }
    }
    const res = await VO_INNER_PREV.fetch(request, env, ctx);
    if (!VO_ON || request.method !== "GET" || res.status !== 200) return res;
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (!VO_PAGES[path] || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    try {
      const t = await res.text(), h = new Headers(res.headers); h.delete("content-length");
      return new Response(voHtml(t, path), { status: 200, headers: h });
    } catch (e) { return res; }
  }
};
export default VO_INNER;
// ==== end Commercial videos ====
