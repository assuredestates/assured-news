// assured-reports: the market report pages of assuredestates.co.uk.
//   /market-reports              hub
//   /house-prices/<town>         town and county reports
//   /house-prices/<district>     postcode reports
//   /house-valuation-<town>      how to find out what a home there is worth (20 towns and counties)
//   /estate-agents-<place>       neighbourhood pages (the places in site-data/reports/index.json; the town pages
//                                with the same kind of address belong to the main site and are passed straight on)
//   /probate-valuation           probate valuations for executors
//   /house-prices/sitemap.xml    sitemap of all of the above
// Everything else that reaches this Worker is handed straight to the main site.
//
// Bindings: SITE (service: site-contact-details) gives the identical header, footer and enquiry form.
//           PD (KV, optional) keeps the "market right now" figures; see src/market.js.
// Vars:     SITE_ORIGIN, DATA_URL (folder of the figures: site-data/reports in the GitHub repository),
//           PD_DAILY_CREDITS and PD_MONTHLY_CREDITS (ceilings on PropertyData use).
// Secrets:  PROPERTYDATA_KEY (optional; without it the market section is left out),
//           GMAPS_KEY (optional; the site's own Google Maps key, locked to this website, for the click-to-load map).
// The sold-price figures are small ready-made JSON files (tools/sold-prices/reports.py builds them once a month),
// so a request costs at most two fetches and very little CPU: fine on the free plan.
import { hubPage, townPage, districtPage, valuationPage, placePage, probatePage, notFoundPage, sitemapXml, merge } from "./render.js";
import { forPage, refresh, show } from "./market.js";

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

const busy = () => new Response("This page is being updated. Please try again in a few minutes.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "120", "cache-control": "no-store", "x-robots-tag": "noindex" } });
const redirect = (to) => new Response(null, { status: 301, headers: { location: to, "cache-control": "public, max-age=3600" } });

async function respond(env, req, page) {
  const html = merge(await shell(env, req), page, origin(env, req));
  return new Response(html, { status: page.status || 200, headers: {
    "content-type": "text/html; charset=utf-8", "cache-control": page.noindex ? "no-store" : "public, max-age=300",
    "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin", ...(page.noindex ? { "x-robots-tag": "noindex" } : {}) } });
}

// The live market figures for the districts a page shows. A postcode page seen for the first time waits for its
// own figures (a few seconds, once); otherwise a refresh that is due runs after the page has been sent.
async function market(env, ctx, req, districts, wait) {
  try {
    const now = Math.floor(Date.now() / 1000);
    const m = await forPage(env, districts, now);
    if (req.method === "GET" && m.todo.length) {
      const D = m.missing[0] || m.todo[0];
      if (wait && m.missing.includes(D)) { const s = show(await refresh(env, D, now), now); if (s) m.live[D] = s; }
      else if (ctx && ctx.waitUntil) ctx.waitUntil(refresh(env, D, now));
    }
    return m.live;
  } catch (e) { console.log("market fail", String(e)); return {}; }
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), raw = url.pathname;
    const agents = /^\/estate-agents-[a-z0-9-]+\/?$/i.test(raw);     // ours only when it is one of the places in the index
    const mine = raw === "/market-reports" || raw.startsWith("/market-reports/") || raw === "/house-prices" || raw.startsWith("/house-prices/") || /^\/house-valuation-[a-z0-9-]+\/?$/i.test(raw) ||
      agents || /^\/probate-valuation\/?$/i.test(raw);
    const pass = () => (env.SITE ? env.SITE.fetch(req) : new Response("Not found", { status: 404 }));
    if (!mine) return pass();

    const p = raw.replace(/\/+$/, "").toLowerCase();
    if (agents) {
      // A town page of the main site (/estate-agents-stoke-on-trent) must never depend on this Worker's data:
      // unless the index is at hand and lists the place, the request goes to the main site untouched.
      let known = false, blind = false;
      try { known = ((await data(env, "index.json")).places || []).some((x) => "/estate-agents-" + x.slug === p); } catch (e) { blind = true; console.log("index fail", String(e)); }
      if (!known) {
        const r = await pass();
        // With no index we cannot tell a neighbourhood page from a mistyped address, so "not found" from the main
        // site becomes "try again shortly": a search engine must not be told one of our pages has gone.
        return blind && r.status === 404 ? busy() : r;
      }
    }
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    if (p === "/house-prices") return redirect("/market-reports");
    if (p !== raw) return redirect(p + url.search);

    try {
      const base = origin(env, req);
      const index = await data(env, "index.json");
      if (p === "/probate-valuation") return respond(env, req, probatePage(index, base));
      if (agents) {
        const pl = await data(env, `place/${p.slice("/estate-agents-".length)}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, pl.districts.filter((d) => has.has(d)), false);
        return respond(env, req, placePage(pl, index, base, { live }));
      }
      if (p === "/market-reports") return respond(env, req, hubPage(index, base));
      if (p === "/house-prices/sitemap.xml") return new Response(sitemapXml(index, base), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
      const v = /^\/house-valuation-([a-z0-9-]+)$/.exec(p);
      if (v) {
        const town = index.towns.find((t) => t.slug === v[1]);
        if (!town) return env.SITE ? env.SITE.fetch(req) : respond(env, req, notFoundPage());   // not one of ours: the main site answers
        const t = await data(env, `town/${town.slug}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
        return respond(env, req, valuationPage(t, index, base, { live }));
      }
      const m = /^\/house-prices\/([a-z0-9-]+)$/.exec(p);
      if (m) {
        const town = index.towns.find((t) => t.slug === m[1]);
        const mapKey = env.GMAPS_KEY || "";
        if (town) {
          const t = await data(env, `town/${town.slug}.json`);
          const has = new Set(index.districts.map((d) => d.d));       // only postcodes that have their own report
          const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
          return respond(env, req, townPage(t, index, base, { live, mapKey }));
        }
        const dist = index.districts.find((d) => d.d.toLowerCase() === m[1]);
        if (dist) {
          const d = await data(env, `district/${dist.d}.json`);
          const live = await market(env, ctx, req, [dist.d], true);
          return respond(env, req, districtPage(d, index, base, { live, mapKey }));
        }
      }
      return respond(env, req, notFoundPage());
    } catch (e) {
      console.log("report fail", p, String(e));
      return busy();
    }
  },
};
