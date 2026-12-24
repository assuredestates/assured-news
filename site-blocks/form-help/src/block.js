// ---------- Form help (24 Dec 2026) ----------
// Goes at the very END of the main Worker: the last line-start "export default " before it becomes "const FH_INNER = ".
// Adds one small script to every page so that no enquiry form or postcode box leaves a visitor without a clear message.
// FH_ON = false switches it off.
const FH_ON = true;
const FH_CSS = ".fh-m{color:#B3261E!important;font-weight:600!important;font-size:15px!important;line-height:1.45!important}.rp-go-m.fh-m{color:inherit!important;font-weight:500!important}.fh-m a{color:inherit;text-decoration:underline;font-weight:700}.ae-ac li.ae-ac-note{cursor:pointer!important;font-size:14px!important;padding:12px!important}";
const FH_JS = __JS__;
export default Object.assign({}, FH_INNER, {
  async fetch(request, env, ctx) {
    const r = await FH_INNER.fetch(request, env, ctx);
    if (!FH_ON || !r.body || request.method !== "GET" || r.status === 206 || !/^text\/html/i.test(r.headers.get("content-type") || "") || r.headers.get("content-encoding")) return r;
    return new HTMLRewriter().on("head", { element(e) { e.prepend('<style id="fh-css">' + FH_CSS + '</style><script id="fh-js">' + FH_JS + "</script>", { html: true }); } }).transform(r);
  }
});
// ---------- end of Form help ----------
