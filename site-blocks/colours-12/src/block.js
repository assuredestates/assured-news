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
// The social logos in the footer (and on /contact), as links. The Polish block draws the row with four unlinked logos; this
// replaces what is inside it. To take one off the site, delete its line.
const C12_FOLLOW = [
  ["LinkedIn", "https://www.linkedin.com/company/147104509/", '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>'],
  ["Facebook", "https://www.facebook.com/profile.php?id=61597239700481", '<path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/>'],
  ["Instagram", "https://www.instagram.com/assured.estates/", '<rect x="2" y="2" width="20" height="20" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.4" r="1.35"/>'],
  ["TikTok", "https://www.tiktok.com/@assured.estates", '<path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>'],
  ["YouTube", "https://www.youtube.com/@AssuredEstates", '<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>'],
  ["X", "https://x.com/assuredestates1", '<path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>']
];
const C12_FOLLOWS = C12_FOLLOW.map(([n, u, d]) => '<a class="po2-so-i" href="' + u + '" target="_blank" rel="noopener" aria-label="Assured Estates on ' + n + '"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + d + "</svg></a>").join("") + "</div>";
function c12Follow(s) {
  const end = '</div></div><nav class="aef-cols" aria-label="Footer">'; // the "page not found" page has no row yet
  if (!s.includes('<div class="po2-so"')) return s.replace(end, () => '</div><div class="po2-so c12-so" role="group" aria-label="Follow us">' + C12_FOLLOWS + end.slice(6));
  return s.replace(/(<div class="po2-so[^"]*" )(aria-label="Follow us">)(?:<(span|a) class="po2-so-i(?: [^"]*)?"[^>]*><svg[\s\S]*?<\/svg><\/\3>)+<\/div>/g, (m, a, l) => a + 'role="group" ' + l + C12_FOLLOWS);
}
function c12Page(s, p, ua) {
  s = c12Gavel(c12Menu(c12(s))).replace(/<(?:link|script)\b[^>]*>/g, t => t.replace(/((?:href|src)=")(\/[^"]+)"/, (m, a, u) => a + c12Bust(u) + '"'))
    .replace(/(\.src=")(\/_[^"]+\.js[^"]*)"/g, (m, a, u) => a + c12Bust(u) + '"');
  s = c12Previews(s, p, ua).replace(/(\/sold-media\/auction-examples\/ex(?:1|2-ff|3-ff)\.jpg)"/g, '$1?' + C12_V + '"');
  s = c12Follow(s);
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
