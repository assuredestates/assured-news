// ---------- Viewing photos (21 December 2026) ----------
// On 21 December 2026 the owner sent five photos of viewings (thread "Add new viewing photos to the site") and
// asked for the mews street one on the About page. This block puts each photo on one page, as a plain picture with
// no caption, no names and no credit, and never beside "our team" or "founders" wording.
//   /about            (none)      the mews photo was here until 21 Dec 2026 16:57 UTC; taken off at the owner's request
//   /buy              front-door  under the intro cards (takes the place of the old hallway picture from ae-media.js)
//   /book-a-valuation doorstep    above "What happens next"
//   /our-promise      garden      above "While your home is on the market"
//   /how-we-market    townhouse   inside "From your go-ahead to your first viewing", above the five steps
// On 22 December 2026 the owner sent four more (thread "Swap photo on how we market page"): one to replace the
// photo of a man with a phone on /how-we-market, and three "for wherever". They go in like this:
//   /how-we-market    tablet-room   takes the place of the phone-and-laptop photo beside "Listed where buyers search"
//   /how-we-market    floor-plan    takes the place of the drawing-desk photo beside "A floor plan, measured and drawn"
//   /instant-valuation kitchen-table above "Get a figure you can rely on" (swapped 25 Dec 2026 for a real street photo)
//   /guides/what-to-check-at-a-viewing  back-doors  above "Outside" (swapped 25 Dec 2026 for a real terrace photo)
// On 26 December 2026 the owner sent two kitchens and an evening living room (thread "Swap kitchen photos on the
// site") to replace the Downing Street kitchen where it is used as a picture on a page. The /sold cards keep the
// real photos. Where the page named Downing Street beside the photo, that label is taken off, so the new kitchen
// is a general picture and nobody takes it for the sold house:
//   /how-we-market  (Pexels)        the example advert at the top: owner then asked for a real modern UK house from
//                                   the internet instead of Downing Street, so all four photos and the words are swapped,
//                                   and the price, street, "See this home" link and "It has sold" line are gone
//   /calculators    shaker-kitchen  the big photo beside "Try a real price"
//   /buy            (none)          the Downing Street card in the budget slider is a sold card, so it keeps its
//                                   own photo, now its front (01) instead of its kitchen
//   sage-kitchen, evening-living  in the files, not on a page yet
// The photos are in site-media/photos/viewings/ in the assured-news repository, pinned to one commit, and served
// from this site at /site-photos/viewings/<name>-<width>.jpg (cached at the edge for 30 days). The three wide ones
// (mews, front-door, townhouse) were doubled with an EDSR 2x upscaler on 21 December (owner asked for sharper photos).
// This block wraps the finished Worker, so it sees each page last. A page whose anchor text is missing is served
// unchanged, so a change to a page by another block can only drop the photo, never break the page.
// OFF SWITCH: set VW_ON to false. Nothing else needs undoing.
const VW_ON = true;
const VW_MEDIA = "https://raw.githubusercontent.com/assuredestates/assured-news/e3d6a061890e61a5a9c1ff578a2d6fa5ce34ae09/site-media/photos/viewings/";
const VW_FILES = { "mews": [640, 1024, 1536, 2400], "front-door": [640, 1024, 1536, 2048], "garden": [640, 1024, 1536], "townhouse": [640, 1024, 1536, 2400], "doorstep": [640, 1024, 1536],
  "tablet-room": [640, 1024, 1536], "floor-plan": [640, 1024, 1536], "kitchen-table": [640, 1024, 1536], "back-doors": [640, 1024, 1536],
  "sage-kitchen": [640, 1024, 1536], "shaker-kitchen": [640, 1024, 1536], "evening-living": [640, 1024, 1536] };
const VW_SIZE = { "mews": [2400, 1600], "front-door": [2048, 1366], "garden": [1536, 1024], "townhouse": [2400, 1520], "doorstep": [1536, 984],
  "tablet-room": [1536, 1024], "floor-plan": [1536, 864], "kitchen-table": [1536, 864], "back-doors": [1536, 1024],
  "sage-kitchen": [1536, 1024], "shaker-kitchen": [1536, 1024], "evening-living": [1536, 1024] };
const VW_ALT = {
  "mews": "Looking at property details on a tablet in a cobbled mews street",
  "front-door": "Arriving for a viewing at a Victorian front door",
  "garden": "A couple being shown a house from the garden doors",
  "townhouse": "A couple arriving for a viewing at a townhouse",
  "doorstep": "Talking with a couple at their front door",
  "tablet-room": "Looking over a kitchen and dining room on a tablet",
  "floor-plan": "Pointing out rooms on a floor plan at a kitchen table",
  "kitchen-table": "Going through a floor plan with a couple at their kitchen table",
  "back-doors": "Showing a couple round from the garden doors of a house",
  "sage-kitchen": "A sage green kitchen and dining room under roof windows, with doors to the garden",
  "shaker-kitchen": "An open-plan white kitchen, dining and living room with doors to the garden",
  "evening-living": "A living room with two grey sofas, lit in the evening"
};
const VW_CSS = "<style id=\"vw-css\">.vw-pic{margin:0;overflow:hidden;background:#E9EDF1}.vw-pic img{display:block;width:100%;height:100%;object-fit:cover}"
  + ".vw-strip{height:clamp(260px,37vw,534px)}.vw-wide{aspect-ratio:2/1;margin:32px 0 30px}.vw-col{aspect-ratio:16/9;margin:28px 0 30px}.vw-mk{height:clamp(240px,30vw,440px);margin:0 0 32px}"
  + ".vw-in{aspect-ratio:16/9;margin:28px 0 30px}.vw-g{aspect-ratio:3/2;margin:28px 0 30px}"
  + "@media (max-width:700px){.vw-wide,.vw-col{aspect-ratio:3/2}.vw-wide{margin:24px 0 24px}.vw-col,.vw-in,.vw-g{margin:22px 0 26px}.vw-mk{margin-bottom:24px}}</style>";

function vwImg(k, sizes, pos) {
  const ws = VW_FILES[k], sz = VW_SIZE[k], mid = ws.length > 1 ? ws[1] : ws[0];
  const u = (w) => "/site-photos/viewings/" + k + "-" + w + ".jpg";
  return '<img src="' + u(mid) + '" srcset="' + ws.map((w) => u(w) + " " + w + "w").join(", ") + '" sizes="' + sizes + '" alt="' + VW_ALT[k]
    + '" width="' + sz[0] + '" height="' + sz[1] + '" loading="lazy" decoding="async" style="object-position:' + pos + '">';
}
// A real photo hosted by Unsplash (free licence, no credit shown), same picture sizes as the rest of the site.
const VW_STREET = "1773665230660-161c58f76c5f";
function vwUns(id, alt, sizes, pos) {
  const u = (w) => "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + w + "&h=" + Math.round(w * 9 / 16) + "&q=72";
  return '<img src="' + u(1024) + '" srcset="' + [640, 1024, 1536].map((w) => u(w) + " " + w + "w").join(", ") + '" sizes="' + sizes + '" alt="' + alt
    + '" width="1536" height="864" loading="lazy" decoding="async" style="object-position:' + pos + '">';
}
// A real photo hosted by Pexels (free licence, no credit shown), cropped 3:2 for the example advert on /how-we-market.
// first = the top photo, loaded straight away.
function vwPx(id, alt, sizes, pos, first) {
  const u = (w) => "https://images.pexels.com/photos/" + id + "/pexels-photo-" + id + ".jpeg?auto=compress&cs=tinysrgb&fit=crop&w=" + w + "&h=" + Math.round(w * 2 / 3);
  return '<img src="' + u(800) + '" srcset="' + [480, 800, 1200, 1600].map((w) => u(w) + " " + w + "w").join(", ") + '" sizes="' + sizes + '" alt="' + alt
    + '" width="1200" height="800"' + (first ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" style="object-position:' + pos + '">';
}
function vwFig(cls, k, sizes, pos) { return '<figure class="vw-pic ' + cls + '">' + vwImg(k, sizes, pos) + "</figure>"; }

// [anchor, "before" or "after", html]. The anchor must be on the page exactly once, or the page is left alone.
// "swap-img": the anchor is the start of an <img> tag; that whole tag is replaced by the html.
// "replace": the anchor itself is replaced by the html.
const VW_PAGES = {
  // "/about" had the mews photo until 21 Dec 2026 16:57 UTC, when the owner asked for it to be taken off.
  // The mews files stay in VW_FILES so a page someone already has open still loads its picture.
  "/buy": [['<div class="layout"><article>', "before",
    VW_CSS + vwFig("vw-wide", "front-door", "(max-width: 1240px) 100vw, 1160px", "50% 20%") + '<i class="ae-hero-img" hidden></i>'],
    // 26 Dec 2026: the Downing Street sold card shows the house's own front instead of its kitchen
    ['<img src="/sold-media/downing-street-halesowen/03-s.jpg"', "swap-img",
    '<img src="/sold-media/downing-street-halesowen/01-s.jpg" srcset="/sold-media/downing-street-halesowen/01-s.jpg 800w, /sold-media/downing-street-halesowen/01.jpg 1200w" sizes="(max-width:900px) 76vw, 520px" width="1200" height="800" alt="A bay-fronted house behind a brick garden wall" loading="lazy" decoding="async">']],
  "/book-a-valuation": [['<h2 id="next">What happens next</h2>', "before",
    VW_CSS + vwFig("vw-col", "doorstep", "(max-width: 900px) 100vw, 720px", "50% 30%")]],
  "/our-promise": [["<h3>While your home is on the market</h3>", "before",
    VW_CSS + vwFig("vw-col", "garden", "(max-width: 900px) 100vw, 720px", "50% 32%")]],
  "/how-we-market": [['<h2>From your go-ahead to your first viewing</h2>', "near-ol",
    VW_CSS + vwFig("vw-mk", "townhouse", "(max-width: 1240px) 100vw, 1200px", "50% 30%")],
    ['<img src="https://images.unsplash.com/photo-1740220501390-90302389b06a?', "swap-img",
    vwImg("tablet-room", "(max-width: 900px) 94vw, 620px", "38% 50%")],
    ['<img src="https://images.unsplash.com/photo-1610650394144-a778795cf585?', "swap-img",
    vwImg("floor-plan", "(max-width: 900px) 94vw, 620px", "52% 50%")],
    // 26 Dec 2026: the owner asked for the example advert to show a real modern UK house from the internet instead of
    // Downing Street (a home we sold). All four photos are one modern detached house in Colchester by one photographer
    // (Pexels licence, free, no credit needed or shown), and the words describe that house with no address or price.
    ['<img src="/sold-media/downing-street-halesowen/01-s.jpg"', "swap-img", vwPx("16849899",
    "A modern detached house with a white render front, dark gables and an oak porch", "(max-width:900px) 100vw, 62vw", "50% 45%", true)],
    ['<img src="/sold-media/downing-street-halesowen/05-s.jpg"', "swap-img", vwPx("16849901",
    "An open-plan kitchen with an island and bar stools, open to the dining and family area", "(max-width:900px) 34vw, 26vw", "50% 55%")],
    ['<img src="/sold-media/downing-street-halesowen/10-s.jpg"', "swap-img", vwPx("16849890",
    "A living room with cream sofas, a fireplace and a big window", "(max-width:900px) 34vw, 13vw", "50% 55%")],
    ['<img src="/sold-media/downing-street-halesowen/11-s.jpg"', "swap-img", vwPx("16849898",
    "A dining table beside the family area, with the kitchen behind", "(max-width:900px) 34vw, 13vw", "55% 55%")],
    ['<p class="mk-pr">£285,000</p>', "replace", '<p class="mk-pr">Example listing</p>'],
    ['<p class="mk-ht">A kitchen island, a sun room and two gardens</p>', "replace", '<p class="mk-ht">A kitchen island, an oak staircase and room for everyone</p>'],
    ['<p class="mk-ad">3 bed house, Downing Street, Halesowen</p>', "replace", '<p class="mk-ad">Modern detached house</p>'],
    ['<p class="mk-de">Eat at the island. Read in the sun room. Sit out front or back. There is a bay-fronted living room too, and a separate dining room.</p>', "replace",
    '<p class="mk-de">Cook at the island and eat at the big table. Sit by the fire in the living room. Oak stairs lead up to the bedrooms.</p>'],
    ['<a class="sx-go" href="/sold/downing-street-halesowen">See this home</a>', "replace", ""],
    ['<text x="300" y="436">Sun room</text>', "replace", '<text x="300" y="436">Family</text>'],
    ["kitchen and sun room. Upstairs", "replace", "kitchen and family room. Upstairs"],
    ["<p>A house in Halesowen. It has sold, so we are using it as an example.</p>", "replace", "<p>An example of how your home\u2019s advert comes together.</p>"]],
  "/calculators": [['<img src="/sold-media/downing-street-halesowen/04.jpg"', "swap-img",
    vwImg("shaker-kitchen", "(max-width:900px) 100vw, 50vw", "60% 60%")]],
  // kitchen-table was here until 25 Dec 2026: the owner asked for "the woman talking to couple" to go (thread
  // "Swap photo on instant valuation page"), so this is now a real photo of a red-brick street (Unsplash licence).
  "/instant-valuation": [['<h2 id="iv3">Get a figure you can rely on</h2>', "before",
    VW_CSS + '<figure class="vw-pic vw-in">' + vwUns(VW_STREET, "A street of red-brick houses with cars parked outside", "(max-width: 900px) 100vw, 760px", "50% 55%") + "</figure>"]],
  "/guides/what-to-check-at-a-viewing": [['<h2 id="s2">Outside</h2>', "before",
    VW_CSS + '<figure class="vw-pic vw-g">' + vwUns("1547638599-d4bf222cf5d1", "A row of red-brick terraced cottages", "(max-width: 900px) 100vw, 760px", "50% 50%") + "</figure>"]]
};

function vwCount(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) > -1) { n++; if (n > 1) break; } return n; }
function vwPage(path, html) {
  const rules = VW_PAGES[path];
  if (!rules || html.indexOf('id="vw-css"') > -1) return null;
  let out = html, done = 0;
  for (const [anchor, mode, add] of rules) {
    if (vwCount(out, anchor) !== 1) continue;
    let at = out.indexOf(anchor);
    if (mode === "after") at += anchor.length;
    else if (mode === "replace") { out = out.slice(0, at) + add + out.slice(at + anchor.length); done++; continue; }
    else if (mode === "swap-img") {
      const end = out.indexOf(">", at);
      if (end < 0) continue;
      out = out.slice(0, at) + add + out.slice(end + 1);
      done++;
      continue;
    }
    else if (mode === "near-ol") {
      // the five steps list that follows this heading in the same section
      const ol = out.indexOf('<ol class="px-steps">', at), end = out.indexOf("</section>", at);
      if (ol < 0 || end < 0 || ol > end) continue;
      at = ol;
    }
    out = out.slice(0, at) + add + out.slice(at);
    done++;
  }
  return done ? out : null;
}

async function vwMedia(request, p, ctx) {
  const m = /^\/site-photos\/viewings\/([a-z-]+)-(\d+)\.jpg$/.exec(p);
  if (!m || !VW_FILES[m[1]] || VW_FILES[m[1]].indexOf(Number(m[2])) < 0) return null;
  const key = new Request(new URL(request.url).origin + p + "?v=e3d6a061890e61a5a9c1ff578a2d6fa5ce34ae09");
  let cache = null;
  try { cache = caches.default; const hit = await cache.match(key); if (hit) return request.method === "HEAD" ? new Response(null, { status: 200, headers: hit.headers }) : hit; } catch (e) {}
  const r = await fetch(VW_MEDIA + m[1] + "-" + m[2] + ".jpg", { cf: { cacheTtlByStatus: { "200-299": 86400 * 30, "404": 1, "500-599": 0 }, cacheEverything: true } });
  if (!r.ok) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  const out = new Response(r.body, { status: 200, headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=2592000, immutable", "x-content-type-options": "nosniff" } });
  try { if (cache) { const put = cache.put(key, out.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(put); } } catch (e) {}
  return request.method === "HEAD" ? new Response(null, { status: 200, headers: out.headers }) : out;
}

async function vwFetch(request, env, ctx, inner) {
  if (!VW_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let path = "";
  try { path = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  if (path.indexOf("/site-photos/") === 0) {
    try { const m = await vwMedia(request, path, ctx); if (m) return m; } catch (e) {}
    return inner.fetch(request, env, ctx);
  }
  if (request.method !== "GET" || !VW_PAGES[path]) return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let text = null;
    try {
      text = await res.text();
      const out = vwPage(path, text);
      if (!out) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text != null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, VW_INNER, { fetch(request, env, ctx) { return vwFetch(request, env, ctx, VW_INNER); } });
// ---------- end of Viewing photos ----------
