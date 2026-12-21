// Pages this Worker serves inside the site's own header and footer (/book-a-valuation, /local-data/...). The frame
// (head, header, footer, scripts) is borrowed from the live /glossary page, the same way the report pages do it, and
// only <main> plus the title, descriptions, canonical address and structured data are swapped.
export const FRAME_PATH = "/glossary";
export const SITE_URL = "https://assuredestates.co.uk";

export function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

// crumbs: [[name, path]] after Home; the last one is this page.
export function fillFrame(frame, { path, title, desc, crumbs, main, ld }) {
  const a = frame.indexOf("<main"), b = frame.indexOf("</main>");
  if (a < 0 || b < a || frame.indexOf("<main", a + 5) !== -1) return null;
  // Only the part before <main> (head and header) needs changing, so the page body is not searched.
  let head = frame.slice(0, a);
  const url = SITE_URL + path;
  head = head
    .replace(/<title>[\s\S]*?<\/title>/, "<title>" + esc(title) + "</title>")
    .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(desc) + '">')
    .replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + url + '">')
    .replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + esc(title) + '">')
    .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + esc(desc) + '">')
    .replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + url + '">')
    .replace(/<meta name="twitter:title" content="[^"]*">/, '<meta name="twitter:title" content="' + esc(title) + '">')
    .replace(/<meta name="twitter:description" content="[^"]*">/, '<meta name="twitter:description" content="' + esc(desc) + '">');
  // The frame's structured data describes the glossary; swap it for this page's breadcrumb (and any extra items).
  const items = [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" }]
    .concat((crumbs || []).map(([name, p], i) => ({ "@type": "ListItem", position: i + 2, name, item: SITE_URL + p })));
  const blocks = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items }].concat(ld || []);
  const tags = blocks.map((x) => '<script type="application/ld+json">' + JSON.stringify(x).replace(/</g, "\\u003c") + "</script>").join("");
  const LD = /<script type="application\/ld\+json">[\s\S]*?<\/script>/g;
  let first = true;
  head = head.replace(LD, () => (first ? ((first = false), tags) : ""));
  let tail = frame.slice(b + 7).replace(LD, () => (first ? ((first = false), tags) : ""));
  if (first) head = head.replace("</head>", tags + "</head>");
  const html = head + main + tail;
  return html;
}

// The frame page, kept in Cloudflare's cache for ten minutes. Returns { frame, fresh } or null.
export async function getFrame(env, fetchImpl = fetch) {
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request(SITE_URL + "/ae-data/frame-cache/v2" + FRAME_PATH);
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return { frame: await hit.text(), fresh: false };
  }
  // A Worker's own fetch to this domain skips the other Workers and goes straight to the origin, so the finished
  // page (header, footer, styles) comes through the service binding SITE to the main Worker.
  const req = new Request(SITE_URL + FRAME_PATH, { headers: { accept: "text/html", "user-agent": "assured-data" } });
  const r = await (env.SITE && typeof env.SITE.fetch === "function" ? env.SITE.fetch(req) : fetchImpl(req));
  if (!r.ok) return null;
  return { frame: await r.text(), fresh: true };
}

// Only a frame that built a page is kept, so one bad answer is not reused for ten minutes.
export function keepFrame(ctx, frame) {
  const cache = typeof caches !== "undefined" ? caches.default : null;
  if (!cache || !ctx || !ctx.waitUntil) return;
  ctx.waitUntil(cache.put(new Request(SITE_URL + "/ae-data/frame-cache/v2" + FRAME_PATH),
    new Response(frame, { headers: { "cache-control": "public, max-age=600" } })));
}
