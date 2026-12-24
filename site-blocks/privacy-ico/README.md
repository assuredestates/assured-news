# Privacy and cookie fixes (main Worker block "privacy-ico", PI_)

Approved by Thanby on 22 Dec 2026 ("Yes, all 8 changes", thread "Check website policies against ICO guidance").
It makes the new privacy notice and cookie notice true on every page the main Worker serves or frames:

- **legal** (`src/legal.js`): new /privacy and /cookies text (generated from the approved wording by
  `harness/legal-gen.mjs`; don't hand-edit the generated part), the "Turn off visit statistics" switch on /cookies
  (localStorage `umami.disabled`), the data-protection line (W16) on /complaints. `PI_UPDATED` = the date shown.
- **forms** (`src/forms.js`): form small print and labels (W1-W8, W20) in the page and in the bundler JSON copy;
  `piFormsAsset` rewrites the /register buyer panel inside the /_po2 account script; W8 tick boxes record wording id
  `news-v3` (`PF_W8_ID_ON`; the reports Worker must know news-v3 first, or those sign-ups are refused).
- **chat** (`src/chat.js`): the ElevenLabs chat loads only when the visitor taps the orb; a random id is stored first,
  so the widget never fingerprints the device.
- **stats** (`src/stats.js`): `data-exclude-search="true"` on the Umami tag (no query strings in statistics).
- **google** (`src/google.js`): fonts served from /fonts/ae/ (site-assets/fonts at `PI_FONT_SHA`, two embedded), no
  Google font links or Link-header preconnects, no static Google map pictures on sold pages, "Loads Google Maps, which
  may set cookies." beside map buttons.

Switches: `PI_ON` (whole block), `PI_PARTS` (each part), `PF_W8_ID_ON`. Each part fails safe: unknown markup is left
alone and counted.

Wording rule (Thanby, 24 Dec 2026): the site never names PropertyData; the notice says "a property data provider".
If `src/legal.js` is ever regenerated, keep that.

## Build and test

    node build.mjs                                   # dist/privacy-ico-block.js (+ length and checksum)
    PI_ONLY=legal node build.mjs                     # one part only, dist/only-legal.js (gitignored)
    node harness/apply.mjs <saved pages dir> <out>   # per-rule counts, idempotency, slowest page
    node test/<name>.mjs                             # unit, crawl, worker and browser tests (see each file's header)

Re-crawl the live site and re-run `harness/apply.mjs` before every deploy: other blocks change the text these rules
match. Expected counts on a 200-page crawl (23 Dec 2026): chat:loader 200, stats:exclude-search 200, forms:W1 ~156+,
legal:privacy 1, legal:cookies 1, legal:complaints 1, google.left 0.

## Wiring into the main Worker

Append `dist/privacy-ico-block.js` at the END of the live script and rename the current last block's line-start
`export default ` to `const PI_INNER = ` (use the last line-start match; the script has other "export default" text
inside strings). The block holds the only line-start `export default`. Deploy order: reports Worker (news-v3) first,
then this block, then the listings, auctions and accounts Workers (they use /fonts/ae/ and the borrowed frame). After
deploy: purge the Cloudflare cache, check /fonts/ae/site.css?v=1, a /_po2 stylesheet with `?pig=1`, and that no page
source contains fonts.googleapis.com, the old chat loader or "never share".
