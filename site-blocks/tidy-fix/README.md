# Tidy fix (TF_), 26 Dec 2026

Outermost block for the main Worker (site-contact-details), from the whole-site check in thread "Find and fix bugs across the site".

- Wiring: the old last line-start `export default ` becomes `const TF_PREV = `, then block.js is appended (it holds the only `export default`).
- Wording swaps on /consultancy, /services, /sectors, /farms-and-land, /virtual-staging, /which-route only ("honestly" filler, consultancy areaServed). Off switch TF_ON.
- Same deploy, plain text swaps in the live script (each found once): `.vc{padding:8px 0 56px}` -> `.vc{padding-top:8px;padding-bottom:56px}` (gives /valuation and /virtual-staging their side margins back on phones); "planned for late June 2027" -> "planned for around mid 2027" (/farms-and-land).
