// ---------- Rebuild (the four old "bundler" pages as ordinary pages, December 2026) ----------
// /sell, /fees, /probate-property-auction and /property-auction-solihull were sent as two copies of themselves plus a
// page-building program (about 1 MB). This block answers a plain GET of those paths with ONE ordinary page: the frame
// (head styles, header, menu, search, portals band, footer, chat and shared scripts) comes from an ordinary page of the
// site, RB_FRAME, asked from the Worker inside; the page's own head tags, styles, content and script are below.
// ANY fault or missing marker: the old page is served exactly as before.
// OFF SWITCH: RB_ON = false (all pages), or one page's line in RB_SWITCH.
// This block is the outermost one: rules of earlier blocks (Facts fix, Page lift ...) no longer reach the CONTENT of a
// page that is switched on here, only its frame. Change the words in block/pages/<name>.html instead.
const RB_ON = true;
const RB_SWITCH = {
__SWITCHES__
};
// Why /glossary: it is a plain page with no form, map or calculator of its own, and the Reports Worker has borrowed its
// frame for 3,000 pages since the start, so it is the one page everybody already keeps frame-safe.
const RB_FRAME = "/glossary";
// The old pages carried the font Schibsted Grotesk inside them under the name "DM Sans", so their text looks a little
// different from the rest of the site. true = keep today's look (one extra font file, 47 KB, kept by the browser for a
// year). false = the site's own DM Sans, like every other page.
const RB_OLD_FONT = true;
// Until the site's headline font (Fraunces) has arrived, a phone shows the headlines in one of its own fonts. These lines make
// that stand-in as wide as Fraunces, so a headline does not break into more lines when the real font comes in and push the page
// down. Once Fraunces is there they do nothing. [name, the device's own fonts, width on phones, width on wide screens]
const RB_STAND_IN = [["rb-georgia", 'local("Georgia")', 101.5, 99], ["rb-noto", 'local("Noto Serif")', 94, 92], ["rb-times", 'local("Times New Roman"),local("Liberation Serif")', 112, 109]];
const rbFace = ([n, src], pct) => "@font-face{font-family:" + n + ";src:" + src + ";size-adjust:" + pct + "%;ascent-override:" + (9800 / pct).toFixed(1) + "%;descent-override:" + (2600 / pct).toFixed(1) + "%;line-gap-override:0%;unicode-range:U+0020-007E,U+00A3,U+2013-2014,U+2018-2019,U+201C-201D}";
const RB_SERIF = '<style id="rb-serif">' + RB_STAND_IN.map((x) => rbFace(x, x[2])).join("") + "@media (min-width:901px){" + RB_STAND_IN.map((x) => rbFace(x, x[3])).join("") + '}html.rs{--serif:Fraunces,rb-georgia,rb-noto,rb-times,Georgia,"Times New Roman",serif}</style>';
const RB_FONT_PATH = "/_rb/text-__FONTHASH__.woff2";
const RB_FONT = "__FONT__";
const RB_PAGES = {
__PAGES__
};
// Takes the first piece of `s` from `a` to the end of `b` out. Throws when it is not there (the caller then serves the old page).
function rbCut(s, a, b, put) {
  const i = s.indexOf(a), j = i < 0 ? -1 : s.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error("marker " + a);
  return s.slice(0, i) + (put || "") + s.slice(j + b.length);
}
function rbCount(s, x) { return s.split(x).length - 1; }
// The new page from the frame page's HTML. Throws on any doubt.
function rbBuild(frame, pg) {
  if (typeof frame !== "string" || frame.length < 50000 || frame.includes("__bundler/")) throw new Error("frame");
  const h = frame.indexOf("</head>");
  if (h < 0 || rbCount(frame, "</head>") !== 1 || rbCount(frame, "</main>") !== 1 || rbCount(frame, "</body>") !== 1) throw new Error("frame shape");
  let head = frame.slice(0, h), body = frame.slice(h);
  // 1. The head: the frame page's own title, description, address, share tags, structured data and article styles go out.
  head = head.replace(/<title>[^<]*<\/title>/, "").replace(/<meta (?:name="description"|property="og:|name="twitter:)[^>]*>/g, "").replace(/<link rel="canonical"[^>]*>/g, "")
    .replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, "").replace(/<link rel="stylesheet" href="\/guides\/guides\.css[^"]*">/, "");
  // style blocks of the frame page that the old page did not have in the end (its own copy was thrown away with the first
  // copy of the page): cleg-css lays the portal logos out in another way. Not a fault when they are missing.
  for (const id of pg.drop) head = head.replace(new RegExp('<style id="' + id + '">[^<]*</style>'), "");
  if (/<title|name="description"|property="og:|rel="canonical"|ld\+json|guides\.css/.test(head)) throw new Error("head");
  // a frame page hidden from search engines, or with addresses in other languages, must not pass that on to these pages
  if (/<meta\b[^>]*\bname=["']?(?:robots|googlebot)\b/i.test(head) || /<link\b[^>]*\brel=["']?alternate\b/i.test(head)) throw new Error("robots or alternate in the frame");
  const cs = /<meta charset="utf-8">/, html = /<html lang="en-GB" class="rs rs-in">/;
  if (!cs.test(head) || !html.test(head) || !/name="viewport"/.test(head)) throw new Error("head start");
  head = head.replace(html, () => '<html lang="en-GB" class="rs rs-in' + (pg.htmlClass ? " " + pg.htmlClass : "") + '">').replace(cs, (m) => m + pg.head);
  // The page's styles go where they stood before: after the site's base styles, before the shared header, footer and phone styles.
  const at = head.search(/<link rel="stylesheet" href="[^"]*ae-mobile\.[^"]*">/);
  if (at < 0 || !head.includes('id="rs-css"')) throw new Error("styles");
  const font = RB_OLD_FONT ? '<link rel="preload" as="font" type="font/woff2" href="' + RB_FONT_PATH + '" crossorigin><style id="rb-font">' + [400, 500, 700, 800].map((w) => "@font-face{font-family:DM Sans;font-style:normal;font-weight:" + w + ';font-display:swap;src:url("' + RB_FONT_PATH + '") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}').join("") + "</style>" : "";
  head = head.slice(0, at) + font + RB_SERIF + '<style id="rb-css">' + pg.css + "</style>" + pg.early + head.slice(at);
  // 2. The body: <main> becomes this page's content. The frame's second, hidden header (header.site) stays, as on every
  // ordinary page: the old page had the same hidden one with the same links.
  // (the links and portals bands between </main> and "Proudly supporting" are the frame page's own: each page brings its own)
  body = rbCut(body, "<main", '<section id="ae-give"', '<div id="rb-page">' + pg.html + '</div><section id="ae-give"');
  body = rbCut(body, "</body>", "</body>", pg.js + "</body>");
  const out = head + body;
  if (/\{\{|__bundler/.test(out)) throw new Error("left-over");
  for (const id of ["hx-hdr", "hx-panel", "ae-foot", "po2-main"].concat(pg.need)) if (rbCount(out, 'id="' + id + '"') !== 1) throw new Error("id " + id);
  if (rbCount(out, "<h1") !== 1 || rbCount(head, "<title>") !== 1 || rbCount(out, 'rel="canonical"') !== 1) throw new Error("one of each");
  return out;
}
// UK photographs on /how-we-market-commercial (the owner's request, 24 December 2026) until that page is rebuilt here.
// Each line: [old photo, new photo, old description, new description]. A photo that is not found stays as it is.
const RB_PHOTOS = {
  "/how-we-market-commercial": [
    ["1542081403278-ba5973c25c7a", "1716754556574-c91856d1d2f3", "An empty office floor with windows along two sides", "A modern office building with rounded corners at sunset"],
    ["1785308269633-d4df5e40f942", "1698961969406-ef3eeda488fa", "A bright, empty office with white walls and a row of windows", "A glass office building behind a row of trees"],
    ["1775163024488-e88e4a71179f", "1732984641029-1f3a0a68a4a6", "Two people going through paperwork at a table", "A long red-brick building with four floors of white windows"],
    ["1713947503717-b5b1deec8a0d", "1692641995732-1dd3dabbcd31", "A man checking paperwork at a laptop in an office", "The corner of a modern stone and brick building under a blue sky"],
    ["1758304481643-6fdd6864b895", "1721503440838-6a3a96d21084", "Industrial units with flat roofs seen from above", "A row of colourful shops with flats above, seen from the air"],
  ],
};
async function rbPhotos(request, env, ctx, inner, list) {
  const res = await inner.fetch(request, env, ctx);
  if (!res || res.status !== 200 || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes("text/html")) return res;
  let t = await res.text();
  for (const [o, n, oa, na] of list) if (t.includes(o) && t.includes('alt="' + oa + '"')) t = t.split(o).join(n).split('alt="' + oa + '"').join('alt="' + na + '"');
  const hd = new Headers(res.headers), lk = hd.get("link");
  ["content-length", "etag"].forEach((k) => hd.delete(k));
  if (lk) hd.set("link", list.reduce((x, [o, n]) => x.split(o).join(n), lk));
  return new Response(t, { status: 200, headers: hd });
}
async function rbPage(request, env, ctx, inner) {
  let path = "";
  try { path = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  if (!RB_ON) return inner.fetch(request, env, ctx);
  if (RB_OLD_FONT && path === RB_FONT_PATH && (request.method === "GET" || request.method === "HEAD")) {
    const bin = atob(RB_FONT), u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return new Response(request.method === "HEAD" ? null : u8, { status: 200, headers: { "content-type": "font/woff2", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
  }
  if (path.startsWith("/_rb/") && (request.method === "GET" || request.method === "HEAD")) { const sign = rbSign(request, path); if (sign) return sign; }
  if (request.method === "GET" && Object.prototype.hasOwnProperty.call(RB_PHOTOS, path)) { const old = inner; inner = { fetch: (r, e, c) => (r.method === "GET" && new URL(r.url).pathname === path ? rbPhotos(r, e, c, old, RB_PHOTOS[path]) : old.fetch(r, e, c)) }; }
  if (request.method !== "GET" || !Object.prototype.hasOwnProperty.call(RB_PAGES, path) || RB_SWITCH[path] !== true) return inner.fetch(request, env, ctx);
  try {
    const u = new URL(request.url); u.pathname = RB_FRAME; u.search = "";
    const h = new Headers(request.headers);
    ["if-none-match", "if-modified-since", "range"].forEach((k) => h.delete(k)); // a full answer is needed
    const res = await inner.fetch(new Request(u.toString(), { method: "GET", headers: h }), env, ctx);
    if (!res || res.status !== 200 || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes("text/html")) throw new Error("frame answer");
    const out = rbBuild(await res.text(), RB_PAGES[path]);
    const hd = new Headers(res.headers);
    ["content-length", "etag", "last-modified", "x-robots-tag", "content-location"].forEach((k) => hd.delete(k));
    // of the frame's Link header only the early loading of files is kept, never an address (canonical, alternate) of the frame page
    const lk = (hd.get("link") || "").split(/,\s*(?=<)/).filter((x) => /;\s*rel="?(?:preload|preconnect|modulepreload)"?\s*(?:;|$)/i.test(x));
    if (lk.length) hd.set("link", lk.join(", ")); else hd.delete("link");
    return new Response(out, { status: 200, headers: hd });
  } catch (e) {
    try { console.log("rebuild: old page served for " + path + ": " + (e && e.message)); } catch (x) { /* no log */ }
    return inner.fetch(request, env, ctx);
  }
}
__MENU__
// the last line of the block must stay as it is: the live script holds its own copy of it (renamed for the next block)
async function rbFetch(request, env, ctx, inner) { return rbMenus(await rbPage(request, env, ctx, inner), request); }
export default Object.assign({}, RB_INNER, { fetch(request, env, ctx) { return rbFetch(request, env, ctx, RB_INNER); } });
// ---------- end of Rebuild ----------
