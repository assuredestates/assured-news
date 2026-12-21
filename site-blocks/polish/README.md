# Polish v2 (21 December 2026)

One block for the main site Worker (`site-contact-details`), from the design, speed and accessibility review in the
thread "Polish site design and speed". The owner picked "Keep headline, fixes 1 to 7" on 21 December 2026. Pictures
of the review: `/mnt/project-files/website-polish-review/`.

## What it changes

Homepage: a "Get a free valuation" button under the hero line (headline unchanged); the three service cards use the
hero tiles' lettering, their buttons line up, and the auction card uses the hero tile's pale steel; phone-sized
photo choices (`sizes`) for four photos; on phones the divider lines go, the street photo is 4:3 and the news cards
swipe; the form card's second Call/WhatsApp pair is hidden (the band above has them).

Every restyled page (`<html class="rs ...">`): WhatsApp text buttons keep the green with dark words (#0B2416, 8.3:1);
a visible keyboard focus ring; a "Skip to content" link to the first `<main>`; `aria-label="Menu"` on the header
menu button; 44px tap areas on the phone header buttons (phones only, the computer hover bubbles are untouched);
the link list above the footer folds into tap-to-open rows on phones.

/sell: the top photo gets an 800px version for phones and is fetched early (two preloads chosen by screen size,
because the page shell has no viewport tag).

Pages built from a `__bundler/template` (/sell, /fees, probate and Solihull auction pages): the style, script and
menu label also go into the template, escaped (`<\u002F`, `\"`), because those pages replace themselves with it.

Names all start with `po2`/`PO2_` (`pl`/`PL_` belong to Polish v1).

## Wiring

The main Worker's last block ends with the only `export default Object.assign({}, X_INNER, { fetch(...) {...} });`.
Change that line's `export default` to `const PO2_INNER =` (count 1), then append `dist/polish-block.js` after the
last block's end marker. This block then holds the only `export default`, ending
`// ---------- end of Polish v2 ----------`.

Off switch: `PO2_ON = false`. Undo: delete the block and put the `export default` back.

## Build and test

    node build.mjs                                  # dist/polish-block.js, prints length + checksum
    node harness/preview.mjs /tmp/out [paths...]    # live pages with the block applied in Chromium, 1440 + iPhone
    node harness/imgbytes.mjs /                     # photo bytes on an iPhone, live vs with the block
