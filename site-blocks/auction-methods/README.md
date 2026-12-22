# Auction methods: traditional and conditional (main Worker block)

Prepared 22 Dec 2026 (thread "Choose between Bamboo and Rocket auctions"), NOT live yet: waiting for Thanby's yes.
Says across the site that each lot is sold by traditional auction (exchange the moment it sells) or conditional
auction (reservation fee, 28 days to exchange), with new questions and answers, and adds the new auction selling
guide (/auctions/selling-guide, auction Worker) to the header menus and the sitemap. No reservation fee amount is
stated: each lot page shows it.

- `src/block.js`: the block. Exact text swaps per address, also made in bundler pages' JSON copy.
- `harness/run-block.mjs`: runs it on saved live pages and fails if any swap finds nothing to change.

## Wiring
Rename the script's last line-start `export default ` to `const AMB_INNER = ` (lastIndexOf "\nexport default "),
then append `src/block.js`. Parse check as in website-worker-deploy.md.

## Off switch
`const AMB_ON = false;` and redeploy.

## Test
    node harness/run-block.mjs <dir of saved pages, named <path with "/" as "__">.html> [outDir]
