// ---- Header menus: order and subheadings (24 Dec 2026) ----
// Rearranges the shared header on every HTML page: same links, icons and photos, in the order of RBM_DESK and RBM_PHONE.
// Lettings is written here too, because the Colours 12 block (which runs later) leaves its own version out when it finds
// class c12-let on the computer menu, and when "03 Auctions" is missing from the phone menu.
// Anything unexpected in the header: the page keeps the menu it came with. OFF SWITCH: RBM_ON = false.
const RBM_ON = true;
const RBM_IC = {
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>', pound: '<path d="M17 20H7c2-1.5 3-4 2-8-.8-3.4.6-7 4-7 2 0 3.3 1 3.8 2.6M6 12.5h8"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h8M8 11h6"/>', calc: '<rect x="5" y="3" width="14" height="18"/><path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15v2.5"/>', pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  steps: '<path d="M4 6h3M4 12h3M4 18h3M11 6h9M11 12h9M11 18h9"/>' };
// address, small title on the photo, line on the photo, button, photo, icon, heading, line under it
const RBM_LET = [
  ["/lettings", "Lettings", "Our lettings service is launching soon", "Register your interest", "1744782351841-9cc6b86a5add", "key", "Our lettings service", "Launching soon. Register your interest"],
  ["/lettings/rental-valuation", "Rental valuation", "What rent could your property get?", "Find out", "1633505899118-4ca6bd143043", "pound", "What rent could I get?", "Local rents and a free rental valuation"],
  ["/lettings#calculators", "Landlord calculators", "Yield, tenant income and tax", "Open the calculators", "1668930185267-1f3c19851b5b", "calc", "Landlord calculators", "Yield, tenant income and tax"],
  ["/lettings/guides", "Landlord guides", "Rules, licences and tax, explained", "Read the guides", "1642522029691-029b5a432954", "book", "Landlord guides", "Rules, licences and tax, explained"],
  ["/lettings#areas", "Areas", "The towns our lettings service will cover", "See the areas", "1774156720905-11b4f15b284d", "pin", "Areas we'll cover", "Local rents and rules, town by town"],
];
// New links borrow the photo of a link the menu already has: address, photo from, small title, line on the photo, button, icon, heading, line under it
const RBM_NEW = [
  ["/estate-agency", "/fees", "How it works", "Step by step, from valuation to keys", "See the steps", "steps", "How it works", "Step by step, from valuation to keys"],
  ["/auctions/buying-guide", "/auctions", "Buying guide", "From finding a lot to the keys", "Read the guide", "book", "How to buy at auction", "From finding a lot to the keys"],
  ["/glossary", "/guides/", "Glossary", "Property words in plain English", "Open the glossary", "book", "Glossary", "Property words in plain English"],
];
// menu word, two columns or not, [subheading, links]; a link is its address, or [address, new heading or "", new line]
const RBM_DESK = [
  ["Residential", 1, [["Selling", [["/sell", "", "Start with what it\u2019s worth"], "/instant-valuation", "/estate-agency", "/how-we-market", "/fees", ["/landlords-and-investors", "", "Sell a rental, let or empty"]]], ["Buying", ["/buy", "/sold", "/areas"]]]],
  ["Commercial", 0, [["Shops, offices and industrial", ["/commercial", "/how-we-market-commercial"]], ["Land and new homes", [["/developers-and-land", "Land and development sites", "Sites, plots and development deals"], ["/developers", "Developers", "Sell your new homes off-plan, with a free price for each"]]]]],
  ["Auctions", 0, [["Sell at auction", ["/auctions", "/auctions/appraisal", "/how-we-market-auction", "/calculators/auction-or-estate-agent"]], ["Buy at auction", ["/auctions/buying-guide", "/account/create?for=auctions"]]]],
  ["Resources", 1, [["Tools", ["/calculators", "/price-guide", "/local-data"]], ["Advice", ["/guides/", "/faq", "/glossary"]]]],
  ["Contact", 0, [["Get in touch", ["/book-a-valuation", "/contact", "tel:+441218150208", "https://wa.me/441218150208"]], ["About us", ["/about", ["/our-promise", "Our 12 promises", ""]]]]],
];
const RBM_PHONE = [
  ["Residential", [["/sell", "Sell your home"], ["/book-a-valuation", "Book a valuation"], ["/instant-valuation", "Instant online valuation"], ["/estate-agency", "How it works"], ["/how-we-market", "How we market your home"], ["/fees", "Our fees"], ["/landlords-and-investors", "Landlords and investors"], ["/which-route", "Estate agency or auction?"], ["/buy", "Buy a property"], ["/sold", "Homes that have sold"], ["/areas", "Areas we cover"]]],
  ["Commercial", [["/commercial", "Commercial property"], ["/how-we-market-commercial", "How we market your commercial property"], ["/developers-and-land", "Land and development sites"], ["/developers", "Developers"]]],
  ["Lettings", [["/lettings", "Our lettings service, launching soon"], ["/lettings/rental-valuation", "What rent could I get?"], ["/lettings#calculators", "Landlord calculators"], ["/lettings/guides", "Landlord guides"], ["/lettings#areas", "Areas we'll cover"]]],
  ["Auctions", [["/auctions", "Our auction house"], ["/auctions/appraisal", "Free auction valuation"], ["/how-we-market-auction", "How we market your property at auction"], ["/calculators/auction-or-estate-agent", "Auction or estate agent?"], ["/probate-property-auction", "Probate and inherited property"], ["/auctions/buying-guide", "How to buy at auction"], ["/calculators/auction-buying-costs", "Auction buying costs"], ["/account/create?for=auctions", "Register for auctions"]]],
  ["Resources", [["/calculators", "Calculators"], ["/calculators/cost-of-selling-a-house", "Cost of selling a house"], ["/calculators/stamp-duty-calculator", "Stamp duty"], ["/calculators/rental-yield-calculator", "Rental yield"], ["/price-guide", "Price guide"], ["/local-data", "Local area facts"], ["/guides/", "Guides"], ["/faq", "FAQs"], ["/glossary", "Glossary"]]],
  ["News", [["/news", "Property news"], ["/news/guides", "Local property guides"], ["/news#email", "News by email"]]],
  ["Contact", [["/contact", "Send us a message"], ["/about", "Who we are"], ["/our-promise", "Our 12 promises"]]],
];
// The last rule centres the footer's social icons on phones, under the full-width buttons (the owner's request, 24 December 2026)
const RBM_CSS = '<style id="rbm-css">header .nv-ls:has(.rbm-h){align-content:start}header .nv-sh.rbm-h{grid-column:1/-1;margin:0 10px 4px!important;font-size:11px!important;line-height:1.4!important;letter-spacing:.14em!important;text-transform:uppercase!important;color:#5F646B!important;font-weight:500!important}header .nv-sh.rbm-2{margin-top:8px!important;padding-top:16px;border-top:1px solid #E4DED6}@media(max-width:767px){html:not(#c1):not(#c2):not(#c3):not(#c4):not(#c5):not(#c6) footer .aef-brand .po2-so{justify-content:center!important;margin-left:0!important;margin-right:0!important}}</style>';
const rbmLink = (x) => '<a class="nv-l" href="' + x[0] + '" data-b="' + x[3] + '" data-img="' + x[4] + '" data-k="' + x[1] + '" data-t="' + x[2] + '"><span class="nv-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + RBM_IC[x[5]] + "</svg></span><span><strong>" + x[6] + "</strong><em>" + x[7] + "</em></span></a>";
// Our own pictures for these menu links (the owner's requests, 24 December 2026): drawings, never photos of a sale. link: [address, file].
// The files are src/menu-*.jpg, kept inside the block; build.mjs (MENU_PICTURES) says which file goes with which link. The price chart shows
// HM Land Registry's UK House Price Index for Staffordshire, December of 2015 (160,312) to 2025 (246,089): whole years, so it does not go out of date.
const RBM_SIGNS = __SIGNS__;
// Photos changed because the old one did not fit its link. They are UK library photos.
const RBM_PHOTOS = {
  "/guides/selling-a-property-that-needs-refurbishment": "1547638600-6a225c984679",
  "/guides/is-auction-right-for-my-property": "1606312253676-05aa1d174c1a",
  "/guides/tenants-in-situ-or-vacant-possession": "1588846367931-6fd391c119d8",
  "/guides/commercial-land-and-property-types": "1676679879918-700f13372796",
};
const rbmPic = (html) => html.replace(/<a class="nv-l[^"]*" href="([^"]+)"[^>]*>/g, (tag, href) => { const pic = RBM_SIGNS[href] ? RBM_SIGNS[href][0] : RBM_PHOTOS[href]; return pic ? tag.replace(/data-img="[^"]*"/, () => 'data-img="' + pic + '"') : tag; });
function rbSign(request, path) {
  const one = Object.values(RBM_SIGNS).find((x) => x[0] === path); if (!one) return null;
  const u8 = Uint8Array.from(atob(one[1]), (c) => c.charCodeAt(0));
  return new Response(request.method === "HEAD" ? null : u8, { status: 200, headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
}
function rbMenu(s) {
  if (!RBM_ON || s.includes('id="rbm-css"')) return s;
  const a = s.indexOf('<nav class="hx-words nv"'), b = a < 0 ? -1 : s.indexOf("</nav>", a), hd = s.indexOf("</head>");
  const c = s.indexOf('<ol class="hx-nav"', b), d = c < 0 ? -1 : s.indexOf("</ol>", c);
  if (a < 0 || b < 0 || c < 0 || d < 0 || hd < 0 || hd > a) return s;
  // computer menu
  const nav = s.slice(a, b), parts = nav.split(/(?=<div class="nv-i[ "])/), by = {}, links = {};
  const open = parts.shift();
  for (const p of parts) { const m = p.match(/<a class="nv-h"[^>]*>([^<]+)</); if (!m) return s; by[m[1].trim()] = p; }
  for (const m of nav.matchAll(/<a class="nv-l(?: nv-wa)?" href="([^"]+)"[\s\S]*?<\/a>/g)) if (!(m[1] in links)) links[m[1]] = m[0];
  for (const x of RBM_NEW) {
    const from = links[x[1]], im = from && from.match(/data-img="([^"]+)"/); if (!im) return s;
    if (!links[x[0]]) links[x[0]] = rbmLink([x[0], x[2], x[3], x[4], im[1], x[5], x[6], x[7]]);
  }
  for (const [word, two, groups] of RBM_DESK) {
    const p = by[word]; if (!p) return s;
    let html = "";
    for (let g = 0; g < groups.length; g++) {
      html += '<p class="nv-sh rbm-h' + (g ? " rbm-2" : "") + '">' + groups[g][0] + "</p>";
      for (const l of groups[g][1]) {
        const [href, t, e] = Array.isArray(l) ? l : [l, "", ""]; let one = links[href]; if (!one) return s;
        if (t) one = one.replace(/<strong>[^<]*<\/strong>/, () => "<strong>" + t + "</strong>");
        if (e) one = one.replace(/<em>[^<]*<\/em>/, () => "<em>" + e + "</em>");
        html += one;
      }
    }
    const i = p.indexOf('<div class="nv-ls">'), j = p.indexOf("</div>", i); if (i < 0 || j < 0) return s;
    let q = p.slice(0, i) + '<div class="nv-ls">' + html + p.slice(j);
    if (two && !/<div class="nv-p two"/.test(q)) q = q.replace('<div class="nv-p"', '<div class="nv-p two"');
    // Resources opens on the selling costs calculator: show the calculator photo, not a street
    const cp = word === "Resources" && (links["/calculators"].match(/data-img="(\d[\w-]+)"/) || [])[1];
    if (cp) q = q.replace(/(<a class="nv-f"[^>]*>\s*<img src="https:\/\/images\.unsplash\.com\/photo-)[\w-]+/, (m, x) => x + cp);
    by[word] = rbmPic(q);
  }
  by.Lettings = '<div class="nv-i c12-let"><a class="nv-h" href="/lettings">Lettings<i></i></a><div class="nv-p"><div class="nv-ls">' + RBM_LET.map((x) => rbmLink(RBM_SIGNS[x[0]] ? x.slice(0, 4).concat(RBM_SIGNS[x[0]][0], x.slice(5)) : x)).join("") + '</div><a class="nv-f" href="/lettings"><img src="' + RBM_SIGNS["/lettings"][0] + '" alt="" loading="lazy"><span><small>Lettings</small><strong>Have a property to let?</strong><b>Register your interest \u2192</b></span></a></div></div>';
  if (!by.News) return s;
  if (!by.News.includes("/news#email")) by.News = by.News.replace('<a href="/news">All news</a>', '<a href="/news">All news</a><a href="/news#email">News by email</a>');
  const order = ["Residential", "Commercial", "Lettings", "Auctions", "Resources", "News", "Contact"];
  if (Object.keys(by).length !== order.length) return s; // a heading we don't know: leave the menu alone
  // phone menu
  const ol = s.slice(c, d), li = RBM_PHONE.map(([w, ls], i) => "<li><details><summary><small>0" + (i + 1) + "</small>" + w + '<b aria-hidden="true"></b></summary><div>' + ls.map((x) => '<a href="' + x[0] + '">' + x[1] + "</a>").join("") + "</div></details></li>").join("");
  return s.slice(0, hd) + RBM_CSS + s.slice(hd, a) + open + order.map((w) => by[w]).join("") + s.slice(b, c) + ol.slice(0, ol.indexOf(">") + 1) + li + s.slice(d);
}
async function rbMenus(res, request) {
  if (!RBM_ON || !res || !res.body || request.method === "HEAD" || res.status === 206 || res.headers.get("content-encoding") || !/^text\/html/i.test(res.headers.get("content-type") || "")) return res;
  const t = await res.text(), hd = new Headers(res.headers); let out = t;
  try { out = rbMenu(t); } catch (e) { out = t; }
  if (out !== t) ["content-length", "etag"].forEach((k) => hd.delete(k));
  return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
}
