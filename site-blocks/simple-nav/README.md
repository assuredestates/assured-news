# Simple navigation block (26 December 2026)

Outermost block on the main Worker (site-contact-details). The owner asked whether the site was too complicated and
approved a simpler layout that keeps the two-row header.

- Computer menu: Sell, Buy, Commercial, Auctions, Advice, Contact, with at most 5 links each. Lettings and News leave the menu,
  but their pages stay.
- Top row: "Book a free valuation" goes to /valuation and opens a small list of the ways we value, with the video call first.
- Phone menu: the same six sections. It opens with a big "Get a free valuation" button and three small buttons
  (Video call, Home visit, Instant estimate).
- Footer: the contact part stays. There are four link columns plus an areas row and a shorter legal row, and the company
  line stays. The light "More on this site" link index above the footer is removed.
- /valuation: the video call card comes first and is tagged "Recommended".

How to insert it: rename the current last block's line-start `export default Object.assign({}, KS_INNER,` to
`const SN_PREV = Object.assign({}, KS_INNER,`, or do the same for whichever block is last, then append block.js.
To switch it off, set `SN_ON = false`.

Test: `node /tmp/sntest/load.mjs`, then render live pages through snPage with Playwright (see the thread).
