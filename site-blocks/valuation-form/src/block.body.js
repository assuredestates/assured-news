function vfValuation(s) {
  const a = s.indexOf('<form class="vc-fm" id="vc-form"');
  const b = a < 0 ? -1 : s.indexOf("</form>", a);
  if (a < 0 || b < 0) return s;
  let t = s.slice(0, a) + VF_FORM + s.slice(b + 7);
  t = t.replace(/<h2 id="vc-vh">Book a video call valuation<\/h2>\s*<p>[^<]*<\/p>/, '<h2 id="vc-vh">Book your free valuation</h2>\n<p>Four short steps, about two minutes. Start with your postcode and choose your address from the list. A video call is the quickest way to get your valuation; a home visit is the most detailed.</p>');
  t = t.replace('<a class="btn" href="/book-a-valuation">Book a home visit</a>', '<a class="btn" href="#video" data-vf-m="visit">Book a home visit</a>');
  t = t.replace("<h3>What to have ready</h3>", "<h3>What to have ready for a video call</h3>");
  const h = t.indexOf("</head>"); if (h < 0) return s;
  t = t.slice(0, h) + VF_CSS + t.slice(h);
  const e = t.lastIndexOf("</body>"); if (e < 0) return s;
  return t.slice(0, e) + VF_JS + t.slice(e);
}
function vfPage(s, path) {
  if (!VF_ON || s.includes('id="vf-css"') || s.includes('id="vf-pick"')) return s;
  let t = s;
  if (path === "/valuation") { try { const n = vfValuation(t); if (typeof n === "string" && n.length > 1000) t = n; } catch (e) {} }
  if (VF_PICK_ON && (t.includes('name="postcode"') || t.includes('name=\\"postcode\\"') || t.includes("iv-addr"))) {
    const e = t.lastIndexOf("</body>");
    if (e > 0) t = t.slice(0, e) + VF_PICK + t.slice(e);
  }
  return t;
}
async function vfFetch(request, env, ctx) {
  const res = await VF_INNER.fetch(request, env, ctx);
  if (!VF_ON || request.method !== "GET") return res;
  try {
    if (!res || !res.body || res.status !== 200 || res.headers.get("content-encoding") || !/^text\/html/i.test(res.headers.get("content-type") || "")) return res;
    const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
    const text = await res.text();
    let out = text;
    try { out = vfPage(text, path); } catch (e) { out = text; }
    const hd = new Headers(res.headers);
    if (out !== text) { hd.delete("content-length"); hd.delete("etag"); }
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return res; }
}
export default Object.assign({}, VF_INNER, { fetch(request, env, ctx) { return vfFetch(request, env, ctx); } });
// ---------- end of Valuation form ----------
