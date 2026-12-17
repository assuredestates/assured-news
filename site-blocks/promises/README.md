# Seller promises (17 Dec 2026)

The /our-promise page goes from ten promises to twelve, grouped by stage of the sale, and the homepage
"Why choose us" block gets an "Our 12 promises" link. Thread "Add our promises to sellers on website".

- `new-promise-section.js` replaces the /our-promise section of the batch one block (site-blocks/batch1 on branch claude/project-thread-ej4d7g).
- `old-promise-section.js` is the section as it was (checksum 747798155), kept for undo.
- `apply-promises.js` is run in the Cloudflare dash tab on the live text and refuses to build if an anchor or the old section does not match.

LIVE 17 Dec 2026 12:06:59 UTC: main Worker 9f34e5af (3,113,107 chars), built on 1c04e4d4 with apply-promises.js
(report "A:1 B:1 oldck:true home:1 undo:true exports:1"). Live script checked identical to the built text. Checked live at
1440, 390 and 320 wide: 12 promises, one h1, one footer, no sideways scroll, homepage link in place. Editor error count
37 -> 39 (type-checker noise: 'map' on a mixed array, same kind as existing lines).

12:17:49 UTC: main Worker 103689b9 (built on 9f34e5af). The town-pages block's ATP_DESC map overrides the page's own
description, so its "/our-promise" line was changed from "Ten commitments..." to "Twelve commitments to every seller: an
honest written valuation, published fees, no sale no fee, no tie-in, viewing feedback, Friday updates and more."
