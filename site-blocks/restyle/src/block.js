// ---------- Restyle v1 (20 December 2026) ----------
// The new look for the whole site: graphite and steel blue, serif headings, square corners, a new header with the
// stacked name, a new homepage for the three services, and pages for sold homes. It wraps the finished Worker, so
// every page the Worker sends passes through it last.
// OFF SWITCH: set RS_ON to false and the site goes back to the old look. Nothing else needs undoing.
const RS_ON = true;
let RS_ENV = {};
const RS_MEDIA = "https://raw.githubusercontent.com/assuredestates/assured-news/__MEDIA_SHA__/site-media/sold/";
const RS_SOLD_DATA = "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data/sold/";
const RS_SV = true;
// Tab icon in the new look (20 Dec 2026): the icon addresses are answered here; RS_ICON_ON false gives the old files back.
const RS_SEARCH = __SEARCH__;
const RS_ICON_ON = true;
const RS_ICONS = __ICONS__;
function rsIco(h) { return RS_ICON_ON ? h.split("?v=sky2").join("?v=ae1").split('/og-share.jpg"').join('/og-share.jpg?v=ae1"') : h; }
function rsIcon(p) {
  const ic = RS_ICONS[p]; if (!ic) return null;
  const bin = atob(ic[1]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Response(u, { status: 200, headers: { "content-type": ic[0], "cache-control": "public, max-age=86400", "x-content-type-options": "nosniff" } });
}
const RS_CSS = __CSS__;
const RS_HDR = __HDR__;
const RS_HOME = __HOME__;
const RS_JS = __JS__;
const RS_SOLD = __SOLD__;
const RS_WM = (/<svg class="hx-wm"[\s\S]*?<\/svg>/.exec(RS_HDR) || [""])[0];
const RS_FONT_URL = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..600&family=DM+Sans:opsz,wght@9..40,300..700&display=swap";
// one font sheet, loaded without holding up the first paint (RS_FAST false = the old blocking link)
const RS_FAST = true;
// shorter homepage: six of our sold cards, three Land Registry sales a town (false = all of them)
const RS_SHORT = true;
const RS_FONTS = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' + (RS_FAST
  ? '<link rel="preload" as="style" href="' + RS_FONT_URL + '" onload="this.onload=null;this.rel=\'stylesheet\'"><noscript><link href="' + RS_FONT_URL + '" rel="stylesheet"></noscript>'
  : '<link href="' + RS_FONT_URL + '" rel="stylesheet">');

// ---- colours ----
const RS_HEX = {
  "12213F": "1E2328", "0B1730": "14181C", "181A1F": "1E2328", "1B2E55": "2F4558", "1E3A6E": "2F4558", "2C406A": "2F4558", "1747B0": "2F4558",
  "C9A66B": "8FA5B7", "E2C892": "C9D3DC", "806127": "2F4558", "94712F": "2F4558", "8A6A2F": "2F4558", "7A5C24": "2F4558", "8A6A33": "2F4558", "B08D4A": "8FA5B7",
  "F6F3EC": "FFFFFF", "FBF8F1": "F7F8F9", "F3F1EA": "F1F3F5", "F1E8D8": "EEF1F4", "ECE6D8": "EEF1F4", "E7EBF2": "EEF1F4", "EEE9DD": "EEF1F4", "EEE9DF": "EEF1F4", "F3EFE6": "F1F3F5", "EAE6DD": "E6E9EC",
  "DDD7CB": "D8DDE2", "E4DED1": "D8DDE2", "CFC8B8": "C6CDD4", "E4DFD4": "D8DDE2", "CBC4B6": "C6CDD4", "DCD6CA": "D8DDE2", "C9C3B6": "C6CDD4", "CFC8BA": "C6CDD4", "CFC8B9": "C6CDD4",
  "E5DFD3": "D8DDE2", "D8D4CC": "D8DDE2", "E7E2D8": "E1E5E9", "E3DED3": "D8DDE2", "DFDACF": "D8DDE2", "C9C6BE": "C6CDD4", "C3CADA": "C9D3DC", "D5DCE8": "D8DDE2", "C8CFDC": "C9D3DC",
  "5B5E66": "56606A", "5B5F68": "56606A", "55585F": "56606A", "5F626A": "56606A",
};
const RS_RGB = { "18,33,63": "30,35,40", "24,26,31": "30,35,40", "201,166,107": "143,165,183", "176,141,74": "143,165,183", "226,200,146": "201,211,220", "30,58,110": "47,69,88", "246,243,236": "255,255,255", "10,30,80": "30,35,40" };
// A gold button with navy words becomes a steel blue button with white words.
function rsButton(b) {
  const gold = /background(?:-color)?\s*:\s*(?:#C9A66B|var\(--coral[^)]*\))/i.test(b), hover = /background(?:-color)?\s*:\s*#(?:E2C892|B08D4A|D4B47C|D9B878|B8955A)/i.test(b);
  if (!gold && !hover) return b;
  return b.replace(/(background(?:-color)?\s*:\s*)var\(--coral[^)]*\)/gi, "$1#2F4558").replace(/#C9A66B/gi, "#2F4558").replace(/(background(?:-color)?\s*:\s*)#(?:E2C892|B08D4A|D4B47C|D9B878|B8955A)/gi, "$1#3D566C")
    .replace(/(^|[;{\s"'\\])color\s*:\s*(?:#12213F|#181A1F|#1E3A6E|#0B1730|var\(--blue[^)]*\)|var\(--ink[^)]*\))/gi, "$1color:#fff");
}
function rsColours(t) {
  t = t.replace(/\{[^{}]*\}/g, rsButton).replace(/style=\\?"[^"]*?"/g, rsButton);
  t = t.replace(/#([0-9a-fA-F]{6})\b/g, (m, h) => { const v = RS_HEX[h.toUpperCase()]; return v ? "#" + v : m; });
  t = t.replace(/(rgba?\(\s*)(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g, (m, a, r, g, b) => { const v = RS_RGB[r + "," + g + "," + b]; return v ? a + v : m; });
  // square corners; circles (50%) stay round
  t = t.replace(/border-radius(\s*:\s*)([^;}"'\\<]+)/g, (m, c, v) => (/50%/.test(v) || /^0(\s|!|$)/.test(v.trim()) ? m : "border-radius" + c + "0" + (/!\s*important/.test(v) ? "!important" : "")));
  // type
  t = t.replace(/(["'])Schibsted Grotesk\1/g, "DM Sans").replace(/(?<!@font-face\{)font-family:Montserrat/g, "font-family:DM Sans");
  t = t.replace(/family=Schibsted\+Grotesk:wght@400;500;600;700;800&(?:amp;)?family=Spline\+Sans\+Mono:wght@500/g, "family=Fraunces:opsz,wght@9..144,300..600&family=DM+Sans:opsz,wght@9..40,300..700&family=Spline+Sans+Mono:wght@500");
  // fonts (23 Dec 2026, Thanby picked Fraunces headings + DM Sans text): rename the old families wherever other blocks set them
  t = t.replace(/\\?["']Gilda Display\\?["']/g, "Fraunces").replace(/Gilda Display/g, "Fraunces").replace(/family=Gilda\+Display&(?:amp;)?family=Inter:wght@300;400;500;600;700/g, "family=Fraunces:opsz,wght@9..144,300..600&family=DM+Sans:opsz,wght@9..40,300..700");
  t = t.replace(/(font(?:-family)?\s*:[^;{}<]*?)\bInter\b(?=\s*[,;!}])/g, "$1DM Sans").replace(/(--sans\s*:\s*)Inter\b/g, "$1DM Sans").replace(/(var\(--sans,\s*)Inter\b/g, "$1DM Sans");
  return t;
}
function rsEsc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function rsPath(p) { p = String(p || "/").replace(/\.html$/, ""); return p.length > 1 ? p.replace(/\/$/, "") : p; }
// Text for the inside of a bundled page's template (a JSON string).
function rsJson(s) { return JSON.stringify(s).slice(1, -1).replace(/<\//g, "<\\u002F").replace(/<!/g, "<\\u0021"); }

// ---- the "1% + VAT" headline wording (titles, descriptions, main headings; the fees pages are left alone) ----
const RS_FEE_KEEP = /^\/(fees|faq|terms|seller-terms|auction-terms|instruct|guides\/estate-agent-fees|guides\/.*fees)/;
function rsFeeLine(s) {
  return s
    .replace(/Sell on the Open Market for 1% \+ VAT/g, "Sell on the Open Market, Every Fee Published")
    .replace(/: sell for 1% \+ VAT/g, ": clear fees, no sale no fee")
    .replace(/, plus estate agency at 1% \+ VAT/g, ", plus estate agency")
    .replace(/ \| 1% \+ VAT/g, " | Clear, published fees")
    .replace(/, for 1% \+ VAT/g, "")
    .replace(/ for 1% \+ VAT, no sale no fee/g, " with every fee published, no sale no fee")
    .replace(/ for 1% \+ VAT with no sale no fee/g, " with every fee published and no sale no fee")
    .replace(/ for 1% \+ VAT\b/g, " with every fee published")
    .replace(/Estate agency 1% \+ VAT, no sale no fee/g, "Estate agency with every fee published, no sale no fee")
    .replace(/\. 1% \+ VAT, no sale no fee/g, ". Every fee published, no sale no fee")
    .replace(/, and our 1% \+ VAT, no sale no fee service/g, ", and our no sale, no fee service")
    .replace(/, with our 1% \+ VAT agency fee and 1\.5% \+ VAT auction fee compared/g, ", with agency and auction fees compared")
    .replace(/estate agency at 1% and auction at 1\.5%/g, "estate agency and auction")
    .replace(/ launching soon at 1\.5% \+ VAT/g, " launching soon");
}
function rsFees(html, p) {
  if (RS_FEE_KEEP.test(p)) return html;
  return html
    .replace(/<title>[^<]*<\/title>/g, rsFeeLine)
    .replace(/<meta (?:name|property)="(?:description|og:title|og:description|twitter:title|twitter:description)" content="[^"]*"/g, rsFeeLine)
    .replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/g, (m) => (m.length < 600 ? rsFeeLine(m) : m))
    // the same three places inside a bundled page's template
    .replace(/<title>[^<]*<\\u002Ftitle>/g, rsFeeLine)
    .replace(/<meta (?:name|property)=\\"(?:description|og:title|og:description|twitter:title|twitter:description)\\" content=\\"(?:[^"\\]|\\[^"])*\\"/g, rsFeeLine)
    .replace(/<h1\b[^>]*>[\s\S]*?<\\u002Fh1>/g, (m) => (m.length < 900 ? rsFeeLine(m) : m));
}

// search engine tidy-ups (indexing thread, thanby "ok" 21 Dec 2026 12:23)
const RS_AUC_TITLE = "Property Auctions in Staffordshire and the Midlands: First Auction June 2027";
function rsLd(h, p, home) {
  if (!RS_FEE_KEEP.test(p)) h = h.replace(/"name":"([^"]{2,120}): sell for 1% \+ VAT"/g, '"name":"$1: clear fees, no sale no fee"');
  if (home) h = h.replace(/Sell on the open market for 1% \+ VAT, no sale no fee\./g, "Every fee published, no sale no fee.");
  if (p === "/auctions") h = h.split("Property Auctions in the West Midlands: First Auction June 2027").join(RS_AUC_TITLE).replace(/"name":"Property auctions: first sale late June 2027"/g, '"name":"' + RS_AUC_TITLE + '"');
  return h;
}
function rsRobots(t) {
  if (t.indexOf("Disallow: /account/api/") < 0) t = t.replace(/(User-agent: \*\r?\n)/, "$1Disallow: /account/api/\nDisallow: /auctions/api/\nDisallow: /price-guide/data\n");
  // local facts pages have their own sitemap (assured-data Worker, indexing thread 21 Dec 2026)
  if (t.indexOf("/local-data/sitemap.xml") < 0) t = t.replace(/\s*$/, "\nSitemap: https://assuredestates.co.uk/local-data/sitemap.xml\n");
  return t;
}

// ---- recently sold nearby (HM Land Registry figures already kept for the price guide) ----
// more towns: shown first to visitors nearest them (thanby 21 Dec 2026); [district, town, lat, lon]
// whole patch, grouped by area (thanby 21 Dec 2026 "this needs to cover our patch across staffs and midlands"); [district, town, lat, lon, area]
const RS_AREAS = ["Stoke-on-Trent", "Staffordshire", "Birmingham and Black Country", "Coventry and Warwickshire", "Worcestershire", "Shropshire"];
const RS_GEO = [["ST1", "Hanley", 53.024, -2.177, 0], ["ST3", "Longton", 52.989, -2.135, 0], ["ST4", "Stoke", 53.003, -2.180, 0], ["ST6", "Burslem", 53.045, -2.199, 0], ["ST5", "Newcastle-under-Lyme", 53.011, -2.227, 0],
  ["ST16", "Stafford", 52.806, -2.117, 1], ["ST15", "Stone", 52.902, -2.146, 1], ["ST13", "Leek", 53.105, -2.024, 1], ["ST14", "Uttoxeter", 52.898, -1.864, 1], ["WS13", "Lichfield", 52.683, -1.826, 1], ["B79", "Tamworth", 52.634, -1.695, 1], ["DE14", "Burton upon Trent", 52.803, -1.637, 1], ["WS11", "Cannock", 52.691, -2.030, 1],
  ["B15", "Birmingham", 52.465, -1.920, 2], ["B73", "Sutton Coldfield", 52.565, -1.830, 2], ["B91", "Solihull", 52.413, -1.778, 2], ["WV1", "Wolverhampton", 52.586, -2.128, 2], ["WS1", "Walsall", 52.586, -1.982, 2], ["DY1", "Dudley", 52.512, -2.081, 2], ["B70", "West Bromwich", 52.519, -1.995, 2], ["B63", "Halesowen", 52.449, -2.050, 2], ["DY8", "Stourbridge", 52.456, -2.148, 2], ["B67", "Smethwick", 52.493, -1.968, 2],
  ["CV3", "Coventry", 52.393, -1.500, 3], ["CV11", "Nuneaton", 52.522, -1.465, 3], ["CV21", "Rugby", 52.372, -1.263, 3], ["CV32", "Leamington Spa", 52.292, -1.535, 3], ["CV34", "Warwick", 52.282, -1.585, 3], ["CV37", "Stratford-upon-Avon", 52.192, -1.707, 3],
  ["WR1", "Worcester", 52.193, -2.221, 4], ["DY10", "Kidderminster", 52.388, -2.249, 4], ["B97", "Redditch", 52.306, -1.946, 4], ["B61", "Bromsgrove", 52.335, -2.061, 4], ["WR14", "Malvern", 52.113, -2.325, 4],
  ["SY1", "Shrewsbury", 52.708, -2.754, 5], ["TF3", "Telford", 52.677, -2.449, 5], ["SY11", "Oswestry", 52.860, -3.054, 5]];
function rsNearest(cf) {
  const la = parseFloat(cf && cf.latitude), lo = parseFloat(cf && cf.longitude);
  if (!isFinite(la) || !isFinite(lo)) return "";
  let best = "", bd = 1e9;
  for (const [, t, a, b] of RS_GEO) { const dx = (lo - b) * Math.cos(la * Math.PI / 180), dy = la - a, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = t; } }
  return Math.sqrt(bd) * 111 <= 60 ? best : "";
}
const RS_TYPE = { D: "Detached house", S: "Semi-detached house", T: "Terraced house", F: "Flat" };
let RS_NEAR = { at: 0, html: "" };
function rsTitle(s) { return String(s || "").toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase()); }
function rsDate(n) { const s = String(n), M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; return +s.slice(6, 8) + " " + M[+s.slice(4, 6) - 1] + " " + s.slice(0, 4); }
async function rsNearby() {
  if (RS_NEAR.html && Date.now() - RS_NEAR.at < 6 * 3600 * 1000) return RS_NEAR.html;
  try {
    const per = RS_SHORT ? 3 : 4;
    const sets = await Promise.all(RS_GEO.map(async ([d, town, , , ar]) => {
      const r = await fetch(RS_SOLD_DATA + d + ".json", { cf: { cacheTtl: 21600, cacheEverything: true } });
      if (!r.ok) return [];
      const j = await r.json();
      return (j.s || []).filter((x) => x[9] === "A" && RS_TYPE[x[3]] && x[8]).slice(0, per).map((x) => ({ d: x[0], p: x[1], t: RS_TYPE[x[3]], ten: x[4] === "F" ? "Freehold" : "Leasehold", st: rsTitle(x[8]), town, dist: d, ar }));
    }));
    const all = [].concat(...sets);
    if (all.length < 12) return RS_NEAR.html;
    // area view: newest 6 in the area; all view: newest sale from each area, then the next newest, up to 6
    const byArea = RS_AREAS.map((_, i) => all.filter((x) => x.ar === i).sort((a, b) => b.d - a.d));
    byArea.forEach((l) => l.slice(0, 6).forEach((x) => { x.atop = 1; }));
    const pick = [];
    for (let k = 0; pick.length < 6 && k < 6; k++) byArea.forEach((l) => { if (pick.length < 6 && l[k]) pick.push(l[k]); });
    pick.forEach((x, i) => { x.top = i + 1; });
    const card = (x) => '<li class="hx-sold-card" data-town="' + x.town + '" data-area="' + x.ar + '"' + (x.atop ? " data-atop" : "") + (x.top ? ' data-top="' + x.top + '" style="order:' + x.top + '"' : " hidden") + '><p class="hx-sold-price">&pound;' + Number(x.p).toLocaleString("en-GB") + '</p><p class="hx-sold-st">' + rsEsc(x.st) + ", " + x.town + '</p><p class="hx-sold-meta">' + x.t + " &middot; " + x.ten + " &middot; " + x.dist + '</p><p class="hx-sold-date">Sold ' + rsDate(x.d) + "</p></li>";
    const year = String(all.slice().sort((a, b) => b.d - a.d)[0].d).slice(0, 4);
    const html = '<section class="hx-sold hx-sold2" id="recently-sold-nearby"><div class="hx-sold-head"><p class="hx-eyebrow">Local market</p><h2>Recently sold nearby</h2><p>The latest completed sales across Staffordshire and the Midlands, straight from HM Land Registry. Updated every month.</p>' +
      '<div class="hx-sold-tabs" role="group" aria-label="Choose an area"><button type="button" class="on" data-area="" aria-pressed="true">All areas</button>' +
      RS_AREAS.map((a, i) => byArea[i].length ? '<button type="button" data-area="' + i + '" aria-pressed="false">' + a + "</button>" : "").join("") + "</div>" +
      '<div class="hx-sold-towns" role="group" aria-label="Choose a town" hidden>' + RS_GEO.map(([, t, , , ar], i) => sets[i].length ? '<button type="button" data-town="' + t + '" data-area="' + ar + '" aria-pressed="false" hidden>' + t + "</button>" : "").join("") + "</div></div>" +
      '<ul class="hx-sold-grid">' + all.map(card).join("") +
      '</ul><p class="hx-sold-foot"><a href="/price-guide">See every sale on your street</a> &middot; Contains HM Land Registry data &copy; Crown copyright and database right ' + year + ". This data is licensed under the Open Government Licence v3.0.</p></section>";
    RS_NEAR = { at: Date.now(), html };
    return html;
  } catch (e) { return RS_NEAR.html; }
}

// ---- sold homes ----
function rsImg(slug, n, small) { return "/sold-media/" + slug + "/" + String(n).padStart(2, "0") + (small ? "-s" : "") + ".jpg"; }
function rsSoldCard(h) {
  return '<li class="hx-ours-card"><a href="/sold/' + h.slug + '"><div class="hx-ours-img"><img src="' + rsImg(h.slug, 1, true) + '" alt="' + rsEsc(h.alt[0]) + '" loading="lazy" width="800" height="600"><span class="hx-ours-tag">Sold</span></div><p class="hx-sold-price">&pound;' + h.price.toLocaleString("en-GB") + '</p><p class="hx-sold-st">' + h.street + ", " + h.town + '</p><p class="hx-sold-meta">' + h.kind + (h.ours ? " &middot; Sold by Assured Estates" : "") + '</p><p class="hx-ours-g">' + h.note + "</p></a></li>";
}
function rsSoldGrid(list) { return '<ul class="hx-ours-grid hx-ours-3">' + list.map(rsSoldCard).join("") + "</ul>"; }
// homepage: three houses on the top row, the flats below them (Thanby 23 Dec 2026)
function rsHomeOrder() {
  const flat = (x) => /\bflat\b/i.test(x.kind);
  const homes = RS_SOLD.filter((x) => !flat(x));
  return homes.slice(0, 3).concat(RS_SOLD.filter(flat), homes.slice(3));
}
function rsOurs() {
  return '<section class="hx-ours" id="recently-sold"><div class="hx-sold-head"><p class="hx-eyebrow">Sold</p><h2>Recently sold</h2><p>Homes and commercial property we have sold, and projects our founders have delivered.</p></div>' + rsSoldGrid(RS_SHORT ? rsHomeOrder().slice(0, 6) : rsHomeOrder()) + '<p class="hx-ours-more"><a class="hx-btn" href="/sold"><span>See all sold homes</span>' + RS_ARROW + "</a></p></section>";
}
const RS_ARROW = '<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M0 6h38M33 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1"/></svg>';
function rsMapBox(h) {
  if (h.nomap || !RS_ENV || !RS_ENV.GOOGLE_MAPS_KEY) return "";
  const k = encodeURIComponent(RS_ENV.GOOGLE_MAPS_KEY), q = encodeURIComponent(h.where);
  const map = "https://www.google.com/maps/embed/v1/place?key=" + k + "&q=" + q + "&zoom=" + (h.zoom || 15);
  // Street View on sold pages: switch RS_SV (thanby 20 Dec 2026 chose to keep it on; its caption can show a nearby house number).
  const sv = RS_SV && h.ll ? "https://www.google.com/maps/embed/v1/streetview?key=" + k + "&location=" + h.ll + (h.heading != null ? "&heading=" + h.heading : "") + "&fov=80" : "";
  // Map picture shown straight away (thanby 21 Dec 2026 "the where it is looks ugly"): Google Static Maps in muted greys, no pin (street only).
  const st = ["feature:poi|visibility:off", "feature:transit|visibility:off", "element:geometry|saturation:-100|lightness:6", "feature:road|element:geometry|color:0xffffff", "feature:water|color:0xc9d6e0", "feature:landscape.natural|element:geometry|color:0xe6eae4", "element:labels.text.fill|color:0x56606a", "element:labels.icon|visibility:off"].map((x) => "&style=" + encodeURIComponent(x)).join("");
  const img = "https://maps.googleapis.com/maps/api/staticmap?center=" + encodeURIComponent(h.ll || h.where) + "&zoom=" + ((h.zoom || 15) + 1) + "&size=640x400&scale=2" + st + "&key=" + k;
  const what = h.noun === "hotel" ? "building" : h.noun === "flat" ? "flat" : h.noun === "home" ? "house" : "property";
  return '<div class="cs-where"><h2>Where it is</h2><p class="cs-map-note">' + rsEsc(h.street + ", " + h.town) + '</p>' +
    '<div class="rs-map rs-mapx" data-map="' + rsEsc(map) + '"' + (sv ? ' data-sv="' + rsEsc(sv) + '"' : "") + '><img class="rs-map-img" src="' + rsEsc(img) + '" alt="Map of the area around ' + rsEsc(h.street) + '" loading="lazy" width="640" height="400"><span class="rs-map-ring" aria-hidden="true"></span>' +
    '<div class="rs-map-btns"><button type="button" class="rs-chip" data-rs-map="map">Open map</button>' + (sv ? '<button type="button" class="rs-chip" data-rs-map="sv">Street View</button>' : "") + "</div></div>" +
    '<p class="rs-map-small">Shows the street, not the exact ' + what + '.</p></div>';
}
function rsLoc(h) {
  const plan = h.plan ? '<div class="cs-planx"><h2>Floorplan</h2><figure><img src="/sold-media/' + h.slug + '/floorplan.png" alt="Floorplan of ' + rsEsc(h.street) + '" loading="lazy"></figure><p class="rs-map-small">For guidance only. Not to scale.</p></div>' : "";
  const map = rsMapBox(h);
  if (!plan && !map) return "";
  return '<section class="cs-loc' + (plan && map ? " cs-loc2" : "") + '" aria-label="Floorplan and location">' + plan + map + "</section>";
}
function rsSoldPage(h) {
  const facts = [["Sold for", "&pound;" + h.price.toLocaleString("en-GB")]].concat(h.facts);
  const gal = h.alt.map((a, i) => (h.skip || []).includes(i + 1) ? "" : '<figure' + (i === h.alt.length - 1 && h.wideLast ? ' class="cs-wide"' : "") + '><a href="' + rsImg(h.slug, i + 1) + '"><img src="' + rsImg(h.slug, i + 1, true) + '" alt="' + rsEsc(a) + '" loading="lazy"></a></figure>').join("");
  const others = RS_SOLD.filter((x) => x.slug !== h.slug).slice(0, 3);
  return '<main class="hx-home hx-pg cs">' +
    '<nav class="cs-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/sold">Sold</a><span>/</span>' + h.street + "</nav>" +
    '<section class="cs-top"><div class="cs-top-tx"><p class="hx-eyebrow">' + (h.ours ? "Sold by Assured Estates" : "Sold &middot; " + h.note) + "</p><h1>" + h.street + ", " + h.town + '</h1><p class="cs-lede">' + h.lede + '</p><dl class="cs-facts">' + facts.map((f) => "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "</dd></div>").join("") + "</dl></div>" +
    '<figure class="cs-hero"><img src="' + rsImg(h.slug, 1) + '" alt="' + rsEsc(h.alt[0]) + '" width="1600" height="1200"><span class="hx-ours-tag">Sold</span></figure></section>' +
    '<section class="cs-cols"><div><h2>About this ' + h.noun + "</h2>" + h.about.map((p) => "<p>" + p + "</p>").join("") + "</div>" +
    '<aside class="cs-cta"><h2>Thinking of selling nearby?</h2><p>We will tell you what your property is worth, in writing, within one working day. It is free and there is no obligation.</p><a class="hx-btn cs-btn" href="/sell#form"><span>Book a free valuation</span>' + RS_ARROW + '</a><a class="hx-btn hx-btn-wa" href="https://wa.me/441218150208"><span>WhatsApp us</span></a></aside></section>' +
    '<section class="cs-galwrap"><h2>Photos</h2><div class="cs-gal">' + gal + "</div></section>" +
    rsLoc(h) +
    '<section class="hx-ours cs-more"><div class="hx-sold-head"><h2>More sold property</h2></div>' + rsSoldGrid(others) + "</section></main>";
}
function rsSoldIndex() {
  return '<main class="hx-home hx-pg cs"><nav class="cs-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span>Sold</nav><section class="cs-index"><p class="hx-eyebrow">Sold</p><h1>Recently sold</h1><p class="cs-lede">Homes and commercial property we have sold, and projects our founders have delivered.</p></section>' +
    '<section class="hx-ours cs-list">' + rsSoldGrid(RS_SOLD) + '</section><section class="hx-statement hx-fees"><h2>Want yours on this page?</h2><p>A written valuation within one working day, with the reasons behind it. No sale, no fee.</p><a class="hx-btn" href="/sell#form"><span>Book a free valuation</span>' + RS_ARROW + "</a></section></main>";
}
// A sold page borrows the frame (header, footer, styles) of an ordinary page of the site.
async function rsFrame(request, inner, env, ctx) {
  const url = new URL(request.url), src = new Request(url.origin + "/glossary", { headers: request.headers });
  const res = await inner.fetch(src, env, ctx);
  if (!res || res.status !== 200) return null;
  return res;
}
function rsMeta(html, title, desc, path) {
  const canon = "https://assuredestates.co.uk" + path;
  let h = html.replace(/<title>[^<]*<\/title>/, "<title>" + rsEsc(title) + "</title>");
  h = h.replace(/(<meta name="description" content=")[^"]*"/, "$1" + rsEsc(desc) + '"');
  h = h.replace(/(<link rel="canonical" href=")[^"]*"/, "$1" + canon + '"');
  h = h.replace(/(<meta property="og:title" content=")[^"]*"/, "$1" + rsEsc(title) + '"').replace(/(<meta property="og:description" content=")[^"]*"/, "$1" + rsEsc(desc) + '"').replace(/(<meta property="og:url" content=")[^"]*"/, "$1" + canon + '"');
  h = h.replace(/(<meta name="twitter:title" content=")[^"]*"/, "$1" + rsEsc(title) + '"').replace(/(<meta name="twitter:description" content=")[^"]*"/, "$1" + rsEsc(desc) + '"');
  h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
  return h;
}
async function rsSoldRoute(request, p, inner, env, ctx) {
  let m, main, title, desc;
  if (p === "/sold") { main = rsSoldIndex(); title = "Recently sold homes and commercial property | Assured Estates"; desc = "Homes sold by Assured Estates and projects delivered by our founders across Staffordshire and the Midlands, with photos and sold prices."; }
  else if ((m = /^\/sold\/([a-z0-9-]+)$/.exec(p))) {
    const h = RS_SOLD.find((x) => x.slug === m[1]);
    if (!h) return null;
    main = rsSoldPage(h); title = h.street + ", " + h.town + ": sold for £" + h.price.toLocaleString("en-GB") + " | Assured Estates"; desc = h.lede.replace(/&pound;/g, "£").replace(/&rsquo;/g, "’");
  } else return null;
  const frame = await rsFrame(request, inner, env, ctx);
  if (!frame) return null;
  let html = await frame.text();
  const a = html.indexOf("<main"), b = html.indexOf("</main>");
  if (a < 0 || b < 0) return null;
  // everything the frame page carried between its header and footer goes; the sold page takes its place
  html = html.slice(0, a) + main + html.slice(b + 7);
  html = rsMeta(html, title, desc, p);
  html = rsIco(rsAuc(await rsHtml(html, p, true)));
  const hd = new Headers(frame.headers); hd.delete("content-length"); hd.delete("etag"); hd.delete("content-encoding");
  hd.set("content-type", "text/html; charset=utf-8"); hd.set("cache-control", "public, max-age=300");
  return new Response(html, { status: 200, headers: hd });
}
async function rsMedia(request, p, ctx) {
  const m = /^\/sold-media\/([a-z0-9-]+)\/([a-z0-9-]+\.(jpg|png))$/.exec(p);
  if (!m || (m[1] !== "auction-examples" && m[1] !== "site" && !RS_SOLD.some((x) => x.slug === m[1]))) return new Response("Not found", { status: 404 });
  const key = new Request(new URL(request.url).origin + p + "?v=__MEDIA_SHA__");
  let cache = null;
  try { cache = caches.default; const hit = await cache.match(key); if (hit) return hit; } catch (e) {}
  const r = await fetch(RS_MEDIA + m[1] + "/" + m[2], { cf: { cacheTtl: 86400 * 30, cacheEverything: true } });
  if (!r.ok) return new Response("Not found", { status: 404 });
  const out = new Response(r.body, { status: 200, headers: { "content-type": m[3] === "png" ? "image/png" : "image/jpeg", "cache-control": "public, max-age=2592000, immutable", "x-content-type-options": "nosniff" } });
  try { if (cache) { const put = cache.put(key, out.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(put); } } catch (e) {}
  return out;
}

// ---- homepage hero video (Pexels, free licence; files in site-media/video) ----
async function rsVideo(request, p, ctx) {
  const m = /^\/site-video\/(hero-b|hero-b-phone)\.(mp4|webm|jpg)$/.exec(p);
  if (!m || (m[1] === "hero-b-phone" && m[2] !== "mp4")) return new Response("Not found", { status: 404 });
  const key = new Request(new URL(request.url).origin + p + "?v=__MEDIA_SHA__");
  let cache = null, full = null;
  try { cache = caches.default; full = await cache.match(key); } catch (e) {}
  if (!full) {
    const r = await fetch(RS_MEDIA.replace("/sold/", "/video/") + m[1] + "." + m[2], { cf: { cacheTtl: 86400 * 30, cacheEverything: true } });
    if (!r.ok) return new Response("Not found", { status: 404 });
    full = new Response(await r.arrayBuffer(), { status: 200, headers: { "content-type": m[2] === "jpg" ? "image/jpeg" : "video/" + m[2], "cache-control": "public, max-age=2592000, immutable", "accept-ranges": "bytes", "x-content-type-options": "nosniff" } });
    try { if (cache) { const put = cache.put(key, full.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(put); } } catch (e) {}
  }
  const rg = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (!rg) return full;
  const buf = await full.arrayBuffer(), n = buf.byteLength;
  let a = rg[1] === "" ? Math.max(0, n - Number(rg[2] || 0)) : Number(rg[1]), b = rg[1] !== "" && rg[2] !== "" ? Math.min(Number(rg[2]), n - 1) : n - 1;
  if (a >= n || a > b) return new Response(null, { status: 416, headers: { "content-range": "bytes */" + n } });
  return new Response(buf.slice(a, b + 1), { status: 206, headers: { "content-type": "video/" + m[2], "content-range": "bytes " + a + "-" + b + "/" + n, "content-length": String(b - a + 1), "accept-ranges": "bytes", "cache-control": "public, max-age=2592000, immutable" } });
}

// ---- maps on town and contact pages (only when the Google Maps key is set on the Worker) ----
const RS_TOWN_MAP = /^\/(?:estate-agents|property-auction)-([a-z-]+)$/;
function rsPlaceMap(html, p) {
  if (!RS_ENV || !RS_ENV.GOOGLE_MAPS_KEY || html.indexOf("rs-map") >= 0) return html;
  let q = "", head = "", zoom = 12;
  const m = RS_TOWN_MAP.exec(p);
  if (m) { const name = rsTitle(m[1].replace(/-/g, " ")).replace(/ Upon /g, " upon ").replace(/ Under /g, "-under-").replace(/ On /g, "-on-"); q = name + ", UK"; head = "Map of " + name; if (/shire$/.test(m[1])) zoom = 9; }
  else if (p === "/contact" || p === "/areas") { q = "Staffordshire and West Midlands, UK"; head = "The area we cover"; zoom = 8; }
  if (!q) return html;
  const src = "https://www.google.com/maps/embed/v1/place?key=" + encodeURIComponent(RS_ENV.GOOGLE_MAPS_KEY) + "&q=" + encodeURIComponent(q) + "&zoom=" + zoom;
  const box = '<section class="rs-mapband" aria-label="Map"><div class="rs-mapband-in"><h2>' + head + '</h2><div class="rs-map" data-map="' + rsEsc(src) + '"><div class="rs-map-btns"><button type="button" class="hx-btn" data-rs-map="map"><span>Show map</span>' + RS_ARROW + '</button></div><p class="rs-map-small">The map comes from Google and loads only when you ask for it.</p></div></div></section>';
  const i = html.indexOf("</main>");
  return i < 0 ? html : html.slice(0, i) + box + html.slice(i);
}

// ---- the page ----
// Homepage calculator: the Growth block's "what could you walk away with" calculator, in the new look.
// Fee box keeps the Growth default of 1% (thanby 20 Dec 2026: keep 1% + VAT on the site for now).
function rsCalc() {
  try {
    if (typeof gcHtml !== "function" || typeof gcJs !== "function" || typeof GC_CSS !== "string" || typeof grHead !== "function" || typeof grBody !== "function") return "";
    let c = gcHtml("sell", { h: "What could you walk away with?", p: "Put in the price you hope for and the costs of selling. Every figure can be changed.", more: [["/calculators/stamp-duty-calculator", "Stamp duty calculator"], ["/calculators", "All calculators"]] });
    return '<section class="hx-calc"><div class="hx-calc-in">' + c + "</div></section>";
  } catch (e) { return ""; }
}
// ---- auction date wording ----
// Swaps "launching soon" for the first auction date on every page. OFF until the auction pages are released: set RS_AUC to true.
const RS_AUC = true;
const RS_AUC_WHEN = "late June 2027";
function rsAuc(h) {
  if (!RS_AUC || !/launching soon|>Soon</i.test(h)) return h;
  const W = RS_AUC_WHEN;
  return h
    .replace(/Warwickshire\. Launching soon\./g, "Warwickshire. First auction: " + W + ".")
    .replace(/>Soon</g, ">June 2027<")
    .replace(/Property Auctions in the West Midlands: Launching Soon/g, RS_AUC_TITLE).split("Property Auctions in the West Midlands: First Auction June 2027").join(RS_AUC_TITLE)
    .replace(/, and no dates are fixed yet\. Book a free valuation now and we will tell you as soon as the first date is set\./g, ". Book a free valuation now to enter your property.")
    .replace(/(Auction house &middot; |Auction house · )launching soon/g, "$1first sale June 2027")
    .replace(/(At auction|Auction) \(launching soon\)/g, "$1 (first sale June 2027)")
    .replace(/(Property auctions|Auctions): launching soon/g, "$1: first sale " + W)
    .replace(/\b(is|are) launching soon/g, (m, v) => (v === "is" ? "starts in " : "start in ") + W)
    .replace(/(\. |, |>|")((?:Online |online |Property |property )*)auctions launching soon/g, (m, pre, adj) => pre + (pre === ", " ? "first auction " : "First auction ") + W)
    .replace(/Launching soon\. A binding/g, "First auction " + W + ". A binding")
    .replace(/>\s*Launching soon\s*</g, ">Now taking entries<")
    .replace(/Launching soon/g, "First auction " + W)
    .replace(/launching soon/g, "starting " + W);
}
// ---- end auction date wording ----
// ---- /auctions overview page (approved mock-up, 20 December 2026) ----
const RS_AUP = true;
const RS_AUP_CSS = `figure.ae-hero-img{display:none!important}
.aup-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;border:1px solid #D8DDE2;padding:8px;margin:10px 0 18px;background:#fff}
.aup-bar b{background:#1E2328;color:#fff;font:600 12px/1 DM Sans,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:11px 12px;margin-right:8px}
html.rs body .aup-bar a:not(#x){font:600 14.5px/1 DM Sans,sans-serif;color:#1E2328;text-decoration:none;padding:10px 12px}
html.rs body .aup-bar a.on:not(#x){background:#1E2328;color:#fff}
.aup-bar .sp{flex:1}
.aup-hero{position:relative;color:#fff;padding:56px 48px 0;background-color:#14181C;background-repeat:no-repeat;background-size:100% 100%,auto 100%;background-position:0 0,right top;margin:0 0 22px;background-image:linear-gradient(90deg,rgba(20,24,28,1) 0%,rgba(20,24,28,1) 34%,rgba(20,24,28,.55) 52%,rgba(20,24,28,0) 68%),url(/sold-media/pitcairn-road-smethwick/01.jpg)}
.aup-hero .aup-pill{display:inline-block;background:#fff;color:#1E2328;font:600 11.5px/1 DM Sans,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:8px 10px}
html.rs body .aup-hero h1:not(#x):not(#y){color:#fff;font-size:54px;line-height:1.05;margin:18px 0 14px;max-width:520px}
html.rs body .aup-hero p.aup-lede:not(#x){color:#E6EAEE;font-size:18px;line-height:1.5;max-width:480px;margin:0 0 26px}
.aup-btns{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:44px;max-width:520px}
html.rs body .aup-btns a:not(#x){display:inline-flex;align-items:center;justify-content:center;font:600 16px/1 DM Sans,sans-serif;padding:17px 24px;text-decoration:none;border:1px solid #fff}
html.rs body .aup-btns a.p:not(#x){background:#fff;color:#1E2328}
html.rs body .aup-btns a.s:not(#x){background:#2F4558;border-color:#2F4558;color:#fff}
html.rs body .aup-btns a.g:not(#x){background:transparent;color:#fff}
.aup-dates{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:#14181C;margin:0 -48px;border-top:1px solid rgba(255,255,255,.18)}
.aup-dates div{padding:18px 24px 20px 48px;border-right:1px solid rgba(255,255,255,.14)}
.aup-dates div:last-child{border-right:0}
.aup-dates small{display:block;font:600 11.5px/1 DM Sans,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#C9D3DC;margin-bottom:8px}
.aup-dates b{display:block;font-family:Fraunces,Georgia,serif!important;font-weight:400!important;font-size:22px;line-height:1.2;color:#fff}
.aup-dates span{display:block;font-size:14px;color:#C9D3DC;margin-top:4px}
.aup-how{margin:34px 0 10px}
html.rs body .aup-how h2:not(#x):not(#y){font-size:34px;margin:0 0 6px}
.aup-how>p{color:#56606A;font-size:17px;margin:0 0 20px;max-width:720px}
.aup-ex{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.aup-ex figure{margin:0;border:1px solid #D8DDE2;background:#fff;display:flex;flex-direction:column}
.aup-ex .im{position:relative;height:300px;overflow:hidden;background:#F1F3F5;border-bottom:1px solid #D8DDE2}
.aup-ex .im img{width:100%;display:block}
.aup-ex figure>i{display:block;background:#1E2328;color:#fff;font:600 10.5px/1 DM Sans,sans-serif;font-style:normal;letter-spacing:.1em;text-transform:uppercase;padding:8px 12px}
.aup-rel{border:1px solid #D8DDE2;margin:18px 0}
.aup-rel>summary{cursor:pointer;font:600 17px/1 DM Sans,sans-serif;color:#1E2328;padding:18px 16px}
.aup-rel>section{padding:0 16px 8px}
.aup-ex figcaption{padding:14px 16px 18px}
.aup-ex figcaption small{font:600 11.5px/1 DM Sans,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#2F4558}
.aup-ex figcaption b{display:block;font:600 17px/1.25 DM Sans,sans-serif;color:#1E2328;margin:8px 0 6px}
.aup-ex figcaption span{font-size:14.5px;line-height:1.45;color:#56606A}
.aup-how .aup-foot{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:18px;font-size:14px;color:#56606A}
html.rs body .aup-how .aup-foot a:not(#x){font:600 15px/1 DM Sans,sans-serif;color:#1E2328;border:1px solid #1E2328;padding:13px 18px;text-decoration:none}
@media (max-width:900px){
.aup-hero{padding:190px 20px 0;margin-left:-4px;margin-right:-4px;background-size:100% 100%,100% auto;background-position:0 0,top center;background-image:linear-gradient(180deg,rgba(20,24,28,.05) 0,rgba(20,24,28,.2) 110px,rgba(20,24,28,1) 215px,rgba(20,24,28,1) 100%),url(/sold-media/pitcairn-road-smethwick/01-s.jpg)}
html.rs body .aup-hero h1:not(#x):not(#y){font-size:38px}
html.rs body .aup-hero p.aup-lede:not(#x){font-size:17px}
html.rs body .aup-btns a:not(#x){flex:1 1 100%}
.aup-btns{margin-bottom:28px}
.aup-dates{grid-template-columns:minmax(0,1fr);margin:0 -20px}
.aup-dates div{padding:14px 20px;border-right:0;border-bottom:1px solid rgba(255,255,255,.14)}
.aup-ex{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;padding-bottom:8px;-webkit-overflow-scrolling:touch}
.aup-ex figure{flex:0 0 74%;scroll-snap-align:start}
.aup-ex .im{height:250px}
.aup-ex figcaption{padding:12px}
.aup-ex figcaption b{font-size:15.5px}
.aup-ex figcaption span{font-size:13.5px}
html.rs body .aup-how h2:not(#x):not(#y){font-size:28px}
html.rs body .aup-bar a:not(#x){padding:10px 9px;font-size:14px}
.aup-bar .sp{display:none}
.ae-hero>.ae-acts{display:none!important}
}`;
// On a phone the sign-up form moves up to sit straight after the example screens, and the related pages fold away.
const RS_AUP_JS = `(function(){function go(){try{if(!window.matchMedia("(max-width:900px)").matches||document.querySelector(".aup-rel"))return;var how=document.getElementById("see-how"),f=document.getElementById("gf");if(how&&f){f.style.margin="18px 0 26px";how.parentNode.insertBefore(f,how.nextSibling)}var rel=document.querySelector("section.gl");if(rel){var d=document.createElement("details");d.className="aup-rel";var s=document.createElement("summary");s.textContent="Related pages and guides";d.appendChild(s);rel.parentNode.insertBefore(d,rel);d.appendChild(rel);var h=rel.querySelector("h2");if(h)h.parentNode.removeChild(h)}}catch(e){}}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})();`;
function rsAucPage(h) {
  if (!RS_AUP || h.indexOf('<div class="ae-hero">') < 0 || h.indexOf("aup-hero") >= 0) return h;
  const a = h.indexOf('<div class="ae-hero">'), b = h.indexOf('<div class="grid ae-acts">', a);
  if (b < 0 || b - a > 3000) return h;
  const bar = '<div class="aup-bar"><b>Auctions</b><a class="on" href="/auctions">Overview</a><a href="/auctions/lots">All lots</a><a href="/auctions/residential">Residential</a><a href="/auctions/commercial">Commercial</a><a href="/auctions/buying-guide">Buying guide</a><a href="/auctions/results">Results</a><span class="sp"></span><a href="/account/login">Log in</a></div>';
  const top = '<div class="aup-hero"><span class="aup-pill">Entries now open</span><h1>First auction: ' + RS_AUC_WHEN + '</h1>' +
    '<p class="aup-lede">Online property auctions for Staffordshire and the Midlands. Enter a property now, or register to bid and be first to see the catalogue.</p>' +
    '<div class="aup-btns"><a class="p" href="/auctions/appraisal">Enter a property</a><a class="s" href="/account/create?for=auctions">Register to bid</a><a class="g" href="/auctions/lots">View the catalogue</a></div>' +
    '<div class="aup-dates"><div><small>Now</small><b>Entries open</b><span>Free appraisal within one working day</span></div>' +
    '<div><small>4 to 6 weeks before</small><b>Catalogue published</b><span>Viewings and legal packs for every lot</span></div>' +
    '<div><small>Late June 2027</small><b>Auction day</b><span>Online bidding. Exact date to be announced</span></div></div></div>';
  h = h.slice(0, a) + bar + '<div class="ae-hero">\n' + top + "\n" + h.slice(b);
  h = h.replace('<p class="aua-now">Now is the time to act.</p>', "");
  // auction buying guide (21 Dec 2026): lead the "Get ready" list with it
  h = h.replace('<h2 id="a3">Get ready before the first auction</h2>', (m) => m + '<p>Start with <a href="/auctions/buying-guide">our auction buying guide</a>, or <a href="/auctions/buying-guide.pdf">download it as a PDF</a>.</p>');
  // "We offer": five points
  h = h.replace(/(<ul class="aua-list">)([\s\S]*?)(<\/ul>)/, (m, o, body, c) => {
    const li = body.match(/<li>[\s\S]*?<\/li>/g) || [];
    return li.length === 10 ? o + [0, 1, 4, 6, 7].map((k) => li[k]).join("") + c : m;
  });
  const items = [
    ["Step 1", "Every lot has its own page", "Photos, guide price, legal pack and every cost, before you bid."],
    ["Step 2", "Set your highest bid", "We bid for you only as far as needed. You see what is due before you confirm."],
    ["Step 3", "Follow the bidding live", "Every bid appears as it happens, with a clear message when the bid is with you."],
    ["Step 4", "Sold, and the result is published", "Contracts are exchanged when the lot sells. We publish every result."]];
  const how = '<section class="aup-how" id="see-how"><h2>See how an auction works</h2><p>Four screens from our online auction room, shown with example lots so you know what to expect before the first sale.</p><div class="aup-ex">' +
    items.map((t, k) => '<figure><i>Example screen</i><div class="im"><img src="/sold-media/auction-examples/ex' + (k + 1) + '.jpg" alt="Example screen: ' + t[1].toLowerCase() + '" loading="lazy"></div><figcaption><small>' + t[0] + "</small><b>" + t[1] + "</b><span>" + t[2] + "</span></figcaption></figure>").join("") +
    '</div><div class="aup-foot"><a href="/lot-14-32-lode-lane-solihull">See a full example lot</a><span>The lots and figures shown are examples, not real sales.</span></div></section>';
  const w = h.indexOf('id="why-auction"'), we = w < 0 ? -1 : h.indexOf("</section>", w);
  if (we >= 0) h = h.slice(0, we + 10) + how + h.slice(we + 10);
  h = h.replace("</head>", '<style id="aup-css">' + RS_AUP_CSS + "</style></head>");
  h = h.replace("</body>", "<script>" + RS_AUP_JS + "</script></body>");
  return h;
}
// ---- end /auctions overview page ----

//__PAGES__

async function rsHtml(html, path, mapped) {
  if (typeof html !== "string" || html.indexOf("</head>") < 0 || html.indexOf("<body") < 0) return html;
  if (html.indexOf('id="rs-css"') >= 0) {
    // pages that carry an older copy of these styles (report pages keep a cached frame): swap in the current styles
    const a = html.indexOf('<style id="rs-css">'), b = a >= 0 ? html.indexOf("</style>", a) : -1;
    if (a < 0 || b < 0) return html;
    return html.slice(0, a) + '<style id="rs-css">' + RS_CSS + html.slice(b);
  }
  const p = rsPath(path);
  let h = html, home = false;
  if (p === "/") {
    const a = h.indexOf("<main"), b = h.indexOf("</main>");
    if (a >= 0 && b > a) {
      const old = h.slice(a, b);
      const news = /<section class="egh egh-news" id="latest">[\s\S]*?<\/section>\s*<script>[\s\S]*?<\/script>/.exec(old);
      const calc = rsCalc();
      let main = RS_HOME.replace("<!--RS_CALC-->", calc).replace("<!--RS_OURS-->", rsOurs()).replace("<!--RS_NEARBY-->", await rsNearby()).replace("<!--RS_NEWS-->", news ? news[0] : "");
      h = h.slice(0, a) + '<main class="hx-home">' + main + h.slice(b);
      home = true;
      if (calc) h = grBody(grHead(h, GC_CSS, "gc-css"), gcJs());
    }
  }
  h = rsFees(h, p);
  h = rsPortals(rsWords(rsTop(rsNews(rsHub(h, p), p), p)));
  if (home) {
    h = h.replace(/<title>[^<]*<\/title>/, "<title>Estate Agents and Property Auctions | Assured Estates</title>");
    h = h.replace(/(<meta name="description" content=")[^"]*"/, '$1Estate agents for homes and commercial property, and a property auction house, across Staffordshire and the Midlands. Every fee published, no sale no fee."');
  }
  h = rsLd(h, p, home);
  h = rsPlaceMap(h, p);
  // footer: the name without the icon
  if (RS_WM) h = h.replace(/<svg class="aef-mark"[\s\S]*?<\/svg>/, RS_WM).replace(/<svg class=\\"aef-mark\\"[\s\S]*?<\\u002Fsvg>/, () => rsJson(RS_WM));
  h = rsColours(h);
  const cls = "rs" + (home ? " rs-home" : " rs-in");
  h = h.replace(/<html\b([^>]*)>/, (m, a) => (/class="/.test(a) ? "<html" + a.replace(/class="/, 'class="' + cls + " ") + ">" : "<html" + a + ' class="' + cls + '">'));
  // the page's own Google font links go: ours (below) carries every font the new look uses
  if (RS_FAST) h = h.replace(/<link\b[^>]*fonts\.googleapis\.com\/css2[^>]*rel="stylesheet"[^>]*>/g, "").replace(/<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/g, "");
  // town pages outside Stoke-on-Trent: no "Recently sold in Stoke-on-Trent" strip (thanby 21 Dec, "get rid")
  const noStokeSold = /^\/estate-agents-(lichfield|stafford|cannock|burton-upon-trent|tamworth|staffordshire)$/.test(p);
  if (noStokeSold) h = h.replace(/<section class="px-sold[^"]*">[\s\S]*?<\/ul><\/div><\/section>/, "");
  const head = RS_FONTS + '<style id="rs-css">' + RS_CSS + "</style>" + (noStokeSold ? "<style>.px-sold{display:none!important}</style>" : "");
  const hdr = RS_HDR.replace('class="hx-hdr"', 'class="hx-hdr' + (home ? "" : " hx-solid hx-inner") + '"');
  const js = "<script>" + RS_JS + "</script>";
  const i = h.indexOf("</head>");
  h = h.slice(0, i) + head + h.slice(i);
  h = h.replace(/<body\b[^>]*>/, (m) => m + hdr);
  const j = h.lastIndexOf("</body>");
  h = j < 0 ? h + js : h.slice(0, j) + js + h.slice(j);
  // bundled pages rebuild themselves from a template kept in a script: the same goes into the template
  const t = h.indexOf('<script type="__bundler/template">');
  if (t >= 0) {
    const th = h.indexOf("<\\u002Fhead>", t);
    if (th >= 0) {
      h = h.slice(0, th) + rsJson(head) + h.slice(th);
      const tb = h.indexOf("<body", th);
      if (tb >= 0) { const te = h.indexOf(">", tb) + 1; h = h.slice(0, te) + rsJson(hdr + js) + h.slice(te); }
      h = h.replace(/(<script type="__bundler\/template">"<!DOCTYPE html>\\n<html\b)/, '$1 class=\\"' + cls + '\\"');
    }
  }
  return h;
}
async function rsFetch(request, env, ctx, inner) {
  if (!RS_ON) return inner.fetch(request, env, ctx);
  RS_ENV = env || {};
  const url = new URL(request.url), p = rsPath(url.pathname);
  if (request.method === "GET" || request.method === "HEAD") {
    try {
      if (RS_ICON_ON && RS_ICONS[url.pathname]) return rsIcon(url.pathname);
      if (url.pathname === "/careers" || url.pathname === "/careers/") return Response.redirect(url.origin + "/about", 301);
      if (url.pathname === "/rs-near.json") return new Response(JSON.stringify({ town: rsNearest(request.cf) }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store", "x-robots-tag": "noindex" } });
      if (url.pathname === "/search-index.json") return new Response(JSON.stringify(RS_SEARCH), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600", "x-robots-tag": "noindex" } });
      if (RS_ICON_ON && url.pathname === "/og-share.jpg") { const og = await rsMedia(request, "/sold-media/site/og-share.jpg", ctx); if (og && og.status === 200) return og; }
      if (p.indexOf("/sold-media/") === 0) return await rsMedia(request, p, ctx);
      if (p.indexOf("/site-video/") === 0) return await rsVideo(request, p, ctx);
      if (p === "/sold" || p.indexOf("/sold/") === 0) {
        if (url.pathname !== p) return Response.redirect(url.origin + p, 301);
        const r = await rsSoldRoute(request, p, inner, env, ctx);
        if (r) return r;
      }
    } catch (e) {}
  }
  const res = await inner.fetch(request, env, ctx);
  if (request.method !== "GET" || !res) return res;
  if (url.pathname === "/robots.txt" && res.status === 200) { try { const t = await res.text(); const hd = new Headers(res.headers); hd.delete("content-length"); return new Response(rsRobots(t), { status: 200, headers: hd }); } catch (e) { return inner.fetch(request, env, ctx); } }
  const type = res.headers.get("content-type") || "";
  const isHtml = type.includes("text/html"), isCss = type.includes("text/css"), isMap = p === "/sitemap.xml" && res.status === 200;
  if (!(isHtml && (res.status === 200 || res.status === 404)) && !(isCss && res.status === 200) && !isMap) return res;
  const spare = res.clone();
  try {
    const text = await res.text();
    let out;
    if (isMap) {
      const add = ["/sold", "/book-a-valuation", "/local-data", "/auctions/buying-guide", "/properties", "/properties/commercial", "/auctions/lots", "/auctions/residential", "/auctions/commercial", "/auctions/results", "/auctions/appraisal"].concat(RS_SOLD.map((h) => "/sold/" + h.slug)).filter((u) => !text.includes(u + "</loc>")).map((u) => "<url><loc>https://assuredestates.co.uk" + u + "</loc><lastmod>2026-12-20</lastmod></url>").join("");
      out = add && text.includes("</urlset>") ? text.replace("</urlset>", add + "</urlset>") : text;
    } else { out = isCss ? rsColours(text) : rsIco(rsAuc(await rsHtml(text, url.pathname))); if (isHtml && p === "/auctions" && res.status === 200) out = rsAucPage(out); }
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); hd.delete("content-encoding");
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return spare; }
}
// ---------- end of Restyle v1 ----------
