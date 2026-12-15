# Small fixes block (main Worker "site-contact-details")

Thread "Find small website improvements", 15 Dec 2026. Found by loading all 124 live pages at iPhone and computer sizes.

- `small-fixes-block.js` goes straight before `export default` in the live main Worker script.
- Call it LAST in `fetch()`, after `html = bjSlots(html);`:
  `html = smallFixes(html, new URL(request.url).pathname);`
- Each fix is a text swap on one page and only runs when its text is found the expected number of times
  (twice on the bundler pages: page copy and template copy). Undo: remove the call line.
- `test-against-saved-pages.js` runs the block over HTML saved from the live site and checks every fix applied,
  bundler templates still parse as JSON, other pages are untouched and a second run changes nothing.

Fixes: buyer ID-check wording on /, /estate-agency, /buy, /register, /fees; garbled first-time buyer line in
/guides/stamp-duty-in-england; repeated sentence on /estate-agency; auction marketing "four to six weeks" on
/probate-property-auction and /guides/selling-at-auction-solihull; example lot viewing days and reserve wording;
/auctions bottom button to the auction appraisal; /faq question moved to "Selling with us" and honest Umami answer;
/price-guide error message with a GOV.UK link (the Land Registry data service answers 403 to our requests).
