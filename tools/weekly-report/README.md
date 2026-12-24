# Weekly market report

One report a week at /news/midlands-property-market-report-<day>-<month>-<year>.
Written on Thursdays, emailed to the office with Publish now / Hold, live by itself on Friday at 07:00.

1. Copy last week's file in `/mnt/project-files/weekly-market-report/data/` to `<today>.json`. These input files stay OUT of
   this public repo: the PropertyData licence does not allow its figures to be republished as a dataset.
2. `postcodes`: for each postcode in `TOWNS` (weekly.py), PropertyData get-demand gives
   `[total_for_sale, total_sstc, average_sales_per_month]`. 41 lookups, 1 credit each, at most 12 every 30 seconds.
   Never reuse last week's number for a postcode that failed: try it again. Check each one against `sstc_percentage`.
3. `mortgage`: `[average, weekly change, yearly change]` from the Rightmove page linked in weekly.py, with the date it shows.
4. `focus`: the next town in this order, then start again: newcastle-under-lyme, lichfield, telford, sutton-coldfield, tamworth,
   dudley, cannock, burton-upon-trent, shrewsbury, nuneaton, rugby, leamington-spa, worcester, redditch.
5. Write the words afresh each week, in the style the owner asked for on 24 Dec 2026 ("engaging, not many words", "think of
   how Economist or Forbes post"): one idea per section, a headline that states the finding, a dry wit, no filler.
   The whole report stays under about 330 words. Fields: `headline` (the title), `summary` (two short sentences), `headings` (towns, speed,
   postcodes, mortgages, focus, selling; `{gap}` is filled in), `mortgage_text`, `focus_note`, `selling` (three tips), `contrast`
   (two postcodes that differ, for a social picture), `caption`, `hashtags`, `sources`. Every claim must be true of the figures:
   we follow eight towns, so never "the Midlands' best". GUIDES.md section 3 applies. Auctions: "our first auction is around mid 2027".
6. `python3 tools/weekly-report/weekly.py <file> --publish`, then `node tools/validate.mjs articles/<slug>.json`.
7. `node tools/weekly-report/pack.mjs <file> /mnt/project-files/weekly-market-report/<date>` makes the one-page PDF, five social
   pictures (1080x1350) and caption.txt. Look at every picture and the PDF before sending them.
8. Copy the PDF to `reports/<slug>.pdf` in this repository, in the same pull request as the article. The site's header button
   (/news/market-report.pdf) and the report page serve it from there once the report is published.

The charts are drawn by the news site from `bars` and `stats` in the article; each also carries a plain list or sentence saying the same.
The script compares with last week's totals in `site-data/weekly/` when they are 5 to 9 days old. Those files hold only our own
town totals. A published report is a dated record: do not update its figures later, only correct mistakes.
