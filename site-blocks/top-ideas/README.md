# Ideas from top UK agents, round three (TI_), 27 Dec 2026

Block for the main Worker (site-contact-details). Thanby chose "All six" on the card in thread "Find ideas from top UK estate agents".

- `/sale-ready`: getting the sale's legal paperwork ready before a buyer is found (two levels: Ready, Fully ready).
- `/early-access`: checked buyers hear about new homes up to 48 hours before the portals; sellers can ask for a quiet sale. Form posts to `/register/submit` (form=buyer, position "Early access list").
- `/part-exchange-and-assisted-move`: for housebuilders. Form posts to `/register/submit` (form=seller, address starts "DEVELOPER part exchange:").
- Links: /buy "Hear about it first", two questions on /how-we-market, first card in the /developers guides list; /sitemap.xml gets the three pages.
- Appended LAST: set `const TI_PREV = <last block's handler>;` above it and rename that block's line-start `export default ` to `const TI_PREV = `. The block ends `export default Object.assign({}, TI_PREV, TI_INNER);` so timers and other handlers of the earlier blocks are kept.
- Off switches: TI_ON, TI_LINKS, TI_PX.
- Not in this block: reservation agreements (wait for the solicitor) and the home set-up service (waits for a partner).
- Check locally: `node harness/run.mjs` (runs the block over the live site), then `node harness/shots.cjs <folder>` (pictures).
