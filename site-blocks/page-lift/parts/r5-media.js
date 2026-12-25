// ---- Page lift part "r5-media" (plM / PLM_): smaller homepage video and sold home photos (23 Dec 2026) ----
// Thanby's card "Use the smaller homepage video and sold home photos?" = "Yes, both" (23 Dec 2026, 20:31 UTC).
// The files are in site-media/small/ (video: libx264 CRF 26 / VP9 CRF 36; photos: NN-m.jpg 780px, NN-t.jpg 400px) and are
// served from this site at /_pl/m/<first 7 letters of the commit>/..., with byte ranges, which Safari needs for video.
//  * Home page: the three <source> addresses of the top video point at the smaller files.
//  * /sold/<home>: phones (up to 700px) take the 780px main photo and the 400px gallery photos. Computers keep the files
//    they have today, and tapping a photo still opens the full-size one.
// OFF SWITCHES: PLM_VIDEO, PLM_PHOTOS. The old files stay where they were, so switching off needs nothing else.
const PLM_VIDEO = true;
const PLM_PHOTOS = true;
const PLM_SHA = "a4e61f3624dddc4f05bf958816cd44272a67e269";
const PLM_BASE = "/_pl/m/" + PLM_SHA.slice(0, 7) + "/";
const PLM_RAW = "https://raw.githubusercontent.com/assuredestates/assured-news/" + PLM_SHA + "/site-media/small/";
// every photo that has smaller copies: home -> { number: width of the full-size file }
const PLM_SOLD = {"century-way-halesowen":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":1024,"07":1024,"09":1024,"10":1024,"11":1024,"12":1024,"13":1024,"14":1024,"15":1024,"16":1024,"17":1024},"takeaway-unit-basford":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024},"market-street-longton-3-bed":{"01":1600,"02":1600,"03":1600,"04":1600,"05":1600,"06":1600,"07":1600,"08":1600},"mount-pleasant-redditch-hotel":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":576,"07":1024,"08":1024,"09":1024,"10":768,"11":576,"12":576,"13":576,"14":576},"cradley-park-road-netherton":{"01":1200,"02":1200,"03":1200,"04":1200,"05":1200,"06":1200},"shenstone-valley-road-halesowen":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":1024,"07":1024,"08":1024,"09":1024,"10":1024,"11":1024},"drayton-road-longton":{"01":1400,"02":1400,"03":1400,"04":1400,"05":1400,"06":1400,"07":1400},"regent-drive-tividale":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":1024,"07":1024,"08":1024,"09":1024,"10":1024,"11":1024,"12":1024,"13":1024,"14":1024,"15":1024,"16":1024},"market-street-longton-1-bed":{"01":1600,"02":1600,"03":1600,"04":1600,"05":1600,"06":1600},"foley-street-fenton":{"01":1400,"02":1400,"03":1400,"04":1400,"05":1400,"06":1400},"commercial-building-cradley-heath":{"01":1360},"pitcairn-road-smethwick":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":1024,"07":1024,"08":1024,"09":1024,"10":1024,"11":1024,"12":1024,"13":1024},"downing-street-halesowen":{"01":1200,"02":1200,"03":1200,"04":1200,"05":1200,"06":1200,"07":1200,"08":1200,"09":1200,"10":1200,"11":1200},"restaurant-stoke-on-trent":{"01":800,"02":800,"03":800,"04":800,"05":800,"06":800,"07":800,"08":800,"09":800,"10":800,"11":800,"12":800,"13":800}};
const PLM_TYPES = { mp4: "video/mp4", webm: "video/webm", jpg: "image/jpeg" };
// Serves a small file; returns null when the address is not one of ours.
async function plMedia(request, path, ctx) {
  if (path.indexOf(PLM_BASE) !== 0) return null;
  const rel = path.slice(PLM_BASE.length);
  let m = /^video\/(?:hero-b|hero-b-phone)\.(mp4|webm)$/.exec(rel), ext = m && m[1];
  if (!m) { m = /^sold\/([a-z0-9-]+)\/([a-z0-9]+)-[mt]\.jpg$/.exec(rel); if (m && PLM_SOLD[m[1]] && PLM_SOLD[m[1]][m[2]]) ext = "jpg"; }
  if (!ext) return new Response("Not found", { status: 404 });
  const base = { "content-type": PLM_TYPES[ext], "cache-control": "public, max-age=2592000, immutable", "accept-ranges": "bytes", "x-content-type-options": "nosniff" };
  const key = new Request(new URL(request.url).origin + path);
  let cache = null, full = null;
  try { cache = caches.default; full = await cache.match(key); } catch (e) { /* no cache here */ }
  if (!full) {
    const r = await fetch(PLM_RAW + rel, { cf: { cacheTtl: 2592000, cacheEverything: true } });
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
PL_PARTS.push(function plMPages(path, html) {
  if (PLM_VIDEO && path === "/") {
    return html.replace(/(<source\b[^>]*\bsrc=")\/site-video\/(hero-b(?:-phone)?\.(?:mp4|webm))(?:\?v=\d+)?"/g, (m, a, f) => a + PLM_BASE + "video/" + f + '"');
  }
  if (!PLM_PHOTOS || path.indexOf("/sold/") !== 0) return html;
  // the sizes are set so that phones, whatever their sharpness, take the smaller file, and wider screens the one they have today
  const add = (slug, no, small, big, bw, phone) => ' srcset="' + PLM_BASE + "sold/" + slug + "/" + no + small + ".jpg " + (small === "-m" ? 780 : 400) + "w, " + big + " " + bw + 'w" sizes="(max-width:700px) ' + phone + ', 100vw"';
  html = html.replace(/(<figure class="cs-hero"><img\b)( src="(\/sold-media\/([a-z0-9-]+)\/([a-z0-9]+)\.jpg)")(?![^>]*\bsrcset=)/g, (m, a, s, big, slug, no) => {
    const w = PLM_SOLD[slug] && PLM_SOLD[slug][no];
    return w > 800 ? a + add(slug, no, "-m", big, w, "260px") + ' fetchpriority="high"' + s : m;
  });
  return html.replace(/(<a href="\/sold-media\/[a-z0-9-]+\/[a-z0-9]+\.jpg"><img\b)( src="(\/sold-media\/([a-z0-9-]+)\/([a-z0-9]+)-s\.jpg)")(?![^>]*\bsrcset=)/g, (m, a, s, big, slug, no) =>
    PLM_SOLD[slug] && PLM_SOLD[slug][no] ? a + add(slug, no, "-t", big, 800, "130px") + s : m);
});
