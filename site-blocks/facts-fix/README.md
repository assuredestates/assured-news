# Facts fix (22 December 2026)

Last block of the main Worker (site-contact-details). Thanby picked "All of A, B and C" at 23:16 UTC on 22 Dec 2026
(thread "Find next website improvements"); this is part A, the wrong facts showing on the site, plus Thanby's 23:16 ask
"Don't say we sold, say that have sold".

- `src/rules.js`: every text rule, with the reason above each group. Page-only rules are in `FF_PAGE_RULES`.
- `src/block.js`: the wrapper. HTML (200/404) and /llms.txt get the rules; /_po2 scripts are loaded as
  `?amf=<v>&ff=<FF_V>` and served with the rules applied; the two corrected example auction screens
  (`img/ex2-ff.jpg`, `img/ex3-ff.jpg`) are served at their old and new addresses.
- `node build.mjs` writes `dist/facts-fix-block.js` and prints its length and checksum.
- `node harness/apply.mjs <saved pages> <out> <paths.tsv>` runs the rules over saved pages; `node harness/worker-test.mjs`
  checks the wrapper behind a fake inner Worker.

Deploy: append the dist file to the live script after renaming the last line-start `export default ` to
`const FF_INNER = ` (see the project memory note website-worker-deploy.md). Off switch: `FF_ON = false`.
