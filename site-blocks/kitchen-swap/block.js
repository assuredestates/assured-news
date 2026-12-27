// ---------- Kitchen swap (26 December 2026) ----------
// The owner asked (thread "Swap kitchen photos on the site") to replace the Downing Street kitchen photo where a page
// uses it as a picture, keep the /sold pages as they are, and then to show a real modern UK house in the example
// advert on /how-we-market instead of Downing Street (a home we sold). These pages are built by blocks that wrap the
// Viewing photos block, so the swaps live here, in the outermost block, where the finished page is seen:
//   /how-we-market  example advert: four Pexels photos of one modern detached house in Colchester (free licence, no
//                   credit shown), new words with no address or price, floor plan "Sun room" -> "Family",
//                   "See this home" link and "A house in Halesowen. It has sold" line taken off
//   /calculators    shaker-kitchen (owner's photo, served by the Viewing photos block at /site-photos/viewings/)
//   /buy            the Downing Street sold card shows the house's own front (01) instead of its kitchen
// Each rule's anchor must be on the page exactly once, or that rule is skipped, so a later change to a page can only
// drop a swap, never break the page. OFF SWITCH: set KS_ON to false.
const KS_ON = true;
function ksU(id, alt, sizes, pos, first) {
  const u = (w) => "https://images.pexels.com/photos/" + id + "/pexels-photo-" + id + ".jpeg?auto=compress&cs=tinysrgb&fit=crop&w=" + w + "&h=" + Math.round(w * 2 / 3);
  return '<img src="' + u(800) + '" srcset="' + [480, 800, 1200, 1600].map((w) => u(w) + " " + w + "w").join(", ") + '" sizes="' + sizes + '" alt="' + alt
    + '" width="1200" height="800"' + (first ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" style="object-position:' + pos + '">';
}
function ksOwn(k, alt, sizes, pos) {
  const u = (w) => "/site-photos/viewings/" + k + "-" + w + ".jpg";
  return '<img src="' + u(1024) + '" srcset="' + [640, 1024, 1536].map((w) => u(w) + " " + w + "w").join(", ") + '" sizes="' + sizes + '" alt="' + alt
    + '" width="1536" height="1024" loading="lazy" decoding="async" style="object-position:' + pos + '">';
}
// [anchor, mode, html]. "swap-img": the anchor starts an <img> tag and the whole tag is replaced. "replace": the anchor is.
const KS_PAGES = {
  "/how-we-market": [
    // 26 Dec 2026: the owner asked for the example advert to show a real modern UK house from the internet instead of
    // Downing Street (a home we sold). All four photos are one modern detached house in Colchester by one photographer
    // (Pexels licence, free, no credit needed or shown), and the words describe that house with no address or price.
    ['<img src="/sold-media/downing-street-halesowen/01-s.jpg"', "swap-img", ksU("16849899",
    "A modern detached house with a white render front, dark gables and an oak porch", "(max-width:900px) 100vw, 62vw", "50% 45%", true)],
    ['<img src="/sold-media/downing-street-halesowen/05-s.jpg"', "swap-img", ksU("16849901",
    "An open-plan kitchen with an island and bar stools, open to the dining and family area", "(max-width:900px) 34vw, 26vw", "50% 55%")],
    ['<img src="/sold-media/downing-street-halesowen/10-s.jpg"', "swap-img", ksU("16849890",
    "A living room with cream sofas, a fireplace and a big window", "(max-width:900px) 34vw, 13vw", "50% 55%")],
    ['<img src="/sold-media/downing-street-halesowen/11-s.jpg"', "swap-img", ksU("16849898",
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
    ksOwn("shaker-kitchen", "An open-plan white kitchen, dining and living room with doors to the garden", "(max-width:900px) 100vw, 50vw", "60% 60%")]],
  "/buy": [
    // 26 Dec 2026: the Downing Street sold card shows the house's own front instead of its kitchen
    ['<img src="/sold-media/downing-street-halesowen/03-s.jpg"', "swap-img",
    '<img src="/sold-media/downing-street-halesowen/01-s.jpg" srcset="/sold-media/downing-street-halesowen/01-s.jpg 800w, /sold-media/downing-street-halesowen/01.jpg 1200w" sizes="(max-width:900px) 76vw, 520px" width="1200" height="800" alt="A bay-fronted house behind a brick garden wall" loading="lazy" decoding="async">']]
};
function ksCount(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) > -1) { n++; if (n > 1) break; } return n; }
function ksPage(path, html) {
  const rules = KS_PAGES[path];
  if (!rules) return null;
  let out = html, done = 0;
  for (const [anchor, mode, add] of rules) {
    if (ksCount(out, anchor) !== 1) continue;
    const at = out.indexOf(anchor);
    if (mode === "swap-img") {
      const end = out.indexOf(">", at);
      if (end < 0) continue;
      out = out.slice(0, at) + add + out.slice(end + 1);
    } else out = out.slice(0, at) + add + out.slice(at + anchor.length);
    done++;
  }
  return done ? out : null;
}
async function ksFetch(request, env, ctx, inner) {
  if (!KS_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  let path = "";
  try { path = new URL(request.url).pathname.replace(/\/+$/, "") || "/"; } catch (e) { return inner.fetch(request, env, ctx); }
  if (!KS_PAGES[path]) return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    const text = await res.text();
    let out = null;
    try { out = ksPage(path, text); } catch (e) { out = null; }
    if (!out) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return res; }
}
export default Object.assign({}, KS_INNER, { fetch(request, env, ctx) { return ksFetch(request, env, ctx, KS_INNER); } });
// ---------- end of Kitchen swap ----------
