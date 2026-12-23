// ---- Growth v1 (5): the wording people actually type into Google (Search Console, 5 to 18 December 2026), worked
// into the twelve pages Google already shows for those searches, as short questions and answers. ----
const GQ_CSS = `<style id="gq-css">
.gq{margin:36px 0 0;max-width:720px}
.gq>h2{font-size:26px;line-height:1.2;margin:0 0 6px;color:#12213F}
.gq h3{font-size:18.5px;line-height:1.3;margin:20px 0 6px;color:#181A1F}
.gq p{font-size:16.5px;line-height:1.6;margin:0 0 8px;color:#3A3D45}
.gq p a{text-decoration:underline;text-underline-offset:2px}
.gq-band{background:#fff;border-top:1px solid #E4DED1;padding:48px 0;margin:0;max-width:none}
.gq-band .gq-in{max-width:860px;margin:0 auto;padding:0 24px;box-sizing:border-box}
</style>`;
const GQ_AUCTION = "Contracts are exchanged when the hammer falls and completion is normally 28 days later. Our first auction is planned for around mid 2027.";
const GQ = {
  "/estate-agents-stoke-on-trent": [
    ["How do I sell my house in Stoke-on-Trent?", 'Start with a free valuation. We visit, compare your home with recent sales nearby and send you a written figure within 72 hours. If you go ahead, we take the photographs, write the listing, advertise your home and handle viewings, offers and the sale through to completion.'],
    ["Are you an independent estate agent in Stoke-on-Trent?", "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise, and we cover all six towns of Stoke-on-Trent and the rest of Staffordshire."],
    ["Should I sell to a cash house buyer in Stoke-on-Trent?", 'Companies that advertise as cash house buyers usually pay well below market value in return for speed. If you need a quick and certain sale, auction can give you a fixed date with buyers competing on price. Our guide to <a href="/guides/beware-of-quick-sale-companies">quick sale companies</a> explains what to check first.'],
    ["How do I list my house for sale with you?", "Ask for a free valuation with the form on this page, or call 0121 815 0208. Once you are happy with the price and our terms, we prepare the photographs and the description and list your house when you have approved them."]],
  "/property-auction-stoke-on-trent": [
    ["How do I auction my house in Stoke-on-Trent?", "Ask for a free auction appraisal. We agree a guide price and a reserve with you, your solicitor prepares the legal pack, and the property is marketed before the auction. " + GQ_AUCTION],
    ["Can I auction my flat?", "Yes. Flats sell at auction, and it often suits flats that are hard to mortgage, such as those with a short lease. The legal pack needs the lease and the management information, so tell your solicitor early."],
    ["Can I sell my home at auction if I still live in it?", "Yes. You can sell your own home at auction as long as you can move out by completion, which is normally 28 days after the auction."],
    ["What happens to an unsold auction property in Stoke-on-Trent?", 'If the bidding does not reach the reserve, the property is unsold. Buyers often make offers straight afterwards, and it can go into a later auction. See our guide to <a href="/guides/pre-auction-offers-and-unsold-lots">pre-auction offers and unsold lots</a>.']],
  "/guides/auction-seller-fees-compared": [
    ["What percentage do auction houses take?", "Typical auctioneer fees for sellers are a commission, charged as a percentage of the sale price plus VAT and often with a minimum. Many auction houses add an entry or marketing fee on top. The table above sets the usual charges side by side."],
    ["Who pays auction fees, the buyer or the seller?", "Both can. The seller normally pays a commission. Many auction houses also charge the buyer a fee on top of the winning bid, and with the modern method of auction the buyer's reservation fee often takes the place of the seller's commission. Check the auction's terms before you sell or bid."],
    ["Are auction commission rates in the UK negotiable?", "Often, particularly for several lots or a higher-value property. Ask for every fee in writing before you sign, including any entry fee, the minimum commission and what you pay if the lot does not sell."]],
  "/property-auction-staffordshire": [
    ["How do I sell my property at auction in Staffordshire?", "Ask for a free auction appraisal. We agree a guide price and a reserve with you, your solicitor prepares the legal pack, and the property is marketed before the auction. " + GQ_AUCTION],
    ["Can I auction my flat in Staffordshire?", "Yes. Flats sell at auction, and it often suits flats that are hard to mortgage, such as those with a short lease. The legal pack needs the lease and the management information, so tell your solicitor early."]],
  "/probate-property-auction": [
    ["What is a probate sale?", "A probate sale is the sale of a property that belonged to someone who has died, carried out by the executors or administrators of their estate."],
    ["Can you sell a house before probate is granted?", 'You can put it on the market and accept an offer, but you normally cannot complete the sale until the grant of probate has been issued, because the buyer\'s solicitor will ask to see it. Our guide to <a href="/guides/selling-before-probate-is-granted">selling before probate is granted</a> explains the steps.'],
    ["Is auction a good way to handle a probate property sale?", "It often is. The property is sold as it stands, the date is fixed and every executor can see that the price was set by open bidding. " + GQ_AUCTION]],
  "/estate-agents-staffordshire": [
    ["Are you an independent estate agent in Staffordshire?", "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise."],
    ["Do you cover North Staffordshire?", 'Yes. We cover Stoke-on-Trent, Newcastle-under-Lyme, Kidsgrove, Leek and Cheadle, as well as Stafford, Stone, Lichfield, Cannock, Tamworth and Burton upon Trent. See the <a href="/areas">areas we cover</a>.'],
    ["How do I sell my property in Staffordshire?", "Start with a free valuation. We visit, compare your property with recent sales nearby and send you a written figure within 72 hours, for the open market and for auction, with our view on which suits it."]],
  "/estate-agents-wolverhampton": [
    ["Are you an independent estate agent in Wolverhampton?", "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise."],
    ["Do you cover Wednesfield?", "Yes. We sell homes across Wolverhampton and the areas around it, including Wednesfield, Tettenhall, Penn, Bushbury and Bilston."],
    ["How do I choose an estate agent in Wolverhampton?", 'Ask each agent for the sold prices behind their valuation, every fee in writing, how long you are tied in and who you will deal with. Our guide to <a href="/guides/choosing-an-estate-agent">choosing an estate agent</a> has the full list of questions.']],
  "/estate-agents-warwickshire": [
    ["Do you cover Warwick?", "Yes. We sell homes in Warwick and across Warwickshire, including Leamington Spa, Kenilworth, Stratford-upon-Avon, Rugby and Nuneaton."],
    ["How do I choose between Warwickshire estate agents?", 'Ask each agent for the sold prices behind their valuation, every fee in writing, how long you are tied in and who you will deal with. Our guide to <a href="/guides/choosing-an-estate-agent">choosing an estate agent</a> has the full list of questions.']],
  "/guides/first-time-buyer-guide": [
    ["What is a first-time buyer?", "For stamp duty, a first-time buyer is someone who has never owned a home, or a share in one, anywhere in the world, and who is buying a home to live in."],
    ["Who counts as a first-time buyer if two people buy together?", "Everyone buying must be a first-time buyer. If one of you has owned a home before, including one you inherited, you do not get first-time buyer relief on that purchase."]],
  "/guides/auction-buyer-fees-compared": [
    ["Do you pay stamp duty on auction property?", 'Yes. Stamp duty is charged at the same rates however you buy, worked out on the winning bid and due within 14 days of completion. Our <a href="/calculators/auction-buying-costs">auction buying costs calculator</a> adds it up for you.'],
    ["What fees do you pay when buying at auction?", "A buyer's fee to the auction house on top of your winning bid, which some call a buyer's premium or an administration fee, then your solicitor, stamp duty and anything the seller has added in the special conditions. Read the legal pack before you bid."],
    ["When do I pay the auction buyer fee?", "On auction day, together with the deposit, which is usually 10% of your winning bid."]],
  "/price-guide": [
    ["How do I find out what a house sold for?", "Type its postcode into the box above. The price guide lists the sales HM Land Registry has recorded at that postcode over the last two to three years, with the address, the date and the price paid."],
    ["How can I find out when a house was last sold?", "Type the postcode into the box above. The price guide shows every sale HM Land Registry has recorded at that postcode over the last two to three years, with the date it sold and the price paid. For older sales, HM Land Registry's own price paid search goes back to 1995."],
    ["Is this house price checker free?", "Yes. You can check house prices as often as you like without signing up or giving us your details."],
    ["Can I see a house's sale history by address?", "Enter the postcode and look for the address in the list. Each sale from the last two to three years is shown on its own line, so a home that has sold more than once in that time appears more than once."]],
  "/sell": [
    ["How do I sell my house with Assured Estates?", "Fill in the form on this page. We visit, compare your home with recent sales nearby and send you a written valuation within 72 hours, for the open market and for auction. If you go ahead, we handle the photographs, the listing, viewings, offers and the sale through to completion."],
    ["How can I sell my house fast in Birmingham or Solihull?", 'A realistic price from the first day and having your paperwork ready do the most to speed up a sale. If speed matters more than the last pound, auction gives you a fixed date. Our guide on <a href="/guides/how-to-sell-a-property-fast">how to sell a property fast</a> goes through the options.'],
    ["What should I know about selling a house in Staffordshire in 2026?", 'Prices and demand vary a lot from town to town and even street to street, so look at recent sold prices for your own postcode before you settle on a price. Our <a href="/price-guide">price guide</a> shows them for free.']],
};
function gqHtml(path, band) {
  const list = GQ[path];
  const strip = (s) => s.replace(/<[^>]+>/g, "");
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: strip(q[1]) } })) };
  const qa = list.map((q) => "<h3>" + q[0] + "</h3><p>" + q[1] + "</p>").join("");
  return { open: '<section class="gq' + (band ? " gq-band" : "") + '" id="gr-qa" aria-labelledby="gr-qa-h">' + (band ? '<div class="gq-in">' : "") + '<h2 id="gr-qa-h">Questions people ask</h2>' + qa,
    ld: '<script type="application/ld+json">' + JSON.stringify(ld).split("</").join("<\\/") + "</script>", close: (band ? "</div>" : "") + "</section>" };
}
function gqAfter(h, path) {
  if (!GQ[path] || h.includes('id="gr-qa"') || h.includes('id=\\"gr-qa\\"')) return h;
  const REL = '<section class="related">', ART = "</article>", FOOT = '<footer id="ae-foot"', TFOOT = '<footer id=\\"ae-foot\\"';
  // Only one FAQ list per page may be marked up for search engines.
  const hasFaq = /"@type":\s*"FAQPage"/.test(h) || /\\"@type\\":\s*\\"FAQPage\\"/.test(h);
  if (grCount(h, TFOOT) === 1 && grCount(h, FOOT) === 1) {
    // Bundler page: a band above the footer, in the page and in its template.
    const q = gqHtml(path, true), sec = q.open + q.close;
    const t = h.indexOf(TFOOT); h = h.slice(0, t) + grTpl(sec) + h.slice(t);
    const TH = "<\\u002Fhead>"; if (grCount(h, TH) === 1) { const th = h.indexOf(TH); h = h.slice(0, th) + grTpl(GQ_CSS) + h.slice(th); }
    const f = h.lastIndexOf(FOOT); h = h.slice(0, f) + sec + h.slice(f);
    if (!hasFaq) h = grHead(h, q.ld.replace("<script ", '<script id="gr-qa-ld" '), "gr-qa-ld");
    return grHead(h, GQ_CSS, "gq-css");
  }
  const at = grCount(h, REL) === 1 ? h.indexOf(REL) : grCount(h, ART) === 1 ? h.indexOf(ART) : -1;
  if (at < 0) return h;
  const q = gqHtml(path, false);
  h = h.slice(0, at) + "<!--gr-->" + q.open + (hasFaq ? "" : q.ld) + q.close + "<!--/gr-->" + h.slice(at);
  return grHead(h, GQ_CSS, "gq-css");
}
