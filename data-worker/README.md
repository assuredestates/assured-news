# Live data for the website (Worker "assured-data")

Four public data sources, added to assuredestates.co.uk in December 2026 (thread "Add more APIs to the site"):

| Part (AD_ON name) | What visitors see | Where | Source | Key |
|---|---|---|---|---|
| `rates` | Bank of England base rate, next decision date, typical 2- and 5-year fixed mortgage rates; the mortgage calculator starts at the typical 5-year rate | /calculators (mortgage), mortgage calculator under each home for sale, /news front page and weekly editions that talk about rates | Bank of England database (IUDBEDR, IUMBV34, IUMBV42) | none |
| `address` | Address suggestions while typing; picking one fills the address and postcode | every form with an address box (`name="address"`) and the instant valuation | Ideal Postcodes (Royal Mail PAF) | `IDEAL_KEY` |
| `epc` | The home's energy rating, certificate date and expiry, potential rating, floor area, link to the certificate | instant valuation answer | Energy Performance of Buildings Register (MHCLG) | `EPC_TOKEN` |
| `street` | Counts of energy ratings A to G on the street (no addresses) | street pages /house-prices/<district>/<street> | same register | `EPC_TOKEN` |
| `broadband` | Share of homes that can get gigabit, ultrafast and superfast broadband, typical top speed | town pages /estate-agents-<town>, neighbourhood pages, postcode reports /house-prices/<district> | Ofcom Connected Nations broadband API | `OFCOM_KEY` |

How it fits together: the main site Worker's "Data hook" block (`site-blocks/data-hook/`) adds
`<script src="/ae-data/site.js" defer>` to every page. This Worker serves that script and the `/ae-data/*` answers
it asks for (see the top of `src/index.js`). The script only adds to a page; if an answer is missing it adds nothing.

Switching parts on and off: the plain variable `AD_ON` (Worker > Settings > Variables and secrets), e.g.
`rates,address,epc,street,broadband`. Empty = nothing shows. `?ae-try=1` on any page address shows every part in that
browser tab (`?ae-try=0` stops it), for checking before switching a part on.

Keys are Worker secrets, set in the Cloudflare dashboard by the owner, never in this repository (it is public).

Licences and data rules:
- EPC: everything but the address fields is Open Government Licence. Address fields may only be used for purposes
  about energy performance. We show a visitor their own home's certificate when they ask and keep nothing; street
  pages only show counts.
- Ofcom: predicted speeds; we keep totals per postcode district (90 days) in KV, never per address.
- Ideal Postcodes: suggestions are free; each picked address costs one lookup (20 a day per visitor at most).
- Bank of England: figures refreshed at most every 6 hours; if the Bank's site cannot be reached, the last figures are
  used for up to 45 days, then nothing is shown rather than an old rate.

Build and test:

    node build.mjs                                  # dist/assured-data.js (paste this into the Cloudflare editor)
    node --test test/*.test.mjs                     # made-up figures only
    node harness/preview.mjs <folder> [part]        # pictures on the real live pages with example figures;
                                                    # forms are answered locally, nothing is sent

Set-up in Cloudflare (once): create KV namespace "assured-data" and bind it as `AD`; create the Worker
"assured-data" and paste `dist/assured-data.js`; add the routes `assuredestates.co.uk/ae-data/*` and
`www.assuredestates.co.uk/ae-data/*`; add the plain variables `AD_ON` and `DATA_URL` (see `wrangler.toml`) and the
three secrets.
