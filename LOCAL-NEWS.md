# Local news: how it is written

Short news pieces on what is changing in the towns we cover, shown at assuredestates.co.uk/news/local, on /news and in
/news/all. Asked for by thanby on 27 Dec 2026 to help local search: new developments, transport, schools and planning.

## What to cover
- Subjects (the `category` field, exactly one of): `Developments`, `Transport`, `Schools`, `Planning`.
- Places: Staffordshire, Stoke-on-Trent, Birmingham, the Black Country, Solihull, Coventry, Warwickshire, Worcestershire and
  Shropshire. `area` is the town as spelt in TOWNS in worker/src/index.js (or "Staffordshire and the Midlands" for a regional story).
- Only stories with a property angle: new homes and regeneration, Local Plans and planning decisions, enforcement, rail, tram
  and road schemes, new schools and admissions dates. No crime, sport, politics rows, car or motoring news.

## Finding stories
- Spot them in the BBC local feeds (feeds.bbci.co.uk/news/england/<stoke_and_staffordshire | birmingham_and_black_country |
  coventry_and_warwickshire | shropshire | hereford_and_worcester>/rss.xml), Place Midlands, council and GOV.UK news pages.
- Then open the primary source (council, GOV.UK, Network Rail, combined authority) and take every figure and date from a page
  you have read. Where two sources disagree, use the cautious figure or leave it out.

## Writing
- Format: copy articles/hanley-piccadilly-timber-windows-enforcement-notice.json. `"kind": "local"`, 2 to 4 sections, 250 to 450
  words, up to 3 key_facts, 3 to 5 related links, 2 or more sources with dates. Check with `node tools/validate.mjs`.
- Our own words only. Never copy sentences, and never use a publisher's photo (leave `image` out: the page picks a photo not used before from photos.json). Every week run `node tools/photos.mjs`; when it says ADD MORE, look at and add at least 15 new UK photos as GUIDES.md describes, in the same push.
- Say plainly what is decided and what is only proposed. Give the next date if there is one.
- End with a section on what it means for people who own, sell or buy nearby, with links to that town's pages
  (/house-prices/<town>, /estate-agents-<town>, a matching guide). No promises about prices.
- House rules in GUIDES.md section 3 apply (write as "we", no other agents named, "around mid 2027" for the first auction,
  fees including VAT, no "honest/genuinely", "Staffordshire and the Midlands").

## Publishing
Add the file, put `{"slug", "updated"}` at the front of "articles" in index.json, `"publish_now": true`, push to main.
Aim for three or four a week. Correct a story that moves on by editing it and bumping its `updated` stamp.
