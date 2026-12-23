# /lettings page (draft, not live)

`lettings-main.html` is the content of the page's `<main>`. It uses the `aec-` classes and CSS of the /contact page,
so the main Worker block can serve it inside that page's frame.

Head for the page:
- title: Letting Agents in Staffordshire and the Midlands: Launching Soon | Assured Estates
- description: Lettings and property management for landlords in Stoke-on-Trent, Birmingham, Staffordshire and the Midlands, launching soon. See our fees and register your interest.
- canonical: https://assuredestates.co.uk/lettings
- robots: index, follow. In the sitemap. NOT linked from the header menus or footer.
- FAQPage JSON-LD built from the `<details>` questions on the page.

Rules: the service has not opened, so nothing on the page may say we let or manage property now.
Fees (chosen 23 Dec 2026, including VAT): full management 16.8% (minimum £84 a month), rent collection 12%
(minimum £60 a month), set-up £594, tenant find 4.8 weeks' rent, repairs 12% on the invoice, reduced rates for portfolios.
The interest form still needs wiring to /register/submit before go-live.

## State, 23 December 2026 (evening)

- `guides/*.json`: 23 landlord guides. Each slug must also be in `GROUPS` in `build.mjs`, or the build stops.
- `towns.json`: 11 town pages at `/lettings/letting-agents-<slug>`, with ONS rents (November 2026) and house prices (October 2026). Update every town, `REGION` and the month wording in `build.mjs` together when ONS publishes new figures.
- `node build.mjs` writes `dist/lettings-block.js`, which replaces the previous Lettings block at the end of the main Worker script.
- No other page on the site may link to `/lettings`. The sitemap is the only exception.
