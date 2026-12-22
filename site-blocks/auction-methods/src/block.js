// ---------- Auction methods: traditional and conditional (December 2026) ----------
// Thread "Choose between Bamboo and Rocket auctions" (Thanby, 22 Dec 2026): from the first auction we sell each lot
// by traditional auction (contracts exchanged the moment the lot sells) or by conditional auction (the buyer pays a
// reservation fee and has 28 days to exchange). This block changes the wording and the questions and answers across
// the site to say so: the auction pages, /fees, /faq, the 19 /property-auction-* pages, the calculators, probate,
// /sell and the auction guides. It also adds the new selling guide (/auctions/selling-guide, served by the auction
// Worker) to the header menus and the sitemap.
// How: exact text swaps on the page as it leaves the Worker. Each swap is also made in the JSON copy that bundler
// pages (/sell, /fees, /probate-property-auction, /property-auction-solihull) rebuild themselves from. A swap whose
// old text isn't on the page does nothing, so a page that changes later simply keeps its own words.
// No reservation fee amount is stated anywhere: each lot page shows it. Bidding stays timed and online only.
// OFF SWITCH: AMB_ON = false. Nothing else needs undoing.
const AMB_ON = true;
const AMB_D = 28; // days a conditional buyer has to exchange contracts, unless the lot page says otherwise
const AMB_BOTH = `Both. In a traditional auction, contracts are exchanged the moment a lot sells and completion usually follows 28 days later. In a conditional auction, the buyer pays a reservation fee and has ${AMB_D} days to exchange contracts, which lets buyers with a mortgage bid too. Each lot page says which, and our free appraisal recommends one for your property. Our seller fee is the same either way.`;
const AMB_WHICH = `Our free appraisal recommends one. A traditional auction suits property that needs work, is hard to mortgage or is tenanted, and gives you a sale that is binding on the day. A conditional auction suits homes in good order, because buyers with a mortgage can bid too. Our seller fee is the same either way.`;
const ambGuides = (html) => html ? `Read our <a href="/auctions/selling-guide">selling guide</a> and <a href="/auctions/buying-guide">buying guide</a> to see how each works.` : "Our selling guide and buying guide explain how each works.";
const ambLdQ = (q, a) => `{"@type":"Question","name":${JSON.stringify(q)},"acceptedAnswer":{"@type":"Answer","text":${JSON.stringify(a)}}}`;
// Adds a question after an existing one, in the page (cls: the box class the page uses) and in its search data.
const ambAddQ = (cls, afterQ, afterHtml, afterText, q, aHtml, aText) => [
  [`<h3>${afterQ}</h3><p>${afterHtml}</p></div>`, `<h3>${afterQ}</h3><p>${afterHtml}</p></div>\n<div class="${cls}"><h3>${q}</h3><p>${aHtml}</p></div>`],
  [ambLdQ(afterQ, afterText), ambLdQ(afterQ, afterText) + "," + ambLdQ(q, aText)],
];

const AMB_TRAD_LOT = "If bidding passes your reserve, the highest bidder wins and contracts are exchanged there and then, so the sale is binding for both sides.";
const AMB_RULES = [
  // ---- every page: the header menus (big menu and phone menu) get the selling guide
  [() => true, [
    ["<b>Selling at auction</b><a href=/auctions/appraisal>Free auction valuation</a>", "<b>Selling at auction</b><a href=/auctions/appraisal>Free auction valuation</a><a href=/auctions/selling-guide>How selling at auction works</a>"],
    ["<b class=ae-mm-h>Selling at auction</b><a href=/auctions/appraisal>Free auction valuation</a>", "<b class=ae-mm-h>Selling at auction</b><a href=/auctions/appraisal>Free auction valuation</a><a href=/auctions/selling-guide>How selling at auction works</a>"],
    ["<a href=/guides/how-to-buy-at-auction-step-by-step>How to buy at auction</a>", "<a href=/auctions/buying-guide>How to buy at auction</a>"],
    // the auction guide hub and the bidder code of conduct (Thanby 22 Dec 11:07 and 11:08 UK)
    ["<a href=/guides/registering-to-bid>Registering to bid</a>", "<a href=/guides/registering-to-bid>Registering to bid</a><a href=/bidder-code-of-conduct>Bidder code of conduct</a>"],
    ["<a href=/guides/auction-basics>Auction guides</a>", "<a href=/auction-guides>Auction guides</a>"],
    ["<a href=/auctions#a-near>Auctions near you</a><a href=/auction-terms>Auction terms</a>", "<a href=/auctions#a-near>Auctions near you</a><a href=/auction-guides>Auction guide hub</a><a href=/auction-terms>Auction terms</a>"],
    ['<a href="/auction-terms">Auction terms</a><a href="/privacy">', '<a href="/auction-terms">Auction terms</a><a href="/bidder-code-of-conduct">Bidder code of conduct</a><a href="/privacy">'],
  ]],
  // ---- the 19 local auction pages (and any page that shares these lines)
  [(p) => p.startsWith("/property-auction-") || p === "/probate-property-auction" || p === "/how-we-market-auction", [
    [AMB_TRAD_LOT, `If bidding passes your reserve, the highest bidder wins. On a traditional lot contracts are exchanged there and then, so the sale is binding for both sides. On a conditional lot the buyer pays a reservation fee and has ${AMB_D} days to exchange contracts.`],
    ["The buyer pays a deposit on exchange and completes on the date set out in the legal pack, usually 28 days later.", `The buyer pays a deposit on exchange and completes on the date set out in the legal pack, usually 28 days after a traditional auction. On a conditional lot, exchange is within ${AMB_D} days of the auction.`],
    ["Contracts are exchanged when the hammer falls and completion is normally 28 days later.", `In a traditional auction, contracts are exchanged when the hammer falls and completion is normally 28 days later. In a conditional auction, the buyer pays a reservation fee and has ${AMB_D} days to exchange.`],
    ...ambAddQ("bj-q", "When is your first auction?", "Our online auctions start in late June 2027. Book a free valuation now to enter your property. If you need to sell before then, we will tell you whether the open market would suit you better.",
      "Our online auctions start in late June 2027. Book a free valuation now to enter your property. If you need to sell before then, we will tell you whether the open market would suit you better.",
      "Do you sell by traditional or conditional auction?", AMB_BOTH, AMB_BOTH),
    // one-off lines on single area pages
    ["The buyer pays a deposit when the hammer falls and contracts are exchanged, and the rest on completion, usually 28 days later.", `On a traditional lot, the buyer pays a deposit when the hammer falls and contracts are exchanged, and the rest on completion, usually 28 days later. On a conditional lot, they pay a reservation fee when the lot ends and the deposit at exchange, within ${AMB_D} days.`],
    ["From instruction to exchange is typically five weeks, with completion 28 days later.", "From instruction to exchange is typically five weeks for a traditional auction, with completion 28 days later."],
    ["When the reserve is met, the highest bidder exchanges contracts at once and usually completes within 28 days.", `When the reserve is met on a traditional lot, the highest bidder exchanges contracts at once and usually completes within 28 days. On a conditional lot, they have ${AMB_D} days to exchange.`],
    ["then exchange of contracts when the hammer falls, and completion normally 28 days later.", "then, for a traditional auction, exchange of contracts when the hammer falls, and completion normally 28 days later."],
    ["which is normally 28 days after the auction.", "which is normally 28 days after a traditional auction."],
    ["Auction gives you a fixed date and a sale that is binding when the hammer falls,", "A traditional auction gives you a fixed date and a sale that is binding when the hammer falls,"],
    ["and the sale is binding when the hammer falls.", "and with a traditional auction the sale is binding when the hammer falls."],
    // probate
    ["by public auction, with contracts exchanged the moment the hammer falls.", `by public auction. In a traditional auction contracts are exchanged the moment the hammer falls; in a conditional auction the buyer has ${AMB_D} days to exchange.`],
    ["When the hammer falls at or above the reserve, the buyer is legally bound, pays a 10% deposit and completes in 28 days.", `In a traditional auction, when the hammer falls at or above the reserve, the buyer is legally bound, pays a 10% deposit and completes in 28 days. In a conditional auction, the buyer pays a reservation fee and has ${AMB_D} days to exchange.`],
    // how we market your property at auction
    ["<b>Exchange on the day</b><span>If bidding passes your reserve, contracts are exchanged when the lot sells, so the sale is binding for both sides.</span>", `<b>Traditional or conditional</b><span>On a traditional lot, contracts are exchanged when it sells, so the sale is binding for both sides. On a conditional lot, the buyer pays a reservation fee and exchanges within ${AMB_D} days.</span>`],
    ["Bidding is online. If it passes your reserve, the highest bidder wins and contracts are exchanged.</span>", `Bidding is online. If it passes your reserve, the highest bidder wins: on a traditional lot contracts are exchanged there and then, and on a conditional lot within ${AMB_D} days.</span>`],
    ["The buyer completes on the date in the legal pack, usually 28 days after the auction.", "The buyer completes on the date in the legal pack, usually 28 days after a traditional auction, or on the date agreed at exchange for a conditional lot."],
    ["Bidding is online. If it passes your reserve, the highest bidder wins and contracts are exchanged there and then, so the sale is binding for both sides. The buyer pays a deposit at exchange and completes on the date in the legal pack, usually 28 days later.",
      `Bidding is online. If it passes your reserve, the highest bidder wins. On a traditional lot contracts are exchanged there and then, so the sale is binding for both sides, and the buyer completes on the date in the legal pack, usually 28 days later. On a conditional lot the buyer pays a reservation fee and has ${AMB_D} days to exchange contracts.`],
  ]],
  // ---- /how-we-market-auction: a new question after "What happens on auction day?" (answer already changed above)
  [(p) => p === "/how-we-market-auction", ambAddQ("mk-q", "What happens on auction day?",
    `Bidding is online. If it passes your reserve, the highest bidder wins. On a traditional lot contracts are exchanged there and then, so the sale is binding for both sides, and the buyer completes on the date in the legal pack, usually 28 days later. On a conditional lot the buyer pays a reservation fee and has ${AMB_D} days to exchange contracts.`,
    `Bidding is online. If it passes your reserve, the highest bidder wins. On a traditional lot contracts are exchanged there and then, so the sale is binding for both sides, and the buyer completes on the date in the legal pack, usually 28 days later. On a conditional lot the buyer pays a reservation fee and has ${AMB_D} days to exchange contracts.`,
    "Should my property go to a traditional or a conditional auction?", AMB_WHICH + " " + ambGuides(true), AMB_WHICH + " " + ambGuides(false))],
  // ---- /auctions
  [(p) => p === "/auctions", [
    ['Contracts exchange when the hammer falls. <span>Completion follows, normally 28 days later.</span>', `Traditional and conditional auctions. <span>Binding when the lot sells, or ${AMB_D} days to exchange.</span>`],
    ["<span>Sales completion dates to suit your requirements</span>", "<span>Traditional or conditional auctions, with completion dates to suit you</span>"],
    ["Contracts are exchanged when the lot sells. We publish every result.", `On a traditional lot contracts are exchanged when it sells. On a conditional lot the buyer exchanges within ${AMB_D} days. We publish every result.`],
    ["If bidding passes the seller's reserve, the highest bidder wins and contracts are exchanged there and then, so the sale is binding for both sides.", `If bidding passes the seller's reserve, the highest bidder wins. On a traditional lot contracts are exchanged there and then, so the sale is binding for both sides. On a conditional lot the buyer pays a reservation fee and has ${AMB_D} days to exchange.`],
    ["<li><b>Completion.</b> The buyer pays a deposit when contracts are exchanged and completes on the date set out in the legal pack.</li>", `<li><b>Completion.</b> The buyer pays a deposit when contracts are exchanged and completes on the date set out in the legal pack.</li>\n<li><b>Traditional or conditional.</b> We recommend the type of sale for each lot, and every lot page says which. ${ambGuides(true)}</li>`],
  ]],
  // ---- /fees
  [(p) => p === "/fees", [
    // the two auction fee boxes stack on phones (they were squeezed side by side)
    ['<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">\n      <div style="background:#EEF1F4;border-radius:0;padding:28px;grid-column:span 2;', '<style>@media (max-width:640px){.amf-feegrid{grid-template-columns:1fr!important}.amf-feegrid>div{grid-column:auto!important}}</style><div class="amf-feegrid" style="display:grid;grid-template-columns:1fr 1fr;gap:16px">\n      <div style="background:#EEF1F4;border-radius:0;padding:28px;grid-column:span 2;'],
    ['background:#EEF1F4;font-weight:700">Exchange on the day</sc-raw-td>', `background:#EEF1F4;font-weight:700">Exchange on the day, or within ${AMB_D} days if conditional</sc-raw-td>`],
    ['font-weight:700;border-radius:0 0 8px 8px">28 days after auction</sc-raw-td>', 'font-weight:700;border-radius:0 0 8px 8px">28 days after a traditional auction</sc-raw-td>'],
    ["and it gives you a binding exchange on the day.", "and a traditional auction gives you a binding exchange on the day."],
    ["Modern method and traditional auction compared", "Traditional and conditional auctions compared"],
    ["Auction buyers pay their fee on auction day with the 10% deposit.", "Auction buyers pay their fee on auction day with the deposit, or a reservation fee instead on a conditional lot."],
  ]],
  // ---- /faq
  [(p) => p === "/faq", [
    ['Buyers will pay the same fee, shown beside every <a class="gx" href="/guides/guide-price-vs-reserve-price">guide price</a>. There is no separate buyer\'s premium or administration fee.</p>',
      'On a traditional lot, buyers will pay the same fee, shown beside every <a class="gx" href="/guides/guide-price-vs-reserve-price">guide price</a>. On a conditional lot, the buyer pays a reservation fee instead, also shown on the lot page before they bid.</p>'],
    ["Buyers will pay the same fee, shown beside every guide price. There is no separate buyer's premium or administration fee.", "On a traditional lot, buyers will pay the same fee, shown beside every guide price. On a conditional lot, the buyer pays a reservation fee instead, also shown on the lot page before they bid."],
    ...ambAddQ("bj-q", "When do your auctions start?", 'Our online auctions start in late June 2027. <a href="/auctions">Register your interest</a> and we will tell you when the first lots are listed.',
      "Our online auctions start in late June 2027. Register your interest and we will tell you when the first lots are listed.",
      "Do you run traditional or conditional auctions?", AMB_BOTH + " " + ambGuides(true), AMB_BOTH + " " + ambGuides(false)),
  ]],
  // ---- calculators
  [(p) => p.startsWith("/calculators"), [
    ["Completion is normally 28 days after the auction", "Completion is normally 28 days after a traditional auction"],
    ["At auction, contracts exchange when the hammer falls, so the sale is binding on the day.", "At a traditional auction, contracts exchange when the hammer falls, so the sale is binding on the day."],
    ["At auction, contracts are exchanged when the hammer falls and completion is normally 28 days later,", "At a traditional auction, contracts are exchanged when the hammer falls and completion is normally 28 days later,"],
    ["Normally 28 days after the auction, because contracts are exchanged the moment the hammer falls.", `Normally 28 days after a traditional auction, because contracts are exchanged the moment the hammer falls. A conditional auction gives the buyer up to ${AMB_D} days to exchange first.`],
  ]],
  // ---- /which-route (a line in the page's own script, inside single quotes)
  [(p) => p === "/which-route", [
    ["An auction gives a fixed timetable: contracts exchange when the hammer falls and completion usually follows within 28 days.", "A traditional auction gives a fixed timetable: contracts exchange when the hammer falls and completion usually follows within 28 days."],
  ]],
  // ---- /sell
  [(p) => p === "/sell", [
    ["A binding exchange on the day and 28 days to completion.", `A binding exchange on the day and 28 days to completion, or a conditional auction that gives buyers ${AMB_D} days to exchange.`],
    ["The buyer pays a 10% deposit on the day and completes in 28 days.", `On a traditional lot the buyer pays a 10% deposit on the day and completes in 28 days. On a conditional lot they pay a reservation fee and exchange within ${AMB_D} days.`],
  ]],
  // ---- guides
  [(p) => p.startsWith("/guides/"), [
    ["The two auction methods, side by side, and who each one suits.", "The two auction methods, side by side, and who each one suits. We offer both."],
    ["A conditional online auction where the buyer usually has 28 working days to exchange and 56 to complete, and often pays a non-refundable reservation fee on top of the price.", `A conditional online auction. The winning bidder pays a non-refundable reservation fee on top of the price and then has a set time to exchange contracts: ${AMB_D} days at our auctions, unless the lot page says otherwise.`],
    ["A non-refundable reservation fee, often around 4.2% including VAT with a £6,000 minimum at houses that use it", "A non-refundable reservation fee, 3.5% (minimum £5,000) at our auctions, paid on top of the price"],
    ["We recommend the method lot by lot. Our fee is the same either way:", "We offer both and recommend the method lot by lot. Our seller fee is the same either way:"],
    ["In a traditional auction, you have exchanged contracts the moment the hammer falls.", `In a traditional auction, you have exchanged contracts the moment the hammer falls. In a conditional auction, you pay the reservation fee and have ${AMB_D} days to exchange.`],
    ["If accepted, you usually buy on the same auction terms: immediate exchange, 10% deposit and a fixed completion date.", `If accepted, you usually buy on the same terms as the lot: for a traditional lot, immediate exchange, a 10% deposit and a fixed completion date; for a conditional lot, a reservation fee and ${AMB_D} days to exchange.`],
    ["Block viewings, auction day, exchange on the day and completion around 28 days later.", `Block viewings, auction day, then exchange on the day and completion around 28 days later for a traditional auction, or up to ${AMB_D} days to exchange for a conditional one.`],
    ["On auction day, together with the deposit, which is usually 10% of your winning bid.", "On auction day, together with the deposit, which is usually 10% of your winning bid. On a conditional lot you pay a reservation fee on auction day instead, and the deposit at exchange."],
  ]],
  // ---- every page, last: the seller fee is no longer the same for both kinds of auction (conditional = entry fee only, Thanby 22 Dec 13:26 UK)
  [() => true, [["Our seller fee is the same either way.", "Sellers pay us less for a conditional sale, because the buyer pays a reservation fee."]]],
];
const AMB_SITEMAP = ["<url><loc>https://assuredestates.co.uk/auctions/buying-guide</loc><lastmod>2026-12-20</lastmod></url>",
  "<url><loc>https://assuredestates.co.uk/auctions/buying-guide</loc><lastmod>2026-12-22</lastmod></url><url><loc>https://assuredestates.co.uk/auctions/selling-guide</loc><lastmod>2026-12-22</lastmod></url>"];

// ---- Auction fees (Thanby, 22 Dec 2026: final auction fees, all + VAT; paid extras) ----
// Thanby 11:28 UK "we will be VAT registered from the get go", then picked "2.25% sellers, buyers under rivals" (11:37 UK).
// Every auction fee line on the site, and the auction parts of the calculators, say the new fees. Agency lines that
// share a sentence say "+ VAT" too. {V} is " + VAT" (empty when AMF.vat is 0); see amfFill for the other placeholders.
// Old text is matched with or without "+ VAT" / "plus VAT" / "(£x)" totals, so it works whichever VAT wording is live.
// Buyer fee on a traditional lot: bPct > 0 means bPct% of the winning bid with a bMin minimum; bPct 0 means the price bands
// (one band with no upper limit = a flat fee whatever the price; Thanby 22 Dec 12:56 UK: beat Bond Wolfe's flat fee on dearer lots too).
// PRICES INCLUDE VAT (Thanby 22 Dec 13:47 UK: consumer prices shown with VAT already in, no "+ VAT" anywhere; 13:48 UK
// "Neat rounded figures"). So every amount below already includes VAT, and incl: true stops the code adding it again.
// Before VAT these were: entry £295, 1.25% min £1,750, reservation 3% min £5,000, buyer fee £2,000, admin £195.
const AMF = { vat: 0.2, incl: true, entry: 350, tPct: 1.5, tMin: 2100,
  // Conditional sellers: an entry fee and no commission (Thanby 22 Dec 13:26 UK). cPct > 0 brings a commission back.
  cEntry: 350, cPct: 0, cMin: 0, rPct: 3.6, rMin: 6000, admin: 235, id: 0,
  bPct: 0, bMin: 2400, bands: [[Infinity, 2400]],
  // Our estate agency fees, for the sentences that mention them (the VAT thread sets these elsewhere on the site).
  ag: { pct: 1.2, com: 2.4, comMin: 6000, wd: 360 },
  // Paid extras (Thanby 22 Dec): drone, video tour, premium portal listing, EPC, fast-track, key holding a month, proxy or phone bid, withdrawal.
  x: { drone: 180, video: 180, portal: 120, epc: 115, fast: 240, keys: 60, proxy: 115, wd: 600 },
  // "We'll match or beat a written quote" on /fees (Thanby 22 Dec 12:58 UK: flexi pricing to beat everyone, floor = the platform's £2,000 + VAT a sale). Thanby said yes 22 Dec 13:28 UK.
  beat: true,
  // No entry fee for a home already on the market with our estate agency (Thanby 22 Dec 13:41 UK). The seller still pays their solicitor for the legal pack, which the buyer repays.
  agencyFree: true,
  // true = "+ VAT" after each of our fees. false = clean prices with one VAT line per page (Thanby picked that 22 Dec 13:45 UK; on hold because ASA advice says consumer fees should be quoted including VAT).
  vatSuffix: true };
// AMF_SV: write " + VAT" after a fee. AMF_PLUS: the stored figures are before VAT (so "plus VAT" is true).
const AMF_SV = AMF.vat && AMF.vatSuffix && !AMF.incl;
const AMF_PLUS = AMF.vat && !AMF.incl;
const AMF_MATCH = '<style>.amf-match{margin:0 48px 40px;padding:28px 32px;border:1px solid #DDE2E7;background:#F6F8FA}@media (max-width:640px){.amf-match{margin:0 16px 32px;padding:22px 20px}}</style><section id="match" class="amf-match"><h2 style="font-family:Inter,Helvetica,Arial,sans-serif;font-weight:800;font-size:26px;line-height:1.2">Had a lower quote? We\'ll match or beat it</h2><p style="font-size:15px;line-height:1.55;margin-top:10px;color:#2B3138">If another auction house has quoted you lower seller fees for the same property, send us their written quote, dated in the last 30 days, and we\'ll match or beat it. The only limit is our own fixed cost on each sale: if a quote goes below it, we\'ll tell you the lowest we can do before you sign anything.</p><p style="font-size:15px;line-height:1.55;margin-top:10px;color:#2B3138">This covers seller fees. Buyer fees are set for each lot and shown before bidding, so they\'re the same for every bidder. <a href="https://wa.me/441218150208">Send us your quote on WhatsApp</a> or email it to enquiries@assuredestates.co.uk.</p></section>';
const AMF_FLAT = !AMF.bPct && AMF.bands.length === 1;
const amfGbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
const amfSeller = (p) => Math.max(p * AMF.tPct / 100, AMF.tMin);
const amfCond = (p) => AMF.cPct ? Math.max(p * AMF.cPct / 100, AMF.cMin) : 0;
const amfRes = (p) => Math.max(p * AMF.rPct / 100, AMF.rMin);
const amfInc = (n) => AMF.incl ? n : n * (1 + AMF.vat);
// Our estate agency fee on a price, as the page shows it (1.2% with VAT in, or 1% before VAT).
const amfAg = (p) => AMF.incl ? p * AMF.ag.pct / 100 : p * 0.01;
const AMF_SELL = "a {ENT} entry fee, then {T} of the sale price (minimum {TM}) for a traditional auction, or {CSELL} for a conditional one";
const AMF_BUY = "a buyer fee of {BR}{DEP}, on a traditional lot, or a {RP} reservation fee (minimum {RM}) on a conditional lot, plus a {ADM} admin fee";
const AMF_BOX = "Sellers: {ENT} entry fee, then {T} on completion (traditional), or {CSHORT} (conditional). Buyers: a buyer fee {BFR}{B0}, or a {RP} reservation fee, plus a {ADM} admin fee.";
const AMF_EXTRAS = "Optional extras for sellers: drone photos {XDR}, a video tour {XVI}, a premium portal listing {XPO}, an EPC {XEP}, a fast-track place in the next auction as a featured lot {XFA}, and key holding with meter readings for an empty property at {XKE} a month. Buyers can set their own automatic maximum bid online for free, or our team can bid for them by proxy or by phone for {PRX} a lot, charged only if they win. Legal pack reviews, surveys, conveyancing and finance are available through partner firms at their own prices; if we receive a referral fee, we tell you the firm and the amount in writing before you agree.";
const AMF_OTHER = "If you withdraw a lot after it goes live, the withdrawal fee is {WD} plus your solicitor's legal pack invoice. If a buyer we introduced buys before or after the auction, the same fees apply. An unsold lot can be re-entered once without a new entry fee." + (AMF.agencyFree ? " There's no entry fee to put a home we're already marketing through our estate agency into one of our auctions, and an unsold lot can move to our estate agency with nothing to pay up front." : "");
const AMF_BANDS = AMF_FLAT ? `a flat ${amfGbp(AMF.bands[0][1])}${AMF_SV ? " + VAT" : ""}, whatever the price` : AMF.bPct ? `${AMF.bPct}%${AMF_SV ? " + VAT" : ""} of the winning bid, minimum ${amfGbp(AMF.bMin)}${AMF_SV ? " + VAT" : ""}` : AMF.bands.map(([to, f], i) => (i === AMF.bands.length - 1 ? "and " : "") + amfGbp(f) + (to === Infinity ? " above" : " up to " + amfGbp(to))).join(", ").replace(", and ", " and ") + (AMF_PLUS ? ", all + VAT" : "");
const AMF_BUYJS = AMF.bPct ? `Math.max(p * ${AMF.bPct / 100}, ${AMF.bMin})` : "(" + AMF.bands.map(([to, f]) => to === Infinity ? String(f) : `p <= ${to} ? ${f} : `).join("") + ")";

// Worked examples (Thanby 22 Dec 10:46 UK: "we need to give sellers / buyers examples of this"). Pack and searches are
// the seller's solicitor's typical charges (a quote we were given: about £515 for the pack and £325 for searches).
const AMF_EX_P = [100000, 150000, 250000, 400000];
const amfBuyerFee = (p) => AMF.bPct ? Math.max(p * AMF.bPct / 100, AMF.bMin) : AMF.bands.find(([to]) => p <= to)[1];
const amfEx = () => {
  const X = (n) => AMF_SV ? amfGbp(n) + "{V}" : amfGbp(amfInc(n));
  const sT = (p) => X(amfSeller(p) + AMF.entry), sC = (p) => X(amfCond(p) + AMF.cEntry);
  const bT = (p) => X(amfBuyerFee(p) + AMF.admin + AMF.id), bC = (p) => X(amfRes(p) + AMF.admin + AMF.id);
  const ents = AMF.entry === AMF.cEntry ? "the {ENTn} entry fee" : "the entry fee ({ENTn} for a traditional auction, {CENTn} for a conditional one)";
  const rows = (f1, f2) => AMF_EX_P.map((p) => `<tr><td>${amfGbp(p)}</td><td>${f1(p)}</td><td>${f2(p)}</td></tr>`).join("");
  return `<h3>What sellers pay: examples</h3> <table><tr><th>Sale price</th><th>Traditional auction</th><th>Conditional auction</th></tr>${rows(sT, sC)}</table> <p>These are our fees, including ${ents}${AMF_SV ? ", plus VAT" : AMF.vat ? " and VAT" : ""}. Before the auction you also pay your solicitor for the legal pack and searches, typically about £840 for a freehold or £930 for a leasehold. When the lot sells, the buyer repays that, and our fee comes out of the sale money. If it doesn't sell, there is no commission to pay.</p> <h3>What buyers pay: examples</h3> <table><tr><th>Winning bid</th><th>Traditional lot</th><th>Conditional lot</th></tr>${rows(bT, bC)}</table> <p>This is our buyer fee or reservation fee, plus the {ADMn} admin fee${AMF_SV ? ", plus VAT" : AMF.vat ? ", including VAT" : ""}, paid when the lot ends. Buyers also repay the seller's legal pack and searches (typically about £840), and pay stamp duty and their own solicitor. On a traditional lot the 10% deposit is part of the price.</p>`;
};
const amfExText = () => {
  const l = (f) => AMF_EX_P.map((p, i) => (i === AMF_EX_P.length - 1 ? "and " : "") + (AMF_SV ? f(p) : amfGbp(amfInc(+f(p).replace(/[£,]/g, "")))) + " on " + amfGbp(p)).join(", ") + (AMF_SV ? "{PV}" : AMF.vat ? ", including VAT" : "");
  return [["What would I pay as a seller? Some examples", `At a traditional auction our fees, including the {ENTn} entry fee, come to ${l((p) => amfGbp(amfSeller(p) + AMF.entry))}. ${AMF.cPct ? `At a conditional auction they come to ${l((p) => amfGbp(amfCond(p) + AMF.cEntry))}.` : "At a conditional auction you pay only the {CENTn} entry fee" + (AMF_SV ? "{PV}" : AMF.vat ? (AMF.incl ? " including VAT" : " (" + amfGbp(amfInc(AMF.cEntry)) + " including VAT)") : "") + ", whatever the price, with no commission.{AGF}"} Before the auction you also pay your solicitor for the legal pack and searches, typically about £840 for a freehold, and the buyer repays that when the lot sells.`],
    ["What would I pay as a buyer? Some examples", `On a traditional lot, our buyer fee and the {ADMn} admin fee come to ${l((p) => amfGbp(amfBuyerFee(p) + AMF.admin + AMF.id))}. On a conditional lot, the {RPn} reservation fee (minimum {RMN}) and the admin fee come to ${l((p) => amfGbp(amfRes(p) + AMF.admin + AMF.id))}. You also repay the seller's legal pack and searches, typically about £840, and pay stamp duty and your own solicitor.`]];
};

// Fee comparison chart (Thanby 22 Dec 10:56 UK: "a graph or chart on our website comparing our fees to our competitors").
// What each side pays on a £150,000 sale. Rival figures are from their own websites, checked 22 Dec 2026, VAT included.
const AMF_CMP_P = 150000;
const AMF_CMP = {
  tSell: [["Assured Estates", () => amfInc(amfSeller(AMF_CMP_P) + AMF.entry), () => `${amfGbp(AMF.entry)} entry fee and ${AMF.tPct}% (${amfGbp(amfSeller(AMF_CMP_P))})${AMF_PLUS ? ", plus VAT" : ""}.`, 1],
    ["Under the Hammer", () => 3150, () => AMF.incl ? "2.1% including VAT. Marketing included." : "1.75% + VAT: £2,625 + £525 VAT. Marketing included.", 0],
    ["Typical traditional auction house", () => 4800, () => AMF.incl ? "3% and a £300 entry fee, including VAT." : "2.5% + VAT and a £250 entry fee + VAT.", 0]],
  tBuy: [["Assured Estates", () => amfInc(amfBuyerFee(AMF_CMP_P) + AMF.admin + AMF.id), () => (AMF_FLAT ? `${amfGbp(amfBuyerFee(AMF_CMP_P))} flat buyer fee` : AMF.bPct ? `${AMF.bPct}% buyer fee (${amfGbp(amfBuyerFee(AMF_CMP_P))}${amfBuyerFee(AMF_CMP_P) === AMF.bMin ? " minimum" : ""})` : `${amfGbp(amfBuyerFee(AMF_CMP_P))} buyer fee`) + " and {ADMn} admin fee" + (AMF_PLUS ? ", plus VAT" : "") + ".", 1],
    ["Bond Wolfe", () => 2700, () => AMF.incl ? "£2,700 buyer's fee, including VAT." : "£2,250 + VAT buyer's fee.", 0],
    ["Under the Hammer", () => 3150, () => AMF.incl ? "2.1% including VAT, minimum £3,000." : "1.75% + VAT, minimum £2,500 + VAT.", 0]],
  cBuy: [["Assured Estates", () => amfInc(amfRes(AMF_CMP_P) + AMF.admin + AMF.id), () => `${AMF.rPct}% reservation fee (${amfGbp(amfRes(AMF_CMP_P))}${amfRes(AMF_CMP_P) === AMF.rMin ? " minimum" : ""}) and {ADMn} admin fee${AMF_PLUS ? ", plus VAT" : ""}.`, 1],
    ["iamsold", () => 6750, () => "Reservation fee usually 4.5% including VAT, minimum £6,600 including VAT.", 0]],
};
const AMF_CSS = '<style id="amfc-css">.amfc-wrap{padding:56px 48px 0}.amfc{margin:0}.amfc h2{font-family:Inter,Helvetica,Arial,sans-serif;font-weight:800;font-size:32px;line-height:1.15;margin:0}.amfc-sub{color:#56606A;margin-top:8px;font-size:16px;line-height:1.5}.amfc-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:22px}.amfc-fig{margin:0}.amfc-fig figcaption{font-weight:700;font-size:16px;color:#1E2328;padding-bottom:8px;border-bottom:1px solid #D8DDE2}.amfc-fig ul{list-style:none!important;margin:0!important;padding:0!important;counter-reset:none}.amfc-fig li.amfc-row{position:relative;padding:11px 0 9px!important;margin:0!important;outline:none;cursor:default;list-style:none!important}.amfc-fig li.amfc-row::before,.amfc-fig li.amfc-row::marker{content:none!important;display:none!important}.amfc-n{display:block;font-size:14px;color:#1E2328;line-height:1.35}.amfc-us .amfc-n{font-weight:700}.amfc-t{display:flex;align-items:center;gap:10px;margin-top:6px}.amfc-b{display:block;height:16px;border-radius:0 4px 4px 0;background:#838C96;min-width:4px;flex:none}.amfc-us .amfc-b{background:#2F4558}.amfc-v{font-size:15px;font-weight:700;color:#1E2328;white-space:nowrap}.amfc-tip{display:none;position:absolute;left:0;top:calc(100% - 4px);z-index:6;background:#1E2328;color:#fff;font-size:13px;line-height:1.4;padding:8px 10px;max-width:320px;box-shadow:0 6px 18px rgba(0,0,0,.18)}.amfc-row:hover .amfc-tip,.amfc-row:focus .amfc-tip{display:block}.amfc-row:hover .amfc-b,.amfc-row:focus .amfc-b{filter:brightness(.9)}.amfc-row:focus-visible{box-shadow:0 0 0 2px #2F4558}.amfc-sec{font-family:Inter,Helvetica,Arial,sans-serif;font-weight:800;font-size:20px;color:#1E2328;margin:30px 0 0}.amfc-sec span{display:block;font-weight:400;font-size:14px;color:#56606A;margin-top:4px}.amfc-card{font-size:14px;line-height:1.55;color:#1E2328;border-top:1px solid #D8DDE2;padding-top:10px}.amfc-card b{display:block;font-size:16px;margin-bottom:6px}.amfc-note{font-size:13px;color:#56606A;line-height:1.55;margin-top:16px}.amfc-note a{color:inherit;text-decoration:underline}@media(max-width:760px){.amfc-wrap{padding:40px 20px 0}.amfc-grid{grid-template-columns:1fr;gap:26px}.amfc h2{font-size:26px}}</style>';
function amfChart() {
  // one scale for every panel, so bar lengths can be compared across the chart
  const top = Math.max(...Object.values(AMF_CMP).flat().map((r) => r[1]()));
  const fig = (cap, rows, k) => `<figure class="amfc-fig"><figcaption>${cap}</figcaption><ul>` + rows.map(([n, v, t, us], i) => { const val = v(), id = `amfc-${k}${i}`;
    return `<li class="amfc-row${us ? " amfc-us" : ""}" tabindex="0" aria-describedby="${id}"><span class="amfc-n">${n}</span><span class="amfc-t"><span class="amfc-b" style="width:${Math.round(val / top * 72)}%"></span><span class="amfc-v">${amfGbp(val)}</span></span><span class="amfc-tip" id="${id}" role="tooltip">${t()}</span></li>`; }).join("") + `</ul></figure>`;
  const sort = (rows) => rows.slice().sort((a, b) => a[1]() - b[1]());
  const cSell = amfCond(AMF_CMP_P);
  return AMF_CSS + `<div class="amfc" id="fee-comparison"><h2>How our auction fees compare</h2><p class="amfc-sub">What you pay on a £150,000 sale, including VAT${AMF.vat ? ", so every firm is compared like for like" : " where the firm charges it. Our fees have no VAT"}. Traditional and conditional auctions work differently, so we compare them separately.</p>`
    + `<h3 class="amfc-sec">Traditional auction<span>The sale is binding when bidding ends, and completes about 28 days later.</span></h3><div class="amfc-grid">${fig("Selling: what the seller pays", sort(AMF_CMP.tSell), "s")}${fig("Buying: what the buyer pays", sort(AMF_CMP.tBuy), "b")}</div>`
    + `<h3 class="amfc-sec">Conditional auction<span>The winning bidder pays a reservation fee, then exchanges contracts within 28 days.</span></h3><div class="amfc-grid">${fig("Buying: what the buyer pays", sort(AMF_CMP.cBuy), "c")}<div class="amfc-card"><b>Selling a conditional lot</b>${AMF.cPct ? `With us the seller pays the {CENTn} entry fee and ${AMF.cPct}% (${amfGbp(cSell)})${AMF_PLUS ? ", plus VAT" : ""}` : "With us the seller pays only the {CENTn} entry fee" + (AMF_PLUS ? ", plus VAT" : "") + ", with no commission"}, so ${amfGbp(amfInc(cSell + AMF.cEntry))} in all on £150,000${AMF.vat ? ", including VAT" : ""}. ${AMF.agencyFree ? " If we're already selling the home through our estate agency, there's no entry fee either." : ""} iamsold usually charges the seller no selling fee, because its buyer's reservation fee pays for the sale.</div></div>`
    + `<p class="amfc-note">Other firms' figures are from their own published prices, checked on 22 December 2026. The typical traditional auction house figure is ${AMF.incl ? "3% with a £300 entry fee, both including VAT" : "2.5% plus VAT with a £250 entry fee plus VAT"}. iamsold's reservation fee can vary by property. The figures leave out the deposit, stamp duty, solicitors and legal pack costs, which you pay whoever you use. Fees can change.</p></div>`;
}
const AMF_RULES = [
  // ---- older guides and pages that still quoted the old 1.5% fee with no entry fee (Thanby 22 Dec 11:59 UK)
  [(p) => p.startsWith("/guides") || ["/buy", "/register", "/terms-of-business", "/developers-and-land", "/commercial", "/auctions/buying-guide"].includes(p) || p.startsWith("/estate-agents-"), [
    // guides index and auction guide cards
    ['<div class="v">1.5% + VAT</div><p>Sellers and buyers, minimum £2,000 + VAT. No entry fee. Legal pack, marketing, floor plan, EPC and photos included.</p>', '<div class="v">From {CENTn}</div><p>Sellers: a {ENT} entry fee, then {T} (traditional, minimum {TM}), or {CSELL} (conditional). Buyers: a buyer fee of {BR}{BY} or a {RP} reservation fee, plus a {ADM} admin fee.</p>'],
    ["Our 1.5% set against other auction houses, with worked figures.", "Our auction fees set against other auction houses, with worked figures."],
    ["Legal pack<small>We cover the cost</small>", "Legal pack<small>From your solicitor</small>"],
    ["Auction day<small>Bidding live or online</small>", "Bidding<small>Timed, online</small>"],
    ["Exchange<small>On the fall of the hammer</small>", "Exchange<small>When bidding ends</small>"],
    // single guides
    ["Pay the 10% deposit and our buyer fee of 1.5% + VAT (minimum £2,000 + VAT) on the day.", "Pay the 10% deposit, our buyer fee ({BR}{BY}) and the {ADM} admin fee on the day. On a conditional lot you pay a {RP} reservation fee (minimum {RM}) instead, then exchange within 28 days."],
    ["Assured Estates deducts its fee on completion: 1.5% plus VAT, £2,000 minimum, nothing else.", "At a traditional auction, Assured Estates takes {T} (minimum {TM}) from the sale money on completion, after the {ENT} entry fee paid when the lot was listed. At a conditional auction we charge {CONLY}."],
    ["Fees paid to Assured Estates, 1% plus VAT or 1.5% plus VAT, are allowable costs.", "Fees paid to Assured Estates, such as our {AG} agency fee or our auction entry fee and seller fee, are allowable costs."],
    ["Assured Estates is paid from the proceeds on completion: 1% plus VAT through the agency or 1.5% plus VAT at auction. Nothing is paid upfront.", "Through the agency, Assured Estates is paid {AG} from the proceeds on completion. At a traditional auction it is a {ENT} entry fee when the lot is listed, then {T} on completion; at a conditional auction, {CONLY}. At auction you also pay your solicitor for the legal pack, which the buyer repays when the lot sells."],
    ["Our agency route is 1% plus VAT and auction 1.5% plus VAT, both with a free valuation to help you compare.", "Our agency route is {AG}; at auction it is a {ENT} entry fee, then {T} (traditional), or {CSELL} (conditional). Both come with a free valuation to help you compare."],
    ["<td>High: exchange on the day</td>\n<td>1.5% + VAT, £2,000 minimum, no entry fee</td>", "<td>High: exchange on the day</td>\n<td>{ENT} entry fee, then {T}, minimum {TM}</td>"],
    ["<td>Good: buyer pays a reservation fee</td>\n<td>1.5% + VAT, £2,000 minimum, no entry fee</td>", "<td>Good: buyer pays a reservation fee</td>\n<td>{CSHORTC}</td>"],
    ['With no entry fee and the <a class="gx" href="/guides/what-is-in-an-auction-legal-pack">legal pack</a>, marketing, floor plan, EPC and photographs included, there is nothing to pay upfront.', 'The {ENT} entry fee covers photographs, the floor plan and marketing, and the rest of our fee comes from the sale money on completion. You pay your solicitor for the <a class="gx" href="/guides/what-is-in-an-auction-legal-pack">legal pack</a>, and the buyer repays it when the lot sells.'],
    ["or auction at 1.5% plus VAT for speed,", "or auction, with seller fees from {CENT}, for speed,"],
    ["Our fee is 1.5% plus VAT with a £2,000 minimum per lot and no entry fee, and portfolio landlords get a free appraisal of the whole holding.", "Our fees are a {ENT} entry fee per lot, then {T} (minimum {TM}) at a traditional auction, or {CSELL} at a conditional one, and portfolio landlords get a free appraisal of the whole holding."],
    ["and selling at auction at 1.5% with no entry fee.", "and selling at auction."],
    ["Auction fee 1.5% plus VAT, £2,000 minimum, no entry fee. Developers get a free appraisal of any site.", "Auction fees: a {ENT} entry fee, then {T} (minimum {TM}) traditional, or {CSELL} conditional. Developers get a free appraisal of any site."],
    ["1% plus VAT through the agency or 1.5% plus VAT at auction with no entry fee.", "{AG} through the agency, or at auction a {ENT} entry fee, then {T} (traditional), or {CSELL} (conditional)."],
    ["<td>1% + VAT agency or 1.5% + VAT auction</td>", "<td>{AG} agency, or auction from {CENT}</td>"],
    ["<td>1.5% + VAT auction, free investment appraisal</td>", "<td>Auction from {CENT}, free investment appraisal</td>"],
    ["With Assured Estates there is no entry fee to lose and the fee is 1.5% plus VAT with a £2,000 minimum.", "With Assured Estates you pay a {ENT} entry fee, then {T} (minimum {TM}) at a traditional auction, or {CSELL} at a conditional one."],
    ["and why auction with no entry fee works.", "and why auction works."],
    ["Our fee at auction is 1.5% plus VAT with a £2,000 minimum and no entry fee; the legal pack, marketing, floor plan, EPC and photographs are included, so there is nothing to pay before the sale.", "At a traditional auction you pay a {ENT} entry fee, which covers photographs, the floor plan and marketing, then {T} (minimum {TM}) from the sale money on completion. At a conditional auction you pay {CONLY}. Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells. If you don't have a solicitor, tell us and we can arrange the legal pack for you through a firm we work with, at that firm's price; if we receive a referral fee, we tell you the amount in writing before you agree."],
    ["and what it costs with no entry fee.", "and what it costs."],
    ["Our fee is 1.5% plus VAT, £2,000 minimum, no entry fee, with a free investment appraisal.", "Our fees are a {ENT} entry fee, then {T} (minimum {TM}) at a traditional auction, or {CSELL} at a conditional one, with a free investment appraisal."],
    ["or 1.5% plus VAT at auction with a £2,000 minimum and no entry fee.", "or at auction a {ENT} entry fee, then {T} (minimum {TM}), or {CSELL} for a conditional sale."],
    ["Guides for sellers, with our 1% agency fee and 1.5% auction fee compared.", "Guides for sellers, with our 1% agency fee and our auction fees compared."],
    ["or auction at 1.5% + VAT with a £2,000 + VAT minimum.", "or auction with a {ENT} entry fee, then {T} (minimum {TM}), or {CSELL} for a conditional sale."],
    ['At Assured Estates, sellers and buyers each pay one fee of 1.5% plus VAT (minimum £2,000 + VAT), printed beside every <a class="gx" href="/guides/guide-price-vs-reserve-price">guide price</a>, so there is nothing extra to find in our small print.', 'At Assured Estates, every buyer cost is printed beside the <a class="gx" href="/guides/guide-price-vs-reserve-price">guide price</a>: our buyer fee of {BR}{BY} (or a {RP} reservation fee on a conditional lot), the {ADM} admin fee and any repayment of the seller\'s legal pack costs.'],
    ["With Assured Estates there is no entry fee, so nothing is lost if the lot does not sell, and the fee is 1.5% plus VAT with a £2,000 minimum rather than a large discount on the price.", "With Assured Estates you pay a {ENT} entry fee, then {T} (minimum {TM}) if it sells, rather than giving away a large discount on the price."],
    ["An auction sale at £194,000 with our 1.5% fee (£3,492 including VAT) leaves you around £25,000 better off, in a similar timescale.", () => { const f = amfInc(amfSeller(194000) + AMF.entry); return `An auction sale at £194,000 with our fees (${amfGbp(f)}, including the entry fee${AMF.vat ? " and VAT" : ""}) leaves you around ${amfGbp(Math.round((194000 - 165000 - f) / 1000) * 1000)} better off, in a similar timescale.`; }],
    ["Selling with Assured Estates: 1.5% plus VAT at auction with a £2,000 minimum and no entry fee (legal pack, marketing and photographs included), or 1% plus VAT through the agency.", "Selling with Assured Estates: at auction, a {ENT} entry fee, then {T} (minimum {TM}), or {CSELL} for a conditional sale; or through the agency at {AGC} for commercial property (minimum {AGCM})."],
    // page descriptions
    ["auction at 1.5% + VAT, and your rights.", "auction from {CENT}, and your rights."],
    ["auction at 1.5% + VAT with a £2,000 + VAT minimum, and your cancellation rights.", "auction with a {ENT} entry fee, then {T} (minimum {TM}), or {CSELL} at a conditional auction, and your cancellation rights."],
    ["with our 1% + VAT agency fee and 1.5% + VAT auction fee compared.", "with our {AG} agency fee and our auction fees compared."],
    ["how to choose between agency at 1% and auction at 1.5%, and where", "how to choose between agency at 1% and auction, and where"],
    // town agency pages
    ["start in late June 2027 at 1.5% + VAT (minimum £2,000 + VAT).", "start in late June 2027, with seller fees from {CENT}."],
    // /buy and /register
    ["<td>1.5% + VAT of the winning bid, minimum £2,000 + VAT, shown beside every guide price. No buyer's premium or admin fee on top.</td>", "<td>On a traditional lot, a buyer fee of {BR}{DEP}. On a conditional lot, a {RP} reservation fee (minimum {RM}). Both come with a {ADM} admin fee, and every fee is shown beside the guide price.</td>"],
    ["<b>Auction</b>1.5% + VAT, minimum £2,000 + VAT, shown beside every guide price.", "<b>Auction</b>Buyer fee {BR}{BY}, or a {RP} reservation fee, plus a {ADM} admin fee."],
    ["Viewings and auction legal packs are free. Apart from the ID checks on an open-market purchase, your only other costs are your own solicitor, any survey and stamp duty.", "Viewings are free, and auction legal packs are free to download. On top of our fees you pay your own solicitor, any survey and stamp duty, and at auction you usually repay the seller's legal pack costs."],
    ["Auction buyer fee 1.5% + VAT, minimum £2,000 + VAT.", "Auction buyer fee {BR}{BY}, or a {RP} reservation fee, plus a {ADM} admin fee."],
    // terms of business
    ["<li><b>Fee:</b> 1.5% of the sale price, plus VAT, with a minimum of £2,000 + VAT.</li>", "<li><b>Fees:</b> for a traditional auction, a {ENT} entry fee when the lot is listed, then {Tn} of the sale price{PV}, minimum {TM}, from the sale money on completion. For a conditional auction, {CONLY}.</li>"],
    ["<li><b>Included:</b> the legal pack (prepared with no upfront cost to you), photography, the catalogue and marketing.</li>", "<li><b>The entry fee covers</b> photography, the floor plan, the catalogue and marketing. Your solicitor prepares the legal pack and you pay them for it; the buyer repays that cost when the lot sells.</li>"],
    ["<li><b>Nothing to pay if the lot doesn't sell.</b></li>", "<li><b>If the lot doesn't sell,</b> there is no seller fee, and you can re-enter it once without a new entry fee. Withdrawing a lot after it goes live costs {WD} plus your solicitor's legal pack invoice.</li>"],
    ["<li><b>Contracts exchange when the lot is sold,</b> with completion normally 28 days later, under the conditions of sale in the legal pack.</li>", "<li><b>Traditional lots:</b> contracts exchange when bidding ends, with completion normally 28 days later. <b>Conditional lots:</b> the buyer pays a reservation fee and exchanges within 28 days. Both follow the conditions of sale in the legal pack.</li>"],
    ["<li>Buyers also pay us a fee of 1.5% + VAT (minimum £2,000 + VAT), shown beside every guide price.</li>", "<li>Buyers also pay us a buyer fee of {BR}{BY} on a traditional lot, or a {RP} reservation fee (minimum {RM}) on a conditional lot, plus a {ADM} admin fee, all shown beside the guide price.</li>"],
    ["<p>Last updated 21 December 2026.</p>\n</div>\n</article>", "<p>Last updated 22 December 2026.</p>\n</div>\n</article>"],
    // developers and land, commercial
    ["We confirm the fee for your site in writing before you instruct us, there is nothing to pay up front and nothing to pay if it does not sell.", "We confirm the fee for your site in writing before you instruct us. Through our estate agency there is nothing to pay up front and no fee if it does not sell; at auction there is a {ENT} entry fee when the lot is listed."],
    ["<li>Nothing to pay upfront</li>", "<li>No upfront fee on the open market</li>"],
    // the auction buying guide (served by the auction platform)
    ["<span>1.5% + VAT of the winning bid, minimum £2,000 + VAT</span>", "<span>{BR}{BY} on a traditional lot, or a {RP} reservation fee, plus {ADM} admin</span>"],
    ["a deposit of 10% of the price (minimum £5,000) and the buyer fee of 1.5% + VAT, minimum £2,000 + VAT.", "a deposit of 10% of the price (minimum £5,000), our buyer fee ({BR}{BY}) and the {ADM} admin fee. On a conditional lot you pay a {RP} reservation fee (minimum {RM}) when bidding ends, then the deposit when you exchange within 28 days."],
    ["the buyer fee of 1.5% + VAT, minimum £2,000 + VAT, and £50 + VAT (£60) for ID checks.", "our buyer fee of {BR}{BY} (or a {RP} reservation fee on a conditional lot) and a {ADM} admin fee."],
    ["<tr><td>Buyer fee<small>1.5% + VAT, minimum £2,000 + VAT. Here: £2,250 + £450 VAT.</small></td><td>£2,700</td></tr>", `<tr><td>Buyer fee<small>${AMF_FLAT ? "{BR}, whatever the price." : "{BR}{BY}. Here: {B:150000}."}</small></td><td>{BFI:150000}</td></tr>\n<tr><td>Admin fee<small>{ADM}, once per purchase.</small></td><td>{AI}</td></tr>`],
    ["<td>Due on the day<small>Your £5,000 card hold goes towards this.</small></td><td>£17,760</td>", "<td>Due on the day<small>Your £5,000 card hold goes towards this.</small></td><td>{DAY:150000}</td>"],
    ["Our lots are sold unconditionally in this way unless the lot page says otherwise. We don't charge a reservation fee or a buyer's premium on top of the buyer fee.", "That is how a traditional lot works. On a conditional lot the winning bidder pays a {RP} reservation fee (minimum {RM}) instead of our buyer fee, then exchanges contracts within 28 days. Every lot page says which type it is."],
    [", just as an auctioneer waits before bringing the hammer down. So there is nothing to gain by waiting until the last second.", ", so nobody can snatch a lot in the last second, and there is nothing to gain by waiting."],
    ['<span>Buyer fee</span><b data-g="fee">£2,250</b></div><div><span>VAT on the buyer fee</span><b data-g="vat">£450</b>', '<span>Buyer fee and {ADMn} admin fee</span><b data-g="fee">{BA:150000}</b></div><div><span>' + (AMF.incl ? "Of which VAT" : "VAT on those fees") + '</span><b data-g="vat">{BAV:150000}</b>'],
    ['<b data-g="day">£17,760</b>', '<b data-g="day">{DAY:150000}</b>'],
    [/var fee=Math\.max\(T\.m,Math\.round\(p\*T\.f\/100\)\)/g, () => `var fee=Math.round(${AMF_BUYJS})+${AMF.admin}`],
    ["vat=Math.round(fee*T.v/100)", AMF.incl ? "vat=Math.round(fee/6)" : "vat=Math.round(fee*T.v/100)"],
    ["day:dep+fee+vat+T.i", AMF.incl ? "day:dep+fee+T.i" : "day:dep+fee+vat+T.i"],
  ]],
  // ---- every page
  [() => true, [
    ["<td>1.5%–2.5% + VAT, minimum often £2,500–£3,000</td>", AMF.incl ? "<td>1.8%–3% including VAT, minimum often £3,000–£3,600</td>" : "<td>1.5%–2.5% + VAT, minimum often £2,500–£3,000</td>"],
    ["<td>£0–£500 + VAT, sometimes payable even if unsold</td>", AMF.incl ? "<td>£0–£600 including VAT, sometimes payable even if unsold</td>" : "<td>£0–£500 + VAT, sometimes payable even if unsold</td>"],
    ["<td>Admin fee £1,000–£1,500 + VAT, plus a premium of 0%–2.5% + VAT on some lots</td>", AMF.incl ? "<td>Admin fee £1,200–£1,800, plus a premium of 0%–3% on some lots, including VAT</td>" : "<td>Admin fee £1,000–£1,500 + VAT, plus a premium of 0%–2.5% + VAT on some lots</td>"],
    [/(<b>Auction(?: fees| \(first sale June 2027\))?<\/b>)1\.5%(?: \+ VAT)? for sellers and buyers, minimum (?:£|&pound;)2,000(?: \+ VAT)?\.(?: No entry fee[;.] [Ll]egal pack, [a-zA-Z ,]+ included\.)?/g, "$1" + AMF_BOX],
    ["Auction 1.5% + VAT for sellers and buyers; estate agency 1% + VAT.", "Auction from {CENT}; estate agency {AG}."],
    // the agency-or-auction slider (about 29 pages) and the buyer costs slider
    ["It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction.", "It uses our own fees: {AG} with our estate agency, and a {ENT} entry fee plus {T} (minimum {TM}) for a traditional auction."],
    ["Our auction fee has a minimum of £2,000 + VAT. Solicitor's costs", "Our traditional auction fee has a minimum of {TM}, plus the {ENT} entry fee. Solicitor's costs"],
    ["The buyer's fee has a minimum of £2,000 + VAT. Check each lot's legal pack", "It shows a traditional lot: our buyer fee{BY}, plus the {ADM} admin fee. Check each lot's legal pack"],
    ['<input type="hidden" id="gc-fu" value="1.5">', '<input type="hidden" id="gc-fu" value="{TP}">'],
    [/<label>Buyer's fee<span class="gc-in"><input type="text" inputmode="decimal" id="gc-fu" value="1\.5"><span class="gc-u">%(?: \+ VAT)?<\/span><\/span><\/label>/g, '<label>Buyer fee<span class="gc-in"><input type="text" id="gc-fu" value="By price band" readonly></span></label>'],
  ]],
  // ---- the 19 local auction pages
  [(p) => p.startsWith("/property-auction-"), [
    ["On a £130,000 terrace our auction fee is the £2,000 + VAT minimum, while our <a class=\"gx\" href=\"/estate-agency\">estate agency</a> fee would be £1,300 + VAT.", "On a £130,000 terrace our traditional auction fee is the {TM} minimum plus the {ENT} entry fee, while our <a class=\"gx\" href=\"/estate-agency\">estate agency</a> fee would be {AGP:130000}."],
    ["Online only, with an automatic maximum bid if you prefer.", "Online, with a free automatic maximum bid if you prefer, or our team can bid for you by proxy or phone for {PRX} a lot, charged only if you win."],
    [/1\.5%(?: \+ VAT)?(?: \(min (?:£|&pound;)2,000(?: \+ VAT)?\))?(?:,| and) nothing upfront\./g, "seller fees from {CENT}."],
    ["<li>Fee: 1.5% + VAT, min £2,000 + VAT</li>", "<li>Fees: from {CENT}</li>"],
    ["<b>£0 upfront</b><span>and nothing to pay if it doesn't sell</span>", "<b>{ENT} entry fee</b><span>covers photos and marketing; the rest is paid on completion</span>"],
    ["Photos, marketing and the legal pack are included in our fee, with nothing to pay up front.", "Photos and marketing are covered by the {ENT} entry fee, and your solicitor prepares the legal pack."],
    [/<b>Auction: 1\.5%(?: \+ VAT)? of the sale price, minimum (?:£|&pound;)2,000(?: \+ VAT)?<\/b>, paid only if your property sells\. There is no entry fee, and the (<a [^>]*>legal pack<\/a>), photos and marketing are included\. On a (?:£|&pound;)([\d,]+) ([^<.]*?) in ([^<.,]*?), our fee would be (?:£|&pound;)[\d,]+(?: \+ VAT)?(?: \((?:£|&pound;)[\d,]+(?: in total)?\))?\.(?: The (?:£|&pound;)2,000(?: \+ VAT)? minimum applies to sales up to about (?:£|&pound;)133,000, which covers many homes here\.)?/g,
      (m, link, price, type, town) => { const p = Number(price.replace(/,/g, "")); return `<b>Auction: ${AMF_SELL}</b>. The entry fee covers photos, the floor plan and marketing, and the rest is paid from the sale money on completion. Your solicitor prepares the ${link}, and the buyer repays its cost when the lot sells. On a £${price} ${type} in ${town} sold by traditional auction, our fee would be ${amfGbp(amfSeller(p))}{V} plus the {ENT} entry fee.` + (p * AMF.tPct / 100 < AMF.tMin ? " The {TM} minimum applies to traditional sales up to about {TMAX}." : ""); }],
    ["Buyers pay the same fee, 1.5% + VAT with a £2,000 + VAT minimum, on top of the winning bid. It is shown beside every", `Buyers pay ${AMF_BUY}, on top of the winning bid. Every fee is shown beside the`],
    ["<h3>What happens if my property doesn't sell at auction?</h3><p>You pay us nothing.", "<h3>What happens if my property doesn't sell at auction?</h3><p>There is no seller fee. The {ENT} entry fee isn't refunded, and you pay your solicitor for the legal pack."],
    ['"What happens if my property doesn\'t sell at auction?","acceptedAnswer":{"@type":"Answer","text":"You pay us nothing.', '"What happens if my property doesn\'t sell at auction?","acceptedAnswer":{"@type":"Answer","text":"There is no seller fee. The {ENT} entry fee isn\'t refunded, and you pay your solicitor for the legal pack.'],
    ["Not usually. On a £130,000 terrace our auction fee is the £2,000 + VAT minimum, while our estate agency fee would be £1,300 + VAT.", "Not usually. On a £130,000 terrace our traditional auction fee is the {TM} minimum plus the {ENT} entry fee, while our estate agency fee would be {AGP:130000}."],
    // Solihull (bundler page)
    ["Our auctions are online with telephone bidding, so Solihull sellers reach buyers nationally, and local buyers see the full cost, 1.5% + VAT with a £2,000 + VAT minimum, beside every guide price.", "Our auctions are timed and online, and our team can bid for buyers by proxy or phone for {PRX} a lot, so Solihull sellers reach buyers nationally, and local buyers see every fee beside the guide price."],
    ["The same as everywhere we operate. Auction: 1.5% + VAT, minimum £2,000 + VAT, for sellers and for buyers, so £2,775 + VAT on a £185,000 semi.", "The same as everywhere we operate. Auction: a {ENT} entry fee, then {T} (minimum {TM}) for a traditional auction, or {CSELL} for a conditional one, so {S:185000} plus the entry fee on a £185,000 semi sold by traditional auction."],
    ["There is no entry fee and no legal pack charge on either route.", "At auction your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells."],
    ["<li>Legal pack, photography and marketing with nothing upfront</li><li>A choice of auction at 1.5% + VAT or open market at 1% + VAT</li>", "<li>Photography and marketing for a {ENT} entry fee at auction</li><li>A choice of auction from {CENT} or the open market at {AG}</li>"],
  ]],
  // ---- /auctions
  [(p) => p === "/auctions", [
    // the fee chart is on /fees only (Thanby 22 Dec 13:40 UK: not loads of reference points to competitors)
    ["see our published fees: 1.5% + VAT, minimum £2,000 + VAT.", "see our published fees: from {CENT} for sellers, and every buyer fee."],
    ["Seller fee 1.5% + VAT, minimum £2,000 + VAT.", "Seller fees from {CENT}."],
    ["<span>1.5% + VAT, minimum £2,000 + VAT, and nothing to pay if it does not sell</span>", "<span>{ENT} entry fee, then {T} on completion (traditional), or {CSHORT} (conditional)</span>"],
    ["Photos, marketing and the legal pack are included in our fee, with no entry fee to pay up front.", "Photos and marketing are covered by the {ENT} entry fee, and your solicitor prepares the legal pack."],
    ["<table><tr><th></th><th>Fee</th><th>What's included</th></tr>", "<table><tr><th></th><th>Fee</th><th>Good to know</th></tr>"],
    ["<tr><td><b>Sellers</b></td><td>1.5% + VAT, minimum £2,000 + VAT</td><td>Legal pack, photography and marketing. No entry fee, and nothing to pay if the lot doesn't sell.</td></tr>\n<tr><td><b>Buyers</b></td><td>1.5% + VAT of the winning bid, minimum £2,000 + VAT</td><td>Shown beside every guide price, so you know the full cost before you bid. No buyer's premium or admin fee on top.</td></tr>\n</table>\n<p>Full details are on our <a href=\"/fees\">fees page</a>.</p>",
      `<tr><td><b>Sellers, traditional</b></td><td>{ENT} entry fee, then {T} of the sale price, minimum {TM}</td><td>The entry fee covers photography, the floor plan and marketing. The rest is paid from the sale money on completion. No commission if the lot doesn't sell.{AGF}</td></tr>\n<tr><td><b>Sellers, conditional</b></td><td>${AMF.cPct ? "{CENT} entry fee, then {C} of the sale price, minimum {CM}" : "{CENT} entry fee, no commission"}</td><td>${AMF.cPct ? "Lower, because the buyer pays a reservation fee." : "The buyer's reservation fee pays for the sale. The entry fee covers photography, the floor plan and marketing.{AGF}"}</td></tr>\n<tr><td><b>Buyers, traditional</b></td><td>Buyer fee${AMF.bPct ? "" : " by price"}: ${AMF_BANDS}</td><td>Plus a {ADM} admin fee, paid when the lot ends, and the seller's legal pack costs at exchange.</td></tr>\n<tr><td><b>Buyers, conditional</b></td><td>Reservation fee of {RP} of the price, minimum {RM}</td><td>Plus a {ADM} admin fee, paid when the lot ends, and the seller's legal pack costs at exchange.</td></tr>\n</table>\n<p>Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells. ${AMF_OTHER}</p>\n<p>${AMF_EXTRAS}</p>\n${amfEx()}\n<p>Full details are on our <a href="/fees">fees page</a>.</p>`],
  ]],
  // ---- /fees (bundler page: the swaps reach its JSON copy and the question list script too)
  [(p) => p === "/fees", [
    ["<p style=\"font-size:13px;color:#56606A;margin-top:10px;line-height:1.5\">Comparison figures are the published ranges we found in October 2026. Check each firm's own terms.</p>\n    </div>\n  </section>", () => "<p style=\"font-size:13px;color:#56606A;margin-top:10px;line-height:1.5\">Comparison figures are the published ranges we found in October 2026. Check each firm's own terms.</p>\n    </div>\n  </section>\n  <section class=\"amfc-wrap\">" + amfChart() + "</section>"],
    ["Auction 1.5% + VAT, minimum £2,000, for sellers and buyers.", "Auction: from {CENT} for sellers; buyer fees shown on every lot."],
    [/>1\.5% to 2\.5% \+ VAT<(\/|\\u002F)sc-raw-td>/g, AMF.incl ? ">1.8% to 3% incl. VAT<$1sc-raw-td>" : ">1.5% to 2.5% + VAT<$1sc-raw-td>"],
    [/>1% to 1\.5% \+ VAT<(\/|\\u002F)sc-raw-td>/g, AMF.incl ? ">1.2% to 1.8% incl. VAT<$1sc-raw-td>" : ">1% to 1.5% + VAT<$1sc-raw-td>"],
    ["Our fees: 1% + VAT on the open market, 1.5% + VAT at auction. That is the whole list.", "Our fees: {AG} for homes, {AGC} for commercial property, and at auction a {ENT} entry fee plus {T} (traditional), or {CSELL} (conditional). Every fee is on this page."],
    ["At auction, sellers and buyers each pay 1.5% + VAT with a £2,000 + VAT minimum. No admin charge, no legal pack fee, no marketing fee on either route.", "At auction, sellers pay a {ENT} entry fee, then {T} on completion (traditional), or {CSELL} (conditional). Buyers pay a buyer fee or a reservation fee, plus a {ADM} admin fee. Every amount is below."],
    ['1.5%</div><p style="font-size:14px;color:#56606A;margin-top:8px;line-height:1.5">of the sale price, plus VAT.<br>Minimum £2,000 + VAT.</p>', AMF.cPct ? '<span style="font-size:clamp(27px,7.2vw,48px)">{Tn}</span></div><p style="font-size:14px;color:#56606A;margin-top:8px;line-height:1.5">of the sale price{PV}, for a traditional auction, minimum {TM}, plus a {ENT} entry fee when the lot is listed. For a conditional auction, {CONLY}.</p>'
      : '<span style="font-size:clamp(27px,7.2vw,48px)">0%</span></div><p style="font-size:14px;color:#56606A;margin-top:8px;line-height:1.5"><b style="color:#1E2328">commission at a conditional auction</b>, with only a {CENT} entry fee when the lot is listed. At a traditional auction, {T} of the sale price (minimum {TM}), plus the same entry fee.</p>'],
    ["<li>Legal pack prepared with no upfront cost</li><li>Photography, catalogue and marketing included</li><li>Nothing to pay if the lot doesn't sell</li>", "<li>The entry fee covers photography, the catalogue and marketing</li><li>The buyer repays your legal pack costs when the lot sells</li><li>No seller fee if the lot doesn't sell</li>"],
    ['1.5%</div><p style="font-size:14px;color:#56606A;margin-top:8px;line-height:1.5">of the purchase price, plus VAT.<br>Minimum £2,000 + VAT.</p>', '<span style="font-size:clamp(27px,7.2vw,48px)">{BBIG}</span></div><p style="font-size:14px;color:#56606A;margin-top:8px;line-height:1.5">{BCAP}<br>On a conditional lot, a {RP} reservation fee, minimum {RM}. Plus a {ADM} admin fee.</p>'],
    ["<li>No buyer's premium on top</li><li>Legal packs and viewings are free</li><li>The fee is shown beside every guide price</li>", `<li>Buyer fee: ${AMF_BANDS}</li><li>Legal packs are free to download and viewings are free</li><li>Every fee is shown beside the guide price</li>`],
    ["1.5% of this price is under £2,000, so the auction minimum fee applies.", "{Tn} of this price is under {TMn}, so the minimum seller fee applies."],
    ["Math.max(2000, p * 0.015) : p * 0.01, vat = fee * 0.2, total = fee + vat", "Math.max({TMN}, p * {TR}) + {ENTN} : p * {AGR}, vat = {VROW}"],
    ["const bFee = auc ? fee : 0, bVat = bFee * 0.2, bTotal = bFee + bVat", `const bFee = auc ? ${AMF_BUYJS.split("p ").join("p ")} + {AIDN} : 0, bVat = {BVROW}`],
    ["feeLabel: auc ? 'Fee, 1.5% with a £2,000 minimum' : 'Fee, 1%'", "feeLabel: auc ? 'Traditional: {Tn} (minimum {TMn}) and {ENTn} entry fee' : 'Fee, {AG}'"],
    [/>VAT at 20%<(\/|\\u002F)span>/g, AMF.incl ? ">Of which VAT<$1span>" : ">VAT at 20%<$1span>"],
    ["buyerFeeLabel: auc ? 'Buyer fee, 1.5% with a £2,000 minimum'", "buyerFeeLabel: auc ? 'Traditional: buyer fee{BY} and {ADMn} admin fee'"],
    ["minApplies: auc && p * 0.015 < 2000", "minApplies: auc && p * {TR} < {TMN}"],
    ["Auction fee</sc-raw-th>", "Auction seller fee, traditional</sc-raw-th>"],
    // "Three worked examples": with prices including VAT, one column each for auction and open market, both including VAT (VAT thread, 22 Dec 13:59 UTC)
    [/(<sc-raw-th style=\\?"padding:10px 0;border-bottom:2px solid #1E2328;font-weight:500\\?">)With VAT<(?:\/|\\u002F)sc-raw-th><sc-raw-th style=\\?"padding:10px 0;border-bottom:2px solid #1E2328;font-weight:500\\?">Open-market fee(<(?:\/|\\u002F)sc-raw-th>)<sc-raw-th style=(\\?"padding:10px 0;border-bottom:2px solid #1E2328;text-align:right;font-weight:500\\?")>With VAT<(?:\/|\\u002F)sc-raw-th>/g,
      (m, a, c, st) => AMF.incl ? "<sc-raw-th style=" + st + ">Open-market fee" + c : m],
    [/((<sc-raw-td style=\\?"padding:14px 0;border-bottom:1px solid #D8DDE2\\?">)£[\d,]+(<(?:\/|\\u002F)sc-raw-td>)\2[\s\S]*?\3)\2£[\d,]+\3\2£[\d,]+\3/g, (m, a) => AMF.incl ? a : m],
    ['£2,000 <span style="font-family:Inter,Helvetica,Arial,sans-serif;font-size:12px;color:#2F4558">minimum</span>', '{SEn:50000} <span style="font-family:Inter,Helvetica,Arial,sans-serif;font-size:12px;color:#2F4558">minimum, with entry fee</span>'],
    ['border-bottom:1px solid #D8DDE2">£2,250</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEn:150000}</sc-raw-td>'],
    ['border-bottom:1px solid #D8DDE2">£4,500</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEn:300000}</sc-raw-td>'],
    ['border-bottom:1px solid #D8DDE2">£2,400</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£500</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEI:50000}</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£500</sc-raw-td>'],
    ['border-bottom:1px solid #D8DDE2">£2,700</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£1,500</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEI:150000}</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£1,500</sc-raw-td>'],
    ['border-bottom:1px solid #D8DDE2">£5,400</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£3,000</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEI:300000}</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£3,000</sc-raw-td>'],
    ["Auction figures apply to the seller and to the buyer. Open-market figures apply to the seller only.", (AMF.incl ? "All figures include VAT. " : "") + "Auction figures are the traditional seller fee, including the {ENTn} entry fee. Auction buyers pay a buyer fee of {BR}{BY}, or a {RPn} reservation fee on a conditional lot, plus a {ADMn} admin fee" + (AMF_PLUS ? ", all + VAT" : "") + ". Open-market figures apply to the seller only."],
    ['Seller fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">1.5% + VAT</sc-raw-td>', 'Seller fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">{ENT} entry fee, then {T} (traditional), or {CSHORT} (conditional)</sc-raw-td>'],
    ['Buyer fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">1.5% + VAT</sc-raw-td>', 'Buyer fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">{BR}, or {RP} if conditional, plus {ADM} admin fee</sc-raw-td>'],
    ['Legal pack</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">Free</sc-raw-td>', 'Legal pack</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">Repaid by the buyer</sc-raw-td>'],
    ['Entry or catalogue fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">None</sc-raw-td>', 'Entry or catalogue fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">{ENT}</sc-raw-td>'],
    // the question list (its script rebuilds the list from these strings, so the order matters: the script's own end first)
    ["we pass on the solicitor's legal pack invoice, and we tell you the figure before you sign anything.\"]];", `we pass on the solicitor's legal pack invoice, and we tell you the figure before you sign anything."],["What optional extras can I pay for?","${AMF_EXTRAS}"],${amfExText().map((q) => JSON.stringify(q)).join(",")}];`],
    ["What is a buyer's premium, and why don't you charge one?", "What is a buyer's premium, and what do your buyers pay?"],
    ["We charge buyers one fee of 1.5% + VAT (minimum £2,000 + VAT) and print it next to the guide price on every lot, so what you bid is what you budget for.", `Our buyers pay ${AMF_BUY}. We print every fee next to the guide price on every lot, so what you bid is what you budget for.`],
    ["Why is auction 1.5% and the open market 1%?", "Why does auction cost more than the open market?"],
    ["On both routes the seller's fee is deducted from the proceeds on completion. Auction buyers pay their fee on auction day with the deposit, or a reservation fee instead on a conditional lot. Nobody pays anything upfront, and nobody pays if the property doesn't sell.", "On both routes the seller's fee is deducted from the proceeds on completion. At auction, sellers also pay the {ENT} entry fee when the lot is listed. Auction buyers pay their buyer fee and admin fee when the lot ends, with the holding deposit on a traditional lot or the reservation fee on a conditional lot. On the open market nothing is paid upfront, and there is no fee if your home doesn't sell."],
    ["Why does auction have a £2,000 minimum and the open market none?", "Why does auction have a minimum fee and the open market none?"],
    ["It only makes a difference on lots under £133,333, where 1.5% would come to less than £2,000.", "For a traditional auction it only makes a difference on lots under about {TMAX}, where {Tn} would come to less than {TMn}."],
    ["Legal packs are free to download, marketing and photography are included on both routes, and there is no fee if the property does not sell. There are two exceptions. If you take your home off the open market during our 12-week agreement, the withdrawal fee is £300 + VAT (£360). If you withdraw an auction lot after the catalogue is published, we pass on the solicitor's legal pack invoice, and we tell you the figure before you sign anything.",
      `On the open market, marketing and photography are included and there is no fee if your home doesn't sell. If you take it off the market during our 12-week agreement, the withdrawal fee is {AGW}. At auction, the {ENT} entry fee covers marketing and photography, your solicitor prepares the legal pack and the buyer repays its cost when the lot sells, and there is no seller fee if the lot doesn't sell. ${AMF_OTHER}`],
  ]],
  // ---- /faq, /about, /auction-terms, /our-promise
  [(p) => p === "/faq" || p === "/about" || p === "/auction-terms", [
    ["No. There is nothing to pay when you instruct us and nothing while your home is on the market. We do not charge for photos, the floor plan, marketing or administration.", "Not on the open market. There is nothing to pay when you instruct us and nothing while your home is on the market, and we do not charge for photos, the floor plan, marketing or administration. At auction there is a {ENT} entry fee when your lot is listed, which covers photos and marketing."],
    ["Sellers will pay 1.5% + VAT of the sale price, with a minimum of £2,000 + VAT, and nothing if the lot does not sell. On a traditional lot, buyers will pay the same fee, shown beside every", "Sellers pay a {ENT} entry fee, then {T} of the sale price (minimum {TM}) for a traditional auction, with no commission if the lot doesn't sell, or {CSELL} for a conditional one. On a traditional lot, buyers pay a buyer fee of {BR}{DEP}, plus a {ADM} admin fee, shown beside every"],
    ["On a conditional lot, the buyer pays a reservation fee instead, also shown on the lot page before they bid.", "On a conditional lot, the buyer pays a {RP} reservation fee (minimum {RM}) instead, plus the admin fee, also shown on the lot page before they bid."],
    ["Ours will be free to download.", "Ours will be free to download, and the buyer repays the seller's pack costs at exchange."],
    ["Auction is 1.5% + VAT, minimum £2,000 + VAT. Every fee is on our", "Auction is from {CENT} for sellers. Every fee is on our"],
    ["registering to bid, ID checks, the 1.5% + VAT buyer fee, guide and reserve prices", "registering to bid, ID checks, buyer fees, guide and reserve prices"],
    ["If you buy, you pay us a fee of 1.5% of the purchase price, plus VAT, with a minimum of £2,000 + VAT. It is shown beside every guide price. There is no separate buyer's premium or administration charge on top.", `If you buy a traditional lot, you pay us ${AMF_FLAT ? "a flat buyer fee of " + AMF_BANDS.replace(/^a flat /, "") : "a buyer fee " + (AMF.bPct ? "of " : "set by the price: ") + AMF_BANDS}. If you buy a conditional lot, you pay a reservation fee of {RP} of the price, minimum {RM}, instead. On every lot you also pay a {ADM} admin fee. Every fee is shown beside the guide price. The seller's legal pack costs, which you repay at exchange, are shown in the legal pack.`],
    ["and our buyer fee, on the day.", "and our buyer fee and admin fee, on the day."],
  ]],
  // ---- /auction-terms only: ID checks, both auction types when you win, the date
  [(p) => p === "/auction-terms", [
    ["which are carried out for us by Coadjute. We may ask for proof of funds.", "which are carried out through our online auction platform at no charge to you. We may ask for proof of funds."],
    ["<li><b>Arrange your funding</b> before the auction. If you win, you are legally bound to complete.</li>", `<li><b>Arrange your funding</b> before the auction. If you win a traditional lot, you are legally bound to complete. If you win a conditional lot, you must exchange contracts within ${AMB_D} days.</li>`],
    ["<li>When the lot is sold to you, contracts are exchanged and you are legally bound to buy.</li>", "<li><b>At a traditional auction,</b> contracts are exchanged when bidding ends and you are legally bound to buy.</li>"],
    ["<li>You pay the deposit set out in the conditions of sale for that lot (usually 10% of the price), and our buyer fee and admin fee, on the day.</li>", "<li>You pay a holding deposit, our buyer fee and the admin fee by card when the lot ends, and the rest of the deposit set out in the conditions of sale (usually 10% of the price) by 12 noon on the next working day.</li>"],
    ["<li>If you fail to complete, you may lose your deposit and be liable for the seller's losses.</li>", `<li>If you fail to complete, you may lose your deposit and be liable for the seller's losses.</li>\n<li><b>At a conditional auction,</b> you pay the reservation fee and the admin fee by card when the lot ends, and the property is reserved for you. Contracts must be exchanged within ${AMB_D} days, when you pay the deposit. If you don't exchange in time and it isn't the seller's fault, you lose the reservation fee and admin fee.</li>`],
    ["<span>Updated 1 December 2026</span>", "<span>Updated 22 December 2026</span>"],
    ["<p>Last updated 1 December 2026.</p>", "<p>Last updated 22 December 2026.</p>"],
  ]],
  // ---- calculators
  [(p) => p === "/calculators" || p.startsWith("/calculators/"), [
    ["Compare what you'd keep selling on the open market (1% + VAT) or at auction (1.5% + VAT, minimum £2,000 + VAT).", "Compare what you'd keep selling on the open market ({AG}) or at a traditional auction (a {ENT} entry fee plus {T}, minimum {TM})."],
    ["Our buyer fee is 1.5% + VAT of the winning bid, minimum £2,000 + VAT, with no buyer's premium or admin fee on top.", "On a traditional lot our buyer fee is {BR}{DEP}, plus a {ADM} admin fee."],
    ["Our buyer fee is the only fee we charge.", "Our buyer fee and admin fee are the only fees we charge."],
    ["auction: 0.015, auctionMin: 2000", "auction: {TR}, auctionMin: {TMN}"],
    [/function auctionFee\(p\) \{ return p \? Math\.max\(p \* CALC_FEES\.auction, CALC_FEES\.auctionMin\)(?: \* \(1 \+ CALC_FEES\.vat\))? : 0; \}/g, `function auctionFee(p) { return p ? (Math.max(p * CALC_FEES.auction, CALC_FEES.auctionMin) + {ENTN}) * {VM} : 0; } function buyerFee(p) { return p ? (${AMF_BUYJS} + {AIDN}) * {VM} : 0; }`],
    ["fee = auctionFee(p), r = sdlt(p, $(\"ab-t\").value", "fee = buyerFee(p), r = sdlt(p, $(\"ab-t\").value"],
    [/" \(the (?:£|\\u00a3)2,000(?: \+ VAT)? minimum\)"/g, '" (the {TM} minimum)"'],
    [/\["Auction fee, 1\.5%(?: \+ VAT)?" \+ minNote/g, '["Auction fee{IV}, {Tn} and {ENTn} entry" + minNote'],
    [/\["Our buyer fee incl\. VAT" \+ minNote \+ " \(auction day\)"/g, '["Buyer fee and admin fee{IV} (auction day)"'],
    [/\["Our buyer fee" \+ minNote \+ " \(auction day\)"/g, '["Buyer fee and admin fee{IV} (auction day)"'],
    ["A winning bid of &pound;150,000 with a 10% deposit and a buyer's fee of 1.5% + VAT. On the day you pay &pound;15,000 deposit and &pound;2,700 in fees. With &pound;500 stamp duty for a home mover and &pound;1,500 for a solicitor, the total cost of buying is about &pound;154,700.", `A winning bid of £150,000 on a traditional lot with a 10% deposit. On the day you pay £15,000 deposit and {BI:150000} in fees{IVW}: our {B:150000} buyer fee and the {ADM} admin fee. With £500 stamp duty for a home mover and £1,500 for a solicitor, the total cost of buying is about ${amfGbp(150000 + 2000 + amfInc(amfBuyerFee(150000) + AMF.admin + AMF.id))}.`],
    [/On the open market with an estate agent's fee of 1%(?: \+ VAT)?, completing in five months, you keep about (?:£|&pound;)194,600\. At auction with a fee of 1\.5%(?: \+ VAT)?, completing in two months, you keep about (?:£|&pound;)195,200\. If the auction price were (?:£|&pound;)10,000 lower, the open market would be ahead\./g, "{KEEPEX}"],
  ]],
  // ---- probate (bundler page)
  [(p) => p === "/probate-property-auction", [
    ["and the fee would be £2,700 + VAT.", "and our fees, with the {ENTn} entry fee, would be {SEI:180000}{IVW}."],
    ["legal pack, photography and marketing are included, and there is nothing to pay if the lot is unsold.", "legal pack, and the buyer repays its cost when the lot sells. If the lot is unsold, there is no seller fee."],
    ["for one fee of 1.5% + VAT (minimum £2,000 + VAT), and we can start before the grant arrives.", "for seller fees from {CENT}, and we can start before the grant arrives."],
    [/>1\.5% (?:<span style="font-size:18px;color:#FFFFFF">(?:\+ VAT)?<\/span>)?<\/div>/g, AMF.cPct ? '>From {CENTn} <span style="font-size:18px;color:#FFFFFF">{VS}</span></div>' : '>0% <span style="font-size:18px;color:#FFFFFF;display:block;max-width:220px;line-height:1.3;margin-top:6px">commission at a conditional auction</span></div>'],
    [/>1\.5% (?:<span style=\\"font-size:18px;color:#FFFFFF\\">(?:\+ VAT)?<\\u002Fspan>)?<\\u002Fdiv>/g, AMF.cPct ? '>From {CENTn} <span style=\\"font-size:18px;color:#FFFFFF\\">{VS}<\\u002Fspan><\\u002Fdiv>' : '>0% <span style=\\"font-size:18px;color:#FFFFFF;display:block;max-width:220px;line-height:1.3;margin-top:6px\\">commission at a conditional auction<\\u002Fspan><\\u002Fdiv>'],
    ["Our fee is 1.5% of the sale price + VAT, minimum £2,000 + VAT, taken from the proceeds on completion. On a £185,000 sale that is £2,775 + VAT. The ", "For a traditional auction there is a {ENT} entry fee, then our fee is {T} of the sale price (minimum {TM}), taken from the proceeds on completion: {S:185000} plus the entry fee on a £185,000 sale. For a conditional auction it is {CONLY}.{AGF} Your solicitor prepares the "],
    ["</a>, photography and marketing are included, and there is nothing to pay if the lot is unsold.", "</a>, and the buyer repays its cost when the lot sells. If the lot is unsold, there is no seller fee."],
    ["The legal pack, photography and marketing are included, and there is nothing to pay if the lot is unsold.", "Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells. If the lot is unsold, there is no seller fee."],
    ["It stays unsold and you pay nothing.", "It stays unsold and there is no seller fee, only the {ENT} entry fee already paid and your solicitor's legal pack invoice."],
    ["1.5% + VAT, minimum £2,000 + VAT. Nothing upfront, nothing if unsold.", "Traditional: {ENT} entry fee, then {T} (minimum {TM}), with no commission if unsold. Conditional: {CSHORT}."],
  ]],
  // ---- /sell (bundler page)
  [(p) => p === "/sell", [
    [/>1\.5% <span style="font-size:14px;font-weight:500">[^<]*<\/span><\/div>/g, AMF.cPct ? '>From {CENTn} <span style="font-size:14px;font-weight:500">{VS}</span></div>' : '>0% <span style="font-size:14px;font-weight:500">commission at a conditional auction</span></div>'],
    [/>1\.5% <span style=\\"font-size:14px;font-weight:500\\">[^<]*<\\u002Fspan><\\u002Fdiv>/g, AMF.cPct ? '>From {CENTn} <span style=\\"font-size:14px;font-weight:500\\">{VS}<\\u002Fspan><\\u002Fdiv>' : '>0% <span style=\\"font-size:14px;font-weight:500\\">commission at a conditional auction<\\u002Fspan><\\u002Fdiv>'],
    ["or a conditional auction that gives buyers " + AMB_D + " days to exchange.</div>", "or a conditional auction that gives buyers " + AMB_D + " days to exchange. Entry fee {CENT}, or none if we're already selling your home.</div>"],
    ["No marketing, entry or legal pack charges on either route.", "At auction there is also a {ENT} entry fee, and the buyer repays your legal pack costs."],
    ["You pay nothing on either route.", "On the open market you pay nothing. At auction there is no seller fee, only the {ENT} entry fee and your solicitor's legal pack invoice."],
    ["Nothing upfront, and the fee comes out of the proceeds on completion.", "On the open market nothing is paid upfront; at auction there is a {ENT} entry fee. Our fee comes out of the proceeds on completion."],
    ["Math.max(2000, p * 0.015) : p * 0.01, vat = fee * 0.2, total = fee + vat", "Math.max({TMN}, p * {TR}) + {ENTN} : p * {AGR}, vat = {VROW}"],
    ["routePct: auc ? '1.5%' : '1%'", "routePct: auc ? '{Tn}' : '{AG}'"],
    [/>VAT at 20%<(\/|\\u002F)span>/g, AMF.incl ? ">Of which VAT<$1span>" : ">VAT at 20%<$1span>"],
    [/(>Of which VAT<(?:\/|\\u002F)span><b style=\\?"font-family:Inter,Helvetica,Arial,sans-serif;font-weight:700\\?">)less /g, "$1"],
    [/(white-space:nowrap\\?">(?:\{\{ routePct \}\})? )<span style=\\?"font-size:18px;color:#56606A\\?">\+ VAT<(?:\/|\\u002F)span>/g, (m, a) => AMF.incl ? a.trimEnd() : m],
    [/routeFeeCopy: auc \? 'Minimum (?:£|\\u00a3)2,000(?: \+ VAT)?, deducted from the proceeds on completion\. Legal pack, photography and marketing are included\. If the lot doesn\\\\?'t sell, you pay nothing\.'/g, "routeFeeCopy: auc ? 'Traditional auction, minimum {TM}, deducted from the proceeds on completion, plus a {ENT} entry fee that covers photography and marketing. Conditional auction: {CSHORT}. The buyer repays your legal pack costs.'"],
    ["feeLabel: auc ? 'Our fee, 1.5% with a £2,000 minimum' : 'Our fee, 1%'", "feeLabel: auc ? 'Our fee, {Tn} (minimum {TMn}) and {ENTn} entry fee' : 'Our fee, {AG}'"],
  ]],
  // ---- how we market
  [(p) => p === "/how-we-market-auction" || p === "/how-we-market", [
    ["<li>Free auction appraisal</li><li>No entry fee</li><li>Nothing to pay if it does not sell</li>", "<li>Free auction appraisal</li><li>{ENT} entry fee covers marketing</li><li>No seller fee if it does not sell</li>"],
    ["<li>Included in the fee</li><li>No entry fee to pay up front</li>", "<li>Covered by the {ENT} entry fee</li><li>Drone photos and video tours available as extras</li>"],
    ["It is prepared with no upfront cost to you, and buyers download it free from your lot page.", "Your solicitor prepares it, buyers download it free from your lot page, and the buyer repays its cost when the lot sells."],
    ["<li>Prepared with no upfront cost</li><li>Free for buyers to download</li>", "<li>The buyer repays its cost when the lot sells</li><li>Free for buyers to download</li>"],
    ["<span>Photographs and the legal pack, with no entry fee.</span>", "<span>Photographs and marketing for a {ENT} entry fee, and the legal pack from your solicitor.</span>"],
    ["No. There is no entry fee. Photographs, marketing and the legal pack are included in our fee, which is paid from the sale money on completion, and if the lot does not sell you do not pay us.", "Only the {ENT} entry fee, which covers photographs and marketing. Our seller fee is paid from the sale money on completion, and if the lot does not sell there is no seller fee."],
    ["Nothing up front. The legal pack is prepared with no upfront cost to you, and buyers download it free.", "Your solicitor prepares it and buyers download it free. When the lot sells, the buyer repays its cost at exchange, through the special conditions. If the lot doesn't sell, you pay your solicitor's invoice."],
    [/If you withdraw the lot after the catalogue is published, we pass on the solicitor(?:&rsquo;|’|')s legal pack invoice, and we tell you the figure before you sign anything\./g, "If you withdraw the lot after it goes live, there is also a {WD} withdrawal fee, and we tell you every figure before you sign anything."],
    ["Photographs, marketing and the legal pack are included in the auction fee, with no entry fee to pay up front.", "At auction, a {ENT} entry fee covers photographs and marketing, and your solicitor prepares the legal pack."],
  ]],
  // ---- guides
  [(p) => p.startsWith("/guides/"), [
    ["A non-refundable reservation fee, 3.5% (minimum £5,000) at our auctions", "A non-refundable reservation fee, {RP} (minimum {RM}) at our auctions"],
    ["Assured Estates' 1.5% fee with no entry fee and the legal pack, marketing, floor plan, EPC and photos included, compared with", "Assured Estates' seller fees compared with"],
    ["Assured Estates' 1.5% + VAT buyer fee compared with typical Birmingham auction house", "Assured Estates' buyer fees compared with typical Birmingham auction house"],
    ["free appraisal, legal pack included, marketing, auction day, 28-day completion, and a 1.5% fee with no entry fee.", "free appraisal, legal pack, marketing, auction day, 28-day completion, and our fees."],
    ["our 1.5% + VAT buyer fee compared with typical admin fees, premiums and reservation fees", "our buyer fees compared with typical admin fees, premiums and reservation fees"],
    ["<td>1.5% + VAT, minimum £2,000 + VAT, shown beside every guide price</td>", "<td>{BR}{BY}, or a {RP} reservation fee on a conditional lot, plus a {ADM} admin fee, shown beside every guide price</td>"],
    ["<td>Seller's legal costs passed to the buyer</td>\n<td>None</td>", "<td>Seller's legal costs passed to the buyer</td>\n<td>Yes, the legal pack cost</td>"],
    ["<td>Fees to the auction house including VAT</td>\n<td>£3,600</td>", "<td>Fees to the auction house including VAT</td>\n<td>{BI:200000}</td>"],
    ["Our buyer fee is one number, 1.5% plus VAT with a £2,000 minimum, printed beside every ", "Our buyer fees are printed beside every "],
    ["Buyers pay one fee of 1.5% plus VAT (minimum £2,000 + VAT), printed beside every ", "Buyers' fees are printed beside every "],
    ["</a>, with no admin fee or premium on top.", "</a>: {BR}{BY} on a traditional lot, or a {RP} reservation fee (minimum {RM}) on a conditional lot, plus a {ADM} admin fee."],
    ["our 1.5% fee with no entry fee, and the legal pack, marketing and photos included, compared with typical auction houses.", "our seller fees compared with typical auction houses."],
    ["With us there is no entry fee, and the legal pack, marketing, photos, floor plan and EPC are included. Our fee is 1.5% + VAT of the sale price, with a minimum of £2,000 + VAT, and it is only due when the property sells.", "With us, a traditional auction costs a {ENT} entry fee, which covers marketing, photos, the floor plan and the EPC, then {T} of the sale price (minimum {TM}), only due when the property sells. A conditional auction costs {CONLY}. Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells. If you don't have a solicitor, tell us and we can arrange the legal pack for you through a firm we work with, at that firm's price; if we receive a referral fee, we tell you the amount in writing before you agree."],
    ["<td>Seller commission</td>\n<td>1.5% + VAT, minimum £2,000 + VAT</td>", "<td>Seller commission</td>\n<td>{T} (traditional), minimum {TM}; {CCOMM} (conditional)</td>"],
    ["<td>Entry or marketing fee</td>\n<td>None</td>", "<td>Entry or marketing fee</td>\n<td>{ENT}</td>"],
    ["<td>Legal pack</td>\n<td>Included</td>", "<td>Legal pack</td>\n<td>Repaid by the buyer when the lot sells</td>"],
    ["<td>Photographs, floor plan and EPC</td>\n<td>Included</td>", "<td>Photographs, floor plan and EPC</td>\n<td>Covered by the entry fee</td>"],
    ["<th>Typical auction house at 2%</th>", "<th>Typical auction house at 2.5%</th>"],
    ["<td>Commission including VAT</td>\n<td>£4,500</td>\n<td>£6,000</td>", "<td>Commission including VAT</td>\n<td>{SI:250000}</td>\n<td>£7,500</td>"],
    ["<td>Entry fee including VAT</td>\n<td>£0</td>\n<td>£360</td>", "<td>Entry fee including VAT</td>\n<td>{EI}</td>\n<td>£300</td>"],
    ["<td>Legal pack</td>\n<td>£0</td>\n<td>£400</td>", "<td>Legal pack (to your solicitor, not in the totals)</td>\n<td>About £840, repaid by the buyer if it sells</td>\n<td>£200 to £900, sometimes repaid by the buyer</td>"],
    ["<td>EPC, photos, floor plan</td>\n<td>£0</td>\n<td>£150</td>", "<td>EPC, photos, floor plan</td>\n<td>Covered by the entry fee</td>\n<td>£150</td>"],
    ["<td>Total cost to sell</td>\n<td>£4,500</td>\n<td>£6,910</td>", "<td>Total cost to sell, including VAT</td>\n<td>{SEI:250000}</td>\n<td>£7,950</td>"],
    ["On a £120,000 lot the £2,000 minimum applies: £2,400 including VAT with us, against roughly £3,700 all-in elsewhere.", "On a £120,000 lot our {TM} minimum applies: {SEI:120000} with us including the entry fee and VAT, against about £4,050 at a typical house charging " + (AMF.incl ? "3% including VAT" : "2.5% + VAT") + ". For a conditional sale we charge {CONLY}: {CEI:250000} in all, including VAT, on the same £250,000 sale. " + (AMF.incl ? "Every figure in this table includes VAT. The typical house figures use the 3% commission and £300 entry fee, including VAT, that Midlands auction houses publish." : "Our fees are plus VAT at 20%, and the figures in this table include it. The typical house uses the 2.5% + VAT commission and £250 + VAT entry fee published by Midlands auction houses.")],
    ["With Assured Estates, the pack is included in the fee.", "With Assured Estates, the buyer repays the pack's cost when the lot sells."],
    ["Buyers bid in the room, online, by phone or by proxy.", "Buyers bid online, or our team bids for them by proxy or phone for {PRX} a lot, charged only if they win."],
    ["plus our buyer fee of 1.5% + VAT (minimum £2,000 + VAT), shown beside every guide price.", "plus our buyer fee ({BR}{BY}) and a {ADM} admin fee, shown beside every guide price."],
    ["The seller's fee is deducted on completion: 1.5% plus VAT with a £2,000 minimum and no entry fee.", "The seller's fee is deducted on completion: {T} with a {TM} minimum for a traditional auction, after a {ENT} entry fee."],
    ["Agency: 1% plus VAT, no sale no fee. Auction: 1.5% plus VAT, £2,000 minimum, no entry fee.", "Agency: {AG}, no sale no fee. Auction: a {ENT} entry fee, then {T} (minimum {TM}), or {CSELL} for a conditional sale."],
    ["With Assured Estates, there is no entry fee to lose if your lot does not sell.", "With Assured Estates, an unsold lot can be re-entered once without a new entry fee."],
    ["Our auction fee is 1.5% plus VAT with a £2,000 minimum and no entry fee; the agency is 1% plus VAT.", "Our auction fee is a {ENT} entry fee, then {T} (minimum {TM}) for a traditional auction, or {CSELL} for a conditional one; the agency is {AG}."],
    ["Our auction fee is <b>1.5% + VAT for sellers and buyers, with a minimum of £2,000 + VAT</b>, and no entry fee. The minimum applies to sales up to about £133,000, which covers many homes in the city.", "Our auction fee for sellers is <b>a {ENT} entry fee, then {T} with a minimum of {TM}</b> for a traditional auction, or {CSELL} for a conditional one. The traditional minimum applies to sales up to about {TMAX}, which covers many homes in the city."],
    ["<tr><td>£100,000</td><td>£2,000 + VAT (£2,400)</td>", "<tr><td>£100,000</td><td>" + (AMF.incl ? "{SEI:100000} with the entry fee" : "{SE:100000} with the entry fee ({SEI:100000})") + "</td>"],
    ["<tr><td>£150,000</td><td>£2,250 + VAT (£2,700)</td>", "<tr><td>£150,000</td><td>" + (AMF.incl ? "{SEI:150000} with the entry fee" : "{SE:150000} with the entry fee ({SEI:150000})") + "</td>"],
    ["free appraisal, legal pack included, marketing, auction day, 28-day completion and a 1.5% fee with no entry fee.", "free appraisal, legal pack, marketing, auction day, 28-day completion and our fees."],
    ["</a> prepared by your solicitor and included in our fee.", "</a> prepared by your solicitor; the buyer repays its cost when the lot sells."],
    ["Four to six weeks of marketing with professional photographs, floor plan and EPC included.", "Four to six weeks of marketing with professional photographs, floor plan and EPC, covered by the {ENT} entry fee."],
    ["<li>1.5% plus VAT with a £2,000 minimum, deducted on completion.</li>\n<li>No entry fee. Nothing to pay if the property does not sell.</li>", "<li>Traditional: a {ENT} entry fee, then {T} with a {TM} minimum, deducted on completion. Conditional: {CSELL}.</li>\n<li>No commission if the property does not sell, and one free re-entry.</li>"],
    ["Photographs, floor plan, EPC and the marketing campaign are included in our 1.5% plus VAT fee.", "Photographs, floor plan, EPC and the marketing campaign are covered by our {ENT} entry fee."],
    ["There is no entry fee, so an unsold lot costs you nothing and can be re-entered or switched to the agency at 1% plus VAT.", "An unsold lot pays no seller fee and can be re-entered once without a new entry fee, or switched to the agency at {AG}."],
    ["Our seller fee is the same either way: 1.5% plus VAT, £2,000 minimum, no entry fee.", "For a traditional auction we charge a {ENT} entry fee, then {T} (minimum {TM}). For a conditional one we charge {CONLY}, because the buyer pays a reservation fee. Read the full <a href=\"/traditional-or-conditional-auction\">pros and cons for sellers and buyers</a>."],
    ["You can bid in the room, online, by telephone or by proxy, depending on the auction.", "You can bid in the room, online, by telephone or by proxy, depending on the auction. At ours you bid online and can set an automatic maximum bid for free, or our team bids for you by proxy or phone for {PRX} a lot, charged only if you win."],
    ["With Assured Estates the pack is included in the 1.5% plus VAT fee and every lot's pack is downloadable from its page.", "With Assured Estates every lot's pack is free to download from its page, and the buyer repays the seller's pack costs at exchange."],
  ]],
  // ---- match or beat a written quote (off until AMF.beat is true)
  // ---- no ID check fee for auction buyers (Thanby 22 Dec 13:08 UK: "the id checks are handled in the bamboo fee so get rid of it")
  [(p) => !AMF.id && p === "/auctions/buying-guide", [
    ["\n<tr><td>ID check<small>£50 + VAT, once per purchase.</small></td><td>£60</td></tr>", ""],
    ['<div><span>ID check with VAT</span><b data-g="id">£60</b></div>', ""],
    ['"i":60}', '"i":0}'],
    ["Deposit, buyer fee and ID check taken", "Deposit and buyer fee taken"],
    ["Enter a price to see the deposit, the buyer fee and the ID check.", "Enter a price to see the deposit and our fees."],
    ["I can pay the deposit, buyer fee and ID check on the day", "I can pay the deposit and fees on the day"],
  ]],
  [(p) => !AMF.id && (p === "/auctions" || p.startsWith("/auctions/")), [
    ["var id=nz(s.id_fee,50);", "var id=0;"],
    ["+row('ID check',c.idTotal)", ""],
    ["Due on the day (deposit, fee and ID check)", "Due on the day (deposit and fees)"],
  ]],
  [(p) => AMF.beat && p === "/fees", [
    ["<li>No seller fee if the lot doesn't sell</li>", "<li>No seller fee if the lot doesn't sell</li>" + (AMF.agencyFree ? "<li><b>Already with our estate agency?</b> No entry fee" + (AMF.cPct ? "" : ", so a conditional sale costs you nothing in our fees. You only pay your solicitor for the legal pack, and the buyer pays it back") + "</li>" : "") + "<li>A lower written quote? <a href=\"#match\">We'll match or beat it</a></li>"],
    ['<section style="position:relative;margin:0 48px;background:#1E2328;color:#FFFFFF;border-radius:0;padding:40px;display:grid;grid-template-columns:1fr 1.3fr;gap:48px">', AMF_MATCH + '<section style="position:relative;margin:0 48px;background:#1E2328;color:#FFFFFF;border-radius:0;padding:40px;display:grid;grid-template-columns:1fr 1.3fr;gap:48px">'],
  ]],
];
// The shared calculator scripts (served from /_po2/*.js, and inline on some pages).
const AMF_JS = [
  ["au:0.015,min:2000,", "au:{TR},min:{TMN},"],
  [/\['gc-fa','Our estate agency fee','1','1%(?: \+ VAT)?'\]/g, "['gc-fa','Our estate agency fee','1','{AG}']"],
  [/card\('ag','Estate agency','Our fee: 1%(?: \+ VAT)?',/g, "card('ag','Estate agency','Our fee: {AG}',"],
  [/\["Our estate agency fee, " \+ \+fa\.toFixed\(2\) \+ "%(?: \+ VAT)?"/g, '["Our estate agency fee, " + +(fa{AGX}).toFixed(2) + "%{V}"'],
  [/fu=Math\.max\(p\*F\.au,F\.min\)(?:\*\(1\+F\.vat\))?/g, "fu=(Math.max(p*F.au,F.min)+{ENTN})*{VM}"],
  [/card\('au','Auction','Our fee: 1\.5%(?: \+ VAT)?, minimum (?:£|\\u00a3)2,000(?: \+ VAT)?',\['The sale is binding when the hammer falls',/g, "card('au','Auction','Our fee: {ENT} entry fee, then {T} (minimum {TM})',['Traditional or conditional auction',"],
  [/fixes\.push\(\['gc-fu','Our auction fee','1\.5','1\.5%(?: \+ VAT)?, min (?:£|\\u00a3)2,000(?: \+ VAT)?'\]\)/g, "fixes.push(['gc-fu','Our auction fee','{TP}','{T}, min {TM}, plus {ENT} entry fee'])"],
  [/function aFee\(p, rate\) \{ return p \? Math\.max\(p \* rate \/ 100, C\.auctionMin\)(?: \* 1\.2)? : 0; \}/g, `function aFee(p, rate) { return p ? (Math.max(p * rate / 100, C.auctionMin) + {ENTN}) * {VM} : 0; } function bFee(p) { return p ? (${AMF_BUYJS} + {AIDN}) * {VM} : 0; }`],
  ["fee = aFee(p, fu), r = sdlt(", "fee = bFee(p), r = sdlt("],
  [/\["Our auction fee, " \+ \+fu\.toFixed\(2\) \+ "%(?: \+ VAT)?"/g, '["Our auction fee, " + +fu.toFixed(2) + "% and {ENTn} entry fee{IV}"'],
  [/\["Buyer's fee incl\. VAT \(auction day\)"|\["Buyer's fee \(auction day\)"/g, '["Buyer fee and admin fee{IV} (auction day)"'],
  ['({"auctionMin":2000})', '({"auctionMin":{TMN}})'],
];

// Fee figures in the texts above are placeholders, so changing AMF changes every page: {T} {C} {TM} {CM} {RP} {RM} {B0} {BR}
// carry " + VAT" (the ...n forms don't), {V} is " + VAT", {S:price} {SE:price} are the seller fee without / with the entry fee + VAT,
// {SI:price} {SEI:price} {CEI:price} {BI:price} the same including VAT (CEI conditional, BI buyer fee + admin).
function amfKeep() {
  const p = 200000, mo = 600, open = p - amfInc(amfAg(p)) - 5 * mo, auc = p - amfInc(amfSeller(p) + AMF.entry) - 2 * mo, r = (n) => amfGbp(Math.round(n / 100) * 100);
  return `On the open market with an estate agent's fee of {AG}, completing in five months, you keep about ${r(open)}. At a traditional auction with our {ENTn} entry fee and ${AMF.tPct}% fee{PV}, completing in two months, you keep about ${r(auc)}.` + (auc >= open ? " If the auction price were lower, the open market would be ahead." : " The open market comes out ahead here, but an auction sale is quicker and more certain.");
}
function amfFill(s) {
  if (typeof s !== "string" || !s.includes("{")) return s;
  const v = AMF_SV ? " + VAT" : "", last = AMF.bands[AMF.bands.length - 1][1];
  const V = { V: v, PV: AMF_SV ? ", plus VAT" : "", IV: AMF.vat ? " incl. VAT" : "", IVW: AMF.vat ? ", including VAT" : "", VM: AMF.incl ? "1" : String(1 + AMF.vat),
    // fees.html / sell.html calculators show fee, VAT and total rows: with prices including VAT the VAT row shows the VAT inside the fee
    VROW: AMF.incl ? "fee / 6, total = fee" : "fee * 0.2, total = fee + vat", BVROW: AMF.incl ? "bFee / 6, bTotal = bFee" : "bFee * 0.2, bTotal = bFee + bVat",
    AG: AMF.incl ? AMF.ag.pct + "%" : "1%" + v, AGC: AMF.incl ? AMF.ag.com + "%" : "2%" + v, AGCM: AMF.incl ? amfGbp(AMF.ag.comMin) : "£5,000" + v, AGW: AMF.incl ? amfGbp(AMF.ag.wd) : "£300" + v,
    AGR: AMF.incl ? String(AMF.ag.pct / 100) : "0.01", AGX: AMF.incl ? " * " + (1 + AMF.vat) : "",
    XDR: amfGbp(AMF.x.drone) + v, XVI: amfGbp(AMF.x.video) + v, XPO: amfGbp(AMF.x.portal) + v, XEP: amfGbp(AMF.x.epc) + v, XFA: amfGbp(AMF.x.fast) + v, XKE: amfGbp(AMF.x.keys) + v,
    PRX: amfGbp(AMF.x.proxy) + v, WD: amfGbp(AMF.x.wd) + v,
    PE: AMF_SV ? "+ VAT and a " + amfGbp(AMF.entry) + " + VAT entry fee" : "+ " + amfGbp(AMF.entry) + " entry fee", EI: amfGbp(amfInc(AMF.entry)),
    Tn: AMF.tPct + "%", T: AMF.tPct + "%" + v, TP: String(AMF.tPct), TR: String(AMF.tPct / 100), TMN: String(AMF.tMin), TMn: amfGbp(AMF.tMin), TM: amfGbp(AMF.tMin) + v,
    Cn: AMF.cPct + "%", C: AMF.cPct + "%" + v, CMn: amfGbp(AMF.cMin), CM: amfGbp(AMF.cMin) + v, TMAX: amfGbp(Math.round(AMF.tMin / (AMF.tPct / 100) / 1000) * 1000),
    RPn: AMF.rPct + "%", RP: AMF.rPct + "%" + v, RMN: amfGbp(AMF.rMin), RM: amfGbp(AMF.rMin) + v,
    B0n: amfGbp(AMF.bPct ? AMF.bMin : AMF.bands[0][1]), B0: amfGbp(AMF.bPct ? AMF.bMin : AMF.bands[0][1]) + v,
    BR: AMF_FLAT ? amfGbp(AMF.bands[0][1]) + v : AMF.bPct ? AMF.bPct + "%" + v + " (minimum " + amfGbp(AMF.bMin) + v + ")" : amfGbp(AMF.bands[0][1]) + " to " + amfGbp(last) + v,
    BY: AMF.bPct || AMF_FLAT ? "" : " by price", DEP: AMF.bPct || AMF_FLAT ? "" : ", depending on the price",
    BFR: AMF_FLAT ? "of " : "from ",
    BBIG: AMF_FLAT ? amfGbp(AMF.bands[0][1]) : AMF.bPct ? AMF.bPct + "%" : amfGbp(AMF.bands[0][1]) + "+",
    CENT: amfGbp(AMF.cEntry) + v, CENTn: amfGbp(AMF.cEntry), VS: AMF_SV ? "+ VAT" : "",
    CSELL: AMF.cPct ? `a ${amfGbp(AMF.cEntry)}${v} entry fee, then ${AMF.cPct}%${v} (minimum ${amfGbp(AMF.cMin)}${v})` : `a ${amfGbp(AMF.cEntry)}${v} entry fee and no commission`,
    CSHORT: AMF.cPct ? `${amfGbp(AMF.cEntry)}${v} entry fee, then ${AMF.cPct}%${v}` : `a ${amfGbp(AMF.cEntry)}${v} entry fee only`,
    CSHORTC: AMF.cPct ? `${amfGbp(AMF.cEntry)}${v} entry fee, then ${AMF.cPct}%${v}, minimum ${amfGbp(AMF.cMin)}${v}` : `${amfGbp(AMF.cEntry)}${v} entry fee, no commission`,
    CONLY: AMF.cPct ? `a ${amfGbp(AMF.cEntry)}${v} entry fee, then ${AMF.cPct}%${v} (minimum ${amfGbp(AMF.cMin)}${v}) on completion` : `only a ${amfGbp(AMF.cEntry)}${v} entry fee, with no commission`,
    CONLYC: AMF.cPct ? `A ${amfGbp(AMF.cEntry)}${v} entry fee, then ${AMF.cPct}%${v} (minimum ${amfGbp(AMF.cMin)}${v}) on completion` : `Only a ${amfGbp(AMF.cEntry)}${v} entry fee, with no commission`,
    AGF: AMF.agencyFree ? " If your home is already on the market with our estate agency, there's no entry fee." : "",
    AGFC: !AMF.agencyFree ? "" : AMF.cPct ? " Already on the market with our estate agency? Then there's no entry fee." : " Already on the market with our estate agency? Then a conditional auction costs you nothing in our fees: no entry fee and no commission. You only pay your solicitor for the legal pack, and the buyer pays that back when the lot sells.",
    CCOMM: AMF.cPct ? `${AMF.cPct}%${v}, minimum ${amfGbp(AMF.cMin)}${v}` : "none",
    AI: amfGbp(amfInc(AMF.admin)), ENT: amfGbp(AMF.entry) + v, ENTn: amfGbp(AMF.entry), ENTN: String(AMF.entry), ADM: amfGbp(AMF.admin) + v, ADMn: amfGbp(AMF.admin), AIDN: String(AMF.admin + AMF.id),
    BCAP: AMF_FLAT ? "buyer fee on a traditional lot" + (AMF_SV ? ", plus VAT" : "") + ", whatever the price." : AMF.bPct ? "of the winning bid" + (AMF_SV ? ", plus VAT" : "") + ", on a traditional lot, minimum " + amfGbp(AMF.bMin) + v + "." : "buyer fee on a traditional lot, set by the price" + (AMF_SV ? ", plus VAT" : "") + "." };
  const N = { SEn: (n) => amfGbp(amfSeller(n) + AMF.entry), S: (n) => amfGbp(amfSeller(n)) + v, SE: (n) => amfGbp(amfSeller(n) + AMF.entry) + v, SI: (n) => amfGbp(amfInc(amfSeller(n))),
    SEI: (n) => amfGbp(amfInc(amfSeller(n) + AMF.entry)), CEI: (n) => amfGbp(amfInc(amfCond(n) + AMF.cEntry)),
    B: (n) => amfGbp(amfBuyerFee(n)) + v, BI: (n) => amfGbp(amfInc(amfBuyerFee(n) + AMF.admin + AMF.id)), BFI: (n) => amfGbp(amfInc(amfBuyerFee(n))),
    BA: (n) => amfGbp(amfBuyerFee(n) + AMF.admin), BAV: (n) => amfGbp((amfBuyerFee(n) + AMF.admin) * (AMF.incl ? AMF.vat / (1 + AMF.vat) : AMF.vat)), AGP: (n) => amfGbp(amfAg(n)) + v,
    DAY: (n) => amfGbp(Math.max(5000, n * 0.1) + amfInc(amfBuyerFee(n) + AMF.admin + AMF.id)) };
  return s.replace(/\{(V|PV|IV|IVW|VM|PE|EI|Tn|T|TP|TR|TMN|TMn|TM|Cn|C|CMn|CM|CENT|CENTn|VS|CSELL|CSHORT|CSHORTC|CONLY|CONLYC|CCOMM|AGF|AGFC|VROW|BVROW|AG|AGC|AGCM|AGW|AGR|AGX|XDR|XVI|XPO|XEP|XFA|XKE|PRX|WD|TMAX|RPn|RP|RMN|RM|B0n|B0|BR|BY|DEP|BFR|BBIG|BCAP|AI|ENT|ENTn|ENTN|ADM|ADMn|AIDN|KEEPEX)\}|\{(SEn|S|SE|SI|SEI|CEI|B|BI|BFI|BA|BAV|AGP|DAY):(\d+)\}/g,
    (m, k, f, n) => k ? (k === "KEEPEX" ? amfFill(amfKeep()) : V[k]) : N[f](+n));
}
// Old text as a pattern that also finds it once the VAT block has taken "+ VAT", "plus VAT" or a "(£x)" total out.
function amfRx(s) {
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").split("£").join("(?:£|&pound;|\\\\u00a3)");
  return new RegExp(s.split(/(,? \+ VAT|,? plus VAT| \(£[\d,]+(?: in total)?\))/).map((t, i) => i % 2 ? `(?:${esc(t)})?` : esc(t)).join(""), "g");
}
function amfApply(path, out) {
  const run = (a, b) => { const r = typeof a === "string" ? amfRx(a) : a; const v = typeof b === "function" ? (...x) => amfFill(b(...x)) : amfFill(b); return out.replace(r, typeof v === "function" || typeof a !== "string" ? v : () => v); };
  for (const [test, pairs] of AMF_RULES) {
    if (!test(path)) continue;
    for (const [a, b] of pairs) {
      out = run(a, b);
      if (typeof a === "string" && ambJson(a) !== a) out = run(ambJson(a), typeof b === "string" ? ambJson(b) : (...x) => ambJson(amfFill(b(...x))));
    }
  }
  return amfJs(out);
}
/** The shared calculator scripts with the auction fee figures swapped. */
function amfJs(out) {
  for (const [a, b] of AMF_JS) { const v = amfFill(b); out = out.replace(typeof a === "string" ? amfRx(a) : a, () => v); }
  return out;
}
// Pages load the shared scripts as /_po2/<name>.js?amf=<this>, so browsers fetch the swapped copy, and a fee change gets a new address.
const AMF_V = (() => { let h = 5381; for (const c of JSON.stringify([AMF, AMF_JS.map((x) => String(x[0]) + x[1])])) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36); })();

// The same text as it sits inside a bundler page's JSON copy ("</" is written "<\u002F" there).
function ambJson(s) { return JSON.stringify(s).slice(1, -1).replace(/<\//g, "<\\u002F"); }
function ambPath(p) { return p.length > 1 ? p.replace(/\/+$/, "") : p; }
/** The page with every swap for its address made. null when nothing changed. */
function ambHtml(path, html) {
  let out = html;
  const swap = (a, b) => { if (a !== b && out.includes(a)) out = out.split(a).join(b); };
  for (const [test, pairs] of AMB_RULES) {
    if (!test(path)) continue;
    for (const [a, b] of pairs) {
      // a new text that contains the old one (an added question) must not be added twice
      if (b.includes(a) && out.includes(b)) continue;
      swap(a, b);
      const ja = ambJson(a);
      if (ja !== a && !(ambJson(b).includes(ja) && out.includes(ambJson(b)))) swap(ja, ambJson(b));
    }
  }
  out = amfApply(path, out);
  out = out.replace(/(src=\\?"\/_po2\/[^"?\\]+\.js)(\\?")/g, "$1?amf=" + AMF_V + "$2");
  return out !== html ? out : null;
}
// ---- New pages (Thanby 22 Dec 2026 11:07-11:08 UK: "a specific guide hub for auctions", "bidder code of conduct").
// Both are built on the /auction-terms page (same header, footer and guides.css), with fee figures from AMF.
const AMB_LINK = (h, t, d) => `<a class="card" href="${h}"><h3>${t}</h3><p>${d}</p></a>`;
const AMB_GRID = (cards) => `<div class="grid ah-grid">${cards.map((c) => AMB_LINK(...c)).join("")}</div>`;
const AMB_TOWNS = [["stoke-on-trent", "Stoke-on-Trent"], ["staffordshire", "Staffordshire"], ["birmingham", "Birmingham"], ["solihull", "Solihull"], ["coventry", "Coventry"], ["wolverhampton", "Wolverhampton"], ["walsall", "Walsall"], ["dudley", "Dudley"], ["west-bromwich", "West Bromwich"], ["sutton-coldfield", "Sutton Coldfield"], ["warwickshire", "Warwickshire"], ["nuneaton", "Nuneaton"], ["rugby", "Rugby"], ["leamington-spa", "Leamington Spa"], ["newcastle-under-lyme", "Newcastle-under-Lyme"], ["stafford", "Stafford"], ["lichfield", "Lichfield"], ["tamworth", "Tamworth"], ["burton-upon-trent", "Burton upon Trent"], ["cannock", "Cannock"]];
const AMB_PAGES = {
  "/auction-guides": {
    title: "Auction guide hub: buying and selling at auction", crumb: "Auction guide hub", h1: "Auction guide hub",
    desc: "Every Assured Estates auction guide in one place: traditional and conditional auctions compared, buying, selling, fees, bidder rules and auctions near you.",
    lede: "Everything about buying and selling at our online property auctions in one place: how traditional and conditional auctions work, what they cost, and the rules for bidders.",
    meta: "<span><b>Assured Estates</b></span><span>Updated 22 December 2026</span>",
    toc: [["h1", "Start here"], ["h2", "Traditional or conditional"], ["h3", "Buying at auction"], ["h4", "Selling at auction"], ["h5", "Fees and rules"], ["h6", "Auctions near you"], ["h7", "Quick answers"]],
    body: () => `<style>.ah-grid{grid-template-columns:repeat(2,1fr);margin-top:14px}.ah-grid .card h3{margin:0;font-size:18px;line-height:1.3}.ah-tab{overflow-x:auto}.ah-tab table{min-width:520px}.ah-towns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.ah-towns a{border:1px solid var(--line);padding:6px 12px;font-size:15px;color:var(--ink)}@media (max-width:980px){.ah-grid{grid-template-columns:1fr}}</style>
<p>Our auctions are timed and online: each lot has a set closing time, and you bid from your phone or computer. We sell in two formats, traditional and conditional, and every lot page says which one applies. Our first auction is in late June 2027.</p>
<h2 id="h1">Start here</h2>
${AMB_GRID([["/guides/how-a-property-auction-works-solihull", "How a property auction works", "From the free appraisal to completion, step by step."], ["/traditional-or-conditional-auction", "Traditional or conditional?", "The pros and cons of each, for sellers and for buyers."], ["/guides/is-auction-right-for-my-property", "Is auction right for my property?", "When auction beats the open market, and when it doesn't."], ["/auctions", "Our auction house", "How our auctions run, our fees, and the example lot."]])}
<h2 id="h2">Traditional and conditional auctions compared</h2>
<div class="ah-tab"><table><thead><tr><th></th><th>Traditional</th><th>Conditional</th></tr></thead><tbody>
<tr><td><b>When the sale is binding</b></td><td>When bidding ends. Contracts are exchanged there and then.</td><td>When contracts are exchanged, within ${AMB_D} days of bidding ending.</td></tr>
<tr><td><b>Completion</b></td><td>Usually 28 days after the auction.</td><td>As set out in the legal pack, after exchange.</td></tr>
<tr><td><b>What the buyer pays us</b></td><td>A buyer fee of {BR}{BY}, plus a {ADM} admin fee.</td><td>A {RP} reservation fee (minimum {RM}) on top of the price, plus the admin fee.</td></tr>
<tr><td><b>What the seller pays us</b></td><td>A {ENT} entry fee, then {T} (minimum {TM}) on completion.</td><td>{CONLYC}.</td></tr>
<tr><td><b>Deposit</b></td><td>10% of the price (minimum £5,000) when bidding ends.</td><td>Paid when contracts are exchanged.</td></tr>
<tr><td><b>Suits</b></td><td>Cash buyers and investors, and property that needs work, is tenanted or is hard to mortgage.</td><td>Homes in good order, because buyers with a mortgage have time to arrange it.</td></tr>
</tbody></table></div>
<p>Read the <a href="/traditional-or-conditional-auction">pros and cons of each</a>, for sellers and for buyers.</p>
<h2 id="h3">Buying at auction</h2>
${AMB_GRID([["/auctions/buying-guide", "Online auction buying guide", "Our step-by-step guide, with a costs calculator and a PDF to keep."], ["/guides/how-to-buy-at-auction-step-by-step", "How to buy at auction, step by step", "From finding a lot to collecting the keys."], ["/guides/registering-to-bid", "Registering to bid and ways to bid", "Your account, ID checks, maximum bids, and proxy or phone bidding."], ["/guides/viewing-an-auction-property", "Viewing an auction property", "What to look for, and what to bring."], ["/guides/what-is-in-an-auction-legal-pack", "What is in an auction legal pack", "The documents, and why they matter before you bid."], ["/guides/legal-pack-checklist-for-buyers", "Legal pack checklist for buyers", "The points to check, or ask your solicitor to check."], ["/guides/special-conditions-and-hidden-costs", "Special conditions and hidden costs", "Extra costs that can sit in the small print."], ["/guides/guide-price-vs-reserve-price", "Guide price vs reserve price", "What each one means, and how they relate."], ["/guides/bridging-loans-and-auction-finance", "Bridging loans and auction finance", "Paying for a lot when the dates are fixed."], ["/guides/what-happens-on-auction-day", "What happens on auction day", "How a timed online lot closes, and what to do if you win."], ["/guides/after-the-hammer-falls", "After you win: exchange, deposit and completion", "What happens next, for buyers and sellers."], ["/calculators/auction-buying-costs", "Auction buying costs calculator", "Deposit, fees, stamp duty and the rest, in one place."]])}
<h2 id="h4">Selling at auction</h2>
${AMB_GRID([["/sell-at-auction", "Selling a property at auction", "How a sale works with us, and what it costs."], ["/auctions/appraisal", "Free auction appraisal", "A guide price and our advice on which format suits your property."], ["/how-we-market-auction", "How we market your property at auction", "Photos, floor plans, portals and our buyer list."], ["/guides/tips-for-a-successful-auction-sale", "Tips for a successful auction sale", "Pricing, the legal pack and viewings."], ["/guides/pre-auction-offers-and-unsold-lots", "Pre-auction offers and unsold lots", "Selling before the auction, and what happens if a lot doesn't sell."], ["/probate-property-auction", "Probate property auction", "Selling an inherited home quickly, without the chain."], ["/guides/probate-sales-steps-for-executors", "Probate sales: steps for executors", "What executors need to do, and when."], ["/calculators/auction-or-estate-agent", "Auction or estate agent calculator", "Compare what you'd keep with each route."]])}
<h2 id="h5">Fees and rules</h2>
${AMB_GRID([["/fees#fee-comparison", "Our fees, and how they compare", "Every auction fee, with a chart against other auction houses."], ["/guides/auction-seller-fees-compared", "Auction seller fees compared", "Entry fees and commission, with worked figures."], ["/guides/auction-buyer-fees-compared", "Auction buyer fees compared", "Buyer fees, admin fees and reservation fees."], ["/bidder-code-of-conduct", "Bidder code of conduct", "How we expect everyone who bids to behave."], ["/auction-terms", "Auction terms", "Registering, fees, deposits and completion."], ["/terms-of-business", "Terms of business", "Our terms for sellers, for both routes."]])}
<h2 id="h6">Auctions near you</h2>
<p>We sell across Staffordshire, the West Midlands and Warwickshire. Read about selling at auction where you are:</p>
<div class="ah-towns">${AMB_TOWNS.map(([s, n]) => `<a href="/property-auction-${s}">${n}</a>`).join("")}</div>
<h2 id="h7">Quick answers</h2>
<h3>Do I need to be there in person?</h3><p>No. Our auctions are timed and online, so you bid from your phone or computer. You can set a maximum bid and the system bids for you, or our team can bid for you by proxy or phone for {PRX} a lot, charged only if you win.</p>
<h3>Is a winning bid binding?</h3><p>On a traditional lot, yes: contracts are exchanged when bidding ends, and you pay the deposit and fees that day. On a conditional lot you pay the reservation fee when bidding ends and must exchange contracts within ${AMB_D} days.</p>
<h3>What happens if someone bids at the last minute?</h3><p>Late bids add time, so a lot only closes once bidding has stopped. Nobody can snatch a lot in the final second.</p>
<h3>What does it cost to sell?</h3><p>For a traditional auction, a {ENT} entry fee when your lot is listed, which covers photos, the floor plan and marketing, then {T} (minimum {TM}) from the sale money on completion. For a conditional auction, {CONLY}.{AGF} You also pay your solicitor for the legal pack, and the buyer repays that when the lot sells. If you don't have a solicitor, we can arrange the legal pack for you.</p>
<h3>Can I buy before the auction?</h3><p>Sometimes. Sellers can accept an offer before the auction, on the same terms as the auction. Read <a href="/guides/pre-auction-offers-and-unsold-lots">pre-auction offers and unsold lots</a>.</p>`,
    aside: () => `<div class="box"><h3>Talk to us</h3><p>Call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208">WhatsApp us</a>, Monday to Saturday, 8am to 6pm.</p><a class="btn block" href="/auctions/appraisal">Free auction appraisal</a></div>`,
  },
  "/traditional-or-conditional-auction": {
    title: "Traditional or conditional auction? Pros and cons for sellers and buyers", crumb: "Traditional or conditional?", h1: "Traditional or conditional auction: the pros and cons",
    desc: "How traditional and conditional property auctions differ, what each is good and bad at for sellers and for buyers, and what each costs at Assured Estates.",
    lede: "We sell by both kinds of online auction. Here is how they differ, what each one is good and bad at, for sellers and for buyers, and what each one costs.",
    meta: "<span><b>Assured Estates</b></span><span>Updated 22 December 2026</span>",
    toc: [["t1", "The difference in a minute"], ["t2", "For sellers"], ["t3", "For buyers"], ["t4", "What each one costs"], ["t5", "Which should I choose?"], ["t6", "Quick answers"]],
    body: () => {
      const P = 150000, g = amfGbp, v = AMF_SV ? " + VAT" : "", t = (n) => AMF_SV ? g(n) + v : g(amfInc(n)), pv = AMF_PLUS && !AMF_SV ? ", plus VAT" : "";
      const pc = (pros, cons) => `<div class="pc-grid"><div class="pc"><h4>Pros</h4><ul>${pros.map((x) => `<li>${x}</li>`).join("")}</ul></div><div class="pc pc-con"><h4>Cons</h4><ul>${cons.map((x) => `<li>${x}</li>`).join("")}</ul></div></div>`;
      const cFee = (AMF.cPct ? "Lower commission: {CONLY}." : "A lower cost to you: {CONLY}, because the buyer's reservation fee pays for the sale.") + "{AGF}";
      return `<style>.pc-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:12px 0 8px}.pc{border:1px solid var(--line);padding:16px 18px}.pc h4{margin:0 0 6px;font-size:16px;text-transform:uppercase;letter-spacing:.06em}.pc h4::before{content:"+ ";}.pc-con h4::before{content:"− ";}.pc ul{margin:0;padding-left:18px}.pc li{margin:6px 0}.ah-tab{overflow-x:auto}.ah-tab table{min-width:520px}@media (max-width:980px){.pc-grid{grid-template-columns:1fr}}</style>
<p>Both are timed online auctions: each lot has a set closing time and you bid from your phone or computer. The difference is what happens when bidding ends. Every lot page says which kind it is, and our <a href="/auctions/appraisal">free auction appraisal</a> recommends one for your property.</p>
<h2 id="t1">The difference in a minute</h2>
<ul><li><b>Traditional:</b> when bidding ends at or above the reserve, the highest bidder has bought the property. Contracts are exchanged there and then, the buyer pays a 10% deposit (minimum £5,000), and completion usually follows about 28 days later.</li>
<li><b>Conditional:</b> the highest bidder pays a non-refundable reservation fee on top of the price and has ${AMB_D} days to exchange contracts. Completion follows on the date in the legal pack, so the whole sale usually takes about 8 weeks.</li></ul>
<div class="ah-tab"><table><thead><tr><th></th><th>Traditional</th><th>Conditional</th></tr></thead><tbody>
<tr><td><b>When the sale is binding</b></td><td>When bidding ends</td><td>When contracts are exchanged, within ${AMB_D} days</td></tr>
<tr><td><b>Usual time to completion</b></td><td>About 28 days</td><td>About 8 weeks</td></tr>
<tr><td><b>Who can bid</b></td><td>Buyers with cash, bridging or an auction-ready mortgage</td><td>Also buyers with a standard mortgage</td></tr>
<tr><td><b>What the seller pays us</b></td><td>A {ENT} entry fee, then {T} (minimum {TM}) on completion</td><td>{CONLYC}</td></tr>
<tr><td><b>What the buyer pays us</b></td><td>A buyer fee of {BR}{BY}, plus a {ADM} admin fee</td><td>A {RP} reservation fee (minimum {RM}), plus the admin fee</td></tr>
<tr><td><b>Best for</b></td><td>Property that needs work, is tenanted or is hard to mortgage</td><td>Homes in good order that mortgage buyers want</td></tr>
</tbody></table></div>
<h2 id="t2">For sellers</h2>
<h3>Selling at a traditional auction</h3>
${pc(["Certainty: the sale is binding the moment bidding ends, so the buyer can't change their mind or try to renegotiate.", "Speed: the buyer pays the deposit that day, and completion usually follows about 28 days later.", "It suits property that is hard to sell on the open market, such as homes that need work, can't be mortgaged or have tenants in place."],
  ["Fewer bidders: buyers need their money ready before they bid, so many mortgage buyers can't take part.", "Our fee is higher: a {ENT} entry fee, then {T} (minimum {TM}) from the sale money on completion.", "Bidders expect to read the legal pack before they bid, so it needs to be ready before your lot goes live."])}
<h3>Selling at a conditional auction</h3>
${pc([cFee, "More bidders: buyers with a standard mortgage have time to arrange it, which suits homes in good order and can mean more competition.", `A firm timetable: the buyer has paid a non-refundable reservation fee and must exchange within ${AMB_D} days.`],
  ["Less certain: the sale isn't binding until contracts are exchanged. A buyer who pulls out loses their reservation fee, but you have to go back to the other bidders or sell again.", "Slower: exchange can take up to " + AMB_D + " days, and completion comes after that.", "Buyers pay the reservation fee on top of the price, so some will bid a little less to allow for it."])}
<p>Whichever you choose, providing the legal pack is your responsibility as the seller, through your own solicitor. If you don't have a solicitor, just let us know and we can arrange the legal pack for you through a firm we work with, at that firm's price. We will tell you about any referral fee before you agree.</p>
<h2 id="t3">For buyers</h2>
<h3>Buying at a traditional auction</h3>
${pc(["Lower fees: our buyer fee is {BR}{BY}, plus a {ADM} admin fee.", "Certainty: when bidding ends the property is yours, and the seller can't accept another offer.", "Less competition from mortgage buyers, which can mean a better price."],
  ["Binding at once: you need to view, read the legal pack and arrange your money before you bid.", "Money on the day: a 10% deposit (minimum £5,000) and our fees when bidding ends, and the rest on completion, usually about 28 days later.", "If you can't complete, you can lose your deposit and may owe the seller more."])}
<h3>Buying at a conditional auction</h3>
${pc([`Time to arrange a mortgage: you have ${AMB_D} days to exchange, so you can use a standard mortgage and finish your survey and legal checks.`, "No 10% deposit when bidding ends: you pay it when contracts are exchanged.", "A clear timetable, so you know when you will exchange and complete."],
  ["Higher fees: a {RP} reservation fee (minimum {RM}) on top of the price, plus the {ADM} admin fee. The reservation fee doesn't count towards the price.", `The reservation fee isn't refunded if you don't exchange within ${AMB_D} days.`, "More competition, because mortgage buyers can bid too."])}
<p>On either kind of lot, you also repay the seller's legal pack and searches when you win, as set out in the legal pack. Read our <a href="/auctions/buying-guide">online auction buying guide</a> for every step.</p>
<h2 id="t4">What each one costs</h2>
<p>Our fees on a ${g(P)} sale${AMF_SV ? ", plus VAT" : AMF.vat ? ", including VAT" : ""}:</p>
<div class="ah-tab"><table><thead><tr><th></th><th>Traditional</th><th>Conditional</th></tr></thead><tbody>
<tr><td><b>The seller pays us</b></td><td>${t(amfSeller(P) + AMF.entry)}<br><small>{ENTn} entry fee and ${g(amfSeller(P))} commission${pv}</small></td><td>${t(amfCond(P) + AMF.cEntry)}<br><small>${AMF.cPct ? `{CENTn} entry fee and ${g(amfCond(P))} commission${pv}` : `The {CENTn} entry fee only${pv}`}</small></td></tr>
<tr><td><b>The buyer pays us</b></td><td>${t(amfBuyerFee(P) + AMF.admin + AMF.id)}<br><small>${g(amfBuyerFee(P))} buyer fee and {ADMn} admin fee${pv}</small></td><td>${t(amfRes(P) + AMF.admin + AMF.id)}<br><small>${g(amfRes(P))} reservation fee and {ADMn} admin fee${pv}</small></td></tr>
</tbody></table></div>
<p>The seller also pays their solicitor for the legal pack and searches, typically about £840 for a freehold, and the buyer repays that when the lot sells.{AGFC} Every figure is on our <a href="/fees">fees page</a>, with a chart comparing other auction houses.</p>
<h2 id="t5">Which should I choose?</h2>
<div class="pc-grid"><div class="pc"><h4 style="text-transform:none;letter-spacing:0">Traditional suits you if</h4><ul><li>You want a sale that is binding on the day.</li><li>Your property needs work, has tenants or can't be mortgaged.</li><li>You are a cash buyer or investor who wants to move fast and pay lower fees.</li></ul></div><div class="pc"><h4 style="text-transform:none;letter-spacing:0">Conditional suits you if</h4><ul><li>Your home is in good order and would appeal to mortgage buyers.</li><li>${AMF.cPct ? "You want a lower commission" : "You want to keep your selling costs to the entry fee"}, and can wait a few more weeks for the money.</li><li>You are a buyer who needs a mortgage.</li></ul></div></div>
<style>.pc-grid .pc h4[style]::before{content:none}</style>
<p>Not sure? Our <a href="/auctions/appraisal">free auction appraisal</a> recommends one for your property. You can also compare auction with selling on the open market in our <a href="/which-route">one-minute check</a>.</p>
<h2 id="t6">Quick answers</h2>
<h3>Can I change my mind about which kind?</h3><p>Yes, any time before your lot goes live. If a lot doesn't sell, it can be re-entered once without a new entry fee, and we will talk to you about which kind of auction to use next time.</p>
<h3>What happens if a conditional buyer doesn't exchange?</h3><p>They lose their reservation fee. We then go back to the other bidders or put your property up for sale again.</p>
<h3>Does the reservation fee come off the price?</h3><p>No. It is paid on top of the price and doesn't count towards it, so buyers should allow for it in their maximum bid.</p>
<h3>Which is quicker?</h3><p>Traditional. Contracts are exchanged when bidding ends and completion usually follows about 28 days later. A conditional sale usually takes about 8 weeks from the auction.</p>`;
    },
    aside: () => `<div class="box toc"><h3>Auctions</h3><a href="/auction-guides">Auction guide hub</a><a href="/auctions/selling-guide">How selling at auction works</a><a href="/auctions/buying-guide">Online auction buying guide</a><a href="/fees">Our fees</a><a href="/bidder-code-of-conduct">Bidder code of conduct</a></div><div class="box"><h3>Talk to us</h3><p>Call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208">WhatsApp us</a>, Monday to Saturday, 8am to 6pm.</p><a class="btn block" href="/auctions/appraisal">Free auction appraisal</a></div>`,
  },
  "/bidder-code-of-conduct": {
    title: "Bidder code of conduct", crumb: "Bidder code of conduct", h1: "Bidder code of conduct",
    desc: "How Assured Estates expects everyone who registers and bids at its online property auctions to behave: registration, fair bidding, proxy bids, viewings and what happens if the code is broken.",
    lede: "How we expect everyone who registers and bids at our online auctions to behave, in plain English.",
    meta: "<span><b>Assured Estates Group Limited</b></span><span>Updated 22 December 2026</span>",
    toc: [["c1", "Register as yourself"], ["c2", "Do your homework"], ["c3", "Only bid if you can pay"], ["c4", "Every bid is a promise"], ["c5", "Bid fairly"], ["c6", "Proxy and phone bids"], ["c7", "How lots close"], ["c8", "Respect people and property"], ["c9", "If the code is broken"]],
    body: () => `<p>This code sits alongside our <a href="/auction-terms">auction terms</a>, our online bidding terms and the conditions of sale in each lot's legal pack. If anything here differs from those documents, they take precedence. We are finalising all of them with our solicitor before our first auction in late June 2027.</p>
<h2 id="c1">Register as yourself</h2>
<ul><li>Register in your own name, or for a company you have authority to act for. One account per person.</li><li>Pass our identity and anti-money laundering checks before you bid. We may ask where your money is coming from.</li><li>If you are bidding for someone else, tell us who before you bid. They must pass our checks too.</li><li>Keep your login details to yourself. Bids from your account are treated as yours.</li></ul>
<h2 id="c2">Do your homework</h2>
<ul><li>Read the legal pack, including any special conditions and the addendum. They form part of the contract.</li><li>View the property, or arrange a survey, and take advice from your own solicitor.</li><li>Check whether the lot is traditional or conditional, and the fees shown beside the guide price.</li></ul>
<h2 id="c3">Only bid if you can pay</h2>
<ul><li>Have your money or finance arranged before you bid.</li><li>On a traditional lot you pay, when bidding ends, a 10% deposit (minimum £5,000), our buyer fee of {BR}{BY} and a {ADM} admin fee. Completion usually follows 28 days later.</li><li>On a conditional lot you pay a {RP} reservation fee (minimum {RM}) and the admin fee when bidding ends, then exchange contracts within ${AMB_D} days.</li></ul>
<h2 id="c4">Every bid is a promise</h2>
<ul><li>A bid can't be taken back once it is placed.</li><li>If you are the highest bidder when the lot closes and the reserve is met, you have won. On a traditional lot that is a binding contract there and then.</li><li>A maximum bid is a bid too: the system bids for you in steps, up to your maximum.</li></ul>
<h2 id="c5">Bid fairly</h2>
<ul><li>No bids placed to push up the price, whether for the seller or anyone else.</li><li>No agreements with other bidders not to bid against each other, or to share a lot afterwards.</li><li>No bidding from more than one account, and no false or misleading information.</li><li>No attempts to interfere with the website, the bidding or other bidders.</li></ul>
<h2 id="c6">Proxy and phone bids</h2>
<ul><li>Our team can bid for you by proxy or by phone for {PRX} a lot, charged only if you win.</li><li>You must be registered and ID-checked first, and sign our form giving the lot and your maximum.</li><li>We bid up to your maximum and no further. Phone calls are recorded.</li><li>A bid we place for you binds you just as if you had placed it yourself. We do our best to reach you, but we can't guarantee to.</li></ul>
<h2 id="c7">How lots close</h2>
<ul><li>Each lot closes at its set time, unless a late bid adds time. Keep the lot page open near the end.</li><li>If the website has a fault, we may pause a lot, extend it or run its bidding again.</li></ul>
<h2 id="c8">Respect people and property</h2>
<ul><li>At viewings, arrive on time, follow our team's instructions, and respect the property and anyone living there.</li><li>Treat our staff, sellers, occupiers and other bidders with courtesy. We don't tolerate abuse or harassment; read our <a href="/anti-harassment">anti-harassment statement</a>.</li></ul>
<h2 id="c9">If the code is broken</h2>
<ul><li>We may refuse or cancel a registration, remove bids, or pause or withdraw a lot.</li><li>We keep a record, and we report suspected fraud or money laundering to the authorities.</li><li>A buyer who wins and doesn't complete can lose their deposit or reservation fee, and may owe the seller more under the conditions of sale.</li></ul>
<p>Questions about this code? Call <a href="tel:+441218150208">0121 815 0208</a> or email <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>.</p>`,
    aside: () => `<div class="box toc"><h3>Auctions</h3><a href="/auction-guides">Auction guide hub</a><a href="/auctions/buying-guide">Online auction buying guide</a><a href="/guides/registering-to-bid">Registering to bid</a><a href="/auction-terms">Auction terms</a><a href="/fees">Our fees</a></div>`,
  },
};
/** A new page built on the /auction-terms page. null if the frame isn't as expected. */
function ambPage(path, frame) {
  const P = AMB_PAGES[path], url = "https://assuredestates.co.uk" + path, title = P.title + " | Assured Estates", esc = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const a = frame.indexOf('<div class="crumbs">'), endTag = "</aside></div></div></main>", b = frame.indexOf(endTag, a);
  if (a < 0 || b < 0 || !frame.includes("<title>Auction terms for buyers and bidders | Assured Estates</title>")) return null;
  const toc = `<div class="box toc"><h3>On this page</h3>${P.toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("")}</div>`;
  const main = `<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/auctions">Auctions</a><span>/</span>${P.crumb}</div>\n<div class="layout"><article>\n<h1>${P.h1}</h1>\n<p class="lede">${P.lede}</p>\n<div class="meta">${P.meta}</div>\n<div class="prose">\n${amfFill(P.body())}\n</div>\n</article>\n<aside class="side">\n${toc}\n${P.aside()}\n` + endTag;
  let out = frame.slice(0, a) + main + frame.slice(b + endTag.length);
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: P.title, url, description: P.desc, publisher: { "@type": "Organization", name: "Assured Estates Group Limited", alternateName: "Assured Estates", url: "https://assuredestates.co.uk/" } });
  const bc = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://assuredestates.co.uk/" }, { "@type": "ListItem", position: 2, name: "Auctions", item: "https://assuredestates.co.uk/auctions" }, { "@type": "ListItem", position: 3, name: P.crumb, item: url }] });
  out = out.replace("<title>Auction terms for buyers and bidders | Assured Estates</title>", () => `<title>${title}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(">)/g, (m, x, y) => x + esc(P.desc) + y)
    .replace('<meta property="og:title" content="Auction terms for buyers and bidders | Assured Estates">', () => `<meta property="og:title" content="${esc(title)}">`)
    .split('"https://assuredestates.co.uk/auction-terms">').join(`"${url}">`)
    .replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"WebPage"[^<]*<\/script>/, () => `<script type="application/ld+json">${ld}</script>`)
    .replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"BreadcrumbList"[^<]*<\/script>/, () => `<script type="application/ld+json">${bc}</script>`);
  return out;
}

// /llms.txt (the plain-text site summary for AI search): replace the old one-line auction fee summary
const AMB_LLMS = "- Auction (timed online, traditional and conditional{INC}): sellers pay a {ENT} entry fee, or none if the home is already on the market with our estate agency, then {T} of the sale price (minimum {TM}) at a traditional auction, or no commission at a conditional auction. Buyers pay a {B0} buyer fee at a traditional auction, or a {RP} reservation fee (minimum {RM}) at a conditional one, plus a {ADM} admin fee. The seller's own solicitor prepares the legal pack and the buyer pays that cost back if the lot sells. Our first auction is in late June 2027.";
function ambLlms(t) {
  const o = t.replace(/^- Auction: [^\n]*$/m, () => amfFill(AMB_LLMS.replace("{INC}", AMF.incl ? "; all our auction fees include VAT" : "")));
  return o === t ? null : o;
}

async function ambFetch(request, env, ctx, inner) {
  if (!AMB_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  const url = new URL(request.url), path = ambPath(url.pathname);
  if (path.startsWith("/_po2/") && path.endsWith(".js") && url.searchParams.has("amf")) {
    const plain = new URL(url); plain.search = "";
    const r = await inner.fetch(new Request(plain.toString(), request), env, ctx);
    if (!r || r.status !== 200 || r.headers.get("content-encoding")) return r;
    const t = await r.text(), o = amfJs(t);
    const hd = new Headers(r.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(o, { status: 200, statusText: r.statusText, headers: hd });
  }
  if (AMB_PAGES[path]) {
    const f = await inner.fetch(new Request(url.origin + "/auction-terms", request), env, ctx);
    const ft = f && f.status === 200 && ((f.headers.get("content-type") || "").includes("text/html")) && !f.headers.get("content-encoding") ? await f.text() : null;
    const page = ft && ambPage(path, ft);
    if (page) { const hd = new Headers(f.headers); hd.delete("content-length"); hd.delete("etag"); return new Response(ambHtml(path, page) || page, { status: 200, headers: hd }); }
  }
  const res = await inner.fetch(request, env, ctx);
  // the selling guide lives on the auction platform; until that version is published, send visitors to the selling page
  if (path === "/auctions/selling-guide" && res && res.status === 404) return Response.redirect(url.origin + "/sell-at-auction", 302);
  const type = (res && res.headers.get("content-type")) || "";
  if (path === "/llms.txt" && res && res.status === 200 && type.includes("text/plain") && !res.headers.get("content-encoding")) {
    const t = await res.text(); let o = null;
    try { o = ambLlms(t); } catch (e) { o = null; }
    if (!o) return new Response(t, { status: res.status, statusText: res.statusText, headers: res.headers });
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(o, { status: 200, statusText: res.statusText, headers: hd });
  }
  const isMap = path === "/sitemap.xml" && type.includes("xml");
  if (!res || res.status !== 200 || !(type.includes("text/html") || isMap) || res.headers.get("content-encoding")) return res;
  let text = null;
  try {
    text = await res.text();
    let out = null;
    if (isMap) {
      // the selling guide only goes in once the auction platform serves it
      let sg = text.includes("/auctions/selling-guide<");
      if (!sg) { try { const r = await inner.fetch(new Request(url.origin + "/auctions/selling-guide"), env, ctx); sg = !!r && r.status === 200; } catch (e) { sg = false; } }
      const add = AMB_SITEMAP[1].replace(sg && !text.includes("/auctions/selling-guide<") ? "" : /<url><loc>https:\/\/assuredestates\.co\.uk\/auctions\/selling-guide<\/loc>[^]*?<\/url>/, "")
        + Object.keys(AMB_PAGES).filter((p) => !text.includes(p + "<")).map((p) => `<url><loc>https://assuredestates.co.uk${p}</loc><lastmod>2026-12-22</lastmod></url>`).join("");
      out = text.includes(AMB_SITEMAP[0]) ? text.split(AMB_SITEMAP[0]).join(add) : (text.includes("</urlset>") ? text.replace("</urlset>", add.replace(AMB_SITEMAP[0].replace("2026-12-20", "2026-12-22"), "") + "</urlset>") : null);
    }
    else out = ambHtml(path, text);
    if (!out) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
}
export default Object.assign({}, AMB_INNER, { fetch(request, env, ctx) { return ambFetch(request, env, ctx, AMB_INNER); } });
// ---------- end of Auction methods ----------
