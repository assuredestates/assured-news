// ---- Pictures v1 (20 December 2026) ----
// Pages that were mostly words get a photo top, the site's own sold cards and picture steps:
//   /estate-agency          photo top, six sold homes, "How it works" as five picture steps, "Why sell with us" as tiles,
//                           the included/not charged table folded away. The words are the page's own, moved.
//   /estate-agents-<town>   photo top made from the page's own heading, first lines and town photo, then three sold homes.
//                           A town with no photo of its own gets the same top without a picture.
//   /commercial             a new page (the frame of an ordinary page with a new middle). The header's Commercial
//                           links are pointed at it, and it is added to the sitemap.
// The sold cards are the new-look block's own (RS_SOLD, rsSoldCard), so a card is never written twice.
// OFF SWITCH: set PX_ON to false. The pages go back to how they were and /commercial is no longer answered.
const PX_ON = true;
const PX_STYLE = fxBytes('<style id="px-css">' + __PXCSS__ + "</style>"), PX_NONE = new Uint8Array(0);
const pxDec = new TextDecoder();
const pxTxt = (b, a, z) => pxDec.decode(b.subarray(a, z));
const PX_P = { main: fxBytes("<main"), mainEnd: fxBytes("</main>"), crumbs: fxBytes('<div class="crumbs">'), layout: fxBytes('<div class="layout">'), article: fxBytes("<article>"), meta: fxBytes('<div class="meta">'),
  div: fxBytes("</div>"), fig: fxBytes('<figure class="ae-hero-img tp-photo"'), figEnd: fxBytes("</figure>"), e1: fxBytes('<h2 id="e1"'), e2: fxBytes('<h2 id="e2"'), e3: fxBytes('<h2 id="e3"'), e4: fxBytes('<h2 id="e4"'),
  h2: fxBytes("</h2>"), link: fxBytes("/guides/commercial-land-and-property-types"), linkNew: fxBytes("/commercial"), l1: fxBytes('">Commercial<'), l2: fxBytes('\\">Commercial<'), l3: fxBytes(">Commercial property<"),
  title: fxBytes("<title>"), titleEnd: fxBytes("</title>"), desc: fxBytes('<meta name="description" content="'), canon: fxBytes('<link rel="canonical" href="'), ogt: fxBytes('<meta property="og:title" content="'),
  ogd: fxBytes('<meta property="og:description" content="'), ogu: fxBytes('<meta property="og:url" content="'), q: fxBytes('"'), ld: fxBytes('<script type="application/ld+json">'), ldEnd: fxBytes("</script>") };
// Local photos the site already uses (town-photos block): id, what it shows, which part to keep in view.
const PX_PHOTO = {
  homes: ["1584132214649-86e5d5f185c9", "Red-brick terraced houses on Tunstall Road, Burslem, Stoke-on-Trent", "50% 55%"],
  bham: ["1719669753130-38c2245c014b", "Narrowboats in the canal basin near Brindleyplace, central Birmingham", "50% 50%"],
  walsall: ["1653478344992-f6766a5c985f", "Victorian red-brick buildings in Walsall", "50% 60%"],
  solihull: ["1697055783300-c9b593501aa7", "Solihull town centre from the air, with a church spire among autumn trees", "50% 55%"],
  stoke2: ["1616874677279-3ef0e41027e5", "The clock tower of Burslem's old town hall, Stoke-on-Trent", "80% 40%"], sutton: ["1642193928196-5d6f07892e53", "Morning haze over rooftops in Sutton Coldfield", "50% 55%"], calcdesk: ["1709880945165-d2208c6ad2ec", "A calculator on a desk beside printed charts", "50% 60%"],
  stafford2: ["1453170274705-39f988a5b1ec", "Homes and farmland around Stafford, seen from the air near Brocton", "50% 60%"], coventry2: ["1651589198784-5c9ddca3ceee", "The Coventry skyline and its spires at dusk", "50% 55%"],
  wolv2: ["1509881511796-3a0c5a059ec1", "West Park, Wolverhampton, from the air in autumn", "50% 50%"], bham2: ["1548860258-be5cfff4f165", "The Selfridges building at the Bullring, Birmingham", "50% 50%"],
  lichfield: ["1775883513933-c497c933821d", "The three spires of Lichfield Cathedral above a park with spring flowers", "50% 28%"], dudley: ["1615469309092-35a9530b2da0", "Canal basin and old works at the Black Country Living Museum in Dudley", "50% 50%"],
  warwick: ["1698515497507-31ea92e47607", "The towers of Warwick Castle in Warwickshire", "50% 45%"],
  // Ten street and housing photos added 21 December 2026. General pages only: they are not of our towns, so no place name.
  terr: ["1547638599-d4bf222cf5d1", "A brick terrace of cottages with climbing plants across the front", "50% 55%"],
  semis: ["1596292748295-1ab106b1f5a2", "Red-brick semi-detached houses behind a hedge and a tree", "50% 55%"],
  suburb: ["1784641337755-52a47cb15214", "A quiet street of brick houses and hedges", "50% 45%"],
  cott: ["1776163656886-825a1923c743", "A row of brick cottages beside a green", "50% 45%"],
  cott2: ["1776163656904-d71d1d6aea61", "A long terrace of brick cottages on a green", "50% 50%"],
  works: ["1615469309844-c6146a57332c", "Red-brick workshop gables in Birmingham", "50% 50%"],
  oldst: ["1763236685771-5344bc239601", "An old street of painted and brick town houses", "50% 50%"],
  door: ["1578730261175-0f096e896fe0", "A red front door framed by ivy", "50% 50%"],
  terr2: ["1618660920685-4505debb785a", "A brick terrace with brightly painted front doors", "50% 50%"],
  villas: ["1683401456263-c72ac22fe857", "Victorian brick villas above a grassy bank", "50% 50%"],
  lock: ["1669306021375-51f740968e2c", "A brick cottage beside a canal lock", "50% 50%"],
  cott3: ["1539081628726-fabb7960a9e0", "Brick cottages with climbing plants on a village lane", "50% 50%"],
  brick2: ["1761474910102-8759abf4771b", "Brick and timber-framed houses with red doors", "50% 50%"],
  lane: ["1761474910869-843ede8dff64", "A cream house and a flint building on a village street", "50% 50%"],
  gables: ["1676551744102-43f48c6121ff", "Victorian brick gables and tall chimneys", "50% 50%"],
  front: ["1607900840367-a83dcd63296d", "The front of a brick house with sash windows", "50% 50%"],
  door2: ["1592405747869-6da5c742b1ab", "A pale blue front door with a wreath", "50% 50%"],
  air: ["1790685648282-50377b02785e", "Houses and tree-lined roads seen from above", "50% 50%"],
  air2: ["1790685648157-7869fa42ecad", "A town of brick houses beside open fields, seen from above", "50% 50%"],
  leam: ["1771153607888-b144a86a2d8f", "A church spire and red-brick houses above the river in Leamington Spa", "50% 50%"],
};
const pxU = (id, w) => "https://images.unsplash.com/photo-" + id + "?w=" + w + "&amp;q=72&amp;auto=format&amp;fit=crop";
function pxImg(k, top) {
  const p = PX_PHOTO[k];
  return '<img src="' + pxU(p[0], top ? 1400 : 960) + '" srcset="' + (top ? [640, 960, 1400, 1920] : [640, 960]).map((w) => pxU(p[0], w) + " " + w + "w").join(", ") + '" sizes="' + (top ? "100vw" : "(max-width: 900px) 94vw, 620px") +
    '" alt="' + p[1] + '" width="1600" height="700"' + (top ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"') + ' style="object-position:' + p[2] + '" onerror="this.remove()">';
}
const pxIco = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
const PX_I = {
  house: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6", camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z", doc: "M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-5",
  key: "M14 9a5 5 0 11-10 0 5 5 0 0110 0zM12.5 12.5L21 21M17 17l2-2M19.5 19.5l1.5-1.5", tag: "M3 12V4h8l10 10-8 8zM7.5 8h.01",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  fork: "M12 21v-7M12 14c0-4-6-3-6-8V3M12 14c0-4 6-3 6-8V3M3.5 5.5L6 3l2.5 2.5M15.5 5.5L18 3l2.5 2.5", id: "M3 6h18v12H3zM7 15c0-2 1.5-3 3-3s3 1 3 3M10 12a2 2 0 100-4 2 2 0 000 4M15 10h3M15 13h3",
  shop: "M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6", office: "M5 21V3h10v18M15 9h4v12M8 7h1M11 7h1M8 11h1M11 11h1M8 15h1M11 15h1M3 21h18",
  layers: "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5", pin: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  bed: "M3 18V7M3 12h18v6M21 18v-3a3 3 0 00-3-3H9v-1a2 2 0 00-2-2H3M3 18h18", chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
};
// Sold homes shown together. The heading and line say where these homes are, so they are true on any page.
const PX_SOLD = {
  stoke: { h: "Recently sold in Stoke-on-Trent", p: "Homes sold in Longton and Fenton.", a: "Homes sold through our estate agency in Longton and Fenton.", s: ["market-street-longton-3-bed", "drayton-road-longton", "foley-street-fenton"] },
  wm: { h: "Recently sold in the West Midlands", p: "Homes sold in Halesowen and Netherton.", a: "Homes sold through our estate agency in Halesowen and Netherton.", s: ["downing-street-halesowen", "century-way-halesowen", "cradley-park-road-netherton"] },
  mix: { h: "Recently sold", p: "Homes sold across Staffordshire and the Midlands.", a: "Homes sold through our estate agency across Staffordshire and the Midlands.", s: ["downing-street-halesowen", "drayton-road-longton", "foley-street-fenton"] },
  all: { h: "Recently sold", p: "Homes sold across Staffordshire and the Midlands.", s: ["downing-street-halesowen", "drayton-road-longton", "century-way-halesowen", "foley-street-fenton", "cradley-park-road-netherton", "market-street-longton-3-bed"] },
};
// Which sold homes each town page shows: the nearest ones.
const PX_TOWNS = { "stoke-on-trent": "stoke", "newcastle-under-lyme": "stoke", staffordshire: "stoke", stafford: "stoke", cannock: "stoke", lichfield: "stoke", "burton-upon-trent": "stoke", tamworth: "stoke",
  birmingham: "wm", dudley: "wm", "west-bromwich": "wm", wolverhampton: "wm", walsall: "wm", solihull: "wm", "sutton-coldfield": "wm", coventry: "wm", warwickshire: "mix", "leamington-spa": "mix", nuneaton: "mix", rugby: "mix" };
const PX_MADE = {};
// The sold strip, or "" when any of its homes is no longer in the sold list (then the page simply has no strip).
function pxSold(key, cls, auc) {
  const id = key + "|" + cls + (auc ? "|a" : "");
  if (PX_MADE[id] !== undefined) return PX_MADE[id];
  let out = "";
  try {
    const g = PX_SOLD[key], list = typeof RS_SOLD !== "undefined" && typeof rsSoldCard === "function" ? g.s.map((s) => RS_SOLD.find((x) => x.slug === s)) : [];
    if (list.length && list.every(Boolean)) out = '<section class="px-sold' + (cls ? " " + cls : "") + '"><div class="px-band px-tight"><div class="px-head"><div><h2>' + g.h + "</h2><p>" + (auc && g.a ? g.a : g.p) +
      '</p></div><a href="/sold">See all sold homes</a></div><ul class="hx-ours-grid hx-ours-3">' + list.map(rsSoldCard).join("") + "</ul></div></section>";
  } catch (e) { out = ""; }
  return (PX_MADE[id] = out);
}
const pxBtn = (cls, text, href) => '<a class="px-btn ' + cls + '" href="' + href + '">' + text + "</a>";
function pxHero(o) {
  return '<section class="px-hero ' + o.k + (o.img ? "" : " px-nop") + '">' + (o.img || "") + '<div class="px-hero-in"><p class="px-crumbs">' + o.crumbs + "</p>" + (o.kick ? '<p class="px-kick">' + o.kick + "</p>" : "") + "<h1>" + o.h1 +
    '</h1><p class="px-lede">' + o.lede + '</p><div class="px-btns">' + o.btns + "</div>" + (o.facts && o.facts.length ? '<ul class="px-facts">' + o.facts.map((f) => "<li>" + f + "</li>").join("") + "</ul>" : "") + "</div></section>";
}
// The page's own breadcrumb, heading, first lines and short facts, read from the small piece of the page that holds them.
function pxTop(t) {
  const cr = /<div class="crumbs">([\s\S]*?)<\/div>/.exec(t), h1 = /<h1>([\s\S]*?)<\/h1>/.exec(t), le = /<p class="lede">([\s\S]*?)<\/p>/.exec(t), me = /<div class="meta">([\s\S]*?)<\/div>/.exec(t);
  if (!cr || !h1 || !le || /<h1>/.test(t.slice(h1.index + 4))) return null;
  const facts = me ? [...me[1].matchAll(/<span>([\s\S]*?)<\/span>/g)].map((x) => x[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean) : [];
  return { crumbs: cr[1].trim(), h1: h1[1].trim(), lede: le[1].trim(), facts };
}
const pxGt = (b, at) => b.indexOf(62, at) + 1;
// /estate-agency
function pxRes(b, head, body) {
  const P = PX_P, m = fxFind(b, P.main, head, body);
  if (m < 0) return null;
  const at = pxGt(b, m), c = fxFind(b, P.crumbs, at, body), lay = c < 0 ? -1 : fxFind(b, P.layout, c, body);
  if (lay < 0 || lay - c > 8000) return null;
  const e1 = fxFind(b, P.e1, lay, body), e2 = e1 < 0 ? -1 : fxFind(b, P.e2, e1, body), e3 = e2 < 0 ? -1 : fxFind(b, P.e3, e2, body), e4 = e3 < 0 ? -1 : fxFind(b, P.e4, e3, body);
  const h3 = e4 < 0 ? -1 : fxFind(b, P.h2, e3, e4);
  if (h3 < 0 || e3 - e1 > 12000 || e4 - e3 > 12000) return null;
  const t = pxTop(pxTxt(b, c, lay)), why = pxTxt(b, e1, e2), how = pxTxt(b, e2, e3), inc = pxTxt(b, pxGt(b, e3), h3);
  const li = /<li><b>([^<]*)<\/b>([\s\S]*?)<\/li>/g, steps = [...how.matchAll(li)], tiles = [...why.matchAll(li)], intro = /<p>([\s\S]*?)<\/p>/.exec(why);
  if (!t || steps.length < 3 || steps.length > 6 || tiles.length < 3 || tiles.length > 8 || !inc || /</.test(inc)) return null;
  const name = (x) => x[1].trim().replace(/\.$/, ""), si = [PX_I.house, PX_I.camera, PX_I.eye, PX_I.doc, PX_I.key, PX_I.tag], ti = [PX_I.tag, PX_I.shield, PX_I.id, PX_I.user, PX_I.fork, PX_I.doc, PX_I.eye, PX_I.key];
  const top = pxHero({ k: "px-k-res", img: pxImg("homes", true), crumbs: t.crumbs, kick: "Estate agency &middot; sales only", h1: t.h1, lede: t.lede, facts: t.facts,
    btns: pxBtn("px-w", "Get a free valuation", "/sell#form") + pxBtn("px-o", "See how it works", "#px-how") }) + pxSold("all", "") +
    '<section class="px-grey" id="px-how"><div class="px-band"><div class="px-head"><div><h2>How it works</h2><p>From the first visit to the day the keys are handed over.</p></div></div><ol class="px-steps px-n' + steps.length + '">' +
    steps.map((x, i) => "<li>" + pxIco(si[i]) + "<b>" + name(x) + "</b><span>" + x[2].trim() + "</span></li>").join("") + "</ol></div></section>" +
    '<section><div class="px-band"><div class="px-head"><div><h2>Why sell with us</h2>' + (intro ? "<p>" + intro[1].trim() + "</p>" : "") + '</div></div><ul class="px-tiles">' +
    tiles.map((x, i) => "<li>" + pxIco(ti[i]) + "<b>" + name(x) + "</b><span>" + x[2].trim() + "</span></li>").join("") +
    '<li class="px-dark px-cta"><b>Want a figure for your home?</b><span>A written valuation within one working day, free and with no obligation.</span>' + pxBtn("px-w", "Get a free valuation", "/sell#form") + "</li></ul></div></section>";
  return [[at, 0, fxBytes(top)], [c, lay - c, PX_NONE], [e1, e3 - e1, PX_NONE], [e3, h3 + P.h2.length - e3, fxBytes('<details class="px-fold"><summary>' + inc + "</summary><div>")], [e4, 0, fxBytes("</div></details>")]];
}
// /estate-agents-<town>
function pxTown(b, head, body, slug) {
  const key = PX_TOWNS[slug], P = PX_P, m = key ? fxFind(b, P.main, head, body) : -1;
  if (m < 0) return null;
  const at = pxGt(b, m), c = fxFind(b, P.crumbs, at, body), cz = c < 0 ? -1 : fxFind(b, P.div, c, body), art = cz < 0 ? -1 : fxFind(b, P.article, cz, body);
  if (art < 0 || art - c > 3000) return null;
  const a0 = art + P.article.length, me = fxFind(b, P.meta, a0, body), mz = me < 0 ? -1 : fxFind(b, P.div, me, body);
  if (mz < 0 || mz - a0 > 5000) return null;
  let end = mz + P.div.length, img = "";
  const fig = fxFind(b, P.fig, end, end + 24 + P.fig.length), fz = fig < 0 ? -1 : fxFind(b, P.figEnd, fig, fig + 5000);
  if (fz > -1 && !pxTxt(b, end, fig).trim()) {
    const tag = /<img [^>]*>/.exec(pxTxt(b, fig, fz));
    if (tag) { img = tag[0].replace(/ sizes="[^"]*"/, ' sizes="100vw"').replace(/ onerror="[^"]*"/, ' onerror="this.remove()"'); end = fz + P.figEnd.length; }
  }
  const t = pxTop(pxTxt(b, c, end));
  if (!t) return null;
  const top = pxHero({ k: "px-k-town", img, crumbs: t.crumbs, kick: "Estate agency &middot; sales only", h1: t.h1, lede: t.lede, facts: t.facts,
    btns: pxBtn("px-w", "Get a free valuation", "/sell#form") + pxBtn("px-o", "See what homes sell for", "/house-prices/" + slug) }) + pxSold(key, "");
  return [[at, 0, fxBytes(top)], [c, cz + P.div.length - c, PX_NONE], [a0, end - a0, PX_NONE]];
}
// /commercial: the middle of the page. Made once.
let PX_COM = null;
function pxComMain() {
  if (PX_COM) return PX_COM;
  const tile = (x) => "<li>" + pxIco(x[0]) + "<b>" + x[1] + "</b><span>" + x[2] + "</span></li>", guide = (x) => '<li><a class="px-t" href="/guides/' + x[0] + '"><b>' + x[1] + "</b><span>" + x[2] + "</span></a></li>";
  let band = "";
  try {
    band = gfBand("seller").replace('aria-label="Request a free valuation"', 'aria-label="Tell us about your commercial property"').replace("<h2>Request a free valuation</h2>", "<h2>Tell us about your commercial property</h2>")
      .replace(/(<div class="gf-copy"><h2>[^<]*<\/h2><p>)[^<]*(<\/p>)/, "$1Say what it is and where, and we will come back to you within one working day with a written appraisal. It is free and there is no obligation.$2")
      .replace("<li>A written valuation, for the open market and for auction</li>", "<li>A written appraisal, for the open market and for auction</li>").replace(">Request my free valuation</button>", ">Request my free appraisal</button>");
  } catch (e) { band = ""; }
  const html = '<main class="px-com">' + pxHero({ k: "px-k-com", img: pxImg("bham2", true), crumbs: '<a href="/">Home</a><span>/</span>Commercial', kick: "Commercial property &middot; sales only",
    h1: "Sell commercial property with clear advice and no surprises",
    lede: "Shops, offices, mixed-use buildings, land and going concerns across Staffordshire and the Midlands. One named person, a written recommendation and every cost set out before you sign.",
    facts: ["Free written appraisal", "Open market or auction", "Nothing to pay upfront"], btns: pxBtn("px-w", "Ask for a free appraisal", band ? "#gf" : "/contact") + pxBtn("px-o", "Read the commercial guides", "#px-guides") }) +
    '<section><div class="px-band"><div class="px-head"><div><h2>What we sell</h2><p>Tell us what you have and we will say plainly how we would market it and what we think it will fetch.</p></div></div><ul class="px-tiles">' +
    [[PX_I.shop, "Shops and retail units", "High street units, parades and takeaways, vacant or let."], [PX_I.office, "Offices", "Whole buildings, floors and converted houses."],
      [PX_I.layers, "Mixed-use buildings", "A shop with flats above, part let or part vacant."], [PX_I.pin, "Land and development sites", "With planning, without planning, or with a pre-application answer."],
      [PX_I.bed, "Hospitality and going concerns", "Hotels, restaurants and cafes sold with or without the business."], [PX_I.chart, "Tenanted investments", "Sold on the income, with the leases set out for buyers."]].map(tile).join("") + "</ul></div></section>" +
    '<section class="px-grey"><div class="px-band"><div class="px-head"><div><h2>Two ways to sell</h2><p>We look at the property first, then recommend one route in writing. You choose.</p></div></div><div class="px-routes">' +
    '<div class="px-route">' + pxImg("walsall", false) + '<div class="px-route-in"><small>Open market</small><h3>Private treaty sale</h3><ul><li>Marketed to occupiers, investors and developers</li><li>Accompanied viewings and every offer reported to you</li>' +
    "<li>Suits let investments and property with a clear market price</li></ul>" + pxBtn("px-s", "Ask for an appraisal", band ? "#gf" : "/contact") + "</div></div>" +
    '<div class="px-route">' + pxImg("dudley", false) + '<div class="px-route-in"><small>Auction</small><h3>Sale by auction</h3><ul><li>A fixed date, with exchange when the hammer falls</li><li>Suits vacant units, land, short leases and property that needs work</li>' +
    "<li>Our first auction is in late June 2027</li></ul>" + pxBtn("px-s", "How our auctions work", "/auctions") + "</div></div></div></div></section>" + band +
    '<section id="px-guides"><div class="px-band"><div class="px-head"><div><h2>Commercial guides</h2><p>Plain-English reading before you decide.</p></div></div><ul class="px-tiles">' +
    [["selling-a-development-site-with-planning", "Selling a development site with planning", "The four types of permission and what buyers ask for."], ["selling-land-without-planning", "Selling land without planning", "Hope value, overage and subject-to-planning sales."],
      ["buying-commercial-property-use-classes-and-leases", "Commercial: use classes and leases", "What the use class allows and what the lease is worth."], ["commercial-property-costs-tax-and-checks", "Commercial: costs, tax and checks", "VAT, Stamp Duty, business rates, EPC and asbestos."],
      ["selling-a-house-flat-or-hmo", "Selling a house, a flat or an HMO", "What differs between the three."]].map(guide).join("") +
    '<li class="px-dark"><a class="px-t" href="/guides/commercial-land-and-property-types"><b>All commercial guides</b><span>Planning, use classes, leases, tax and checks.</span></a></li></ul></div></section></main>';
  return (PX_COM = fxBytes(html));
}
const PX_COM_TITLE = "Commercial property sales in Staffordshire and the Midlands | Assured Estates";
const PX_COM_DESC = "Sell a shop, office, mixed-use building, land or going concern with Assured Estates. A free written appraisal, a clear recommendation between the open market and auction, and every cost set out before you sign.";
// The frame page's bytes with its middle and its title lines swapped for the Commercial page's, or null.
function pxComPage(b) {
  const P = PX_P, head = fxFind(b, FX_P.head, 0), m = head < 0 ? -1 : fxFind(b, P.main, head), z = m < 0 ? -1 : fxFind(b, P.mainEnd, m);
  if (z < 0 || fxFind(b, P.main, m + 1) > -1) return null;
  const edits = [], swap = (open, close, val) => { const a = fxFind(b, open, 0, head), s = a + open.length, e = a < 0 ? -1 : fxFind(b, close, s, head); if (e > -1) edits.push([s, e - s, fxBytes(val)]); };
  swap(P.title, P.titleEnd, PX_COM_TITLE); swap(P.desc, P.q, PX_COM_DESC); swap(P.canon, P.q, "https://assuredestates.co.uk/commercial");
  swap(P.ogt, P.q, PX_COM_TITLE); swap(P.ogd, P.q, PX_COM_DESC); swap(P.ogu, P.q, "https://assuredestates.co.uk/commercial");
  // the frame page's own data block describes the frame page, so it goes
  const ld = fxFind(b, P.ld, 0, head), lz = ld < 0 ? -1 : fxFind(b, P.ldEnd, ld, head);
  if (lz > -1) edits.push([ld, lz + P.ldEnd.length - ld, PX_NONE]);
  if (edits.length < 4) return null;
  edits.push([m, z + P.mainEnd.length - m, pxComMain()]);
  edits.sort((x, y) => x[0] - y[0]);
  for (let i = 1; i < edits.length; i++) if (edits[i][0] < edits[i - 1][0] + edits[i - 1][1]) return null;
  return fxSplice(b, edits);
}
async function pxCommercial(request, env, ctx, inner) {
  const url = new URL(request.url), hd = new Headers({ accept: "text/html" }), ck = request.headers.get("cookie"), ua = request.headers.get("user-agent");
  if (ck) hd.set("cookie", ck);
  if (ua) hd.set("user-agent", ua);
  const res = await inner.fetch(new Request(url.origin + "/glossary", { headers: hd }), env, ctx);
  if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return null;
  const page = pxComPage(new Uint8Array(await res.arrayBuffer())), out = page ? fxPage(page, "/commercial") : null;
  if (!out) return null;
  const oh = new Headers(res.headers); oh.delete("content-length"); oh.delete("etag"); oh.delete("last-modified");
  oh.set("content-type", "text/html; charset=utf-8"); oh.set("cache-control", "public, max-age=300");
  return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: oh });
}
// The header's Commercial links (the word in the bar, and "Commercial property" in the menus) open the new page.
// Also inside the five pages that rebuild themselves, where the header sits in a template a second time.
function pxLinks(b, from, to, edits) {
  const P = PX_P, n = P.link.length;
  let i = fxFind(b, P.link, from, to), count = 0;
  while (i > -1 && count < 12) {
    const z = i + n, hit = (pat) => fxFind(b, pat, z, z + pat.length) === z;
    if (hit(P.l1) || hit(P.l2) || hit(P.l3)) { edits.push([i, n, P.linkNew]); count++; }
    i = fxFind(b, P.link, z, to);
  }
}
// For the report pages' Worker (assured-reports). It borrows its frame from /glossary, naming itself in the request;
// that one request also gets the sold strips and the top photos (fronts of homes in the sold list), so the report
// pages show the same cards as the rest of the site and a home that leaves the list leaves them too.
const PX_FEED_PHOTO = { stoke: { rep: ["foley-street-fenton", "50% 50%"], val: ["drayton-road-longton", "50% 45%"] }, wm: { rep: ["cradley-park-road-netherton", "50% 45%"], val: ["downing-street-halesowen", "50% 45%"] } };
let PX_FEED = null;
function pxFeed() {
  if (PX_FEED) return PX_FEED;
  const out = {}, home = (x) => {
    const h = typeof RS_SOLD !== "undefined" ? RS_SOLD.find((y) => y.slug === x[0]) : null;
    if (!h) return "";
    const u = "/sold-media/" + h.slug + "/01";
    return '<img src="' + u + '.jpg" srcset="' + u + "-s.jpg 800w, " + u + '.jpg 1400w" sizes="100vw" alt="' + h.kind + " on " + h.street + ", " + h.town + (h.ours ? ", sold by Assured Estates" : "") +
      '" width="1400" height="1050" loading="eager" fetchpriority="high" style="object-position:' + x[1] + '" onerror="this.remove()">';
  };
  for (const k of ["stoke", "wm", "mix"]) out[k] = { sold: pxSold(k, "px-grey"), rep: PX_FEED_PHOTO[k] ? home(PX_FEED_PHOTO[k].rep) : "", val: PX_FEED_PHOTO[k] ? home(PX_FEED_PHOTO[k].val) : "" };
  return (PX_FEED = fxBytes('<template id="px-feed">' + JSON.stringify(out).replace(/</g, "\\u003c") + "</template>"));
}
// ---- Pictures v2 (21 December 2026): local auction pages, About, guides. Fees and Sell are reworked in the browser. ----
const PX2 = { st: fxBytes('<div class="aap-st">'), cta: fxBytes('<div class="aap-cta">'), u5: fxBytes('<h2 id="u5">'), ol: fxBytes('<ol class="bj-pl">'), olEnd: fxBytes("</ol>"), prose: fxBytes('<div class="prose">'),
  s1: fxBytes('<h2 id="s1">'), s2: fxBytes('<h2 id="s2">'), s3v: fxBytes('<h2 id="s3v">'), wrapCta: fxBytes('<div class="wrap"><div class="cta">') };
// Tells the site's photo script that the page already has its top photo, so it adds no second one.
const PX_STOP = '<i class="ae-hero-img" hidden></i>';
Object.assign(PX_I, { gavel: "M13 4l7 7M9 8l7 7M11 6l-6 6 3 3 6-6M14.5 13.5L21 20M3 21h9", clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  people: "M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5", scale: "M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z" });
// Guides with no town photo of their own get one of the site's real local street photos, by guide section.
const PX_POOL = ["homes", "stoke2", "walsall", "leam", "solihull", "sutton", "stafford2", "coventry2", "wolv2", "bham", "bham2", "lichfield", "dudley", "warwick", "terr", "semis", "suburb", "cott", "cott2", "works", "oldst", "door", "terr2", "villas", "lock", "cott3", "brick2", "lane", "gables", "front", "door2", "air", "air2"];
const PX_SEC = { "auction-basics": "walsall", buying: "homes", selling: "leam", "selling-situations": "homes", "legal-checks": "solihull", "finance-and-tax": "bham", "commercial-land-and-property-types": "walsall" };
// The top of an ordinary page: where its breadcrumb, heading, first lines, facts and (if it follows them) its own photo are.
function pxHead(b, head, body) {
  const P = PX_P, m = fxFind(b, P.main, head, body);
  if (m < 0) return null;
  const at = pxGt(b, m), c = fxFind(b, P.crumbs, at, body), cz = c < 0 ? -1 : fxFind(b, P.div, c, body), art = cz < 0 ? -1 : fxFind(b, P.article, cz, body);
  if (art < 0 || art - c > 3000) return null;
  const a0 = art + P.article.length, me = fxFind(b, P.meta, a0, body), mz = me < 0 ? -1 : fxFind(b, P.div, me, body);
  if (mz < 0 || mz - a0 > 5000) return null;
  let end = mz + P.div.length, img = "";
  const fig = fxFind(b, P.fig, end, end + 24 + P.fig.length), fz = fig < 0 ? -1 : fxFind(b, P.figEnd, fig, fig + 5000);
  if (fz > -1 && !pxTxt(b, end, fig).trim()) {
    const tag = /<img [^>]*>/.exec(pxTxt(b, fig, fz));
    if (tag) { img = tag[0].replace(/ sizes="[^"]*"/, ' sizes="100vw"').replace(/ onerror="[^"]*"/, ' onerror="this.remove()"'); end = fz + P.figEnd.length; }
  }
  const t = pxTop(pxTxt(b, c, end));
  return t ? { at, c, cz: cz + P.div.length, a0, end, img, t } : null;
}
// /property-auction-<place>
function pxAuction(b, head, body, slug) {
  const H = pxHead(b, head, body), P = PX_P, Q = PX2;
  if (!H) return null;
  const st = fxFind(b, Q.st, H.end, H.end + 6000), ct = st < 0 ? -1 : fxFind(b, Q.cta, st, st + 1500), ctz = ct < 0 ? -1 : fxFind(b, P.div, ct, ct + 800);
  const u5 = ctz < 0 ? -1 : fxFind(b, Q.u5, ctz, body), ol = u5 < 0 ? -1 : fxFind(b, Q.ol, u5, u5 + 200), olz = ol < 0 ? -1 : fxFind(b, Q.olEnd, ol, ol + 4000);
  if (olz < 0) return null;
  const stats = [...pxTxt(b, st, ct).matchAll(/<div><b>([^<]*)<\/b><span>([^<]*)<\/span><\/div>/g)], btns = [...pxTxt(b, ct, ctz).matchAll(/<a class="[^"]*" href="([^"]*)">([^<]*)<\/a>/g)];
  const steps = [...pxTxt(b, ol, olz).matchAll(/<li><b>([^<]*)<\/b><span>([\s\S]*?)<\/span><\/li>/g)], t = H.t, key = PX_TOWNS[slug] || "mix";
  if (stats.length !== 3 || !btns.length || btns.length > 2 || steps.length < 3 || steps.length > 6) return null;
  const si = [PX_I.house, PX_I.camera, PX_I.eye, PX_I.gavel, PX_I.key, PX_I.doc];
  const top = pxHero({ k: "px-k-art px-k-auc", img: H.img, crumbs: t.crumbs, kick: "Property auctions", h1: t.h1, lede: t.lede, facts: t.facts.slice(0, 2),
    btns: btns.map((x, i) => pxBtn(i ? "px-o" : "px-w", x[2], x[1])).join("") }) + PX_STOP +
    '<section id="px-how"><div class="px-band"><div class="px-stats">' + stats.map((x) => "<div><b>" + x[1] + "</b><span>" + x[2] + "</span></div>").join("") +
    '</div><div class="px-head"><div><h2>How it works</h2><p>From the first visit to completion, with one named person throughout.</p></div></div><ol class="px-steps px-n' + steps.length + '">' +
    steps.map((x, i) => "<li>" + pxIco(si[i]) + "<b>" + x[1].trim() + "</b><span>" + x[2].trim() + "</span></li>").join("") + "</ol></div></section>" + pxSold(key, "px-grey", true);
  return [[H.at, 0, fxBytes(top)], [H.c, H.cz - H.c, PX_NONE], [H.a0, H.end - H.a0, PX_NONE], [st, ctz + P.div.length - st, PX_NONE], [u5, olz + Q.olEnd.length - u5, PX_NONE]];
}
// /about
function pxAbout(b, head, body) {
  const H = pxHead(b, head, body), Q = PX2;
  if (!H) return null;
  const pr = fxFind(b, Q.prose, H.end, H.end + 60), s1 = pr < 0 ? -1 : fxFind(b, Q.s1, pr, pr + 4000), s2 = s1 < 0 ? -1 : fxFind(b, Q.s2, s1, s1 + 6000), s3 = s2 < 0 ? -1 : fxFind(b, Q.s3v, s2, s2 + 6000);
  if (s3 < 0) return null;
  const part = (T) => ({ h: /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(T), ps: [...T.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((x) => x[1].trim()), li: [...T.matchAll(/<li>\s*<b>([^<]*)<\/b>([\s\S]*?)<\/li>/g)], n: T.split("<li").length - 1 });
  const intro = /<p>([\s\S]*?)<\/p>/.exec(pxTxt(b, pr + Q.prose.length, s1)), A = part(pxTxt(b, s1, s2)), B = part(pxTxt(b, s2, s3)), t = H.t;
  const ok = (x) => x.h && x.li.length >= 3 && x.li.length <= 6 && x.li.length === x.n;
  if (!ok(A) || !ok(B)) return null;
  const band = (x, grey, icons, cls, lead) => "<section" + (grey ? ' class="px-grey"' : "") + '><div class="px-band">' + (lead ? '<p class="px-intro">' + lead + "</p>" : "") + '<div class="px-head"><div><h2>' + x.h[1].trim() + "</h2>" +
    x.ps.map((q) => "<p>" + q + "</p>").join("") + '</div></div><ul class="px-tiles' + (cls ? " " + cls : "") + (x.li.length % 3 === 2 ? " px-c5" : "") + '">' +
    x.li.map((l, i) => "<li>" + pxIco(icons[i]) + "<b>" + l[1].trim().replace(/[.:]$/, "") + "</b><span>" + l[2].trim() + "</span></li>").join("") + "</ul></div></section>";
  const top = pxHero({ k: "px-k-art px-k-about", img: pxImg("solihull", true), crumbs: t.crumbs, kick: "Our story", h1: t.h1, lede: t.lede,
    facts: t.facts.slice(1).concat(["Founded by three landlords"]), btns: pxBtn("px-w", "Get a free valuation", "/sell#form") + pxBtn("px-o", "See what we have sold", "/sold") }) + PX_STOP +
    band(A, false, [PX_I.chart, PX_I.doc, PX_I.tag, PX_I.people, PX_I.clock, PX_I.eye], "", intro ? intro[1].trim() : "") + band(B, true, [PX_I.tag, PX_I.shield, PX_I.doc, PX_I.user, PX_I.pin, PX_I.key], "px-inv") + pxSold("mix", "");
  return [[H.at, 0, fxBytes(top)], [H.c, H.cz - H.c, PX_NONE], [H.a0, s3 - H.a0, Q.prose]];
}
// /guides/<guide> (the pages with an article; the hub and the section lists are left alone)
function pxGuide(b, head, body, slug) {
  const H = pxHead(b, head, body);
  if (!H) return null;
  const t = H.t;
  let img = H.img;
  if (!img) {
    // Fourteen local photos shared out by the guide's own address, so guides next to each other rarely show the same one.
    let n = 0; for (let i = 0; i < slug.length; i++) n = (n * 31 + slug.charCodeAt(i)) >>> 0;
    const sec = /stoke-on-trent/.test(slug) ? (n % 2 ? "homes" : "stoke2") : PX_POOL[n % PX_POOL.length];
    img = pxImg(sec, true);
  }
  const edits = [[H.at, 0, fxBytes(pxHero({ k: "px-k-art px-k-gd", img, crumbs: t.crumbs, kick: "Guide", h1: t.h1, lede: t.lede, facts: t.facts.slice(0, 3),
    btns: pxBtn("px-w", "Get a free valuation", "/sell#form") + pxBtn("px-o", "See what we have sold", "/sold") }) + PX_STOP)], [H.c, H.cz - H.c, PX_NONE], [H.a0, H.end - H.a0, PX_NONE]];
  const w = fxFind(b, PX2.wrapCta, H.end, body), strip = w < 0 ? "" : pxSold("mix", "px-grey");
  if (strip) edits.push([w, 0, fxBytes(strip)]);
  return edits;
}
// ---- Calculators (21 December 2026): photo top and a card for each calculator. The colour bars are drawn in the browser. ----
const PXC = { sec: fxBytes('<section class="cx"'), more: fxBytes("<p>More calculators:"), pEnd: fxBytes("</p>") };
const PX_CCOL = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"];
const PX_CALC = [["stamp-duty", "Stamp duty", "The tax on a purchase in England, band by band.", "tag", "stamp-duty-calculator", "stafford2"], ["selling-costs", "Selling costs", "What you walk away with after fees and your mortgage.", "house", "cost-of-selling-a-house", "leam"],
  ["auction-or-agency", "Auction or estate agency?", "What each route leaves you, side by side.", "scale", "auction-or-estate-agent", "walsall"], ["auction-buying-costs", "Auction buying costs", "What to pay on the day and in total.", "gavel", "auction-buying-costs", "dudley"],
  ["rental-yield", "Rental yield", "Gross and net yield on a buy to let.", "chart", "rental-yield-calculator", "coventry2"], ["mortgage", "Mortgage", "The monthly payment, and what a rate change does.", "key", "", ""]];
const pxCard = (c, i, href) => '<li><a href="' + href + '"><span class="cc-ico" style="background:' + PX_CCOL[i] + "1f;color:" + PX_CCOL[i] + '">' + pxIco(PX_I[c[3]]) + "</span><b>" + c[1] + "</b><span>" + c[2] + "</span><em>Open calculator</em></a></li>";
function pxCalcHub(b, head, body) {
  const P = PX_P, m = fxFind(b, P.main, head, body);
  if (m < 0) return null;
  const at = pxGt(b, m), c = fxFind(b, P.crumbs, at, body), sec = c < 0 ? -1 : fxFind(b, PXC.sec, c, body), end = fxFind(b, P.mainEnd, at, body);
  if (sec < 0 || sec - c > 6000 || end < 0) return null;
  const t = pxTxt(b, c, sec), cr = /<div class="crumbs">([\s\S]*?)<\/div>/.exec(t), h1 = /<h1>([\s\S]*?)<\/h1>/.exec(t), le = /<p class="lede">([\s\S]*?)<\/p>/.exec(t), me = /<div class="meta">([\s\S]*?)<\/div>/.exec(t);
  if (!cr || !h1 || !le) return null;
  const facts = me ? [...me[1].matchAll(/<span>([\s\S]*?)<\/span>/g)].map((x) => x[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean) : [];
  const edits = [[at, 0, fxBytes(pxHero({ k: "px-k-art px-k-calc", img: pxImg("calcdesk", true), crumbs: cr[1].trim(), kick: "Free tools", h1: h1[1].trim(), lede: le[1].trim(), facts,
    btns: pxBtn("px-w", "Start with stamp duty", "#stamp-duty") + pxBtn("px-o", "Get a free valuation", "/sell#form") }) + PX_STOP)],
    [c, sec - c, fxBytes('<ul class="cc-cards cc-hub">' + PX_CALC.map((x, i) => pxCard(x, i, "#" + x[0])).join("") + "</ul>")]];
  const strip = pxSold("mix", "px-grey");
  if (strip) edits.push([end, 0, fxBytes(strip)]);
  return edits;
}
function pxCalcOne(b, head, body, slug) {
  const k = PX_CALC.findIndex((x) => x[4] === slug), H = k < 0 ? null : pxHead(b, head, body);
  if (!H) return null;
  const t = H.t, edits = [[H.at, 0, fxBytes(pxHero({ k: "px-k-art px-k-calc", img: pxImg(PX_CALC[k][5], true), crumbs: t.crumbs, kick: "Calculator", h1: t.h1, lede: t.lede, facts: t.facts.slice(0, 3),
    btns: pxBtn("px-w", "Use the calculator", "#gc") + pxBtn("px-o", "All calculators", "/calculators") }) + PX_STOP)], [H.c, H.cz - H.c, PX_NONE], [H.a0, H.end - H.a0, PX_NONE]];
  const mo = fxFind(b, PXC.more, H.end, body), mz = mo < 0 ? -1 : fxFind(b, PXC.pEnd, mo, mo + 1500);
  if (mz > -1) edits.push([mo, mz + PXC.pEnd.length - mo, fxBytes('<div class="cc-more"><h2>More calculators</h2><ul class="cc-cards cc-four">' + PX_CALC.map((x, i) => (x[4] && i !== k ? pxCard(x, i, "/calculators/" + x[4]) : "")).join("") + "</ul></div>")]);
  const w = fxFind(b, PX2.wrapCta, H.end, body), strip = w < 0 ? "" : pxSold("mix", "px-grey");
  if (strip) edits.push([w, 0, fxBytes(strip)]);
  return edits;
}
// The page-specific picture edits for this address, or null.
function pxEdits(b, p, head, body) {
  if (p === "/") return []; // the homepage calculator uses the calculator styles
  if (p === "/calculators") return pxCalcHub(b, head, body);
  if (p.indexOf("/calculators/") === 0 && p.indexOf("/", 13) < 0) return pxCalcOne(b, head, body, p.slice(13));
  if (p === "/estate-agency") return pxRes(b, head, body);
  if (p === "/commercial") return [];
  if (p.indexOf("/estate-agents-") === 0) return pxTown(b, head, body, p.slice(15));
  if (p.indexOf("/property-auction-") === 0) return pxAuction(b, head, body, p.slice(18));
  if (p === "/about") return pxAbout(b, head, body);
  if (p.indexOf("/guides/") === 0 && p.indexOf("/", 8) < 0) return pxGuide(b, head, body, p.slice(8));
  if (p === "/fees" || p === "/sell") { const strip = pxSold("mix", "px-grey"); return strip ? [[body, 0, fxBytes('<template id="px-strip">' + strip + "</template>")]] : []; }
  return null;
}
function pxSitemap(text) {
  const u = "https://assuredestates.co.uk/commercial";
  if (text.includes(u + "</loc>") || !text.includes("</urlset>")) return text;
  return text.replace("</urlset>", "<url><loc>" + u + "</loc><lastmod>2026-12-20</lastmod></url></urlset>");
}
// ---- end of Pictures v1 ----
