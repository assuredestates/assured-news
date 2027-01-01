// ---------- Copyright notice (1 Jan 2027, Thanby: "put copyright notices in") ----------
// Outermost block. Every page's footer line names the company, says all rights are reserved and asks people not to copy.
// It claims only what is ours: licensed photos and public figures (Land Registry and so on) are left to their owners.
// Also fuller "Our content" wording on /terms, and our PDFs carry the notice (files and stamp.py are beside this block).
// CPN_ON = false takes it all off again.
const CPN_ON = true;
// No quote marks or apostrophes in this line: some pages carry their footer inside a script as well.
const CPN_LINE = " Assured Estates Group Limited. All rights reserved. Our words, design and tools may not be copied or republished without our written permission. Licensed photos and public data belong to their owners. Assured Estates is a trading name of";
const CPN_RE = /((?:&copy;|\u00a9|\\u00a9) 20\d\d) Assured Estates\. Assured Estates is a trading name of/g;
const CPN_TERMS = [
  ["<p>The text, design, photographs, videos, logos and software on this site belong to us or the people who license them to us. You may share",
    "<p>&copy; 2027 Assured Estates Group Limited. All rights reserved.</p>\n<p>The text, design, photographs, videos, logos and software on this site belong to us or the people who license them to us. Some photographs are used under licence, and figures from public bodies such as HM Land Registry are used under the Open Government Licence. We don't claim those as our own.</p>\n<p>Please don't copy or republish our content without our written permission. To ask, or if you think we have used something of yours by mistake, email <a href=\"mailto:enquiries@assuredestates.co.uk\">enquiries@assuredestates.co.uk</a>. You may share"],
  ["<span>Updated 6 December 2026</span>", "<span>Updated 1 January 2027</span>"],
  ["<p>Last updated 6 December 2026.</p>", "<p>Last updated 1 January 2027.</p>"],
];
const CPN_SRC = "https://raw.githubusercontent.com/assuredestates/assured-news/0db133f9b5e1b6884b79f339e95dbdc1ceefa885/site-blocks/copyright-notice/pdf/";
const CPN_PDFS = {
  "/bidder-code-of-conduct.pdf": "bidder-code-of-conduct.pdf",
  "/complaints.pdf": "complaints.pdf",
  "/lettings/landlord-database-guide.pdf": "landlord-database-guide.pdf",
  "/lettings/landlord-database-guide-england.pdf": "landlord-database-guide-england.pdf",
};
function cpnHtml(h, path) {
  h = h.replace(CPN_RE, (m, c) => c + CPN_LINE);
  if (path === "/terms") for (const [a, b] of CPN_TERMS) h = h.replace(a, () => b);
  return h;
}
export default Object.assign({}, CPN_PREV, {
  async fetch(request, env, ctx) {
    const res = await CPN_PREV.fetch(request, env, ctx);
    try {
      if (!CPN_ON || request.method !== "GET" || (res.status !== 200 && res.status !== 404)) return res;
      const path = new URL(request.url).pathname.replace(/(.)\/+$/, "$1"), type = res.headers.get("content-type") || "";
      if (res.status === 200 && Object.hasOwn(CPN_PDFS, path) && type.includes("pdf")) {
        // the stamped copy; if it can't be fetched, the plain PDF goes out as before
        const f = await fetch(CPN_SRC + CPN_PDFS[path], { headers: { "user-agent": "assured-site" }, cf: { cacheTtl: 86400, cacheEverything: true } });
        if (!f.ok) return res;
        const body = await f.arrayBuffer(), hd = new Headers(res.headers);
        hd.delete("content-length"); hd.delete("etag");
        return new Response(body, { status: 200, headers: hd });
      }
      if (!type.includes("text/html")) return res;
      const h = await res.clone().text(), hd = new Headers(res.headers);
      hd.delete("content-length"); hd.delete("etag");
      return new Response(cpnHtml(h, path), { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return res; }
  },
});
// ---------- end of Copyright notice ----------
