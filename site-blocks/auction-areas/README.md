# Auction area pages (17 Dec 2026)

19 local auction landing pages at `/property-auction-<place>` for the main Worker `site-contact-details`.

- `auction-areas-block.js` is pasted into the live script just before the "Next improvements" block. It pushes 19 page
  objects onto `BJ_PAGES`, so the batch-one builder (`bjFor` / `bjBuild` on the guide template) serves them.
- Two call lines go into the Next improvements block: `h = aapLinks(h, path);` at the end of `nxHtml()` (links from
  /auctions, /areas, the area pages, /probate-property-auction, /property-auction-solihull and the Stoke auction guide)
  and `xml = aapSitemap(xml);` at the start of `nxSitemap()` (19 sitemap entries).
- Prices: UK House Price Index, October 2026 (fetched 17 Dec 2026). Auctions are "launching soon"; no lots, dates or
  results are claimed.
- `test-build.mjs` builds every page from saved live HTML and checks links, idempotency and the sitemap.
- UNDO: delete the block and the two call lines.
