// ==== HD videos (26 Dec 2026): every site video in 4K / 1080p / 720p, plus six more clips ====
// HV_ prefix. Wraps the handler above. Thanby sent the 4K originals of every clip ("here you go = all the 4k verisons").
// 1. Swaps the files of the videos the Consultation (CV_), Site videos (VD_) and Commercial videos (VO_) blocks add:
//    big high-resolution screens get the 4K file, phones a 720p file, everything else 1080p. Those blocks' own
//    scripts still load and play them (they read the data-src of each <source>, which honours its media query).
// 2. Adds six more silent auto-playing clips, with the same loading rules:
//    /how-we-market: living room viewing beside "Once it is live"; aerial homes behind "Drone footage, if you want it".
//    /instant-valuation: agent outside a house above "Get a figure you can rely on".
//    /estate-agency: bungalow patio visit on step 1 "We come and see it"; viewing by the window on step 3 "Buyers come round";
//    kitchen chat on step 4 "You pick the buyer".
// Files: site-media/hd-videos/ at commit HV_SHA, served from /_hv/<first 7>/<name>-<2160|1080|720>.mp4 and <name>.jpg.
// Wiring: the block above ends with `export default X;` -> change that line to `const HV_INNER_PREV = X;`, then paste
// this block after it (it holds the only `export default`). Off switch: HV_ON = false (the 432p videos come back).
const HV_ON = true;
const HV_SHA = "99d7f223d2c72c75acc08683221dade5a9fcdb5a";
const HV_BASE = "/_hv/" + HV_SHA.slice(0, 7) + "/";
const HV_RAW = "https://raw.githubusercontent.com/assuredestates/assured-news/" + HV_SHA + "/site-media/hd-videos/";
const HV_NAMES = ["consultation", "family-viewing", "interior-photography", "property-consultation", "office-floor-plan", "office-entrance",
  "office-walkthrough", "living-room-viewing", "agent-outside-property", "aerial-homes", "kitchen-viewing", "bungalow-patio", "window-viewing"];
function hvSources(n) {
  const b = HV_BASE + n;
  return '<source data-src="' + b + '-2160.mp4" type="video/mp4" media="(min-width: 1201px) and (min-resolution: 1.5dppx)">' +
    '<source data-src="' + b + '-720.mp4" type="video/mp4" media="(max-width: 700px)">' +
    '<source data-src="' + b + '-1080.mp4" type="video/mp4">';
}
function hvVideo(n, cls) {
  return '<video class="hv-v' + (cls ? " " + cls : "") + '" muted loop playsinline autoplay preload="none" poster="' + HV_BASE + n + '.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture data-hv>' + hvSources(n) + "</video>";
}
// The videos the earlier blocks put in: same name, new files.
function hvSwapOld(h) {
  return h.replace(/<video\b([^>]*\bdata-(?:cv|vd|vo)\b[^>]*)>([\s\S]*?)<\/video>/g, (all, attrs) => {
    const m = /poster="\/_(?:cv|vd|vo)\/[0-9a-f]{7}\/([a-z-]+)\.jpg"/.exec(attrs);
    if (!m || !HV_NAMES.includes(m[1])) return all;
    return "<video" + attrs.replace(m[0], 'poster="' + HV_BASE + m[1] + '.jpg"') + ">" + hvSources(m[1]) + "</video>";
  });
}
const HV_JS = `<script data-hv-js>(function(){var vs=document.querySelectorAll("video[data-hv]");if(!vs.length)return;
var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function play(v){if(still)return;var p=v.play();if(p&&p.catch)p.catch(function(){});}
function load(v){if(v.__hv)return;v.__hv=1;v.querySelectorAll("source[data-src]").forEach(function(s){s.src=s.getAttribute("data-src");});
if(still){v.removeAttribute("autoplay");v.preload="metadata";}v.load();play(v);}
if(!("IntersectionObserver" in window)){vs.forEach(load);return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){load(v);if(v.paused)play(v);}else if(v.__hv&&!v.paused){v.pause();}});},{rootMargin:"300px 0px"});
vs.forEach(function(v){io.observe(v);});})();</script>`;
function hvSwapImg(h, start, endTag, name, cls) {
  const s = h.indexOf(start); if (s < 0) return h;
  const e = h.indexOf(endTag, s); if (e < 0) return h;
  const p0 = h.indexOf("<picture", s), p1 = h.indexOf("</picture>", s);
  if (p0 > 0 && p1 > p0 && p1 < e) return h.slice(0, p0) + hvVideo(name, cls) + h.slice(p1 + 10);
  const a = h.indexOf("<img", s), b = h.indexOf(">", a);
  if (a > 0 && b > a && b < e) return h.slice(0, a) + hvVideo(name, cls) + h.slice(b + 1);
  return h;
}
const HV_PAGES = {
  "/how-we-market": {
    css: `.mk-ap .hv-v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:35% 50%;display:block}
.mk-air .hv-v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
@media (max-width:900px){.mk-ap .hv-v{position:static;aspect-ratio:7/5;height:auto}.mk-air .hv-v{height:calc(100% - 100px)}}`,
    edit(h) {
      h = hvSwapImg(h, '<div class="mk-ap">', "</div>", "living-room-viewing");
      return hvSwapImg(h, '<section class="mk-air"', '<div class="sx-in">', "aerial-homes");
    }
  },
  "/instant-valuation": {
    css: `.vw-in .hv-v{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 40%}`,
    edit(h) { return hvSwapImg(h, '<figure class="vw-pic vw-in">', "</figure>", "agent-outside-property"); }
  },
  "/estate-agency": {
    css: `.ea-ph .hv-v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 50%;display:block}
@media (max-width:900px){.ea-ph .hv-v{position:static;height:auto;aspect-ratio:5/4}}`,
    edit(h) {
      h = hvSwapImg(h, '<div class="ea-p" id="step-1">', "</div>", "bungalow-patio");
      h = hvSwapImg(h, '<div class="ea-p" id="step-3">', "</div>", "window-viewing");
      return hvSwapImg(h, '<div class="ea-p" id="step-4">', "</div>", "kitchen-viewing");
    }
  }
};
function hvHtml(h, path) {
  if (h.includes("data-hv-js")) return h;
  const before = h;
  if (/\bdata-(?:cv|vd|vo)\b/.test(h)) h = hvSwapOld(h);
  const pg = HV_PAGES[path];
  let added = false;
  if (pg) { const n = pg.edit(h); if (n !== h) { h = n; added = true; } }
  if (h === before) return h;
  const hd = h.indexOf("</head>");
  if (added && hd > 0) h = h.slice(0, hd) + "<style data-hv>" + pg.css + "</style>" + h.slice(hd);
  if (!added) return h;
  const bd = h.lastIndexOf("</body>");
  return bd > 0 ? h.slice(0, bd) + HV_JS + h.slice(bd) : h + HV_JS;
}
async function hvMedia(request, path, ctx) {
  const name = path.slice(HV_BASE.length);
  const m = /^([a-z-]+?)(?:-(2160|1080|720)\.mp4|\.jpg)$/.exec(name);
  if (!path.startsWith(HV_BASE) || !m || !HV_NAMES.includes(m[1])) return new Response("Not found", { status: 404 });
  const type = m[2] ? "video/mp4" : "image/jpeg";
  const base = { "content-type": type, "cache-control": "public, max-age=2592000, immutable", "accept-ranges": "bytes", "x-content-type-options": "nosniff" };
  const key = new Request(new URL(request.url).origin + path);
  let cache = null, full = null;
  try { cache = caches.default; full = await cache.match(key); } catch (e) { /* no cache here */ }
  if (!full) {
    const r = await fetch(HV_RAW + name, { cf: { cacheTtl: 2592000, cacheEverything: true } });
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
const HV_INNER = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (HV_ON && url.pathname.startsWith("/_hv/") && (request.method === "GET" || request.method === "HEAD")) {
      try { return await hvMedia(request, url.pathname, ctx); } catch (e) { return new Response("Not available", { status: 502 }); }
    }
    const res = await HV_INNER_PREV.fetch(request, env, ctx);
    if (!HV_ON || request.method !== "GET" || res.status !== 200) return res;
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (!(path in HV_PAGES) && !["/sell", "/buy", "/valuation", "/commercial", "/how-we-market-commercial"].includes(path)) return res;
    if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
    try {
      const t = await res.text(), h = new Headers(res.headers); h.delete("content-length");
      return new Response(hvHtml(t, path), { status: 200, headers: h });
    } catch (e) { return res; }
  }
};
export default HV_INNER;
// ==== end HD videos ====
