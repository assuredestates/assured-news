# Our fees shown including VAT (22 December 2026)

Thanby chose "Prices including VAT" at 13:47 UTC on 22 December 2026, after we found that the advertising rules
(CAP Code rule 3.18; ASA advice "Property fees and VAT") say fees quoted to home sellers and buyers must include VAT.
Every estate agency fee of ours is shown with VAT already in and no "+ VAT" after it:

- homes 1.2% of the sale price (was "1% + VAT"), no sale no fee
- commercial 2.4%, minimum £6,000 (was "2% + VAT, minimum £5,000 + VAT")
- withdrawal fee £360 (was "£300 + VAT"), buyer ID check £60 per purchase (was "£50 + VAT")
- worked examples show the total (e.g. "our fee is £2,592" on £216,000)
- other estate agents' fee ranges in our comparison tables include VAT too (1.2% to 1.8%), so both sides compare alike

Auction fees, calculator maths and the /_po2 calculator scripts are the auction fees thread's (its Auction methods
block runs before this one). Thread "Remove VAT from all prices on the site".

## Where it lives

- Main site Worker (`site-contact-details`): `dist/vat-included-block.js` goes at the very END of the script. The
  last line-start `export default ` before it becomes `const VI_INNER = `; this block holds the only line-start
  `export default`. It changes HTML pages (status 200 or 404) and /llms.txt, /llms-full.txt as text, after every other
  block. The older "No VAT" block (site-blocks/no-vat) stays in the script switched off.
- Report Worker (`assured-reports`): `reports-worker/src/render.js` at the source.
- News articles and `GUIDES.md`: at the source.
- Chat assistant prompt: agency lines in the ElevenLabs agent.

## Checks

    node build.mjs                                         # dist/vat-included-block.js
    node harness/apply.mjs <saved dir> <out dir> [list]    # rules over saved pages; counts per rule; idempotent check
    node harness/changes.mjs <saved dir> [list|-] [rule]   # every change, grouped by rule

Saved pages: one file per address, `/` turned into `_`, `.html` added.

Off switch: `VI_ON = false`. Undo: delete the block and put `export default ` back on the line it renamed.
