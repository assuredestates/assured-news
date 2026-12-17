# Seller promises (17 Dec 2026)

The /our-promise page goes from ten promises to twelve, grouped by stage of the sale, and the homepage
"Why choose us" block gets an "Our 12 promises" link. Thread "Add our promises to sellers on website".

- `new-promise-section.js` replaces the /our-promise section of the batch one block (site-blocks/batch1 on branch claude/project-thread-ej4d7g).
- `old-promise-section.js` is the section as it was (checksum 747798155), kept for undo.
- `apply-promises.js` is run in the Cloudflare dash tab on the live text and refuses to build if an anchor or the old section does not match.
