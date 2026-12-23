# Adding one of the four pages to the Rebuild block

/sell is done and is the example. Pages left: /fees, /probate-property-auction, /property-auction-solihull.
Work only on YOUR page's files. Change nothing in `block/src`, `block/build.mjs`, `block/shared`, `tools/` or another page's files;
if you need a change there, say so in your result (`notes_for_other_builders`).

## Your files (name = path without the slash, e.g. `fees`)
| file | holds |
|---|---|
| `block/pages/<name>.head.json` | path, title, meta, JSON-LD, which shared pieces, which ids must be there |
| `block/pages/<name>.html` | everything between the header/search panel and the "Proudly supporting" band |
| `block/pages/<name>.css` | the page's own styles |
| `block/pages/<name>.js` | one small plain script for the page's own controls (put it last) |
| `tools/allow/<name>.json` | accepted differences, each with a reason |
| `tools/behave-<name>.js` | your click-and-type test (copy `behave-sell.js`) |

## head.json
`shared`: pieces of `block/shared` in this order: `px` (hero and full-width bands: /sell and /fees), `lb` (the valuation form of /sell and
probate, with "postcode typed on another page"), `plv` (form labels, call/WhatsApp buttons, 901-1279px layouts), `fee` (screen-reader line and
"250k" typing for the price box). A `gf-form` needs nothing: its styles and script are in the frame.
`htmlClass`: `px2-fees` for /fees. `need`: ids that must be in the finished page exactly once (else the old page is served).
`drop`: style blocks of the frame to leave out (default `["cleg-css"]`: the old pages lose it when they unpack). `noscriptCss`: shows hidden answers when scripts are off.

## Steps
1. `node tools/extract.js /fees` -> `ref/fees/content.html`: the final page as clean HTML. `python3 tools/draft.py /fees` -> `ref/fees/draft/`:
   head.json, page.css, component.js (the old sums and words), template.html (the text of every state), style-report.txt (what the frame lacks).
2. Copy the drafts to `block/pages/`. Mark what changes with `data-rb...` attributes. Put EVERY state's text in the HTML; hide the closed ones with `hidden`.
   Take those texts from template.html, never retype them. Write `<name>.js` from component.js: same sums, same rounding, same words.
3. Build and test YOUR page alone, so a neighbour's half-written file cannot stop you:
   `ONLY=/fees OUT=/home/user/rebuild/out/fees-block.js node block/build.mjs` and put `BLOCK=/home/user/rebuild/out/fees-block.js` before every tool below.
4. `node tools/render.mjs /fees` size, ids, scripts, safety net. If it says the old page was served, the line starting "rebuild:" gives the reason.
5. `node tools/layout.js /fees 390,1440` then other widths: place, size, font, colour of every text and picture. Aim for 0. Find a cause with
   `node tools/rules.js old|new /fees 1440 '<selector>' [prop,prop]`.
6. `node tools/behave-fees.js old > ref/fees/old.txt`, same with `new`, then `diff`. Also at width 390.
7. `node tools/compare.js /fees` must end in NO DIFFERENCES. `node tools/chrome.js /fees '#form,#fee-comparison'` (menus, search, anchors, scrollbar).
   `node tools/slow.js /fees` (loading). `node tools/shots.js /fees` last: `pics/<name>-390.jpg` and `-1440.jpg`.

## Things that will trip you
- Styles stay as the browser writes them (`font-size: 38px`, with the space). The site's CSS matches style texts, and `font-size:38px` would switch on rules that are off today.
- Keep `<div id="po2-main" class="ae-page" role="main">`, do not turn it into `<main>`: shared CSS and scripts treat `main` differently (underlines, table rules).
- Keep the plain `<span>` round each changing text: the CSS sees it.
- An inline `display: grid` beats `hidden`: the page css has `.ae-page [hidden]{display:none!important}`.
- Never name a style `px-css`: the shared script would then rebuild the page again.
- The final words come from the finished page or `draft/template.html` (both after the new Page lift). Not from curl.
- `/ae-media.js`, `/ae-data/site.js` and the shared scripts still run. Whatever they add late should already be in your HTML, with the same id, so they skip it. Check for doubles.
- Fonts: the old pages hold Schibsted Grotesk under the name "DM Sans". The block keeps it for all four pages (`RB_OLD_FONT`). The font file is the same in all four.
- The tools keep fetched files in `ref/cache` (shared). `FRESH=1` fetches again; use it once after the lead deploys, not in every run.
- The machine is shared: one browser tool at a time per builder. Commands over a minute: split by width.
- GET only. The tools refuse everything else; `behave-*.js` catches a POST and shows what would have been sent.
- /probate-property-auction and /property-auction-solihull: chart styles and one chart script (`cltw-css`, `function fmt(n`) belong to Chart lift; carry them over unchanged in your css and js.

## For the lead
`node block/build.mjs` (all pages) -> `block/dist/rebuild-block.js`. It goes at the very end of the main Worker, after Page lift: the last line-start
`export default ` before it becomes `const RB_INNER = `. Switches: `RB_ON` (all), `RB_SWITCH` (one page), `RB_OLD_FONT`.
Later Facts fix or Page lift rules no longer reach the CONTENT of these pages, only the frame: edit `block/pages/<name>.html` and rebuild.
