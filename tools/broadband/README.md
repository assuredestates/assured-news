# Broadband by postcode (Ofcom Connected Nations)

The data service's broadband box, postcode checker and "at a glance" tile read Ofcom's postcode-level fixed broadband
coverage, stored in the data service's KV namespace (binding `AD`) as one key, `bbpc:all`. Nothing from this file is
kept in this repository.

- Source: Ofcom Connected Nations, "Fixed broadband coverage" download (postcode files), Open Government Licence.
  The December 2026 release gives coverage at July 2026 (`202607-fixed-broadband-coverage.zip`, then
  `202607_fixed_postcode_coverage_r1.zip`, then `postcode_files/202607_fixed_pc_coverage_r1_<AREA>.csv`).
- Areas we keep: every postcode district we cover (the districts in `site-data/reports/index.json`): B, CV, CW3,
  DE13 to DE15, DY, ST, SY, TF, WR, WS and WV districts in those lists. About 137,000 postcodes.
- Per postcode, five whole numbers (per cent of premises): gigabit, 300 Mbit/s or more, 100 Mbit/s or more,
  superfast (30 Mbit/s or more), and unable to get a decent (10 Mbit/s) service. Columns in the CSV:
  "Gigabit availability", "UFBB availability (% premises)" (300), "UFBB (100Mbit/s) availability",
  "SFBB availability", "% of premises unable to receive 10Mbit/s".
- Stored value: base64 of gzip of the JSON
  `{"v":"2026-07","pub":"2026-12-01","d":{"B1":{"1AY":[100,100,100,100,0],...},...}}`
  (no spaces; `src/bbpc.js` cuts one district out of the text, so keep that shape).
- The first lookup of each district saves it as its own key `bbpc:<district>` (no expiry).

## Yearly refresh (each December)

1. Ofcom only serves its downloads to ordinary browsers, so download the new zip in a browser.
2. Read the postcode CSVs for our areas in the browser (for example with a small script using a zip library), build
   the JSON above with the new `v` (coverage month) and `pub` (publication date), gzip it, base64 it.
3. In the Cloudflare dashboard, KV, the data service's namespace: replace the value of `bbpc:all`, and delete every
   `bbpc:<district>` key so the new figures are cut out again.
4. Update the source line in `site.browser.js` (`BB_SRC`: release name and coverage month).
