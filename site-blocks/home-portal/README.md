# Home.co.uk portal (main Worker block, 22 December 2026)

The owner asked to "add home as a logo for where we list". This block adds Home.co.uk to the site as served:

- the official Home.co.uk logo in the "We advertise on portals including" band, after OnTheMarket (seven logos;
  on phones the last one spans both columns);
- "Rightmove, Zoopla, PrimeLocation and OnTheMarket" becomes "Rightmove, Zoopla, PrimeLocation, OnTheMarket and
  Home.co.uk" in our own wording (HTML pages and /llms.txt, /llms-full.txt);
- the portal list on /how-we-market gains a Home.co.uk item.

General guide lines ("Rightmove, Zoopla, OnTheMarket and PrimeLocation take listings from estate agents") are left.

## Wiring

`node build.mjs` writes `dist/home-portal-block.js`. In the live script, rename the last block's line-start
`export default ` to `const HC_INNER = ` and add the built file at the very end. The block then holds the only
line-start `export default`.

## Checks

`node harness/run.mjs <saved pages dir> <out dir>` runs the block over saved live pages: logo once per band, CSS once,
no old wording left, and a second run changes nothing.

## Off switch

Set `HC_ON` to `false`.

## Homepage auction button (22 December 2026)

At 13:07 UTC the owner asked "on the homepage button put propeorty and land auctions". `hcDoor()` changes the
auction button in the homepage hero (`a.hx-door-auc`) from "Property auctions" to "Property and land auctions".
Nothing else that says "Property auctions" (menus, footer, the "What we do" tile) is changed.
