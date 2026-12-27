// ==== Local news link (27 Dec 2026) ====
// LN_ prefix. Outermost block. Adds a "Local news" link (/news/local) before "Local property guides" in every header
// News menu (computer and phone), whichever block built that menu. To undo: set LN_ON = false.
const LN_ON = true;
const LN_RE = /<a href=("?)\/news\/guides\1>Local property guides(<small>[^<]*<\/small>)?<\/a>/g;
const LN_HAS = /<a href="?\/news\/local"?>Local news(<small>[^<]*<\/small>)?<\/a>$/;
function lnNav(h) {
  return h.replace(LN_RE, (m, q, small, at, all) => LN_HAS.test(all.slice(Math.max(0, at - 160), at)) ? m
    : "<a href=" + q + "/news/local" + q + ">Local news" + (small ? "<small>News from Staffordshire and the Midlands</small>" : "") + "</a>" + m);
}
export default Object.assign({}, LN_PREV, {
  async fetch(request, env, ctx) {
    const res = await LN_PREV.fetch(request, env, ctx);
    try {
      if (!LN_ON || request.method !== "GET" || res.status !== 200) return res;
      if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
      const h = await res.text(), hd = new Headers(res.headers);
      hd.delete("content-length"); hd.delete("etag");
      return new Response(lnNav(h), { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return res; }
  },
});
// ---------- end of Local news link ----------
