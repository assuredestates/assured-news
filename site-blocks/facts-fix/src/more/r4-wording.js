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
