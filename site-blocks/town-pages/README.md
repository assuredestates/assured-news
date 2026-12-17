# Town estate agency pages + tidy-ups (17 Dec 2026)

Block for the main Worker (site-contact-details). Sits after the auction area pages block and before the
"Next improvements" block.

- 12 pages /estate-agents-<town> (Newcastle-under-Lyme, Stafford, Lichfield, Tamworth, Burton upon Trent, Cannock,
  Dudley, West Bromwich, Sutton Coldfield, Nuneaton, Rugby, Leamington Spa), built with BJ_PAGES + bjBuild.
- Links: /areas "Towns we cover", town chips on the parent area pages, town auction pages point to their town page.
- /auctions wording: area named, "nationwide" removed.
- ATP_DESC: shorter descriptions (155 characters or less) for 75 pages.
- Wiring: `h = atpLinks(h, path);` after `h = aapLinks(h, path);` in nxHtml, and `xml = atpSitemap(xml);` after
  `xml = aapSitemap(xml);` in nxSitemap. Undo: remove the block and those two lines.
- test-build.mjs: local harness (needs the batch-one sources and the auction area pages block).
