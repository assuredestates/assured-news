# Assured Estates weekly property news

Editions for https://assuredestates.co.uk/news.

- `index.json` lists every edition with an `updated` stamp.
- `editions/<week-ending>.json` holds one edition.

The website checks `index.json` every hour. A new edition is emailed to the office for review and goes live at its `publish_at` time unless it is put on hold. To correct an edition, edit its file and change its `updated` stamp in `index.json`.
