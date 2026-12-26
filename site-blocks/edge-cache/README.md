# Edge cache (EC_), 26 Dec 2026

One-minute colo cache of public pages for logged-out visitors on assured-listings, assured-auctions and assured-news
(thread "Find and fix bugs across the site"; those pages took 0.3-1.5 s because each visit queries D1 in WEUR).

- wrap.js is appended to each live bundle just before its final `export { ... NAME as default }`, plus the per-Worker line in configs.md.
- Never cached: non-GET, cookies __Host-ae_s / ae_in / au_pv / pl_pv, Set-Cookie responses, non-200 or non-HTML, paths outside the allow-list, and auction pages that show any lot (/auctions/lot/ link), so bids and prices stay live.
- Hits carry `x-ec: hit`. Off switch EC_ON. Pages can be up to 60 s behind after a staff change.
- IMPORTANT: these Workers are also published from the Mac (publish.sh). A Mac publish from the old sources drops this wrapper; re-apply it after.
