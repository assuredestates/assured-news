# Round 3 brief: bug fixes, livelier charts, fewer text-only pages (23 Dec 2026)

Assured Estates (assuredestates.co.uk) is a new estate agency + online property auction house for Staffordshire and the
Midlands. The owner (call them "the owner", never by name, they/them) asked on 23 Dec 2026, 01:14-01:16 UK:

- "make all the graphs engaging and exciting to look at"
- "does that make sense - i dont just want pages full of text" (agreed: KEEP the words, they matter for Google; break
  them up with real-data charts, figure cards, timelines and photos; build charts from real HTML/SVG text, never images,
  so search engines can still read every figure)
- "do a readthrough of the website to spot bugs and fix them" and "adn do general improvements where needed"

The readthrough is done. Its findings (with a verifier's verdict on each) are in
`/tmp/claude-0/-home-user/466603c0-6acc-5e66-b525-d2a69f032f02/scratchpad/rt-rows.json` (fields: area, i, real (true =
confirmed, false = refuted, null = not checked, usually ideas), reason, page, kind, severity, what, quote_or_evidence,
suggested_fix, width). Pictures and the chart inventory: `/mnt/project-files/website-next-dec22/readthrough/`
(charts/ has 74 pictures of the 31 charts; summaries in each area folder). Some findings were ALREADY fixed live at
01:48 UTC (e.g. /contact and /our-promise reply wording, /auction-terms date/order/"unconditional", registering-to-bid
"four ways", the footer overflow, the 404 phone menu). **Always re-check the live page before fixing anything.**

**Two kinds of change, kept apart:**
1. Plain bug fixes (wrong facts, typos, rule breaks, broken layout, broken logic) go live without pictures. They live in
   `site-blocks/facts-fix` (text) and `site-blocks/page-lift` (layout/behaviour), and in `reports-worker/src` and
   `articles/`.
2. Visual changes (chart redesigns, new visuals on text-heavy pages) are shown to the owner as before/after pictures and
   go live only after their yes. Main-site visuals live in the NEW block `site-blocks/chart-lift`; reports-page chart
   redesigns sit behind a switch in `reports-worker`.

## How the site is served

- Main site = one Cloudflare Worker ("site-contact-details") built from stacked "blocks"; each later block
  post-processes the HTML of the ones before. Order at the end of the script: ... "Facts fix" (FF) -> "Page lift" (PL)
  -> (new) "Chart lift" (CL). Every block transform gets each main-site HTML page (status 200; PL also 404) as a string.
- **FF text rules**: `site-blocks/facts-fix/src/rules.js` holds the live rules (do not edit it). Round 3 rules go in NEW
  files `site-blocks/facts-fix/src/more/<name>.js`, pasted after rules.js in alphabetical order. In them:
  `FF_RULES.push([/pattern/g, "replacement"], ...)` for site-wide swaps and
  `ffAddPage("/path", [[/pattern/g, "replacement"], ...])` for one page. Rules run on raw HTML including inline JSON
  page templates (bundler pages: /fees, /sell, /probate-property-auction, /property-auction-solihull,
  /lot-14-32-lode-lane-solihull have their content twice, once as HTML and once JSON-escaped: quotes `\"`, `</` as
  `<\u002F`), JSON-LD and meta tags. Patterns must be narrow (exact sentence fragments), idempotent (running twice =
  once: the replacement must never match the pattern again), never add a `"`, `\` or tag unless captured, and must not
  change text that `/ae-media.js` matches to swap photos (hero placeholder text). FF_Q matches an apostrophe in any form.
  Check: `node site-blocks/facts-fix/harness/apply.mjs /home/user/nxt/ff/pages /tmp/<you>-ffout /home/user/nxt/ff/paths.tsv`
  (saved copies of ~200 live pages; reports changed pages, idempotence, timing; the saved pages are from 22 Dec, so also
  test against fresh live HTML with curl) and `node site-blocks/facts-fix/build.mjs` (must build).
- **PL parts** (layout/behaviour bug fixes): plain JS files in `site-blocks/page-lift/parts/` (existing: layout.js,
  phone.js, ax-auction-pages.js: do not edit those). A part registers
  `PL_PARTS.push(function plXyzRun(path, html) { ...; return html; });` (prefix every name with your part's prefix),
  string work only, idempotent, fast, never throws (try/catch, return input on doubt). Inline `<style id=...>` /
  `<script>` are fine; static files via `PL_ASSETS["/_pl/<name>.js"] = ["text/javascript; charset=utf-8", "..."]`.
  CSS must beat the site's own rules: use the `html body:not(#a):not(#b)...` specificity trick as phone.js does.
- **CL parts** (visual changes, need the owner's yes): `site-blocks/chart-lift/parts/<name>.js`, same contract but
  `CL_PARTS.push(...)`, `CL_ASSETS["/_cl/<name>..."]`, prefix `cl<Name>`. Runs after PL.
- **Preview**: `node site-blocks/page-lift/tools/preview.js <path> <width> <out.png> [full|top|text=<visible text>]`
  loads the LIVE page and applies FF (+ src/more) and all PL and CL parts. Env: `BEFORE=1` = FF only; `CL=0` = no CL
  parts (use for "before" pictures of CL work); `CL_ONLY=<part>` = all PL parts + only that CL part; `ONLY=<part>` = only
  that PL part; `DSF=2` for pictures the owner sees; `H=<px>` viewport height; `EVAL='<js>'` runs JS in the page and
  prints the result. It prints overflow (scrollWidth vs clientWidth) and page JS errors. Widths: 1440 and 390.
  **Several builders work at once and every preview loads every part file: never leave a part or rule file that does
  not parse.** Edit a copy in your own scratch folder, `node --check` it, then copy it into place.
- Other Workers: `/market-reports`, `/house-prices/*`, `/estate-agent-fees-<town>`, `/sell-my-house-fast-<town>`,
  `/house-valuation-<town>`, `/list-my-house-*`, `/estate-agents-<neighbourhood>` (45) and similar = reports Worker
  (`reports-worker/`, see its README: `npm test`, `npm run -s bundle`, `node dev/build.mjs <shell.html> <outdir> --base`
  renders every page as local HTML; get the shell from the live site as the README says). /news = news Worker (content
  from `articles/*.json`, `editions/*.json`, `index.json` in this repo; templates are elsewhere, not yours).
  /auctions/* = auction platform, /account/* accounts, /properties listings, /local-data and /ae-data/* = data service:
  NOT yours (note them in your report instead). Header/footer come from the main Worker. If unsure which Worker serves
  a page, check `curl -sI` and the repo.
- Do NOT touch: form small print, consent ticks, the chat loader, font links, /privacy, /cookies, /complaints(.pdf),
  /bidder-code-of-conduct(.pdf) (other threads own them), footer social icons, /search-index.json, sitemap.

## Look (match the live site)

Square corners, graphite #1E2328 (dark), steel #2F4558, grey text #56606A, lines #D8DDE2/#DDE2E7, light panels
#F6F8FA/#EEF1F4, white. Headings "Fraunces" (serif), body "DM Sans" (the old names "Gilda Display"/"Inter" still map to
these). WhatsApp stays #25D366. Calm and premium, like a good London agency. Photos: real UK street/house photos from
images.unsplash.com (`?auto=format&fit=crop&w=...&q=70`), open each to check it loads and shows what you claim, never a
credit/caption, never AI-looking. No new fonts, external scripts or tracking.

## Chart system (validated, use exactly this)

- Categorical order (validated light and on #F6F8FA; never cycled): 1 steel blue `#2F6FA0` (on graphite panels
  `#4A88BC`), 2 copper `#C47A2A`, 3 teal `#1E9C86`, 4 violet `#8A5BB0`. "Us vs others": us = slot 1, others = neutral
  grey `#B8C2CC` (context grey is allowed). Sequential (magnitude): one hue, light to dark: `#D6E3EF #A9C4DD #77A2C8
  #4C80B0 #2F6FA0 #24557C`. Diverging (rise/fall): rise `#1E9C86`, fall `#C47A2A`, neutral midpoint `#D8DDE2`, always
  with a +/- sign and arrow text, never colour alone. Text is always in text inks (#1E2328 / #56606A), never series colour.
- Marks: bars <= 24px thick (thicker only for a single big hero bar), 4px rounded data-end and square baseline, 2px
  surface gap between touching segments, lines 2px, markers >= 8px with a 2px white ring, gridlines hairline #E4E7EA
  solid, reference lines 1.5px dashed in #56606A. One axis only (never dual axis). Price axes for change over time may
  start above zero if labelled; bars always start at zero. Label selectively (end values, the highlighted bar).
- Legend for 2+ series (plus direct labels where few). A hover/tap tooltip on marks for interactive charts; the
  numbers are also in real text (a caption sentence or a small table/list, can be visually compact), so nothing is
  colour-only and Google can read it.
- Motion: grow-in / count-up when the chart scrolls into view (IntersectionObserver), 500-800 ms ease-out, once; none
  at all under `prefers-reduced-motion: reduce`; the static HTML must already show final values (no empty charts if JS
  fails, no layout shift).
- Accessibility: `role="img"` + `aria-label` summarising the chart, or a real list/table; contrast >= 4.5:1 for text.
- "Exciting" here means bold, clear, alive: one strong headline number, a chart that makes the point at a glance,
  tasteful motion. Not clutter, not rainbow colours, not 3D, not gimmicks.

## Wording rules (break none)

- Area: "Staffordshire and the Midlands" (never "West Midlands" for our area; a real place name like "West Midlands
  county" in data is fine). Write as "we". Never name the owner. Never name, criticise or link to rival agents/auction
  houses (except the existing /fees comparison, which the owner allowed).
- Fees INCLUDE VAT, never "+ VAT". Agency 1.2% (no sale, no fee); commercial 2.4% (minimum £6,000); withdrawal fee
  £360 in the 12-week agreement; buyer ID check £60. Auction sellers: £350 entry fee (none if already with our agency),
  traditional 1.5% (minimum £2,100), conditional 0%. Auction buyers: traditional flat £2,400 buyer fee; conditional
  3.6% reservation fee (minimum £6,000); £235 admin fee every buyer. Proxy or phone bid by our team £115 a lot, only if
  the buyer wins (approved). Legal pack: always prepared by the seller's solicitor; the buyer repays its cost where the
  lot says so. Do NOT add or change EPC-cost or "No sale, no fee" caveat wording (open questions to the owner).
- First auction: "around mid 2027" (exact words). Auctions are TIMED ONLINE only: no auction room, no live auctioneer,
  no "hammer falls" (say "when bidding ends"). Phone/proxy bidding by our team IS offered (above).
- Valuations/appraisals: "within 72 hours". Call-backs and complaint replies may say "one working day".
- Never: "we've sold / we have sold / Sold by Assured Estates" (say "homes that have sold", "sold for £X");
  "honest/honestly/genuinely" as filler; "no tie-in"; "buyers pay nothing"; "no referral fees"; "we reply" / "a real
  person replies" (point to "Call 0121 815 0208" and the green "WhatsApp us" button); "combined 20 years" (it is
  "between us we have over 30 years of experience"). Viewings: accompanied by us OR shown by the seller.
- 12-week sole agency agreement then two weeks' notice (commercial: 26 weeks then four weeks). Portals: "We use the
  major property portals, including Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home.co.uk." (no count, not
  "included in the fee").
- No track-record claims (no auctions held yet; no reviews/stars; no "hundreds of sales"). Opening hours 8am-6pm Mon-Sat.
- Phone 0121 815 0208 (tel:+441218150208), WhatsApp https://wa.me/441218150208, email enquiries@assuredestates.co.uk.
- Legal pages (/terms-of-business, /auction-terms): fix only plain typos and dates; if two legal pages disagree on
  substance (e.g. reserve vs guide price), do NOT pick a side: report it as a question for the owner.

## Rules for every builder

- Never submit a real form on the live site; in Playwright abort every non-GET request. Never deploy, publish, commit
  or push. Work only in the files your task names. Pace requests to the live site.
- Pictures for the owner: PNG at DSF=2, saved where your task says, named `<page>-<computer|iphone>-<before|after>.png`,
  cropped to the part that changed (mode `text=...` or PIL), plus a side-by-side `<page>-compare.png` (before left,
  after right). Look at every picture you make before you report it.
- `/mnt/project-files` is a network mount: use paths with a trailing slash for folders, never search the whole folder.
- Report honestly: what you changed (file + rule/part), what you checked and how, what you could not fix and why, and
  anything owned by another Worker/thread.
