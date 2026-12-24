# For developers

Pages that bring developers with new homes to sell to us, and a register for people who want to buy off-plan.

- `/developers`: scheme calculator, how we help at each stage, form for a free price list
- `/developers/new-build-prices`: sold prices of new homes by town
- `/developers/<slug>`: one short guide for each file in `guides/`
- `/off-plan-register`: sign-up for buyers

`python3 prices.py` rebuilds `prices.json` from `site-data/sold` (run it when those files are refreshed).
`node build.mjs` writes `dist/developers-block.js`. It goes at the very end of the main Worker script, after the last
line-start `export default ` there has been changed to `const DV_INNER = `. Off switch: `DV_ON` in `src/block.js`.

Wording: fees include VAT, "Staffordshire and the Midlands", and prices promised within 72 hours of getting the plans.
Do not say we have sold off-plan homes before, or that any are for sale, until that is true.

Links from the rest of the site: the block adds "Sell new homes off-plan" to the Commercial menu on every page (`dvMenu`) and a line under "What we sell" on /commercial (`dvCommercial`). Both look for exact header text, so if the header changes and the link disappears, update `DV_MENU_AFTER` and `DV_PHONE_AFTER`.

PropertyData figures: the calculator reads `/ae-data/newhomes` (data-worker/src/newhomes.js): sold price per sq ft and typical size of new homes, and cost to build, by town. If it does not answer, the build cost lines and the per square foot chart stay hidden and the rest works as before. No PropertyData figures are kept in this repository.
