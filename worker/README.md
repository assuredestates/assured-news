# Website code for /news (Worker "assured-news")

The code that shows these editions and guides on assuredestates.co.uk/news. It is published from thanby's Mac
(~/Pictures/assured-news) with `sh publish.sh`. A copy and full notes are in the project files (website-news/README.md).
Nothing here is secret: the signing key and mail settings are Cloudflare secrets, not in these files.

`src/index.js` here was brought up to date with the live copy (project files website-news/src/index.js, 21 Dec 2026:
weekly email sign-up, site look, 72-hour wording) on 22 Dec 2026, then changed for the privacy notice: the sign-up
box's small print, and sign-ups not confirmed within 30 days are deleted (on each sign-up, confirm or unsubscribe
request and in the existing hourly run; no new Cron Trigger). An unsubscribed address keeps only the address, status
'off' and the date (off_at); the unsubscribe clears the rest of the row, and the hourly run clears it from rows that
were unsubscribed before this change. On 23 Dec 2026 the page text (not the stored editions and guides) was changed
to say "Staffordshire and the Midlands" and "straightforward advice".

Tests (Node 22 or later; D1 and the mail relay are stood in for, nothing is sent): `npm test`
