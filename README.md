# Assured Estates property news and local guides

Content for https://assuredestates.co.uk/news.

- `index.json` lists every weekly edition (`editions`) and every local guide (`articles`), each with an `updated` stamp.
- `editions/<week-ending>.json` holds one weekly news edition (written on Mondays).
- `articles/<slug>.json` holds one local guide, shown at /news/<slug> (written weekly; see GUIDES.md and TOPICS.md).
- Local news (`"kind": "local"` in an article file) is shown at /news/local: see LOCAL-NEWS.md.
- `tools/validate.mjs` checks a guide the same way the website does: `node tools/validate.mjs articles/<slug>.json`.

The website checks `index.json` every hour. New items are emailed to the office for review and go live at their
`publish_at` time unless put on hold (a guide with `"auto_publish": false` waits for Publish now). To correct an item,
edit its file and change its `updated` stamp in `index.json`.

The weekly Midlands Property Report (PDF, separate from the news) is made by `tools/weekly-report/` and listed in `reports/index.json`; see its README.
