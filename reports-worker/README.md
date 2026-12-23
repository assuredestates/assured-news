# assured-reports

House price report pages for assuredestates.co.uk, served by their own small Cloudflare Worker (the same idea as
the `assured-news` Worker in `worker/`). It never changes the main site Worker.

| Address | What it is |
| --- | --- |
| `/market-reports` | Hub: every report, with a price chart and a card for each town and county, and the postcodes in one closed section |
| `/house-prices/<town>` | 20 town and county reports, for example `/house-prices/stoke-on-trent` |
| `/house-prices/<postcode>` | Postcode reports, for example `/house-prices/st4` (a postcode needs 20 sales in a year) |
| `/house-valuation-<town>` | 20 pages on how to find out what a home is worth, one per town and county |
| `/estate-agents-<place>` | Neighbourhood pages, for example `/estate-agents-hanley` (the places in `tools/sold-prices/places.json`) |
| `/probate-valuation` | Probate valuations for executors |
| `/house-prices/sitemap.xml` | Sitemap of all of the above |

The main site has its own town pages at `/estate-agents-<town>`. Only the places listed in `index.json` are
answered here; every other address of that kind is passed to the main site untouched, and each neighbourhood page
has its own route (`assuredestates.co.uk/estate-agents-hanley*`), so the town pages never pass through this Worker.

### Neighbourhood pages

`tools/sold-prices/places.json` holds one entry per place: its name, the town or county it sits under, the
postcode district it is counted from, and the wording shown on the page (`covers` says exactly which postcodes
are counted, `about` is two short paragraphs). A place that shares its district with another (Burslem and Tunstall
are both ST6) lists the postcode sectors that make it up: `"sectors": {"ST6": "56"}` means ST6 5 and ST6 6. The
sectors were chosen from the streets and localities in HM Land Registry's records; check them the same way before
adding a place. `reports.py` writes `site-data/reports/place/<slug>.json`, so a wording change needs no new
Worker version, only a merge to `main`. A new place also needs its route added in the Cloudflare dashboard.

The tax figures on `/probate-valuation` are written into `src/render.js` with the date they were checked
(`PROBATE_CHECKED`). Check them against GOV.UK before moving that date.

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
`assured-reports` Worker in the Cloudflare dashboard: its routes go with it and the addresses fall back to
the main site.

Since December 2026 the Worker is published from one bundled file instead: `npm run bundle` writes
`dist/assured-reports.js`, which is pasted into the Worker's editor in the Cloudflare dashboard. Routes, the KV
store and the secrets are set in the dashboard; `wrangler.toml` lists them for reference.
