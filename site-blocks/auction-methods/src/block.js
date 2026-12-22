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
    ["of the purchase price, plus VAT.<br>Minimum £2,000 + VAT.</p>", "of the purchase price, plus VAT, on a traditional lot.<br>Minimum £2,000 + VAT. On a conditional lot, a reservation fee shown on the lot page.</p>"],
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
    ["A non-refundable reservation fee, often around 4.2% including VAT with a £6,000 minimum at houses that use it", "A non-refundable reservation fee, paid on top of the price and shown on each lot page"],
    ["We recommend the method lot by lot. Our fee is the same either way:", "We offer both and recommend the method lot by lot. Our seller fee is the same either way:"],
    ["In a traditional auction, you have exchanged contracts the moment the hammer falls.", `In a traditional auction, you have exchanged contracts the moment the hammer falls. In a conditional auction, you pay the reservation fee and have ${AMB_D} days to exchange.`],
    ["If accepted, you usually buy on the same auction terms: immediate exchange, 10% deposit and a fixed completion date.", `If accepted, you usually buy on the same terms as the lot: for a traditional lot, immediate exchange, a 10% deposit and a fixed completion date; for a conditional lot, a reservation fee and ${AMB_D} days to exchange.`],
    ["Block viewings, auction day, exchange on the day and completion around 28 days later.", `Block viewings, auction day, then exchange on the day and completion around 28 days later for a traditional auction, or up to ${AMB_D} days to exchange for a conditional one.`],
    ["On auction day, together with the deposit, which is usually 10% of your winning bid.", "On auction day, together with the deposit, which is usually 10% of your winning bid. On a conditional lot you pay a reservation fee on auction day instead, and the deposit at exchange."],
  ]],
];
const AMB_SITEMAP = ["<url><loc>https://assuredestates.co.uk/auctions/buying-guide</loc><lastmod>2026-12-20</lastmod></url>",
  "<url><loc>https://assuredestates.co.uk/auctions/buying-guide</loc><lastmod>2026-12-22</lastmod></url><url><loc>https://assuredestates.co.uk/auctions/selling-guide</loc><lastmod>2026-12-22</lastmod></url>"];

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
  return out !== html ? out : null;
}
async function ambFetch(request, env, ctx, inner) {
  if (!AMB_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  const path = ambPath(new URL(request.url).pathname);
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
