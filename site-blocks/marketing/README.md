# How we market (`/how-we-market`)

One new page, "How we market your home", for the main site Worker (`site-contact-details`).
It is a picture page in the same format as `/commercial`: photo top, three figures, four photo rows
(photography, floor plan, the portals we use, drone footage as an optional extra), "also included" tiles, five steps,
the Friday update, recently sold, the enquiry form, questions and "read next" tiles.

Every statement on the page is one the site already makes (`/our-promise`, `/faq`, `/instruct`, `/auctions`)
or one the owner has confirmed. It names no fee figure, so a fee change does not touch it.

Wording the owner set on 21 December 2026:

- Portals: "We use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket."
  Do not say how many, that every home is on each one, or that they are included in the fee.
- Viewings: we can accompany viewings, or the seller shows buyers round. Not "we accompany every viewing".
- Agreement: 12 weeks with a two-week notice period. The page does not say "no tie-in".

## What the block does

- Answers `GET` and `HEAD` for `/how-we-market`. The page is built by borrowing the `/glossary` frame from the
  Worker underneath (header, footer, styles) and swapping `<main>`, title, description, canonical and data.
- Adds one in-text link to the page on `/instruct`, `/estate-agency`, `/faq` and `/our-promise`. Each link is
  added only when its anchor sentence is found exactly once, so a wording change drops the link and nothing else.
- Adds the address to `/sitemap.xml`.
- Touches no other page. It does not change the header or the footer.

It uses three things from the blocks underneath, and checks each before use:
`PX_STYLE` (picture-page styles; without it the page is not answered), `pxSold` (sold strip; left out if
missing) and `gfBand` (enquiry form; left out if missing).

Off switch: set `MK_ON` to `false` in `src/market.js`. The page is no longer answered and the links and the
sitemap line go.

## Wiring into the Worker

The block wraps the finished Worker, so it goes last, after the Fixes block.

1. Change the last code line of the Fixes block from

   ```js
   export default Object.assign({}, FX_INNER, { fetch(request, env, ctx) { return fxFetch(request, env, ctx, FX_INNER); } });
   ```

   to

   ```js
   const MK_INNER = Object.assign({}, FX_INNER, { fetch(request, env, ctx) { return fxFetch(request, env, ctx, FX_INNER); } });
   ```

2. Append `dist/marketing-block.js` after `// ---------- end of Fixes v1 ----------`. It ends with the one
   `export default` and the marker `// ---------- end of How we market ----------`.

After this the script must hold exactly one `export default`. Whoever swaps the Fixes block later must keep
step 1, or the script will have two.

To remove: delete from the line after the Fixes end marker to the How we market end marker, and turn the
`const MK_INNER =` line back into `export default`.

## Build and test

```sh
node build.mjs                                            # dist/marketing-block.js and dist/test-worker.mjs
NODE_USE_ENV_PROXY=1 node harness/snap.mjs /tmp/mk-snap   # save the live pages the tests need, one a second
MK_SNAP=/tmp/mk-snap NODE_USE_ENV_PROXY=1 node harness/serve.mjs 8799 &
node harness/check.cjs 8799                               # checks at 1440, 390 and 320
node harness/shots.cjs /tmp/mk-shots 8799                 # full-page pictures at the three sizes
```

The tests run against saved copies of live pages, so they stay off the live site. The test Worker stands in
for the blocks underneath (it serves the saved pages as `MK_INNER` and supplies `PX_STYLE`, `pxSold` and the
form block). Start `serve.mjs` with `MK_NOPX=1` to run without the picture-page styles and check the page is then not answered.

## Photos

Hot-linked from Unsplash (free licence, no credits shown), none used elsewhere on the site:
camera on a tripod (top), living room, floor plan drawing, phone and laptop, drone.
