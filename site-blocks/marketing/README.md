# How we market (`/how-we-market`, `/how-we-market-commercial`, `/how-we-market-auction`)

Three pages for the main site Worker (`site-contact-details`): "How we market your home", "How we market
your commercial property" and "How we market your property at auction". Each is a picture page in the same format
as `/commercial`: photo top, three figures, four photo rows, "also included" tiles, five steps, questions and
"read next" tiles. The homes and commercial pages also carry the enquiry form.

- Homes: photography, floor plan, the portals we use, drone footage as an optional extra, the Friday update and
  recently sold.
- Commercial: photography, the details a commercial buyer asks for, the commercial portals we use, drone footage as
  an optional extra, and open market or auction. No sold strip (the strip shows homes). Its form has the wording the
  `/commercial` page gives the same form.
- Auction (homes and commercial lots on one page): photographs, the legal pack, the online catalogue, viewings, the
  Monday seller report, legal pack history and published results, then a dark band with the appraisal, call and
  WhatsApp buttons. No form (the appraisal page has its own) and no sold strip. It names no portals, no drone footage,
  no professional photographer, no floor plan, no agreement length and no fee figure: none is confirmed for auction
  lots. Its facts come from `/auctions`, `/auctions/appraisal`, `/auctions/commercial`, `/fees` and the buying guide.

Every statement is one the site already makes (`/our-promise`, `/faq`, `/instruct`, `/auctions`, `/commercial`,
`/fees`) or one the owner has confirmed. No page names a percentage fee, so a fee change does not touch them.

Wording the owner set on 21 December 2026:

- Portals: "We use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket."
  Commercial: "We use the commercial property portals, including CoStar and NovaLoca."
  Do not say how many, that every property is on each one, or that they are included in the fee.
- Viewings: we can accompany viewings, or the seller shows buyers round. Not "we accompany every viewing".
- Agreement for homes: 12 weeks with a two-week notice period, and a withdrawal fee of £300 + VAT (£360) if the
  seller takes the home off the market during the 12 weeks. The pages do not say "no tie-in".
- Commercial agreement: no length has been decided, so the commercial page gives none. It also does not promise a
  floor plan or a brochure, and does not say "no sale, no fee": none of these has been confirmed for commercial sales.

## What the block does

- Answers `GET` and `HEAD` for the three addresses. Each page is built by borrowing the `/glossary` frame from the
  Worker underneath (header, footer, styles) and swapping `<main>`, title, description, canonical and data.
- Adds one in-text link to the homes page on `/instruct`, `/estate-agency`, `/faq` and `/our-promise`, and one to
  the commercial page on `/commercial`, and one to the auction page on `/auctions`. A link is added only when its anchor sentence is found exactly once, in the
  middle of the page, and the middle does not link there already. A wording change drops the link and nothing else.
  Links in the header and footer do not count (the menu links to the pages on every page).
- Adds the three addresses to `/sitemap.xml`.
- Touches no other page. It does not change the header or the footer.

It uses three things from the blocks underneath, and checks each before use:
`PX_STYLE` (picture-page styles; without it the block steps aside: no pages, no links), `pxSold` (sold strip; left
out if missing) and `gfBand` (enquiry form; left out if missing).

Off switch: set `MK_ON` to `false` in `src/market.js`. The pages are no longer answered and the links and the
sitemap lines go.

## Wiring into the Worker

The block wraps the Fixes block. The Agreement block (12-week wording, `site-blocks/agreement`) wraps this one, and
since 21 December 12:24 UTC a "Polish v2" block wraps that and holds the script's only `export default`.

1. The last code line of the Fixes block is

   ```js
   const MK_INNER = Object.assign({}, FX_INNER, { fetch(request, env, ctx) { return fxFetch(request, env, ctx, FX_INNER); } });
   ```

2. `dist/marketing-block.js` goes after `// ---------- end of Fixes v1 ----------`, with its last code line changed
   from `export default Object.assign({}, MK_INNER, {` to `const AG_INNER = Object.assign({}, MK_INNER, {`.
   It ends with the marker `// ---------- end of How we market ----------`, and the Agreement block follows.

To update the block on the live script: replace everything from the line
`// ---------- How we market (21 December 2026) ----------` to the end marker with the new `dist` file, make the
change in step 2, and check the script still holds exactly one `export default`.

The Agreement block swaps sentences on pages this block adds links to. The link anchors in `MK_LINKS` are the
sentences as this block sees them, before those swaps. The tests below show the two blocks still fit together.

## Build and test

```sh
node build.mjs                                            # dist/marketing-block.js and dist/test-worker.mjs
MK_AG=../agreement/dist/agreement-block.js node build.mjs # the same, with the Agreement block wrapped round the test Worker
NODE_USE_ENV_PROXY=1 node harness/snap.mjs /tmp/mk-snap ../agreement/src/rules.mjs   # save the live pages, one a second
MK_SNAP=/tmp/mk-snap NODE_USE_ENV_PROXY=1 node harness/serve.mjs 8799 &
MK_SNAP=/tmp/mk-snap node harness/check.cjs 8799          # checks of the three pages at 1440, 390 and 320
node harness/shots.cjs /tmp/mk-shots 8799 /how-we-market-auction   # full-page pictures at the three sizes
```

The tests run against saved copies of live pages, so they stay off the live site. The test Worker stands in
for the blocks underneath (it serves the saved pages as `MK_INNER` and supplies `PX_STYLE`, `pxSold` and the
form block). `snap.mjs` undoes the Agreement block's swaps in the saved copies, so they are the pages as this block
sees them, and keeps the live copies in `live/`. With `MK_AG` and `MK_SNAP`, `check.cjs` also checks that each page
that gains a link comes out as the live page plus the link and nothing else.
Start `serve.mjs` with `MK_NOPX=1` to run without the picture-page styles and check the pages are then not answered.

## Photos

Hot-linked from Unsplash (free licence, no credits shown), none used elsewhere on the site.
Homes: camera on a tripod (top), living room, floor plan drawing, phone and laptop, drone.
Commercial: empty office floor (top), bright empty office, paperwork at a table, laptop in an office, industrial
units from above.
Auction: gavel on its block (top), phone photographing a kitchen, stack of document folders, man with phone and
laptop, hand holding house keys.
