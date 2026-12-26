# Page lift (parts B and C): brief for the builders

Assured Estates (assuredestates.co.uk) is a new estate agency + online property auction house for Staffordshire and the
Midlands. The owner (call them "the owner", never by name, they/them) reviewed a ranked list on 22 Dec 2026 and picked
"All of A, B and C". A (wrong facts) is already built: `site-blocks/facts-fix` (FF). You build part of **B** (make the weak
pages engaging) or **C** (more enquiries from phones). **Nothing goes live from you**: you build, test and make
before/after pictures. The owner sees the pictures and says yes before anything is published.

Full review notes with the evidence for every item: `/mnt/project-files/website-next-dec22/findings.md` (search it for
your pages). Existing pictures of the weak pages: `/mnt/project-files/website-next-dec22/engaging/`.

## How the site is served (read before you design anything)

- Main site = one Cloudflare Worker ("site-contact-details") built from stacked "blocks"; each new block wraps the one
  before and post-processes the final HTML. Your main-site work is a **part file** for a new last block "Page lift":
  `site-blocks/page-lift/parts/<your-part>.js`. Plain JavaScript, no import/export. It must:
  - define functions/constants prefixed with your part name (e.g. `plAx…`, `PL_AX_…`) so parts never clash;
  - register an HTML transform: `PL_PARTS.push(function plAxRun(path, html) { … return html; });` It gets every
    main-site HTML page (status 200) **after** the FF rules ran, and returns the new HTML (return it unchanged when the
    path is not yours). String work only (regex/indexOf), no DOM library. Must be idempotent (running twice = once),
    fast (a few ms on a 1 MB page), and must never throw (wrap risky bits; on doubt return the input).
  - optional static files: `PL_ASSETS["/_pl/<name>.css"] = ["text/css; charset=utf-8", "…"]` (served by the block).
    Inline `<style>`/`<script>` in the page is fine too. Keep added weight small.
- `node site-blocks/page-lift/tools/preview.js <path> <width> <out.png> [full|top|text=<visible text>]` renders the
  live page with FF + all parts applied (BEFORE=1 = FF only; ONLY=<part> = just yours). It prints overflow
  (scrollWidth vs clientWidth) and page JS errors. Use widths 1440 (computer) and 390 (iPhone).
- Some pages are "bundler" pages whose content also sits in an escaped JSON template inside the HTML (quotes `\"`,
  `</` written `<\u002F`): /fees, /sell, /probate-property-auction, /property-auction-solihull,
  /lot-14-32-lode-lane-solihull. Avoid them unless your item needs them; if you must, change both copies.
- Other Workers own: /market-reports, /house-prices/*, /estate-agent-fees-<town>, /sell-my-house-fast-<town>,
  /house-valuation-<town> (reports Worker, source `reports-worker/src/`, see `reports-worker/README.md`: `npm test`,
  `node dev/build.mjs <shell.html> <outdir> --base` previews every page as local HTML); /auctions/* (auction platform,
  copy in `/mnt/project-files/auction-platform/`); /account/* (accounts Worker); /news (news Worker); /properties
  (listings Worker). Those Workers take the site header/footer from the main Worker.
- Another thread will add a "Privacy and cookie fixes" block on top later: do NOT touch form small print, consent
  ticks, the chat loader, Google Fonts links, /privacy, /cookies or /complaints.

## Look and feel (match the live site)

Square corners (border-radius 0), navy/graphite palette (#1E2328 dark, #2F4558 navy, #56606A grey text, #D8DDE2 /
#DDE2E7 lines, #F6F8FA / #EEF1F4 light panels, white), headings in the serif "Gilda Display", body Inter. WhatsApp
items stay WhatsApp green (#25D366). Calm, premium, uncluttered (think a good London agency, not a discount site).
Photos: real UK street/house photos from images.unsplash.com (`?auto=format&fit=crop&w=…&q=70`), never with a credit
or caption under them, never AI-looking, never a label like "Illustrative image" or "AI". Check every Unsplash photo
you use actually loads and shows what you claim (open it). No new web fonts, no external scripts, no tracking.

## Wording rules (break none of these)

- Area: "Staffordshire and the Midlands". Write as "we". Never name the owner. Never name, criticise or link to rival
  agents or auction houses (generic "a typical high-street agent" is fine).
- All our fees INCLUDE VAT; never write "+ VAT". Estate agency: homes 1.2%, no sale no fee; commercial 2.4%
  (minimum £6,000); withdrawal fee £360 if the seller withdraws in the 12-week agreement; buyer ID check £60.
  Auction sellers: £350 entry fee (none if the home is already with our estate agency); traditional 1.5% (minimum
  £2,100); conditional 0% commission. Auction buyers: traditional flat £2,400 buyer fee; conditional 3.6% reservation
  fee (minimum £6,000); £235 admin fee for every buyer. Legal pack: always the seller's own solicitor's job (never
  "legal pack included"). Do not add EPC or "No sale, no fee" caveat wording (open questions to the owner).
- First auction: "around mid 2027" (exact words). Auctions are TIMED ONLINE only: never "auction room", live
  auctioneer, phone or proxy bidding.
- Never: "we've sold / we have sold / Sold by Assured Estates" (say "Homes that have sold", "sold for £X");
  "honest/genuinely"; "no tie-in"; "buyers pay nothing"; "no referral fees"; "we reply" / "a real person replies"
  (point to "Call 0121 815 0208" and a green "WhatsApp us" button instead); "combined 20 years" (it is "between us
  we have over 50 years of experience"). Valuations: "within 72 hours". Call-backs can say "one working day".
- No claims of a track record we do not have (no auctions held yet; no review stars; no "hundreds of sales").
- Phone 0121 815 0208 (tel:+441218150208), WhatsApp https://wa.me/441218150208, email enquiries@assuredestates.co.uk.
- Open 8am to 6pm, Monday to Saturday.

## Rules for you

- Never submit a real form on the live site (enquiries reach the owner). Never deploy, never publish, never push to
  any git remote, never commit. Work only in the files your task names. Do not edit `site-blocks/facts-fix`.
- Pace requests to the live site (it is fine to load pages; do not hammer it in tight loops).
- Pictures for the owner: save PNGs (deviceScaleFactor 2 via DSF=2 for the ones the owner will see) into the folder
  your task names, named `<page>-<computer|iphone>-<before|after>.png`. For long pages crop to the part you changed
  (a full-page phone shot of a 20,000 px page is useless): use mode `text=…` or crop with Python PIL. Add one
  side-by-side `<page>-compare.png` per page (before left, after right) where helpful.
- `/mnt/project-files` is a network mount: write with a trailing slash path, re-read a file ~10 s after writing if
  something else depends on it, never search the whole folder.
