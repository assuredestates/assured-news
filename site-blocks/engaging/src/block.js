// ---------- Engaging pages (21 December 2026) ----------
// Asked 21 Dec 2026: "can you make sure all the pages actually look interesting and engaging, rather than AI slop"
// (thread "Make every page engaging, not generic"). This block wraps the finished Worker, so it sees each page last.
// It links one stylesheet (served by this block at EN_CSS_PATH, cached a year; the name changes with its content) and
// makes exact text swaps on the pages listed for each swap; nothing inside the older blocks is edited.
//   1. Icon-box grids (ul.px-tiles, 126 pages) become numbered, editorial lists without the icons.
//   2. Bullet lists inside guides stay plain lists instead of boxes with random icons.
//   3. Guides open like an article: light header, photo under the title, the short answer as a pull-out.
//   4. The end of each page: related links as plain text (no pills), the calculators strip removed (the same links
//      are in the footer), the long list of site links moved below the portal logos so it reads as part of the footer.
//   5. Text swaps (src/swaps.json in the assured-news repository): stock lines, and guide examples set in Shirley,
//      Olton and Hall Green moved to towns across the area we cover.
//   6. Homepage "What a Friday update looks like" (asked: "show it like an email message"): the small grey note is
//      swapped for an example email (src/friday/ in the repository). The Restyle block still writes the old note.
//   7. Town pages (/estate-agents-<place>): a script (src/town/ in the repository, served at EN_TOWN_PATH) adds
//      "At a glance" tiles under "Living in <place>" and folds the local data sections that /ae-data/site.js adds
//      (owned by the data service) into tap-to-open rows in a buyer's order, each with a one-line takeaway.
// The build can make a Friday-box-only version (EN_PORTALS false, only that swap and its CSS); a full build replaces it.
// OFF SWITCH: set EN_ON to false. Undo: delete the block and put `export default ` back where this block's
// `const EN_INNER = ` sits.
const EN_ON = true;
const EN_PORTALS = __PORTALS__;
const EN_CSS = __CSS__;
const EN_CSS_PATH = __CSSPATH__;
const EN_TOWN_JS = __TOWNJS__;
const EN_TOWN_PATH = __TOWNPATH__;
// Full build: one cached stylesheet for every page. Friday-only build: the few rules sit in the homepage itself,
// so the page and its styles can never come from two different versions.
const EN_LINK = EN_PORTALS ? '<link rel="stylesheet" href="' + EN_CSS_PATH + '" id="en-css">' : '<style id="en-css">' + EN_CSS + '</style>';
// Address -> [[before, after], ...]. Built from src/swaps.json, where each swap lists the pages it was found on.
const EN_SWAPS = new Map(__SWAPS__);
// Text as it sits inside the JSON template of the bundler pages: quotes escaped, "</" written as "<\u002F".
function enTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function enSwap(h, a, b) { return h.indexOf(a) < 0 ? h : h.split(a).join(b); }
// The portal logos go above the long list of site links, so that list sits against the footer.
function enPortals(h) {
  const n0 = h.indexOf('<nav class="gl-band"'); if (n0 < 0) return h;
  const n1 = h.indexOf("</nav>", n0); if (n1 < 0) return h;
  const nEnd = n1 + 6;
  let p0 = nEnd; while (p0 < h.length && /\s/.test(h[p0])) p0++;
  if (!h.startsWith('<section class="pt-band-portals"', p0)) return h;
  const p1 = h.indexOf("</section>", p0); if (p1 < 0) return h;
  const pEnd = p1 + 10;
  if (h.slice(p0 + 8, p1).indexOf("<section") >= 0) return h;
  return h.slice(0, n0) + h.slice(p0, pEnd) + h.slice(nEnd, p0) + h.slice(n0, nEnd) + h.slice(pEnd);
}
function enPage(h, path) {
  if (h.indexOf("</head>") < 0 || h.indexOf('id="en-css"') >= 0) return h;
  const rules = EN_SWAPS.get(path);
  if (rules) for (const r of rules) {
    h = enSwap(h, r[0], r[1]);
    const a = enTpl(r[0]);
    if (a !== r[0]) h = enSwap(h, a, enTpl(r[1]));
  }
  if (EN_PORTALS) h = enPortals(h);
  // Town pages: the glance tiles and folds script, after the data service's own script (both deferred, so in order).
  if (EN_PORTALS && EN_TOWN_JS && /^\/estate-agents-[a-z0-9-]+$/.test(path) && h.indexOf('<h2 id="living"') >= 0) {
    const b = h.lastIndexOf("</body>");
    if (b >= 0) h = h.slice(0, b) + '<script src="' + EN_TOWN_PATH + '" defer></script>' + h.slice(b);
  }
  // Bundler pages (/sell, /fees, ...) rebuild the page from a JSON template: the link goes in there too.
  const t = h.indexOf("<\\u002Fhead>");
  if (t >= 0) h = h.slice(0, t) + enTpl(EN_LINK) + h.slice(t);
  const i = h.indexOf("</head>");
  return h.slice(0, i) + EN_LINK + h.slice(i);
}
async function enFetch(request, env, ctx, inner) {
  if (!EN_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  const url = new URL(request.url);
  if (EN_TOWN_JS && url.pathname === EN_TOWN_PATH) return new Response(EN_TOWN_JS, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=31536000, immutable" } });
  if (url.pathname === EN_CSS_PATH) return new Response(EN_CSS, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "public, max-age=31536000, immutable" } });
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  // Friday-box-only build: every other page passes straight through, unread.
  if (!EN_PORTALS && !EN_SWAPS.has(path)) return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    const text = await res.text();
    let out = text;
    try { out = enPage(text, path); } catch (e) { out = text; }
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return res; }
}
export default Object.assign({}, EN_INNER, { fetch(request, env, ctx) { return enFetch(request, env, ctx, EN_INNER); } });
// ---------- end of Engaging pages ----------
