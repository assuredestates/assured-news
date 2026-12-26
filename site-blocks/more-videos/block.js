// ==== More videos (26 Dec 2026): two more silent auto-playing videos Thanby sent ====
// VP_ prefix. Wraps the handler above. Same set-up as the Site videos (VD_) and Commercial videos (VO_) blocks:
//  - /how-we-market: living room viewing clip in place of the photo beside "Once it is live" (viewings).
//  - /instant-valuation: agent outside a house clip in place of the street photo above "Get a figure you can rely on".
// Muted, loop, inline on iPhone, loads near the screen, pauses off screen, still for reduce-motion. No captions.
// Files: site-media/more-videos/ at commit VP_SHA, served from /_vp/<first 7>/<file>.
// Wiring: the block above ends with `export default X;` -> change that line to `const VP_INNER_PREV = X;`, then paste
// this block after it (it holds the only `export default`). Off switch: VP_ON = false.
const VP_ON = true;
const VP_SHA = "5143b319c9a5a013bb328070910ed7caeb939289";
const VP_BASE = "/_vp/" + VP_SHA.slice(0, 7) + "/";
const VP_RAW = "https://raw.githubusercontent.com/assuredestates/assured-news/" + VP_SHA + "/site-media/more-videos/";
const VP_NAMES = ["agent-outside-property", "living-room-viewing"];
const VP_TYPES = { mp4: "video/mp4", webm: "video/webm", jpg: "image/jpeg" };
function vpVideo(n, extra) {
  const b = VP_BASE + n;
  return '<video class="vp-v" muted loop playsinline autoplay preload="none" poster="' + b + '.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture data-vp' + (extra || "") + '>' +
    '<source data-src="' + b + '-phone.mp4" type="video/mp4" media="(max-width: 700px)">' +
    '<source data-src="' + b + '.webm" type="video/webm">' +
    '<source data-src="' + b + '.mp4" type="video/mp4"></video>';
}
const VP_JS = `<script data-vp-js>(function(){var vs=document.querySelectorAll("video[data-vp]");if(!vs.length)return;
var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function play(v){if(still)return;var p=v.play();if(p&&p.catch)p.catch(function(){});}
function load(v){if(v.__vp)return;v.__vp=1;v.querySelectorAll("source[data-src]").forEach(function(s){s.src=s.getAttribute("data-src");});
if(still){v.removeAttribute("autoplay");v.preload="metadata";}v.load();play(v);}
if(!("IntersectionObserver" in window)){vs.forEach(load);return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){load(v);if(v.paused)play(v);}else if(v.__vp&&!v.paused){v.pause();}});},{rootMargin:"300px 0px"});
vs.forEach(function(v){io.observe(v);});})();</script>`;
const VP_PAGES = {
  "/how-we-market": {
    css: `.mk-ap .vp-v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:35% 50%;display:block}
@media (max-width:900px){.mk-ap .vp-v{position:static;aspect-ratio:7/5;height:auto}}`,
    edit(h) {
      const s = h.indexOf('<div class="mk-ap">'); if (s < 0) return null;
      const a = h.indexOf("<img", s), b = h.indexOf(">", a), e = h.indexOf("</div>", s);
      if (a < 0 || b < 0 || b > e) return null;
      return h.slice(0, a) + vpVideo("living-room-viewing") + h.slice(b + 1);
    }
  },
  "/instant-valuation": {
    css: `.vw-in .vp-v{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 40%}`,
    edit(h) {
      const s = h.indexOf('<figure class="vw-pic vw-in">'); if (s < 0) return null;
      const a = h.indexOf("<img", s), b = h.indexOf(">", a), e = h.indexOf("</figure>", s);
      if (a < 0 || b < 0 || b > e) return null;
      return h.slice(0, a) + vpVideo("agent-outside-property") + h.slice(b + 1);
    }
  }
};
function vpHtml(h, path) {
  const pg = VP_PAGES[path];
  if (!pg || h.includes("data-vp-js")) return h;
  const out = pg.edit(h); if (!out) return h;
  h = out;
  const hd = h.indexOf("</head>");
  if (hd > 0) h = h.slice(0, hd) + "<style data-vp>" + pg.css + "</style>" + h.slice(hd);
  const bd = h.lastIndexOf("</body>");
  return bd > 0 ? h.slice(0, bd) + VP_JS + h.slice(bd) : h + VP_JS;
}
async function vpMedia(request, path, ctx) {
  const name = path.slice(VP_BASE.length);
  const m = /^([a-z-]+?)(-phone)?\.(mp4|webm|jpg)$/.exec(name);
  if (!path.startsWith(VP_BASE) || !m || !VP_NAMES.includes(m[1]) || (m[2] && m[3] !== "mp4")) return new Response("Not found", { status: 404 });
  const base = { "content-type": VP_TYPES[m[3]], "cache-control": "public, max-age=2592000, immutable", "accept-ranges": "bytes", "x-content-type-options": "nosniff" };
  const key = new Request(new URL(request.url).origin + path);
  let cache = null, full = null;
  try { cache = caches.default; full = await cache.match(key); } catch (e) { /* no cache here */ }
  if (!full) {
    const r = await fetch(VP_RAW + name, { cf: { cacheTtl: 2592000, cacheEverything: true } });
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
const VP_INNER = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (VP_ON && url.pathname.startsWith("/_vp/") && (request.method === "GET" || request.method === "HEAD")) {
      try { return await vpMedia(request, url.pathname, ctx); } catch (e) { return new Response("Not available", { status: 502 }); }
    }
    const res = await VP_INNER_PREV.fetch(request, env, ctx);
    if (!VP_ON || request.method !== "GET" || res.status !== 200) return res;
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (!VP_PAGES[path] || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    try {
      const t = await res.text(), h = new Headers(res.headers); h.delete("content-length");
      return new Response(vpHtml(t, path), { status: 200, headers: h });
    } catch (e) { return res; }
  }
};
export default VP_INNER;
// ==== end More videos ====
