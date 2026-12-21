# Monthly email block (main Worker "site-contact-details")

Adds the optional monthly house price tick box to the website's enquiry forms,
the privacy line, and the three small routes the monthly email needs. The list
itself, the confirm/unsubscribe pages and the monthly run live in the
assured-reports Worker (`reports-worker/src/mlist.js`, `mlpages.js`, `monthly.js`).

What it does on the main site:

- Unticked box "Email me a monthly update on house prices in my area (optional).
  One email a month, unsubscribe any time." on the Growth enquiry form (most
  pages), /sell, /probate-property-auction (plain page and bundler template),
  /instant-valuation and /fees. /register, /contact and /account/create keep
  their own existing box.
- A small script (ME_SHIM) adds the tick to the form data, because the forms
  build their FormData by hand.
- /privacy: the consent line also names the monthly house price update.
- POST /register/submit: when the box is ticked and the form went through, the
  person is added to the list (signed call to REPORTS /house-prices/ml/add) with
  the form, time and wording id. No tick, nothing added.
- POST /register/monthly: the sign-up box on the house price pages (Turnstile,
  honeypot). Sends a confirm email; nobody is on the list until they press it.
- POST /__ml/send: signed relay from assured-reports to the Apps Script "mail"
  action. Anything unsigned, old or forged gets 403.

## Wiring

The script's last block holds the only line-start `export default `. Rename that
one line's `export default ` to `const ME_INNER = ` (use lastIndexOf on
"\nexport default ", the script has other "export default" text inside strings),
then append `src/block.js`. Parse check as in website-worker-deploy.md.

Needs the existing bindings/secrets: REPORTS (service), PROPERTYDATA_KEY (signing
key, shared with assured-reports), RG_SCRIPT, RG_KEY, RG_TS_SECRET.

## Off switch

`const ME_ON = false;` and redeploy. Pages and routes go back to exactly what
the inner Worker returns.

## Test

    node harness/run-block.mjs /tmp/live

`/tmp/live` holds saved copies of the live pages (page_home.html, pagesell.html,
pagefees.html, ...). The harness runs the block against them with a fake inner
Worker, a fake REPORTS running the real list code, and mocked Turnstile and
Apps Script. It prints "all passed" at the end.

End to end, both Workers together (the real house price Worker and this block, wired like the SITE and REPORTS
bindings, fake KV, the repository's data files, mocked Turnstile and Apps Script; nothing leaves the machine):

    node harness/e2e.mjs /tmp/live          # needs pageglossary.html and page_home.html
    E2E_DUMP=/tmp/e2e node harness/e2e.mjs /tmp/live   # also keeps every page and email it made

It walks the whole journey: box on the report pages, tick on a form, sign-up with confirm, the office preview,
Send, nothing before Tuesday 10am, one email each, Change my area, Unsubscribe, a forged send refused.
