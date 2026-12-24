# Causes we support (main Worker block)

"Proudly supporting" band at the bottom of every page, just above the footer: St Basils
(Birmingham) and Brighter Futures (Stoke-on-Trent), with their logos and the line that we
donate to them regularly. Asked for by Thanby on 22 Dec 2026 (thread "Add charities we
support to website"). Also holds the footer line for The Property Ombudsman, switched OFF
until `CG_TPO_NUMBER` is set (never show TPO membership before we are members).

- `src/block.js`: the block (logos as placeholders). `node build.mjs` writes
  `dist/causes-block.js` with `logos/*.png` put in as base64.
- `logos/`: white logos copied from each organisation's own website header (St Basils
  logohd.png, Brighter Futures brighter-futures-logo.svg), captured on black, alpha from
  brightness. Shown on a tile in each organisation's colour (#E9333E, #272F69), as they
  show them. Served from `/ae-causes/<name>.png`.
- Bundler pages (/sell, /fees, /property-auction-solihull, /probate-property-auction)
  get the band in their JSON copy too.

## Wiring

The script's last block holds the only line-start `export default `. Rename that one
line's `export default ` to `const CG_INNER = ` (lastIndexOf "\nexport default "), then
append `dist/causes-block.js`. Parse check as in website-worker-deploy.md.

## Switching on The Property Ombudsman line

Set `CG_TPO_NUMBER` to the membership number and `CG_TPO_LOGO` to the base64 of the PNG
logo TPO sends members. The footer then shows the logo (linked to tpos.co.uk) and
"Assured Estates is a member of The Property Ombudsman (membership number ...)" above the
company line, and `/ae-causes/tpo.png` serves the logo.

## Off switch

`const CG_ON = false;` and redeploy.

## Test

    node harness/run-block.mjs /tmp/live            # saved live pages, fake inner Worker
    CG_TPO_TEST=1 node harness/run-block.mjs /tmp/live
