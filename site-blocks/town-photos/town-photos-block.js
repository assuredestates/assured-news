// ===== Town photos (17 Dec 2026, v2): real photos of each town on its own pages, no captions or credits =====
// thanby asked for photos of the exact town or city on each town/city page and local guide, then (11:33 UK) for no
// references under any photo. Every photo is free under the Unsplash License (no credit required, not Unsplash+), was
// checked on its Unsplash page (location line or unmistakable landmark) and looked at. `by` is for our records only.
// Hook: `h = tpPhotos(h, path);` as the last line of nxHtml. UNDO: remove this block and that line.
const TP_PHOTOS = {
  "birmingham": { id: "1719669753130-38c2245c014b", pos: "50% 50%", by: "Lulu Black tsTQuqKr4fk",
    alt: "Narrowboats in the canal basin near Brindleyplace, central Birmingham" },
  "solihull": { id: "1697055783300-c9b593501aa7", pos: "50% 55%", by: "Jonny Gios rye95DtUJbU",
    alt: "Solihull town centre from the air, with a church spire among autumn trees" },
  "coventry": { id: "1597585444434-9d80cad08290", pos: "50% 30%", by: "ian kelsall wtyQKh_jS4Q",
    alt: "The Gothic tower of Coventry Cathedral framed by green leaves" },
  "wolverhampton": { id: "1706608936557-58e29826a511", pos: "50% 55%", by: "Peter Plisner 6ZHVNzyezJs",
    alt: "A West Midlands Metro tram at Wolverhampton railway station" },
  "walsall": { id: "1653478344992-f6766a5c985f", pos: "50% 60%", by: "Ebadur Rehman Kaium HHJ0iaqguIE",
    alt: "Victorian red-brick buildings in Walsall" },
  "stoke": { id: "1584132214649-86e5d5f185c9", pos: "50% 55%", by: "Leonardo Zorzi DEVS5yKC3fw",
    alt: "Red-brick terraced houses on Tunstall Road, Burslem, Stoke-on-Trent" },
  "staffordshire": { id: "1629845964841-7e4287c36c71", pos: "50% 60%", by: "Jacob Amson jaIxbniIBbU",
    alt: "Green farmland and hills seen from Thor's Cave in the Staffordshire Moorlands" },
  "warwickshire": { id: "1698515497507-31ea92e47607", pos: "50% 45%", by: "A Perry umvsom3rVBo",
    alt: "The towers of Warwick Castle in Warwickshire" },
  "lichfield": { id: "1775883513933-c497c933821d", pos: "50% 28%", by: "Tony Williams rjxKFleQc4A",
    alt: "The three spires of Lichfield Cathedral above a park with spring flowers" },
  "dudley": { id: "1615469309092-35a9530b2da0", pos: "50% 50%", by: "Adam Jones ddmfKbFk5Ic",
    alt: "Canal basin and old works at the Black Country Living Museum in Dudley" },
  "sutton-coldfield": { id: "1642193928196-5d6f07892e53", pos: "50% 55%", by: "Arjan Billan ySIhOFCkxq8",
    alt: "Morning haze over rooftops in Sutton Coldfield" },
  "nuneaton": { id: "1618255191442-b5e9c217c8a2", pos: "50% 50%", by: "Adam Mills x4SNABdqIrE",
    alt: "Cyclists on the Coventry Canal towpath in Nuneaton" },
  "leamington-spa": { id: "1771153607888-b144a86a2d8f", pos: "50% 45%", by: "Kristina Bekher Uh6Gxe80DZ8",
    alt: "A church spire and red-brick houses above the river in Leamington Spa" },
  "cannock": { id: "1525892043143-384347a039f3", pos: "50% 55%", by: "Rebecca Prest bwrPwU0BDlE",
    alt: "A fallow deer on the heath at Cannock Chase" },
  "west-bromwich": { id: "1608856773380-a66c3751934b", pos: "50% 50%", by: "Paul Levesley CbXqFmS1J0M",
    alt: "Birds on a jetty on a misty morning at Sandwell Valley, West Bromwich" },
  "stafford": { id: "1682627251313-647981b6c333", pos: "50% 55%", by: "Tony Williams QnDO6NQJD_w",
    alt: "Shugborough Hall and its formal garden, just outside Stafford" },
};
// A second photo further down the page, where a second genuine photo of the place exists.
const TP_SECOND = {
  "birmingham": { id: "1548860258-be5cfff4f165", pos: "50% 50%", by: "Sarah Doffman u44HcmdG0Oo",
    alt: "The Selfridges building at the Bullring, Birmingham" },
  "coventry": { id: "1651589198784-5c9ddca3ceee", pos: "50% 55%", by: "Oscar Mucyo DblkK0iRG44",
    alt: "The Coventry skyline and its spires at dusk" },
  "wolverhampton": { id: "1509881511796-3a0c5a059ec1", pos: "50% 50%", by: "Josh Power Vd1Kozoez5g",
    alt: "West Park, Wolverhampton, from the air in autumn" },
  "stoke": { id: "1616874677279-3ef0e41027e5", pos: "80% 40%", by: "Leonardo Zorzi tGGgk5CzozQ",
    alt: "The clock tower of Burslem's old town hall, Stoke-on-Trent" },
  "staffordshire": { id: "1631018744278-8a1a6375038c", pos: "50% 50%", by: "Jacob Amson e8Dm9ZBmQXY",
    alt: "Tittesworth Reservoir near Leek, Staffordshire" },
  "warwickshire": { id: "1552908572-ce19926c3b54", pos: "50% 45%", by: "Sydney Davidson j2NCOyYSdjc",
    alt: "The Elizabethan garden and ruins of Kenilworth Castle, Warwickshire" },
  "stafford": { id: "1453170274705-39f988a5b1ec", pos: "50% 60%", by: "William Hook 0er8ezF3Xhg",
    alt: "Homes and farmland around Stafford, seen from the air near Brocton" },
};
// The homepage and area cards used this photo for Coventry before; it is swapped for the one above.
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
function tpFigure(p, second) {
  return '<figure class="' + (second ? "tp-photo tp-photo2" : "ae-hero-img tp-photo") + '" style="padding:0;margin:' + (second ? "6px 0 26px" : "4px 0 24px") +
    ';max-width:none"><img src="' + tpSrc(p, 1400) + '" srcset="' + tpSet(p, [640, 960, 1400, 1920]) +
    '" sizes="(max-width: 900px) 94vw, 780px" alt="' + p.alt + '" width="1600" height="700" ' +
    (second ? 'loading="lazy" decoding="async"' : 'loading="eager" fetchpriority="high"') + ' style="object-position:' + p.pos +
    '" onerror="this.parentNode.remove()"></figure>';
}
const TP_CSS = '<style id="tp-css">.tp-photo{margin:4px 0 24px;padding:0;max-width:none}.tp-photo img{display:block;width:100%;height:auto;aspect-ratio:16/7;object-fit:cover;border-radius:20px;background:#E7EBF2}@media (max-width:700px){.tp-photo img{aspect-ratio:16/10;border-radius:14px}}</style>';
// Solihull auction page (hand-made page): its photo box showed a made-up picture; show the real one instead.
const TP_SOL_OLD = "url(https://assured-media.pages.dev/solihull.jpg) center/cover no-repeat\"><span class=ae-hero-img style=display:none></span></div>";
function tpSolihullAuction(h) {
  const p = TP_PHOTOS["solihull"];
  const nu = "url(" + tpSrc(p, 1200).split("&amp;").join("&") + ") 50% 55%/cover no-repeat\"><span class=ae-hero-img style=display:none></span></div>";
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
// Where the second photo goes: before "Living in <town>" on estate agency pages, before "What buyers ask about" on
// auction pages, and before the second section of a guide. Never into the related-guides or contact sections.
function tpSecondAt(h, path, from) {
  let re;
  if (/^\/estate-agents-/.test(path)) re = /<h2[^>]*>\s*Living in /g;
  else if (/^\/property-auction-/.test(path)) re = /<h2[^>]*>\s*What buyers ask about/g;
  else {
    const re2 = /<h2[\s>]/g; re2.lastIndex = from; re2.exec(h); const m2 = re2.exec(h);
    if (!m2) return -1;
    const head = h.slice(m2.index, m2.index + 200);
    return /Related guides|Selling in |Not sure which|Register/.test(head) ? -1 : m2.index;
  }
  re.lastIndex = from;
  const m = re.exec(h);
  return m ? m.index : -1;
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
    const at = h.indexOf("tp-photo");
    if (TP_SECOND[key] && at > 0) {
      const pos = tpSecondAt(h, path, at);
      if (pos > 0) h = h.slice(0, pos) + tpFigure(TP_SECOND[key], true) + "\n" + h.slice(pos);
    }
  }
  if (h.indexOf("/ae-img/") >= 0 || h.indexOf("photo-1631557622935") >= 0) h = tpCards(h);
  if (h !== before && h.indexOf('id="tp-css"') < 0) h = h.replace("</head>", TP_CSS + "</head>");
  return h;
}
// ===== end Town photos =====
