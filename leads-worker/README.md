# assured-leads

A thin wording layer over the main site Worker (`site-contact-details`), added on 28 December 2026.

- New lettings fees on `/lettings` and two landlord guides
- "Lettings opening soon" in place of "no lettings" on the town, auction, FAQ, areas, landlord and legal pages
- Search titles on the town pages, two calculators and two landlord guides
- Landlord database guides say registration "opened" once the date has passed

If anything fails, visitors get the main site's own page. To undo everything, delete the Worker's routes in Cloudflare.
If the wording changes in the main Worker, the matching line here simply stops applying. Once the main Worker holds the new wording itself, this Worker can be removed.

Keep lettings as "opening soon" until the redress scheme and client money protection are both in place.
