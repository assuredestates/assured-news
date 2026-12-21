# Valuation in 72 hours (21 December 2026)

On 21 December 2026 the owner changed the written valuation promise from "within one working day" to
"within 72 hours" (thread "Change valuation promise to 72 hours"). Reply and call-back times, viewing feedback
and complaint times stay at one working day.

The before and after list the owner was shown: https://claude.ai/artifact/J99Ez61Smae6b2pPsCbkLo

## Where the wording lives

- Main site Worker (`site-contact-details`): this block. It wraps the finished Worker (whatever block is last) and
  swaps the old wording in every HTML page it serves (status 200 or 404), as bytes. It reaches pages built by any
  block and pages that come from Cloudflare Pages, and the header and footer the other Workers borrow over the
  SITE binding. Plus three direct string edits in the live script that a page wrapper cannot reach: the
  engagement strip's `<span>Free written valuation within one working day</span>` (Polish v2 serves that script
  as a separate file) and two sentences in the instant valuation emails (Growth block 08-email.js).
- Report Worker (`assured-reports`): `reports-worker/src/render.js`, same rules applied to the source.
- News: the two articles in `articles/` (their `updated` in index.json is bumped so the news site re-reads them)
  and the call-to-action box in the news Worker (`worker/src/index.js`, published from the Mac).
- Auction Worker: one line in `src/pages.js` ("A free appraisal within one working day."), published from the Mac.
- Data Worker (`/ae-data/site.js`, book a valuation box): owned by the "Add more APIs" thread.

## Rules

`src/rules.json`: 31 exact before and after pairs, not tied to pages. Every rule contains "orking day", which the
block uses as an anchor, so a page with no such words costs one scan.

    node build.mjs                                            # dist/valuation72-block.js
    python3 -I harness/check.py src/rules.json <raw dir> <out dir>  # swaps per rule, and every "working day" left
    node harness/run-block.mjs <raw dir> <out dir>            # the built block on the same pages, must match

Saved pages: one file per address, `/` turned into `__`, homepage as `index.html`.

Last run, 21 December 2026 on 293 live pages saved at 14:35 UTC: 291 pages changed, 0 overlapping matches,
everything left is a reply time, a call-back time, viewing feedback or a complaint time; the built block gave the
same bytes as check.py on all 293 pages (430 ms in total).

## Wiring

The live script's only line-start `export default ` (count `^export default ` per line, must be 1; another
"export default" sits mid-line in a later block) becomes `const VP_INNER = `, then `dist/valuation72-block.js`
is appended. The block ends with the only `export default` and `// ---------- end of Valuation in 72 hours ----------`.

Off switch: `VP_ON = false`. Undo: delete the block and put `export default ` back in place of `const VP_INNER = `.
