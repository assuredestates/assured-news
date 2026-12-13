# One tidy footer (main site Worker block)

Block for the main site Worker (`site-contact-details`), December 2026.

- `footer-block.js`: goes just before `export default`; needs `TPL_CLOSE` and `SKY_SVG`, which the main Worker already defines.
- `drop-leftovers-block.js`: removes the leftover second footer on /sell and /fees (written in the bug-check work, 7 Dec 2026).
- In `fetch()`, right after `html = waGreen(html);`: `html = dropLeftovers(html); html = aefSwap(html);`
- `test-payload.js` = both blocks together, used to test on the live pages before deploying.
- `footer-parts.js` is the readable source the block is built from.

## 13 Dec 2026: live, then one fix

- Live in main Worker 09676d90 (11:35 UTC). All 109 addresses show exactly one new footer.
- Fix (same day): on /sell, /fees and the two older auction pages the footer stayed inside the 1280px page box on computers,
  because in the template copy the line break before the box's closing tag is written as backslash + n. `aefSwap` now
  ignores those when it looks for the end of the box. To apply: swap the old `footer-block.js` text (commit 51276da) in the
  live script for the new one; nothing else changes.
- The fix went live as main Worker c842f08c (11:45 UTC, 2,787,939 characters). Checked: footer is the full 1440 wide on all four
  pages, 390 wide on phones, and all 109 addresses still show exactly one new footer.
