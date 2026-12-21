# Agreement wording (21 December 2026)

One block for the main site Worker (`site-contact-details`). On 21 December 2026 the owner changed the seller
agreement and approved new wording for the whole site (thread "Update site to 12-week agreement"):

- a 12-week sole agency agreement, then two weeks' notice; never "no tie-in";
- a withdrawal fee of £300 + VAT (£360) if a seller takes their home off the market during the 12 weeks;
- portals: "we use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket",
  never "listed on all four" or "included in the fee";
- viewings: accompanied by us, or the seller shows buyers round;
- commercial property is advertised on CoStar and NovaLoca.

The before and after list the owner approved: https://claude.ai/artifact/J6J21XTYcbFafyK5pGY2fB

## What it does

It wraps the finished Worker (How we market and everything inside it), so it sees each page last, after the other
blocks have added their links. On the 38 pages listed in `src/rules.mjs` it swaps exact sentences in the page as
served: as bytes, never decoded. A sentence that is not on the page (someone reworded it) is simply left alone.
Pages with no rules, and anything that is not a GET of an HTML page, pass straight through.

Two lines are not here because they belong to the Fixes block (bug-check thread): the homepage calculator card and
the "three facts" under the photo on the picture pages. The 31 neighbourhood pages come from the report Worker
(`reports-worker/src/render.js`) and the two news articles from `articles/`; both were changed in the same pull
request. The footer "Your property, listed on" logo band belongs to the restyle thread.

## Wiring (one edit, then append)

The main Worker ends with the How we market block. Change its last code line

    export default Object.assign({}, MK_INNER, { fetch(request, env, ctx) { return mkFetch(request, env, ctx, MK_INNER); } });

to

    const AG_INNER = Object.assign({}, MK_INNER, { fetch(request, env, ctx) { return mkFetch(request, env, ctx, MK_INNER); } });

(count must be 1), then append `dist/agreement-block.js` after `// ---------- end of How we market ----------`.
The block ends with the only `export default` and `// ---------- end of Agreement wording ----------`.

Off switch: `AG_ON = false`. Undo: delete the block and put the `export default` line back.

## Change a sentence

Edit `src/rules.mjs` (each rule: pages, exact `before`, `after`, and `n`, how many times `before` is on each page
today), then:

    node build.mjs                                   # dist/agreement-block.js
    node harness/check-rules.mjs <saved pages>       # every sentence found n times, none overlap, no old wording left
    node harness/run-block.mjs <saved pages>         # the built block run on those pages through a stand-in Worker
    node harness/list.mjs                            # the before and after list, as tables

Saved pages: one file per address, named as the address with `/` turned into `__` (the homepage as `index.html`).
New words must not contain `"` (they go into page data), nor `'` on `/sell` and `/fees` (those pages rebuild
themselves from a script string). `check-rules.mjs` checks both.

Last run, 21 December 2026 on copies of the live pages saved that morning: 59 rules, 38 pages, 560 checks, 0
problems; the block changed all 38 pages in 377 ms in total, with tag counts unchanged and every JSON-LD block still
valid.
