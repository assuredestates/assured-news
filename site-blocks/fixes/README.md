# Fixes v1 (20 December 2026)

One block for the main site Worker (`site-contact-details`). It holds the repairs approved after the whole-site bug
check of 20 December 2026. NOT live until deployed by hand.

It wraps the finished Worker, the same way the Restyle block does, so every page passes through it last. Nothing
inside the older blocks is edited.

Each page gets one style block in the head and one script at the end of the body. The page is edited as bytes at
fixed points and is never decoded to text, so the extra work per page is about a tenth of a millisecond. On the five
pages that rebuild themselves in the browser the script puts the styles back after the rebuild.

## What it does

| # | Fault found | Repair | Where |
|---|---|---|---|
| 1 | Phone menu on `/sell`, `/fees` and three auction pages was wider than the screen, with no close cross and no scroll lock. Those five pages rebuild themselves in the browser, have no page-wide `box-sizing` rule, and the site script kept the "menu open" mark on a root element that no longer exists. | `box-sizing` for the header and menu panel; the mark is repeated on the current root element. | `fixes.css`, `client.js` |
| 2 | Homepage postcode box opened `/price-guide?pc=...`, which the price guide ignored. | The box hands the postcode over the way the price guide expects (session storage). The price guide also reads `?pc=` now and then tidies its address. | `client.js` |
| 3 | Guides page: "Two fees. No surprises." band was dark text on a dark band. | White text on the band. | `fixes.css` |
| 4 | Links inside sentences were hard to tell from the words around them in places. | Underlined by the script, only where a link in a sentence has no underline, the same weight as the text, and less than 3 to 1 contrast with it. | `client.js` |
| 5 | `/instant-valuation/` and `/which-route/` (slash on the end) were "not found". | Any address ending in a slash that would be "not found" is sent to the same address without the slash. | `block.js` |
| 6 | Calculators with an empty price box showed a minus figure or a huge percentage. | The result panel says what to enter. "250k" and "1.2m" are written out in full. | `client.js`, `fixes.css` |
| 7 | `/register` (seller) and `/instruct` accepted "123" as a phone number. Instant valuation showed "ST44DT". | At least ten digits, as on the site's other forms. The postcode gets its space before it is shown and sent. | `client.js` |
| 8 | Homepage "Not sure which route?" went to `/contact`. | It opens `/which-route`. | `block.js` |
| 9 | Sold pages: photos opened as a bare picture file, the floorplan could not be read on a phone, and there was no enquiry form. | A photo viewer on the page (arrows, swipe, tap to zoom, Back or Escape to close). The site's own enquiry form in a band under the page, on `/sold` and every sold page. | `client.js`, `fixes.css`, `block.js` |
| 10 | Second round. The button under each calculator on the five `/calculators/` pages, and "Register as a buyer" on `/landlords-and-investors`, were blank: the text column's link colour beat the button's white. | White label on those buttons. | `fixes.css` |
| 11 | Homepage "Recently sold" showed all 14 cards (18 phone screens). | Six cards, then the existing "See all sold homes" button. `/sold` still lists every card. | `fixes.css` |
| 12 | `/guides/`: an old logo tile sat in the corner of the closing band. | Tile removed. | `fixes.css` |
| 13 | `/sold` and the sold property pages: cards started 40px in from the heading and the photos. | Cards share the page's edge at every width. | `fixes.css` |
| 14 | A sold page with one photo showed it twice (main photo, then "Photos"). | The "Photos" section is left out when it holds one photo. The viewer still opens from the main photo. | `fixes.css` |
| 15 | `/sell` and `/probate-property-auction`: "Questions people ask" was set in from the page above it. | Same left edge and side padding as the page (48, 32 and 20px at its three widths). | `fixes.css` |
| 16 | `/fees`: the one photo had rounded corners, unlike the rest of the new look. | Square corners. | `fixes.css` |
| 17 | Two calls to action in a row above the footer (a band with a button to a form, then the form). | Where the form band is on the page, the button band is left out: seven guide hubs, `/areas`, `/instruct`, `/developers-and-land`, `/sold`, six news pages. The WhatsApp band on `/accessibility` and bands on pages whose form is in the side column stay. | `fixes.css` |
| 18 | 184px of empty footer under the last line on a computer. | 124px (room kept for the chat button). Phones unchanged. | `fixes.css` |
| 19 | "Staff login" link shown on the public auction pages. | Not shown. Staff open `/auctions/admin`. The link is still in the auction Worker's page and should be taken out there. | `fixes.css` |

Because the other Workers (news, auctions, listings, accounts, reports) borrow their header and footer from a page
of this Worker, they receive the styles and the script too. That is how item 4 reaches their pages.

Not in this block: old `http://` links are put right by Cloudflare's "Always Use HTTPS" switch, and the enquiry
form on the news pages comes from a one-line change in the news Worker (it borrows its frame from a page that
carries the form band).

## Wiring (one edit, after the Restyle block)

The Worker ends with the Restyle block's end marker and then one line:

    export default Object.assign({}, RS_INNER, { fetch(request, env, ctx) { return rsFetch(request, env, ctx, RS_INNER); } });

Replace that one line with the whole of `dist/fixes-block.js`. The block ends with its own two lines:

    const FX_INNER = Object.assign({}, RS_INNER, { fetch(request, env, ctx) { return rsFetch(request, env, ctx, RS_INNER); } });
    export default Object.assign({}, FX_INNER, { fetch(request, env, ctx) { return fxFetch(request, env, ctx, FX_INNER); } });

The line `const RS_INNER = {` is not touched, and there is still exactly one `export default`. The Restyle block can
go on being replaced between its two marker lines.

Off switch: `FX_ON = false`. Undo: put the one line back in place of the block.

It leans on three things from the Growth block, each checked before use: `gfBand`, `gfAfter` and the form's styles
and script already in the frame of the sold pages. Without them the sold pages simply have no form.

## Build and test

Needs Node 22 and Playwright with Chromium.

    node build.mjs                                   # dist/fixes-block.js and dist/test-worker.mjs
    NODE_USE_ENV_PROXY=1 node harness/test.mjs       # behaviour tests (or name groups: menu postcode guides links slash calc forms home sold viewer tidy)
    NODE_USE_ENV_PROXY=1 node harness/bulk.mjs paths.txt 40   # every page at phone width, a sample at two more

The tests load real pages from the live site and pass them through the block locally. Form posts are caught and
never sent. `SHOTS=<folder>` keeps pictures.

The live site already carries this block, so the test Worker takes the block's pieces out of each page first
(`unfix` in `build.mjs`). `FX_SNAP=<folder>` reads pages from saved copies instead of the live site (a file per
address, named as the address with `/ ? = &` turned into `_`, the homepage as `home.html`). Use it: the live site is
on a small CPU allowance and a run of test loads can make it answer 503 to visitors for a few minutes.

Last full run, 20 December 2026: 385 behaviour checks pass at computer, iPhone and small-phone sizes; all 375 live
addresses load through the block at phone width (plus a sample at two more widths, 493 loads) with no page errors, no
sideways scroll and one h1 each. In that run the live site answered 503 to 81 loads for a few minutes; those 81 were
loaded again one at a time and all passed. If a sweep shows many 503s, wait and re-run only the failed loads.

Second round, 20 December 2026 (items 10 to 19): 597 behaviour checks pass on saved copies of the live pages
(206 in the new `tidy` group, 391 in the earlier groups).

## Third round: Pictures v1 (20 December 2026)

`src/pictures.js` (put into the block by the build) and `../pictures/src/pictures.css` (the shared `px-` styles, added
to the head only on the pages that use them).

| Page | What it does |
| --- | --- |
| `/estate-agency` | Photo top from the page's own heading, first lines and facts; six sold homes; "How it works" as five picture steps; "Why sell with us" as tiles; the included table folded. The words are the page's own, moved. |
| `/estate-agents-<town>` (the 20 in `PX_TOWNS`) | Photo top with the town's own photo (none for the four towns that have none by choice), then the three nearest sold homes. |
| `/commercial` | New page: the frame of `/glossary` with a new middle and its own title lines. No sold cards, no fee figure. |
| every page | The header's "Commercial" and "Commercial property" links open `/commercial`; the sitemap lists it. |

Sold cards come from the new-look block (`RS_SOLD`, `rsSoldCard`), so a card is never written twice; a strip is left
out if one of its homes is no longer in the list. Off switch: `PX_ON`. Tests: `node harness/test.mjs pictures`
(731 checks on saved copies). When the header source points at `/commercial` itself, `pxLinks` can go.

## Fourth round: Pictures v2 (21 December 2026)

Approved by the owner's card on 21 December 2026 at 00:01 UTC ("All five").

- `/property-auction-<place>` (19 pages; `/property-auction-solihull` is a different page and is left alone): photo top from
  the page's own town photo (none where the town has none), the three figures large, "How it works" as picture steps,
  three sold homes with the line "sold through our estate agency" (`pxSold(key, cls, true)`), all made on the server
  as bytes (`pxAuction`). In the browser the lists become tiles, the price table folds away and the questions open
  on a tap (`pxArticle` in `client.js`).
- `/about`: photo top, the first two sections as tile bands, three sold homes (`pxAbout`).
- `/guides/<guide>` for the 68 guides that have an article (`pxGuide`): photo top (the guide's own town photo, or one of the
  site's real local street photos, chosen by section; the owner asked on 21 December for real UK street photos), three sold homes before the closing band. In the browser a heading followed by a
  short plain list becomes a numbered stage with tiles. The hub and the seven section lists are not touched.
- `/fees` and `/sell` build themselves in the browser, so their new parts are made there (`pxFees`, `pxFeesMore`,
  `pxSell`): the server only adds the picture styles and a `template#px-strip` holding the sold strip. Other scripts
  add parts to `/fees` after it is built (and turn its questions into a tap-to-open list themselves, so those are left alone), so `pxFeesMore` runs again whenever the page changes and each step does
  nothing once done. Old parts are hidden with `pxOff` (inline `display:none !important`), because `hidden` loses to
  the page's inline styles.
- `PX_STOP` (an empty hidden element with the class `ae-hero-img`) tells `/ae-media.js` not to add a second top photo.
- Tests: `FX_SNAP=<folder> NODE_USE_ENV_PROXY=1 node harness/sweep2.mjs 390 1440` loads every one of these pages from
  saved copies in a browser. Server cost measured at 0.12 to 0.36 ms a page.
- Off switch: `PX_ON` (all picture pages), or take the four lines for these pages out of `pxEdits`.
