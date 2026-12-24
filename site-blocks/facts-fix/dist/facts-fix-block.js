// ---------- Facts fix (22 December 2026) ----------
// Thanby picked "All of A, B and C" on 22 Dec 2026 (23:16 UTC, thread "Find next website improvements"). Part A is
// wrong facts showing on the site: "late June 2027" (now "around mid 2027"), "combined 20 years" (now "between us we
// have over 30 years of experience"), the selling calculators' "Our fee, 1%" + "VAT on the fee" lines (now one line
// including VAT), "we reply" lines, "auction room", "our solicitors", "HMRC supervises us", the glossary's buyer's
// premium line, "West Midlands" area wording, the example auction lot's old buyer fee, two example auction screens
// and the /estate-agency valuation box that showed white text on white. Also Thanby's 23:16 ask: "Don't say we sold,
// say that have sold". It is the LAST block in the script, so it runs after every other block and only changes what
// they leave. It changes: HTML pages (status 200 or 404) and /llms.txt, /llms-full.txt as text; the shared /_po2
// scripts (pages load them with "&ff=<FF_V>" added, so browsers fetch the corrected copy); and it serves the two
// corrected example screens. Rules: site-blocks/facts-fix/src/rules.js in the assured-news repository.
// OFF SWITCH: set FF_ON to false. Nothing else needs undoing.
const FF_ON = true;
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
  // 2. Founders' experience (Thanby 21 Dec 17:02 UTC): "between us we have over 30 years of experience".
  [new RegExp("We" + FF_Q + "ve bought, sold and built property ourselves for a combined 20 years, so we run Assured Estates", "g"),
    "Between us we have over 30 years of experience buying, selling and building property, so we run Assured Estates"],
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
// ---- Facts fix, round 3: main-site text fixes (stream "ff-core", 23 December 2026) ----
// The owner asked on 23 Dec 2026 (01:14-01:16 UK) for "a readthrough of the website to spot bugs and fix them" and "general
// improvements where needed". These rules fix what that readthrough found on main-site pages (not /guides/*, /faq,
// /glossary, /privacy, /cookies, /complaints, /bidder-code-of-conduct). Finding numbers ("core#1") refer to the readthrough
// list. Every replacement keeps the tags and quotes it matched (they are captured, or the matched text has none), so the
// rules are safe in the JSON copy of bundler pages (quotes \" and "</" as "<\u002F") and in JSON-LD. Running them twice
// changes nothing. Pasted after rules.js, so FF_RULES, FF_Q and ffAddPage are in scope; everything else stays inside.
// Text inside the shared page scripts (the photo lightbox, the postcode price tool, the home page calculator and the
// calculators' result rows) goes in FF_RULES, not in page rules: the /_po2 optimiser serves those scripts either inline in
// the page or as linked /_po2 bundles, and FF runs FF_RULES on both (block.js), whatever the bundle is called.
// The leading ";" keeps this file safe whatever the file pasted before it ends with.
;(() => {
  const X = "(?:\\\\u002F|\\/)"; // the "/" of a closing tag, plain or JSON-escaped
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const add = (paths, list) => paths.forEach((p) => ffAddPage(p, list));

  // Main-site pages these rules may touch (legal pages and the stream's other exclusions are left out).
  const MAIN = ["/", "/about", "/acceptable-use", "/accessibility", "/anti-harassment", "/anti-money-laundering", "/areas",
    "/auction-guides", "/auction-help", "/book-a-valuation", "/buy", "/calculators", "/calculators/auction-buying-costs",
    "/calculators/auction-or-estate-agent", "/calculators/cost-of-selling-a-house", "/calculators/rental-yield-calculator",
    "/calculators/stamp-duty-calculator", "/commercial", "/contact", "/developers-and-land", "/estate-agency", "/fees",
    "/how-we-market", "/how-we-market-auction", "/how-we-market-commercial", "/instant-valuation", "/instruct",
    "/landlords-and-investors", "/legal", "/our-promise", "/price-guide", "/probate-property-auction", "/register", "/sell",
    "/sold", "/terms", "/traditional-or-conditional-auction", "/which-route", "/lot-14-32-lode-lane-solihull"];
  const TOWNS = ["birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield",
    "newcastle-under-lyme", "nuneaton", "rugby", "solihull", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield",
    "tamworth", "walsall", "warwickshire", "west-bromwich", "wolverhampton"];
  const SOLD = ["century-way-halesowen", "commercial-building-cradley-heath", "cradley-park-road-netherton",
    "downing-street-halesowen", "drayton-road-longton", "foley-street-fenton", "market-street-longton-1-bed",
    "market-street-longton-3-bed", "mount-pleasant-redditch-hotel", "pitcairn-road-smethwick", "regent-drive-tividale",
    "restaurant-stoke-on-trent", "shenstone-valley-road-halesowen", "takeaway-unit-basford"];
  const ALL = MAIN.concat(TOWNS.map((t) => "/estate-agents-" + t), TOWNS.map((t) => "/property-auction-" + t), SOLD.map((s) => "/sold/" + s));

  // core#8, auction-town#4: our auctions are timed and online, so no "hammer" wording ("when bidding ends" instead).
  // core#20: "floor plan" as two words, as on the rest of the site (file names such as floorplan.png are not touched).
  add(ALL, [
    [/contracts are exchanged when the hammer falls/g, "contracts are exchanged when bidding ends"],
    [/contracts are exchanged the moment the hammer falls/g, "contracts are exchanged the moment bidding ends"],
    [/contracts exchange when the hammer falls/g, "contracts exchange when bidding ends"],
    [/exchange of contracts when the hammer falls/g, "exchange of contracts when bidding ends"],
    [/is binding when the hammer falls/g, "is binding when bidding ends"],
    [/with exchange when the hammer falls/g, "with exchange when bidding ends"],
    [/when the hammer falls at or above the reserve/g, "when bidding ends at or above the reserve"],
    [/run the full campaign and sell under the hammer while/g, "run the full campaign and sell at auction while"],
    [/(>)The hammer falls and contracts exchange(<)/g, "$1Bidding ends and contracts exchange$2"],
    [/(Photography, )floorplan,/g, "$1floor plan,"],
    [/(<h2>)Floorplan(<)/g, "$1Floor plan$2"],
    [/(aria-label=\\?")Floorplan and location/g, "$1Floor plan and location"],
    [/(alt=\\?")Floorplan of /g, "$1Floor plan of "],
    [/Example floorplan/g, "Example floor plan"],
    [/(<figcaption>)Floorplan(<)/g, "$1Floor plan$2"],
  ]);
  // core#20, same fix in the shared photo lightbox script (its caption "Floorplan, 1 of 3" and its alt text).
  FF_RULES.push(
    [/(alt:plan\.alt\|\|')Floorplan(')/g, "$1Floor plan$2"],
    [/(it\.plan\?')Floorplan(, ')/g, "$1Floor plan$2"],
  );

  // The 404 page (any unknown address) still carries an old copy of the "auction or estate agent" calculator script.
  // These two strings exist nowhere else.
  FF_RULES.push(
    [/'Our fee: 1\.5% \+ VAT, minimum £2,000 \+ VAT',\['The sale is binding when the hammer falls',/g,
      "'Our fee: £350 entry fee, then 1.5% (minimum £2,100)',['The sale is binding when bidding ends (traditional)',"],
    [/'1\.5% \+ VAT, min £2,000 \+ VAT'\]/g, "'1.5%, min £2,100, plus £350 entry fee']"],
  );

  // core#1: never "Sold by Assured Estates": the facts list on the sold pages drops its "Sold by / Assured Estates" row.
  FF_RULES.push([new RegExp("<div><dt>Sold by<" + X + "dt><dd>Assured Estates<" + X + "dd><" + X + "div>", "g"), ""]);
  // The shared postcode price tool's "outside our area" message read "We have sold prices for ..." (sold-price data, but it
  // reads as a sales claim). Inside a single-quoted script string; no quotes added.
  FF_RULES.push(
    [/'We have sold prices for Staffordshire and the Midlands\. '/g, "'Our sold-price figures cover Staffordshire and the Midlands. '"],
  );

  // core#3: the buyer fee is a flat £2,400 (the £235 admin fee is added in the result), not "by price band" (static HTML;
  // the calculator script always uses £2,400 + £235 and does not read this read-only field's value). Short enough to show
  // whole in the half-width field on a phone.
  ffAddPage("/calculators/auction-buying-costs", [
    [/(<input type=\\?"text\\?" id=\\?"gc-fu\\?" value=\\?")By price band(\\?" readonly>)/g, "$1£2,400 flat$2"],
    // auction-town#2: deposit timing as in /auction-terms ("You pay a holding deposit, our buyer fee and the admin fee by
    // card when the lot ends, and the rest of the deposit ... by 12 noon on the next working day"). This page is for
    // traditional lots only (flat £2,400 buyer fee).
    [new RegExp("(<li><b>)On auction day:(<" + X + "b>) the deposit, usually 10% of your bid, and the auction house" + FF_Q + "s buyer" + FF_Q + "s fee\\.", "g"),
      "$1When bidding ends:$2 a holding deposit, our £2,400 buyer fee and the £235 admin fee, by card. The rest of the deposit, usually 10% of your bid in all, follows by 12 noon the next working day."],
    [/On the day you pay £15,000 deposit and £2,635 in fees, including VAT: our £2,400 buyer fee and the £235 admin fee\./g,
      "When bidding ends you pay £2,635 in fees, including VAT (our £2,400 buyer fee and the £235 admin fee), and a holding deposit, with the rest of the £15,000 deposit due by 12 noon the next working day."],
    [/(<legend>)Deposit on the day(<)/g, "$1Deposit$2"],
    [/(<p class=\\?"px-lede\\?">)See what you would pay on auction day and in total if your bid wins: the deposit, the buyer(?:'|&#39;|’|&rsquo;)s fee, stamp duty and your solicitor\./g,
      "$1See what you would pay in total if your bid wins, and when: the deposit, our buyer fee and admin fee, stamp duty and your solicitor."],
    // the meta description, og:description and the JSON-LD description (one text, three copies)
    [/Work out what you pay on auction day and the full cost of buying a property at auction:/g,
      "Work out what you pay when you win and the full cost of buying a property at auction:"],
  ]);
  ffAddPage("/calculators", [
    [new RegExp("(What you)(" + FF_Q + ")(d pay) on auction day and in total if you win a lot with us\\.", "g"), "$1$2$3 in total, and when, if you win a lot with us."],
  ]);
  // The "Auction buying costs" card in the calculators menu (on /calculators and the calculator pages).
  add(ALL, [[/(<span>)What to pay on the day and in total\.(<)/g, "$1What to pay in total, and when.$2"]]);

  // core#9: viewings are accompanied by us or shown by the seller; portals "including", as the site says elsewhere.
  ffAddPage("/commercial", [
    [/Accompanied viewings and every offer reported to you/g, "Viewings accompanied by us or shown by you, and every offer reported to you"],
  ]);
  ffAddPage("/developers-and-land", [
    [/with professional photographs, a floor plan, accompanied viewings and listings on Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home\.co\.uk\./g,
      "with professional photographs, a floor plan and viewings accompanied by us or shown by you. We use the major property portals, including Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home.co.uk."],
  ]);

  // core#10: the selling-costs calculator has no fee box (it uses our 1.2%), and stamp duty does not apply to a sale.
  ffAddPage("/calculators/cost-of-selling-a-house", [
    [/Put in the price you hope for, the fee you have been quoted and what is left on the mortgage, and see what you would walk away with\./g,
      "Put in the price you hope for and what is left on the mortgage, and see what you would walk away with after our 1.2% fee."],
    [new RegExp(" Stamp duty rates come from <a href=\\\\?\"https://www\\.gov\\.uk/stamp-duty-land-tax/residential-property-rates\\\\?\" target=\\\\?\"_blank\\\\?\" rel=\\\\?\"noopener\\\\?\">GOV\\.UK<" + X + "a>\\.", "g"), ""],
  ]);

  // core#15: the footer links to LinkedIn, Facebook, Instagram and TikTok (live, 23 Dec 2026), and nothing links to
  // Trustpilot.
  ffAddPage("/terms", [
    [/such as WhatsApp, Instagram, TikTok, Trustpilot, property portals and government sites\./g,
      "such as WhatsApp, LinkedIn, Facebook, Instagram, TikTok, property portals and government sites."],
  ]);

  // core#16: one date on the terms of business (the page ends "Last updated 22 December 2026.").
  ffAddPage("/terms-of-business", [
    [new RegExp("(<span>)Updated 1 December 2026(<" + X + "span>)", "g"), "$1Updated 22 December 2026$2"],
  ]);

  // core#18: no "we will reply": point to the phone and WhatsApp.
  ffAddPage("/accessibility", [
    [/If you find something that does not work for you, please tell us which page it was on and what you were trying to do\. We will reply, and we will put it right as quickly as we can\./g,
      "If you find something that does not work for you, call 0121 815 0208 or message us on WhatsApp and tell us which page it was on and what you were trying to do. We will put it right as quickly as we can."],
    [/Message us on WhatsApp and we will reply\./g, "Call 0121 815 0208 or message us on WhatsApp, 8am to 6pm, Monday to Saturday."],
  ]);

  // core#19: one marketing length on the probate page (about four weeks, auction in week 5); inheritance tax is due by
  // the end of the sixth month after the death (GOV.UK). auction-town#2: deposit timing as in /auction-terms.
  ffAddPage("/probate-property-auction", [
    [new RegExp("(<b>)Four to six weeks of marketing\\.(<" + X + "b>)", "g"), "$1About four weeks of marketing.$2"],
    [/Inheritance tax is due six months after the death,/g, "Inheritance tax is due by the end of the sixth month after the death,"],
    [/the buyer is legally bound, pays a 10% deposit and completes in 28 days\./g,
      "the buyer is legally bound, pays a 10% deposit (a holding deposit straight away, the rest by 12 noon the next working day) and completes in 28 days."],
  ]);

  // core#20: a question that dates on 1 January; step 1 matches "a written valuation within 72 hours".
  // auction-town#2: deposit timing as in /auction-terms.
  ffAddPage("/sell", [
    [/What should I know about selling a house in Staffordshire in 2026\?/g, "What should I know about selling a house in Staffordshire?"],
    [new RegExp("(>)Step 1, day 0 to 1(<" + X + "div>)", "g"), "$1Step 1, days 0 to 3$2"],
    [/On a traditional lot the buyer pays a 10% deposit on the day and completes in 28 days\./g,
      "On a traditional lot the buyer pays a 10% deposit by 12 noon the next working day and completes in 28 days."],
  ]);

  // core#21: a missing word.
  ffAddPage("/instruct", [
    [new RegExp("(our commitments are on <a href=\\\\?\"/our-promise\\\\?\">our promise)(<" + X + "a>)", "g"), "$1 page$2"],
  ]);

  // auction-town#1, #5: the Solihull auction page charges a £350 entry fee like every other town page, and its
  // breadcrumb reads "Home / Auctions / Solihull" like theirs.
  ffAddPage("/property-auction-solihull", [
    [new RegExp("(font-size:34px\\\\?\">)£0(<" + X + "div><div style=\\\\?\"font-size:14px;color:#56606A;margin-top:4px\\\\?\">)upfront, and nothing if the lot doesn" + FF_Q + "t sell", "g"),
      "$1£350$2entry fee covers photos and marketing; the rest is paid on completion"],
    [new RegExp("(<a href=\\\\?\")/areas(\\\\?\">)Property auctions by area(<" + X + "a><span>/<" + X + "span>)<a href=\\\\?\"/areas\\\\?\">(?:West )?Midlands<" + X + "a><span>/<" + X + "span>", "g"),
      "$1/auctions$2Auctions$3"],
    // auction-town#24: the title as on the other 19 town pages (HTML and JSON copies, title and og:title).
    [/(<title>)Property auction Solihull, plus estate agency(<)/g, "$1Sell your house at auction in Solihull | Assured Estates$2"],
    [/(og:title\\?" content=\\?")Property auction Solihull, plus estate agency(?: \| Assured Estates)?(\\?")/g,
      "$1Sell your house at auction in Solihull | Assured Estates$2"],
    // auction-town#5: the H1 as on the other town pages ("Property auctions in Birmingham"); the rest of the old H1
    // sentence moves to the start of the paragraph under it, so no words are lost. Each copy keeps its own ending.
    [new RegExp("(<h1 style=\\\\?\"font-family:DM Sans,Helvetica,Arial,sans-serif;font-weight:800;font-size:52px;line-height:1\\.04;letter-spacing:-\\.015em;margin-top:14px;text-wrap:pretty\\\\?\">)" +
      "Property auction Solihull: sell or buy in about five weeks, with the fee on the page\\. Or sell on the open market with our estate agency (for 1\\.2%|with every fee published)\\." +
      "(<" + X + "h1>(?:\\s|\\\\n)*<p style=\\\\?\"font-size:19px;line-height:1\\.6;color:#56606A;margin-top:24px\\\\?\">)(We sell across the borough,)", "g"),
      "$1Property auctions in Solihull$3Sell or buy in about five weeks, with the fee on the page, or sell on the open market with our estate agency $2. $4"],
  ]);

  // auction-town#2: the auction buying costs calculator said the whole deposit is paid "on auction day". Per /auction-terms
  // the fees and a holding deposit are paid when the lot ends and the rest of the deposit by 12 noon the next working day.
  // The row labels come from the shared calculator script (inline in the page or a linked /_po2 bundle, so FF_RULES);
  // the headline label is static HTML. The /guides pages carry the same script: r3-guides.js has the same two label rules
  // for its 12 guides, which then find nothing left to change (same wording, so no clash).
  FF_RULES.push(
    [/(\\?"% \()auction day(\)\\?")/g, "$1by 12 noon next working day$2"],
    [/(Buyer fee and admin fee incl\. VAT \()auction day(\))/g, "$1when bidding ends$2"],
  );
  add(ALL, [[/(>)To pay on auction day(<)/g, "$1To pay by 12 noon the next working day$2"]]);

  // auction-town#2: the deposit on a traditional lot, as /auction-terms sets it out: "You pay a holding deposit, our buyer
  // fee and the admin fee by card when the lot ends, and the rest of the deposit ... by 12 noon on the next working day."
  ffAddPage("/auction-guides", [
    [/10% of the price \(minimum £5,000\) when bidding ends\./g, "10% of the price (minimum £5,000): a holding deposit when bidding ends, the rest by 12 noon the next working day."],
    [/On a traditional lot, yes: contracts are exchanged when bidding ends, and you pay the deposit and fees that day\./g,
      "On a traditional lot, yes: contracts are exchanged when bidding ends. You pay our fees and a holding deposit by card straight away, and the rest of the deposit by 12 noon the next working day."],
  ]);
  ffAddPage("/traditional-or-conditional-auction", [
    [/Contracts are exchanged there and then, the buyer pays a 10% deposit \(minimum £5,000\), and completion/g,
      "Contracts are exchanged there and then, the buyer pays a 10% deposit (minimum £5,000), part of it straight away and the rest by 12 noon the next working day, and completion"],
    [/Speed: the buyer pays the deposit that day, and completion/g, "Speed: the buyer pays the deposit by 12 noon the next working day, and completion"],
    [/Money on the day: a 10% deposit \(minimum £5,000\) and our fees when bidding ends, and the rest on completion,/g,
      "Money straight away: our fees and a holding deposit when bidding ends, the rest of the 10% deposit (minimum £5,000) by 12 noon the next working day, and the balance on completion,"],
  ]);
  ffAddPage("/lot-14-32-lode-lane-solihull", [
    [new RegExp("(<span style=\\\\?\"color:#56606A\\\\?\">)Deposit on the day(<" + X + "span><b>10%, minimum £5,000<)", "g"), "$1Deposit$2"],
  ]);
  ffAddPage("/property-auction-nuneaton", [
    [/On a traditional lot, the buyer pays a deposit when the hammer falls and contracts are exchanged, and the rest on completion, usually 28 days later\./g,
      "On a traditional lot, contracts are exchanged when bidding ends: the buyer pays a holding deposit straight away and the rest of the deposit by 12 noon the next working day, then the rest of the price on completion, usually 28 days later."],
  ]);

  // auction-town#13: the help centre agrees with the buying guide (one registration per auction; a card amount may be set
  // aside when you register and is released after the auction; accounts are made with "Create a free account").
  ffAddPage("/auction-help", [
    [/Choose Register on any lot page, enter your name, email and phone number, and set a password\./g,
      "Choose Create a free account, enter your details and set a password."],
    [/A hold is placed on your card when you register for a lot\. It isn(?:'|&#39;|’|&rsquo;)t a payment\./g,
      "You register once for each auction, and your bank may set aside the amount that would be due if you win. Nothing is taken unless you do."],
    [/(When is the hold released\?<\/h3><p>)When the lot ends, if you didn(?:'|&#39;|’|&rsquo;)t win\./g, "$1After the auction, if you didn't win."],
  ]);

  // auction-town#14: the entry fee is a seller fee, so "no commission" rather than "no seller fee".
  ffAddPage("/property-auction-burton-upon-trent", [
    [/There is no seller fee\.( The £350 entry fee isn)/g, "There is no commission to pay.$1"],
  ]);

  // auction-town#15: four to six weeks of marketing (as the stat tile says), which makes eight to ten weeks to
  // completion; "traditional" is one of our auction types, so the open-market comparison says "open-market sale".
  ffAddPage("/property-auction-stoke-on-trent", [
    [/Usually six to eight weeks from instruction to money in the bank: about four weeks of marketing,/g,
      "Usually eight to ten weeks from instruction to money in the bank: four to six weeks of marketing,"],
    [/A traditional sale with a mortgage buyer often takes three to six months\./g, "An open-market sale with a mortgage buyer often takes three to six months."],
  ]);

  // auction-town#7: the Stoke-on-Trent estate agents page had two headings "Recently sold in Stoke-on-Trent".
  ffAddPage("/estate-agents-stoke-on-trent", [
    [new RegExp("(<h3>)Recently sold in Stoke-on-Trent(<" + X + "h3><p class=\\\\?\"eg-i\\\\?\">The latest sales on HM Land Registry)", "g"),
      "$1Latest Land Registry sales in Stoke-on-Trent$2"],
  ]);

  // auction-town#8: 8 estate agents pages still showed the September 2026 UK House Price Index; the other 12 town pages
  // and every auction twin show October 2026. Figures below are October 2026 (and October 2025) from the UK HPI open
  // data (landregistry.data.gov.uk/data/ukhpi), rounded to the nearest £1,000 as the other pages do (the Stoke-on-Trent
  // page gives exact figures, so it keeps them exact). England, October 2026: £292,415, shown as £292,000 everywhere.
  const cell = (label, from, to) => [new RegExp("(<td>(?:<b>)?" + esc(label) + "(?:<" + X + "b>)?<" + X + "td><td>(?:<b>)?)" + esc(from) + "(?=(?:<" + X + "b>)?<" + X + "td>)", "g"), "$1" + to];
  const src = [/(\(HM Land Registry and ONS\), )September 2026, provisional\./g, "$1October 2026, provisional."];
  const eng = [/(The England average was )£292,998\./g, "$1£292,000."];
  ffAddPage("/estate-agents-birmingham", [
    [/(<th>Birmingham, )September 2026(<)/g, "$1October 2026$2"],
    cell("Flat or maisonette", "£145,000", "£144,000"), cell("First-time buyers", "£213,000", "£212,000"),
    [/Prices were broadly flat over the year \(£234,000 in September 2025\)\./g, "Down 0.7% on a year earlier (£236,000 in October 2025)."],
    eng, src,
  ]);
  ffAddPage("/estate-agents-coventry", [
    [/(<th>Coventry, )September 2026(<)/g, "$1October 2026$2"],
    cell("All homes", "£227,000", "£228,000"), cell("Detached", "£409,000", "£413,000"), cell("Semi-detached", "£268,000", "£269,000"),
    cell("Terraced", "£211,000", "£212,000"),
    [/Up 3\.5% on a year earlier \(£219,000 in September 2025\)\./g, "Up 3.9% on a year earlier (£220,000 in October 2025)."],
    eng, src,
  ]);
  ffAddPage("/estate-agents-solihull", [
    [/(<th>Solihull, )September 2026(<)/g, "$1October 2026$2"],
    cell("All homes", "£332,000", "£336,000"), cell("Detached", "£592,000", "£601,000"), cell("Semi-detached", "£347,000", "£351,000"),
    cell("Terraced", "£265,000", "£268,000"), cell("Flat or maisonette", "£181,000", "£183,000"),
    [/A little below a year earlier \(£335,000 in September 2025\), and above the England average of £292,998\./g,
      "Up 0.2% on a year earlier, and above the England average of £292,000."],
    src,
  ]);
  ffAddPage("/estate-agents-staffordshire", [
    [/(<th>Area, )September 2026(<)/g, "$1October 2026$2"],
    cell("Staffordshire (county)", "£251,000", "£250,000"), cell("Lichfield", "£340,000", "£334,000"), cell("Stafford", "£260,000", "£258,000"),
    // Tamworth (£241,000) now comes above Cannock Chase (£239,000): the two rows swap, highest first as before.
    [new RegExp("(<td>)Cannock Chase(<" + X + "td><td>)£240,000(<" + X + "td><" + X + "tr><tr><td>)Tamworth(<" + X + "td><td>)£239,000(<)", "g"),
      "$1Tamworth$2£241,000$3Cannock Chase$4£239,000$5"],
    cell("East Staffordshire", "£230,000", "£232,000"), cell("Staffordshire Moorlands", "£224,000", "£223,000"),
    cell("Newcastle-under-Lyme", "£198,000", "£200,000"),
    eng, src,
  ]);
  ffAddPage("/estate-agents-stoke-on-trent", [
    [/(<th>Average price, )September 2026(<)/g, "$1October 2026$2"],
    cell("Stoke-on-Trent", "£150,767", "£153,538"), cell("Newcastle-under-Lyme", "£197,856", "£200,100"),
    cell("Staffordshire Moorlands", "£224,116", "£222,551"), cell("Stafford", "£260,007", "£257,640"),
    [/The average price in the city was £150,767 in September 2026 \(UK House Price Index\)\./g,
      "The average price in the city was £153,538 in October 2026 (UK House Price Index)."],
  ]);
  ffAddPage("/estate-agents-walsall", [
    [/(<th>Walsall, )September 2026(<)/g, "$1October 2026$2"],
    cell("Flat or maisonette", "£124,000", "£123,000"),
    [/Up 5\.6% on a year earlier \(£209,000 in September 2025\)\./g, "Up 4.9% on a year earlier (£211,000 in October 2025)."],
    eng, src,
  ]);
  ffAddPage("/estate-agents-warwickshire", [
    [/(<th>Area, )September 2026(<)/g, "$1October 2026$2"],
    cell("Stratford-on-Avon", "£399,000", "£397,000"), cell("Warwick (incl. Leamington and Kenilworth)", "£376,000", "£374,000"),
    cell("Rugby", "£277,000", "£283,000"), cell("North Warwickshire", "£274,000", "£270,000"), cell("Nuneaton and Bedworth", "£223,000", "£224,000"),
    eng, src,
  ]);
  ffAddPage("/estate-agents-wolverhampton", [
    [/(<th>Wolverhampton, )September 2026(<)/g, "$1October 2026$2"],
    cell("All homes", "£216,000", "£218,000"), cell("Detached", "£345,000", "£347,000"), cell("Semi-detached", "£231,000", "£233,000"),
    cell("Terraced", "£186,000", "£187,000"),
    [/Up 2\.3% on a year earlier \(£212,000 in September 2025\)\./g, "Up 2.8% on a year earlier (£212,000 in October 2025)."],
    eng, src,
  ]);

  // other#13: structured data copied from other pages. /commercial's only breadcrumb pointed at the glossary; the three
  // "how we market" pages carry the same copied breadcrumb next to their own correct one.
  ffAddPage("/commercial", [
    [/("@type":"ListItem","position":2,"name":")Glossary(","item":"https:\/\/assuredestates\.co\.uk\/)glossary(")/g, "$1Commercial$2commercial$3"],
  ]);
  add(["/how-we-market", "/how-we-market-commercial", "/how-we-market-auction"], [
    [/<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"BreadcrumbList","itemListElement":\[\{"@type":"ListItem","position":1,"name":"Home","item":"https:\/\/assuredestates\.co\.uk\/"\},\{"@type":"ListItem","position":2,"name":"Glossary","item":"https:\/\/assuredestates\.co\.uk\/glossary"\}\]\}<\/script>/g, ""],
  ]);

  // other#14: "West Midlands" is not how we name our area; the areaServed lists already name the places.
  add(["/", "/fees", "/sell", "/probate-property-auction", "/property-auction-solihull", "/lot-14-32-lode-lane-solihull"], [
    [/,\{(\\?)"@type\1":\1"Place\1",\1"name\1":\1"West Midlands\1"\}/g, ""],
    [/(\\?"Birmingham\\?"),\\?"West Midlands\\?"/g, "$1"],
  ]);
  ffAddPage("/", [
    [/,\{"@type":"AdministrativeArea","name":"West Midlands"\}/g, ""],
  ]);

  // /fees: "hammer price" is live-room wording; our page says "winning bid" elsewhere.
  ffAddPage("/fees", [
    [/(is a percentage added to the )hammer price/g, "$1winning bid"],
  ]);

  // auction-town#8 (home page calculator): its "average price" buttons used the September 2026 UK HPI, as its note said.
  // October 2026, same source: Staffordshire £250,248, West Midlands region £251,745, England £292,415. The calculator is a
  // shared script (inline on the home page or the linked /_po2 bundle), so these are FF_RULES.
  FF_RULES.push(
    [/(\["Staffordshire average", )250979(\])/g, "$1250248$2"],
    [/(\["West Midlands average", )250355(\])/g, "$1251745$2"],
    [/(\["England average", )292998(\])/g, "$1292415$2"],
    [/(Average prices: UK House Price Index, )September 2026( \(HM Land Registry\)\.)/g, "$1October 2026$2"],
  );

  // /fees: a leftover text swap in a page script still held "1.5% + VAT at auction" (fees include VAT). The text it looks
  // for is no longer on the page, so dropping the pair changes nothing on screen.
  ffAddPage("/fees", [
    [/\["Our fees: 1\.2% on the open market, 1\.5% \+ VAT at auction\.","Our fees: 1\.2% for homes, 2\.4% for commercial property, 1\.5% \+ VAT at auction\."\],/g, ""],
  ]);

  // auction-town#24, other#17: titles in sentence case, " | Assured Estates" where it fits, about 65 characters at most;
  // descriptions of 160 characters at most, keeping the key phrase.
  const T = (s) => new RegExp("(<title>|<meta property=\\\\?\"og:title\\\\?\" content=\\\\?\")" + s + "(?=<|\\\\?\")", "g");
  [["burton-upon-trent", "Burton upon Trent"], ["leamington-spa", "Leamington Spa"], ["staffordshire", "Staffordshire"],
    ["stoke-on-trent", "Stoke-on-Trent"], ["sutton-coldfield", "Sutton Coldfield"], ["west-bromwich", "West Bromwich"],
    ["wolverhampton", "Wolverhampton"]].forEach(([slug, name]) => ffAddPage("/property-auction-" + slug, [
    [T("Sell Your House at Auction in " + esc(name)), "$1Sell your house at auction in " + name + " | Assured Estates"],
  ]));
  ["dudley", "rugby"].forEach((t) => ffAddPage("/estate-agents-" + t, [
    [/(: clear fees, no sale no fee) \| Assured Estates(?=<|\\?")/g, "$1"],
  ]));
  ["staffordshire", "stoke-on-trent"].forEach((t) => ffAddPage("/estate-agents-" + t, [
    [/Independent Estate Agents in (Staffordshire|Stoke-on-Trent)(?=<|\\?")/g, "Independent estate agents in $1"],
  ]));
  ffAddPage("/auction-guides", [
    [/Auction guide hub: buying and selling at auction \| Assured Estates/g, "Auction guides: buying and selling at auction | Assured Estates"],
  ]);
  ffAddPage("/commercial", [
    [/Commercial property sales in Staffordshire and the Midlands \| Assured Estates/g, "Commercial property sales in Staffordshire and the Midlands"],
    [/Sell a shop, office, mixed-use building, land or going concern with Assured Estates\. A free written appraisal, a clear recommendation between the open market and auction, and every cost set out before you sign\./g,
      "Sell a shop, office, mixed-use building, land or going concern. A free written appraisal, advice on open market or auction, and every cost before you sign."],
  ]);
  ffAddPage("/sell", [
    [/Sell your house in Staffordshire (&amp;|&) the Midlands \| Clear, published fees(?: \| Assured Estates)?/g, "Sell your house in Staffordshire $1 the Midlands | Assured Estates"],
  ]);
  ffAddPage("/sold/cradley-park-road-netherton", [
    [/Cradley Park Road, Netherton, Dudley: sold for £220,000 \| Assured Estates/g, "Cradley Park Road, Netherton: sold for £220,000 | Assured Estates"],
  ]);
  ffAddPage("/sold/shenstone-valley-road-halesowen", [
    [/(Shenstone Valley Road, Halesowen: sold for £315,000) \| Assured Estates/g, "$1"],
  ]);
  ffAddPage("/traditional-or-conditional-auction", [
    [/(<title>|<meta property="og:title" content=")Traditional or conditional auction\? Pros and cons for sellers and buyers \| Assured Estates/g, "$1Traditional or conditional auction? Pros and cons"],
  ]);
  ffAddPage("/acceptable-use", [
    [/The rules for everyone with an account on the Assured Estates website or online auction platform: one account each,/g,
      "The rules for everyone with an account on our website or online auction platform: one account each,"],
  ]);
  ffAddPage("/auction-help", [
    [/Quick answers for bidders at Assured Estates online property auctions: your account, ID checks, cards and holds, timed bidding,/g,
      "Quick answers for bidders at our online property auctions: accounts, ID checks, card holds, timed bidding,"],
  ]);
  ffAddPage("/how-we-market", [
    [/Professional photographs, a measured floor plan, viewings and an update every Friday\. (We use the major property portals, including Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home\.co\.uk\.)(?=\\?")/g,
      "Photos, a floor plan, viewings and a Friday update. $1"],
  ]);
  ffAddPage("/how-we-market-commercial", [
    [/(Professional photographs, details written for commercial buyers and )an update every Friday\.( We use the commercial property portals, including CoStar and NovaLoca\.)(?=\\?")/g,
      "$1a Friday update.$2"],
  ]);
  ffAddPage("/which-route", [
    [/Not sure whether to sell your home through an estate agent or at auction\? Answer five quick questions/g,
      "Not sure whether to sell through an estate agent or at auction? Answer five quick questions"],
  ]);
})();
;// ---- Facts fix round 3, extra rules (23 Dec 2026): two wrong facts the layout builder found ----
// /auctions fees table: "Buyer fee by price: a flat £2,400" contradicted itself (the fee is flat).
FF_RULES.push([/Buyer fee by price: a flat £2,400/g, "Buyer fee: a flat £2,400"]);
// /fees worked examples: the £50,000 auction row showed "£2,000 minimum", but the figures include the £350 entry fee,
// so it is the £2,100 minimum plus £350 = £2,450 (the other rows already add it). Both copies (HTML and JSON-escaped).
ffAddPage("/fees", [[/(£50,000<(?:\/|\\u002F)sc-raw-td><sc-raw-td style=\\?"[^"\\]*\\?">)£2,000 (<span)/g, "$1£2,450 $2"]]);
// ---- Facts fix, more rules "r3-guides" (23 Dec 2026): the guides, the /guides hubs, /faq and /glossary ----
// From the 23 Dec readthrough (rt-rows.json, items named <area>#<i>). Page rules only (ffAddPage), so nothing changes
// on any other address and the shared /_po2 scripts are untouched. Every rule is idempotent: its output never matches
// it again. Quotes and tags are only added where the task allows simple link HTML (guide cards, the hub search list and
// the /faq and /glossary end cards), and there the quote is captured from the page. Fees follow the brief (all include
// VAT). Main items: guides1#0,1,2 (fee figures), #3 (reserve rule in the answer box), #4 and #11 (legal pack), #6
// (deposit timing as in /auction-terms), #8 and guides2#10 (viewings by us or the seller), #9 and guides2#8 (no auction
// room), #10 (no "hammer falls"; the guide "After the hammer falls" is now "After bidding ends", its address is
// unchanged), #12 (VAT counted twice), #14 (step counts), #15 and #16 (74 guides: the 15 guides missing from the topic
// pages get cards there and the 6 unlinked ones join the hub search), #19 and guides2#13 (minimum fees), #20 and
// guides2#22 (four to six weeks of marketing), #22 (Your First Home), #24 and guides2#18 ("keep you updated"), #26
// (short titles and descriptions, datePublished on the 6 Stoke guides), guides2#0,1,2,3,4,6,7,11,12,14,15,17,19,23.
// Not here: guides1#13 (lone number badges). The shared script adds them when the hero has px-k-gd, but that class also
// draws the light hero on every guide, so it stays; hiding the badges is a page-lift (layout) job.
// Speed: every pattern starts with plain text (context goes in a lookahead or a lookbehind after it), so each pass is
// a fast text search.
// UNDO: delete this file. Nothing else refers to it.
{
  const FFG_E = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const FFG_ADD = (paths, list) => { for (const p of [].concat(paths)) { ffAddPage(p, list); if (p === "/faq" || p === "/glossary") ffAddPage(p + "/", list); } };
  const FFG_G = (slugs) => slugs.map((x) => "/guides/" + x);
  // text that sits between one of the given openings and closings: <before>from<after> -> to
  const FFG_AT = (before, from, after, to) => [new RegExp(FFG_E(from) + "(?=" + after + ")(?<=(?:" + before + ")" + FFG_E(from) + ")", "g"), to];
  const FFG_TITLE = (from, to) => FFG_AT("<title>|<meta property=\"og:title\" content=\"", from, "<\\/title>|\"", to);
  const FFG_HEAD = (from, to) => FFG_AT("<h1>|\"headline\":\"", from, "<\\/h1>|\"", to);
  const FFG_GUIDES = FFG_G(["how-a-property-auction-works-solihull", "guide-price-vs-reserve-price", "traditional-vs-modern-method-auction", "what-happens-on-auction-day", "after-the-hammer-falls", "pre-auction-offers-and-unsold-lots", "how-to-buy-at-auction-step-by-step", "registering-to-bid", "viewing-an-auction-property", "auction-buyer-fees-compared", "what-to-check-at-a-viewing", "questions-to-ask-the-estate-agent", "leasehold-flats-extra-checks", "choosing-the-right-survey", "stamp-duty-in-england", "red-flags-when-buying", "selling-at-auction-solihull", "is-auction-right-for-my-property", "auction-seller-fees-compared", "estate-agent-fees-solihull-compared", "how-to-sell-your-house-step-by-step", "choosing-an-estate-agent", "paperwork-before-marketing", "preparing-your-home-for-viewings", "handling-offers", "tips-for-a-successful-auction-sale", "should-i-renovate-before-selling", "selling-a-house-during-divorce", "divorce-options-for-the-family-home", "probate-sales-steps-for-executors", "selling-before-probate-is-granted", "selling-an-inherited-property", "inheriting-with-siblings", "landlords-selling-up-2026", "tenants-in-situ-or-vacant-possession", "selling-an-hmo-birmingham", "how-to-sell-a-property-fast", "beware-of-quick-sale-companies", "selling-a-house-with-structural-problems", "selling-a-property-that-needs-refurbishment", "cost-of-holding-an-empty-property", "what-is-in-an-auction-legal-pack", "special-conditions-and-hidden-costs", "legal-pack-checklist-for-buyers", "do-i-have-to-disclose-problems", "conveyancing-for-buyers", "conveyancing-for-sellers", "exchange-and-completion-explained", "conveyancing-costs-and-delays", "funding-options-at-a-glance", "bridging-loans-and-auction-finance", "residential-and-buy-to-let-mortgages", "refurbishment-and-development-finance", "capital-gains-tax-when-you-sell", "selling-a-development-site-with-planning", "selling-land-without-planning", "buying-commercial-property-use-classes-and-leases", "commercial-property-costs-tax-and-checks", "selling-a-house-flat-or-hmo", "how-to-buy-a-house-step-by-step", "first-time-buyer-guide", "buying-a-rural-home-in-staffordshire", "selling-a-house-in-stoke-on-trent", "stoke-on-trent-house-prices", "buying-a-home-in-stoke-on-trent", "coal-mining-searches-stoke-on-trent", "selling-a-rental-or-hmo-in-stoke-on-trent", "property-auctions-stoke-on-trent", "reservation-agreement-explained", "if-an-auction-sale-falls-through", "auction-id-checks", "first-time-auction-buyer-mistakes", "freehold-leasehold-at-auction", "buying-at-auction-with-a-mortgage"]);
  const FFG_HUBS = ["/guides/"].concat(FFG_G(["auction-basics", "buying", "selling", "selling-situations", "legal-checks", "finance-and-tax", "commercial-land-and-property-types"]));
  const FFG_ALL = FFG_HUBS.concat(FFG_GUIDES, ["/faq", "/glossary"]);

  // ---------- on every guide, hub, /faq and /glossary ----------
  FFG_ADD(FFG_ALL, [
    // guides1#10: our auctions are timed and online, so no hammer. "Hammer price" stays only as the glossary term.
    [/When the hammer falls or the online timer ends/g, "When bidding ends"],
    [/After the Hammer Falls:/g, "After Bidding Ends:"],
    [/After the hammer falls/g, "After bidding ends"],
    [/completed 28 days after the hammer falls/g, "completed 28 days after bidding ended"],
    [/the hammer falls\b/g, "bidding ends"],
    [/hammer price(?<=(?:These fees are added to the|what buyers pay on top of the) hammer price)/g, "winning bid"],
    // guides1#9, guides2#8: no auction room
    [new RegExp(" of the room(?= as well as the seller" + FF_Q + "s)(?<=from the buyer" + FF_Q + "s side of the room)", "g"), ""],
    // guides2#1: the card text (lower case search text) still promised four ways to bid
    [/the four ways to place a bid\./g, "the ways to place a bid."],
    // guides1#14: the selling guide has three stages, not eight steps; the auction buying guide three, not seven
    [/Eight steps from valuation to completion/g, "Three stages from valuation to completion"],
    [/eight steps from valuation to completion/g, "three stages from valuation to completion"],
    [/he eight steps from free valuation to completion/g, "he three stages from free valuation to completion"],
    [/between agency at 1% and auction/g, "between agency at 1.2% and auction"],
    [/Seven steps from finding a lot to collecting the keys/g, "Three stages from finding a lot to collecting the keys"],
    [/seven steps from finding a lot to collecting the keys/g, "three stages from finding a lot to collecting the keys"],
    // guides2#4: our auction route has more than one fee; say what is true
    [/ fixed timetable, a committed buyer and one fee with nothing added/g, " fixed timetable, a committed buyer and every fee published before you sign"],
    // guides2#0 (card search text): our agency fee is 1.2% including VAT
    [/our 1% \+ vat against the other ways to sell/g, "our 1.2% against the other ways to sell"],
    // guides1#19, guides2#13: the minimums go with the auction fees in the fee box and the hub fee band
    [/Sellers: £350 entry fee, then 1\.5% on completion \(traditional\)/g, "Sellers: £350 entry fee, then 1.5% (minimum £2,100) on completion (traditional)"],
    [/Buyers: a buyer fee of £2,400(,?) or a 3\.6% reservation fee(?=, plus a £235 admin fee)/g, "Buyers: a buyer fee of £2,400$1 or a 3.6% reservation fee (minimum £6,000)"],
    // guides1#24, guides2#18
    [/we keep you told at every step/g, "we keep you updated at every step"],
    // the auction costs calculator on guides showed "Buyer fee: By price band"; ours is a flat £2,400 (as core#3 on
    // /calculators/auction-buying-costs; the script does not read this read-only field)
    [/By price band(?=\\?" readonly>)(?<=id=\\?"gc-fu\\?" value=\\?"By price band)/g, "£2,400 flat"],
    // guides2#15 (card search text was the old Solihull wording)
    [/a viewing checklist for shirley, solihull and south birmingham homes\. /g, "a checklist to take round any house or flat. "],
    [/and which one a solihull home needs\. /g, "and which one your home needs. "],
  ]);

  // ---------- guides1#15, #16: the 74 guides on the hub and the topic pages ----------
  // Counted from /sitemap.xml: 84 addresses = the hub + 7 topic pages + /faq + /glossary + 74 guides. The topic pages
  // had 59 cards (6+10+11+14+8+5+5), the hub's search list 68, and 6 guides were linked from no hub. Each topic page
  // gets the cards it lacks, at the end of its one card grid (just before its "Where to start" box); a card already on
  // the page is skipped, so the rule is idempotent and does not care about card order. Cards copy the topic pages' own
  // markup (title and line from the hub search list, read time and level from the guide; the six auction-template
  // guides show no read time, so theirs is from their word count).
  // The hub numbers are tied to these lists: each topic count changes only from the live number (n) to n plus the cards
  // added here. If the owner changes the hub numbers or a topic page's grid, re-check both together.
  const FFG_TOPICS = {
    "auction-basics": [6, [
      ["property-auctions-stoke-on-trent", "Property auctions in Stoke-on-Trent", "Which homes suit auction, and what it costs at local prices.", 2, "Beginner"],
      ["reservation-agreement-explained", "The reservation agreement explained", "What it says, what the fee pays for and when it is refunded.", 3, "Intermediate"],
      ["if-an-auction-sale-falls-through", "If an auction sale falls through", "What happens if a buyer or seller pulls out, and how buyers avoid it.", 3, "Intermediate"]]],
    "buying": [10, [
      ["how-to-buy-a-house-step-by-step", "How to buy a house step by step", "From budget to keys: each stage of an open-market purchase.", 5, "Beginner"],
      ["first-time-buyer-guide", "First-time buyers: a plain-English guide", "Deposits, the help on offer, stamp duty relief and your first offer.", 5, "Beginner"],
      ["buying-a-rural-home-in-staffordshire", "Buying a rural home in Staffordshire", "Drainage, water, heating, access and the checks a town house never needs.", 4, "Intermediate"],
      ["buying-a-home-in-stoke-on-trent", "Buying a home in Stoke-on-Trent", "The six towns, the wider area and the local checks.", 3, "Beginner"],
      ["auction-id-checks", "ID checks at auction", "Who is checked at our auctions, what you need and how long it takes.", 3, "Beginner"],
      ["first-time-auction-buyer-mistakes", "Mistakes first-time auction buyers make", "Ten avoidable mistakes, and how to avoid each one.", 2, "Beginner"]]],
    "selling": [11, [
      ["selling-a-house-in-stoke-on-trent", "Selling a house in Stoke-on-Trent", "The local market, the checks buyers make and what it costs.", 3, "Beginner"],
      ["stoke-on-trent-house-prices", "Stoke-on-Trent house prices", "The official figures, and how to check your own street.", 2, "Beginner"]]],
    "selling-situations": [14, [
      ["selling-a-rental-or-hmo-in-stoke-on-trent", "Selling a rental or HMO in Stoke-on-Trent", "Article 4, HMO licensing and selling with tenants.", 3, "Intermediate"]]],
    "legal-checks": [8, [
      ["coal-mining-searches-stoke-on-trent", "Coal mining searches in Stoke-on-Trent", "Why the mining search matters here and how to read it.", 2, "Intermediate"],
      ["freehold-leasehold-at-auction", "Freehold, leasehold and the management pack", "Lease length, ground rent, service charges and the management pack.", 3, "Intermediate"]]],
    "finance-and-tax": [5, [
      ["buying-at-auction-with-a-mortgage", "Buying at auction with a mortgage", "Traditional or conditional lots, and what to arrange before you bid.", 2, "Intermediate"]]],
  };
  const FFG_CARD = (q, c) => "<a class=" + q + "card" + q + " data-t=" + q + (c[1] + " " + c[2]).toLowerCase() + " " + q + " href=" + q + "/guides/" + c[0] + q + "><h3>" + c[1] + "</h3><p>" + c[2] + "</p><div class=" + q + "foot" + q + "><span>" + c[3] + " min read</span><span>·</span><span>" + c[4] + "</span></div></a>";
  for (const [slug, [, cards]] of Object.entries(FFG_TOPICS)) {
    ffAddPage("/guides/" + slug, [[/<\/a><\/div><\/section><section class=(")gu-hub"><h2>Where to start<\/h2>/g, (m, q, at, all) =>
      "</a>" + cards.filter((c) => all.indexOf("href=" + q + "/guides/" + c[0] + q + "><h3>") === -1).map((c) => FFG_CARD(q, c)).join("") + m.slice(4)]]);
  }
  // the hub: its search list gets the 6 guides no hub linked (a guide already in the list is skipped), and every count
  // follows the topic pages
  const FFG_HUBLIST = [
    ["ID checks at auction", "Who is checked at our auctions, what you need and how long it takes.", "Buying", "auction-id-checks"],
    ["Mistakes first-time auction buyers make", "Ten avoidable mistakes, and how to avoid each one.", "Buying", "first-time-auction-buyer-mistakes"],
    ["If an auction sale falls through", "What happens if a buyer or seller pulls out, and how buyers avoid it.", "Auction basics", "if-an-auction-sale-falls-through"],
    ["The reservation agreement explained", "What it says, what the fee pays for and when it is refunded.", "Auction basics", "reservation-agreement-explained"],
    ["Freehold, leasehold and the management pack", "Lease length, ground rent, service charges and the management pack.", "Legal checks", "freehold-leasehold-at-auction"],
    ["Buying at auction with a mortgage", "Traditional or conditional lots, and what to arrange before you bid.", "Finance and tax", "buying-at-auction-with-a-mortgage"]];
  const FFG_GJ = (q, e) => ",{" + q + "t" + q + ":" + q + e[0] + q + "," + q + "d" + q + ":" + q + e[1] + q + "," + q + "c" + q + ":" + q + e[2] + q + "," + q + "u" + q + ":" + q + "/guides/" + e[3] + q + "}";
  const FFG_N = (slug, n) => (FFG_TOPICS[slug] && FFG_TOPICS[slug][0] === +n ? String(FFG_TOPICS[slug][0] + FFG_TOPICS[slug][1].length) : n);
  ffAddPage("/guides/", [
    [/\}\];var i=document(?<=(")\}\];var i=document)/g, (m, q, at, all) =>
      "}" + FFG_HUBLIST.filter((e) => all.indexOf(q + "u" + q + ":" + q + "/guides/" + e[3] + q) === -1).map((e) => FFG_GJ(q, e)).join("") + m.slice(1)],
    [/68 plain-English guides(?<=<p class="hb-sub">68 plain-English guides)/g, "74 plain-English guides"],
    [/68 guides,(?<=placeholder="Search 68 guides,)/g, "74 guides,"],
    [/All 68 guides(?=<\/h2>)(?<=<h2>All 68 guides)/g, "All 74 guides"],
    [/<div class="cnt">(\d{1,3}) guides(?=<)(?<=<h3><a href="\/guides\/([a-z-]{3,60})">[^<]{1,60}<\/a><\/h3><div class="cnt">\d{1,3} guides)/g, (m, n, slug) => m.slice(0, m.length - n.length - 7) + FFG_N(slug, n) + " guides"],
    [/<a class="all" href="\/guides\/([a-z-]{3,60})">All (\d{1,3}) /g, (m, slug, n) => m.slice(0, m.length - n.length - 1) + FFG_N(slug, n) + " "],
  ]);

  // ---------- titles, descriptions and place names (guides2#14, #15, guides1#26) ----------
  // Pages whose text has no Solihull or Birmingham content lose the place in their title, H1 and descriptions.
  // The four local guides (Solihull fees, selling at auction in Solihull, how an auction works in Solihull, HMOs in
  // Birmingham) keep theirs. The structured data text may hold escaped quotes (\"), so the capture steps over them.
  const FFG_PLACE = (d) => d
    .replace(/a Solihull estate agent/g, "an estate agent")
    .replace(/typical West Midlands auction houses/g, "typical Midlands auction houses")
    .replace(/\b(?:Solihull|Birmingham)(?:(?:,| and| or) (?:Shirley|Solihull|Birmingham))* (buyers|projects|property auctions|house|couple|rental|auction house|sale)\b/g, "$1")
    .replace(/ (?:in|for) (?:Shirley, )?(?:Solihull|Birmingham)(?:(?:,| and| or) (?:Shirley|Solihull|Birmingham))*(?=[ :,.?])/g, "");
  const FFG_LOCAL = new Set(FFG_G(["estate-agent-fees-solihull-compared", "selling-at-auction-solihull", "how-a-property-auction-works-solihull", "selling-an-hmo-birmingham"]));
  FFG_ADD(FFG_GUIDES.filter((p) => !FFG_LOCAL.has(p)), [
    [/"@type":"Article"[^<]{0,600}?"description":"((?:[^"\\<]|\\.){1,400})(?=")/g, (m, d) => m.slice(0, m.length - d.length) + FFG_PLACE(d)],
    [/<meta (?:name="description"|property="og:description") content="([^"<]{1,400})(?=")/g, (m, d) => m.slice(0, m.length - d.length) + FFG_PLACE(d)],
  ]);
  // the quick-sale guide's structured data also said "no-entry-fee auction"; the entry fee is £350 (none only for homes
  // already with our agency), so it now reads as its meta description does
  ffAddPage("/guides/beware-of-quick-sale-companies", [[/how a no-entry-fee auction gets speed without the discount\./g, "how auction gives speed without the discount."]]);
  ffAddPage("/guides/landlords-selling-up-2026", [FFG_TITLE("Landlords Selling Up in Birmingham &amp; Solihull: 2026 Changes", "Landlords Selling Up: The 2026 Rule Changes")]);
  ffAddPage("/guides/probate-sales-steps-for-executors", [FFG_TITLE("Selling a Probate Property in Solihull: Steps for Executors", "Selling a Probate Property: Steps for Executors")]);
  ffAddPage("/guides/red-flags-when-buying", [FFG_TITLE("Red Flags When Buying a House in Solihull or Birmingham", "Red Flags When Buying a House: Six Warning Signs"),
    // guides2#15: name the area the rivers are in
    [/Parts of the borough near the River Cole and the River Blythe sit in flood zones\./g, "Parts of Solihull and south Birmingham near the River Cole and the River Blythe sit in flood zones."]]);
  ffAddPage("/guides/selling-a-house-during-divorce", [FFG_TITLE("Selling a House in a Divorce in Solihull: Consent and Equity", "Selling a House in a Divorce: Consent and Equity"),
    // guides2#12, #13: the entry fee is paid when the lot is listed; the minimum goes with the 1.5%
    [/Our fee comes out of the proceeds and is known from day one: 1\.2% through the agency, or at auction a £350 entry fee, then 1\.5% \(traditional\), or a £350 entry fee and no commission \(conditional\)\./g, "Our fee is known from day one: 1.2% through the agency, taken from the proceeds on completion, or at auction a £350 entry fee when the lot is listed, then 1.5% (minimum £2,100) from the proceeds (traditional), or a £350 entry fee and no commission (conditional)."]]);
  ffAddPage("/guides/should-i-renovate-before-selling", [FFG_TITLE("Should I Renovate Before Selling My House in Solihull?", "Should I Renovate Before Selling My House?")]);
  ffAddPage("/guides/stamp-duty-in-england", [FFG_TITLE("Stamp Duty Rates in England 2026: What Solihull Buyers Pay", "Stamp Duty Rates in England 2026: What Buyers Pay")]);
  ffAddPage("/guides/bridging-loans-and-auction-finance", [FFG_TITLE("Bridging Loans and Auction Finance in Birmingham &amp; Solihull", "Bridging Loans and Auction Finance Explained")]);
  ffAddPage("/guides/buying-commercial-property-use-classes-and-leases", [FFG_TITLE("Buying Commercial Property in Solihull &amp; Birmingham", "Buying Commercial Property: Use Classes and Leases")]);
  ffAddPage("/guides/how-a-property-auction-works-solihull", [FFG_TITLE("How a Property Auction Works in Solihull &amp; Birmingham", "How a Property Auction Works in Solihull")]);
  ffAddPage("/guides/choosing-an-estate-agent", [FFG_TITLE("How to Choose an Estate Agent in Solihull: Beyond the Fee", "How to Choose an Estate Agent: Beyond the Fee"),
    FFG_HEAD("Choosing an estate agent in Solihull", "Choosing an estate agent"),
    // the portals sentence in the brief's words
    [/We use the major portals, including Rightmove,/g, "We use the major property portals, including Rightmove,"]]);
  ffAddPage("/guides/how-to-sell-a-property-fast", [FFG_TITLE("How to Sell Your House Fast in Solihull &amp; Birmingham", "How to Sell Your House Fast: Four Routes Compared"),
    FFG_HEAD("How to sell a property fast in Solihull", "How to sell a property fast")]);
  ffAddPage("/guides/how-to-buy-at-auction-step-by-step", [FFG_TITLE("How to Buy at Auction in Solihull &amp; Birmingham: Step by Step", "Buying at Auction Step by Step: From Catalogue to Keys"),
    FFG_HEAD("How to buy a property at auction in Solihull, step by step", "How to buy a property at auction, step by step")]);
  // guides2#15: the viewing guide covers any house or flat; local notes for Solihull (clay, M42) and Stoke (A500, mining)
  ffAddPage("/guides/what-to-check-at-a-viewing", [FFG_TITLE("Buying a House in Solihull: What to Check at a Viewing", "What to Check at a Viewing: A Checklist for Buyers"),
    FFG_HEAD("Buying a house in Solihull: what to check at a viewing", "What to check at a viewing"),
    [/quick access to the M6 or the A500\.(?=<)/g, "quick access to the M6, the M42 or the A500. In Stoke-on-Trent, ask your solicitor about the coal mining search."]]);
  // guides1#26: the six guides on the auction template had long titles and three long descriptions
  ffAddPage("/guides/reservation-agreement-explained", [FFG_TITLE("The reservation agreement explained: conditional auctions | Assured Estates", "The reservation agreement explained | Assured Estates"),
    [/What the reservation agreement at a conditional property auction says,/g, "What the reservation agreement at a conditional auction says,"]]);
  ffAddPage("/guides/if-an-auction-sale-falls-through", [FFG_TITLE("If an auction sale falls through: what happens next | Assured Estates", "If an auction sale falls through | Assured Estates")]);
  ffAddPage("/guides/auction-id-checks", [FFG_TITLE("ID checks at auction: who is checked, and how | Assured Estates", "ID checks at auction: who is checked | Assured Estates"),
    [/Who is ID-checked at Assured Estates auctions, what you need, how long it takes and what it costs: sellers are checked by us, bidders by our online auction platform when they register\./g, "Who is ID-checked at our auctions, what you need, how long it takes and what it costs: we check sellers, and our online platform checks bidders."]]);
  ffAddPage("/guides/first-time-auction-buyer-mistakes", [FFG_TITLE("Mistakes first-time auction buyers make, and how to avoid them | Assured Estates", "First-time auction buyer mistakes | Assured Estates")]);
  ffAddPage("/guides/freehold-leasehold-at-auction", [FFG_TITLE("Freehold, leasehold and the management pack at auction | Assured Estates", "Freehold and leasehold at auction | Assured Estates")]);
  ffAddPage("/guides/buying-at-auction-with-a-mortgage", [FFG_TITLE("Buying at auction with a mortgage: what to arrange first | Assured Estates", "Buying at auction with a mortgage | Assured Estates"),
    [/How to buy at a property auction with a mortgage: traditional or conditional lots,/g, "Buying at auction with a mortgage: traditional or conditional lots,"],
    // guides1#6: the deposit timing as in /auction-terms
    [/About 4 weeks to completion, with the 10% deposit due straight away/g, "About 4 weeks to completion, with the deposit due when bidding ends and by 12 noon the next working day"]]);
  // datePublished: the six Stoke guides went live on 1 December 2026 (their dateModified); other dates are not known
  FFG_ADD(FFG_G(["selling-a-house-in-stoke-on-trent", "stoke-on-trent-house-prices", "buying-a-home-in-stoke-on-trent", "coal-mining-searches-stoke-on-trent", "selling-a-rental-or-hmo-in-stoke-on-trent", "property-auctions-stoke-on-trent"]), [
    [/dateModified(?<q>"):"2026-12-01"(?<!"datePublished":"2026-12-01","dateModified":"2026-12-01")/g, "datePublished$<q>:$<q>2026-12-01$<q>,$<q>dateModified$<q>:$<q>2026-12-01$<q>"]]);

  // ---------- fees ----------
  // guides1#0, #1: the Solihull fees guide
  ffAddPage("/guides/estate-agent-fees-solihull-compared", [
    [/What is in our 1%(?=<)/g, "What is in our 1.2%"],
    [/<li>Typical agent at 1\.25%: £5,250 including VAT\.<\/li>/g, "<li>Typical agent at 1.5% including VAT: £5,250.</li>"],
    // guides1#8
    [/<li>Accompanied viewings, offer qualification and weekly chain chasing\.<\/li>/g, "<li>Viewings (accompanied by us, or you show buyers round if you prefer), offer qualification and weekly chain chasing.</li>"]]);
  // guides1#2, #11: the seller fees guide (3% of £250,000 is £7,500; the buyer repays the legal pack where the lot says
  // so, and /auction-terms adds "any costs set out in the special conditions of the legal pack")
  ffAddPage("/guides/auction-seller-fees-compared", [
    [/<th>Typical auction house at 2\.5%<\/th>/g, "<th>Typical auction house at 3%</th>"],
    [/<td>About £840, repaid by the buyer if it sells<\/td>/g, "<td>About £840, repaid by the buyer where the lot says so</td>"],
    [new RegExp(FFG_E("Some auction houses pass searches or the seller's legal fees to the buyer through the special conditions. That lowers what buyers bid, so ask for a clear breakdown before you sign.").replace(/'/g, FF_Q), "g"), "Some auction houses pass searches or other seller costs to the buyer through the special conditions. Ask which costs the buyer repays, and how much, before you sign. With us, the buyer repays the legal pack cost where the lot says so, and any other cost the buyer pays is set out in the special conditions of the legal pack."]]);
  // guides1#12, #6, #11, guides2#13: the buyer fees guide
  ffAddPage("/guides/auction-buyer-fees-compared", [
    [/£3,840(?=<\/td>\s*<td>£8,400<\/td>)(?<=<td>£2,635<\/td>\s*<td>£3,840)/g, "£3,200"],
    // the deposit row: our column covers traditional and conditional lots (on a conditional lot the deposit is at exchange)
    [/<td>Deposit on the day<\/td>(\s*)<td>10% of the price<\/td>(\s*)<td>10% of the price<\/td>/g, "<td>Deposit</td>$1<td>10% of the price. On a traditional lot: a holding deposit when bidding ends, the rest by 12 noon the next working day. On a conditional lot: at exchange</td>$2<td>10% of the price, on the day</td>"],
    [/<td>£2,400, or a 3\.6% reservation fee on a conditional lot, plus a £235 admin fee, shown beside every guide price<\/td>/g, "<td>£2,400, or a 3.6% reservation fee (minimum £6,000) on a conditional lot, plus a £235 admin fee, shown beside every guide price</td>"],
    [/<td>Yes, the legal pack cost<\/td>/g, "<td>The legal pack cost, where the lot says so</td>"],
    [/plus a £235 admin fee\. Competitor figures are typical market ranges\./g, "plus a £235 admin fee. Where the lot says so, you also repay the seller's legal pack cost. Competitor figures are typical market ranges."],
    [/On auction day, together with the deposit, which is usually 10% of your winning bid\. On a conditional lot you pay a reservation fee on auction day instead, and the deposit at exchange\./g, "When bidding ends: at our auctions you pay a holding deposit, the buyer fee and the admin fee by card when the lot ends, and the rest of the deposit (usually 10% of your winning bid) by 12 noon on the next working day. On a conditional lot you pay the reservation fee and the admin fee when the lot ends instead, and the deposit at exchange."]]);
  // guides1#6: other guides said the whole 10% is paid on the day
  ffAddPage("/guides/how-a-property-auction-works-solihull", [
    [/<li>The buyer pays a 10% deposit on the day, plus our buyer fee \(£2,400\) and a £235 admin fee, shown beside every guide price\.<\/li>/g, "<li>When bidding ends the buyer pays a holding deposit, our buyer fee (£2,400) and a £235 admin fee, shown beside every guide price, and the rest of the 10% deposit by 12 noon the next working day.</li>"],
    // guides1#20: four to six weeks of marketing, as on the other auction pages
    [/Marketing: three to four weeks of catalogue,/g, "Marketing: four to six weeks of catalogue,"]]);
  ffAddPage("/guides/after-the-hammer-falls", [
    [/<li>Pay the 10% deposit, our buyer fee \(£2,400\) and the £235 admin fee on the day\./g, "<li>Pay a holding deposit, our buyer fee (£2,400) and the £235 admin fee by card when the lot ends, and the rest of the 10% deposit by 12 noon on the next working day."]]);
  ffAddPage("/guides/how-to-buy-at-auction-step-by-step", [
    [/Win, and in a traditional auction you have exchanged\. Pay the 10% deposit and insure the property\./g, "Win, and in a traditional auction you have exchanged. Pay the holding deposit when bidding ends and the rest of the 10% by 12 noon the next working day, and insure the property."]]);
  ffAddPage("/guides/first-time-auction-buyer-mistakes", [
    [/At a traditional auction you pay the deposit straight away and complete in about four weeks\./g, "At a traditional auction you pay the deposit when bidding ends (the rest of it by 12 noon the next working day) and complete in about four weeks."]]);
  ffAddPage("/guides/traditional-vs-modern-method-auction", [
    [/<td>Paid on the day<\/td>(\s*)<td>10% deposit<\/td>/g, "<td>Paid when bidding ends</td>$1<td>A holding deposit, then the rest of the 10% by 12 noon the next working day</td>"],
    // guides2#2: the reservation fee is refunded if the seller pulls out or does not exchange in time
    [/<td>A non-refundable reservation fee, 3\.6% \(minimum £6,000\) at our auctions, paid on top of the price<\/td>/g, "<td>A reservation fee of 3.6% (minimum £6,000) on top of the price, refunded only if the seller pulls out or misses the exchange date</td>"],
    [/pays a non-refundable reservation fee on top of the price/g, "pays a reservation fee on top of the price, refunded only if the seller pulls out or does not exchange in time,"],
    [/losing only the reservation fee/g, "losing the reservation fee and the admin fee"]]);
  // guides1#4
  ffAddPage("/guides/conveyancing-costs-and-delays", [
    [new RegExp(FFG_E("With Assured Estates, the seller's pack is included in the fee.").replace(/'/g, FF_Q), "g"), "With Assured Estates, your solicitor prepares the pack, and the buyer repays its cost where the lot says so."]]);
  // guides2#12, #13
  ffAddPage("/guides/probate-sales-steps-for-executors", [
    [/Our auction fee is a £350 entry fee, then 1\.5% \(minimum £2,100\) for a traditional auction, or a £350 entry fee and no commission for a conditional one; the agency is 1\.2%\. Both are deducted on completion, then/g, "Our fees: at auction a £350 entry fee when the lot is listed, then 1.5% (minimum £2,100) on completion for a traditional sale, or no commission for a conditional one; through the agency, 1.2% on completion. After completion the"]]);
  ffAddPage("/guides/cost-of-holding-an-empty-property", [
    [/at auction it is a £350 entry fee, then 1\.5% \(traditional\), or/g, "at auction it is a £350 entry fee, then 1.5% (traditional, minimum £2,100), or"]]);
  ffAddPage("/guides/conveyancing-for-sellers", [
    [/a £350 entry fee when the lot is listed, then 1\.5% on completion;/g, "a £350 entry fee when the lot is listed, then 1.5% (minimum £2,100) on completion;"]]);
  ffAddPage("/guides/special-conditions-and-hidden-costs", [
    [/\(or a 3\.6% reservation fee on a conditional lot\)/g, "(or a 3.6% reservation fee, minimum £6,000, on a conditional lot)"]]);
  // guides2#17
  ffAddPage("/guides/selling-a-house-flat-or-hmo", [
    [/<td>Auction from £350, free investment appraisal<\/td>/g, "<td>1.2% agency, or auction from £350, with a free investment appraisal</td>"]]);
  // guides2#0
  ffAddPage("/guides/selling", [
    [/Guides for sellers, with our 1% agency fee and our auction fees compared\./g, "Guides for sellers, with our 1.2% agency fee and our auction fees compared."]]);

  // ---------- auctions: the reserve, ways to bid, the room, timings ----------
  // guides1#3: the answer box now gives the industry rule the rest of the page (and its worked example) uses. Owner
  // question: /terms-of-business says the guide "must not be below the reserve", /auction-terms allows a reserve up to 10%
  // above a single-figure guide; this guide follows its own body and says "Under industry rules", not our policy.
  ffAddPage("/guides/guide-price-vs-reserve-price", [
    [new RegExp(FFG_E("The guide price is the auctioneer's published estimate, there to attract bidders. The reserve is the confidential minimum the seller will accept, and it cannot be set above the guide price, or above the top of a guide range.").replace(/'/g, FF_Q), "g"), "The guide price is the auction house's published estimate, there to attract bidders. The reserve is the confidential minimum the seller will accept. Under industry rules it can be up to 10% above a single-figure guide, but never above the top of a guide range."],
    // guides1#9
    [/An attractive guide brings more bidders into the room, which is what drives the final price\./g, "An attractive guide brings more bidders to the lot, which is what drives the final price."],
    [/A sensible reserve with a competitive room usually beats a high reserve with an empty one\./g, "A sensible reserve with plenty of bidders usually beats a high reserve with none."],
    [/If only one turns up, it will not sell below/g, "If only one bids, it will not sell below"]]);
  // guides2#1: say the ways to bid as they will be at our auctions (still three list items, so the
  // heading "Three ways to bid" stays true and no tag is added): online with the free automatic maximum bid, and phone or
  // proxy bidding by our team at £115 a lot, charged only if the buyer wins
  ffAddPage("/guides/registering-to-bid", [
    [/<li>Online, through the auction platform, with a countdown timer on each lot\.<\/li>(\s*)<li>By telephone, with a member of our team bidding on your instruction\.<\/li>(\s*)<li>By proxy, with a written maximum bid lodged in advance\.<\/li>/g, "<li>Online, through our auction platform, with a countdown timer on each lot. You can also set a free automatic maximum bid, and the platform bids for you up to your limit.</li>$1<li>By phone: a member of our team bids for you on your instruction, for £115 a lot, charged only if you win.</li>$2<li>By proxy: our team bids for you up to your written maximum, for £115 a lot, charged only if you win.</li>"]]);
  ffAddPage("/guides/what-happens-on-auction-day", [
    [/You can bid in the room, online, by telephone or by proxy, depending on the auction\. At ours you bid online/g, "At our auctions you bid online"],
    [/It is easy to get carried away in a competitive room or a ticking online countdown\./g, "It is easy to get carried away as the online countdown ticks down."],
    [new RegExp("<li>You pay the deposit and any buyer" + FF_Q + "s fee straight away and become responsible for insuring the property\\.<\\/li>", "g"), "<li>At a traditional lot you pay a holding deposit, the buyer fee and the admin fee by card when bidding ends, and the rest of the deposit (usually 10%) by 12 noon on the next working day. You also become responsible for insuring the property.</li>"]]);
  // guides2#8
  ffAddPage("/guides/tips-for-a-successful-auction-sale", [
    [/More bidders in the room is what lifts the final price\./g, "More registered bidders lift the final price."],
    [/whether it beats what the room is likely to do\./g, "whether it beats what bidders are likely to pay."]]);
  // guides1#20, guides2#22: Solihull example on the Solihull page
  ffAddPage("/guides/selling-at-auction-solihull", [
    [/A modernised family home in Stone may do better through our agency/g, "A modernised family home in Shirley may do better through our agency"]]);
  // guides2#23: future tense, and one in-text link to /property-auction-stoke-on-trent (the "Ready to sell at auction in
  // Stoke-on-Trent?" line near the top) plus the area chips at the foot. The other three go: the boxed pointer line and
  // the closing "See ..." link are removed, and the FAQ answer keeps its words without the link (as in its FAQ data).
  ffAddPage("/guides/property-auctions-stoke-on-trent", [
    [/Ours are timed online auctions, with our first sale planned/g, "Ours will be timed online auctions, with our first sale planned"],
    [/We run timed online auctions, so buyers bid online, with an automatic maximum bid if they prefer\./g, "Our auctions will be timed and online: buyers will bid online, with a free automatic maximum bid if they prefer."],
    [/<p class="ae-area-link" style="margin:0 0 24px"><b>Selling at auction\?<\/b> Our page on <a href="\/property-auction-stoke-on-trent">property auctions in Stoke-on-Trent<\/a> covers the areas, local prices and how to book a free auction appraisal\.<\/p>/g, ""],
    [/Ready to talk it through\? See <a href="\/property-auction-stoke-on-trent">selling your house at auction in Stoke-on-Trent<\/a> or ask for a (<a href="\/auctions\/appraisal">free auction appraisal<\/a>\.)/g, "Ready to talk it through? Ask for a $1"],
    [/Our page on <a href="\/property-auction-stoke-on-trent">selling at auction in Stoke-on-Trent<\/a> works the total out at local prices/g, "Our page on selling at auction in Stoke-on-Trent works the total out at local prices"],
    // guides1#20: four to six weeks of marketing, then 28 days to completion
    [/Usually six to eight weeks from instruction to money in the bank: about four weeks of marketing,/g, "Usually eight to ten weeks from instruction to money in the bank: four to six weeks of marketing,"]]);

  // ---------- selling guides ----------
  // guides1#8
  ffAddPage("/guides/how-to-sell-your-house-step-by-step", [
    [/<li>Accompanied viewings and offers qualified for finance and chain\.<\/li>/g, "<li>Viewings (accompanied by us, or you show buyers round if you prefer) and offers qualified for finance and chain.</li>"]]);
  // guides2#10
  ffAddPage("/guides/selling-a-house-in-stoke-on-trent", [
    [/ accompanied viewings\.(?<=<b>Marketing\.<\/b> Photos, floor plan and listing, then accompanied viewings\.)/g, " viewings: we show buyers round, or you can if you prefer."]]);
  // guides2#3: an HMO licence cannot pass to a buyer (Housing Act 2004 s.68(6))
  ffAddPage("/guides/selling-a-rental-or-hmo-in-stoke-on-trent", [
    [/Check the licence is current and in your name, and ask the council how a licence transfers to a buyer\./g, "Check the licence is current and in your name. A licence cannot be transferred: the buyer must apply for their own, so share your licence and its conditions early."]]);

  // ---------- buying guides ----------
  // guides1#22: Your First Home (GOV.UK: pre-registration from December 2026, applications expected February 2027). The
  // schemes table was dated 13 December; the readthrough re-checked every scheme row against GOV.UK on 23 December.
  ffAddPage("/guides/first-time-buyer-guide", [
    [/interest-free for five years\. Applications are expected to open in February 2027\./g, "interest-free for five years. You can register your interest on GOV.UK from December 2026, and applications are expected to open in February 2027."],
    [/These are the main schemes in England, as they stood on 13 December 2026\./g, "These are the main schemes in England, as they stood on 23 December 2026."]]);
  // guides2#19
  ffAddPage("/guides/legal-pack-checklist-for-buyers", [
    FFG_AT("<h2 id=\"s2\">|<a href=\"#s2\">", "Who should read it", "<", "Get it checked"),
    [new RegExp(FFG_E("You can rely on the pack without a solicitor, but it is risky. A solicitor's review costs far less than a bad purchase.").replace(/'/g, FF_Q), "g"), "You can read the pack yourself, but ask a solicitor to review it before you bid. Their fee is far less than the cost of a bad purchase."]]);

  // ---------- /faq and /glossary ----------
  // guides2#7: no "we will reply"; the end card points to the phone (a tap-to-call link, the quotes taken from the
  // WhatsApp button beside it; it takes the card's own text colour, underlined, because the site's blue link colour is
  // too dark to read on the graphite card) and the green WhatsApp button
  const FFG_CALL = (said) => [new RegExp("<p>" + FFG_E(said) + "<\\/p>(?=<\\/div><a class=(\")btn\\1 href=\\1https:\\/\\/wa\\.me\\/441218150208\\1>)", "g"), "<p>Call <a href=$1tel:+441218150208$1 style=$1color:inherit;text-decoration:underline$1>0121 815 0208</a> or WhatsApp us, 8am to 6pm, Monday to Saturday.</p>"];
  FFG_ADD("/faq", [
    // guides2#6: 54 questions (the FAQPage data lists 54 too)
    [/<b>38 questions<\/b>/g, "<b>54 questions</b>"],
    FFG_CALL("Message us on WhatsApp and we will reply."),
    // guides2#11: the £60 ID check is for open-market buyers; auction buyers pay the auction buyer fees
    [/Buyers pay us no fee\. On our open-market sales the seller pays our fee\. The only charge to a buyer is £60 per purchase for the identity checks the law requires, which we ask for once an offer is accepted\./g, "On our open-market sales the seller pays our fee, and buyers pay us no fee, only £60 per purchase for the identity checks the law requires, which we ask for once an offer is accepted. At our auctions, buyers pay a buyer fee of £2,400 on a traditional lot or a 3.6% reservation fee (minimum £6,000) on a conditional lot, plus a £235 admin fee."]]);
  FFG_ADD("/glossary", [FFG_CALL("Ask us on WhatsApp and we will explain it in plain English.")]);

  // ---------- added on the second pass (23 Dec, after a fresh read of every page) ----------
  // guides1#7, guides2#9: rules.js already turned "across the West Midlands" into "across the Midlands"; these three
  // sentences are about our area, so they now say it the brief's way.
  ffAddPage("/guides/how-a-property-auction-works-solihull", [[/marketing to buyers across the Midlands,/g, "marketing to buyers across Staffordshire and the Midlands,"]]);
  ffAddPage("/guides/selling-a-development-site-with-planning", [[/builders and land investors across the Midlands bid openly/g, "builders and land investors across Staffordshire and the Midlands bid openly"]]);
  ffAddPage("/guides/selling-an-inherited-property", [[/Builders, developers and investors across the Midlands look for/g, "Builders, developers and investors across Staffordshire and the Midlands look for"]]);
  // guides2#14: the HMO guide's structured data named Solihull, which the page never covers
  ffAddPage("/guides/selling-an-hmo-birmingham", [[/ or Solihull:(?<="description":"How to sell an HMO in Birmingham or Solihull:)/g, ":"]]);
  // guides1#6: the auction buying costs calculator on 12 guides still said the whole deposit is paid on auction day.
  // Same labels as ff-core gives the calculator pages (r3-core.js): the static headline label, the 10%/20% choice and
  // the row labels in pages that carry an inline copy of the shared calculator script.
  FFG_ADD(FFG_GUIDES, [
    [/To pay on auction day(?=<)(?<=>To pay on auction day)/g, "To pay by 12 noon the next working day"],
    [/Deposit on the day(?=<\/legend>)(?<=<legend>Deposit on the day)/g, "Deposit"],
    [/% \(auction day\)(?=\\?")(?<=\\?"% \(auction day\))/g, "% (by 12 noon next working day)"],
    [/Buyer fee and admin fee incl\. VAT \(auction day\)/g, "Buyer fee and admin fee incl. VAT (when bidding ends)"],
    // the legal pack, in the brief's words: the buyer repays its cost where the lot says so
    [/the buyer repays its cost when the lot sells/g, "the buyer repays its cost where the lot says so"],
    [new RegExp("the buyer repays the pack(" + FF_Q + ")s cost when the lot sells", "g"), "the buyer repays the pack$1s cost where the lot says so"],
    [/which the buyer repays when the lot sells/g, "which the buyer repays where the lot says so"],
    [/and the buyer repays it when the lot sells/g, "and the buyer repays it where the lot says so"],
    [new RegExp("and the buyer repays the seller(" + FF_Q + ")s pack costs at exchange\\.", "g"), "and where the lot says so, the buyer repays the seller$1s pack costs at exchange."],
  ]);
  FFG_ADD("/faq", [[new RegExp("and the buyer repays the seller(" + FF_Q + ")s pack costs at exchange\\.", "g"), "and where the lot says so, the buyer repays the seller$1s pack costs at exchange."]]);
  ffAddPage("/guides/reservation-agreement-explained", [
    [new RegExp("The seller" + FF_Q + "s legal pack costs, which you repay at exchange \\(the legal pack shows the amount\\)", "g"), "The seller's legal pack costs where the lot says so, repaid at exchange (the legal pack shows the amount)"],
    [/and you pay for it, and the buyer pays that cost back when contracts are exchanged\./g, "and you pay for it. Where the lot says so, the buyer pays that cost back when contracts are exchanged."]]);
  ffAddPage("/guides/auction-seller-fees-compared", [[/<td>Repaid by the buyer when the lot sells<\/td>/g, "<td>Repaid by the buyer where the lot says so</td>"]]);
}
// ---- Facts fix, round 4: an auction seller's EPC is a £115 extra, not part of the £350 entry fee (23 December 2026) ----
// Finding wording-1 of the 23 Dec search: /fees, /auctions and the auction selling guide list "EPC £115" as an optional
// extra (the fee list of 22 Dec 2026), but five guide pages said the entry fee covers the EPC. These page rules bring the
// guides into line. (The 27 /estate-agent-fees-<town> pages and /sell-at-auction are Reports Worker pages and are
// corrected there.) Estate agency wording, where the EPC is part of the 1.2% fee, is NOT touched.
// Each text occurred exactly once on its page on 23 Dec 2026; every rule keeps the tags it matched and running it twice
// changes nothing. OFF: delete this file and rebuild. If the owner decides the entry fee DOES cover the EPC, delete this
// file and instead take "EPC £115" out of the extras on /fees and /auctions.
;(() => {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const lit = (a, b) => [new RegExp(esc(a), "g"), b];
  ffAddPage("/guides/auction-seller-fees-compared", [
    lit("which covers marketing, photos, the floor plan and the EPC, then 1.5%", "which covers marketing, photos and the floor plan, then 1.5%"),
    lit("<td>Photographs, floor plan and EPC</td>", "<td>Photographs and floor plan</td>"),
    lit("<td>EPC £60–£120; photos and floor plan often extra</td>", "<td>Often extra</td>"),
    lit("<td>EPC, photos, floor plan</td>", "<td>Photos and floor plan</td>"),
  ]);
  ffAddPage("/guides/tips-for-a-successful-auction-sale", [
    lit("Photographs, floor plan, EPC and the marketing campaign are covered by our £350 entry fee.", "Photographs, floor plan and the marketing campaign are covered by our £350 entry fee."),
  ]);
  ffAddPage("/guides/selling-at-auction-solihull", [
    lit("with professional photographs, floor plan and EPC, covered by the £350 entry fee.", "with professional photographs and a floor plan, covered by the £350 entry fee."),
  ]);
  ffAddPage("/guides/how-a-property-auction-works-solihull", [
    lit("with professional photographs, a floor plan and an EPC included.", "with professional photographs and a floor plan included."),
  ]);
  ffAddPage("/guides/", [
    lit("<small>Photos, floor plan, EPC</small>", "<small>Photos, floor plan</small>"),
  ]);
})();
// Round 4 (23 Dec 2026): the link preview picture. Every page points at /og-share.jpg (most with ?v=ae1 added by
// the restyle block; the bundler pages' escaped copies have no ?v). All of them move to ?v=ae2 so that social
// networks fetch the corrected picture. The block serves that picture for /og-share.jpg (see src/block.js).
FF_RULES.push([/\/og-share\.jpg(?:\?v=ae1)?(?=\\?")/g, "/og-share.jpg?v=ae2"]);
// Facts fix rules, round 4 (finding forms-8, 23 Dec 2026): "Share this result" on the calculators shared the plain page
// address, so the person who opened it saw the starting example. The shared script's cvShare now keeps the values that
// page-lift/parts/r4-calcstate.js writes into the address. One match in /_po2/b2dkva8.*.js; idempotent (the new text no
// longer matches the old pattern).
FF_RULES.push([/var url=location\.origin\+path\+\(hash\|\|''\)/g, "var url=location.origin+path+location.search+(hash||'')"]);
// ---- Facts fix, round 4: wrong sums in the shared calculator and tool scripts (stream "ff-tools", 23 December 2026) ----
// The owner asked us to "keep searching for improvements"; the 23 Dec search found these (finding ids "forms-4" etc.).
// All of this is text inside page scripts, so it goes in FF_RULES: the /_po2 optimiser serves those scripts either
// inline in a page or as linked /_po2 bundles, and FF runs FF_RULES on both. Each global rule costs one text search
// on every page, so edits that belong together share one rule (they also then apply together or not at all). Every
// replacement keeps the quotes it matched and adds only single quotes; running a rule twice changes nothing.
// The leading ";" keeps this file safe whatever the file pasted before it ends with.
;(() => {
  FF_RULES.push(
    // forms-7: the 2% stamp duty surcharge for buyers who are not UK resident only applies from £40,000 (Finance Act
    // 2003 Schedule 9A paragraph 2(3); HMRC manual SDLTM09860: "the chargeable consideration is £40,000 or more").
    // The calculators added it at any price (£39,999 gave £799; the right answer is £0). Both copies of the sum: the
    // shared calculator script (RATES) and the /calculators hub (CALC_RATES). The auction buying costs calculator
    // uses the same sum for its stamp duty line.
    [/\(nonRes( \? (?:CALC_)?)RATES\.nonResident : 0\)/g, "(nonRes && price >= 40000$1RATES.nonResident : 0)"],

    // left over from round 3 (guides1#25) and forms-7: the stamp duty band rows were rounded to the nearest pound
    // but the total is rounded down (as HMRC does), so the rows could add up to £1 more than the total. The rows
    // are rounded down too. In the same result, "You may get the (5%) surcharge back ..." was shown to an
    // additional-property buyer even below £40,000, where no surcharge is charged; it now needs £40,000 or more.
    [/return \[band\(x\), gbp\(x\[3\](\)\]; \}\)[\s\S]{0,900}?if \(t === \\?"add\\?")(\) m\.push\(\\?"You may get the )/g,
      "return [band(x), gbp(Math.floor(x[3] + 1e-6)$1 && p >= 40000$2"],

    // forms-4: the auction buying costs calculator took the deposit as a plain 10%. The site says "10% of the price
    // (minimum £5,000)" (/auctions/buying-guide, /auction-guides, /traditional-or-conditional-auction), so a bid
    // under £50,000 showed too small a deposit and too little to pay by 12 noon the next working day. The deposit is
    // now at least £5,000 (never more than the bid) and its row says "Deposit, minimum £5,000" when the minimum
    // applies, "Deposit, the whole price" for a bid of £5,000 or less. The sum and its label are one rule on purpose.
    // Matches the shared script and the /calculators hub, before or after the round 3 "(auction day)" rules have run.
    [/(dep = )p \* dp \/ 100(, fee = [\s\S]{0,600}?\[\\?"Deposit), (\\?" \+ )\+dp\.toFixed\(2\) \+ (\\?")% \((?:auction day|by 12 noon next working day)\)/g,
      "$1Math.min(p, Math.max(p * dp / 100, 5000))$2$3(dep > p * dp / 100 ? (dep === p ? ', the whole price' : ', minimum £5,000') : ', ' + +dp.toFixed(2) + '%') + $4 (by 12 noon next working day)"],

    // forms-14: the home page calculator "Two ways to sell with us" wrote a shortfall as "You would keep about
    // £-2,400" (price £100,000, mortgage £100,000). It now reads "You would need to find about £2,400", and goes back
    // to "You would keep about" when the figure is positive again. The words are only written when they change, so
    // the page is untouched while the figure is positive. The minus sign is only dropped when the words can be
    // changed with it (they are the text just before the figure, as today); if that markup ever changes, the figure
    // keeps its minus sign as before rather than read "You would keep about £2,400" for a shortfall.
    [/g\('us-'\+r\[0\]\+'k'\)\.textContent=cvGbp\(r\[2\]\);/g,
      "(function(k,n){var t=k.previousSibling,s=t&&t.nodeType===3?t.nodeValue.trim():'',A='You would keep about',B='You would need to find about',ok=s===A||s===B,w=Math.round(n)<0?B:A;k.textContent=cvGbp(ok?Math.abs(n):n);if(ok&&s!==w)t.nodeValue=w})(g('us-'+r[0]+'k'),r[2]);"],

    // left over from round 3 (core#13): the price guide fixes of Page lift part "r3-fixes" (PL_R3_PG_A and PL_R3_PG_B
    // there) only reach the script while /price-guide serves it inline. The same edits here also reach the linked
    // bundle (/_po2/b1qqdfdc.*.js), so they hold if the optimiser starts to serve /price-guide from it. The edits are
    // that part's, character for character, as one rule (one text search a page instead of seven), so here they
    // apply together or not at all. The "/*plr3-pg*/" marker stops both blocks from changing a script twice (Page
    // lift skips a script that has it; this rule skips it too, and its text is gone once either has run). The look
    // of the button and of the two-tile row is in that part's style. What the edits do:
    //  - a part postcode ("ST3 1") is looked up as its district, with a line saying so; a code that is not a real
    //    district but whose shorter form has prices ("ST31") offers "Did you mean ST3 1?";
    //  - when only a postcode district is shown, the second tile repeated the first one's figure: it is dropped and
    //    the first tile names the area.
    [new RegExp("(window\\.__eg=1;)(?!\\/\\*plr3-pg\\*\\/)" +
      "([\\s\\S]{0,3000}?h\\+='<div class=\")eg-tiles(\")><div><span>Middle price '([\\s\\S]{0,80}?'in '\\+esc\\(stName\\))(\\)\\+', last 12 months<\\/span>[\\s\\S]{0,300}?)" +
      "(h\\+='<div><span>Middle price in '\\+esc\\(d\\.district\\)\\+' \\('\\+esc\\(d\\.name\\)\\+'\\)<\\/span>[\\s\\S]{0,6000}?)" +
      "v=v\\.toUpperCase\\(\\)\\.replace\\(\\/\\[\\^A-Z0-9\\]\\/g,''\\);([\\s\\S]{0,1500}?Please try again in a minute\\.',true\\);)(return\\}\\s*)say\\(''\\);(m\\.className='eg-msg';render\\(box,d\\);)", "g"),
      "$1/*plr3-pg*/function plr3Alt(box,v){var m=box.querySelector('.eg-msg'),k=/^([A-Z]{1,2}[0-9])([0-9])$/.exec(v),said=m?m.textContent:'';if(!m||!k||' B40 B48 B49 B50 B60 B61 B80 B95 B96 B97 B98 B99 ST55 WV15 WV16 WV98 WV99 DY10 DY11 DY12 DY13 DY14 CV13 CV36 SY14 SY15 SY16 SY17 SY18 SY19 SY20 SY21 SY22 SY23 SY24 SY25 '.indexOf(' '+v+' ')>=0)return;fetch('/price-guide/data?postcode='+encodeURIComponent(k[1])).then(function(x){return x.json()}).then(function(d){if(!d||d.error||m.textContent!==said)return;var alt=k[1]+' '+k[2],btn=document.createElement('button');m.textContent='There is no '+v+' postcode district in our area. Did you mean '+alt+'?';btn.type='button';btn.className='plr3-alt';btn.textContent='Show sold prices for '+k[1]+(d.name?' ('+d.name+')':'');btn.addEventListener('click',function(){var i=box.querySelector('input');if(i)i.value=alt;run(box,alt)});m.appendChild(btn)}).catch(function(){})}" +
      "$2eg-tiles'+(st===d.sec?'':' plr3-t2')+'$3><div><span>Middle price '$4+' ('+esc(d.name)+')'$5if(st===d.sec)$6" +
      "var plr3In=String(v).toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim(),plr3P=/^([A-Z]{1,2}[0-9][A-Z0-9]?) [0-9][A-Z]?$/.exec(plr3In),plr3Was=plr3P?plr3In:'';v=plr3P?plr3P[1]:plr3In.split(' ').join('');" +
      "$7if(d.error==='area')plr3Alt(box,v);$8say(plr3Was?'Showing sold prices for all of '+v+(d.name?' ('+d.name+')':'')+'. For prices near you, enter your full postcode.':'');$9"],
  );

  // forms-14, second part: the fee box on /fees and /sell wrote a negative sum as "£-1,450" (an auction sale of
  // £1,000: the price is below the fee). It now reads "-£1,450". The sum is in the page's own template, in these two
  // pages only. (A price of 0 already shows "Enter a price to see the figures." over the result.)
  const fee = [[/(gbp\(n\) \{ return )'£' \+ Math\.round\(n\)(\.toLocaleString\('en-GB'\); \})/g, "$1(Math.round(n) >= 0 ? '£' : '-£') + Math.abs(Math.round(n))$2"]];
  ffAddPage("/fees", fee);
  ffAddPage("/sell", fee);

  // forms-4, the /calculators hub: the hint under "Deposit" said "Usually 10%." with no word of the minimum that the
  // result row now shows. Plain page text, on this page only.
  ffAddPage("/calculators", [[/(<small>)Usually 10%(\. The conditions of sale for each lot confirm it<)/g, "$1Usually 10%, minimum £5,000$2"]]);
})();
// ---- Facts fix, round 4: wording, fee minimums and link targets (builder "ff-wording", 23 December 2026) ----
// The owner asked on 23 Dec 2026 to "keep searching for improvements"; nine reviewers searched the live site and a second
// reviewer re-tested every finding. These rules fix the confirmed text findings on main-site pages (ids in the comments,
// for example "wording-14"). Conventions as in rules.js and r3-core.js: every replacement puts back exactly the tags and
// quotes its pattern matched (a plain-text rule spells them out in both halves; a rule for the JSON copy of a bundler
// page is written in that copy's own form, quotes \" and "</" as "<\u002F"), so the JSON copy and JSON-LD stay valid;
// running the rules twice changes nothing.
// Speed: all are page rules except the first. Wherever it can be, a pattern is plain text only (lit() below), which the
// engine runs as a fast text search (about a tenth of the time of a pattern with groups on a 1 MB page); the few others
// start with plain text and keep their context in a lookahead or in a lookbehind placed after it.
// Pasted after rules.js, so FF_RULES and ffAddPage are in scope; everything else stays inside.
// Repair round (same day, after the independent check): (1) every page list is also registered for the same address
// with a slash on the end (page() below): 37 of these addresses answer 200 there with no redirect and were still
// serving the old text; (2) the two auction rows of the comparison table on /fees get their minimum fees.
// UNDO: delete this file. Nothing else refers to it.
;(() => {
  const X = "(?:\\\\u002F|\\/)"; // the "/" of a closing tag, plain or JSON-escaped
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // A page list goes to the address and to the same address with a slash on the end. Facts fix looks page rules up
  // by the exact path, and the main Worker answers 200 (no redirect) on "/our-promise/", "/instruct/", most
  // "/estate-agents-<town>/" and "/property-auction-<town>/" pages and a few more, with a copy of the page that holds
  // the same sentences. Where the slash form redirects (as "/fees/" and "/about/" do) the extra entry is never used.
  // Only this file's lists are shared: the slash copies differ from the main pages in other ways, so other files'
  // rules are not tested there.
  const page = (p, list) => { ffAddPage(p, list); if (p.length > 1 && !p.endsWith("/")) ffAddPage(p + "/", list); };
  const add = (paths, list) => paths.forEach((p) => page(p, list));
  const lit = (from, to) => [new RegExp(esc(from), "g"), to.replace(/\$/g, "$$$$")]; // plain text to plain text
  const J = (s) => s.replace(/"/g, '\\"').replace(/<\//g, "<\\u002F"); // the same HTML as it stands in the JSON copy
  const both = (from, to) => [lit(from, to), lit(J(from), J(to))]; // the plain HTML copy and the JSON copy
  const TOWNS = ["birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield",
    "newcastle-under-lyme", "nuneaton", "rugby", "solihull", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield",
    "tamworth", "walsall", "warwickshire", "west-bromwich", "wolverhampton"];

  // wording-14, links-13, a11y-20 (one fix): the logo drawing in the header and the footer carried a hidden block of
  // leftover data from the program that made the file (about 7,700 characters of base64 inside <metadata>, twice a page,
  // four times on bundler pages). Only that block goes; the drawing, its size and the link's name stay as they are.
  // Every page, so it is the one site-wide rule here: a plain text search for the opening tags, then one pass over the
  // base64 run (no backtracking: "<" is not in the class). It is put FIRST in FF_RULES (unshift, not push) on purpose:
  // every later rule then has 15,000 to 31,000 fewer characters to search, and base64 is slow ground for patterns.
  // Measured over the 202 saved pages: the whole Facts fix pass is about 0.2 ms a page quicker than without this file
  // when the rule runs first, and about 0.3 ms slower when it runs last. It touches nothing any other rule looks at.
  // Left in on purpose: the attribute xmlns:c2pa="http://c2pa.org/manifest" on the drawing's opening tag. It is 38
  // harmless characters that name no tool, and a second site-wide rule to remove it was measured at about 0.3 ms more
  // on every page view. So after a deploy search the source for "c2pa:manifest" or "<metadata", not for bare "c2pa".
  FF_RULES.unshift([new RegExp("<metadata><c2pa:manifest>[A-Za-z0-9+/=]+<" + X + "c2pa:manifest><" + X + "metadata>", "g"), ""]);

  // journeys-1: the home page's "Commercial sales" card and its "Value a commercial property" button opened the
  // home-selling page (1.2% fee, home valuation form). They now open the commercial page (2.4%, minimum £6,000) and its
  // appraisal form. Goes with journeys-v2 (page-lift, builder "pl-forms"), which makes /commercial#gf land on the form.
  page("/", [
    lit('<a class="hx-door" href="/sell?type=commercial#form">', '<a class="hx-door" href="/commercial">'),
    lit('<a class="hx-btn" href="/sell?type=commercial#form">', '<a class="hx-btn" href="/commercial#gf">'),
  ]);

  // wording-13: three photo boxes showed the designer's note ("photo: a probate lot we sold ...") on a striped grey
  // background until the photo script (/ae-media.js) put the real photo in, and for good with scripts off. One note
  // claimed a sale we have not made. The page holds each box twice. In the plain HTML copy (ends in a plain "</div>") the
  // note goes and the box is plain grey. In the JSON copy (ends in "<\u002Fdiv>") the note MUST stay, because the photo
  // script finds the box by that text after the page script has drawn the page; there the note only becomes invisible
  // (transparent text on the same plain grey) for the moment before the photo replaces it.
  const ph = (font, note) => {
    const box = (bg, colour, text, q, end) => "background:" + bg + ";display:flex;align-items:center;justify-content:center;font:" + font +
      " Menlo,Consolas,monospace;color:" + colour + ";text-align:center" + q + ">" + text + end;
    const stripes = "repeating-linear-gradient(135deg,#E6E9EC 0 10px,#D8DDE2 10px 20px)";
    return [
      lit(box(stripes, "#56606A", note, '"', "</div>"), box("#E6E9EC", "#56606A", "", '"', "</div>")),
      lit(box(stripes, "#56606A", note, '\\"', "<\\u002Fdiv>"), box("#E6E9EC", "transparent", note, '\\"', "<\\u002Fdiv>")),
    ];
  };
  page("/probate-property-auction", ph("12px/1.6", "photo: a probate lot we sold (1930s semi, Solihull), daylight, as found<br>alt: probate property sold at auction in Solihull")
    .concat(ph("12px", "photo of a typical probate lot, lazy")));
  page("/sell", ph("12px/1.6", "photo: our valuer with a seller at the kitchen table, daylight"));

  // others-25, others-v1: the fee summary box left out the minimum fees (the same box was corrected on the guides in
  // round 3, r3-guides.js). Auction sellers: 1.5% with a £2,100 minimum; conditional buyers: 3.6% with a £6,000 minimum.
  // A sentence that already has its minimum does not match again.
  add(["/register", "/buy", "/about", "/auctions", "/estate-agency", "/instruct", "/landlords-and-investors", "/our-promise"]
    .concat(TOWNS.map((t) => "/estate-agents-" + t), TOWNS.map((t) => "/property-auction-" + t)), [
    [/Sellers: £350 entry fee, then 1\.5% on completion \(traditional\)/g, "Sellers: £350 entry fee, then 1.5% (minimum £2,100) on completion (traditional)"],
    [/, or a 3\.6% reservation fee, plus a £235 admin fee/g, ", or a 3.6% reservation fee (minimum £6,000), plus a £235 admin fee"],
  ]);
  // the same seller sentence in the tick list near the top of /auctions
  page("/auctions", [lit("<span>£350 entry fee, then 1.5% on completion (traditional), or a £350 entry fee only", "<span>£350 entry fee, then 1.5% (minimum £2,100) on completion (traditional), or a £350 entry fee only")]);
  // /fees, the note under the worked examples (both copies; the sentence holds no tags or quotes)
  page("/fees", [[/or a 3\.6% reservation fee on a conditional lot, plus a £235 admin fee/g, "or a 3.6% reservation fee (minimum £6,000) on a conditional lot, plus a £235 admin fee"]]);
  // /fees, the two auction rows of the comparison table "How that compares" (found by the checker: the same omission
  // in table cells, which hold no tags or quotes, so one plain rule covers both copies of the page)
  page("/fees", [
    lit("then 1.5% (traditional), or a £350 entry fee only (conditional)", "then 1.5%, minimum £2,100 (traditional), or a £350 entry fee only (conditional)"),
    lit("£2,400, or 3.6% if conditional, plus £235 admin fee", "£2,400, or 3.6% (minimum £6,000) if conditional, plus £235 admin fee"),
  ]);

  // wording-3: the reservation fee was still called "non-refundable" in two sentences, while /auction-terms and the
  // guides say when it is returned. The word goes; nothing is added (the page's own "Cons" lists already say when the
  // fee is lost, and the refund policy itself is an open question for the owner). The timeline block is not touched.
  page("/traditional-or-conditional-auction", [
    [/pays a non-refundable reservation fee on top of the price and has 28 days to exchange/g, "pays a reservation fee on top of the price and has 28 days to exchange"],
    [/has paid a non-refundable reservation fee and must exchange within 28 days/g, "has paid a reservation fee and must exchange within 28 days"],
  ]);

  // wording-5: /legal had the heading "Regulation and memberships" over one line about identity checks, and its
  // description promised "regulation, redress". No regulator, redress scheme or membership can be named yet. When they
  // exist, add their lines to the page and take these three rules out.
  page("/legal", [
    lit('<h2 id="l2">Regulation and memberships</h2>', '<h2 id="l2">Anti-money laundering checks</h2>'),
    lit('<a href="#l2">Regulation and memberships</a>', '<a href="#l2">Anti-money laundering checks</a>'),
    [/registered details, regulation, redress and our legal policies\./g, "registered details, identity checks and our legal policies."],
  ]);

  // wording-6: commercial portals in the agreed form ("We use ..., including ..."), as on /how-we-market-commercial.
  page("/commercial", [[/Advertised on CoStar and NovaLoca to occupiers, investors and developers/g,
    "We use the commercial property portals, including CoStar and NovaLoca, to reach occupiers, investors and developers"]]);
  page("/faq", [[/We advertise commercial property on CoStar and NovaLoca\./g, "We use the commercial property portals, including CoStar and NovaLoca."]]);

  // wording-9: our second kind of auction is "conditional", not "modern"; a sale through our estate agency is an
  // "open-market sale", not a "traditional sale" (traditional is the name of our other auction).
  page("/guides/how-to-sell-a-property-fast", [
    lit("<td>Modern auction</td>", "<td>Conditional auction</td>"),
    [/Traditional auction, modern auction, a priced-to-sell/g, "Traditional auction, conditional auction, a priced-to-sell"],
  ]);
  page("/guides/residential-and-buy-to-let-mortgages", [[/Options: a modern method lot with 56 days, bridging then refinance,/g,
    "Options: a conditional auction lot with about 8 weeks to complete, bridging then refinance,"]]);
  page("/guides/pre-auction-offers-and-unsold-lots", [[/switch to a traditional sale through our agency at 1\.2%\./g,
    "switch to an open-market sale through our estate agency at 1.2%."]]);
  page("/guides/selling-a-house-with-structural-problems", [[/Why traditional sales fail and auction works/g, "Why open-market sales can fail and auction works"]]);

  // wording-10: /fees gave two dates for the other firms' figures (October 2026 under the table, 22 December 2026 under
  // the chart). The table's line no longer carries a date; the chart's dated line stays.
  page("/fees", [[/Comparison figures are the published ranges we found in October 2026\./g, "Comparison figures are typical published ranges."]]);

  // wording-12: four sentences read as if we already run auctions regularly; our first auction is around mid 2027.
  page("/probate-property-auction", [
    [/starting early routinely saves executors three months\./g, "starting early can save executors up to three months."],
    [/In practice this means we take instructions from the executors named in the will, run the full campaign and sell at auction while/g,
      "In practice this means we can take instructions from the executors named in the will, run the full campaign and hold the auction while"],
    // forms-v3: the side form is a probate appraisal (heading and small print say so); its button said "valuation".
    lit(">Request my free valuation<", ">Request my free appraisal<"),
  ]);
  page("/property-auction-solihull", [
    [/The Solihull stock that does particularly well at auction is/g, "The Solihull property that tends to suit auction is"],
    [/so competition on the day tends to be wider than in purely investor areas\./g, "so we expect wider competition than in purely investor areas."],
    // links-8 (a): "Knowle and Dorridge" among the nearby-area links opened the Solihull agents page.
  ].concat(both('<a href="/estate-agents-solihull" style="border:1.5px solid #1E2328;border-radius:0;padding:9px 16px">Knowle and Dorridge</a>',
    '<a href="/estate-agents-knowle-and-dorridge" style="border:1.5px solid #1E2328;border-radius:0;padding:9px 16px">Knowle and Dorridge</a>')));

  // forms-3: step 2 of the instant valuation said "Your estimate is ready" before the site had looked for one (the
  // figure is only asked for after the details are sent, and some postcodes get none). Wording only; the form asks for
  // the same things as before. The last sentence matches the page's own message when there is no instant figure.
  page("/instant-valuation", [
    lit("<h3>Your estimate is ready</h3>", "<h3>Nearly there</h3>"),
    [/Tell us who it is for and we will show it straight away\./g,
      "Tell us who it is for. If enough homes like yours have sold nearby, we show your estimate straight away. If not, we work your valuation out by hand within 72 hours."],
  ]);

  // links-4: "Ask for a free appraisal" in the side box opened /register on the buyer's tab; the page has its own
  // valuation form (#gf) lower down. Only when that form is on the page (the lookahead), and only the side box link
  // (class "btn block"): the hidden bottom band's link must keep href="/register", which is what hides it.
  page("/developers-and-land", [[/\/register(?=">Ask for a free appraisal<\/a>[\s\S]{0,40000}?id="gf")(?<=<a class="btn block" href="\/register)/g, "#gf"]]);

  // links-6: on seven tool pages the breadcrumb in the structured data was named "Sold prices by postcode" (copied from
  // the price guide). Each gets the name of its own visible breadcrumb. /price-guide keeps the name: it is right there.
  const CRUMB = {
    "/calculators/stamp-duty-calculator": "Stamp duty calculator", "/calculators/auction-buying-costs": "Auction buying costs",
    "/calculators/auction-or-estate-agent": "Auction or estate agent", "/calculators/cost-of-selling-a-house": "Cost of selling a house",
    "/calculators/rental-yield-calculator": "Rental yield calculator", "/instant-valuation": "Instant online valuation",
    "/which-route": "Estate agency or auction?",
  };
  for (const p of Object.keys(CRUMB)) {
    const item = '","item":"https://assuredestates.co.uk' + p + '"';
    page(p, [lit('"name":"Sold prices by postcode' + item, '"name":"' + CRUMB[p] + item)]);
  }

  // links-8 (b), (c): a link named after one calculator opened the list of calculators; the route quiz is a one-minute check.
  page("/which-route", [lit('<a href="/calculators">auction or estate agency calculator</a>', '<a href="/calculators/auction-or-estate-agent">auction or estate agency calculator</a>')]);
  page("/calculators/auction-or-estate-agent", [[/Which route suits your property\? A two-minute check/g, "Which route suits your property? A one-minute check"]]);

  // journeys-16: on the example lot "Register your interest" opened the top of /auctions, not the form "Hear about our
  // first auction" (#gf), and "Ask a question" opened the visitor's email program. Both copies of the page.
  page("/lot-14-32-lode-lane-solihull", [
    [/\/auctions(?=\\?" style=\\?"[^"\\]{0,200}\\?">Register your interest<)(?<=<a href=\\?"\/auctions)/g, "/auctions#gf"],
    [/mailto:enquiries@assuredestates\.co\.uk(?=\\?" style=\\?"[^"\\]{0,200}\\?">Ask a question<)(?<=<a href=\\?"mailto:enquiries@assuredestates\.co\.uk)/g, "/contact#enquiry"],
  ]);
})();
// ---- Facts fix, round 5: the owner's answers 4, 5 and 9 on main-site pages (stream "own-auction", 23 December 2026) ----
// On 23 Dec 2026 the owner answered the 15 open website questions. This file applies three of them:
//   4. "A working day is Monday to Friday, not counting bank holidays": said once on /auction-terms, beside the first
//      deadline that depends on a working day (the rest of the deposit by 12 noon on the next working day).
//   5. An auction seller gets a report on their lot by email every Monday and no Friday update (the Friday update is
//      the estate agency service and stays on the estate agency pages). The 19 /property-auction-<place> pages and
//      /property-auction-solihull promised a Friday update; they now say Monday, as /how-we-market-auction does.
//   9. A reserve can be up to 10% above a single guide price and no higher than the top of a guide range.
//      /terms-of-business said the guide "must not be below the reserve"; it now says what /auction-terms says.
//      /guides/guide-price-vs-reserve-price gave the 10% from the other side in one list item; it now matches too.
// Page rules only (ffAddPage), plain text to plain text: no tag, quote or backslash is added or removed, so the rules
// are safe in the JSON copy of /property-auction-solihull (one sentence, two copies, both change). None of the
// sentences is in a <title>, a meta tag or JSON-LD. Running the rules twice changes nothing: each old sentence is gone
// after the first run, and the /auction-terms rule needs "</li>" straight after "working day.".
// Pasted after every r4-*.js file. UNDO: delete this file. Nothing else refers to it.
;(() => {
  // The place pages also answer 200 on the address with a slash on the end (a copy with the same sentence), and Facts
  // fix looks page rules up by the exact path, so each list goes to both addresses (as r4-wording.js does).
  const page = (p, list) => { ffAddPage(p, list); ffAddPage(p + "/", list); };

  // Answer 5: the 19 place pages (step "We prepare the lot"). One match a page.
  const PLACES = ["birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield",
    "newcastle-under-lyme", "nuneaton", "rugby", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield",
    "tamworth", "walsall", "warwickshire", "west-bromwich", "wolverhampton"];
  const monday = [[/One named person looks after your sale, with an update every Friday\./g,
    "One named person looks after your sale, with a report on your lot every Monday."]];
  PLACES.forEach((t) => page("/property-auction-" + t, monday));
  // Answer 5: /property-auction-solihull, the list "What every Solihull seller gets" (HTML copy and JSON copy: 2 matches).
  // "Sale Assurance Manager" is a job title used nowhere else on the site; the rest of the site says "one named person".
  page("/property-auction-solihull", [[/One named Sale Assurance Manager and a Friday update until completion/g,
    "One named person and a report on your lot every Monday"]]);

  // Answer 4: /auction-terms, "If you win". One match (the sentence ends its list item).
  ffAddPage("/auction-terms", [[/(by 12 noon on the next working day\.)(<\/li>)/g,
    "$1 A working day is Monday to Friday, not counting bank holidays.$2"]]);

  // Answer 9: /terms-of-business, "Reserve price". One match. Same limits and same words as /auction-terms.
  ffAddPage("/terms-of-business", [[/The guide price is set with you and must not be below the reserve\./g,
    "The guide price is set with you. The reserve must not be more than 10% above a single-figure guide price, or above the top of a guide range."]]);

  // Answer 9 (added after the check): /guides/guide-price-vs-reserve-price, section "The reserve price". One match (a
  // list item; not in JSON-LD or a meta tag). The page's answer box already gives the limit the owner chose (r3-guides.js);
  // this line gave it from the other side ("10% below the reserve"), which is a different figure (a £180,000 guide would
  // allow a £200,000 reserve, not £198,000) and left out the range. The address with a slash redirects, so one address.
  ffAddPage("/guides/guide-price-vs-reserve-price", [[/Under industry rules, a single-figure guide must be no more than 10% below the reserve\./g,
    "Under industry rules, the reserve can be no more than 10% above a single-figure guide, and no higher than the top of a guide range."]]);
})();
// ---- Facts fix, round 5: the owner's answers 1 and 15 on main-Worker pages (stream "own-length", 23 December 2026) ----
// Answer 1 (how long an auction sale takes): "Usually eight to ten weeks from instruction to money in the bank: four to
// six weeks of marketing, then completion about 28 days after the auction." The "about five weeks" headings on the probate
// and Solihull auction pages change to match, and marketing is "four to six weeks" everywhere (never "about four weeks").
// Answer 15 (/probate-property-auction): "Typical estate agent route" becomes "Typical open-market sale", and "About 1 in 3
// sales fall through" becomes "About 1 in 4 agreed sales fall through", with the source named.
// Pasted after every r3-*.js and r4-*.js file, so these rules see the page after those rules ran. Every replacement keeps
// the tags and quotes it matched (they are captured, or the matched text has none), so the rules are safe in the JSON copy
// of the two bundler pages (quotes \" and "</" as "<\u002F"). Running them twice changes nothing.
//
// TWO GROUPS. Group A is safe to go live on its own. Group B changes text that the chart thread's file
// site-blocks/chart-lift/parts/towns.js reads and checks before it draws the probate timeline and the Solihull timeline
// (CL_TW_PROBATE_LIST, clTwProbate, clTwSolihull): group B goes live TOGETHER with the matching change to towns.js, or the
// drawings disappear (Solihull timeline, probate timeline) or disagree with the words beside them (probate labels).
// The leading ";" keeps this file safe whatever the file pasted before it ends with.
;(() => {
  // As in r4-wording.js, each page rule is also registered for the trailing-slash form of the address. Today these four
  // pages redirect from the slash form (308), so the extra entry is not used; it costs nothing.
  const page = (p, list) => { ffAddPage(p, list); ffAddPage(p + "/", list); };

  // ================= Group A: safe on its own =================
  // /property-auction-staffordshire: the answer under "How does selling a house at auction work?" said "about four weeks"
  // against the page's own tile "4 to 6 weeks of marketing before the auction". 1 place.
  page("/property-auction-staffordshire", [
    [/the lot is marketed for about four weeks, and buyers bid online/g, "the lot is marketed for four to six weeks, and buyers bid online"],
  ]);
  // /guides/how-a-property-auction-works-solihull: the worked example said "about four weeks" of marketing and "roughly two
  // months from first call to money in the bank" (the same page's step says "four to six weeks"). 1 place.
  page("/guides/how-a-property-auction-works-solihull", [
    [/sold at auction about four weeks later and completed 28 days after bidding ended: roughly two months from first call to money in the bank\./g,
      "sold at auction four to six weeks later and completed 28 days after bidding ended: eight to ten weeks from instruction to money in the bank."],
  ]);
  // /probate-property-auction: the heading (HTML copy and JSON copy) and the JSON copy's og:title promised "about five
  // weeks". 3 places. Step 3 is "Four to six weeks of marketing." again (r3-core.js core#19 set "About four weeks of
  // marketing." before the owner's answer; this rule runs after it and puts the answer's wording back). 2 places.
  page("/probate-property-auction", [
    [/sell an inherited home in about five weeks/g, "sell an inherited home in about eight to ten weeks"],
    [/About four weeks of marketing\./g, "Four to six weeks of marketing."],
  ]);
  // /property-auction-solihull: the meta description and og:description (2 + 2 places) and the line under the heading
  // (1 + 1 places) promised "about five weeks".
  page("/property-auction-solihull", [
    [/Sell or buy at auction in Solihull in about five weeks, or sell/g, "Sell or buy at auction in Solihull in about eight to ten weeks, or sell"],
    [/Sell or buy in about five weeks, with the fee on the page,/g, "Sell or buy in about eight to ten weeks, with the fee on the page,"],
  ]);

  // /traditional-or-conditional-auction (added after the check): "so the whole sale usually takes about 8 weeks" is counted
  // from the auction (the page's own answer under "Which is quicker?" says "about 8 weeks from the auction"), but read
  // beside "eight to ten weeks from instruction" it looked like a quicker promise. The words now say where the count
  // starts. 1 place; not in the page's structured data.
  page("/traditional-or-conditional-auction", [
    [/so the whole sale usually takes about 8 weeks\./g, "so a conditional sale usually takes about 8 weeks from the auction."],
  ]);

  // ================= Group B: together with towns.js (chart-lift) =================
  // /property-auction-solihull: "From instruction to exchange is typically five weeks ..." becomes the owner's timetable.
  // 1 + 1 places. towns.js line 741 reads this sentence: without it the "five weeks" timeline is not drawn (the cost
  // drawing further down the page is not affected).
  page("/property-auction-solihull", [
    [/From instruction to exchange is typically five weeks for a traditional auction, with completion 28 days later\./g,
      "A traditional auction sale usually takes eight to ten weeks from instruction to money in the bank: four to six weeks of marketing, then completion about 28 days after the auction."],
  ]);
  // /probate-property-auction, answer 15: the comparison card's title and its last line. 1 + 1 places each. Each pattern
  // is plain text with no groups (fast on a 1 MB page), one for the HTML copy and one for the JSON copy, and ends with the
  // card's own closing tag, which it puts back as it found it, so it cannot match a drawing. towns.js
  // lines 657 to 662 check the old last line (no timeline is drawn without it) and lines 667, 670, 676 and 679 draw the old
  // title and the old "1 in 3" note.
  page("/probate-property-auction", [
    [/Typical estate agent route<\/div>/g, "Typical open-market sale</div>"],
    [/Typical estate agent route<\\u002Fdiv>/g, "Typical open-market sale<\\u002Fdiv>"],
    [/About 1 in 3 sales fall through, and you start again<\/li>/g,
      "About 1 in 4 agreed sales fall through, and you start again (Quickmovenow figures for 2025: 26% of agreed sales fell through before completion)</li>"],
    [/About 1 in 3 sales fall through, and you start again<\\u002Fli>/g,
      "About 1 in 4 agreed sales fall through, and you start again (Quickmovenow figures for 2025: 26% of agreed sales fell through before completion)<\\u002Fli>"],
  ]);
  // /probate-property-auction, answer 1 (added after the check): the "Auction with us" week list gave three weeks of
  // marketing (weeks 2 to 5) under a step that says "Four to six weeks of marketing." It becomes weeks 2 to 6, the auction
  // in week 6 and completion in week 10: four weeks of marketing and ten weeks in all, inside the owner's answer.
  // 1 + 1 places each. Each pattern ends with the list item's own closing tag, so it cannot match the drawing's labels
  // (those end with a quote or run on as "... on the day. Week 9: ..."). towns.js lines 657 and 658 check the three old
  // lines (no timeline is drawn without them) and lines 667 and 671 to 675 draw the old weeks.
  page("/probate-property-auction", [
    [/Weeks 2 to 5: marketing and two viewings<\/li>/g, "Weeks 2 to 6: marketing and two viewings</li>"],
    [/Weeks 2 to 5: marketing and two viewings<\\u002Fli>/g, "Weeks 2 to 6: marketing and two viewings<\\u002Fli>"],
    [/Week 5: auction, exchange on the day<\/li>/g, "Week 6: auction, exchange on the day</li>"],
    [/Week 5: auction, exchange on the day<\\u002Fli>/g, "Week 6: auction, exchange on the day<\\u002Fli>"],
    [/Week 9: completion, funds to the estate<\/li>/g, "Week 10: completion, funds to the estate</li>"],
    [/Week 9: completion, funds to the estate<\\u002Fli>/g, "Week 10: completion, funds to the estate<\\u002Fli>"],
  ]);
})();
// ---- Facts fix, round 5: "no sale, no fee" and the £360 withdrawal fee (builder "own-nsnf", 23 December 2026) ----
// The owner's answer 8 (23 Dec 2026): add "(£360 only if you withdraw in the first 12 weeks)" beside the FIRST mention of
// "no sale, no fee" on each page. The estate agency agreement is 12 weeks' sole agency; a seller who takes the home off the
// market in those 12 weeks pays a £360 withdrawal fee (published on /fees).
// One rule for every main-site HTML page. It adds the words ONCE a page, straight after the first mention that
//   - sits in running text in the page body: a paragraph, a list item, a FAQ answer, the "example" note in a guide, or a
//     line of the side column's fee box (set FEEBOX to false to leave the fee box alone);
//   - is not a heading, link, button, table cell, glossary term, menu, header or footer line, a bare fact tile
//     ("<li>No sale, no fee</li>") or a tile's bold title ("<b>No sale, no fee</b><span>...");
//   - is about an estate agency sale of a home (never an auction sale and never commercial property, whose agreement runs
//     for 26 weeks).
// It never touches <head> (title, meta, og tags), JSON-LD, any attribute (alt text) or any script. If the passage of that
// first mention already gives the £360, the page is left alone. A page that already holds the words is left alone, so
// running the rule twice changes nothing. A bold lead-in keeps its bold and the full stop moves behind the bracket:
// "<b>No sale, no fee.</b> If ..." becomes "<b>No sale, no fee</b> (£360 only ...). If ...".
// Bundler pages: when the chosen passage has a twin in the page's JSON copy (quotes \" and "</" as "<\u002F"), the twin
// gets the same words at the same place. (No live page needs this today: /fees already gives the £360 in the passage and
// /sell has its own rule below.)
// Cost: ffRun skips the rule when the page has no " no fee" (one plain text search, like any other rule). Otherwise the
// pattern hands the whole page to the function, which bails out at once when the page already holds the words, and
// else walks the mentions in the body with plain text searches until it has chosen one (it reads at most 8,000
// characters before a candidate). The words hold no quote, backslash or tag.
// The leading ";" keeps this file safe whatever the file pasted before it ends with.
;(() => {
  const WORDS = " (£360 only if you withdraw in the first 12 weeks)";
  const MARK = "£360 only if you withdraw";
  const FEEBOX = true; // false: never add the words in the side column's fee box
  const INLINE = { b: 1, strong: 1, em: 1, i: 1, span: 1, u: 1, small: 1, mark: 1, abbr: 1 };
  const VOID = { br: 1, img: 1, input: 1, meta: 1, link: 1, hr: 1, path: 1, circle: 1, rect: 1, line: 1, polyline: 1, polygon: 1, ellipse: 1, source: 1, wbr: 1, use: 1, stop: 1, col: 1 };
  const FURNITURE = { a: 1, button: 1, h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1, summary: 1, label: 1, th: 1, td: 1, dt: 1, nav: 1, header: 1, footer: 1, figcaption: 1, caption: 1, select: 1, option: 1, textarea: 1, svg: 1, legend: 1, form: 1, style: 1, template: 1, noscript: 1 };
  // Is position i inside a <name> element? Looks forward only (the next closing tag comes before the next opening one).
  const inside = (s, i, name) => { const c = s.indexOf("</" + name, i); if (c === -1) return false; const o = s.indexOf("<" + name, i); return o === -1 || c < o; };
  const plain = (h) => h.replace(/<[^>]*>/g, " ").replace(/&nbsp;|\s+/g, " ").trim();

  // What a mention is: [start, end] of its passage = the place for the words, 0 = not a place (look at the next
  // mention), -1 = the passage already gives the £360 (leave the whole page alone).
  function judge(s, i, len, bodyAt) {
    const lo = Math.max(bodyAt, i - 8000);
    const seg = s.slice(lo, i);
    if (seg.lastIndexOf("<script") > seg.lastIndexOf("</script") || inside(s, i, "script")) return 0; // scripts, JSON-LD, the JSON copy
    if (seg.lastIndexOf("<") > seg.lastIndexOf(">")) return 0; // inside a tag: an attribute
    const st = [];
    const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
    // The window may start inside a script or a style: begin after its end. Script and style text is never read as tags.
    for (const raw of ["script", "style"]) {
      const c = seg.indexOf("</" + raw), o = seg.indexOf("<" + raw);
      if (c !== -1 && (o === -1 || c < o) && c > re.lastIndex) re.lastIndex = c;
    }
    let m;
    while ((m = re.exec(seg))) {
      const n = m[2].toLowerCase();
      if (!m[1] && (n === "script" || n === "style")) {
        const c = seg.indexOf("</" + n, re.lastIndex);
        if (c === -1) return 0;
        re.lastIndex = c;
        continue;
      }
      if (VOID[n] || m[0].charAt(m[0].length - 2) === "/") continue;
      if (!m[1]) st.push({ n, tag: m[0], end: lo + m.index + m[0].length });
      else for (let k = st.length - 1; k >= 0; k--) if (st[k].n === n) { st.length = k; break; }
    }
    let blk = null, bi = -1, bold = false;
    for (let k = st.length - 1; k >= 0; k--) {
      const n = st[k].n;
      if (FURNITURE[n]) return 0;
      if (!blk && !INLINE[n]) { blk = st[k]; bi = k; }
      if (!blk && (n === "b" || n === "strong")) bold = true;
    }
    if (!blk) return 0;
    if (blk.n === "div") {
      const own = /class="example"/.test(blk.tag);
      const fee = FEEBOX && bi > 0 && st[bi - 1].n === "div" && /class="feebox"/.test(st[bi - 1].tag);
      if (!own && !fee) return 0;
    } else if (blk.n !== "p" && blk.n !== "li" && blk.n !== "dd" && blk.n !== "blockquote") return 0;
    if (inside(s, i, "footer")) return 0; // (header, nav, button and link ancestors are caught above)
    let end = s.indexOf("</" + blk.n + ">", i);
    if (end === -1 || end - i > 4000) return 0;
    const after = s.slice(i + len, end);
    if (bold) {
      // A bold lead-in ("<b>No sale, no fee.</b> If we don't ...") is running text; a tile's bold title is not.
      const b = /^\.?<\/(?:b|strong)>\s*/.exec(after);
      if (!b) return 0;
      const rest = after.slice(b[0].length);
      if (!rest || rest.charAt(0) === "<") return 0;
    }
    const text = plain(s.slice(blk.end, end));
    if (!/[.!?](?: |$)/.test(text)) return 0; // no sentence: a tile, a badge or a fact line
    if (/£360|&pound;360/.test(text)) return -1;
    const low = text.toLowerCase();
    if (/2\.4%|26.weeks?|£6,000/.test(low) || (low.indexOf("commercial") !== -1 && !/\bhomes?\b/.test(low))) return 0; // commercial property
    const at = low.indexOf(s.substr(i, len).toLowerCase());
    const from = Math.max(low.lastIndexOf(". ", at), low.lastIndexOf("? ", at), low.lastIndexOf("! ", at)) + 1;
    let to = low.indexOf(". ", at); if (to === -1) to = low.length;
    const sent = low.slice(from, to);
    if (/auction|\blots?\b|\bbid/.test(sent) && !/agency|open market|1\.2%/.test(sent)) return 0; // an auction sale
    return [blk.end, end]; // the place: where its passage starts and ends
  }

  // The whole page comes in as one match; the words go in at most once in the page markup (and once in a bundler
  // page's JSON template). Everything is found with plain text searches, and the search stops at the chosen mention.
  function addWords(s) {
    const top = s.slice(0, 300).toLowerCase();
    if (top.indexOf("<!doctype html") === -1 && top.indexOf("<html") === -1) return s; // scripts and text files
    if (s.indexOf(MARK) !== -1) return s;
    const bodyAt = s.indexOf("</head>");
    if (bodyAt === -1) return s;
    const headerEnd = s.indexOf("</header>", bodyAt);
    // Two plain searches, one for each spelling, walked together in page order (long search texts are the quick ones).
    let a = s.indexOf("sale, no fee", bodyAt), b = s.indexOf("sale no fee", bodyAt);
    while (a !== -1 || b !== -1) {
      const comma = b === -1 || (a !== -1 && a < b);
      const j = comma ? a : b;
      if (comma) a = s.indexOf("sale, no fee", a + 1); else b = s.indexOf("sale no fee", b + 1);
      const i = j - 3, len = comma ? 15 : 14;
      if (s.charCodeAt(i + 1) !== 111 || s.charCodeAt(i + 2) !== 32 || (s.charCodeAt(i) !== 78 && s.charCodeAt(i) !== 110)) continue; // "No " or "no "
      if (i < headerEnd) continue; // the site header and its menus
      const v = judge(s, i, len, bodyAt);
      if (v === -1) return s;
      if (!v) continue;
      // "<b>No sale, no fee.</b> If" becomes "<b>No sale, no fee</b> (words). If"; plain text gets the words at once.
      const put = (h, at) => {
        const c = /^(\.?)(<(?:\\u002F|\/)(?:b|strong)>)/.exec(h.substr(at + len, 16));
        return c ? h.slice(0, at + len) + c[2] + WORDS + c[1] + h.slice(at + len + c[0].length) : h.slice(0, at + len) + WORDS + h.slice(at + len);
      };
      let out = put(s, i);
      // Bundler pages: the same passage in the JSON template gets the same words at the same place.
      const tpl = s.slice(0, 4000).indexOf("__bundler") === -1 ? -1 : out.indexOf('<script type="__bundler/template">', i);
      if (tpl !== -1) {
        // The twin is found by the passage's own text: up to 80 characters before the mention and 60 after it.
        const esc = (h) => h.replace(/"/g, '\\"').replace(/<\//g, "<\\u002F").replace(/\n/g, "\\n").replace(/\t/g, "\\t");
        const pre = s.slice(Math.max(v[0], i - 80), i), post = s.slice(i, Math.min(v[1], i + len + 60));
        if ((pre + post).indexOf("\\") === -1) {
          const at = out.indexOf(esc(pre) + esc(post), tpl);
          if (at !== -1 && at < out.indexOf("</script", tpl)) out = put(out, at + esc(pre).length);
        }
      }
      return out;
    }
    return s;
  }

  // The pattern takes the whole page so that the function can pick the place; ffRun runs it only when the page holds
  // " no fee" (the third item is the rule's needle, given by hand because the pattern has no literal of its own).
  FF_RULES.push([/^[\s\S]+$/, (all) => { try { return addWords(all); } catch (e) { return all; } }, " no fee"]);

  // /sell: the first mention in running text is the fee note under the "what you keep" calculator, which the page's
  // own script writes from this string (the mention above it sits in a button and is left alone).
  ffAddPage("/sell", [
    [/(included\. No sale, no fee)(, on a 12-week agreement\.)/g, "$1 (£360 only if you withdraw in the first 12 weeks)$2"],
  ]);
})();
// ---- Facts fix, round 5: the owner's answers 3, 6, 10 and 14 on main-site pages (builder "own-pages", 23 December 2026) ----
// On 23 Dec 2026 the owner answered the open website questions. This file applies four of the answers:
//   3.  People hear back within one working day, everywhere (never "the same day").
//   6.  The instant valuation says at the start that it asks for contact details.
//   10. Drone photos and video tours on estate agency sales are priced per property; /fees says the price comes first.
//   14. /accessibility: the line about films without captions goes, and the page's date is brought up to date.
// Conventions as in rules.js, r3-core.js and r4-wording.js: page rules only; every pattern is plain text (a fast text
// search); no replacement adds a quote, a backslash or a tag; running the rules twice changes nothing.
// Pasted after every r4-*.js file, so these rules see the page after those rules (and the rules in rules.js) have run:
// the /our-promise heading is matched as rules.js leaves it ("Hear back the same day").
// UNDO: delete this file. Nothing else refers to it.
;(() => {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const lit = (from, to) => [new RegExp(esc(from), "g"), to.replace(/\$/g, "$$$$")]; // plain text to plain text
  // The address and the same address with a slash on the end: "/our-promise/" and "/accessibility/" answer 200 with a
  // copy of the page (no redirect). "/fees/" and "/instant-valuation/" redirect, so their extra entry is never used.
  const page = (p, list) => { ffAddPage(p, list); ffAddPage(p + "/", list); };

  // Answer 3: promise 8 on /our-promise. The heading is matched without its tags on purpose: the "At a glance" map
  // that Chart lift draws on this page copies each promise heading into a link, and if that map is ever built before
  // Facts fix runs, the copy changes with the heading. (Today the map reads the heading after this rule.)
  // The third rule is the sentence that follows: "the next morning we are open" was a faster promise than one working
  // day, and would have read oddly after it. It now only says when the working day starts. Take that one rule out to
  // keep the old sentence.
  page("/our-promise", [
    lit("Hear back the same day", "Hear back within one working day"),
    // "/our-promise/" (slash on the end) still has the older heading: the rule in rules.js is for "/our-promise" only.
    lit("<b>A reply the same day</b>", "<b>Hear back within one working day</b>"),
    lit("Monday to Saturday, and you hear back the same day.", "Monday to Saturday, and you hear back within one working day."),
    lit("Get in touch in the evening or on a Sunday and you hear back the next morning we are open.",
      "Get in touch in the evening or on a Sunday and the working day starts when we next open."),
  ]);

  // Answer 6: the opening paragraph of the instant valuation says what is asked for before the figure is shown.
  // After the rule the text "near you. Then book" is no longer on the page, so it cannot match again.
  page("/instant-valuation", [
    lit("worked out from real sold prices near you. Then book a free valuation visit",
      "worked out from real sold prices near you. We ask for your name, phone number and email before we show the figure. Then book a free valuation visit"),
  ]);

  // Answer 10: /fees lists the optional extras in one place only, the answer to "What optional extras can I pay for?"
  // (a line of text inside the page's own fee-questions script; it is not in the JSON copy of the page and not in
  // JSON-LD). One sentence is added after the sellers' list. Chart lift reads none of this text.
  page("/fees", [
    lit("for an empty property at £60 a month. Buyers can set their own automatic maximum bid",
      "for an empty property at £60 a month. For estate agency sales, drone photos and video tours are priced per property, and we give you the price before anything is booked. Buyers can set their own automatic maximum bid"),
  ]);
  // Answer 10, second place. Found on 23 Dec 2026: that script's list does NOT reach the visitor. The page draws itself
  // again from its JSON copy after the script has run, and the five questions of the page's own list come back (seen in
  // seven loads out of seven, phone and computer). So the same fact also goes into the answer a visitor can open, "Are
  // there other charges for the legal pack, marketing or withdrawing?", straight after its sentence about the open
  // market. Two copies, the plain HTML and the JSON copy (quotes \"); each is matched from the end of its opening <p>
  // tag, so the third copy of the sentence, inside the script above, is left alone and never says it twice.
  // To keep answer 10 to the script's list only, take this block out.
  const OPEN = "On the open market, marketing and photography are included and there is no fee if your home doesn't sell.";
  const DRONE = " Drone photos and video tours are optional extras, priced per property, and we give you the price before anything is booked.";
  page("/fees", [
    lit('max-width:560px">' + OPEN + " If you take it off the market", 'max-width:560px">' + OPEN + DRONE + " If you take it off the market"),
    lit('max-width:560px\\">' + OPEN + " If you take it off the market", 'max-width:560px\\">' + OPEN + DRONE + " If you take it off the market"),
  ]);

  // Answer 14: /accessibility. The list item goes with the line break before it, so the list keeps one item a line.
  // The date changes where a visitor reads it and in the page's own structured data (dateModified), which gave the
  // same date; the news links in the header that hold "13 December" are not touched.
  page("/accessibility", [
    lit("\n<li>Some of the short films on the site do not have captions yet. Nothing on a page depends on them.</li>", ""),
    lit("<span>Updated 13 December 2026</span>", "<span>Updated 23 December 2026</span>"),
    lit('"dateModified":"2026-12-13"', '"dateModified":"2026-12-23"'),
  ]);
  // Answer 3's house rule (no "we reply"), found by the checker: "/accessibility/" (slash on the end) still says "We
  // will reply" twice, because the round 3 rules that took it out (r3-core.js, core#18) are for "/accessibility" only.
  // Same new wording as r3-core.js. On "/accessibility" these two match nothing: the round 3 rules have already run.
  // If Facts fix later looks up page rules without the slash on the end, these two rules do nothing and can go.
  page("/accessibility", [
    lit("If you find something that does not work for you, please tell us which page it was on and what you were trying to do. We will reply, and we will put it right as quickly as we can.",
      "If you find something that does not work for you, call 0121 815 0208 or message us on WhatsApp and tell us which page it was on and what you were trying to do. We will put it right as quickly as we can."),
    lit("Message us on WhatsApp and we will reply.", "Call 0121 815 0208 or message us on WhatsApp, 8am to 6pm, Monday to Saturday."),
  ]);
})();
// ---- Facts fix, round 5: the owner's answers 2 and 7 (builder "own-sitewide", 23 December 2026) ----
// On 23 Dec 2026 the owner answered the open website questions. Answer 2: the 72 hours for a written valuation run
// from our visit ("A written valuation within 72 hours of our visit"). Answer 7: the WhatsApp line in the header's
// Contact menu reads "Send photos and questions" (was "Photos, questions, quick replies").
// Pasted after rules.js and every r3-*/r4-* file, so FF_RULES and ffAddPage are in scope; everything else stays
// inside. No replacement adds a quote, a backslash or a tag that the pattern did not match, so every rule is safe in
// the JSON copy of bundler pages, in JSON-LD and in the shared /_po2 scripts. Every pattern refuses text that already
// carries the new words (or no longer matches after the change), so running the rules twice changes nothing.
// Speed: every pattern STARTS with its plain words (no leading group, class or wildcard), so ffNeedle() can skip it
// with a text search and the regex engine scans for a literal.
// Only wording that promises a written VALUATION changes. Auction appraisal and commercial appraisal lines
// ("A guide price within 72 hours", "a written appraisal") and the by-hand estimate on /instant-valuation stay, and
// so do /property-auction-solihull and the appraisal card on /auctions (see the note further down).
// Sentences that name the visit themselves get "of the visit"; all others get "of our visit".
;(() => {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const add = (paths, list) => paths.forEach((p) => ffAddPage(p, list));
  const NOT = "(?! of (?:our|the) visit)"; // already says from when
  // lit("some words ending within 72 hours", " of our visit"): those words, unless the visit already follows.
  const lit = (text, tail) => [new RegExp(esc(text) + NOT, "g"), text + tail];
  const OUR = " of our visit", THE = " of the visit";

  // ---------- on every page (4 rules, each skipped by a plain text search when its words are absent) ----------
  FF_RULES.push(
    // Answer 7: header Contact menu, WhatsApp entry: the data-t attribute (the menu's preview panel reads it) and the
    // visible <em> line. Two places a page, four on bundler pages. The phrase exists nowhere else on the site; the
    // look-ahead keeps the rule to those two places (end of an attribute value, or end of an element).
    [/Photos, questions, quick replies(?=\\?"|<)/g, "Send photos and questions"],
    // Answer 2: the short seller form (side card, band) and the same sentence in the header's "Estate agency" menu.
    [/A written valuation within 72 hours, from sold prices near you\./g, "A written valuation within 72 hours of our visit, from sold prices near you."],
    // Answer 2: the floating "What's your home worth?" card (page-lift part "layout", 56 pages).
    [/A free written valuation within 72 hours\.(<\/p><a class=\\?"plly-go)/g, "A free written valuation within 72 hours of our visit.$1"],
    // Answer 2: the postcode price tool's "Get a figure for your home" link (a shared /_po2 script on the home page
    // and the town pages; inline on /price-guide).
    [/Free written valuation within 72 hours(<\/span><\/a>)/g, "Free written valuation within 72 hours of our visit$1"],
  );

  // ---------- page rules ----------
  // Generic forms, used only on the pages listed below, where every match is a valuation promise with no "from when".
  const G1 = lit("ritten valuation within 72 hours", OUR); // "written" / "Written"
  const G2 = lit("ree valuation within 72 hours", OUR);     // "free" / "Free"

  const TOWNS = ["birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield",
    "newcastle-under-lyme", "nuneaton", "rugby", "solihull", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield",
    "tamworth", "walsall", "warwickshire", "west-bromwich", "wolverhampton"];
  const SOLD = ["century-way-halesowen", "commercial-building-cradley-heath", "cradley-park-road-netherton",
    "downing-street-halesowen", "drayton-road-longton", "foley-street-fenton", "market-street-longton-1-bed",
    "market-street-longton-3-bed", "mount-pleasant-redditch-hotel", "pitcairn-road-smethwick", "regent-drive-tividale",
    "restaurant-stoke-on-trent", "shenstone-valley-road-halesowen", "takeaway-unit-basford"];

  // Estate agency town pages: the opening line, the search description (meta and og), the page's structured-data
  // description, the "72 hours" tile, and (Stoke-on-Trent, Staffordshire) the "How do I sell" answer, which names the
  // visit in the same sentence (visible answer and FAQ structured data).
  add(TOWNS.map((t) => "/estate-agents-" + t), [
    lit("with recent sales nearby and send you a written figure within 72 hours", THE),
    G1, G2,
    [/<b>72 hours<\/b><span>to a free written valuation, from sold prices near you/g, "<b>72 hours</b><span>to a free written valuation after our visit, from sold prices near you"],
  ]);

  // Auction place pages: the "72 hours" tile promises a written valuation; the step under it already says "We visit
  // your property". (The step's own sentence is an auction appraisal line and stays.)
  add(TOWNS.filter((t) => t !== "solihull").map((t) => "/property-auction-" + t), [
    [/<b>72 hours<\/b><span>to a written valuation for auction and the open market/g, "<b>72 hours</b><span>from our visit to a written valuation for auction and the open market"],
  ]);
  // /property-auction-solihull: NOT changed (held back after the check, 23 Dec). The page promises "a written valuation
  // within 72 hours" in four lines (one says "of your enquiry"), never mentions a visit, and its own appraisal form
  // says "we will come back to you within 72 hours with a guide price". The auction appraisal page says a visit is
  // optional. Whether an auction appraisal's 72 hours run from a visit is an open question for the owner, together
  // with the same promise on /auctions ("A written valuation for auction and for the open market within 72 hours").
  // If the owner says they run from our visit, add:
  //   ffAddPage("/property-auction-solihull", [
  //     [/72 hours to a written valuation, anywhere in the borough/g, "72 hours from our visit to a written valuation, anywhere in the borough"],
  //     [/Within 72 hours of your enquiry you get a written valuation,/g, "Within 72 hours of our visit you get a written valuation,"],
  //     G1,
  //   ]);
  //   ffAddPage("/auctions", [lit("A written valuation for auction and for the open market within 72 hours", OUR)]);

  // Sold pages: the closing line.
  add(SOLD.map((s) => "/sold/" + s), [lit("We will tell you what your property is worth, in writing, within 72 hours", OUR)]);

  // /sell (bundler page: both copies). The opening line; the search description (meta and og); and the "How do I
  // sell" answer, which names the visit in the same sentence (visible, FAQ structured data and the JSON copy).
  ffAddPage("/sell", [
    [new RegExp("Give us the address and within 72 hours you(" + FF_Q + ")ll have a written valuation for both routes,", "g"), "Give us the address and, within 72 hours of our visit, you$1ll have a written valuation for both routes,"],
    lit("We visit, compare your home with recent sales nearby and send you a written valuation within 72 hours", THE),
    G2,
  ]);

  // Sentences that name the visit themselves: "of the visit".
  ffAddPage("/faq", [lit("We visit, then send you a written valuation within 72 hours", THE)]);
  ffAddPage("/guides/selling-a-house-in-stoke-on-trent", [lit("We visit and give you a written valuation within 72 hours", THE)]);
  ffAddPage("/instant-valuation", [lit("we visit, then send a written valuation within 72 hours", THE)]);
  ffAddPage("/estate-agency", [
    lit("We visit, value your home and give you a written valuation within 72 hours", THE),
    [/Free written valuation within 72 hours across Staffordshire and the Midlands\./g, "Free written valuation within 72 hours of our visit, across Staffordshire and the Midlands."],
    G1,
  ]);

  // One line each.
  add(["/", "/buy", "/register", "/sold"], [G1]);
  ffAddPage("/", [G2]);
  ffAddPage("/about", [lit("A written figure for both routes within 72 hours", OUR)]);
  ffAddPage("/guides/stoke-on-trent-house-prices", [[new RegExp("with the sold prices we(" + FF_Q + ")ve used, within 72 hours" + NOT, "g"), "with the sold prices we$1ve used, within 72 hours of our visit"]]);
  ffAddPage("/llms.txt", [lit("A free written valuation is given within 72 hours", OUR)]);
})();
// ---- Facts fix, round 6: Worcestershire and Shropshire on /areas (23 December 2026) ----
// The owner said yes to adding both counties to the "Areas we cover" page. They have no estate agency pages of their
// own yet, so the links go to the house price pages that exist. Same button style as "Towns we cover".
// Runs once: after it, "Towns we cover" no longer follows the photo cards directly.
// UNDO: delete this file. Nothing else refers to it.
;(() => {
  const chip = (slug, name) => '<a href="/house-prices/' + slug + '" style="border:1.5px solid #1E2328;border-radius:0;padding:9px 16px;font-weight:700;font-size:14px;line-height:1.3;color:#1E2328;text-decoration:none;background:#fff">' + name + '</a>';
  const row = (list) => '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 18px">' + list.map((x) => chip(x[0], x[1])).join("") + '</div>\n';
  const add = '<h2 id="ar-ws" style="margin:44px 0 6px">Worcestershire and Shropshire</h2>\n' +
    '<p>We cover both counties too, for homes and commercial property, with the same published fees. See what homes have sold for:</p>\n' +
    row([["worcestershire", "Worcestershire"], ["worcester", "Worcester"], ["kidderminster", "Kidderminster"], ["redditch", "Redditch"], ["bromsgrove", "Bromsgrove"],
      ["shropshire", "Shropshire"], ["shrewsbury", "Shrewsbury"], ["telford", "Telford"]]);
  for (const p of ["/areas", "/areas/"]) ffAddPage(p, [[/<\/b><\/a><\/div>\n<h2 id="atp-towns"/g, '</b></a></div>\n' + add + '<h2 id="atp-towns"']]);
})();
// ---- Facts fix, round 6: /fees always shows the full "Fee questions" list (23 December 2026) ----
// A script on /fees swaps the old 5 questions for the full 8 once and then stops. On about half of loads the page's own
// code draws the old list again afterwards. It now keeps looking for the whole 12 seconds. Once the full list is in,
// there is no old list to find, so nothing is swapped twice.
// UNDO: delete this file. Not needed once /fees is rebuilt as an ordinary page.
ffAddPage("/fees", [[/if\(run\(\)\|\|\+\+n>80\)clearInterval\(t\);\},150\);\n\}\)\(\);/g, "run();if(++n>80)clearInterval(t);},150);\n})();"]]);
// ---- Facts fix, round 7: the team's chartered surveyor, one line in the footer of every page (23 December 2026) ----
// Owner: "Yes one of us is" (a chartered member), then "yes use that" to the "Backed by" wording. Words only: the firm is not regulated by
// RICS, so never add the RICS logo, "Regulated by RICS" or "Backed by RICS" (reads as if RICS backs the firm). No name.
// Runs once (the look-ahead). UNDO: delete this file. Nothing else refers to it.
FF_RULES.push([/(<p class="aef-tag">[^<]*<\/p>)(?!<p class="aef-tag aef-cs">)/g, '$1<p class="aef-tag aef-cs">Backed by chartered surveyor expertise&nbsp;(MRICS).</p>']);
const FF_IMG = {
  "/sold-media/auction-examples/ex2.jpg": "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Q/CbBDBSXK0ar7yBgQOwQmy/biRKhbCfIhYDsIYug5UJsoRDvbcyhVzZOH49h/YVcSVkLfBPvB6OfmKwLeXRLxEnRuK41/VIyjS7IKWFanPk7XVZRGiKPfQM8v8AdSm+kH/NutY5rv8AW276HsuYkBtX9o5A+NnWUzi9sP7A8Z4orBIpYHacbt6yJJXOssgjQ6kSHjITiSNoSINhfYGXZacwo7ApOJtpu/pFl/M1G+ZXzQV0JjQnLEdtTx/ulf8ANVdBQurkaepzcUaetAC/jo+yfQ9l/wCC+cB2omYm2vXDjDABMF19vGPuq9npXEaCHPx5wwSGEgYUnWKEVSqU67LtQlYSaRgGoS19IqkY4ji3MzgFShisr26VB4gwjCKNDWwmIUACyqGTK6oVeAVCtkooHGOoSEFlULcW0VnxpVildicIkhFMEFVaOvSK7TpWMlq5VOZaOvMw/XdKpUEVl20l3xAqElsr00GnlEgIizjEsK1qqXA0VaA/HK1Ww5BQMGMKhizCvWgsrRVyReToa4rPjFPSnUCyJhUTXHK9WwgmgshA9Kg2fFcrgMlhTXIiuZXxKeB/+w55151515151515151515151515151515151515151515151515151515151515151515151515151515151515151515151515151515151515151515151515j4Ofl++Y+XwM/L98x8vgZ+XssLYdeZS5C0x8J54deH2tPDUL7GGcgn7LF+FaqoUpwfpmWRJgT2yvdYs75SplV3SlvjOcRxLc6uJ27RVJRHaUHmLXYVqg9XfgtT+zHy+Bn5ey6mYd3k7BrurKQlgL1TiDllN+sNZCZeHYnNQVKhBjup+4vVue5b1qjNoCNu1PXruuMkpxw0MTnYsupupFSsggPY2AIuP1JXTGEAB7GxoDmKvtSuCAsmcIsVD/APqcLQVhzyDzOuVBQEb/AEW7zLiqrRzsRNAr0T66Ejtps5ZBog5sB66gBC2qrE7B7i0r7Kd/V3DnlPZj5fAz8vZaIuGe9BYOtTr31rCmry10KVP/AFiaDqjRK9s1QuPIl7RA7JQVz0rWoRIgANFPwTlZa2IuAqbJVXwpvGzrbFtxBEizaVYVep8SbsIIkWbrESJZt0SPrWCBisJBsO/Cvsa/klHPHirnWLD9FslW7bAxV7AXOwUVlbOoDuFZ08jXtH93baKruu4LW516ysj2lQ2ZyqpDhf8AZj5fAz8vwmDBgSywUxftko4nEY4Bh+PHy+Bn5fvmPl8DPy9jN6sq0jbqWMvxMt4WnFgUz8Wfi01+CDApm9lg+OuXVNJgHqBeoXcEyX8JZ9oap8NL+yxexXLYz1x8JlkSYU9rrnWLO/TqZVlwpbDe2qvQYSeBYgZaEkBXbq1o9hYr1YK7Z0LI9pdKVEau9Ttvbj5fAz8vYj+ZbmEQ2bdsNiyFcGLSlWsIV7NgZ+UMsVNmV3JH3WGQ5QSz948/wxSyzHW1FbByqk+R6kr7CMLhEbdi5XpSjsb7WEkvR2Oa+262SgA5AL0UpbSomVyyXtjqVBLbCy4Sd4K427N+DjQU0gtRrcPtFrlq9tNqduJxmvazc0dCXJ6X4W8FJisQhC1gwqhXs0IysO6QGBEdR/k2G8yz6bcVAjorCWXrLc4RAQccN7xYxwrufsx8vgZ+XsIpZL261c0d2aLaTtkNuGv+ntmK9uqJDgU3HLBkVrnMaUwV8qNr3XK//wCasrYW3hmqSY1op2DFrVpEUL6Rte6aXi2t6W59G3U5ypxpRsdvXJFVbFTSIvgVz2sfwwj64diOpY9ENWcajw7GK5fFqdqCTtaZwzKFHWq+iQ+Fs1c/aBwlsZs7BS21o9VDuYGjS29SdZOWr0rNeXYqElLd2sbyik/CFJaWb1vStTsa2ldlZ+zHy+Bn5fhYANoMY4hH8UxQJEIYLi+KFUS8/wAOcYz+hZWE2HGMRx+PHy+Bn5ezuR53Ic7kOdyHO5DnchzuQ53Ic7kOdyHO5DnchzuQ53Ic7kOdyHO5DnchzuQ53Ic7kOdyHO5DnchzuQ53Ic7kOdyHO5DnchzuQ53Ic7kOdyHO5DnchzuQ53Ic7kOdyHO5DnchzuQ53Ic7kOdyHO5DnchzuQ53Ic7kOdyHO5DnchzuQ53I+3Hy+Bn5fvmPl8DPy/fMfL4Gfl7GLa3PeIXrg7Iby5mAvLsGnd1wz8ctE0MxdXmtK9rYYjLEsR2oGbkN9KN2o6u8Ml1XiP8APjVomjOqtzu3crytiab6w2TPLrGtyTFX3GwSrqmhKUyAXlmDQeXIzm8rsHYeXUkd1dYrBxqinZKCVPYqqxWZn5eV7WxHCcSQbs1EOEtlYoUF/C6D+MpO0JEdxdJ2fmJoTk9Q27KNvZ2OrWDLPNgs81NZGNmGVuK0awgy0hsFgQjWxUSvYF7MfL4Gfl7K+cYbrcmHY7HUTiPcEDZ9bXpMM0VCMoampAF7ZK/oOCtYqTTdYlmVCJYH32UTA7t9ZjKVhWJsNUeviKGprFwPbRSSWTtWY5NQ2AZ4oEJYu9o2v8v3Qh/dVUA1wWEsUm0V4zeCgjX50xws8obIWE751bDii3cs00CZuXlfzJR1irOsabLMqFwsG7/Xh4nzRxD8T+O79L4ugnSJJvbKupVUbaRG9h2Pqxr2a0S2zyhc0VkWnNSvW8a0CZFwbE0xSjutTxHNj7MfL4Gfl7HNWrnmq+nTqsWGuV9kwlTJ15yajVkKIUADsddRsyhp1FkR1Co61JMSCr9AlYsBqll316lZVwuo1hShDBcVhrqFkdWhRTJHUKzGLj/4KrWqqVVWOpisFWKJNlHGOmNoizazVVgqpnUKrJn6pWyXDq1cDPFqRNR9KkTQahTqjbVqFkka+vDWLPa4i+yhSp1s0KFOsa/GYI2B+HruGTWZjGor45nVIlnhAC4qKtzU1sElhEIOBoAVAtg6oGcQhEUfZj5fAz8v3zHy+Bn5ey4uzJtVNydk+NksXcC2JclL957QILS+BX1uNksEi8dv2pWVHeZtJT2N91iqvw2FfjZ7Qwa58dmn+2Y+XwM/L2WIXvvcnkkB29rKRNgqvFarcFFnU3YyFVbzOPh08Zirq3+S4B1LuGiyj41bEiqUxRY1TR4yxSftmPl8DPy9jWpiacrdcBWmhpC4sqUol0IaWpiT1YtYJq6gqA88sH2qy1pewZqKVenG5qSzDCFWtWqT0pTM1Vhpg/bMfL4Gfl++Y+XwM/L98x8vgZ5050505050505050505050505050505050505050505050505050505050505050505050505050505050505050505050505050505050505050505050505j/wBc2C7sI2Ne3F5Ju0WRYnbKjsGLdWeULVVClhs9ZNtq9RSZrrxK25U2C66UtsqYSetFa0AdmrWJWhZgrara1h1t62HKtjdpVXFbsjuz7DOI6stwnWpV10nac259ivQctlawFdcJ2uJbNWQbXukmlFtorGj5sGfvdQXhPSZs1o16jQ3V0tk9O9O0VfqE7ZVCoFstYduyu0qrKl3N3ZamyWVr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",
  "/sold-media/auction-examples/ex3.jpg": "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eYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWeYMWaj1C29/0/T2nue55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e55e5qHT3IvR/D377+IXo/h799/EL0fw9+kc9GJGTDN6iGQKT9X+IXo/h79JqiRCL2XScOWVvDUDQ6rbx9U2xUNmAU4wW2v4qglmsIEKbrGFCre+HqMD1SyUwy+YBZvvWc3hlB6s6tiWWHWI849NqGG4fWXjLIznbOdu1ZE0mDWI80NPqOG2m+j/EL0fw9+ksSas6xvauLTbNRyTy2dxV2hUGqWrGRmqERb3WjUWfXfwttakNsbiM2K51o+Ba7R/hHKH/nulETndEidWgfprjTD2x38MrJtd6dT/6aqanWkKd2vfo/xC9H8PfpLWhDuEF0YBBNY1Q1rAPo8KKW1pxriGuAbWinUw9gXZUw9q61p4LiO0oBbRU0mFxH0g8toRSDkWLKYdlsBTD1pItMOJYRUw8NpYaVBsShdOBBHB0w4J0FMOPZtph2230f4hej+Hv338QvR/D377+IXo6GMHEznNdnOK7OcV2c4rs5xXZziuznFdnOK7OcV2c4rs5xXZziuznFdnOK7OcV2c4rs5xXZziuznFdnOK7OcV2c4rs5xXZziuznFdnOK7OcV2c4rs5xXZziuznFdnOK7OcV2c4rs5xXZziuznFdnOK7OcV2c4rs5xXZziuznFdnOK7OcV2c4rs5xXZziuznFdnOK7OcV2c4rs5xXZziuznFdnOK7OcV2c4rs5xXZzmuzXJg5f/AK3WwDPGkgEJBJgwOjmScYAgxJoJB5BQCDcWvJQqWuJhwirLFjgakkxlGS0iONFBZTHSZGLNLOlQ+AOQN0rpKsyKEWuKMaQJML2VLK8yaRwU0plISwgYOcxxIkwb4B5SZCq8kLJRZYZkBIcTJVlwyT07grCMKYqcgIgR/JT8HEmLeSHOG5Kc5YRq8ktqBtaDBVlkxqitUasKLZYAoOs9UYNENXFGNFEe0wYAgxBxHMIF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RXRXRXR8D4HwPgfA+B8D4HwPgfA+B8D5DdKtbcJSlKUpSlKUpSlKUpSlKUpSlKUfltw+dm24drbTQzUENxkW6VReVyNEM2ho22xINwiwdOoXKEciaYmpSCBpLtzbcO1K0LYNCThsQmkoSSic4aEi5JlQTacFqqOcnBITlNC5TUMBrmIajwZrSKmotubbh2zT3R86xMi1XGNPUIZ0SmBcq9McC425tuHxp6/DNtSU85VVVVVVVVVWlNyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyOyNzLzstuWk8zLbkLI7pNIQhEI9wSQlpERaRCwQf45bctK9K9KVlZdlelKUulf5ZbXnzstsTIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiW1t0pSlKUpSlKUpSlKUpSlKUpSlKJu7cvOy25fmkh4IiIiIiIiIjj8stuX5Vl2VlKVlf55bU5OTk5OTk5OTk5OTk5OTk5OTk5OTk5OTk5OTk5OTkTn/ADD/AP/EAC0QAQACAgECBQMEAgMBAAAAAAEAESExQVFhcYGRofEQwfAwQLHRIFBgcOGA/9oACAEBAAE/EP8A4ce8DsRpnzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587nzufO587h3gdqdv6P4jr/vfxHX9H8R1/3v4jr+j+I6/738R1/R/Edf1zo0ToJpqlwP8AmAT5msc8FdE6TkPWHDQcBBdu8h34z9L5BV0BboWZqXgwVjIfQVcqFlq8UMRw4RFuQ4vNwywwFUBycJdP+Y+prwsrVHe3riv3v4jr+j+I6/riuEX7Awzc0eqNdGqepVVLVmwGzcXcMwcx8jDdBrUx1hWVwiB5cXCRqggWka0Xikm2isJMDzinoFljglt/Kh4phpKIuRE2SiRZNwKtHFTGWxRZNlxu3SZ4sQXrYYACuHcXgHegp5ozzgg8olsTgfV9o9dNLKrpIJcYzscIidH3fQzcSv7QM9blvF6pQW5YBe6ZedppuNgFL5GbW9PeBOyRRZPXrCmcB4JELTy8IYzgAS4/wJH9toIlubc2sIKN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lKuftJU5eqKqsU0BrNQgfKQRtVFWFveWlY5WtoXL3fOZtnc5JXpqjszc64bh5Og3K7Rs+kdilYbtR4EJ5syKpohdRAKuCWUN63mCLvrHn1oM2FMtZagN3P5nlHqIpBuTXTC9WO7hNAXosONsJpW6XFKd1kcbj4RnNNgaF51Rwxx7rGLLEcCCPDqBc4mZKtyu8ZzAM2FDSnM4hKqUAGFBxjHhDzSYVi1jpFbaLLLV41qbQZGVKUL8rvvUK+ubyUtO+dwfmUQCILTu1lhZWEGrUWus/P8AXHVaziblj4GJmcU7pAsPQSBuLzIJqjhzq5pzygUgQellrsT2T+P33XTdyjkNlrI5rwijbdd36xrTGTGFVWoAACrRyufpXeLWhfDyG2l7Q5K4UHJwD2jUa1CgNiO/ovkYFTBRu93iZyXdRUR6osGG7UJSUUBS6OZhYRACPtX4I9LkVjlWvAvEadqDBSR2LXoRfouKTtYRHkSCTMCsbQKvxiCUmIkxYKurSujwYc4ydhg8hXOYxqaMUUJvuS5SxEXAmHuFxItoIuQmHuEt5iEscJhLz5zbTIgEUAAAF66wgZiAAXiOM55j60wFcid5u61HwIhF0Zs1t9Jp1XxbVhniDoZGLasM8TK1FGvMncYxHGhQ1WIADLjNu4/GEhQQiO+IiUVhRSkeuMxqdnDBoR/mC4URNgEf5jTVXQ82LM15THaIaDtsyqzK1M/gNoUAPXEH/gEYxMANAlvCwzLoAelfvuuq8fpS7+qDvP0ou/pWbtiDvMqViVEO5UoNY8PpRjtKlSgblF3EO8+MQyh4lH2lEou+ZUS5UrNxL8Yl8v0olYqVELfMS/8AqfrrrroIsy6s12N3SvB/3rdu3bt27du3bt27du3bt27du3bt27du3bt27du3bt27du3bt27du3bt27du3bt27du3bt24RZl0ZqoKq1+J+jvdPl+fj/vdao8vz8P0SKW8WdSdlTrd9v8Ae888888888888888888888888888888888888888888888888888888888888mUt4t6E7q3Sq7/og6edcf8Anf8Ava9fO+f/AHr/AJH111kiECB3VKipa4VW92a1zFr6Wug/RrC5BcFt20j1puv9z10muJzQL1DITBXm5XSMJJXhVmybC2OI4ZQjFig1jN2phOUIeGlSVShA0S91ZdRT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"
};
const FF_V = (() => { let h = 5381; for (const c of JSON.stringify([FF_RULES, FF_PAGE_RULES].map((x) => JSON.stringify(x, (k, v) => (v instanceof RegExp ? String(v) : v))))) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36); })();
const FF_TEXT_PATHS = ["/llms.txt", "/llms-full.txt"];
// Link preview picture (23 Dec 2026): the old one said "Staffordshire and the West Midlands". The corrected picture
// is fetched from the assured-news repository at a fixed commit (not embedded, to keep the script small) and kept in
// the Worker cache. Pages point at /og-share.jpg?v=ae2 (rule in src/more/r4-og.js) so social networks fetch it afresh.
// If the fetch fails the request falls through to the older picture.
const FF_OG_SRC = "https://raw.githubusercontent.com/assuredestates/assured-news/a2771a5c5cf18737f185e6f9049f7a42001e1104/site-blocks/facts-fix/img/og-share-ae2.jpg";
async function ffOg(request, ctx) {
  const key = new Request(new URL(request.url).origin + "/og-share.jpg?ffog=a2771a5");
  let cache = null;
  try { cache = caches.default; const hit = await cache.match(key); if (hit) return hit; } catch (e) {}
  const r = await fetch(FF_OG_SRC, { cf: { cacheTtl: 2592000, cacheEverything: true } });
  if (!r || !r.ok) return null;
  const out = new Response(r.body, { status: 200, headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=2592000, immutable", "x-content-type-options": "nosniff" } });
  try { if (cache) { const put = cache.put(key, out.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(put); } } catch (e) {}
  return out;
}
async function ffFetch(request, env, ctx, inner) {
  if (!FF_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let url = null;
  try { url = new URL(request.url); } catch (e) { return inner.fetch(request, env, ctx); }
  const path = url.pathname;
  if (path === "/og-share.jpg") {
    try { const og = await ffOg(new Request(request.url, { method: "GET" }), ctx); if (og) return request.method === "HEAD" ? new Response(null, { status: 200, headers: og.headers }) : og; } catch (e) {}
    return inner.fetch(request, env, ctx);
  }
  if (request.method !== "GET") return inner.fetch(request, env, ctx);
  const img = FF_IMG[path] || FF_IMG[path.replace(/-ff\.jpg$/, ".jpg")];
  if (img && /\/sold-media\/auction-examples\/ex[23](?:-ff)?\.jpg$/.test(path)) {
    return new Response(Uint8Array.from(atob(img), (c) => c.charCodeAt(0)), { status: 200, headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=2592000, immutable" } });
  }
  if (path.startsWith("/_po2/") && path.endsWith(".js") && url.searchParams.has("ff")) {
    const plain = new URL(url); plain.searchParams.delete("ff");
    const r = await inner.fetch(new Request(plain.toString(), request), env, ctx);
    if (!r || r.status !== 200 || r.headers.get("content-encoding")) return r;
    let t = null;
    try {
      t = await r.text();
      const o = ffText(t, path);
      const hd = new Headers(r.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(o, { status: 200, statusText: r.statusText, headers: hd });
    } catch (e) { return t !== null ? new Response(t, { status: 200, statusText: r.statusText, headers: r.headers }) : r; }
  }
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || (res.status !== 200 && res.status !== 404) || res.headers.get("content-encoding")) return res;
    const ct = res.headers.get("content-type") || "";
    const html = ct.includes("text/html");
    if (!html && !(ct.includes("text/plain") && FF_TEXT_PATHS.indexOf(path) !== -1)) return res;
    let text = null;
    try {
      text = await res.text();
      const out = html ? ffHtml(text, path, FF_V) : ffText(text, path);
      if (out === text) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, FF_INNER, { fetch(request, env, ctx) { return ffFetch(request, env, ctx, FF_INNER); } });
// ---------- end of Facts fix ----------
