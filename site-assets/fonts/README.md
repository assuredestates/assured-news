# Fonts served from our own site (/fonts/ae/)

Since the privacy and cookie fixes of 22 December 2026, no page asks fonts.googleapis.com or fonts.gstatic.com for
fonts. The main site Worker block `site-blocks/privacy-ico` (part `src/google.js`) serves `/fonts/ae/site.css?v=1` (Gilda
Display + Inter), `/fonts/ae/rs.css?v=1` (DM Sans + Fraunces, the fonts of the Restyle block since 23 December 2026)
and the files below at `/fonts/ae/<file>`.

These are the exact files Google Fonts sends to Chrome (downloaded from the addresses in Google's stylesheet for
`family=Gilda+Display&family=Inter:wght@300;400;500;600;700&display=swap`, in Google's stylesheet for
`family=Fraunces:opsz,wght@9..144,300..600&family=DM+Sans:opsz,wght@9..40,300..700&display=swap` (variable fonts),
and the Montserrat addresses in the old header style), latin and latin-ext subsets only:

| File | Google address (fonts.gstatic.com/s/...) | SHA-256 |
|---|---|---|
| gilda-display-v20-latin.woff2 | gildadisplay/v20/t5tmIRoYMoaYG0WEOh7HwMeR3T7Pr7GEch8.woff2 | f65c1ccd9034f577bd966befb45920532ef59507d21e6e652e551a16b3455ac2 |
| gilda-display-v20-latin-ext.woff2 | gildadisplay/v20/t5tmIRoYMoaYG0WEOh7HwMeR3TDPr7GEch8jrg.woff2 | e271ff77b2e862a1dcaed2ab32462bb46e99cac8c517fbe06e02ab52d334ef09 |
| inter-v21-latin.woff2 | inter/v21/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw.woff2 | b7d69bafd0704aab5f420a560e89d7d1d9794670d298c0f9c643313cc15fbe38 |
| inter-v21-latin-ext.woff2 | inter/v21/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa25L7W0Q5n-wU.woff2 | 67278d9f80ca49fbd23c1be15a0e541eb8fd4480ef4b48a4594ee48cf181039b |
| montserrat-v31-latin.woff2 | montserrat/v31/JTUSjIg1_i6t8kCHKm459WlhyyTh89Y.woff2 | 6438d7b8ea9c7c3992d5e2fd2afdb1ff948570a3ef0bedae76247b51632960ba |
| montserrat-v31-latin-ext.woff2 | montserrat/v31/JTUSjIg1_i6t8kCHKm459WdhyyTh89ZNpQ.woff2 | 920711de9ae96c18970fa4faca73cd302b93ac5ed57ebeb6bfec2ddeff930082 |
| dm-sans-v17-latin.woff2 | dmsans/v17/rP2Hp2ywxg089UriCZOIHTWEBlw.woff2 | aa530716b0d351866af7dbfa3eee4120fb36f2d071baff8c234185141865c7ff |
| dm-sans-v17-latin-ext.woff2 | dmsans/v17/rP2Hp2ywxg089UriCZ2IHTWEBlwu8Q.woff2 | 0d0609aee778d21b40bda1d27b7e6b5b3cb1a3e96b90b8831c681aca097c2219 |
| fraunces-v40-latin.woff2 | fraunces/v40/6NU78FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0KxC9TeP2Xz5c.woff2 | a13be4a478091af9a71cf3dbeef2c8e94ef1f7a4e26cea745eb1cb9114faae98 |
| fraunces-v40-latin-ext.woff2 | fraunces/v40/6NU78FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0KxCFTeP2Xz5fU8w.woff2 | 5a2abd49b2fa1aa3bf5453983e30635f1da81a91f62b0ab1011bd8cef4b662ce |

The four latin files (Gilda Display, Inter, DM Sans, Fraunces) are embedded in `src/google.js`. The other six
(no page text uses latin-ext characters today, and no page draws Montserrat) are fetched by the Worker from this
folder at the commit named in `PI_FONT_SHA` (raw.githubusercontent.com), checked against the SHA-256 above, and kept
in Cloudflare's cache. While `PI_FONT_SHA` is empty the Worker fetches them from Google's address instead, server to
server, so a visitor still never contacts Google.

Licences: SIL Open Font License 1.1 (OFL-gildadisplay.txt, OFL-inter.txt, OFL-montserrat.txt, OFL-dmsans.txt,
OFL-fraunces.txt, from github.com/google/fonts).

Check: `node site-blocks/privacy-ico/test/google-embed.mjs` (every file matches the table in src/google.js).
