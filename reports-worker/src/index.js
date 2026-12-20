// assured-reports: the market report pages of assuredestates.co.uk.
//   /market-reports              hub
//   /house-prices/<town>         town and county reports
//   /house-prices/<district>     postcode reports
//   /house-prices/sitemap.xml    sitemap of all of the above
// Everything else that reaches this Worker is handed straight to the main site.
//
// Bindings: SITE (service: site-contact-details) gives the identical header and footer.
// Vars:     SITE_ORIGIN, DATA_URL (folder of the figures: site-data/reports in the GitHub repository).
// The figures are small ready-made JSON files (tools/sold-prices/reports.py builds them once a month), so a
// request costs at most two fetches and very little CPU: fine on the free plan.
import { hubPage, townPage, districtPage, notFoundPage, sitemapXml, merge } from "./render.js";

const DATA_DEFAULT = "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data/reports";
const DATA_TTL = 10 * 60 * 1000, SHELL_TTL = 60 * 1000;
const mem = new Map();
const PLAIN = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>x</title><link rel="stylesheet" href="/guides/guides.css?c=3"></head><body><header style="padding:18px 32px;font:800 22px Helvetica,Arial,sans-serif"><a href="/" style="color:#181A1F;text-decoration:none">Assured Estates</a></header><main></main><footer style="padding:30px 32px;color:#5B5E66;font:14px Helvetica,Arial,sans-serif">Assured Estates is a trading name of Assured Estates Group Limited.</footer></body></html>`;

const origin = (env, req) => env.SITE_ORIGIN || new URL(req.url).origin;

async function data(env, file) {
  const key = "d:" + file, hit = mem.get(key);
  if (hit && Date.now() - hit.at < DATA_TTL) return hit.v;
  try {
    const r = await fetch((env.DATA_URL || DATA_DEFAULT).replace(/\/$/, "") + "/" + file, { cf: { cacheTtl: 600, cacheEverything: true } });
    if (!r.ok) throw new Error("data " + file + " " + r.status);
    const v = await r.json();
    mem.set(key, { at: Date.now(), v });
    return v;
  } catch (e) {
    console.log(String(e));
    if (hit) return hit.v;            // keep serving the last good copy if GitHub is slow or down
    throw e;
  }
}

async function shell(env, req) {
  const acct = /(?:^|;\s*)ae_in=1(?:;|$)/.test(req.headers.get("cookie") || "") ? "1" : "0";
  const key = "s:" + acct, hit = mem.get(key);
  if (hit && Date.now() - hit.at < SHELL_TTL) return hit.v;
  if (env.SITE) {
    try {
      const r = await env.SITE.fetch(new Request(origin(env, req) + "/glossary", { headers: { "user-agent": "assured-reports", ...(acct === "1" ? { cookie: "ae_in=1" } : {}) } }));
      const html = r.ok ? await r.text() : "";
      if (html.includes("<main") && html.includes("</main>") && html.includes("</head>")) { mem.set(key, { at: Date.now(), v: html }); return html; }
      console.log("shell: unexpected page", r.status);
    } catch (e) { console.log("shell fail", String(e)); }
  }
  return hit ? hit.v : PLAIN;
}

const redirect = (to) => new Response(null, { status: 301, headers: { location: to, "cache-control": "public, max-age=3600" } });

async function respond(env, req, page) {
  const html = merge(await shell(env, req), page, origin(env, req));
  return new Response(html, { status: page.status || 200, headers: {
    "content-type": "text/html; charset=utf-8", "cache-control": page.noindex ? "no-store" : "public, max-age=300",
    "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin", ...(page.noindex ? { "x-robots-tag": "noindex" } : {}) } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), raw = url.pathname;
    const mine = raw === "/market-reports" || raw.startsWith("/market-reports/") || raw === "/house-prices" || raw.startsWith("/house-prices/");
    if (!mine) return env.SITE ? env.SITE.fetch(req) : new Response("Not found", { status: 404 });
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });

    const p = raw.replace(/\/+$/, "").toLowerCase();
    if (p === "/house-prices") return redirect("/market-reports");
    if (p !== raw) return redirect(p + url.search);

    try {
      const base = origin(env, req);
      const index = await data(env, "index.json");
      if (p === "/market-reports") return respond(env, req, hubPage(index, base));
      if (p === "/house-prices/sitemap.xml") return new Response(sitemapXml(index, base), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
      const m = /^\/house-prices\/([a-z0-9-]+)$/.exec(p);
      if (m) {
        const town = index.towns.find((t) => t.slug === m[1]);
        if (town) return respond(env, req, townPage(await data(env, `town/${town.slug}.json`), index, base));
        const dist = index.districts.find((d) => d.d.toLowerCase() === m[1]);
        if (dist) return respond(env, req, districtPage(await data(env, `district/${dist.d}.json`), index, base));
      }
      return respond(env, req, notFoundPage());
    } catch (e) {
      console.log("report fail", p, String(e));
      return new Response("This report is being updated. Please try again in a few minutes.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "120", "cache-control": "no-store", "x-robots-tag": "noindex" } });
    }
  },
};
