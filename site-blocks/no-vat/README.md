# No VAT on our fees (22 December 2026)

On 22 December 2026 the owner decided our fees carry no VAT ("dont put VAT on then": the company is not
VAT-registered). The fees stay the same numbers with nothing added: 1% estate agency, 1.5% auction with a £2,000
minimum (until the auction fees thread changes them), 2% commercial with a £5,000 minimum, £300 withdrawal fee,
£50 buyer ID check. Thread "Remove VAT from all prices on the site".

Left alone on purpose: other agents' and auction houses' fees (they do add VAT), solicitors' estimates, VAT on a
commercial property's price, general VAT guidance in the guides, and worked examples about "an estate agent" in
general.

## Where it lives

- Main site Worker (`site-contact-details`): this block, at serve time.
  - `dist/no-vat-block.js` goes just BEFORE `// ---------- Polish v2 (21 December 2026) ----------`. The line
    before it, `const PO2_INNER = ...` (the Agreement block's last line), becomes `const NV_INNER = ...`; the block
    ends with a new `const PO2_INNER = ...`. Polish v2 builds its shared /_po2/ script files (the calculators) from
    pages that have already been through this block, so those files change and get new names.
  - `dist/no-vat-outer.js` goes at the very END: the last line-start `export default ` becomes
    `const NV2_INNER = `, and the outer file holds the only line-start `export default`. It runs the same swap over
    pages built by blocks after Polish v2.
  - Both handle HTML pages (status 200 or 404) and /llms.txt, /llms-full.txt. Running the swap twice changes nothing.
- Report Worker (`assured-reports`): `reports-worker/src/render.js` changed at the source (our fee 1%, report
  savings worked out without VAT on our side; other agents' figures still include VAT).
- News articles: `articles/house-valuation-wolverhampton.json`, `articles/sell-house-fast-stoke-on-trent.json`.
- News Worker: the call-to-action line in `worker/src/index.js`.
- Weekly local guide routine and `GUIDES.md` house rules: no VAT on our fees.
- Chat assistant prompt: `chat-prompt-edits.json` (old and new text, staged and published only after the yes).
- Auction Worker, auction PDFs and the auction fees themselves: the auction fees thread.

## Rules and checks

`src/rules.js`: phrases to keep (masked first), then the rules in order, the /fees "With VAT" table columns, and
`nvText()`.

    node build.mjs                                               # dist/no-vat-block.js, dist/no-vat-outer.js
    node harness/apply.mjs <saved dir> <out dir>                 # rules over saved pages; VAT count before/after
    node harness/changes.mjs <saved dir>                         # every change, grouped by rule
    node harness/run-block.mjs <saved dir> <out dir>             # built block as a Worker; must match apply.mjs

Saved pages: one file per address, `/` turned into `_`, `.html` added.

Last run, 22 December 2026 on 233 main-Worker pages and files saved at 10:36 UTC: 140 changed, "VAT" 1,783 -> 148
(all of the 148 are kept on purpose), running it twice gives the same result, the /fees and /sell page templates
still parse as JSON, the built block gave the same output as apply.mjs on all 233. Time per pass: about 40 ms for
/fees (960 KB), 6 ms for /calculators, under 1 ms for pages without "VAT".

Off switch: `NV_ON = false` in the block. Undo: delete both pieces and put the two renamed lines back.

## Switched off (22 December 2026, 11:31 UTC)

At 11:29 UTC the owner decided the company will be VAT-registered from its first customer and chose "same figures
+ VAT". The block stays in the main Worker with `NV_ON = false` (main Worker 8461d45c), so every page is served with
"+ VAT" again and the "not yet VAT-registered" note is gone. The two news articles, GUIDES.md and the news Worker
call to action were put back the same way; the report pages and the chat prompt went back separately.
