# Small fixes block (main Worker "site-contact-details")

Thread "Find small website improvements", 15 Dec 2026. Found by loading all 124 live pages at iPhone and computer sizes.

- `small-fixes-block.js` goes straight before `export default` in the live main Worker script.
- Call it LAST in `fetch()`, on its own line just before the final `return new Response(html, ...)`
  (after `html = seo2(...)`/`seo3(...)` and the header deletes):
  `    html = smallFixes(html, new URL(request.url).pathname);`
- Each fix is a text swap on one page and only runs when its text is found the expected number of times
  (twice on the bundler pages: page copy and template copy). Undo: remove the call line.
- `test-against-saved-pages.js` runs the block over HTML saved from the live site and checks every fix applied,
  bundler templates still parse as JSON, other pages are untouched and a second run changes nothing.

Fixes: buyer ID-check wording on /, /estate-agency, /buy, /register, /fees; garbled first-time buyer line in
/guides/stamp-duty-in-england; repeated sentence on /estate-agency; auction marketing "four to six weeks" on
/probate-property-auction and /guides/selling-at-auction-solihull; example lot viewing days and reserve wording;
/auctions bottom button to the auction appraisal; /faq question moved to "Selling with us" and honest Umami answer;
/price-guide error message with a GOV.UK link (the Land Registry data service answers 403 to our requests).

LIVE 16 Dec 2026 11:12 UTC in main Worker 98e9a7b0 (built on cf756e08). The same deploy removed
"Property auction Solihull" from the footer's Auctions column (one entry taken out of AEF_GROUPS in the live
script; the /property-auction-solihull page itself stays). Checked after: all 12 pages show their fix at 390,
1440 and 320 wide with no sideways scroll or page errors; 123 addresses have one footer without that link;
bundler templates and the FAQ JSON-LD still parse.
