# Weekly local guides: how they are written

One new local guide (SEO article) a week, published on assuredestates.co.uk/news/<slug> and listed on /news and /news/guides.
Each guide targets one real Google search that the site is close to ranking for, and answers it better than anything else.
Quality over volume: Google demotes thin, repetitive AI pages, so every guide must hold real local facts, sourced.

## 1. Pick the search
1. Google Search Console (Domain property sc-domain:assuredestates.co.uk, signed in on thanby's Chrome as admin@):
   Performance, last 28 days, Queries. Good targets: impressions > 0, average position 8 to 50, and a clear selling
   intent in our area (Staffordshire, Stoke-on-Trent, Birmingham, the Black Country, Solihull, Coventry, Warwickshire).
2. If Chrome or Search Console can't be reached, take the next `todo` line in TOPICS.md.
3. Check the site's own pages first (https://assuredestates.co.uk/sitemap.xml and /news/sitemap.xml). Never write a
   second page for a search an existing page already targets; pick a local or more specific angle instead.

## 2. Write it
- Format: copy articles/sell-house-fast-stoke-on-trent.json. Check with `node tools/validate.mjs articles/<slug>.json`.
- Slug: the search in plain words, e.g. `wolverhampton-house-prices`. Title: the question or task the searcher has.
- 900 to 1,500 words in sections; one table where a comparison helps; 3 to 5 FAQs; 4 to 6 related links; 3+ sources.
- Local substance in every guide: UK House Price Index figures for the area (GOV.UK release pages), local rules
  (council pages: Article 4, licensing, conservation areas), what buyers' solicitors check there, real timings.
- Open every source page and copy figures exactly, with the month they cover. No figures from memory.
- Internal links: the area page (/estate-agents-<town>), 2 to 4 relevant /guides/ pages, /fees or /sell, /calculators.
- Image: a REAL photo of that exact town (thanby, 17 Dec 2026: no made-up pictures, no photos of other places, and NO
  photo credits or references anywhere on the page). Use the town's photo from TP_PHOTOS in
  site-blocks/town-photos/town-photos-block.js: "url": "https://images.unsplash.com/photo-<id>?w=1600&q=75&auto=format&fit=crop",
  "alt": the alt there. Do not add a "Photo:" source. A new photo must be free with no credit needed (Unsplash License,
  images.unsplash.com, not Unsplash+), show the place (its Unsplash page's location line), and be looked at.
  If the town has none, leave image out. Never use assured-media pictures.
- The page never repeats a photo: if the one in "image" is already used by an older item, or there is none, it takes an unused
  one from photos.json. Run `node tools/photos.mjs` after adding anything. To add photos, put their ids at the END of a list in
  photos.json (never remove or reorder ids, or photos on older pages change). UK homes and streets, same licence rule as above.

## 3. House rules (thanby's)
- Write as "we". Never use the owner's name. Don't use the "three landlords" founding line.
- Never name or criticise other estate agents, auctioneers or quick-sale companies; describe them generically.
- Sales are open now. Lettings and property management are "opening soon", never "open", until the owner confirms the redress
  scheme and client money protection are in place (28 Dec 2026). Link to /lettings. Auctions are "launching soon".
- Fees: homes 1.2% including VAT, only when you sell, nothing upfront. Sellers sign a 12-week sole agency agreement with
  two weeks' notice after it, and a £360 withdrawal fee if they take the home off the market within the 12 weeks. Never write
  "no tie-in" or "no withdrawal fee". Portals: "we use the major property portals, including Rightmove, Zoopla,
  PrimeLocation, OnTheMarket and Home.co.uk" (never "listed on all of them" or "included in the fee"). Viewings:
  accompanied by us, or the seller shows buyers round. Commercial 2.4%, minimum £6,000, paid on completion.
  Auction fees are being changed (Dec 2026): quote them only as https://assuredestates.co.uk/fees shows them. Buyer ID
  checks £60 per purchase. Our fees are always shown INCLUDING VAT, with no "+ VAT" after them (22 Dec 2026: the
  advertising rules say fees quoted to home sellers and buyers must include VAT). Worked examples give the total, e.g.
  "£2,592 on a £216,000 sale". Other firms' fees and solicitors' costs may still say "+ VAT".
- No "best", "number one" or "only" claims. General information, not advice (the page adds the disclaimer).
- WhatsApp is our strength: buyers and sellers can message us on 0121 815 0208.

## 4. Publish
- Add articles/<slug>.json and put {"slug": "<slug>", "updated": "<now ISO>"} at the front of "articles" in index.json.
  Keep the "editions" list exactly as it is (the Monday news task owns it).
- Timing: thanby chose (12 Dec 2026) "Publish straight away", so set `"publish_now": true`. The site publishes it within
  the hour and then emails enquiries@ a "New guide live" note with Read it and Take it off the site buttons.
  (Other options the site supports: `publish_at` = live at that time after a review email; `"auto_publish": false` = waits for Publish now.)
- Commit and push to main. The website checks every hour at :23. When a guide goes live the site tells Bing at once (IndexNow) and
  updates /news/sitemap.xml for Google.
- Mark the topic `done` in TOPICS.md with the slug.

## 5. Keep older guides fresh
UK HPI is published monthly (mid-month, two months behind). When a guide's price figures are more than 3 months
old, refresh them from the newest release, bump its "updated" stamp in index.json, and say so in the run's reply.
