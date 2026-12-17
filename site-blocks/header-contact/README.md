# Header v4 + new Contact us page (main Worker "site-contact-details")

Thread "Tidy header menus and contact page", 17 Dec 2026. Asked by the owner:
- phone number out of the header bar, phone shown as a telephone icon only;
- a News section in the header;
- sub-pages under Auctions, in big drop-down menus like the ones on a rival auction house's site (grouped columns);
- the Contact menu replaced by a "Contact us" button that opens a contact page laid out like a reference page they sent
  (layout ideas only; wording, images and branding are our own).

`header-contact-block.js` goes before the "Next improvements" block. `hdr4(h, path)` runs at the end of `nxHtml()`
(one call line after the atpLinks call) and edits the finished page:
- swaps the header nav and the phone menu (plain HTML and the JSON template copy on bundler pages);
- on `/contact` swaps the whole `<main>` for the new page (hero, how it works + ways to reach us beside an enquiry form,
  questions, closing band). The form posts to the existing `/register/submit` as `seller`, `buyer` or `auction`
  (same sheet tabs and email to enquiries@); "Something else" shows WhatsApp / email / call buttons instead.
- nxAfter() is changed to pass 404 pages to nxHtml too, so the "page not found" page gets the same header.

Undo: remove the block and the call line.

Tests (dev harness; paths point at /tmp copies of the live pages):
- `test/unit.js <block>`: every saved page gets the new header once (plain + template), no Contact menu left, runs twice the same.
- `test/fit.js <block>`: no overlaps in the bar from 1200 to 1920 px.
- `test/formtest.js <block>`: the form sends the right fields for each topic (submit intercepted, nothing sent).
- `test/preview.js <block> <outdir>`: pictures of the menus, phone menu and contact page.
