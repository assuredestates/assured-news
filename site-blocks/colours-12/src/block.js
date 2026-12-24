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
// New files, always served from here: the link preview pictures (/og/...) and the tab and phone icons. [type, base64]
const C12_NEW = __NEW__;
const c12New = (request, p) => {
  const f = C12_NEW[p === "/apple-touch-icon-precomposed.png" ? "/apple-touch-icon.png" : p]; if (!f || !/^(GET|HEAD)$/.test(request.method)) return null;
  const text = !/^image\/(jpeg|png|x-icon)/.test(f[0]), body = text ? f[1] : Uint8Array.from(atob(f[1]), c => c.charCodeAt(0));
  return new Response(request.method === "HEAD" ? null : body, { headers: { "content-type": f[0], "cache-control": "public, max-age=86400", "x-content-type-options": "nosniff" } });
};
// The "From our social media" row on /news: /social-posts.json is the latest posts already out, /social-posts/<id>.jpg their
// pictures. Both come from social/site-row/ in the GitHub repo, so a new post needs no Worker deploy: add it to posts.json
// on main with the time it goes out. Until that folder is on main, the copy at the commit below is used.
const C12_SOC = ["main", "acce6d2bfbc16b491ac83ed8053bb97c273fc402"].map(r => "https://raw.githubusercontent.com/assuredestates/assured-news/" + r + "/social/site-row/");
async function c12Social(request, p) {
  const m = /^\/social-posts(?:\/([a-z0-9]{2,12})\.jpg|\.json)$/.exec(p); if (!m || !/^(GET|HEAD)$/.test(request.method)) return null;
  const reply = (body, type, age) => new Response(request.method === "HEAD" ? null : body, { headers: { "content-type": type, "cache-control": "public, max-age=" + age, "x-content-type-options": "nosniff" } });
  for (const base of m[1] ? C12_SOC.slice().reverse() : C12_SOC) try {
    const r = await fetch(base + (m[1] ? m[1] + ".jpg" : "posts.json"), { headers: { "user-agent": "assuredestates-site" }, cf: { cacheTtl: 600, cacheEverything: true } });
    if (!r.ok) continue;
    if (m[1]) return reply(await r.arrayBuffer(), "image/jpeg", 604800);
    const now = Date.now(), out = (await r.json()).filter(e => Date.parse(e.at) <= now).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 6);
    return reply(JSON.stringify(out), "application/json; charset=utf-8", 300);
  } catch (e) { console.log(String(e)); }
  return new Response("Not found", { status: 404, headers: { "content-type": "text/plain", "cache-control": "no-store" } });
}
// Which preview picture a page shows when its link is shared. Pages with a picture of their own (news stories) keep it.
const c12Share = p => "/og/" + (/^\/lettings/.test(p) ? "lettings" :
  /^\/(auctions|auction-|property-auction|probate-property-auction|traditional-or-cond|bidder-code|how-we-market-auction|guides\/.*(auction|legal-pack|hammer|reserve-price|registering-to-bid|unsold-lots))/.test(p) ? "auctions" :
  /^\/(commercial|how-we-market-commercial|developers|off-plan|guides\/.*(commercial|development))/.test(p) ? "commercial" :
  /^\/(guides|news|sold|price-guide|local-data|glossary|faq|calculators|market-report)/.test(p) ? "guides" : "share") + ".jpg?v=1";
function c12Previews(s, p, ua) {
  // the auction, listing and account Workers borrow this page's head and only keep single-quoted preview tags, so theirs
  // gets a picture too; a page that adds a picture of its own has to remove this one
  const shell = /^assured-(auctions|listings|accounts)/.exec(ua || ""), img = "https://assuredestates.co.uk" + c12Share(shell ? (shell[1] === "auctions" ? "/auctions" : "/") : p);
  s = s.replace(/(?:https:\/\/assuredestates\.co\.uk)?\/og-share\.jpg(?:\?v=\w+)?/g, img).replace(/(\/(?:favicon\.ico|favicon\.svg|favicon-96\.png|apple-touch-icon\.png|site\.webmanifest))\?v=ae1"/g, '$1?v=c12"');
  const tags = "<meta property='og:image' content='" + img + "'><meta property='og:image:width' content='1200'><meta property='og:image:height' content='630'><meta name='twitter:card' content='summary_large_image'>";
  return shell || !/property=["']og:image["']/.test(s) ? s.replace("</head>", () => tags + "</head>") : s;
}
const c12Bust = u => /^\/(_|guides\/|fonts\/|ae-media)/.test(u) && /\.(css|js)(\?|$)/.test(u) && !u.includes("cc=") ? u + (u.includes("?") ? "&" : "?") + C12_V : u;
// the gavel photo in the Auctions menu: frame the hammer head, not the handle
const c12Gavel = s => s.replace(/(photo-1676181739859-08330dea8999\?auto=format&(?:amp;)?fit=crop)&(?:amp;)?w=640&(?:amp;)?h=760/g, "$1&w=440&h=860&crop=focalpoint&fp-x=.31&fp-y=.5");
const c12Menus = s => s.replace("function U(id){return id.charAt(0)=='/'?id:", "function U(id){return id.charAt(0)=='/'?id:id.indexOf('1676181739859')==0?'https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&w=440&h=860&crop=focalpoint&fp-x=.31&fp-y=.5&q=70':");
function c12Page(s, p, ua) {
  s = c12Gavel(c12Menu(c12(s))).replace(/<(?:link|script)\b[^>]*>/g, t => t.replace(/((?:href|src)=")(\/[^"]+)"/, (m, a, u) => a + c12Bust(u) + '"'))
    .replace(/(\.src=")(\/_[^"]+\.js[^"]*)"/g, (m, a, u) => a + c12Bust(u) + '"');
  s = c12Previews(s, p, ua).replace(/(\/sold-media\/auction-examples\/ex(?:1|2-ff|3-ff)\.jpg)"/g, '$1?' + C12_V + '"');
  const i = s.indexOf("</head>");
  return i < 0 ? s : s.slice(0, i) + '<style id="c12-css">' + C12_CSS + "</style><script>" + C12_JS + "</script>" + s.slice(i);
}
export default Object.assign({}, CO12_INNER, {
  async fetch(request, env, ctx) {
    const at = new URL(request.url).pathname, own = C12_ON && (c12New(request, at) || await c12Social(request, at)); if (own) return own;
    const r = await CO12_INNER.fetch(request, env, ctx);
    if (!C12_ON || !r.body || request.method === "HEAD" || r.status === 206) return r;
    const file = c12File(r, new URL(request.url).pathname); if (file) return file;
    const type = r.headers.get("content-type") || "", html = /^text\/html/i.test(type);
    if (!html && !/^text\/css|javascript/i.test(type)) return r;
    if (r.headers.get("content-encoding")) return r;
    const t = await r.text(), h = new Headers(r.headers); let out = t;
    const home = html && C12_HOME && r.status === 200 && new URL(request.url).pathname === "/";
    try { out = html ? c12Page(t, new URL(request.url).pathname, request.headers.get("user-agent")) : c12Menus(c12(t)); if (home) try { out = c12Home(out); } catch (e) { console.log(String(e)); } } catch (e) { return new Response(t, { status: r.status, statusText: r.statusText, headers: h }); }
    h.delete("content-length"); h.delete("etag");
    const l = h.get("link"); if (l) h.set("link", l.replace(/<([^>]+)>/g, (m, u) => "<" + c12Bust(u) + ">"));
    return new Response(out, { status: r.status, statusText: r.statusText, headers: h });
  }
});
// ---------- end of Colours 12 ----------
