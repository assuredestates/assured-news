# One tidy footer (main site Worker block)

Block for the main site Worker (`site-contact-details`), December 2026.

- `footer-block.js`: goes just before `export default`; needs `TPL_CLOSE` and `SKY_SVG`, which the main Worker already defines.
- `drop-leftovers-block.js`: removes the leftover second footer on /sell and /fees (written in the bug-check work, 7 Dec 2026).
- In `fetch()`, right after `html = waGreen(html);`: `html = dropLeftovers(html); html = aefSwap(html);`
- `test-payload.js` = both blocks together, used to test on the live pages before deploying.
- `footer-parts.js` is the readable source the block is built from.
