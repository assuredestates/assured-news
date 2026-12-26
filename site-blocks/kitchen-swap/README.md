# Kitchen swap block (26 Dec 2026)

Outermost block of the main Worker (site-contact-details). Swaps the Downing Street kitchen photo where pages use it
as a picture (/calculators, /buy) and replaces the Downing Street example advert on /how-we-market with a real modern
UK house (Pexels, hotlinked). Appended after the "HD videos" block: its line `export default HV_INNER;` becomes
`const KS_INNER = HV_INNER;`. The next block appended after this one renames this block's `export default` line.
Off switch: KS_ON = false. The same rules were first added to the Viewing photos block, but that block sits inside the
blocks that build these pages, so its copies never match.
