# Next improvements block (main Worker "site-contact-details")

Thread "Find next website improvements", 17 Dec 2026. Fixes 1 to 5 chosen by the owner:

1. /probate-property-auction: logo mark in the empty byline circle, "Updated" date, Staffordshire button link, "launching soon" line.
2. New navy and gold link preview picture at /og-share.jpg (source: site-assets/og-share.jpg in this repo, served by the Worker);
   og:image / twitter:image switched from /og-image.png on every page; site.webmanifest theme colour navy.
3. Sitemap dates (every entry gets lastmod 2026-12-17), /index.htm 301 to /.
4. Homepage photos get srcset (phone-sized Unsplash copies); chat script loads on first touch/scroll/key or after 6 s.
5. Umami events: Phone tap, WhatsApp tap, Email tap, Valuation started, Valuation request, Instruct form,
   Buyer registration, Auction interest, Form sent (each with the page path).

Wiring: the live script's default-export line `export default {` is renamed `const AE_MAIN = {` and the block is
appended at the very end (it carries the only default export, which wraps AE_MAIN.fetch and keeps its other handlers).
Undo: remove the block and rename AE_MAIN back.

`test-against-saved-pages.mjs` runs the wrapped Worker over HTML saved from the live site (all 119 sitemap pages).
