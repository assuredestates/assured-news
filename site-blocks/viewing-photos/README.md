# Viewing photos (21 December 2026)

On 21 December 2026 the owner sent five photos of viewings (thread "Add new viewing photos to the site") and asked
for the mews street one on the About page. Each photo goes on one page, as a plain picture: no caption, no names,
no credit, and never beside "our team" or "founders" wording.

| Page | Photo | Where |
| --- | --- | --- |
| `/about` | `mews` | own strip between "What we went through" and "What we decided to do differently" |
| `/buy` | `front-door` (cropped to 3:2 from the portrait original) | under the three intro cards; its hidden `<i class="ae-hero-img">` stops `/ae-media.js` adding the old hallway picture there |
| `/book-a-valuation` | `doorstep` | above "What happens next" |
| `/our-promise` | `garden` | above "While your home is on the market" |
| `/how-we-market` | `townhouse` | inside "From your go-ahead to your first viewing", above the five steps |

## Files

- `site-media/photos/viewings/<name>-<width>.jpg`: 640, 1024 and 1536 wide JPEG, made from the owner's PNGs
  (originals in `src/`). The three shown wide were doubled with OpenCV's EDSR 2x super-resolution model (Thanby asked
  for sharper photos, 21 Dec): mews and townhouse also come at 2400, front-door at 1536 and 2048 (its 1024 crop of
  the portrait original, doubled). Garden and doorstep are shown at most 720 px wide, so 1536 is already enough.
  `MEDIA_SHA` pins the commit the Worker reads them from.
- The Worker serves them at `/site-photos/viewings/<name>-<width>.jpg` (from raw.githubusercontent.com at that
  commit, edge cache 30 days, `immutable`). Any other name or width goes on to the rest of the Worker (404 page).

## Build and test

    node build.mjs                                   # dist/viewing-photos-block.js
    node harness/run-block.mjs <saved pages> <out>   # saved live pages: /about -> about.html

The harness checks that each page gets exactly one photo and one style block, that cutting them out gives the
saved page back byte for byte, that a second pass changes nothing, the photo route (bytes, cache, HEAD, unknown
sizes), and that other pages and POSTs pass straight through.

## Wiring

The block wraps the finished Worker, so it sees each page last. The live script's only line-start
`export default ` becomes `const VW_INNER = `, then `dist/viewing-photos-block.js` is appended. The block ends with
the only `export default` and `// ---------- end of Viewing photos ----------`.

A page whose anchor text is missing is served unchanged, so another block changing a page can only drop the photo.

Off switch: `VW_ON = false`. Undo: delete the block and put `export default ` back in place of `const VW_INNER = `.
