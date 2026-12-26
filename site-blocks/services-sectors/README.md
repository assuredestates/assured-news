# Services, sectors and sustainability (ESG)

Pages: `/consultancy` (property consultancy; also a link after Developers in the Commercial menu and phone menu), `/services` (every service, linking to the existing pages), `/sectors` (property types we sell), `/sustainability`
(ESG; `/esg` redirects there). Words are in `src/pages.mjs`, styles in `src/ss.css`, Worker code in `src/block.js`.

`node build.mjs` writes `dist/services-sectors-block.js`. It goes at the very END of the main Worker script, after the last
line-start `export default ` has been changed to `const SS_INNER = `. Off switch: `SS_ON`.

The pages use the final /contact page as their frame (header, footer, scripts) and replace what sits between
`<div id="rb-page">` and the Turnstile script. If /contact changes so those marks are missing, the block serves the old 404.
It also adds "Our services" and "Sustainability (ESG)" to the Contact menu (after "Our 12 promises"), the phone menu and the
footer Resources list, and the three pages to /sitemap.xml.

Wording rules: only services we really offer; no track record or "specialist" claims; no carbon claims; never name rivals;
farmland card links to /farms-and-land (live since 25 Dec 2026).

## Site map link and /areas "more towns" (26 Dec 2026)
- Footer legal row gets "Site map" (/site-map) after "Company information" (SS_MARKS).
- /areas gets a section "Estate agents in more towns" (id more-towns) before its closing valuation section, linking the 23 newer /estate-agents-* pages (AREA_GROUPS in build.mjs). Off switch: AREAS_ON=0 at build.
