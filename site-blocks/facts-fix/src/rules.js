// ---- Facts fix: the rules (22 December 2026) ----
// Thanby picked "All of A, B and C" at 23:16 UTC on 22 Dec 2026 (thread "Find next website improvements"); A is
// "wrong facts showing right now". At 23:16 Thanby also wrote "Don't say we sold, say that have sold".
// Each rule is [pattern, replacement]. Replacements never add a double quote, a backslash or a tag unless the
// pattern captured the same characters, so the rules are safe in script strings and in the JSON page template of
// bundler pages (where quotes are \" and "</" is "<\u002F"). Running the rules twice changes nothing.
const FF_Q = "(?:'|&#39;|’|&rsquo;)";
const FF_RULES = [
  // 1. First auction: "around mid 2027", never "late June 2027" (Thanby 22 Dec 17:37 UK; exact words "around mid 2027").
  [/after the late June 2027 auction/g, "after our first auction, around mid 2027"],
  [/\bin late June 2027/g, "around mid 2027"],
  [/\blate June 2027/g, "around mid 2027"],
  [/\bLate June 2027/g, "Around mid 2027"],
  [/Auction house (?:&middot;|·) first sale June 2027/g, "First sale around mid 2027"],
  [/\b([Ff]irst sale) June 2027/g, "$1 around mid 2027"],
  [/(class=\\?"?aef-soon\\?"?>)June 2027/g, "$1Around mid 2027"],
  [/(<i>)June 2027(<)/g, "$1Around mid 2027$2"],
  // 2. Founders' experience (Thanby 21 Dec 17:02 UTC, raised to 50 on 26 Dec 00:58 UTC): "between us we have over 50 years of experience".
  [new RegExp("We" + FF_Q + "ve bought, sold and built property ourselves for a combined 20 years, so we run Assured Estates", "g"),
    "Between us we have over 50 years of experience buying, selling and building property, so we run Assured Estates"],
  // 3. "Don't say we sold, say that have sold" (Thanby 22 Dec 23:16 UTC).
  [new RegExp("See what we" + FF_Q + "ve sold", "g"), "See homes that have sold"],
  [new RegExp("Homes we" + FF_Q + "ve sold", "g"), "Homes that have sold"],
  [/See what we have sold/g, "See homes that have sold"],
  [/(commercial property) we have sold/g, "$1 that have sold"],
  [/\s*(?:&middot;|·) Sold by Assured Estates(?=<|\\u003c)/g, ""],
  [/, sold by Assured Estates(?=\\?")/g, ""],
  [/(class=\\?"hx-eyebrow\\?">)Sold by Assured Estates/g, "$1Sold"],
  [/, sold by Assured Estates for /g, ", sold for "],
  [/Homes sold by Assured Estates and projects delivered by our founders/g, "Homes that have sold and projects delivered by our founders"],
  [/Homes sold through our estate agency (in|across) /g, "Homes that have sold $1 "],
  [/(<p>|\\u003cp>)Homes sold (in|across) /g, "$1Homes that have sold $2 "],
  [new RegExp("Before we sold anyone else" + FF_Q + "s property, we sold our own\\.", "g"), "Before we ever acted for a seller, we were sellers ourselves."],
  // 4. Selling calculators: one fee line including VAT, not "Our fee, 1%" plus a "VAT on the fee" line.
  [/\["Our fee, " \+ \+fa\.toFixed\(2\) \+ "% \(paid on completion\)", minus\(fee\), 0, K2\], \["VAT on the fee", minus\(vat\), 0, K2\], /g,
    '["Our fee, " + +(fa * 1.2).toFixed(2) + "% incl. VAT", minus(fee + vat), 0, K2], '],
  [/\["Our fee, 1%", "-" \+ gbp\(fee\)\], \["VAT on our fee", "-" \+ gbp\(vat\)\], /g, '["Our fee, 1.2% incl. VAT", "-" + gbp(fee + vat)], '],
  [/Our fee is 1% \+ VAT, no sale no fee/g, "Our fee is 1.2% including VAT, no sale no fee"],
  [/Our fee, 1% \+ VAT, paid on completion/g, "Our fee, 1.2% including VAT, paid on completion"],
  [/Your buyer pays us no fee, only £50 \+ VAT \(£60\) per purchase for ID checks\./g, "Your buyer pays us only £60 per purchase for ID checks."],
  // 5. "We reply" lines (21 Dec standing rule): point to the phone and WhatsApp instead.
  [/We answer within one working day/g, "Use our enquiry form, any time"],
  [/For anything else, the quickest way is a WhatsApp message or an email\. We reply within one working day\./g,
    "For anything else, the quickest way is to call us on 0121 815 0208 or send a WhatsApp message."],
  [/It takes about a minute, and we reply within one working day\./g, "It takes about a minute."],
  [new RegExp("It takes about two minutes, and we" + FF_Q + "ll reply within one working day\\.", "g"), "It takes about two minutes, and you hear back within one working day."],
  [/and a person replies the same day\. Get in touch in the evening or on a Sunday and we reply the next morning we are open\./g,
    "and you hear back the same day. Get in touch in the evening or on a Sunday and you hear back the next morning we are open."],
  // 6. Timed online auctions only: no "auction room".
  [/our online auction room/g, "our online auction platform"],
  // 7. Legal pack: always the seller's own solicitor; no track record we don't have yet.
  [/Our solicitors or yours prepare/g, "Your solicitor prepares"],
  [/a power of attorney or a renunciation can be arranged\. Our solicitors deal with this regularly\./g,
    "your solicitor can arrange a power of attorney or a renunciation."],
  [/Our solicitors deal with this regularly\./g, "Your solicitor can arrange this."],
  [/Our solicitors prepare the pack\./g, "Your solicitor prepares the pack."],
  [/In most cases we agree a sale with the highest bidder within days, on the same auction terms\./g,
    "Often a sale can then be agreed with the highest bidder, on the same auction terms."],
  // 8. HMRC supervision is applied for, not granted yet.
  [/HMRC supervises us\./g, "We have applied to HMRC, which supervises businesses like ours under these rules."],
  // 9. Glossary: our auction buyers do pay fees.
  [/An extra percentage some auction houses add to the winning bid\. We do not charge one\./g,
    "An extra fee some auction houses add to the winning bid. Our buyer fees are set out on our fees page and on every lot before you bid."],
  // 10. Area wording (21 Dec standing rule): "Staffordshire and the Midlands".
  [/We sell across Staffordshire, the West Midlands and Warwickshire\./g, "We sell across Staffordshire and the Midlands."],
  [/Staffordshire and the West Midlands/g, "Staffordshire and the Midlands"],
  [/, as well as the West Midlands and Warwickshire\./g, ", as well as the rest of the Midlands."],
  [/Warwickshire and the rest of the West Midlands\./g, "Warwickshire and the rest of the Midlands."],
  [/Recently sold in the West Midlands/g, "Recently sold in the Midlands"],
  [/across the West Midlands/g, "across the Midlands"],
  // 13. Timed online auctions only (no room, no live auctioneer); the bidding guide lists three ways to bid.
  [/What you need to register, and the four ways to place a bid\./g, "What you need to register, and the ways to place a bid."],
  [/and bidding in the room, online, by phone or by proxy\./g, "and bidding online, by phone or by proxy."],
  [/(What (?:buyers|you|a buyer) pays? on top of the) hammer price/g, "$1 winning bid"],
  // 12. A guide title dropped into a sentence starts with a capital letter.
  [/(<a href=\\?"\/guides\/is-auction-right-for-my-property\\?">)is auction right for my property\?/g, "$1Is auction right for my property?"],
  // 11. Example auction screens: corrected copies (new buyer fee; no "turn sound on").
  [/(\/sold-media\/auction-examples\/ex[23])\.jpg/g, "$1-ff.jpg"],
];
// Rules for one page only.
const FF_PAGE_RULES = {
  "/guides/pre-auction-offers-and-unsold-lots": [
    [/The auctioneer will take offers straight after the sale\./g, "We take offers on it straight after the auction ends."],
    [/whether it beats what the room is likely to do\./g, "whether it beats what bidders are likely to pay."],
  ],
  "/guides/registering-to-bid": [
    [new RegExp("from the buyer" + FF_Q + "s side of the room as well as the seller" + FF_Q + "s\\.", "g"), "from the buyer's side as well as the seller's."],
  ],
  "/auction-terms": [
    [new RegExp("and the auctioneer" + FF_Q + "s decision on the conduct of the auction is final\\.", "g"), "and our decision on the conduct of the auction is final."],
    [/Lots may be offered in a different order\./g, "Lot closing times may change."],
    [/(accept) for an unconditional lot\./g, "$1 for a traditional lot."],
  ],
  "/contact": [
    [/(<b>1 working day<(?:\\u002F|\/)b><span>)to reply to every message/g, "$1to hear back on every message"],
    [/a member of our team will reply in plain English, with no hard sell\./g, "you hear back from a member of our team in plain English, with no hard sell."],
    [/How quickly will you reply\?/g, "How quickly will I hear back?"],
  ],
  "/our-promise": [
    [/(<b>)A reply the same day(<)/g, "$1Hear back the same day$2"],
  ],
  "/estate-agents-solihull": [
    [/a 1% fee is £3,320 \+ VAT/g, "a 1.2% fee including VAT is £3,984"],
  ],
  "/property-auction-solihull": [
    [/(<a href=\\?"\/areas\\?">)West Midlands(<)/g, "$1Midlands$2"],
  ],
  "/guides/selling-a-rental-or-hmo-in-stoke-on-trent": [
    [/<b>(Article 4 Direction came into force on 23 October 2026)<(?:\\u002F|\/)b>/g, "$1"],
  ],
  "/guides/how-to-sell-your-house-step-by-step": [
    [/How to Sell Your House in Shirley (?:&amp;|&) Solihull: Step by Step/g, "How to Sell Your House: Step by Step"],
    [/How to sell your house in Shirley, step by step/g, "How to sell your house, step by step"],
    [/Selling a home in Shirley or Solihull\? The eight steps/g, "Selling a home? The eight steps"],
  ],
  "/lot-14-32-lode-lane-solihull": [
    [/£2,775 \+ VAT(<(?:\\u002F|\/)div><div style=\\?"font-size:12px;color:#56606A\\?">)£3,330 with VAT/g, "£2,400$1plus £235 admin fee"],
    [/The fee is 1\.5% of the hammer price \+ VAT, minimum £2,000 \+ VAT\. There is no buyer's premium and no admin fee\./g,
      "On a traditional lot the buyer fee is a flat £2,400, plus a £235 admin fee, both including VAT."],
    [/(Sale type<(?:\\u002F|\/)div><b>)Unconditional/g, "$1Traditional"],
    [/(Buyer fee )£[\d,]+ \+ VAT(?=<)/g, "$1£2,400"],
    [/These are AI-generated example photos for illustration only, not a real property\./g, "These photos are examples only, not a real property for sale."],
  ],
};
// Extra style for pages with the dark valuation box in the tiles (its background was being cleared by a stronger rule).
const FF_CSS = '<style id="ff-css">html body:not(#ff-a):not(#ff-b):not(#ff-c):not(#ff-d):not(#ff-e) ul.px-tiles>li.px-dark.px-cta{background:#1E2328!important}</style>';
// Round 3 (23 Dec 2026): more rule files in src/more/*.js (pasted after this file, alphabetical) push into FF_RULES
// and add page rules with ffAddPage(path, [[pattern, replacement], ...]).
function ffAddPage(p, list) { (FF_PAGE_RULES[p] = FF_PAGE_RULES[p] || []).push(...list); }
// Speed (23 Dec 2026): a rule only runs its pattern when the page holds the rule's "needle", a run of plain text that
// every match must contain. ffNeedle() reads it from the pattern's top level (outside groups, classes and anything
// optional) and gives "" when it cannot be sure, in which case the pattern always runs as before. On a 1 MB page this
// replaces a full regex scan per rule with a plain text search.
function ffNeedle(re) {
  try {
    if (!(re instanceof RegExp) || re.ignoreCase || re.unicode || re.sticky) return "";
    const src = re.source;
    let best = "", cur = "", depth = 0, i = 0;
    const end = () => { if (cur.length > best.length) best = cur; cur = ""; };
    while (i < src.length) {
      const c = src[i];
      if (c === "\\") {
        const n = src[i + 1];
        if (n === undefined || n === "x" || n === "c" || n === "p" || n === "P" || n === "k") return "";
        if (n === "u") { if (!/^[0-9a-fA-F]{4}$/.test(src.slice(i + 2, i + 6))) return ""; end(); i += 6; continue; }
        if (/[A-Za-z0-9]/.test(n)) { end(); i += 2; continue; }
        if (depth === 0) {
          const q = src[i + 2];
          if (q === "?" || q === "*" || q === "{") end(); else { cur += n; if (q === "+") end(); }
        }
        i += 2;
        continue;
      }
      if (c === "[") { end(); let j = i + 1; if (src[j] === "^") j++; if (src[j] === "]") j++; while (j < src.length && src[j] !== "]") j += src[j] === "\\" ? 2 : 1; i = j + 1; if (depth === 0 && (src[i] === "?" || src[i] === "*" || src[i] === "+")) i++; continue; }
      if (c === "(") { end(); depth++; i++; continue; }
      if (c === ")") { end(); depth--; i++; continue; }
      if (c === "|") { if (depth === 0) return ""; end(); i++; continue; }
      if (depth > 0) { i++; continue; }
      if (c === "." || c === "^" || c === "$") { end(); i++; continue; }
      if (c === "?" || c === "*" || c === "{") { cur = cur.slice(0, -1); end(); if (c === "{") { while (i < src.length && src[i] !== "}") i++; } i++; continue; }
      if (c === "+") { end(); i++; continue; }
      cur += c; i++;
    }
    end();
    return best.length >= 6 ? best : "";
  } catch (e) { return ""; }
}
function ffRun(s, list) {
  for (const r of list) {
    if (r.length < 3) r.push(ffNeedle(r[0]));
    if (r[2] && s.indexOf(r[2]) === -1) continue;
    s = s.replace(r[0], r[1]);
  }
  return s;
}
function ffText(s, path) {
  if (!s) return s;
  s = ffRun(s, FF_RULES);
  const page = FF_PAGE_RULES[path];
  if (page) s = ffRun(s, page);
  return s;
}
function ffHtml(s, path, v) {
  s = ffText(s, path);
  s = s.replace(/(src=\\?"\/_po2\/[^"?\\]+\.js\?amf=[a-z0-9]+)(\\?")/g, "$1&amp;ff=" + v + "$2");
  if (s.indexOf('class="px-dark px-cta"') !== -1 && s.indexOf('id="ff-css"') === -1) s = s.replace("</head>", () => FF_CSS + "</head>");
  return s;
}
