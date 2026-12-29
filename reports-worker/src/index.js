// assured-reports: the market report pages of assuredestates.co.uk.
//   /market-reports              hub
//   /house-prices/<town>         town and county reports
//   /house-prices/<district>     postcode reports
//   /house-prices/<district>/<street>  street pages (streets with eight or more sales in two years)
//   /house-valuation-<town>      how to find out what a home there is worth (one per town and county report)
//   /sell-my-house-fast-<town>   the real ways to sell quickly there, with how fast homes are selling now
//   /estate-agents-<place>       neighbourhood pages (the places in site-data/reports/index.json; the town pages
//                                with the same kind of address belong to the main site and are passed straight on)
//   /probate-valuation           probate valuations for executors
//   /house-prices/sitemap.xml    sitemap of all of the above
//   /house-prices/frag/invest/<town>  rents and yields block for the main site's auction pages (HTML piece, noindex)
//   /house-prices/fu/add, /house-prices/fu/stop  the one-week follow-up email after an instant valuation (followup.js)
//                                (opening an unsubscribe link shows a button; only the press, a POST, unsubscribes)
//   /house-prices/sv?pc=<postcode>  where a postcode is, for the Street View buttons (JSON; only with GMAPS_KEY)
// Everything else that reaches this Worker is handed straight to the main site.
//
// Bindings: SITE (service: site-contact-details) gives the identical header, footer and enquiry form.
//           PD (KV, optional) keeps the "market right now" figures (src/market.js) and the schools, crime and
//           flood figures (src/local.js).
// Vars:     SITE_ORIGIN, DATA_URL (folder of the figures: site-data/reports in the GitHub repository),
//           PD_DAILY_CREDITS and PD_MONTHLY_CREDITS (ceilings on PropertyData use).
// Secrets:  PROPERTYDATA_KEY (optional; without it the market section is left out),
//           GMAPS_KEY (optional; the site's own Google Maps key, locked to this website, for the click-to-load map,
//           the view from above and the Street View buttons: all the free Maps Embed API).
// The sold-price figures are small ready-made JSON files (tools/sold-prices/reports.py builds them once a month),
// so a request costs at most two fetches and very little CPU: fine on the free plan.
import { MERGED, hubPage, townPage, districtPage, streetPage, valuationPage, sellFastPage, feesPage, placePage, auctionPlacePage, typePage, siteMapPage, editorialPage, TYPE_ROOT, probatePage, sellAuctionPage, cashPage, listPage, CASH_TOWNS, LIST_TOWNS, notFoundPage, stopPage, sitemapXml, merge, investFragment } from "./render.js";
import { forPage, refresh, show } from "./market.js";
import { localFor, whereIs, tidyPc } from "./local.js";
import * as fu from "./followup.js";
import * as ml from "./mlist.js";
import * as mlp from "./mlpages.js";
import * as tk from "./track.js";
import { AREA_BAR_JS } from "./track.js";
import { sign, verify } from "./followup.js";

const DATA_DEFAULT = "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data/reports";
const DATA_TTL = 10 * 60 * 1000, SHELL_TTL = 60 * 1000, SHELL_EDGE = 600;   // SHELL_EDGE: seconds a borrowed page frame is kept at the edge
// The main site sends the page we borrow the frame from in two forms: the usual lean one, which links the shared
// styles and scripts as /_po2/ files, and now and then (about one answer in ten, 23 Dec 2026) a heavy one with all
// of it pasted into the page. A heavy frame made every report page about 59 KB heavier on the wire for the ten
// minutes it was kept. So: when the copy we fetched is heavy we ask once more and keep the lean one if it comes,
// and a heavy copy is kept at the edge for SHELL_HEAVY_EDGE seconds only. Never more than one extra request, so
// the main site's Worker is not loaded if it ever stops using /_po2/ files altogether.
const SHELL_HEAVY_EDGE = 60;
const leanFrame = (h) => h.includes('rel="stylesheet" href="/_po2/');
const okFrame = (h) => h.includes("<main") && h.includes("</main>") && h.includes("</head>");
const mem = new Map();
const PLAIN = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>x</title><link rel="stylesheet" href="/guides/guides.css?c=3"></head><body><header style="padding:18px 32px;font:800 22px Helvetica,Arial,sans-serif"><a href="/" style="color:#181A1F;text-decoration:none">Assured Estates</a></header><main></main><footer style="padding:30px 32px;color:#5B5E66;font:14px Helvetica,Arial,sans-serif">Assured Estates is a trading name of Assured Estates Group Limited.</footer></body></html>`;

const origin = (env, req) => env.SITE_ORIGIN || new URL(req.url).origin;

async function data(env, file) {
  const key = "d:" + file, hit = mem.get(key);
  if (hit && Date.now() - hit.at < DATA_TTL) return hit.v;
  try {
    // The ?b= part changes every ten minutes, so a copy that Cloudflare's cache or GitHub's own cache got stuck on
    // (seen 21 Dec 2026: index.json stayed old for over 20 minutes after a merge) can never outlive ten minutes.
    const b = Math.floor(Date.now() / (DATA_TTL));
    const r = await fetch((env.DATA_URL || DATA_DEFAULT).replace(/\/$/, "") + "/" + file + "?b=" + b, { cf: { cacheTtl: 600, cacheEverything: true } });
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
  // The frame is also kept in Cloudflare's cache for ten minutes, so a page view on a fresh copy of this Worker
  // does not have to run the main site's Worker again (that one is the busiest and has the least CPU to spare).
  const edge = typeof caches !== "undefined" && caches.default ? caches.default : null;
  // The ten-minute bucket in the key means a stale copy can never outlive ten minutes, even if the cache keeps it.
  // (v=2: copies kept by the version before the heavy-frame check are never read.)
  const edgeKey = new Request(origin(env, req) + "/house-prices/__frame?a=" + acct + "&v=2&b=" + Math.floor(Date.now() / 600000));
  if (edge) {
    try {
      const c = await edge.match(edgeKey), html = c ? await c.text() : "";
      if (okFrame(html)) { mem.set(key, { at: Date.now(), v: html }); return html; }
    } catch (e) { console.log("frame cache read", String(e)); }
  }
  if (env.SITE) {
    try {
      const get = async () => {
        const r = await env.SITE.fetch(new Request(origin(env, req) + "/glossary", { headers: { "user-agent": "assured-reports", ...(acct === "1" ? { cookie: "ae_in=1" } : {}) } }));
        const h = r.ok ? await r.text() : "";
        return { status: r.status, html: okFrame(h) ? h : "" };
      };
      const first = await get();
      let html = first.html;
      if (html && !leanFrame(html)) {
        try { const again = await get(); if (again.html && leanFrame(again.html)) html = again.html; } catch (e) { console.log("shell second try", String(e)); }
      }
      if (html) {
        mem.set(key, { at: Date.now(), v: html });
        if (edge) { try { await edge.put(edgeKey, new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": `public, max-age=${leanFrame(html) ? SHELL_EDGE : SHELL_HEAVY_EDGE}` } })); } catch (e) { console.log("frame cache write", String(e)); } }
        return html;
      }
      console.log("shell: unexpected page", first.status);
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
async function market(env, ctx, req, districts, wait, st) {
  try {
    const now = Math.floor(Date.now() / 1000);
    const m = await forPage(env, districts, now);
    if (req.method === "GET" && m.todo.length) {
      const D = m.missing[0] || m.todo[0];
      if (st) st.ran = true;
      if (wait && m.missing.includes(D)) { const s = show(await refresh(env, D, now), now); if (s) m.live[D] = s; }
      else if (ctx && ctx.waitUntil) ctx.waitUntil(refresh(env, D, now));
    }
    return m.live;
  } catch (e) { console.log("market fail", String(e)); return {}; }
}

// Schools, crime and flood risk for a page (src/local.js). Never waits: figures that are due are fetched after the
// page has been sent, one job a minute, and only when the market figures did not need a refresh on this view.
async function local(env, ctx, req, spec, st) {
  try {
    const l = await localFor(env, spec, Math.floor(Date.now() / 1000));
    if (l.job && req.method === "GET" && !(st && st.ran) && ctx && ctx.waitUntil) ctx.waitUntil(l.job());
    return l;
  } catch (e) { console.log("local fail", String(e)); return { loc: {}, all: {}, flood: null }; }
}
// Follow-up emails that are due go out from ordinary page views, at most every FU_EVERY seconds (this Worker has
// no timer of its own). The main site builds and sends each email; see followup.js.
const FU_EVERY = 30 * 60;
let fuLast = 0;
async function followUps(env, base, now) {
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const gate = new Request(base + "/house-prices/__fu-gate");
  if (cache) {
    if (await cache.match(gate)) return null;
    await cache.put(gate, new Response("1", { headers: { "cache-control": `public, max-age=${FU_EVERY}` } }));
  }
  const send = async (body) => {
    const r = await env.SITE.fetch(new Request(base + "/instant-valuation/follow-up", { method: "POST", headers: { "content-type": "application/json" }, body }));
    const j = await r.json().catch(() => null);
    return !!(j && j.ok);
  };
  return fu.run(env, base, send, now);
}

// ---- The monthly house price email (mlist.js, mlpages.js, monthly.js) ----
// The sign-up box shows on town and postcode reports (it posts to the main site's /register/monthly); a Worker
// variable ML_BOX = "0" hides it. The list and the run work whenever PD and PROPERTYDATA_KEY are there.
// ML_FIRST = the first month of figures to send (the "latest" sale date in index.json); earlier months are skipped.
// "20261031" skips the December 2026 figures, so the first preview comes with the January 2027 refresh. A Worker
// variable ML_FROM overrides it.
const ML_EVERY = 4 * 60, ML_OFFICE = "enquiries@assuredestates.co.uk", ML_FIRST = "20261031";
let mlLast = 0;
function withBox(env, page, name, slug, d) {
  if (env.ML_BOX === "0" || !slug || !page.main.includes('<h2 id="types">')) return page;
  return { ...page, main: page.main.replace('<h2 id="types">', () => mlp.signupBox(name, slug, d) + '<h2 id="types">') };
}
// The "good time to sell?" meter goes just before the prices by type (and before the sign-up box when there is one).
function withMeter(page, m, place) {
  if (!m || env_off(page)) return page;
  const html = tk.meterHtml(m, place);
  const at = page.main.indexOf('<div class="ml-box"') >= 0 ? page.main.indexOf('<style id="ml-css">') : page.main.indexOf('<h2 id="types">');
  if (at < 0) return page;
  return { ...page, main: page.main.slice(0, at) + html + page.main.slice(at) };
}
const env_off = (page) => !page || !page.main;

// Track my home: the figure, the street and the meter for one home (track.js).
async function trackApi(env, ctx, req, url, index) {
  const pcs = tk.splitPc(url.searchParams.get("pc"));
  if (!pcs) return jsonOut({ ok: false, error: "pc" }, 400, 0);
  const dist = index.districts.find((x) => x.d === pcs.d);
  if (!dist) return jsonOut({ ok: false, error: "area" }, 404, 3600);
  const t = tk.TYPES[url.searchParams.get("t")] ? url.searchParams.get("t") : "";
  const price = Math.round(+url.searchParams.get("p") || 0), ym = Math.round(+url.searchParams.get("ym") || 0);
  const sale = price > 10000 && price < 20000000 && ym >= 199501 && ym <= 210012 ? { price, ym, type: t } : null;
  const home = String(url.searchParams.get("home") || "").replace(/[^A-Za-z0-9 ,.'\/-]/g, "").slice(0, 80);
  const [h, d, sd] = await Promise.all([data(env, `hpi/${dist.d}.json`).catch(() => null), data(env, `district/${dist.d}.json`), data(env, `street/${dist.d}.json`).catch(() => null)]);
  if (!h) return jsonOut({ ok: false, error: "area" }, 404, 600);
  const m = await forPage(env, [dist.d], Math.floor(Date.now() / 1000)).catch(() => ({ live: {} }));
  return jsonOut(tk.apiResult({ pc: pcs.pc, t, sale, home, h, d, sd, live: (m.live || {})[dist.d] }), 200, 0);
}

// One email out through the main site (which holds the mail settings). True when it went.
function mlSend(env, base) {
  return async (to, mail) => {
    const body = await ml.seal(env, { to, subject: mail.subject, text: mail.text, html: mail.html }, Date.now());
    const r = await env.SITE.fetch(new Request(base + "/__ml/send", { method: "POST", headers: { "content-type": "application/json" }, body }));
    const j = await r.json().catch(() => null);
    return !!(j && j.ok);
  };
}
// What the run needs: the figures, a photo of the town and the newest pages about it (from the news feed).
function mlDeps(env, base) {
  const feed = (env.DATA_URL || DATA_DEFAULT).replace(/\/site-data\/reports\/?$/, "");
  let newsIndex = null;
  const articles = async (slug) => {
    if (!newsIndex) newsIndex = await fetch(feed + "/index.json", { cf: { cacheTtl: 600, cacheEverything: true } }).then((r) => r.json()).catch(() => ({ articles: [] }));
    const mine = (newsIndex.articles || []).filter((a) => a.slug && a.slug.includes(slug)).slice(0, 2);
    const out = [];
    for (const a of mine) {
      const j = await fetch(feed + "/articles/" + a.slug + ".json", { cf: { cacheTtl: 600, cacheEverything: true } }).then((r) => r.json()).catch(() => null);
      if (j && j.title) out.push({ title: j.title, href: base + "/news/" + a.slug, image: j.image });
    }
    return out;
  };
  return {
    from: ML_FIRST,
    office: ML_OFFICE,
    send: mlSend(env, base),
    district: (D) => data(env, `district/${D}.json`),
    town: async (slug) => {
      const t = await data(env, `town/${slug}.json`);
      const a = (await articles(slug)).find((x) => x.image && x.image.url);
      return a ? { ...t, photo: { url: a.image.url.replace(/w=\d+/, "w=1200"), alt: a.image.alt || "" } } : t;
    },
    // Track my home: the person's saved home (tk:<h>) worked out on this month's figures. The office preview
    // (h = null) shows the first tracked home there is, so the office sees what the block looks like.
    home: async (h) => {
      if (!env.PD) return null;
      let key = h ? "tk:" + h : (((await env.PD.list({ prefix: "tk:", limit: 1 })).keys || [])[0] || {}).name;
      if (!key) return null;
      const rec = await env.PD.get(key, "json").catch(() => null);
      if (!rec || !rec.d) return null;
      const hd = await data(env, `hpi/${rec.d}.json`).catch(() => null);
      const out = tk.homeForMail(rec, hd);
      if (out) { const hh = key.slice(3); out.url = base + "/track-my-home/me?h=" + hh + "&s=" + (await sign(env, "tkme|" + hh)); }
      return out;
    },
    news: async (slug) => (await articles(slug)).map((a) => ({ title: a.title, href: a.href }))
      .concat([{ title: "Estate agency or auction? The two-minute check", href: base + "/which-route" }]).slice(0, 3),
  };
}
async function monthlyRun(env, base, now) {
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const gate = new Request(base + "/house-prices/__ml-gate");
  if (cache) {
    if (await cache.match(gate)) return null;
    await cache.put(gate, new Response("1", { headers: { "cache-control": `public, max-age=${ML_EVERY}` } }));
  }
  const deps = mlDeps(env, base);
  deps.index = await data(env, "index.json");
  return ml.run(env, base, deps, now);
}
async function monthlyRoute(env, req, url, p) {
  const base = origin(env, req);
  if (p === "/house-prices/ml/add") return ml.add(env, req, Date.now(), ((await data(env, "index.json").catch(() => ({}))).towns) || []);
  if (p === "/house-prices/ml/signup") return ml.signup(env, req, base, mlSend(env, base));
  if (p === "/house-prices/ml/confirm") {
    const r = await ml.confirm(env, req, url).catch(() => ({ state: "bad" }));
    if (r.tracker) {
      // A new home tracker is a lead: tell the office, and send the person to their home's page.
      const me = base + "/track-my-home/me?h=" + r.h + "&s=" + (await sign(env, "tkme|" + r.h));
      const hd = await data(env, `hpi/${r.tracker.d}.json`).catch(() => null);
      const fig = tk.homeForMail(r.tracker, hd);
      const lines = ["New home tracker (confirmed): someone asked us to email their home's value every month.", "",
        "Name: " + (r.first || "(not given)"), "Email: " + r.e, "Home: " + (r.tracker.home ? r.tracker.home + ", " : "") + r.tracker.pc,
        "Type: " + (tk.TYPES[r.tracker.t] || "not given"),
        r.tracker.p ? "Last sold: " + tk.gbp(r.tracker.p) + " in " + String(r.tracker.ym).slice(0, 4) + " (HM Land Registry)" : "Last sold: not found since 1995",
        fig ? "Our guide figure now: " + tk.gbp(fig.lo) + " to " + tk.gbp(fig.hi) : "", "", "Their page: " + me, "",
        "They asked for the monthly email only. A short personal note offering a free valuation is fine; please do not add them to anything else."];
      const text = lines.filter((x, i) => x !== "" || i).join("\n");
      const esc2 = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
      await mlSend(env, base)(ML_OFFICE, { subject: "New home tracker: " + r.tracker.pc + (fig ? " (" + tk.gbp(fig.lo) + " to " + tk.gbp(fig.hi) + ")" : ""), text,
        html: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#23262B">' + lines.map((x) => esc2(x)).join("<br>") + "</div>" }).catch(() => false);
      return new Response(null, { status: 303, headers: { location: me, "cache-control": "no-store" } });
    }
    return respond(env, req, mlp.confirmPage(r));
  }
  // Opening the unsubscribe link only shows a button. The press (a POST) unsubscribes, and so does a mail program's
  // one-click unsubscribe, which posts to the same address. A link scanner that opens the link changes nothing.
  // Opening the link again after the press says "unsubscribed" (stopState gives true) and does not ask again.
  if (p === "/house-prices/ml/stop") return respond(env, req, mlp.stopPage(req.method === "POST" ? await ml.stop(env, url).catch(() => false) : await ml.stopState(env, url).catch(() => false)));
  if (p === "/house-prices/ml/area") {
    const towns = ((await data(env, "index.json").catch(() => ({}))).towns) || [];
    return respond(env, req, mlp.areaPage(await ml.area(env, req, url, towns).catch(() => ({ state: "bad" })), towns));
  }
  if (p === "/house-prices/ml/go" || p === "/house-prices/ml/hold") {
    const what = p.endsWith("/go") ? "go" : "hold";
    const r = await ml.office(env, req, url, what).catch(() => ({ state: "bad" }));
    const when = r.from ? new Date(r.from).toLocaleString("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }) : "";
    return respond(env, req, mlp.officePage(what, r, when));
  }
  return respond(env, req, notFoundPage());
}

// Every page address for /site-map: the main site's sitemap (through the SITE binding), the news and local data
// sitemaps where the main site hands them over, the news articles from the repository as a fallback, and this
// Worker's own pages. Any source that fails is left out rather than failing the page.
async function siteUrls(env, req, index, base) {
  const locs = (xml) => [...String(xml).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => { try { return new URL(m[1]).pathname; } catch (e) { return ""; } }).filter(Boolean);
  const viaSite = async (p) => { try { if (!env.SITE) return []; const r = await env.SITE.fetch(new Request(base + p, { headers: { accept: "application/xml" } })); return r.ok && /<urlset/.test(await r.clone().text()) ? locs(await r.text()) : []; } catch (e) { return []; } };
  const [main, news, ld] = await Promise.all([viaSite("/sitemap.xml"), viaSite("/news/sitemap.xml"), viaSite("/local-data/sitemap.xml")]);
  let arts = [];
  if (!news.length) {
    try {
      const feed = (env.DATA_URL || DATA_DEFAULT).replace(/\/site-data\/reports\/?$/, "");
      const r = await fetch(feed + "/index.json", { cf: { cacheTtl: 600, cacheEverything: true } });
      if (r.ok) arts = ["/news", ...((await r.json()).articles || []).map((a) => "/news/" + a.slug)];
    } catch (e) { /* left out */ }
  }
  const own = locs(sitemapXml(index, base)).concat([TYPE_ROOT, ...["bungalows", "period-and-listed-homes", "new-build-resales", "mixed-use-and-flats-above-shops", "short-lease-flats"].map((x) => TYPE_ROOT + "/" + x), "/how-we-write-our-guides"]);
  return [...new Set([...main, ...news, ...arts, ...ld, ...own])];
}

const jsonOut = (o, status, age) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": `public, max-age=${age}`, "x-robots-tag": "noindex", "x-content-type-options": "nosniff" } });

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), raw = url.pathname;
    const agents = /^\/estate-agents-[a-z0-9-]+\/?$/i.test(raw);     // ours only when it is one of the places in the index
    const aucPl = /^\/property-auction-[a-z0-9-]+\/?$/i.test(raw);   // ours only when a place in the index has "ap" (Worcestershire, Shropshire)
    const mine = raw === "/market-reports" || raw.startsWith("/market-reports/") || raw === "/house-prices" || raw.startsWith("/house-prices/") || /^\/house-valuation-[a-z0-9-]+\/?$/i.test(raw) || /^\/sell-my-house-fast-[a-z0-9-]+\/?$/i.test(raw) || /^\/estate-agent-fees-[a-z0-9-]+\/?$/i.test(raw) || /^\/(cash-house-buyers|list-my-house)-[a-z0-9-]+\/?$/i.test(raw) ||
      agents || aucPl || /^\/sell-by-property-type(\/[a-z-]+)?\/?$/i.test(raw) || /^\/(site-map|how-we-write-our-guides)\/?$/i.test(raw) || /^\/probate-valuation\/?$/i.test(raw) || /^\/sell-at-auction\/?$/i.test(raw) || raw === "/track-my-home" || raw.startsWith("/track-my-home/");
    const pass = () => (env.SITE ? env.SITE.fetch(req) : new Response("Not found", { status: 404 }));
    if (!mine) return pass();

    const p = raw.replace(/\/+$/, "").toLowerCase();
    if (Object.hasOwn(MERGED, p) && (req.method === "GET" || req.method === "HEAD")) return redirect(MERGED[p] + url.search);
    if (p === "/house-prices/fu/add") return fu.add(env, req);
    if (p.startsWith("/house-prices/ml/")) return monthlyRoute(env, req, url, p);
    if (p === "/track-my-home/save") return tk.save(env, req);
    if (p === "/house-prices/fu/stop") return respond(env, req, stopPage(req.method === "POST" ? await fu.stop(env, url).catch(() => false) : await fu.stopState(env, url).catch(() => false)));
    if (req.method === "GET" && env.PD && env.SITE && env.PROPERTYDATA_KEY && ctx && ctx.waitUntil && Date.now() - fuLast > FU_EVERY * 1000) {
      fuLast = Date.now();
      ctx.waitUntil(followUps(env, origin(env, req), fuLast).catch(() => null));
    }
    if (req.method === "GET" && env.PD && env.SITE && env.PROPERTYDATA_KEY && ctx && ctx.waitUntil && Date.now() - mlLast > ML_EVERY * 1000) {
      mlLast = Date.now();
      ctx.waitUntil(monthlyRun(env, origin(env, req), mlLast).catch((e) => console.log("monthly run fail", String(e))));
    }
    if (agents || aucPl) {
      // A town page of the main site (/estate-agents-stoke-on-trent) must never depend on this Worker's data:
      // unless the index is at hand and lists the place, the request goes to the main site untouched.
      let known = false, blind = false;
      try { known = ((await data(env, "index.json")).places || []).some((x) => (agents ? "/estate-agents-" + x.slug === p : x.ap && "/property-auction-" + x.slug === p)); } catch (e) { blind = true; console.log("index fail", String(e)); }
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
      if (p === "/track-my-home") return respond(env, req, tk.trackPage(base));
      if (p === "/track-my-home/api") return trackApi(env, ctx, req, url, index);
      if (p === "/track-my-home/me") {
        const h = String(url.searchParams.get("h") || "");
        const rec = /^[0-9a-f]{40}$/.test(h) && env.PD && (await verify(env, "tkme|" + h, url.searchParams.get("s"))) ? await env.PD.get("tk:" + h, "json").catch(() => null) : null;
        return respond(env, req, rec ? tk.trackPage(base, { me: rec }) : { ...tk.trackPage(base), noindex: true });
      }
      if (p === "/house-prices/area-bar.js") return new Response(AREA_BAR_JS, { headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff" } });
      if (p === "/house-prices/api/area") {
        const D = String(url.searchParams.get("d") || "").toUpperCase();
        const dist = tk.DIST.test(D) && index.districts.find((x) => x.d === D);
        if (!dist) return jsonOut({ ok: false }, 404, 3600);
        return jsonOut({ ok: true, d: dist.d, name: dist.name, med: dist.med, chg: dist.chg, url: "/house-prices/" + dist.d.toLowerCase() }, 200, 3600);
      }
      if (p === "/sell-at-auction") return respond(env, req, sellAuctionPage(index, base));
      if (p === TYPE_ROOT || p.startsWith(TYPE_ROOT + "/")) {
        const pg = typePage(p.slice(TYPE_ROOT.length + 1), await data(env, "types.json"), base);
        return respond(env, req, pg || notFoundPage());
      }
      if (p === "/how-we-write-our-guides") return respond(env, req, editorialPage(base));
      if (p === "/site-map") return respond(env, req, siteMapPage(await siteUrls(env, req, index, base), index, base));
      if (agents || aucPl) {
        const pl = await data(env, `place/${p.slice((agents ? "/estate-agents-" : "/property-auction-").length)}.json`);
        if (aucPl) return respond(env, req, auctionPlacePage(pl, index, base, {}));
        const has = new Set(index.districts.map((d) => d.d));
        // Live and local figures: only the first postcode is shown, so only that one is looked up (a county page
        // shows none, which keeps PropertyData credits for the pages that use them).
        const st = {}, ds = pl.county ? [] : pl.districts.filter((d) => has.has(d)).slice(0, 1);
        const live = await market(env, ctx, req, ds, false, st);
        const l = await local(env, ctx, req, { districts: ds.slice(0, 1), place: pl.county ? null : { slug: pl.slug, streets: pl.streets } }, st);
        return respond(env, req, placePage(pl, index, base, { live, loc: l.loc, flood: l.flood, mapKey: env.GMAPS_KEY || "" }));
      }
      if (p === "/market-reports") return respond(env, req, hubPage(index, base));
      if (p === "/house-prices/sitemap.xml") return new Response(sitemapXml(index, base, await data(env, "street/index.json").catch(() => ({})), await data(env, "street/thin.json").catch(() => ({}))).replace("</urlset>", () => `<url><loc>${base}/track-my-home</loc></url>\n</urlset>`), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
      const sf = /^\/sell-my-house-fast-([a-z0-9-]+)$/.exec(p);
      if (sf) {
        const town = index.towns.find((t) => t.slug === sf[1]);
        if (!town) return env.SITE ? env.SITE.fetch(req) : respond(env, req, notFoundPage());   // not one of ours: the main site answers
        const t = await data(env, `town/${town.slug}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
        return respond(env, req, sellFastPage(t, index, base, { live }));
      }
      const cl = /^\/(cash-house-buyers|list-my-house)-([a-z0-9-]+)$/.exec(p);
      if (cl) {
        const set = cl[1] === "cash-house-buyers" ? CASH_TOWNS : LIST_TOWNS;
        const town = set.has(cl[2]) && index.towns.find((t) => t.slug === cl[2]);
        if (!town) return env.SITE ? env.SITE.fetch(req) : respond(env, req, notFoundPage());
        const t = await data(env, `town/${town.slug}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
        return respond(env, req, (cl[1] === "cash-house-buyers" ? cashPage : listPage)(t, index, base, { live }));
      }
      const ef = /^\/estate-agent-fees-([a-z0-9-]+)$/.exec(p);
      if (ef) {
        const town = index.towns.find((t) => t.slug === ef[1]);
        // Solihull keeps its hand-written guide, so its address points there (Google found it through an old link).
        if (ef[1] === "solihull") return redirect("/guides/estate-agent-fees-solihull-compared");
        if (!town) return env.SITE ? env.SITE.fetch(req) : respond(env, req, notFoundPage());
        const t = await data(env, `town/${town.slug}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
        return respond(env, req, feesPage(t, index, base, { live }));
      }
      const v = /^\/house-valuation-([a-z0-9-]+)$/.exec(p);
      if (v) {
        const town = index.towns.find((t) => t.slug === v[1]);
        if (!town) return env.SITE ? env.SITE.fetch(req) : respond(env, req, notFoundPage());   // not one of ours: the main site answers
        const t = await data(env, `town/${town.slug}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
        return respond(env, req, valuationPage(t, index, base, { live, mapKey: env.GMAPS_KEY || "" }));
      }
      const fr = /^\/house-prices\/frag\/invest\/([a-z0-9-]+)$/.exec(p);
      if (fr) {
        // The rents and yields block for the main site's /property-auction-<town> pages. Reads what is already
        // kept; never starts a lookup. 204 = nothing to show.
        const town = index.towns.find((t) => t.slug === fr[1]);
        let html = "";
        if (town) {
          const t = await data(env, `town/${town.slug}.json`);
          const has = new Set(index.districts.map((d) => d.d));
          const m = await forPage(env, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), Math.floor(Date.now() / 1000)).catch(() => ({ live: {} }));
          html = investFragment(t, index, m.live || {});
        }
        return new Response(html || null, { status: html ? 200 : 204, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=600", "x-robots-tag": "noindex" } });
      }
      if (p === "/house-prices/sv") {
        // Only for the Street View buttons, and only for postcodes inside the districts we report on.
        const pc = tidyPc(url.searchParams.get("pc"));
        if (!env.GMAPS_KEY || !pc || !index.districts.some((d) => d.d === pc.split(" ")[0])) return jsonOut({ ll: null }, 404, 3600);
        const ll = await whereIs(env, pc);
        return ll ? jsonOut({ ll }, 200, 7 * 86400) : jsonOut({ ll: null }, 404, 3600);
      }
      const sm = /^\/house-prices\/([a-z]{1,2}[0-9]{1,2}[a-z]?)\/([a-z0-9-]+)$/.exec(p);
      if (sm) {
        // A street page. The list of streets says whether there is one, so a mistyped address gets a clean 404.
        const dist = index.districts.find((d) => d.d.toLowerCase() === sm[1]);
        const have = dist ? (await data(env, "street/index.json"))[dist.d] || [] : [];
        if (!have.includes(sm[2])) return respond(env, req, notFoundPage());
        const sd = await data(env, `street/${dist.d}.json`);
        if (!sd.streets[sm[2]]) return respond(env, req, notFoundPage());
        return respond(env, req, streetPage(sd, sm[2], index, base, { mapKey: env.GMAPS_KEY || "" }));
      }
      const m = /^\/house-prices\/([a-z0-9-]+)$/.exec(p);
      if (m) {
        const town = index.towns.find((t) => t.slug === m[1]);
        const mapKey = env.GMAPS_KEY || "";
        if (town) {
          const t = await data(env, `town/${town.slug}.json`);
          const has = new Set(index.districts.map((d) => d.d));       // only postcodes that have their own report
          const st = {}, ds = t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d);
          const live = await market(env, ctx, req, ds, false, st);
          const l = await local(env, ctx, req, { districts: ds, table: true }, st);
          const th = await data(env, `hpi/town/${town.slug}.json`).catch(() => null);
          const tm = th ? tk.meter(th, t.chg, tk.liveOf(live, ds)) : null;
          return respond(env, req, withMeter(withBox(env, townPage(t, index, base, { live, all: l.all, mapKey }), t.name, t.slug, ""), tm, t.name));
        }
        const dist = index.districts.find((d) => d.d.toLowerCase() === m[1]);
        if (dist) {
          const d = await data(env, `district/${dist.d}.json`);
          const st = {};
          const live = await market(env, ctx, req, [dist.d], true, st);
          const l = await local(env, ctx, req, { districts: [dist.d] }, st);
          const dh = await data(env, `hpi/${dist.d}.json`).catch(() => null);
          const dm = dh ? tk.meter(dh, d.chg, live && live[dist.d]) : null;
          return respond(env, req, withMeter(withBox(env, districtPage(d, index, base, { live, loc: l.loc, mapKey }), d.d, d.town || "", d.d), dm, d.d));
        }
      }
      return respond(env, req, notFoundPage());
    } catch (e) {
      console.log("report fail", p, String(e));
      return busy();
    }
  },
};
