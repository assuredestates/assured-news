// ==== Site videos (26 Dec 2026): three more silent auto-playing videos Thanby sent ====
// VD_ prefix. Wraps the handler above. Thanby: "add theses vids where appripriate - i think one for marketing".
//  - /how-we-market: interior photography clip in a new band after the top section ("Every room photographed properly").
//  - /buy: family viewing clip in a new band ("Viewings, your way") just above the viewing checklist.
//  - /valuation: property consultation clip in place of the "Home visit" card photo.
// Each plays muted, loops, plays inline on iPhone, loads when near the screen, pauses off screen, and stays still for
// visitors who ask for less motion (the still picture shows instead). No captions (Thanby: no "illustrative" labels).
// Files: site-media/videos/ in assuredestates/assured-news at commit VD_SHA, served from /_vd/<first 7>/<file>.
// Wiring: the block above ends with `export default X;` -> change that line to `const VD_INNER_PREV = X;`, then paste
// this block after it (it holds the only `export default`). Off switch: VD_ON = false (or empty VD_PAGES entries).
const VD_ON = true;
const VD_SHA = "c3c5e3da12474964449de965d7f4057fe0548569";
const VD_BASE = "/_vd/" + VD_SHA.slice(0, 7) + "/";
const VD_RAW = "https://raw.githubusercontent.com/assuredestates/assured-news/" + VD_SHA + "/site-media/videos/";
const VD_NAMES = ["family-viewing", "interior-photography", "property-consultation"];
const VD_TYPES = { mp4: "video/mp4", webm: "video/webm", jpg: "image/jpeg" };
function vdVideo(n, extra) {
  const b = VD_BASE + n;
  return '<video class="vd-v" muted loop playsinline autoplay preload="none" poster="' + b + '.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture data-vd' + (extra || "") + '>' +
    '<source data-src="' + b + '-phone.mp4" type="video/mp4" media="(max-width: 700px)">' +
    '<source data-src="' + b + '.webm" type="video/webm">' +
    '<source data-src="' + b + '.mp4" type="video/mp4"></video>';
}
const VD_JS = `<script data-vd-js>(function(){var vs=document.querySelectorAll("video[data-vd]");if(!vs.length)return;
var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function play(v){if(still)return;var p=v.play();if(p&&p.catch)p.catch(function(){});}
function load(v){if(v.__vd)return;v.__vd=1;v.querySelectorAll("source[data-src]").forEach(function(s){s.src=s.getAttribute("data-src");});
if(still){v.removeAttribute("autoplay");v.preload="metadata";}v.load();play(v);}
if(!("IntersectionObserver" in window)){vs.forEach(load);return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){load(v);if(v.paused)play(v);}else if(v.__vd&&!v.paused){v.pause();}});},{rootMargin:"300px 0px"});
vs.forEach(function(v){io.observe(v);});})();</script>`;
const VD_BAND_CSS = `.vd-band{background:#fff;padding:72px 0}.vd-band .vd-row{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:56px;align-items:center}
.vd-band figure{margin:0;position:relative;aspect-ratio:16/9;overflow:hidden;background:#23262B}.vd-band .vd-v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.vd-band h2{margin:0 0 14px}.vd-band p{margin:0 0 20px;color:#5C6067;font-size:18px;line-height:1.6;max-width:30em}
@media (max-width:900px){.vd-band{padding:40px 0}.vd-band .vd-row{grid-template-columns:1fr;gap:22px}.vd-band p{font-size:16px}}`;
const VD_PAGES = {
  "/how-we-market": {
    css: VD_BAND_CSS,
    edit(h) {
      const s = h.indexOf('<section class="mk-hero"'); if (s < 0) return null;
      const e = h.indexOf("</section>", s); if (e < 0) return null;
      const band = '<section class="vd-band" aria-labelledby="vd-ph"><div class="sx-in vd-row"><figure>' + vdVideo("interior-photography") + '</figure>' +
        '<div><h2 id="vd-ph">Every room photographed properly</h2><p>Professional photographs are included in the fee, taken at a time that suits you. You see every one before your home goes live.</p>' +
        '<a class="sx-go" href="/guides/preparing-your-home-for-viewings">Get your home ready</a></div></div></section>';
      return h.slice(0, e + 10) + band + h.slice(e + 10);
    }
  },
  "/buy": {
    css: VD_BAND_CSS + `.bx-band{background:#FBF7F2}`,
    edit(h) {
      const s = h.indexOf('<section class="sx-sec bx-gd" id="viewing">'); if (s < 0) return null;
      const band = '<section class="vd-band bx-band" aria-labelledby="vd-vh"><div class="sx-in vd-row"><figure>' + vdVideo("family-viewing") + '</figure>' +
        '<div><h2 id="vd-vh">Viewings, your way</h2><p>When a home you like comes up, we arrange the viewing. We show you round, or the owner does, and you can ask us anything before you go.</p>' +
        '<a class="sx-go" href="/guides/what-to-check-at-a-viewing">What to check at a viewing</a></div></div></section>';
      return h.slice(0, s) + band + h.slice(s);
    }
  },
  "/valuation": {
    css: `.vc-card figure{position:relative}.vc-card figure .vd-v{display:block;width:100%;height:100%;object-fit:cover}`,
    edit(h) {
      const s = h.indexOf('<article class="vc-card"><figure>'); if (s < 0) return null;
      const a = h.indexOf("<img", s), b = h.indexOf(">", a), f = h.indexOf("</figure>", s);
      if (a < 0 || b < 0 || b > f) return null;
      return h.slice(0, a) + vdVideo("property-consultation") + h.slice(b + 1);
    }
  }
};
function vdHtml(h, path) {
  const pg = VD_PAGES[path];
  if (!pg || h.includes("data-vd-js")) return h;
  const out = pg.edit(h); if (!out) return h;
  h = out;
  const hd = h.indexOf("</head>");
  if (hd > 0) h = h.slice(0, hd) + "<style data-vd>" + pg.css + "</style>" + h.slice(hd);
  const bd = h.lastIndexOf("</body>");
  return bd > 0 ? h.slice(0, bd) + VD_JS + h.slice(bd) : h + VD_JS;
}
async function vdMedia(request, path, ctx) {
  const name = path.slice(VD_BASE.length);
  const m = /^([a-z-]+?)(-phone)?\.(mp4|webm|jpg)$/.exec(name);
  if (!path.startsWith(VD_BASE) || !m || !VD_NAMES.includes(m[1]) || (m[2] && m[3] !== "mp4")) return new Response("Not found", { status: 404 });
  const base = { "content-type": VD_TYPES[m[3]], "cache-control": "public, max-age=2592000, immutable", "accept-ranges": "bytes", "x-content-type-options": "nosniff" };
  const key = new Request(new URL(request.url).origin + path);
  let cache = null, full = null;
  try { cache = caches.default; full = await cache.match(key); } catch (e) { /* no cache here */ }
  if (!full) {
    const r = await fetch(VD_RAW + name, { cf: { cacheTtl: 2592000, cacheEverything: true } });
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
const VD_INNER = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (VD_ON && url.pathname.startsWith("/_vd/") && (request.method === "GET" || request.method === "HEAD")) {
      try { return await vdMedia(request, url.pathname, ctx); } catch (e) { return new Response("Not available", { status: 502 }); }
    }
    const res = await VD_INNER_PREV.fetch(request, env, ctx);
    if (!VD_ON || request.method !== "GET" || res.status !== 200) return res;
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (!VD_PAGES[path] || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    try {
      const t = await res.text(), h = new Headers(res.headers); h.delete("content-length");
      return new Response(vdHtml(t, path), { status: 200, headers: h });
    } catch (e) { return res; }
  }
};
export default VD_INNER;
// ==== end Site videos ====
