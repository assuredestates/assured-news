# Valuation choices + virtual staging (VC_), 26 Dec 2026

Block for the main Worker (site-contact-details). Thanby picked "1 and 2" from the Purplebricks comparison.

- `/valuation`: three free ways to value a home (home visit -> /book-a-valuation, video call -> form on the page, instant -> /instant-valuation). The video form posts to `/register/submit` (form=seller) with notes starting "VIDEO CALL valuation request".
- `/virtual-staging`: free virtual staging of up to three empty rooms, labelled on every photo.
- Links: /sell hero, /instant-valuation, /sell "included" list, /instruct marketing list, /how-we-market questions; /sitemap.xml gets both pages.
- Appended LAST: set `const VC_PREV = <last block's handler>;` above it and remove that block's line-start `export default`.
- Off switches: VC_ON, VC_LINKS, VC_STAGING.
- Check locally: `node harness/run.mjs` (runs the block over the live site), `node harness/shots.cjs 1 /tmp/shots` (pictures).
