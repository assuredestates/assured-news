# Area bar (main Worker block)

Adds `<script src="/house-prices/area-bar.js" defer>` to every HTML page of the main site (not back offices or
account pages). The script itself is served by the `assured-reports` Worker (`reports-worker/src/track.js`,
`AREA_BAR_JS`), so the bar can be changed by redeploying that Worker only.

The bar appears once a visitor has typed a full postcode in any postcode box (kept in their own browser as
`localStorage.aePc`, or the older `sessionStorage` keys `aePostcode` / `aeLbPc`). It shows their postcode district's
middle price and change on a year (from `/house-prices/api/area?d=`) and a "What is my home worth?" button that goes
to `/track-my-home`. A close button hides it for 14 days.

Wiring: the block before this one ends with `export default ...`; change that line to `const AB_INNER = ...`, then
paste `block.js` after it. It must be the last block (it holds the only `export default`). Off switch: `AB_ON = false`.
