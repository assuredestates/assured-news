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
];
const AMB_SITEMAP = ["<url><loc>https://assuredestates.co.uk/auctions/buying-guide</loc><lastmod>2026-12-20</lastmod></url>",
  "<url><loc>https://assuredestates.co.uk/auctions/buying-guide</loc><lastmod>2026-12-22</lastmod></url><url><loc>https://assuredestates.co.uk/auctions/selling-guide</loc><lastmod>2026-12-22</lastmod></url>"];

// ---- Auction fees (Thanby, 22 Dec 2026: final auction fees, all + VAT; paid extras) ----
// Thanby 11:28 UK "we will be VAT registered from the get go", then picked "2.25% sellers, buyers under rivals" (11:37 UK).
// Every auction fee line on the site, and the auction parts of the calculators, say the new fees. Agency lines that
// share a sentence say "+ VAT" too. {V} is " + VAT" (empty when AMF.vat is 0); see amfFill for the other placeholders.
// Old text is matched with or without "+ VAT" / "plus VAT" / "(£x)" totals, so it works whichever VAT wording is live.
const AMF = { vat: 0.2, entry: 299, tPct: 2.25, tMin: 3000, cPct: 1.5, cMin: 2000, rPct: 3, rMin: 5000, admin: 500, id: 50,
  bands: [[150000, 1650], [300000, 3400], [500000, 3900], [Infinity, 4400]] };
const amfGbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
const amfSeller = (p) => Math.max(p * AMF.tPct / 100, AMF.tMin);
const amfCond = (p) => Math.max(p * AMF.cPct / 100, AMF.cMin);
const amfRes = (p) => Math.max(p * AMF.rPct / 100, AMF.rMin);
const amfInc = (n) => n * (1 + AMF.vat);
const AMF_SELL = "a £299{V} entry fee, then {T} of the sale price (minimum {TM}) for a traditional auction, or {C} (minimum {CM}) for a conditional one";
const AMF_BUY = "a buyer fee of {BR}, depending on the price, on a traditional lot, or a {RP} reservation fee (minimum {RM}) on a conditional lot, plus a £500{V} admin fee";
const AMF_BOX = "Sellers: £299{V} entry fee, then {T} (traditional) or {C} (conditional) on completion. Buyers: a buyer fee from {B0}, or a {RP} reservation fee, plus a £500{V} admin fee.";
const AMF_EXTRAS = "Optional extras for sellers: drone photos £150{V}, a video tour £150{V}, a premium portal listing £99{V}, an EPC £95{V}, a fast-track place in the next auction as a featured lot £199{V}, and key holding with meter readings for an empty property at £50{V} a month. Buyers can set their own automatic maximum bid online for free, or our team can bid for them by proxy or by phone for £95{V} a lot, charged only if they win. Legal pack reviews, surveys, conveyancing and finance are available through partner firms at their own prices; if we receive a referral fee, we tell you the firm and the amount in writing before you agree.";
const AMF_OTHER = "If you withdraw a lot after it goes live, the withdrawal fee is £500{V} plus your solicitor's legal pack invoice. If a buyer we introduced buys before or after the auction, the same fees apply. An unsold lot can be re-entered once without a new entry fee.";
const AMF_BANDS = AMF.bands.map(([to, f], i) => (i === AMF.bands.length - 1 ? "and " : "") + amfGbp(f) + (to === Infinity ? " above" : " up to " + amfGbp(to))).join(", ").replace(", and ", " and ") + (AMF.vat ? ", all + VAT" : "");
const AMF_BUYJS = "(" + AMF.bands.map(([to, f]) => to === Infinity ? String(f) : `p <= ${to} ? ${f} : `).join("") + ")";

// Worked examples (Thanby 22 Dec 10:46 UK: "we need to give sellers / buyers examples of this"). Pack and searches are
// the seller's solicitor's typical charges (a quote we were given: about £515 for the pack and £325 for searches).
const AMF_EX_P = [100000, 150000, 250000, 400000];
const amfBuyerFee = (p) => AMF.bands.find(([to]) => p <= to)[1];
const amfEx = () => {
  const sT = (p) => amfGbp(amfSeller(p) + AMF.entry) + "{V}", sC = (p) => amfGbp(amfCond(p) + AMF.entry) + "{V}";
  const bT = (p) => amfGbp(amfBuyerFee(p) + AMF.admin + AMF.id) + "{V}", bC = (p) => amfGbp(amfRes(p) + AMF.admin + AMF.id) + "{V}";
  const rows = (f1, f2) => AMF_EX_P.map((p) => `<tr><td>${amfGbp(p)}</td><td>${f1(p)}</td><td>${f2(p)}</td></tr>`).join("");
  return `<h3>What sellers pay: examples</h3> <table><tr><th>Sale price</th><th>Traditional auction</th><th>Conditional auction</th></tr>${rows(sT, sC)}</table> <p>These are our fees, including the £299 entry fee{PV}. Before the auction you also pay your solicitor for the legal pack and searches, typically about £840 for a freehold or £930 for a leasehold. When the lot sells, the buyer repays that, and our fee comes out of the sale money. If it doesn't sell, there is no seller fee.</p> <h3>What buyers pay: examples</h3> <table><tr><th>Winning bid</th><th>Traditional lot</th><th>Conditional lot</th></tr>${rows(bT, bC)}</table> <p>This is our buyer fee or reservation fee, plus the £500 admin fee and the £50 ID check{PV}, paid when the lot ends. Buyers also repay the seller's legal pack and searches (typically about £840), and pay stamp duty and their own solicitor. On a traditional lot the 10% deposit is part of the price.</p>`;
};
const amfExText = () => {
  const l = (f) => AMF_EX_P.map((p, i) => (i === AMF_EX_P.length - 1 ? "and " : "") + f(p) + " on " + amfGbp(p)).join(", ") + "{PV}";
  return [["What would I pay as a seller? Some examples", `At a traditional auction our fees, including the £299 entry fee, come to ${l((p) => amfGbp(amfSeller(p) + AMF.entry))}. At a conditional auction they come to ${l((p) => amfGbp(amfCond(p) + AMF.entry))}. Before the auction you also pay your solicitor for the legal pack and searches, typically about £840 for a freehold, and the buyer repays that when the lot sells.`],
    ["What would I pay as a buyer? Some examples", `On a traditional lot, our buyer fee, the £500 admin fee and the £50 ID check come to ${l((p) => amfGbp(amfBuyerFee(p) + AMF.admin + AMF.id))}. On a conditional lot, the {RPn} reservation fee (minimum {RMN}), the admin fee and the ID check come to ${l((p) => amfGbp(amfRes(p) + AMF.admin + AMF.id))}. You also repay the seller's legal pack and searches, typically about £840, and pay stamp duty and your own solicitor.`]];
};

// Fee comparison chart (Thanby 22 Dec 10:56 UK: "a graph or chart on our website comparing our fees to our competitors").
// What each side pays on a £150,000 sale. Rival figures are from their own websites, checked 22 Dec 2026, VAT included.
const AMF_CMP_P = 150000;
const AMF_CMP = {
  tSell: [["Assured Estates", () => amfInc(amfSeller(AMF_CMP_P) + AMF.entry), () => `£299 entry fee and ${AMF.tPct}% (${amfGbp(amfSeller(AMF_CMP_P))}){PV}.`, 1],
    ["Under the Hammer", () => 3150, () => "1.75% + VAT: £2,625 + £525 VAT. Marketing included.", 0],
    ["Typical traditional auction house", () => 4800, () => "2.5% + VAT and a £250 entry fee + VAT.", 0]],
  tBuy: [["Assured Estates", () => amfInc(amfBuyerFee(AMF_CMP_P) + AMF.admin + AMF.id), () => `${amfGbp(amfBuyerFee(AMF_CMP_P))} buyer fee, £500 admin fee and £50 ID check{PV}.`, 1],
    ["Bond Wolfe", () => 2700, () => "£2,250 + VAT buyer's fee.", 0],
    ["Under the Hammer", () => 3150, () => "1.75% + VAT, minimum £2,500 + VAT.", 0]],
  cBuy: [["Assured Estates", () => amfInc(amfRes(AMF_CMP_P) + AMF.admin + AMF.id), () => `${AMF.rPct}% reservation fee (${amfGbp(amfRes(AMF_CMP_P))}${amfRes(AMF_CMP_P) === AMF.rMin ? " minimum" : ""}), £500 admin fee and £50 ID check{PV}.`, 1],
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
    + `<h3 class="amfc-sec">Conditional auction<span>The winning bidder pays a reservation fee, then exchanges contracts within 28 days.</span></h3><div class="amfc-grid">${fig("Buying: what the buyer pays", sort(AMF_CMP.cBuy), "c")}<div class="amfc-card"><b>Selling a conditional lot</b>With us the seller pays the £299 entry fee and ${AMF.cPct}% (${amfGbp(cSell)}){PV}, so ${amfGbp(amfInc(cSell + AMF.entry))} in all on £150,000${AMF.vat ? ", including VAT" : ""}. iamsold usually charges the seller no selling fee, because its buyer's reservation fee pays for the sale.</div></div>`
    + `<p class="amfc-note">Rival figures checked on 22 December 2026 on each firm's own website: <a href="https://www.underthehammer.com/services/auction" rel="nofollow noopener" target="_blank">Under the Hammer's auction pricing</a>, <a href="https://www.bondwolfe.com/buying-at-property-auctions/buying-at-auction-guide" rel="nofollow noopener" target="_blank">Bond Wolfe's buying guide</a> and <a href="https://www.iamsold.co.uk/insight/fees-explained-buying-and-selling-at-auction/" rel="nofollow noopener" target="_blank">iamsold's fees explained</a>. The typical traditional auction house figure is 2.5% plus VAT with a £250 entry fee plus VAT, as published in auction fee comparisons. iamsold says its reservation fee can vary by property. The figures leave out the deposit, stamp duty, solicitors and legal pack costs, which you pay whoever you use (iamsold also charges buyers £349 for its buyer information pack). Fees can change, so check with each firm.</p></div>`;
}
const AMF_RULES = [
  // ---- every page
  [() => true, [
    [/(<b>Auction(?: fees| \(first sale June 2027\))?<\/b>)1\.5%(?: \+ VAT)? for sellers and buyers, minimum (?:£|&pound;)2,000(?: \+ VAT)?\.(?: No entry fee[;.] [Ll]egal pack, [a-zA-Z ,]+ included\.)?/g, "$1" + AMF_BOX],
    ["Auction 1.5% + VAT for sellers and buyers; estate agency 1% + VAT.", "Auction from {C} plus a £299{V} entry fee; estate agency 1%{V}."],
    // the agency-or-auction slider (about 29 pages) and the buyer costs slider
    ["It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction.", "It uses our own fees: 1%{V} with our estate agency, and a £299{V} entry fee plus {T} (minimum {TM}) for a traditional auction."],
    ["Our auction fee has a minimum of £2,000 + VAT. Solicitor's costs", "Our traditional auction fee has a minimum of {TM}, plus the £299{V} entry fee. Solicitor's costs"],
    ["The buyer's fee has a minimum of £2,000 + VAT. Check each lot's legal pack", "It shows a traditional lot: our buyer fee by price, plus the £500{V} admin fee and £50{V} ID check. Check each lot's legal pack"],
    ['<input type="hidden" id="gc-fu" value="1.5">', '<input type="hidden" id="gc-fu" value="{TP}">'],
    [/<label>Buyer's fee<span class="gc-in"><input type="text" inputmode="decimal" id="gc-fu" value="1\.5"><span class="gc-u">%(?: \+ VAT)?<\/span><\/span><\/label>/g, '<label>Buyer fee<span class="gc-in"><input type="text" id="gc-fu" value="By price band" readonly></span></label>'],
  ]],
  // ---- the 19 local auction pages
  [(p) => p.startsWith("/property-auction-"), [
    ["On a £130,000 terrace our auction fee is the £2,000 + VAT minimum, while our <a class=\"gx\" href=\"/estate-agency\">estate agency</a> fee would be £1,300 + VAT.", "On a £130,000 terrace our traditional auction fee is the {TM} minimum plus the £299{V} entry fee, while our <a class=\"gx\" href=\"/estate-agency\">estate agency</a> fee would be £1,300{V}."],
    ["Online only, with an automatic maximum bid if you prefer.", "Online, with a free automatic maximum bid if you prefer, or our team can bid for you by proxy or phone for £95{V} a lot, charged only if you win."],
    [/1\.5%(?: \+ VAT)?(?: \(min (?:£|&pound;)2,000(?: \+ VAT)?\))?(?:,| and) nothing upfront\./g, "£299{V} entry fee, then from {C} on completion."],
    ["<li>Fee: 1.5% + VAT, min £2,000 + VAT</li>", "<li>Fees: £299{V} entry, then from {C}</li>"],
    ["<b>£0 upfront</b><span>and nothing to pay if it doesn't sell</span>", "<b>£299{V} entry fee</b><span>covers photos and marketing; the rest is paid on completion</span>"],
    ["Photos, marketing and the legal pack are included in our fee, with nothing to pay up front.", "Photos and marketing are covered by the £299{V} entry fee, and your solicitor prepares the legal pack."],
    [/<b>Auction: 1\.5%(?: \+ VAT)? of the sale price, minimum (?:£|&pound;)2,000(?: \+ VAT)?<\/b>, paid only if your property sells\. There is no entry fee, and the (<a [^>]*>legal pack<\/a>), photos and marketing are included\. On a (?:£|&pound;)([\d,]+) ([^<.]*?) in ([^<.,]*?), our fee would be (?:£|&pound;)[\d,]+(?: \+ VAT)?(?: \((?:£|&pound;)[\d,]+(?: in total)?\))?\.(?: The (?:£|&pound;)2,000(?: \+ VAT)? minimum applies to sales up to about (?:£|&pound;)133,000, which covers many homes here\.)?/g,
      (m, link, price, type, town) => { const p = Number(price.replace(/,/g, "")); return `<b>Auction: ${AMF_SELL}</b>. The entry fee covers photos, the floor plan and marketing, and the rest is paid from the sale money on completion. Your solicitor prepares the ${link}, and the buyer repays its cost when the lot sells. On a £${price} ${type} in ${town} sold by traditional auction, our fee would be ${amfGbp(amfSeller(p))}{V} plus the £299{V} entry fee.` + (p * AMF.tPct / 100 < AMF.tMin ? " The {TM} minimum applies to traditional sales up to about {TMAX}." : ""); }],
    ["Buyers pay the same fee, 1.5% + VAT with a £2,000 + VAT minimum, on top of the winning bid. It is shown beside every", `Buyers pay ${AMF_BUY}, on top of the winning bid. Every fee is shown beside the`],
    ["<h3>What happens if my property doesn't sell at auction?</h3><p>You pay us nothing.", "<h3>What happens if my property doesn't sell at auction?</h3><p>There is no seller fee. The £299{V} entry fee isn't refunded, and you pay your solicitor for the legal pack."],
    ['"What happens if my property doesn\'t sell at auction?","acceptedAnswer":{"@type":"Answer","text":"You pay us nothing.', '"What happens if my property doesn\'t sell at auction?","acceptedAnswer":{"@type":"Answer","text":"There is no seller fee. The £299{V} entry fee isn\'t refunded, and you pay your solicitor for the legal pack.'],
    ["Not usually. On a £130,000 terrace our auction fee is the £2,000 + VAT minimum, while our estate agency fee would be £1,300 + VAT.", "Not usually. On a £130,000 terrace our traditional auction fee is the {TM} minimum plus the £299{V} entry fee, while our estate agency fee would be £1,300{V}."],
    // Solihull (bundler page)
    ["Our auctions are online with telephone bidding, so Solihull sellers reach buyers nationally, and local buyers see the full cost, 1.5% + VAT with a £2,000 + VAT minimum, beside every guide price.", "Our auctions are timed and online, and our team can bid for buyers by proxy or phone for £95{V} a lot, so Solihull sellers reach buyers nationally, and local buyers see every fee beside the guide price."],
    ["The same as everywhere we operate. Auction: 1.5% + VAT, minimum £2,000 + VAT, for sellers and for buyers, so £2,775 + VAT on a £185,000 semi.", "The same as everywhere we operate. Auction: a £299{V} entry fee, then {T} (minimum {TM}) for a traditional auction or {C} (minimum {CM}) for a conditional one, so {S:185000} plus the entry fee on a £185,000 semi sold by traditional auction."],
    ["There is no entry fee and no legal pack charge on either route.", "At auction your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells."],
    ["<li>Legal pack, photography and marketing with nothing upfront</li><li>A choice of auction at 1.5% + VAT or open market at 1% + VAT</li>", "<li>Photography and marketing for a £299{V} entry fee at auction</li><li>A choice of auction from {C} or the open market at 1%{V}</li>"],
  ]],
  // ---- /auctions
  [(p) => p === "/auctions", [
    ['<h2 id="a-near">Property auctions near you</h2>', () => amfChart() + '\n<h2 id="a-near">Property auctions near you</h2>'],
    ["see our published fees: 1.5% + VAT, minimum £2,000 + VAT.", "see our published fees: a £299{V} entry fee, then from {C} for sellers, and every buyer fee."],
    ["Seller fee 1.5% + VAT, minimum £2,000 + VAT.", "Seller fees from {C}, plus a £299{V} entry fee."],
    ["<span>1.5% + VAT, minimum £2,000 + VAT, and nothing to pay if it does not sell</span>", "<span>£299{V} entry fee, then {T} or {C} of the sale price on completion</span>"],
    ["Photos, marketing and the legal pack are included in our fee, with no entry fee to pay up front.", "Photos and marketing are covered by the £299{V} entry fee, and your solicitor prepares the legal pack."],
    ["<table><tr><th></th><th>Fee</th><th>What's included</th></tr>", "<table><tr><th></th><th>Fee</th><th>Good to know</th></tr>"],
    ["<tr><td><b>Sellers</b></td><td>1.5% + VAT, minimum £2,000 + VAT</td><td>Legal pack, photography and marketing. No entry fee, and nothing to pay if the lot doesn't sell.</td></tr>\n<tr><td><b>Buyers</b></td><td>1.5% + VAT of the winning bid, minimum £2,000 + VAT</td><td>Shown beside every guide price, so you know the full cost before you bid. No buyer's premium or admin fee on top.</td></tr>\n</table>\n<p>Full details are on our <a href=\"/fees\">fees page</a>.</p>",
      `<tr><td><b>Sellers, traditional</b></td><td>£299{V} entry fee, then {T} of the sale price, minimum {TM}</td><td>The entry fee covers photography, the floor plan and marketing. The rest is paid from the sale money on completion. No seller fee if the lot doesn't sell.</td></tr>\n<tr><td><b>Sellers, conditional</b></td><td>£299{V} entry fee, then {C} of the sale price, minimum {CM}</td><td>Lower, because the buyer pays a reservation fee.</td></tr>\n<tr><td><b>Buyers, traditional</b></td><td>Buyer fee by price: ${AMF_BANDS}</td><td>Plus a £500{V} admin fee and a £50{V} ID check, paid when the lot ends, and the seller's legal pack costs at exchange.</td></tr>\n<tr><td><b>Buyers, conditional</b></td><td>Reservation fee of {RP} of the price, minimum {RM}</td><td>Plus a £500{V} admin fee and a £50{V} ID check, paid when the lot ends, and the seller's legal pack costs at exchange.</td></tr>\n</table>\n<p>Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells. ${AMF_OTHER}</p>\n<p>${AMF_EXTRAS}</p>\n${amfEx()}\n<p>Full details are on our <a href="/fees">fees page</a>.</p>`],
  ]],
  // ---- /fees (bundler page: the swaps reach its JSON copy and the question list script too)
  [(p) => p === "/fees", [
    ["<p style=\"font-size:13px;color:#56606A;margin-top:10px;line-height:1.5\">Comparison figures are the published ranges we found in October 2026. Check each firm's own terms.</p>\n    </div>\n  </section>", () => "<p style=\"font-size:13px;color:#56606A;margin-top:10px;line-height:1.5\">Comparison figures are the published ranges we found in October 2026. Check each firm's own terms.</p>\n    </div>\n  </section>\n  <section class=\"amfc-wrap\">" + amfChart() + "</section>"],
    ["Auction 1.5% + VAT, minimum £2,000, for sellers and buyers.", "Auction: £299{V} entry fee, then from {C} for sellers; buyer fees shown on every lot."],
    ["Our fees: 1% + VAT on the open market, 1.5% + VAT at auction. That is the whole list.", "Our fees: 1%{V} for homes, 2%{V} for commercial property, and at auction a £299{V} entry fee plus {T} or {C}. Every fee is on this page."],
    ["At auction, sellers and buyers each pay 1.5% + VAT with a £2,000 + VAT minimum. No admin charge, no legal pack fee, no marketing fee on either route.", "At auction, sellers pay a £299{V} entry fee, then {T} (traditional) or {C} (conditional) on completion. Buyers pay a buyer fee or a reservation fee, plus a £500{V} admin fee. Every amount is below."],
    ['1.5%</div><p style="font-size:14px;color:#56606A;margin-top:8px;line-height:1.5">of the sale price, plus VAT.<br>Minimum £2,000 + VAT.</p>', '<span style="font-size:clamp(27px,7.2vw,48px)">{Tn}</span></div><p style="font-size:14px;color:#56606A;margin-top:8px;line-height:1.5">of the sale price{PV}, for a traditional auction, minimum {TM}, or {C} (minimum {CM}) for a conditional one. Plus a £299{V} entry fee when the lot is listed.</p>'],
    ["<li>Legal pack prepared with no upfront cost</li><li>Photography, catalogue and marketing included</li><li>Nothing to pay if the lot doesn't sell</li>", "<li>The entry fee covers photography, the catalogue and marketing</li><li>The buyer repays your legal pack costs when the lot sells</li><li>No seller fee if the lot doesn't sell</li>"],
    ['1.5%</div><p style="font-size:14px;color:#56606A;margin-top:8px;line-height:1.5">of the purchase price, plus VAT.<br>Minimum £2,000 + VAT.</p>', '<span style="font-size:clamp(27px,7.2vw,48px)">{B0n}+</span></div><p style="font-size:14px;color:#56606A;margin-top:8px;line-height:1.5">buyer fee on a traditional lot, set by the price{PV}.<br>On a conditional lot, a {RP} reservation fee, minimum {RM}. Plus a £500{V} admin fee and a £50{V} ID check.</p>'],
    ["<li>No buyer's premium on top</li><li>Legal packs and viewings are free</li><li>The fee is shown beside every guide price</li>", `<li>Buyer fee: ${AMF_BANDS}</li><li>Legal packs are free to download and viewings are free</li><li>Every fee is shown beside the guide price</li>`],
    ["1.5% of this price is under £2,000, so the auction minimum fee applies.", "{Tn} of this price is under {TMn}, so the minimum seller fee applies."],
    ["Math.max(2000, p * 0.015) : p * 0.01", "Math.max({TMN}, p * {TR}) + 299 : p * 0.01"],
    ["const bFee = auc ? fee : 0", `const bFee = auc ? ${AMF_BUYJS.split("p ").join("p ")} + 550 : 0`],
    ["feeLabel: auc ? 'Fee, 1.5% with a £2,000 minimum' : 'Fee, 1%'", "feeLabel: auc ? 'Traditional: {Tn} (minimum {TMn}) and £299 entry fee' : 'Fee, 1%'"],
    ["buyerFeeLabel: auc ? 'Buyer fee, 1.5% with a £2,000 minimum'", "buyerFeeLabel: auc ? 'Traditional: buyer fee by price, £500 admin fee, £50 ID check'"],
    ["minApplies: auc && p * 0.015 < 2000", "minApplies: auc && p * {TR} < {TMN}"],
    ["Auction fee</sc-raw-th>", "Auction seller fee, traditional</sc-raw-th>"],
    ['£2,000 <span style="font-family:Inter,Helvetica,Arial,sans-serif;font-size:12px;color:#2F4558">minimum</span>', '{SEn:50000} <span style="font-family:Inter,Helvetica,Arial,sans-serif;font-size:12px;color:#2F4558">minimum, with entry fee</span>'],
    ['border-bottom:1px solid #D8DDE2">£2,250</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEn:150000}</sc-raw-td>'],
    ['border-bottom:1px solid #D8DDE2">£4,500</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEn:300000}</sc-raw-td>'],
    ['border-bottom:1px solid #D8DDE2">£2,400</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£500</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEI:50000}</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£500</sc-raw-td>'],
    ['border-bottom:1px solid #D8DDE2">£2,700</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£1,500</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEI:150000}</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£1,500</sc-raw-td>'],
    ['border-bottom:1px solid #D8DDE2">£5,400</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£3,000</sc-raw-td>', 'border-bottom:1px solid #D8DDE2">{SEI:300000}</sc-raw-td><sc-raw-td style="padding:14px 0;border-bottom:1px solid #D8DDE2">£3,000</sc-raw-td>'],
    ["Auction figures apply to the seller and to the buyer. Open-market figures apply to the seller only.", "Auction figures are the traditional seller fee, including the £299 entry fee. Auction buyers pay a buyer fee by price, or a {RPn} reservation fee on a conditional lot, plus a £500 admin fee and a £50 ID check, all + VAT. Open-market figures apply to the seller only."],
    ['Seller fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">1.5% + VAT</sc-raw-td>', 'Seller fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">£299{V} entry fee, then {T} or {C}</sc-raw-td>'],
    ['Buyer fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">1.5% + VAT</sc-raw-td>', 'Buyer fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">{BR}, or {RP} if conditional, plus £500{V} admin fee</sc-raw-td>'],
    ['Legal pack</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">Free</sc-raw-td>', 'Legal pack</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">Repaid by the buyer</sc-raw-td>'],
    ['Entry or catalogue fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">None</sc-raw-td>', 'Entry or catalogue fee</sc-raw-td><sc-raw-td style="padding:12px 10px;border-bottom:1px solid #D8DDE2;background:#EEF1F4;font-weight:700">£299{V}</sc-raw-td>'],
    // the question list (its script rebuilds the list from these strings, so the order matters: the script's own end first)
    ["we pass on the solicitor's legal pack invoice, and we tell you the figure before you sign anything.\"]];", `we pass on the solicitor's legal pack invoice, and we tell you the figure before you sign anything."],["What optional extras can I pay for?","${AMF_EXTRAS}"],${amfExText().map((q) => JSON.stringify(q)).join(",")}];`],
    ["What is a buyer's premium, and why don't you charge one?", "What is a buyer's premium, and what do your buyers pay?"],
    ["We charge buyers one fee of 1.5% + VAT (minimum £2,000 + VAT) and print it next to the guide price on every lot, so what you bid is what you budget for.", `Our buyers pay ${AMF_BUY} and a £50{V} ID check. We print every fee next to the guide price on every lot, so what you bid is what you budget for.`],
    ["Why is auction 1.5% and the open market 1%?", "Why does auction cost more than the open market?"],
    ["On both routes the seller's fee is deducted from the proceeds on completion. Auction buyers pay their fee on auction day with the deposit, or a reservation fee instead on a conditional lot. Nobody pays anything upfront, and nobody pays if the property doesn't sell.", "On both routes the seller's fee is deducted from the proceeds on completion. At auction, sellers also pay the £299{V} entry fee when the lot is listed. Auction buyers pay their buyer fee, admin fee and ID check when the lot ends, with the holding deposit on a traditional lot or the reservation fee on a conditional lot. On the open market nothing is paid upfront, and there is no fee if your home doesn't sell."],
    ["Why does auction have a £2,000 minimum and the open market none?", "Why does auction have a minimum fee and the open market none?"],
    ["It only makes a difference on lots under £133,333, where 1.5% would come to less than £2,000.", "For a traditional auction it only makes a difference on lots under about {TMAX}, where {Tn} would come to less than {TMn}."],
    ["Legal packs are free to download, marketing and photography are included on both routes, and there is no fee if the property does not sell. There are two exceptions. If you take your home off the open market during our 12-week agreement, the withdrawal fee is £300 + VAT (£360). If you withdraw an auction lot after the catalogue is published, we pass on the solicitor's legal pack invoice, and we tell you the figure before you sign anything.",
      `On the open market, marketing and photography are included and there is no fee if your home doesn't sell. If you take it off the market during our 12-week agreement, the withdrawal fee is £300{V}. At auction, the £299{V} entry fee covers marketing and photography, your solicitor prepares the legal pack and the buyer repays its cost when the lot sells, and there is no seller fee if the lot doesn't sell. ${AMF_OTHER}`],
  ]],
  // ---- /faq, /about, /auction-terms, /our-promise
  [(p) => p === "/faq" || p === "/about" || p === "/auction-terms", [
    ["No. There is nothing to pay when you instruct us and nothing while your home is on the market. We do not charge for photos, the floor plan, marketing or administration.", "Not on the open market. There is nothing to pay when you instruct us and nothing while your home is on the market, and we do not charge for photos, the floor plan, marketing or administration. At auction there is a £299{V} entry fee when your lot is listed, which covers photos and marketing."],
    ["Sellers will pay 1.5% + VAT of the sale price, with a minimum of £2,000 + VAT, and nothing if the lot does not sell. On a traditional lot, buyers will pay the same fee, shown beside every", "Sellers pay a £299{V} entry fee, then {T} of the sale price (minimum {TM}) for a traditional auction or {C} (minimum {CM}) for a conditional one, with no seller fee if the lot doesn't sell. On a traditional lot, buyers pay a buyer fee of {BR}, depending on the price, plus a £500{V} admin fee, shown beside every"],
    ["On a conditional lot, the buyer pays a reservation fee instead, also shown on the lot page before they bid.", "On a conditional lot, the buyer pays a {RP} reservation fee (minimum {RM}) instead, plus the admin fee, also shown on the lot page before they bid."],
    ["Ours will be free to download.", "Ours will be free to download, and the buyer repays the seller's pack costs at exchange."],
    ["Auction is 1.5% + VAT, minimum £2,000 + VAT. Every fee is on our", "Auction is a £299{V} entry fee, then from {C} on completion. Every fee is on our"],
    ["registering to bid, ID checks, the 1.5% + VAT buyer fee, guide and reserve prices", "registering to bid, ID checks, buyer fees, guide and reserve prices"],
    ["If you buy, you pay us a fee of 1.5% of the purchase price, plus VAT, with a minimum of £2,000 + VAT. It is shown beside every guide price. There is no separate buyer's premium or administration charge on top.", `If you buy a traditional lot, you pay us a buyer fee set by the price: ${AMF_BANDS}. If you buy a conditional lot, you pay a reservation fee of {RP} of the price, minimum {RM}, instead. On every lot you also pay a £500{V} admin fee and a £50{V} ID check. Every fee is shown beside the guide price.`],
    ["and our buyer fee, on the day.", "and our buyer fee, admin fee and ID check, on the day."],
  ]],
  // ---- calculators
  [(p) => p === "/calculators" || p.startsWith("/calculators/"), [
    ["Compare what you'd keep selling on the open market (1% + VAT) or at auction (1.5% + VAT, minimum £2,000 + VAT).", "Compare what you'd keep selling on the open market (1%{V}) or at a traditional auction (a £299{V} entry fee plus {T}, minimum {TM})."],
    ["Our buyer fee is 1.5% + VAT of the winning bid, minimum £2,000 + VAT, with no buyer's premium or admin fee on top.", "On a traditional lot our buyer fee is {BR}, depending on the price, plus a £500{V} admin fee and a £50{V} ID check."],
    ["Our buyer fee is the only fee we charge.", "Our buyer fee, admin fee and ID check are the only fees we charge."],
    ["auction: 0.015, auctionMin: 2000", "auction: {TR}, auctionMin: {TMN}"],
    [/function auctionFee\(p\) \{ return p \? Math\.max\(p \* CALC_FEES\.auction, CALC_FEES\.auctionMin\)(?: \* \(1 \+ CALC_FEES\.vat\))? : 0; \}/g, `function auctionFee(p) { return p ? (Math.max(p * CALC_FEES.auction, CALC_FEES.auctionMin) + 299) * {VM} : 0; } function buyerFee(p) { return p ? (${AMF_BUYJS} + 550) * {VM} : 0; }`],
    ["fee = auctionFee(p), r = sdlt(p, $(\"ab-t\").value", "fee = buyerFee(p), r = sdlt(p, $(\"ab-t\").value"],
    [/" \(the (?:£|\\u00a3)2,000(?: \+ VAT)? minimum\)"/g, '" (the {TM} minimum)"'],
    [/\["Auction fee, 1\.5%(?: \+ VAT)?" \+ minNote/g, '["Auction fee{IV}, {Tn} and £299 entry" + minNote'],
    [/\["Our buyer fee incl\. VAT" \+ minNote \+ " \(auction day\)"/g, '["Buyer fee, admin fee and ID check{IV} (auction day)"'],
    [/\["Our buyer fee" \+ minNote \+ " \(auction day\)"/g, '["Buyer fee, admin fee and ID check{IV} (auction day)"'],
    ["A winning bid of &pound;150,000 with a 10% deposit and a buyer's fee of 1.5% + VAT. On the day you pay &pound;15,000 deposit and &pound;2,700 in fees. With &pound;500 stamp duty for a home mover and &pound;1,500 for a solicitor, the total cost of buying is about &pound;154,700.", `A winning bid of £150,000 on a traditional lot with a 10% deposit. On the day you pay £15,000 deposit and {BI:150000} in fees{IVW}: our {B:150000} buyer fee, the £500{V} admin fee and the £50{V} ID check. With £500 stamp duty for a home mover and £1,500 for a solicitor, the total cost of buying is about ${amfGbp(150000 + 2000 + amfInc(amfBuyerFee(150000) + AMF.admin + AMF.id))}.`],
    [/On the open market with an estate agent's fee of 1%(?: \+ VAT)?, completing in five months, you keep about (?:£|&pound;)194,600\. At auction with a fee of 1\.5%(?: \+ VAT)?, completing in two months, you keep about (?:£|&pound;)195,200\. If the auction price were (?:£|&pound;)10,000 lower, the open market would be ahead\./g, "{KEEPEX}"],
  ]],
  // ---- probate (bundler page)
  [(p) => p === "/probate-property-auction", [
    ["legal pack, photography and marketing are included, and there is nothing to pay if the lot is unsold.", "legal pack, and the buyer repays its cost when the lot sells. If the lot is unsold, there is no seller fee."],
    ["for one fee of 1.5% + VAT (minimum £2,000 + VAT), and we can start before the grant arrives.", "for a £299{V} entry fee and a seller fee from {C} on completion, and we can start before the grant arrives."],
    [/>1\.5% (?:<span style="font-size:18px;color:#FFFFFF">(?:\+ VAT)?<\/span>)?<\/div>/g, '>From {Cn} <span style="font-size:18px;color:#FFFFFF">{PE}</span></div>'],
    [/>1\.5% (?:<span style=\\"font-size:18px;color:#FFFFFF\\">(?:\+ VAT)?<\\u002Fspan>)?<\\u002Fdiv>/g, '>From {Cn} <span style=\\"font-size:18px;color:#FFFFFF\\">{PE}<\\u002Fspan><\\u002Fdiv>'],
    ["Our fee is 1.5% of the sale price + VAT, minimum £2,000 + VAT, taken from the proceeds on completion. On a £185,000 sale that is £2,775 + VAT. The ", "There is a £299{V} entry fee, then our fee is {T} of the sale price (minimum {TM}) for a traditional auction or {C} (minimum {CM}) for a conditional one, taken from the proceeds on completion. On a £185,000 traditional sale that is {S:185000} plus the entry fee. Your solicitor prepares the "],
    ["</a>, photography and marketing are included, and there is nothing to pay if the lot is unsold.", "</a>, and the buyer repays its cost when the lot sells. If the lot is unsold, there is no seller fee."],
    ["The legal pack, photography and marketing are included, and there is nothing to pay if the lot is unsold.", "Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells. If the lot is unsold, there is no seller fee."],
    ["It stays unsold and you pay nothing.", "It stays unsold and there is no seller fee, only the £299{V} entry fee already paid and your solicitor's legal pack invoice."],
    ["1.5% + VAT, minimum £2,000 + VAT. Nothing upfront, nothing if unsold.", "£299{V} entry fee, then {T} (minimum {TM}), or {C} for a conditional sale. No seller fee if unsold."],
  ]],
  // ---- /sell (bundler page)
  [(p) => p === "/sell", [
    [/>1\.5% <span style="font-size:14px;font-weight:500">[^<]*<\/span><\/div>/g, '>From {Cn} <span style="font-size:14px;font-weight:500">{PE}</span></div>'],
    [/>1\.5% <span style=\\"font-size:14px;font-weight:500\\">[^<]*<\\u002Fspan><\\u002Fdiv>/g, '>From {Cn} <span style=\\"font-size:14px;font-weight:500\\">{PE}<\\u002Fspan><\\u002Fdiv>'],
    ["No marketing, entry or legal pack charges on either route.", "At auction there is also a £299{V} entry fee, and the buyer repays your legal pack costs."],
    ["You pay nothing on either route.", "On the open market you pay nothing. At auction there is no seller fee, only the £299{V} entry fee and your solicitor's legal pack invoice."],
    ["Nothing upfront, and the fee comes out of the proceeds on completion.", "On the open market nothing is paid upfront; at auction there is a £299{V} entry fee. Our fee comes out of the proceeds on completion."],
    ["Math.max(2000, p * 0.015) : p * 0.01", "Math.max({TMN}, p * {TR}) + 299 : p * 0.01"],
    ["routePct: auc ? '1.5%' : '1%'", "routePct: auc ? '{Tn}' : '1%'"],
    [/routeFeeCopy: auc \? 'Minimum (?:£|\\u00a3)2,000(?: \+ VAT)?, deducted from the proceeds on completion\. Legal pack, photography and marketing are included\. If the lot doesn\\\\?'t sell, you pay nothing\.'/g, "routeFeeCopy: auc ? 'Traditional auction, minimum {TM}, deducted from the proceeds on completion, plus a £299{V} entry fee that covers photography and marketing. {C} for a conditional auction. The buyer repays your legal pack costs.'"],
    ["feeLabel: auc ? 'Our fee, 1.5% with a £2,000 minimum'", "feeLabel: auc ? 'Our fee, {Tn} (minimum {TMn}) and £299 entry fee'"],
  ]],
  // ---- how we market
  [(p) => p === "/how-we-market-auction" || p === "/how-we-market", [
    ["<li>Free auction appraisal</li><li>No entry fee</li><li>Nothing to pay if it does not sell</li>", "<li>Free auction appraisal</li><li>£299{V} entry fee covers marketing</li><li>No seller fee if it does not sell</li>"],
    ["<li>Included in the fee</li><li>No entry fee to pay up front</li>", "<li>Covered by the £299{V} entry fee</li><li>Drone photos and video tours available as extras</li>"],
    ["It is prepared with no upfront cost to you, and buyers download it free from your lot page.", "Your solicitor prepares it, buyers download it free from your lot page, and the buyer repays its cost when the lot sells."],
    ["<li>Prepared with no upfront cost</li><li>Free for buyers to download</li>", "<li>The buyer repays its cost when the lot sells</li><li>Free for buyers to download</li>"],
    ["<span>Photographs and the legal pack, with no entry fee.</span>", "<span>Photographs and marketing for a £299{V} entry fee, and the legal pack from your solicitor.</span>"],
    ["No. There is no entry fee. Photographs, marketing and the legal pack are included in our fee, which is paid from the sale money on completion, and if the lot does not sell you do not pay us.", "Only the £299{V} entry fee, which covers photographs and marketing. Our seller fee is paid from the sale money on completion, and if the lot does not sell there is no seller fee."],
    ["Nothing up front. The legal pack is prepared with no upfront cost to you, and buyers download it free.", "Your solicitor prepares it and buyers download it free. When the lot sells, the buyer repays its cost at exchange, through the special conditions. If the lot doesn't sell, you pay your solicitor's invoice."],
    [/If you withdraw the lot after the catalogue is published, we pass on the solicitor(?:&rsquo;|’|')s legal pack invoice, and we tell you the figure before you sign anything\./g, "If you withdraw the lot after it goes live, there is also a £500{V} withdrawal fee, and we tell you every figure before you sign anything."],
    ["Photographs, marketing and the legal pack are included in the auction fee, with no entry fee to pay up front.", "At auction, a £299{V} entry fee covers photographs and marketing, and your solicitor prepares the legal pack."],
  ]],
  // ---- guides
  [(p) => p.startsWith("/guides/"), [
    ["A non-refundable reservation fee, 3.5% (minimum £5,000) at our auctions", "A non-refundable reservation fee, {RP} (minimum {RM}) at our auctions"],
    ["Assured Estates' 1.5% fee with no entry fee and the legal pack, marketing, floor plan, EPC and photos included, compared with", "Assured Estates' £299{V} entry fee and {Cn} to {T} seller fee compared with"],
    ["Assured Estates' 1.5% + VAT buyer fee compared with typical Birmingham auction house", "Assured Estates' buyer fees compared with typical Birmingham auction house"],
    ["free appraisal, legal pack included, marketing, auction day, 28-day completion, and a 1.5% fee with no entry fee.", "free appraisal, legal pack, marketing, auction day, 28-day completion, and our fees."],
    ["our 1.5% + VAT buyer fee compared with typical admin fees, premiums and reservation fees", "our buyer fees compared with typical admin fees, premiums and reservation fees"],
    ["<td>1.5% + VAT, minimum £2,000 + VAT, shown beside every guide price</td>", "<td>{BR} by price, or a {RP} reservation fee on a conditional lot, plus a £500{V} admin fee, shown beside every guide price</td>"],
    ["<td>Seller's legal costs passed to the buyer</td>\n<td>None</td>", "<td>Seller's legal costs passed to the buyer</td>\n<td>Yes, the legal pack cost</td>"],
    ["<td>Fees to the auction house including VAT</td>\n<td>£3,600</td>", "<td>Fees to the auction house including VAT</td>\n<td>{BI:200000}</td>"],
    ["Our buyer fee is one number, 1.5% plus VAT with a £2,000 minimum, printed beside every ", "Our buyer fees are printed beside every "],
    ["Buyers pay one fee of 1.5% plus VAT (minimum £2,000 + VAT), printed beside every ", "Buyers' fees are printed beside every "],
    ["</a>, with no admin fee or premium on top.", "</a>: {BR} by price on a traditional lot, or a {RP} reservation fee (minimum {RM}) on a conditional lot, plus a £500{V} admin fee."],
    ["our 1.5% fee with no entry fee, and the legal pack, marketing and photos included, compared with typical auction houses.", "our £299{V} entry fee and {Cn} to {T} seller fee compared with typical auction houses."],
    ["With us there is no entry fee, and the legal pack, marketing, photos, floor plan and EPC are included. Our fee is 1.5% + VAT of the sale price, with a minimum of £2,000 + VAT, and it is only due when the property sells.", "With us there is a £299{V} entry fee, which covers marketing, photos, the floor plan and the EPC. Our seller fee is {T} of the sale price (minimum {TM}) for a traditional auction or {C} (minimum {CM}) for a conditional one, and it is only due when the property sells. Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells."],
    ["<td>Seller commission</td>\n<td>1.5% + VAT, minimum £2,000 + VAT</td>", "<td>Seller commission</td>\n<td>{T} (traditional) or {C} (conditional), minimum {TM} or {CM}</td>"],
    ["<td>Entry or marketing fee</td>\n<td>None</td>", "<td>Entry or marketing fee</td>\n<td>£299{V}</td>"],
    ["<td>Legal pack</td>\n<td>Included</td>", "<td>Legal pack</td>\n<td>Repaid by the buyer when the lot sells</td>"],
    ["<td>Photographs, floor plan and EPC</td>\n<td>Included</td>", "<td>Photographs, floor plan and EPC</td>\n<td>Covered by the entry fee</td>"],
    ["<th>Typical auction house at 2%</th>", "<th>Typical auction house at 2.5%</th>"],
    ["<td>Commission including VAT</td>\n<td>£4,500</td>\n<td>£6,000</td>", "<td>Commission including VAT</td>\n<td>{SI:250000}</td>\n<td>£7,500</td>"],
    ["<td>Entry fee including VAT</td>\n<td>£0</td>\n<td>£360</td>", "<td>Entry fee including VAT</td>\n<td>{EI}</td>\n<td>£300</td>"],
    ["<td>Legal pack</td>\n<td>£0</td>\n<td>£400</td>", "<td>Legal pack (to your solicitor, not in the totals)</td>\n<td>About £840, repaid by the buyer if it sells</td>\n<td>£200 to £900, sometimes repaid by the buyer</td>"],
    ["<td>EPC, photos, floor plan</td>\n<td>£0</td>\n<td>£150</td>", "<td>EPC, photos, floor plan</td>\n<td>Covered by the entry fee</td>\n<td>£150</td>"],
    ["<td>Total cost to sell</td>\n<td>£4,500</td>\n<td>£6,910</td>", "<td>Total cost to sell, including VAT</td>\n<td>{SEI:250000}</td>\n<td>£7,950</td>"],
    ["On a £120,000 lot the £2,000 minimum applies: £2,400 including VAT with us, against roughly £3,700 all-in elsewhere.", "On a £120,000 lot our {TM} minimum applies: {SEI:120000} with us including the entry fee and VAT, against about £4,050 at a typical house charging 2.5% + VAT. For a conditional sale our fee is {C} (minimum {CM}): {CEI:250000} in all, including the entry fee and VAT, on the same £250,000 sale. Our fees are plus VAT at 20%, and the figures in this table include it. The typical house uses the 2.5% + VAT commission and £250 + VAT entry fee published by Midlands auction houses."],
    ["With Assured Estates, the pack is included in the fee.", "With Assured Estates, the buyer repays the pack's cost when the lot sells."],
    ["Buyers bid in the room, online, by phone or by proxy.", "Buyers bid online, or our team bids for them by proxy or phone for £95{V} a lot, charged only if they win."],
    ["plus our buyer fee of 1.5% + VAT (minimum £2,000 + VAT), shown beside every guide price.", "plus our buyer fee ({BR} by price) and a £500{V} admin fee, shown beside every guide price."],
    ["The seller's fee is deducted on completion: 1.5% plus VAT with a £2,000 minimum and no entry fee.", "The seller's fee is deducted on completion: {T} with a {TM} minimum for a traditional auction, after a £299{V} entry fee."],
    ["Agency: 1% plus VAT, no sale no fee. Auction: 1.5% plus VAT, £2,000 minimum, no entry fee.", "Agency: 1%{V}, no sale no fee. Auction: a £299{V} entry fee, then {T} (minimum {TM}), or {C} for a conditional sale."],
    ["With Assured Estates, there is no entry fee to lose if your lot does not sell.", "With Assured Estates, an unsold lot can be re-entered once without a new entry fee."],
    ["Our auction fee is 1.5% plus VAT with a £2,000 minimum and no entry fee; the agency is 1% plus VAT.", "Our auction fee is a £299{V} entry fee, then {T} (minimum {TM}) for a traditional auction or {C} for a conditional one; the agency is 1%{V}."],
    ["Our auction fee is <b>1.5% + VAT for sellers and buyers, with a minimum of £2,000 + VAT</b>, and no entry fee. The minimum applies to sales up to about £133,000, which covers many homes in the city.", "Our auction fee for sellers is <b>a £299{V} entry fee, then {T} with a minimum of {TM}</b> for a traditional auction, or {C} (minimum {CM}) for a conditional one. The traditional minimum applies to sales up to about {TMAX}, which covers many homes in the city."],
    ["<tr><td>£100,000</td><td>£2,000 + VAT (£2,400)</td>", "<tr><td>£100,000</td><td>{SE:100000} with the entry fee ({SEI:100000})</td>"],
    ["<tr><td>£150,000</td><td>£2,250 + VAT (£2,700)</td>", "<tr><td>£150,000</td><td>{SE:150000} with the entry fee ({SEI:150000})</td>"],
    ["free appraisal, legal pack included, marketing, auction day, 28-day completion and a 1.5% fee with no entry fee.", "free appraisal, legal pack, marketing, auction day, 28-day completion and our fees."],
    ["</a> prepared by your solicitor and included in our fee.", "</a> prepared by your solicitor; the buyer repays its cost when the lot sells."],
    ["Four to six weeks of marketing with professional photographs, floor plan and EPC included.", "Four to six weeks of marketing with professional photographs, floor plan and EPC, covered by the £299{V} entry fee."],
    ["<li>1.5% plus VAT with a £2,000 minimum, deducted on completion.</li>\n<li>No entry fee. Nothing to pay if the property does not sell.</li>", "<li>A £299{V} entry fee, then {T} with a {TM} minimum (traditional) or {C} with a {CM} minimum (conditional), deducted on completion.</li>\n<li>No seller fee if the property does not sell, and one free re-entry.</li>"],
    ["Photographs, floor plan, EPC and the marketing campaign are included in our 1.5% plus VAT fee.", "Photographs, floor plan, EPC and the marketing campaign are covered by our £299{V} entry fee."],
    ["There is no entry fee, so an unsold lot costs you nothing and can be re-entered or switched to the agency at 1% plus VAT.", "An unsold lot pays no seller fee and can be re-entered once without a new entry fee, or switched to the agency at 1%{V}."],
    ["Our seller fee is the same either way: 1.5% plus VAT, £2,000 minimum, no entry fee.", "After a £299{V} entry fee, our seller fee is {T} (minimum {TM}) for a traditional auction or {C} (minimum {CM}) for a conditional one, because conditional buyers pay a reservation fee."],
    ["You can bid in the room, online, by telephone or by proxy, depending on the auction.", "You can bid in the room, online, by telephone or by proxy, depending on the auction. At ours you bid online and can set an automatic maximum bid for free, or our team bids for you by proxy or phone for £95{V} a lot, charged only if you win."],
    ["With Assured Estates the pack is included in the 1.5% plus VAT fee and every lot's pack is downloadable from its page.", "With Assured Estates every lot's pack is free to download from its page, and the buyer repays the seller's pack costs at exchange."],
  ]],
];
// The shared calculator scripts (served from /_po2/*.js, and inline on some pages).
const AMF_JS = [
  ["au:0.015,min:2000,", "au:{TR},min:{TMN},"],
  [/fu=Math\.max\(p\*F\.au,F\.min\)(?:\*\(1\+F\.vat\))?/g, "fu=(Math.max(p*F.au,F.min)+299)*{VM}"],
  [/card\('au','Auction','Our fee: 1\.5%(?: \+ VAT)?, minimum (?:£|\\u00a3)2,000(?: \+ VAT)?',\['The sale is binding when the hammer falls',/g, "card('au','Auction','Our fee: £299{V} entry fee, then {T} (minimum {TM})',['Traditional or conditional auction',"],
  [/fixes\.push\(\['gc-fu','Our auction fee','1\.5','1\.5%(?: \+ VAT)?, min (?:£|\\u00a3)2,000(?: \+ VAT)?'\]\)/g, "fixes.push(['gc-fu','Our auction fee','{TP}','{T}, min {TM}, plus £299{V} entry fee'])"],
  [/function aFee\(p, rate\) \{ return p \? Math\.max\(p \* rate \/ 100, C\.auctionMin\)(?: \* 1\.2)? : 0; \}/g, `function aFee(p, rate) { return p ? (Math.max(p * rate / 100, C.auctionMin) + 299) * {VM} : 0; } function bFee(p) { return p ? (${AMF_BUYJS} + 550) * {VM} : 0; }`],
  ["fee = aFee(p, fu), r = sdlt(", "fee = bFee(p), r = sdlt("],
  [/\["Our auction fee, " \+ \+fu\.toFixed\(2\) \+ "%(?: \+ VAT)?"/g, '["Our auction fee, " + +fu.toFixed(2) + "% and £299 entry fee{IV}"'],
  [/\["Buyer's fee incl\. VAT \(auction day\)"|\["Buyer's fee \(auction day\)"/g, '["Buyer fee, admin fee and ID check{IV} (auction day)"'],
  ['({"auctionMin":2000})', '({"auctionMin":{TMN}})'],
];

// Fee figures in the texts above are placeholders, so changing AMF changes every page: {T} {C} {TM} {CM} {RP} {RM} {B0} {BR}
// carry " + VAT" (the ...n forms don't), {V} is " + VAT", {S:price} {SE:price} are the seller fee without / with the entry fee + VAT,
// {SI:price} {SEI:price} {CEI:price} {BI:price} the same including VAT (CEI conditional, BI buyer fee + admin + ID check).
function amfKeep() {
  const p = 200000, mo = 600, open = p - amfInc(p * 0.01) - 5 * mo, auc = p - amfInc(amfSeller(p) + AMF.entry) - 2 * mo, r = (n) => amfGbp(Math.round(n / 100) * 100);
  return `On the open market with an estate agent's fee of 1%{V}, completing in five months, you keep about ${r(open)}. At a traditional auction with our £299 entry fee and ${AMF.tPct}% fee{PV}, completing in two months, you keep about ${r(auc)}.` + (auc >= open ? " If the auction price were lower, the open market would be ahead." : " The open market comes out ahead here, but an auction sale is quicker and more certain.");
}
function amfFill(s) {
  if (typeof s !== "string" || !s.includes("{")) return s;
  const v = AMF.vat ? " + VAT" : "", last = AMF.bands[AMF.bands.length - 1][1];
  const V = { V: v, PV: AMF.vat ? ", plus VAT" : "", IV: AMF.vat ? " incl. VAT" : "", IVW: AMF.vat ? ", including VAT" : "", VM: String(1 + AMF.vat),
    PE: AMF.vat ? "+ VAT and a £299 + VAT entry fee" : "+ £299 entry fee", EI: amfGbp(amfInc(AMF.entry)),
    Tn: AMF.tPct + "%", T: AMF.tPct + "%" + v, TP: String(AMF.tPct), TR: String(AMF.tPct / 100), TMN: String(AMF.tMin), TMn: amfGbp(AMF.tMin), TM: amfGbp(AMF.tMin) + v,
    Cn: AMF.cPct + "%", C: AMF.cPct + "%" + v, CMn: amfGbp(AMF.cMin), CM: amfGbp(AMF.cMin) + v, TMAX: amfGbp(Math.round(AMF.tMin / (AMF.tPct / 100) / 1000) * 1000),
    RPn: AMF.rPct + "%", RP: AMF.rPct + "%" + v, RMN: amfGbp(AMF.rMin), RM: amfGbp(AMF.rMin) + v,
    B0n: amfGbp(AMF.bands[0][1]), B0: amfGbp(AMF.bands[0][1]) + v, BR: amfGbp(AMF.bands[0][1]) + " to " + amfGbp(last) + v };
  const N = { SEn: (n) => amfGbp(amfSeller(n) + AMF.entry), S: (n) => amfGbp(amfSeller(n)) + v, SE: (n) => amfGbp(amfSeller(n) + AMF.entry) + v, SI: (n) => amfGbp(amfInc(amfSeller(n))),
    SEI: (n) => amfGbp(amfInc(amfSeller(n) + AMF.entry)), CEI: (n) => amfGbp(amfInc(amfCond(n) + AMF.entry)),
    B: (n) => amfGbp(amfBuyerFee(n)) + v, BI: (n) => amfGbp(amfInc(amfBuyerFee(n) + AMF.admin + AMF.id)) };
  return s.replace(/\{(V|PV|IV|IVW|VM|PE|EI|Tn|T|TP|TR|TMN|TMn|TM|Cn|C|CMn|CM|TMAX|RPn|RP|RMN|RM|B0n|B0|BR|KEEPEX)\}|\{(SEn|S|SE|SI|SEI|CEI|B|BI):(\d+)\}/g,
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
  const res = await inner.fetch(request, env, ctx);
  const type = (res && res.headers.get("content-type")) || "";
  const isMap = path === "/sitemap.xml" && type.includes("xml");
  if (!res || res.status !== 200 || !(type.includes("text/html") || isMap) || res.headers.get("content-encoding")) return res;
  let text = null;
  try {
    text = await res.text();
    let out = null;
    if (isMap) out = text.includes("/auctions/selling-guide<") ? null : (text.includes(AMB_SITEMAP[0]) ? text.split(AMB_SITEMAP[0]).join(AMB_SITEMAP[1]) : null);
    else out = ambHtml(path, text);
    if (!out) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
}
export default Object.assign({}, AMB_INNER, { fetch(request, env, ctx) { return ambFetch(request, env, ctx, AMB_INNER); } });
// ---------- end of Auction methods ----------
