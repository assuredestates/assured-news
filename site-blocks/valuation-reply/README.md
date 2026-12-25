# Valuation reply (25 Dec 2026, NOT live)

Instant thank-you email to everyone who sends a valuation or auction appraisal form (form=seller on /register/submit).
Skips lettings enquiries and the first step of /instant-valuation; one email per address per day; sent through the
Apps Script "mail" action (RG_SCRIPT / RG_KEY already in the main Worker). Off switch: VR_ON = false.

Going live: insert src/block.js into the main Worker just before "Colours 12" (which must stay last so the email is
recoloured too), renaming the line-start `export default ` of the block before it to `const VR_INNER = ` and pointing
the next block's inner constant at this block. Fetch the live script first.

Test: `node harness/test.mjs` (who gets an email, escaping, banned wording; writes preview/).
