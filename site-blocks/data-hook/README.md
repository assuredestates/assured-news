# Data hook (21 December 2026)

One small block for the main site Worker (`site-contact-details`). It adds
`<script src="/ae-data/site.js" defer></script>` to the end of every HTML page. The script comes from the separate
Worker `assured-data` (see `data-worker/README.md`), which draws the live data parts. Report and neighbourhood pages
borrow the main site's page frame, so they get the tag too (after their frame cache, up to 10 minutes).

## Wiring (one edit, then append)

Take the last code line of the live script, the only `export default`, for example

    export default Object.assign({}, XX_INNER, { fetch(request, env, ctx) { return xxFetch(request, env, ctx, XX_INNER); } });

and change `export default` to `const DH_INNER =` (count must be 1). Then append `data-hook-block.js` at the very
end. Afterwards there must be exactly one `export default`, and it is this block's.

Off switch: `DH_ON = false`. Undo: delete the block and put `export default` back in place of `const DH_INNER =`.
