// ---- google: fonts from our own site, no Google map pictures loading by themselves ----
// Makes true: cookies notice "Google Maps and Street View load only when you tap a map button, which says it loads
// Google Maps" (W21 note beside the map buttons) and the privacy notice listing Google only for maps you open.
// 1. Fonts: every link to fonts.googleapis.com / fonts.gstatic.com (stylesheet, preload + onload swap, noscript,
//    preconnect, dns-prefetch, @font-face url(), @import, Link response header) now points at our own
//    /fonts/ae/site.css, /fonts/ae/rs.css or /fonts/ae/<file>.woff2, or is removed. Same font files as Google sends
//    Chrome, latin and latin-ext only, same weights, unicode-range and font-display: swap, so the look does not change:
//    site.css = Gilda Display 400 v20 + Inter 300-700 v21 (the site's fonts until the Restyle block of 23 Dec 2026, and
//    the address other Workers' pages use); rs.css = DM Sans 300-700 v17 + Fraunces 300-600 v40 (variable, with the
//    opsz axis; the Restyle block's fonts, which its own style also declares under the names Inter and Gilda Display);
//    Montserrat v31 for the old header style that still names it.
//    Files that page text uses (latin) are embedded below; the latin-ext and Montserrat files (no page uses them
//    today) are fetched by the Worker from our repository at PI_FONT_SHA (or, while that is empty, from Google's own
//    address, server to server, so no visitor ever contacts Google) and kept in Cloudflare's cache.
// 2. /_po2/ stylesheets (browser variant) that carry @font-face rules with Google addresses (the Restyle style, the
//    header logo style) are rewritten when served. Browsers keep a /_po2/ file for a year, and those parts get new
//    names whenever their blocks change, so the page asks for every /_po2/ stylesheet with "pig=1" added.
// 3. Sold pages: the Google Static Maps picture is replaced by a plain placeholder drawn on the page; "Open map" /
//    "Street View" still load Google's map when tapped, with the note "Loads Google Maps, which may set cookies."
//    The town/area map bands get the same note under "Show map".
const PI_G_FONT_V = "1"; // bump if site.css or its files change (pages ask for /fonts/ae/site.css?v=<this>)
const PI_G_RS_V = "1"; // the same for rs.css (DM Sans + Fraunces)
const PI_FONT_SHA = "dc95070e2fdbef5702e578c2d9106debff7fcc59"; // commit of github.com/assuredestates/assured-news that holds site-assets/fonts/ (lead fills)
const PI_G_REPO = "https://raw.githubusercontent.com/assuredestates/assured-news/";
const PI_G_CSS = "/fonts/ae/site.css?v=" + PI_G_FONT_V;
const PI_G_CSS_RS = "/fonts/ae/rs.css?v=" + PI_G_RS_V;
const PI_G_NOTE = "Loads Google Maps, which may set cookies.";
const PI_G_RANGE = {
  "latin-ext": "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
  latin: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
};
// name -> g: Google's address (fonts.gstatic.com/s/<g>.woff2), sha: SHA-256 of the file, b64: the file itself when embedded.
// Fonts: SIL Open Font License 1.1 (licence texts in site-assets/fonts/ of the repository).
const PI_G_FONTS = {
  "gilda-display-v20-latin-ext.woff2": { g: "gildadisplay/v20/t5tmIRoYMoaYG0WEOh7HwMeR3TDPr7GEch8jrg", sha: "e271ff77b2e862a1dcaed2ab32462bb46e99cac8c517fbe06e02ab52d334ef09", b64: "" },
  "gilda-display-v20-latin.woff2": { g: "gildadisplay/v20/t5tmIRoYMoaYG0WEOh7HwMeR3T7Pr7GEch8", sha: "f65c1ccd9034f577bd966befb45920532ef59507d21e6e652e551a16b3455ac2", b64: "" },
  "inter-v21-latin-ext.woff2": { g: "inter/v21/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa25L7W0Q5n-wU", sha: "67278d9f80ca49fbd23c1be15a0e541eb8fd4480ef4b48a4594ee48cf181039b", b64: "" },
  "inter-v21-latin.woff2": { g: "inter/v21/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw", sha: "b7d69bafd0704aab5f420a560e89d7d1d9794670d298c0f9c643313cc15fbe38", b64: "" },
  "montserrat-v31-latin-ext.woff2": { g: "montserrat/v31/JTUSjIg1_i6t8kCHKm459WdhyyTh89ZNpQ", sha: "920711de9ae96c18970fa4faca73cd302b93ac5ed57ebeb6bfec2ddeff930082", b64: "" },
  "montserrat-v31-latin.woff2": { g: "montserrat/v31/JTUSjIg1_i6t8kCHKm459WlhyyTh89Y", sha: "6438d7b8ea9c7c3992d5e2fd2afdb1ff948570a3ef0bedae76247b51632960ba", b64: "" },
  "dm-sans-v17-latin-ext.woff2": { g: "dmsans/v17/rP2Hp2ywxg089UriCZ2IHTWEBlwu8Q", sha: "0d0609aee778d21b40bda1d27b7e6b5b3cb1a3e96b90b8831c681aca097c2219", b64: "" },
  "dm-sans-v17-latin.woff2": { g: "dmsans/v17/rP2Hp2ywxg089UriCZOIHTWEBlw", sha: "aa530716b0d351866af7dbfa3eee4120fb36f2d071baff8c234185141865c7ff", b64: "" },
  "fraunces-v40-latin-ext.woff2": { g: "fraunces/v40/6NU78FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0KxCFTeP2Xz5fU8w", sha: "5a2abd49b2fa1aa3bf5453983e30635f1da81a91f62b0ab1011bd8cef4b662ce", b64: "" },
  "fraunces-v40-latin.woff2": { g: "fraunces/v40/6NU78FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0KxC9TeP2Xz5c", sha: "a13be4a478091af9a71cf3dbeef2c8e94ef1f7a4e26cea745eb1cb9114faae98", b64: "" },
};
const PI_G_BYG = {};
for (const k of Object.keys(PI_G_FONTS)) PI_G_BYG[PI_G_FONTS[k].g] = k;
// The same faces Google's stylesheets give Chrome, latin-ext and latin only, in Google's order:
// site.css: family=Gilda+Display&family=Inter:wght@300;400;500;600;700&display=swap
// rs.css:   family=Fraunces:opsz,wght@9..144,300..600&family=DM+Sans:opsz,wght@9..40,300..700&display=swap
function piGoogleSiteCss(name) {
  const face = (fam, w, sub, file) => "/* " + sub + " */\n@font-face {\n  font-family: '" + fam + "';\n  font-style: normal;\n  font-weight: " + w +
    ";\n  font-display: swap;\n  src: url(/fonts/ae/" + file + ") format('woff2');\n  unicode-range: " + PI_G_RANGE[sub] + ";\n}\n";
  let s;
  if (name === "rs.css") {
    s = "/* Assured Estates: DM Sans and Fraunces, served from our own site (SIL Open Font License 1.1). */\n";
    for (const sub of ["latin-ext", "latin"]) s += face("DM Sans", "300 700", sub, "dm-sans-v17-" + sub + ".woff2");
    for (const sub of ["latin-ext", "latin"]) s += face("Fraunces", "300 600", sub, "fraunces-v40-" + sub + ".woff2");
    return s;
  }
  s = "/* Assured Estates: Gilda Display and Inter, served from our own site (SIL Open Font License 1.1). */\n";
  for (const sub of ["latin-ext", "latin"]) s += face("Gilda Display", 400, sub, "gilda-display-v20-" + sub + ".woff2");
  for (const w of [300, 400, 500, 600, 700]) for (const sub of ["latin-ext", "latin"]) s += face("Inter", w, sub, "inter-v21-" + sub + ".woff2");
  return s;
}
const PI_G_SL = String.raw`(?:\/|\\\/|\\u002F)`;
const PI_G_GSTATIC = new RegExp(String.raw`(?:https?:)?${PI_G_SL}${PI_G_SL}fonts\.gstatic\.com${PI_G_SL}s${PI_G_SL}([a-z0-9]+)${PI_G_SL}(v\d+)${PI_G_SL}([A-Za-z0-9_-]+)\.woff2`, "g");
const PI_G_IMPORT = new RegExp(String.raw`@import\s+(?:url\(\s*)?(\\?["']?)(?:https?:)?${PI_G_SL}${PI_G_SL}fonts\.googleapis\.com${PI_G_SL}css2?\?([^"'\\)\s]*)\1\s*\)?`, "gi");
const PI_G_PO2RE = new RegExp(String.raw`(${PI_G_SL}_po2${PI_G_SL})([A-Za-z0-9._~-]+\.css)(\?[^"'\\\s<>)]*)?`, "g");
const PI_G_STATICMAP = new RegExp(String.raw`<img\b[^<>]*?\bsrc=\\?["'](?:https?:)?${PI_G_SL}${PI_G_SL}maps\.googleapis\.com${PI_G_SL}maps${PI_G_SL}api${PI_G_SL}staticmap[^<>]*>`, "gi");
// Families a Google Fonts stylesheet address asks for (css and css2 forms), or null if it isn't one.
function piGoogleFamilies(u) {
  const q = u.replace(/&amp;/g, "&").split("?")[1];
  if (q === undefined) return null;
  const fams = [];
  for (const kv of q.split("&")) {
    if (kv.indexOf("family=") !== 0) continue;
    for (const f of kv.slice(7).split("|")) { let n = f.split(":")[0].replace(/\+/g, " "); try { n = decodeURIComponent(n); } catch (e) {} if (n) fams.push(n); }
  }
  return fams;
}
// Our stylesheet for the families a Google address asks for, or null if we don't serve them all in one sheet.
const PI_G_SHEETS = [[PI_G_CSS, ["Inter", "Gilda Display"]], [PI_G_CSS_RS, ["DM Sans", "Fraunces"]]];
function piGoogleOurs(fams) {
  if (!fams || !fams.length) return null;
  for (const [css, has] of PI_G_SHEETS) if (fams.every((f) => has.indexOf(f) !== -1)) return css;
  return null;
}
// Rewrites Google font addresses inside CSS text (inline <style>, /_po2/ files, the JSON page copy).
function piGoogleCssText(s) {
  if (!s || (s.indexOf("fonts.gstatic.com") === -1 && s.indexOf("fonts.googleapis.com") === -1)) return s;
  s = s.replace(PI_G_GSTATIC, (m, fam, ver, id) => {
    const file = PI_G_BYG[fam + "/" + ver + "/" + id];
    if (!file) { piCount("google.unknown.gstatic", 1); return m; }
    piCount("google.font.url", 1);
    const sl = m.indexOf("\\u002F") !== -1 ? "\\u002F" : m.indexOf("\\/") !== -1 ? "\\/" : "/";
    return sl + "fonts" + sl + "ae" + sl + file;
  });
  s = s.replace(PI_G_IMPORT, (m, q, query) => {
    const css = piGoogleOurs(piGoogleFamilies("?" + query));
    if (!css) { piCount("google.unknown.import", 1); return m; }
    piCount("google.font.import", 1);
    return "@import url(" + q + css + q + ")";
  });
  return s;
}
// Adds pig=1 to every /_po2/ stylesheet address (HTML and Link header), so browsers fetch the rewritten copy once
// instead of keeping one with Google addresses for a year. Every part counts, not only those that hold Google
// addresses today: their names change whenever the blocks that make them change (the Restyle and header styles did
// on 23 Dec 2026), and a name seen before our deploy may already sit in a browser's cache.
function piGooglePo2Bust(s) {
  if (!s || s.indexOf("_po2") === -1) return s;
  return s.replace(PI_G_PO2RE, (m, pre, name, q) => {
    if (q && /[?&]pig=1(?:&|$)/.test(q.replace(/&amp;/g, "&"))) return m;
    piCount("google.po2.bust", 1);
    return pre + name + (q ? q + (q.length > 1 ? (q.indexOf("&amp;") !== -1 ? "&amp;" : "&") : "") : "?") + "pig=1";
  });
}
function piGoogleLinks(s) {
  return s.replace(/<link\b[^<>]*>/gi, (tag) => {
    if (tag.indexOf("fonts.googleapis.com") === -1 && tag.indexOf("fonts.gstatic.com") === -1) return tag;
    if (/\brel=\\?["']?\s*(?:preconnect|dns-prefetch)\b/i.test(tag)) { piCount("google.link.preconnect", 1); return ""; }
    const href = new RegExp(String.raw`(\bhref=\\?["']?)((?:https?:)?${PI_G_SL}${PI_G_SL}fonts\.(?:googleapis|gstatic)\.com[^"'\\\s>]*)`, "i").exec(tag);
    if (!href) { piCount("google.unknown.link", 1); return tag; }
    if (href[2].indexOf("fonts.googleapis.com") !== -1) {
      const css = piGoogleOurs(piGoogleFamilies(href[2]));
      if (!css) { piCount("google.unknown.link", 1); return tag; }
      piCount("google.link.css", 1);
      return tag.slice(0, href.index) + href[1] + css + tag.slice(href.index + href[0].length);
    }
    // a font file on fonts.gstatic.com (e.g. a font preload): ours if we have it, otherwise drop the hint
    const t2 = piGoogleCssText(tag);
    if (t2.indexOf("fonts.gstatic.com") === -1) return t2;
    if (/\brel=\\?["']?\s*preload\b/i.test(tag)) { piCount("google.link.fontpreload", 1); return ""; }
    piCount("google.unknown.link", 1);
    return tag;
  });
}
const PI_G_STYLE = '<style id="pi-g-css">.rs-mapx .pi-map-ph{background-color:#E9ECEF;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'%232F4558\' fill-opacity=\'.6\' d=\'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z\'/%3E%3C/svg%3E"),linear-gradient(rgba(255,255,255,.75) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.75) 1px,transparent 1px);background-repeat:no-repeat,repeat,repeat;background-position:50% 50%,0 0,0 0;background-position:50% max(50%,133px),0 0,0 0;background-size:34px 34px,40px 40px,40px 40px}' +
  // pin and ring sit below the buttons and note (note ends 87 px from the top): centre at max(50%, 150 px); smaller
  // ring at <=374 px wide, none at <=340 px (the note wraps there); old browsers without max() keep 50%
  "html .rs-mapx .rs-map-img.pi-map-ph+.rs-map-ring{top:50%;top:max(50%,150px)}" +
  ".rs-mapx .rs-map-btns .pi-gm-note{flex:0 0 100%;display:block;margin:0;line-height:0}" +
  ".rs-mapx .rs-map-btns .pi-gm-note>span{display:inline-block;max-width:100%;padding:4px 8px;background:rgba(255,255,255,.92);color:#56606A;font:400 12px/1.4 var(--sans,Inter,system-ui,sans-serif)}" +
  ".rs-mapx.rs-map-on .pi-gm-note{display:none}" +
  "@media (max-width:374px){.rs-mapx .pi-map-ph{background-position:50% max(50%,118px),0 0,0 0}html .rs-mapx .rs-map-img.pi-map-ph+.rs-map-ring{top:max(50%,135px);width:80px;height:80px;margin:-40px 0 0 -40px}}" +
  "@media (max-width:340px){.rs-mapx .pi-map-ph{background-position:50% max(50%,113px),0 0,0 0}html .rs-mapx .rs-map-img.pi-map-ph+.rs-map-ring{display:none}}</style>";
// Sold-page map boxes: Google's picture -> plain placeholder; W21 note in every map box served by this Worker.
function piGoogleMaps(s) {
  let style = false;
  if (s.indexOf("maps.googleapis.com") !== -1) {
    s = s.replace(PI_G_STATICMAP, (tag) => {
      const q = tag.indexOf('\\"') !== -1 ? '\\"' : '"';
      const c = /\bclass=\\?["']([^"'\\]*)/.exec(tag);
      piCount("google.map.static", 1);
      style = true;
      return "<span class=" + q + ((c ? c[1] + " " : "") + "pi-map-ph").trim() + q + " aria-hidden=" + q + "true" + q + (q === '"' ? "></span>" : "><\\u002Fspan>");
    });
  }
  if (s.indexOf('<p class="rs-map-small">The map comes from Google and loads only when you ask for it.</p>') !== -1) {
    s = piRep(s, '<p class="rs-map-small">The map comes from Google and loads only when you ask for it.</p>', '<p class="rs-map-small">' + PI_G_NOTE + "</p>", "google.map.note-band");
  }
  if (s.indexOf("rs-map-btns") !== -1) {
    // every map box (sold pages: "rs-map rs-mapx", town/area bands: "rs-map"), also in the JSON page copy (\" quotes)
    const re = /<div class=(\\?")rs-map( rs-mapx)?\1[^<>]*\bdata-(?:map|sv)=/g;
    const at = []; let m;
    while ((m = re.exec(s))) at.push([m.index, m[1], !!m[2]]);
    for (let i = at.length - 1; i >= 0; i--) {
      const [start, q, x] = at[i];
      const b = s.indexOf("<div class=" + q + "rs-map-btns" + q + ">", start);
      if (b === -1 || (i + 1 < at.length && b > at[i + 1][0])) continue;
      const ends = ["</div>", "<\\/div>", "<\\u002Fdiv>"].map((t) => [s.indexOf(t, b), t]).filter((a) => a[0] !== -1).sort((a, c) => a[0] - c[0]);
      if (!ends.length) continue;
      const [e, close] = ends[0];
      if (x) {
        if (s.slice(b, e).indexOf("pi-gm-note") !== -1) continue;
        const sc = q === '"' ? "</span>" : "<\\u002Fspan>";
        s = s.slice(0, e) + "<span class=" + q + "pi-gm-note" + q + "><span>" + PI_G_NOTE + sc + sc + s.slice(e);
        piCount("google.map.note", 1);
        style = true;
      } else {
        const after = e + close.length;
        if (s.slice(after, after + 160).indexOf(PI_G_NOTE) !== -1) continue;
        s = s.slice(0, after) + "<p class=" + q + "rs-map-small" + q + ">" + PI_G_NOTE + (q === '"' ? "</p>" : "<\\u002Fp>") + s.slice(after);
        piCount("google.map.note-band", 1);
      }
    }
  }
  if ((style || s.indexOf("pi-map-ph") !== -1 || s.indexOf("pi-gm-note") !== -1) && s.indexOf('id="pi-g-css"') === -1) {
    const h = s.indexOf("</head>");
    if (h !== -1) { s = s.slice(0, h) + PI_G_STYLE + s.slice(h); piCount("google.style", 1); }
  }
  return s;
}
function piGoogle(s, path, url) {
  if (!s) return s;
  if (s.indexOf("fonts.googleapis.com") !== -1 || s.indexOf("fonts.gstatic.com") !== -1) {
    s = piGoogleLinks(s);
    s = piGoogleCssText(s);
  }
  s = piGooglePo2Bust(s);
  if (s.indexOf("rs-map") !== -1 || s.indexOf("maps.googleapis.com") !== -1) s = piGoogleMaps(s);
  const left = (s.match(/fonts\.googleapis\.com|fonts\.gstatic\.com|maps\.googleapis\.com/g) || []).length;
  if (left) piCount("google.left", left);
  return s;
}
// Link response header: drops fonts.googleapis.com / fonts.gstatic.com entries (Cloudflare turns them into 103 Early
// Hints, which open a connection to Google), keeps the rest, and gives the /_po2/ preloads the same address as the page.
function piGoogleLinkSplit(v) {
  const out = []; let cur = "", lt = false, qt = false;
  for (let i = 0; i < v.length; i++) {
    const c = v[i];
    if (qt) { cur += c; if (c === "\\" && i + 1 < v.length) { cur += v[++i]; } else if (c === '"') qt = false; continue; }
    if (c === '"') qt = true; else if (c === "<") lt = true; else if (c === ">") lt = false;
    if (c === "," && !lt) { if (cur.trim()) out.push(cur.trim()); cur = ""; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function piGoogleHeaders(h) {
  const v = h && h.get("link");
  if (!v || (v.indexOf("fonts.g") === -1 && v.indexOf("_po2") === -1)) return h;
  const parts = piGoogleLinkSplit(v);
  const keep = [];
  for (const p of parts) {
    const u = /^<\s*([^>]*)>/.exec(p);
    if (u && /^(?:https?:)?\/\/fonts\.(?:googleapis|gstatic)\.com(?:[/:?#]|$)/i.test(u[1].trim())) { piCount("google.header.drop", 1); continue; }
    keep.push(piGooglePo2Bust(p));
  }
  const nv = keep.join(", ");
  if (nv === v) return h;
  if (keep.length) h.set("link", nv); else h.delete("link");
  return h;
}
// ---- /fonts/ae/* and /_po2/*.css ----
const PI_G_MEM = new Map();
function piGoogleB64(b) { const t = atob(b); const a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; }
async function piGoogleSha(a) { const d = new Uint8Array(await crypto.subtle.digest("SHA-256", a)); let x = ""; for (const c of d) x += (c < 16 ? "0" : "") + c.toString(16); return x; }
async function piGoogleFontBytes(name, f, url, ctx) {
  if (PI_G_MEM.has(name)) return PI_G_MEM.get(name);
  let b = null;
  if (f.b64) b = piGoogleB64(f.b64);
  else {
    const cache = typeof caches !== "undefined" && caches && caches.default ? caches.default : null;
    const key = new Request(url.origin + "/fonts/ae/" + name + "?pi-src=" + f.sha.slice(0, 16));
    if (cache) { try { const hit = await cache.match(key); if (hit) { const x = new Uint8Array(await hit.arrayBuffer()); if (x.length) b = x; } } catch (e) {} }
    if (!b) {
      const srcs = [];
      if (PI_FONT_SHA) srcs.push(PI_G_REPO + PI_FONT_SHA + "/site-assets/fonts/" + name);
      srcs.push("https://fonts.gstatic.com/s/" + f.g + ".woff2");
      for (const src of srcs) {
        try {
          const r = await fetch(src, { cf: { cacheEverything: true, cacheTtl: 31536000 } });
          if (!r.ok) continue;
          const x = new Uint8Array(await r.arrayBuffer());
          if ((await piGoogleSha(x)) === f.sha) { b = x; break; }
        } catch (e) {}
      }
      if (b && cache) {
        try {
          const put = cache.put(key, new Response(b, { headers: { "content-type": "font/woff2", "cache-control": "public, max-age=31536000, immutable" } }));
          if (ctx && ctx.waitUntil) ctx.waitUntil(put.catch(() => {})); else await put;
        } catch (e) {}
      }
    }
  }
  if (b) PI_G_MEM.set(name, b);
  return b;
}
async function piGoogleRoute(request, url, env, ctx) {
  const p = url.pathname;
  const head = request.method === "HEAD";
  if (p.indexOf("/fonts/ae/") === 0) {
    const name = p.slice(10);
    const base = { "access-control-allow-origin": "*", "x-content-type-options": "nosniff" };
    if (name === "site.css" || name === "rs.css") {
      const pinned = url.searchParams.get("v") === (name === "rs.css" ? PI_G_RS_V : PI_G_FONT_V);
      return new Response(head ? null : piGoogleSiteCss(name), { headers: { ...base, "content-type": "text/css; charset=utf-8", "cache-control": pinned ? "public, max-age=31536000, immutable" : "public, max-age=3600" } });
    }
    const f = Object.prototype.hasOwnProperty.call(PI_G_FONTS, name) ? PI_G_FONTS[name] : null;
    if (!f) return new Response(head ? null : "Not found", { status: 404, headers: { ...base, "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" } });
    const b = await piGoogleFontBytes(name, f, url, ctx);
    if (!b) return new Response(head ? null : "Font unavailable", { status: 503, headers: { ...base, "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "60" } });
    return new Response(head ? null : b, { headers: { ...base, "content-type": "font/woff2", "content-length": String(b.length), "cache-control": "public, max-age=31536000, immutable" } });
  }
  if (p.indexOf("/_po2/") === 0 && /\.css$/.test(p) && typeof PI_INNER !== "undefined" && PI_INNER && typeof PI_INNER.fetch === "function") {
    let req = request;
    if (url.searchParams.has("pig")) { const u = new URL(url.toString()); u.searchParams.delete("pig"); req = new Request(u.toString(), request); }
    const res = await PI_INNER.fetch(req, env, ctx);
    if (!res || res.status !== 200 || head || !res.body || res.headers.get("content-encoding")) return res;
    if ((res.headers.get("content-type") || "").indexOf("text/css") === -1) return res;
    const text = await res.text();
    const out = piGoogleCssText(text);
    const hd = new Headers(res.headers);
    if (out !== text) { hd.delete("content-length"); hd.delete("etag"); }
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  }
  return null;
}
