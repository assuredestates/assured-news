// ---- stats: Umami without the part after "?" in web addresses ----
// cookies.md "Visit statistics" and privacy.md "Website use": the pages viewed "without anything after a "?" in the
// web address". Umami's tracker drops the query string from the page address and from the referrer of every page
// view and every umami.track() event when its script tag has data-exclude-search="true" (tracker source
// src/tracker/index.ts: excludeSearch = config('exclude-search') === 'true'; normalize() clears u.search for
// currentUrl and currentRef, and getPayload() uses them for page views and events alike). Visitors turn statistics
// off with localStorage "umami.disabled" (any non-empty value; the tracker checks it before every send). The cookie
// notice's switch that sets it belongs to the legal part.
// Every page has one tag, <script defer src="https://cloud.umami.is/script.js" data-website-id="...">; the rule adds
// the attribute (last, before ">") to any Umami script tag that lacks it, raw or inside a bundler page's JSON template. Count:
// stats:exclude-search.
const PI_STATS_RE = /(?:<|\\u003[Cc])script\b[^<>]*?cloud\.umami\.is(?:\/|\\\/|\\u002F)script\.js[^<>]*>/g;
function piStats(s, path, url) {
  if (!s || s.indexOf("cloud.umami.is") === -1) return s;
  let n = 0;
  const out = s.replace(PI_STATS_RE, (tag) => {
    if (tag.indexOf("data-exclude-search") !== -1) return tag;
    n++;
    const q = tag.indexOf('\\"') !== -1 ? '\\"' : '"';
    return tag.slice(0, -1).replace(/\s*\/$/, "") + " data-exclude-search=" + q + "true" + q + ">";
  });
  piCount("stats:exclude-search", n);
  return out;
}
