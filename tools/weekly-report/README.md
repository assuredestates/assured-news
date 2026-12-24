# The Midlands Property Report (weekly)

A ten-page PDF that people download with the "Market report" button in the website header. It is **separate from the news**:
no article, nothing in the root `index.json`. The site serves the first entry of `reports/index.json` whose `from` time has passed, at
`/market-report.pdf` (code: `site-blocks/report-button/block.js`). Changes on `main` show within about ten minutes.

## Each week

1. Look up all 41 postcodes (listed in `report.mjs`) with the `get-demand` data tool (project memory says which): homes for sale, under offer, sales a month.
   At most 10 at a time, about 30 seconds apart. Check each against the percentage the tool gives. Never guess or reuse a figure.
2. Read Rightmove's current mortgage rates page. Each rate is `[now, change in a week, change in a year]`; `date` is the page's date.
3. Copy last week's input in `/mnt/project-files/weekly-market-report/data/` to `<date>.json`, put in the new figures and write the words
   afresh. The inputs are never put in this public repository (the data licence); only our own town totals are.
4. The words. Region first: the headline is about **all eight towns**, never one town. One finding per headline, few words, in
   the way The Economist or Forbes would put it. Fields: `cover` (Unsplash photo id: a British street, no famous landmark), `headline`,
   `summary`, `headings`, `takeaways` (3), `price_call` (figure, sentence), `selling` (5 tips), `caption`, `hashtags`, `sources`. `{gap}`
   becomes the extra monthly mortgage cost. **Check every claim in the words against the figures**: headings such as "up in five towns out of
   eight" are typed, not worked out. House rules: GUIDES.md section 3.
5. `node tools/weekly-report/report.mjs <week.json> /mnt/project-files/weekly-market-report/<date>` makes the PDF, five social pictures
   (1080x1350), `caption.txt` and `site-data/weekly/<date>.json`. Look at every page and picture. It prints a line if a page is too tall.
6. Copy the PDF to `reports/`, add it at the **top** of `reports/index.json` with `from` = the time it should go public, and merge to `main`.

Sold prices come from `site-data/reports/town/` (HM Land Registry, updated monthly) and the base rate from `site-data/rates/boe.json`.
"Up in a week" lines appear when there are totals from 5 to 9 days earlier. A published report is a dated record: only correct mistakes.

Never name the listings data supplier in the report, pictures, caption or this repository (Thanby, 24 Dec 2026). Their terms do not ask for credit, but
the figures must not be presented as our own data, so the source line says "online property listings". Keep the Land Registry and Rightmove credits.
