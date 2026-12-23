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
