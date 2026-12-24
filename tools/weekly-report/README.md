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
5. Write `summary`, `mortgage_text`, `focus_text`, `selling` and `sources` afresh for the week. GUIDES.md section 3 applies.
   Auctions: "our first auction is around mid 2027".
6. `python3 tools/weekly-report/weekly.py <file> --publish`, then `node tools/validate.mjs articles/<slug>.json`.

The script compares with last week's totals in `site-data/weekly/` when they are 5 to 9 days old. Those files hold only our own
town totals. A published report is a dated record: do not update its figures later, only correct mistakes.
