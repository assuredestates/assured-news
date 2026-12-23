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
