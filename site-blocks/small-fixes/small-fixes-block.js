// ---------- Small fixes (thread "Find small website improvements", 15 Dec 2026) ----------
// Runs LAST in fetch(), on the finished HTML of a few pages. Each fix is a plain text swap for one page.
// A fix is skipped (page left as it was) unless its text is found exactly the expected number of times,
// so a later wording change elsewhere can never be doubled up. On the bundler pages (/fees,
// /probate-property-auction, /lot-14-...) the text appears twice: once in the page and once in its template copy.
// UNDO: remove the call line `html = smallFixes(html, new URL(request.url).pathname);`.
const SF_ID = "£50 + VAT (£60) per purchase";
const SF_FIXES = {
  "/": [
    ["No fees for buyers", "No buyer fee, just ID checks", 1],
    ["No sale, no fee. No tie-in. Free valuation within a day.", "No sale, no fee. No tie-in. Free valuation in one working day.", 1],
    ["Free valuation in a day<", "Free valuation in one working day<", 1],
  ],
  "/estate-agency": [
    ["<b>Buyers pay:</b> nothing", "<b>Buyers pay:</b> no fee, only ID checks", 1],
    ["<li><b>No fee for your buyer, only " + SF_ID + " for ID checks.</b> We don't charge buyers a fee on the open market, only " + SF_ID + " for ID checks.</li>",
     "<li><b>No fee for your buyer.</b> We don't charge buyers a fee on the open market. The only charge to a buyer is " + SF_ID + " for the ID checks the law requires.</li>", 1],
    ["<td>No fee for your buyer</td>", "<td>No buyer fee (ID checks £50 + VAT)</td>", 1],
  ],
  "/buy": [
    ["Nothing. We don't charge buyers.", "No fee. The only charge is " + SF_ID + " for the ID checks the law requires.", 1],
    ["Your only other costs are your own solicitor, any survey and stamp duty.", "Apart from the ID checks on an open-market purchase, your only other costs are your own solicitor, any survey and stamp duty.", 1],
  ],
  "/register": [
    ["No fee on the open market.", "No fee on the open market, only £50 + VAT per purchase for ID checks.", 1],
  ],
  "/fees": [
    ["The only other costs are your own solicitor and, for buyers, stamp duty.", "The only other costs are your own solicitor and, for buyers, stamp duty and, on the open market, " + SF_ID + " for ID checks.", 2],
    [", before stamp duty and your own legal costs.", ", before stamp duty, ID checks and your own legal costs.", 2],
    [/(>Buyer fee<(?:\\u002F|\/)sc-raw-td>[^\n]*?#E7EBF2;font-weight:700\\?">)None</g, "$1None (ID checks £50 + VAT)<", 2],
  ],
  "/guides/stamp-duty-in-england": [
    ["First-time buyers pay no fee, only " + SF_ID + " for ID checks on the first £300,000 of a home costing up to £500,000.",
     "First-time buyers pay no stamp duty on the first £300,000 of a home costing up to £500,000, and 5% on the part from £300,001 to £500,000.", 1],
  ],
  "/probate-property-auction": [["Three to four weeks of marketing", "Four to six weeks of marketing", 2]],
  "/guides/selling-at-auction-solihull": [["Three to four weeks of marketing", "Four to six weeks of marketing", 1]],
  "/lot-14-32-lode-lane-solihull": [
    [/>Saturday</g, (n) => n % 2 ? ">Second Saturday<" : ">First Saturday<", 4],
    ["The reserve is confidential and within 10% of the guide.", "The reserve is confidential and will be no more than 10% above the guide price.", 2],
  ],
  "/auctions": [
    ['<h2>Thinking of selling at auction?</h2><p>Start with a free appraisal and an honest recommendation.</p></div><a class="btn" href="/sell">Book a free valuation</a>',
     '<h2>Thinking of selling at auction?</h2><p>Start with a free appraisal and an honest recommendation.</p></div><a class="btn" href="/auctions/appraisal">Book a free appraisal</a>', 1],
  ],
  "/faq": [
    ['"name":"Does the website track me?","acceptedAnswer":{"@type":"Answer","text":"No. We use only the cookies the site needs to work, such as keeping you logged in. There are no advertising cookies. See our cookie notice."}',
     '"name":"Does the website track me?","acceptedAnswer":{"@type":"Answer","text":"We do not use advertising or tracking cookies. We count page visits with Umami, which sets no cookies and does not identify you. The only cookies are the ones the site needs to work, such as keeping you logged in. See our cookie notice."}', 1],
    ["<h3>Does the website track me?</h3><p>No. We use only the cookies the site needs to work, such as keeping you logged in. There are no advertising cookies. See our",
     "<h3>Does the website track me?</h3><p>We do not use advertising or tracking cookies. We count page visits with Umami, which sets no cookies and does not identify you. The only cookies are the ones the site needs to work, such as keeping you logged in. See our", 1],
    "sfFaqMove",
  ],
  "/price-guide": [
    ["'We could not reach the sold price records just now. Please try again in a minute.'", "'The Land Registry\\u2019s sold price records are not answering just now. You can search the same records on GOV.UK, or ask us for a free valuation.'", 2],
    ["say=function(t,bad){m.textContent=t;m.className='msg'+(bad?' bad':'')};",
     "say=function(t,bad){m.textContent=t;m.className='msg'+(bad?' bad':'');if(t.indexOf('GOV.UK')>0){var a=document.createElement('a');a.href='https://www.gov.uk/search-house-prices';a.target='_blank';a.rel='noopener';a.textContent='Search sold prices on GOV.UK';m.appendChild(document.createTextNode(' '));m.appendChild(a)}};", 1],
  ],
};
// FAQ: "Where will my home be advertised?" is a seller's question, so it moves from "Buying through us" to "Selling with us".
function sfFaqMove(html) {
  const q = /<div class="bj-q"><h3>Where will my home be advertised\?<\/h3>[\s\S]*?<\/div>\n/;
  const at = '<div class="bj-q"><h3>What paperwork do I need to sell?</h3>';
  const m = html.match(q);
  if (!m || html.split(at).length !== 2 || html.split('<h3>Where will my home be advertised?</h3>').length !== 2) return html;
  return html.replace(q, "").replace(at, () => m[0] + at);
}
function sfCount(html, a) {
  if (typeof a === "string") return html.split(a).length - 1;
  return (html.match(a) || []).length;
}
function smallFixes(html, path) {
  const list = SF_FIXES[path];
  if (!list || typeof html !== "string") return html;
  for (const f of list) {
    if (f === "sfFaqMove") { html = sfFaqMove(html); continue; }
    const [a, b, n] = f;
    if (sfCount(html, a) !== n) continue;
    if (typeof a === "string") html = html.split(a).join(b);
    else if (typeof b === "function") { let i = 0; html = html.replace(a, () => b(i++)); }
    else html = html.replace(a, b);
  }
  return html;
}
// ---------- end of small fixes ----------
