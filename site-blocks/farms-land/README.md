# Farms, land and smallholdings

`/farms-and-land`: what we sell, how it works, why auction, what we ask, land valuation form, questions.

`node build.mjs` writes `dist/farms-land-block.js`. It goes at the very end of the main Worker script, after the last
line-start `export default ` there has been changed to `const FL_INNER = `. Off switch: `FL_ON` in `src/block.js`.

- Frame: the older contact-page layout, taken from `/off-plan-register` (then `/contact`), because `/contact` was rebuilt.
  If that page changes layout, the page falls back to a 404: point `FL_FRAMES` at another page in that layout.
- Menu: "Farms, land and smallholdings" under Commercial > Land and new homes (computer and phone), after the Developers
  link. Marks in `FL_MENU_AFTER` / `FL_PHONE_AFTER`; update them if the header changes.
- Lines on `/commercial` (after "Building new homes?") and `/developers-and-land` (under "What we sell"). Sitemap entry.
- Form posts to `/register/submit` as a seller row, address starting "LAND:", type "Farm, land or smallholding".

Wording rules: no "rural specialists", no track record we don't have, no planning-potential claims, no rivals named.
A qualified rural valuer values every farm and land lot; name their qualifications only once a partner has agreed in writing.
