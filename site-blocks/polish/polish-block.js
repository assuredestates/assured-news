// ---------- Polish v1 (thread "Find and make next website improvements", 19 Dec 2026) ----------
// Fixes from an accessibility and wording check of all 147 pages on 19 Dec 2026:
//   1. Links inside running text (guides, town pages, breadcrumbs, side boxes) are underlined in soft gold. Before, they
//      were navy on near-black text with no underline, so readers could not tell a link from ordinary text.
//   2. Small grey label text in the header menus and the gold labels on /contact are a shade darker (easier to read).
//   3. /sell, /fees, /probate-property-auction, /property-auction-solihull: the page language (en-GB) was missing, and the
//      price boxes on /sell and /fees had no label that screen readers can read out.
//   4. /guides/choosing-an-estate-agent told readers that Rightmove, Zoopla and OnTheMarket "should all be included",
//      which contradicts our own offer (a premium Rightmove listing). Reworded.
//   5. Homepage business details for Google (RealEstateAgent) gain opening hours (Mon to Sat, 8am to 6pm) and a picture.
//   6. Shorter search descriptions for /instant-valuation and /price-guide (were 178 and 166 characters).
// Every text swap is skipped unless its text is found exactly the expected number of times. Runs last on every page.
// WIRING: in nxAfter the html line becomes
//   `const html = plAfter(lbAfter(await engAfter(nxHtml(await res.text(), path), path), path), path);`
// UNDO: delete this block and put that line back to
//   `const html = lbAfter(await engAfter(nxHtml(await res.text(), path), path), path);`
const PL_CSS = `<style id="pl-css">
.prose p a:not([class]):not([style]),.prose li a:not([class]):not([style]),.prose td a:not([class]):not([style]),.example a:not([class]):not([style]),.crumbs a:not([class]):not([style]),aside .box small a:not([class]):not([style]){text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;text-decoration-color:rgba(176,141,74,.8)}
.prose p a:not([class]):not([style]):hover,.prose li a:not([class]):not([style]):hover,.prose td a:not([class]):not([style]):hover,.example a:not([class]):not([style]):hover,.crumbs a:not([class]):not([style]):hover,aside .box small a:not([class]):not([style]):hover{text-decoration-color:currentColor}
html body .aehc-small a{text-decoration:underline!important;text-decoration-thickness:1px;text-underline-offset:3px}
html body .aeh-tag{color:#55585F}
html body .aeh-msg-top{color:#5F626A}
html body .aec{--gd:#806127}
</style>`;
const PL_BUNDLER = ["/sell", "/fees", "/probate-property-auction", "/property-auction-solihull"];
const PL_PRICE_LABEL = { "/sell": "Expected sale price in pounds", "/fees": "Price in pounds" };
const PL_SWAPS = {
  "/guides/choosing-an-estate-agent": [
    ["<li>Which portals? Rightmove, Zoopla and OnTheMarket should all be included.</li>",
     "<li>Which property portals, and is the listing a premium one? Ours includes a premium Rightmove listing.</li>", 1],
  ],
  "/instant-valuation": [
    ["Free instant online valuation for homes in Staffordshire, the West Midlands and Warwickshire. An estimate from HM Land Registry sold prices near you, then a free valuation visit.",
     "Free instant online valuation for homes in Staffordshire, the West Midlands and Warwickshire, worked out from HM Land Registry sold prices near you.", 3],
  ],
  "/price-guide": [
    ["Free price guide. Enter a postcode to see what homes on your street and nearby sold for, from HM Land Registry, with middle prices by type of home. No sign-up needed.",
     "Enter a postcode to see what homes on your street and nearby sold for, from HM Land Registry, with typical prices by type of home. Free, no sign-up.", 3],
  ],
};
const PL_HOURS = [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "08:00", closes: "18:00" }];
function plTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function plCount(h, a) { return h.split(a).length - 1; }
function plSwap(h, a, b, n) { return plCount(h, a) === n ? h.split(a).join(b) : h; }
function plOrg(h) {
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let m, out = h;
  while ((m = re.exec(h))) {
    if (m[1].indexOf("assuredestates.co.uk/#org") < 0) continue;
    let j; try { j = JSON.parse(m[1]); } catch (e) { return h; }
    const list = Array.isArray(j) ? j : (j["@graph"] || [j]);
    const org = list.find(x => x && x["@id"] === "https://assuredestates.co.uk/#org");
    if (!org || org.openingHoursSpecification) return h;
    org.openingHoursSpecification = PL_HOURS;
    if (!org.image) org.image = "https://assuredestates.co.uk/og-share.jpg";
    const js = JSON.stringify(j).split("</").join("<\\/");
    out = h.slice(0, m.index) + '<script type="application/ld+json">' + js + "</script>" + h.slice(m.index + m[0].length);
    break;
  }
  return out;
}
function plAfter(html, path) {
  try {
    if (typeof html !== "string" || html.indexOf("</head>") < 0 || html.includes('id="pl-css"')) return html;
    let h = html;
    for (const [a, b, n] of (PL_SWAPS[path] || [])) h = plSwap(h, a, b, n);
    if (path === "/") h = plOrg(h);
    if (PL_BUNDLER.includes(path)) {
      const TS = '<script type="__bundler/template">';
      const ti = h.indexOf(TS);
      if (ti > -1 && plCount(h, TS) === 1) {
        let pre = h.slice(0, ti), tpl = h.slice(ti);
        if (plCount(pre, "<html>") === 1) pre = pre.replace("<html>", '<html lang="en-GB">');
        if (plCount(tpl, "<html>") === 1) tpl = tpl.replace("<html>", '<html lang=\\"en-GB\\">');
        const lab = PL_PRICE_LABEL[path];
        if (lab) {
          const A = '<input type="text" inputmode="numeric" value="{{ priceInput }}"';
          const B = '<input type=\\"text\\" inputmode=\\"numeric\\" value=\\"{{ priceInput }}\\"';
          if (plCount(pre, A) === 1) pre = pre.replace(A, A + ' aria-label="' + lab + '"');
          if (plCount(tpl, B) === 1) tpl = tpl.replace(B, B + ' aria-label=\\"' + lab + '\\"');
        }
        const TH = "<\\u002Fhead>";
        if (plCount(tpl, TH) === 1) tpl = tpl.replace(TH, plTpl(PL_CSS) + TH);
        h = pre + tpl;
      }
    }
    const hi = h.indexOf("</head>");
    if (hi > -1) h = h.slice(0, hi) + PL_CSS + h.slice(hi);
    return h;
  } catch (e) { return html; }
}
// ---------- end of Polish v1 ----------
