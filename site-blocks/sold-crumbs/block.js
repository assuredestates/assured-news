// ---------- Sold crumbs (26 December 2026) ----------
// BreadcrumbList markup on /sold and /sold/<home>, built from the page's own visible crumbs.
const SCB_INNER = __SCB_PREV__;
const SCB_BASE = "https://assuredestates.co.uk";
function scbLd(items) {
  return JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((it, i) => Object.assign({ "@type": "ListItem", position: i + 1, name: it[0] }, it[1] ? { item: SCB_BASE + it[1] } : {})) }).replace(/</g, "\\u003c");
}
export default Object.assign({}, SCB_INNER, {
  async fetch(request, env, ctx) {
    const res = await SCB_INNER.fetch(request, env, ctx);
    try {
      const ct = res.headers.get("content-type") || "";
      const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
      if (!/^\/sold(\/[a-z0-9-]+)?$/.test(path) || !ct.includes("text/html") || request.method !== "GET" || res.status !== 200) return res;
      let rw = new HTMLRewriter();
      {
        const crumbs = []; let cur = null, h1 = "", inH1 = false, hasLd = false;
        rw = rw
          .on('script[type="application/ld+json"]', { text(t) { if (t.text.includes("BreadcrumbList")) hasLd = true; } })
          .on("nav.cs-crumbs a", { element(el) { const c = ["", el.getAttribute("href")]; cur = c; crumbs.push(c); el.onEndTag(() => { if (cur === c) cur = null; }); }, text(t) { if (cur) cur[0] += t.text; } })
          .on("h1", { element(el) { inH1 = !h1; el.onEndTag(() => { inH1 = false; }); }, text(t) { if (inH1) h1 += t.text; } })
          .on("body", { element(el) { el.onEndTag((end) => {
            if (hasLd) return;
            const items = crumbs.length ? crumbs.map((c) => [c[0].trim(), c[1]]) : [["Home", "/"]];
            if (path !== "/sold" && !items.some((c) => c[1] === "/sold")) items.push(["Sold", "/sold"]);
            const last = path === "/sold" ? "Sold" : h1.replace(/&[a-z#0-9]+;/g, " ").trim();
            if (last && items[items.length - 1][1] !== path) items.push([last, null]);
            end.before(`<script type="application/ld+json">${scbLd(items.filter((c) => c[0]))}</script>`, { html: true });
          }); } });
      }
      return rw.transform(res);
    } catch (e) { return res; }
  }
});
// ---------- end of Sold crumbs ----------
