# Founder story (21 December 2026)

LIVE since 21 December 2026 17:39:51 UTC: main Worker version ad4eabd1, built on 0f4d6ef1 (4,012,077 chars,
checksum 994325799, live script checked identical to the build). Approved by the owner on 21 December 2026.

One block for the main site Worker (`site-contact-details`). The owner asked on 21 December 2026 to "make our
founder story better" (thread "Improve our founder story"). It rewrites the story part of `/about` only.

## What changes on /about

- Photo top: new headline "For years we were the client. So we built the agency we always wanted.", the
  "between us we have over 30 years of experience" line, buttons "Get a free valuation" and "See our own projects".
  The photo itself is whatever the page already shows.
- "Where we come from": what the founders did before (landlords, refurbishments, development finance, building),
  three facts (3 founders, 30+ years, 2 ways to sell) and three of the founders' own projects, the same cards and
  labels as on `/sold` ("Redeveloped by our founders").
- "Why we started Assured Estates": four things that kept going wrong for us as clients, written so they do not
  clash with our own terms (we do charge a withdrawal fee and have a 12-week agreement, so neither is criticised).
- "What we do differently": six dark tiles (fees, 72-hour written valuation, one named person, two ways to sell,
  builders not just sellers, local) and one quoted rule.
- "On this page" box points at the new sections (the old one pointed at #s1 and #s2, which no longer existed).
- Search description and og:description.

Everything from "Recently sold" down (the valuation section, the closing paragraph, forms, footer) is unchanged.

## How it works

It wraps the finished Worker, so it sees `/about` last. It finds the photo top
(`<section class="px-hero ... px-k-about">`) and the start of `<section class="px-sold">` and replaces what is between
them with `src/story.html`, keeping the page's own opening tag, photo and hidden `ae-hero-img` marker. If either marker
is missing, the page is served unchanged. Other pages, POSTs and non-HTML responses pass straight through.

## Wiring (one edit, then append)

Change the single line-start `export default ` in the live script (the current last block's export) to
`const FS_INNER = ` (count must be 1), then append `dist/founder-story-block.js`. The block ends with the only
`export default` and `// ---------- end of Founder story ----------`.

Off switch: `FS_ON = false`. Undo: delete the block and put the `export default ` back.

## Change the wording

Edit `src/story.html` (no `"` problems: it is placed with JSON.stringify), then:

    node build.mjs                                          # dist/founder-story-block.js
    node harness/run-block.mjs <saved about.html> [out.html] # checks on a saved copy of the live page

Preview pictures: /mnt/project-files/website-founder-story/.
