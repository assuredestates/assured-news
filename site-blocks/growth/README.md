# Growth v1 (20 December 2026)

One block for the main site Worker (`site-contact-details`). NOT live until deployed by hand.

What it adds:

1. **An enquiry form inside every page** (`block/01-forms.js`). On pages with a side column it replaces the
   "Free valuation" box; elsewhere it is a band above the footer. Links and buttons that used to open `/sell#form`
   (or `/auctions/appraisal`, `/register`) scroll to the form on the same page. It posts to the existing
   `/register/submit`. Pages that already have their own form (`/sell`, `/contact`, `/register`,
   `/probate-property-auction`) are left alone.
2. **Calculators on the pages where they fit** (`block/02-calculators.js`, `block/03-calc-pages.js`): selling costs on
   town and selling pages, auction or estate agency on auction pages, stamp duty on buying pages, auction buying
   costs, rental yield. Plus five single calculator pages under `/calculators/<slug>`. No fee of ours is stated: the
   fee boxes are editable examples.
3. **Links between pages** (`block/04-links.js`): a "Related pages" block, one in-text link from each town page's
   price section to its house price report, and a four-column link band above the footer on every page.
4. **Searched-for wording** (`block/05-questions.js`): "Questions people ask" on the twelve pages Google already
   shows for those searches (Search Console, 5 to 18 December 2026).
5. **Instant valuation limited to a quarter of a mile** (`block/06-valuation.js`): `/instant-valuation/estimate`
   asks PropertyData for sold prices, keeps only sales within 0.25 miles, looks further back in time (12, 24, 36
   months) but never further away, and gives no figure when there are fewer than three such sales.

## Wiring (three edits inside the "Next improvements" block of the Worker)

1. In `nxRoute`, as its first line: `{ const gr = await grRoute(request); if (gr) return gr; }`
2. In `nxAfter`, wrap the value of the `const html = ...` line: `const html = await grAfter(<existing value>, path);`
   (that text also appears in comments of older blocks: edit only the occurrence with only whitespace before it).
3. In the default export's `fetch`, as its first line: `GR_ENV = env;`

The block itself (`dist/growth-block.js`) goes just before the "Next improvements" block. Undo: remove the block and
revert the three edits.

## Before it goes live

- The house price report pages (`reports-worker/`) must be live first, because this block links to
  `/house-prices/...`. If they are not, set `GR_REPORTS = false` in `block/03-calc-pages.js` and rebuild.
- The PropertyData key is a Worker secret named `PROPERTYDATA_KEY`. The owner adds it themselves. It is never written
  in this repository, in project files or in notes. Without it the valuation falls back to Land Registry sales at the
  exact postcode.
- PropertyData replies are never saved in this repository (their terms). The Worker keeps them in Cloudflare's cache
  for at most 59 days.

## Build and test

Needs Node 22, Playwright with Chromium, and the two older blocks at
`/mnt/project-files/website-engagement/code/eng-block.js` and `/mnt/project-files/website-lead-boost/lead-boost-block.js`.

    npm install                 # axe-core only
    node harness/make.mjs       # writes dist/growth-block.js and dist/test-worker.mjs
    node harness/test.mjs       # behaviour tests in a browser (forms, calculators, valuation)
    node harness/bulk.mjs       # every sitemap page at computer and iPhone widths
    node harness/axe.mjs        # accessibility check of the added parts

The tests load real pages from the live site and pass them through the block locally. Form posts are caught and
never sent. PropertyData is replaced by made-up replies (set `PD_LIVE=1` to use the real service, which spends
credits). Behind a proxy, run with `NODE_USE_ENV_PROXY=1`.

Last full run, 20 December 2026: 117 behaviour checks pass; 152 pages x 2 widths load with one h1, no sideways
scroll, no page errors and no duplicate ids; axe clean on the added parts.
