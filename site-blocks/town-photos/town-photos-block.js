// ===== Town photos (17 Dec 2026): real Unsplash photos of each town on its own pages, with the photographer credited =====
// thanby asked for photos of the exact town or city on each town/city page and local guide. Every photo below was checked
// on its Unsplash page (recorded location + Unsplash License, not Unsplash+) and looked at. Hotlinked from images.unsplash.com.
// Hook: `h = tpPhotos(h, path);` as the last line of nxHtml. UNDO: remove this block and that line.
const TP_UTM = "?utm_source=assured_estates&amp;utm_medium=referral";
const TP_PHOTOS = {
  "birmingham": { id: "1719669753130-38c2245c014b", page: "tsTQuqKr4fk", name: "Lulu Black", user: "lulublack", pos: "50% 50%",
    alt: "Narrowboats in the canal basin near Brindleyplace, central Birmingham", cap: "The canal basin near Brindleyplace, central Birmingham" },
  "solihull": { id: "1697055783300-c9b593501aa7", page: "rye95DtUJbU", name: "Jonny Gios", user: "supergios", pos: "50% 55%",
    alt: "Solihull town centre from the air, with a church spire among autumn trees", cap: "Solihull town centre from the air" },
  "coventry": { id: "1597585444434-9d80cad08290", page: "wtyQKh_jS4Q", name: "ian kelsall", user: "iankelsall1", pos: "50% 30%",
    alt: "The Gothic tower of Coventry Cathedral framed by green leaves", cap: "Coventry Cathedral" },
  "wolverhampton": { id: "1706608936557-58e29826a511", page: "6ZHVNzyezJs", name: "Peter Plisner", user: "plisner", pos: "50% 55%",
    alt: "A West Midlands Metro tram at Wolverhampton railway station", cap: "Wolverhampton railway station and tram stop" },
  "walsall": { id: "1653478344992-f6766a5c985f", page: "HHJ0iaqguIE", name: "Ebadur Rehman Kaium", user: "the_peacemaker__", pos: "50% 60%",
    alt: "Victorian red-brick buildings in Walsall", cap: "Red-brick buildings in Walsall" },
  "stoke": { id: "1584132214649-86e5d5f185c9", page: "DEVS5yKC3fw", name: "Leonardo Zorzi", user: "leonardozorzi", pos: "50% 55%",
    alt: "Red-brick terraced houses on Tunstall Road, Burslem, Stoke-on-Trent", cap: "Terraced houses in Burslem, Stoke-on-Trent" },
  "staffordshire": { id: "1629845964841-7e4287c36c71", page: "jaIxbniIBbU", name: "Jacob Amson", user: "jacobamson", pos: "50% 60%",
    alt: "Green farmland and hills seen from Thor's Cave in the Staffordshire Moorlands", cap: "The view from Thor's Cave, Staffordshire Moorlands" },
  "warwickshire": { id: "1698515497507-31ea92e47607", page: "umvsom3rVBo", name: "A Perry", user: "famouswebsites", pos: "50% 45%",
    alt: "The towers of Warwick Castle in Warwickshire", cap: "Warwick Castle, Warwickshire" },
  "lichfield": { id: "1775883513933-c497c933821d", page: "rjxKFleQc4A", name: "Tony Williams", user: "puffinadventures", pos: "50% 28%",
    alt: "The three spires of Lichfield Cathedral above a park with spring flowers", cap: "The three spires of Lichfield Cathedral" },
  "dudley": { id: "1615469309092-35a9530b2da0", page: "ddmfKbFk5Ic", name: "Adam Jones", user: "adamjone5", pos: "50% 50%",
    alt: "Canal basin and old works at the Black Country Living Museum in Dudley", cap: "The Black Country Living Museum, Dudley" },
  "sutton-coldfield": { id: "1642193928196-5d6f07892e53", page: "ySIhOFCkxq8", name: "Arjan Billan", user: "argonboron", pos: "50% 55%",
    alt: "Morning haze over rooftops in Sutton Coldfield", cap: "Early morning over Sutton Coldfield" },
  "nuneaton": { id: "1618255191442-b5e9c217c8a2", page: "x4SNABdqIrE", name: "Adam Mills", user: "mills_digital_imaging", pos: "50% 50%",
    alt: "Cyclists on the Coventry Canal towpath in Nuneaton", cap: "The Coventry Canal in Nuneaton" },
  "leamington-spa": { id: "1771153607888-b144a86a2d8f", page: "Uh6Gxe80DZ8", name: "Kristina Bekher", user: "ninjagexly", pos: "50% 45%",
    alt: "A church spire and red-brick houses above the river in Leamington Spa", cap: "Rooftops above the river in Leamington Spa" },
  "cannock": { id: "1525892043143-384347a039f3", page: "bwrPwU0BDlE", name: "Rebecca Prest", user: "beckyprest", pos: "50% 55%",
    alt: "A fallow deer on the heath at Cannock Chase", cap: "Deer on Cannock Chase, next to Cannock" },
  "west-bromwich": { id: "1608856773380-a66c3751934b", page: "CbXqFmS1J0M", name: "Paul Levesley", user: "paullev", pos: "50% 50%",
    alt: "Birds on a jetty on a misty morning at Sandwell Valley, West Bromwich", cap: "A misty morning at Sandwell Valley, West Bromwich" },
};
// The homepage and area cards used this photo for Coventry before; it is swapped for the credited one above.
const TP_OLD_IDS = { "1631557622935-f27d08f231a9": "coventry" };
const TP_GUIDES = {
  "/guides/selling-a-house-in-stoke-on-trent": "stoke", "/guides/stoke-on-trent-house-prices": "stoke",
  "/guides/buying-a-home-in-stoke-on-trent": "stoke", "/guides/coal-mining-searches-stoke-on-trent": "stoke",
  "/guides/selling-a-rental-or-hmo-in-stoke-on-trent": "stoke", "/guides/property-auctions-stoke-on-trent": "stoke",
  "/guides/selling-an-hmo-birmingham": "birmingham",
  "/guides/how-a-property-auction-works-solihull": "solihull", "/guides/selling-at-auction-solihull": "solihull",
  "/guides/estate-agent-fees-solihull-compared": "solihull",
  "/guides/buying-a-rural-home-in-staffordshire": "staffordshire",
};
function tpKeyFor(path) {
  if (TP_GUIDES[path]) return TP_GUIDES[path];
  const m = /^\/(?:estate-agents|property-auction)-([a-z-]+)$/.exec(path);
  if (!m) return null;
  const k = m[1] === "stoke-on-trent" ? "stoke" : m[1];
  return TP_PHOTOS[k] ? k : null;
}
function tpSrc(p, w) { return "https://images.unsplash.com/photo-" + p.id + "?w=" + w + "&amp;q=72&amp;auto=format&amp;fit=crop"; }
function tpSet(p, ws) { return ws.map((w) => tpSrc(p, w) + " " + w + "w").join(", "); }
function tpCredit(p) {
  return 'Photo: <a href="https://unsplash.com/@' + p.user + TP_UTM + '" target="_blank" rel="noopener">' + p.name + '</a> on <a href="https://unsplash.com/photos/' + p.page + TP_UTM + '" target="_blank" rel="noopener">Unsplash</a>';
}
function tpFigure(p) {
  return '<figure class="ae-hero-img tp-photo" style="padding:0;margin:4px 0 24px;max-width:none"><img src="' + tpSrc(p, 1400) + '" srcset="' + tpSet(p, [640, 960, 1400, 1920]) +
    '" sizes="(max-width: 900px) 94vw, 780px" alt="' + p.alt + '" width="1600" height="700" loading="eager" fetchpriority="high" style="object-position:' + p.pos +
    '" onerror="this.parentNode.remove()"><figcaption>' + p.cap + '. ' + tpCredit(p) + '</figcaption></figure>';
}
const TP_CSS = '<style id="tp-css">.tp-photo{margin:4px 0 24px;padding:0;max-width:none}.tp-photo img{display:block;width:100%;height:auto;aspect-ratio:16/7;object-fit:cover;border-radius:20px;background:#E7EBF2}.tp-photo figcaption{font-size:12.5px;line-height:1.45;color:#5B5E66;margin:7px 2px 0}.tp-photo figcaption a{color:inherit;text-decoration:underline;text-underline-offset:2px}@media (max-width:700px){.tp-photo img{aspect-ratio:16/10;border-radius:14px}}</style>';
// Solihull auction page (hand-made page): its photo box showed a made-up picture; show the real one with a small credit on it.
const TP_SOL_OLD = "url(https://assured-media.pages.dev/solihull.jpg) center/cover no-repeat\"><span class=ae-hero-img style=display:none></span></div>";
function tpSolihullAuction(h) {
  const p = TP_PHOTOS["solihull"];
  const nu = "url(" + tpSrc(p, 1200).split("&amp;").join("&") + ") 50% 55%/cover no-repeat\"><span class=ae-hero-img style=display:none></span>" +
    '<span class="tp-oncredit" style="position:absolute;left:12px;bottom:10px;right:12px;font-size:11.5px;line-height:1.35;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.85)">' +
    p.cap + '. ' + tpCredit(p).replace(/<a /g, '<a style="color:#fff" ') + "</span></div>";
  // The page holds a second, escaped copy that its script draws from: change that too.
  const esc = (s) => s.split('"').join('\\"').split("</").join("<\\u002F");
  return h.split(TP_SOL_OLD).join(nu).split(esc(TP_SOL_OLD)).join(esc(nu));
}
// Cards on the homepage, /areas and the area pages: same photos as the town pages (Walsall's card had a made-up picture).
function tpCards(h) {
  h = h.replace(/<img ([^>]*?)src="\/ae-img\/([a-z-]+)\.jpg"([^>]*)>/g, (m, pre, name, post) => {
    const p = TP_PHOTOS[name];
    if (!p) return m;
    let rest = (pre + post).replace(/\s*srcset="[^"]*"/, "").replace(/\s*sizes="[^"]*"/, "");
    const sizes = /sizes="([^"]*)"/.exec(pre + post);
    return '<img src="' + tpSrc(p, 900) + '" srcset="' + tpSet(p, [400, 600, 900]) + '" sizes="' + (sizes ? sizes[1] : "(max-width: 900px) 46vw, 300px") + '" ' +
      rest.trim().replace(/\s+/g, " ") + ' style="object-position:' + p.pos + '">';
  });
  for (const old in TP_OLD_IDS) h = h.split("photo-" + old).join("photo-" + TP_PHOTOS[TP_OLD_IDS[old]].id);
  return h;
}
function tpPhotos(h, path) {
  if (!h || h.indexOf("</head>") < 0) return h;
  const before = h;
  if (path === "/property-auction-solihull") h = tpSolihullAuction(h);
  const key = tpKeyFor(path);
  if (key && path !== "/property-auction-solihull" && h.indexOf("tp-photo") < 0) {
    const fig = tpFigure(TP_PHOTOS[key]);
    // Area pages already have a photo box straight after the facts line: replace it.
    const old = /<figure class="ar-hero ae-hero-img"[^>]*>\s*<img [^>]*>\s*<\/figure>/;
    if (old.test(h)) h = h.replace(old, fig);
    else {
      const h1 = h.indexOf("<h1");
      const meta = h1 < 0 ? -1 : h.indexOf('<div class="meta">', h1);
      const end = meta < 0 ? -1 : h.indexOf("</div>", meta);
      if (end > 0 && meta - h1 < 3000) h = h.slice(0, end + 6) + "\n" + fig + h.slice(end + 6);
    }
  }
  if (h.indexOf("/ae-img/") >= 0 || h.indexOf("photo-1631557622935") >= 0) h = tpCards(h);
  if (h !== before && h.indexOf('id="tp-css"') < 0) h = h.replace("</head>", TP_CSS + "</head>");
  return h;
}
// ===== end Town photos =====
