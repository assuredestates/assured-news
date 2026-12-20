# assured-reports

House price report pages for assuredestates.co.uk, served by their own small Cloudflare Worker (the same idea as
the `assured-news` Worker in `worker/`). It never changes the main site Worker.

| Address | What it is |
| --- | --- |
| `/market-reports` | Hub: every report, with a table of towns and a list of postcodes |
| `/house-prices/<town>` | 20 town and county reports, for example `/house-prices/stoke-on-trent` |
| `/house-prices/<postcode>` | Postcode reports, for example `/house-prices/st4` (a postcode needs 20 sales in a year) |
| `/house-prices/sitemap.xml` | Sitemap of all of the above |

## How it fits together

1. `tools/sold-prices/build.py` downloads HM Land Registry Price Paid Data into `site-data/sold/` (monthly GitHub Action).
2. `tools/sold-prices/reports.py` turns that into small ready-to-show files in `site-data/reports/`
   (`index.json`, `town/<slug>.json`, `district/<D>.json`). The same Action runs it straight after step 1.
3. The Worker (`src/index.js`) reads those files from GitHub (`main` branch), builds the page with `src/render.js`,
   and wraps it in the live site's own header and footer, fetched from the main Worker through the `SITE` service
   binding. A restyle of the main site therefore carries over without touching this Worker.

Figures are medians ("middle price") of standard sales (category A) of houses and flats. Every page carries the
Open Government Licence attribution line, which the licence requires.

## Working on it

```sh
cd reports-worker
npm test                                         # renders all pages from the real figures and checks them
curl -s https://assuredestates.co.uk/glossary -o /tmp/shell.html
node dev/build.mjs /tmp/shell.html /tmp/reports-preview --base   # every page as a plain HTML file to look at
```

`src/render.js` has no network code, so the tests and the preview use exactly what the Worker serves.

## Publishing

Copy `wrangler.toml`, `publish.sh` and `src/` to `~/Pictures/assured-reports/` on the Mac that is logged in to
Cloudflare with wrangler, then run `sh ~/Pictures/assured-reports/publish.sh`. The figures must be on the `main`
branch first, because that is where the live Worker reads them from. To take the pages down again, delete the
`assured-reports` Worker in the Cloudflare dashboard: its four routes go with it and the addresses fall back to
the main site.
