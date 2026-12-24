// ---------- Colours 12: charcoal and orange, Lettings heading (24 Dec 2026) ----------
// Goes LAST in the main Worker. Every page, style sheet and script passes through once and comes out in charcoal and
// orange. C12_ON = false puts the graphite and steel look and the old menu back in one step.
// Pages from the other Workers (house prices, news, auctions, local data, accounts) borrow this Worker's page head,
// so the small script in the head recolours their own parts in the browser before they are shown.
const C12_ON = true;
const C12_V = "cc=12a";
__RECOLOUR__
__MAIL__
__MENU__
__HOME__
const C12_CSS = __CSS__;
const C12_JS = __JS__;
// Files redrawn in the new colours: [size of the old file, type, base64]. If the old file has since been replaced by
// another thread its size no longer matches, and the newer file is served instead.
const C12_FILES = __FILES__;
const c12File = (r, p) => {
  const f = C12_FILES[p]; if (!f || r.status !== 200) return null;
  return r.arrayBuffer().then(b => {
    const h = new Headers(r.headers); h.delete("etag"); h.delete("content-length");
    return new Response(b.byteLength === f[0] ? Uint8Array.from(atob(f[1]), c => c.charCodeAt(0)) : b, { status: 200, headers: h });
  });
};
const c12Bust = u => /^\/(_|guides\/|fonts\/|ae-media)/.test(u) && /\.(css|js)(\?|$)/.test(u) && !u.includes("cc=") ? u + (u.includes("?") ? "&" : "?") + C12_V : u;
// the gavel photo in the Auctions menu: frame the hammer head, not the handle
const c12Gavel = s => s.replace(/(photo-1676181739859-08330dea8999\?auto=format&(?:amp;)?fit=crop)&(?:amp;)?w=640&(?:amp;)?h=760/g, "$1&w=440&h=860&crop=focalpoint&fp-x=.31&fp-y=.5");
const c12Menus = s => s.replace("function U(id){return id.charAt(0)=='/'?id:", "function U(id){return id.charAt(0)=='/'?id:id.indexOf('1676181739859')==0?'https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&w=440&h=860&crop=focalpoint&fp-x=.31&fp-y=.5&q=70':");
function c12Page(s) {
  s = c12Gavel(c12Menu(c12(s))).replace(/<(?:link|script)\b[^>]*>/g, t => t.replace(/((?:href|src)=")(\/[^"]+)"/, (m, a, u) => a + c12Bust(u) + '"'))
    .replace(/(\.src=")(\/_[^"]+\.js[^"]*)"/g, (m, a, u) => a + c12Bust(u) + '"');
  s = s.replace(/\/og-share\.jpg\?v=ae2/g, "/og-share.jpg?v=c12").replace(/(\/sold-media\/auction-examples\/ex(?:1|2-ff|3-ff)\.jpg)"/g, '$1?' + C12_V + '"');
  const i = s.indexOf("</head>");
  return i < 0 ? s : s.slice(0, i) + '<style id="c12-css">' + C12_CSS + "</style><script>" + C12_JS + "</script>" + s.slice(i);
}
export default Object.assign({}, CO12_INNER, {
  async fetch(request, env, ctx) {
    const r = await CO12_INNER.fetch(request, env, ctx);
    if (!C12_ON || !r.body || request.method === "HEAD" || r.status === 206) return r;
    const file = c12File(r, new URL(request.url).pathname); if (file) return file;
    const type = r.headers.get("content-type") || "", html = /^text\/html/i.test(type);
    if (!html && !/^text\/css|javascript/i.test(type)) return r;
    if (r.headers.get("content-encoding")) return r;
    const t = await r.text(), h = new Headers(r.headers); let out = t;
    const home = html && C12_HOME && r.status === 200 && new URL(request.url).pathname === "/";
    try { out = html ? c12Page(t) : c12Menus(c12(t)); if (home) try { out = c12Home(out); } catch (e) { console.log(String(e)); } } catch (e) { return new Response(t, { status: r.status, statusText: r.statusText, headers: h }); }
    h.delete("content-length"); h.delete("etag");
    const l = h.get("link"); if (l) h.set("link", l.replace(/<([^>]+)>/g, (m, u) => "<" + c12Bust(u) + ">"));
    return new Response(out, { status: r.status, statusText: r.statusText, headers: h });
  }
});
// ---------- end of Colours 12 ----------
