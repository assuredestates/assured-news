// src/util.js
var JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "x-robots-tag": "noindex" };
function json(body, status = 200, maxAge = 0) {
  const h = Object.assign({}, JSON_HEADERS, {
    "cache-control": maxAge > 0 ? "public, max-age=" + maxAge : "private, no-store"
  });
  return new Response(JSON.stringify(body), { status, headers: h });
}
function fromOurSite(request) {
  const s = request.headers.get("sec-fetch-site");
  return !s || s === "same-origin" || s === "none";
}
async function allowance(request, bucket, perDay) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (!cache) return true;
  const key = new Request("https://assuredestates.co.uk/__ad/limit/" + bucket + "/" + day + "/" + encodeURIComponent(ip));
  let n = 0;
  try {
    const hit = await cache.match(key);
    if (hit) n = parseInt(await hit.text(), 10) || 0;
  } catch (e) {
  }
  if (n >= perDay) return false;
  try {
    await cache.put(key, new Response(String(n + 1), { headers: { "cache-control": "public, max-age=86400" } }));
  } catch (e) {
  }
  return true;
}
async function fetchWithTimeout(url, init = {}, ms = 8e3) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, Object.assign({}, init, { signal: ctl.signal }));
  } finally {
    clearTimeout(t);
  }
}
async function kvGet(env, key) {
  if (!env.AD) return null;
  try {
    const s = await env.AD.get(key);
    return s ? JSON.parse(s) : null;
  } catch (e) {
    return null;
  }
}
async function kvPut(env, key, v, keepDays) {
  if (!env.AD) return;
  try {
    await env.AD.put(key, JSON.stringify({ at: Date.now(), v }), keepDays ? { expirationTtl: Math.round(keepDays * 86400) } : void 0);
  } catch (e) {
  }
}
function isFresh(rec, days) {
  return !!rec && Date.now() - rec.at < days * 864e5;
}
function cleanPostcode(s) {
  const t = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = t.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/);
  return m ? m[1] + " " + m[2] : "";
}
function cleanDistrict(s) {
  const t = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z]{1,2}\d[A-Z\d]?$/.test(t) ? t : "";
}
function median(v) {
  const p = v.slice().sort((a, b) => a - b), n = p.length;
  return !n ? 0 : n % 2 ? p[(n - 1) / 2] : (p[n / 2 - 1] + p[n / 2]) / 2;
}

// src/sitedata.js
var MEM = /* @__PURE__ */ new Map();
var DATA_CACHE_V = "4";
async function dataJson(env, path, fetchImpl) {
  const root = path.startsWith("area/") && env.AREA_URL ? env.AREA_URL : env.DATA_URL;
  const base = (root || "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data").replace(/\/+$/, "");
  const url = base + "/" + path;
  const m = MEM.get(url);
  if (m && Date.now() - m.at < 36e5) return m.j;
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const ck = new Request("https://assuredestates.co.uk/__ad/data/" + DATA_CACHE_V + "/" + path);
  if (cache) {
    try {
      const hit = await cache.match(ck);
      if (hit) {
        const j2 = await hit.json();
        MEM.set(url, { at: Date.now(), j: j2 });
        return j2;
      }
    } catch (e) {
    }
  }
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, {}, 9e3);
    if (!r.ok) return null;
    j = await r.json();
  } catch (e) {
    return null;
  }
  if (MEM.size > 40) MEM.clear();
  MEM.set(url, { at: Date.now(), j });
  if (cache) {
    try {
      await cache.put(ck, new Response(JSON.stringify(j), { headers: { "content-type": "application/json", "cache-control": "public, max-age=86400" } }));
    } catch (e) {
    }
  }
  return j;
}
async function placeForPath(env, path, fetchImpl) {
  const p = String(path || "").toLowerCase().replace(/\/+$/, "");
  let m = p.match(/^\/house-prices\/([a-z0-9]+)$/);
  if (m) {
    const d = cleanDistrict(m[1]);
    if (!d) return null;
    const idx2 = await dataJson(env, "reports/index.json", fetchImpl);
    if (!idx2 || !(idx2.districts || []).some((x) => x.d === d)) return null;
    return { key: "d:" + d, name: d, parts: [{ d, sectors: "" }] };
  }
  m = p.match(/^\/estate-agents-([a-z0-9-]+)$/);
  if (!m) return null;
  const slug = m[1];
  const idx = await dataJson(env, "reports/index.json", fetchImpl);
  if (!idx) return null;
  const place = (idx.places || []).find((x) => x.slug === slug);
  if (place) {
    const full = await dataJson(env, "reports/place/" + slug + ".json", fetchImpl);
    const sectors = full && full.sectors || {};
    return { key: "p:" + slug, name: place.name, parts: (place.districts || []).map((d) => ({ d, sectors: sectors[d] || "" })) };
  }
  const town = (idx.towns || []).find((x) => x.slug === slug);
  if (town) {
    const t = await dataJson(env, "reports/town/" + slug + ".json", fetchImpl);
    const ds = (t && t.dists || []).map((x) => x.d).filter(Boolean);
    if (!ds.length) return null;
    return { key: "t:" + slug, name: town.name, county: !!town.county, parts: ds.map((d) => ({ d, sectors: "" })) };
  }
  return null;
}
async function districtPostcodes(env, d, sectors, fetchImpl) {
  const sold = await dataJson(env, "sold/" + d + ".json", fetchImpl);
  if (!sold || !Array.isArray(sold.s)) return [];
  const n = /* @__PURE__ */ new Map();
  for (const r of sold.s) {
    const inward = String(r[2] || "").toUpperCase();
    if (!/^\d[A-Z]{2}$/.test(inward)) continue;
    if (sectors && !sectors.includes(inward[0])) continue;
    n.set(inward, (n.get(inward) || 0) + 1);
  }
  return [...n.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map((x) => d + " " + x[0]);
}
async function streetInfo(env, d, slug, fetchImpl) {
  const rep = await dataJson(env, "reports/street/" + d + ".json", fetchImpl);
  const st = rep && rep.streets && rep.streets[slug];
  if (!st || !st.s) return null;
  const want = st.s.toUpperCase();
  const sold = await dataJson(env, "sold/" + d + ".json", fetchImpl);
  const n = /* @__PURE__ */ new Map();
  if (sold && Array.isArray(sold.s)) {
    for (const r of sold.s) {
      if (String(r[8] || "").toUpperCase() !== want) continue;
      const inward = String(r[2] || "").toUpperCase();
      if (/^\d[A-Z]{2}$/.test(inward)) n.set(inward, (n.get(inward) || 0) + 1);
    }
  }
  const pcs2 = [...n.entries()].sort((a, b) => b[1] - a[1]).map((x) => d + " " + x[0]);
  if (!pcs2.length && st.pc) pcs2.push(st.pc);
  return { name: st.s, postcodes: pcs2 };
}

// src/frame.js
var FRAME_PATH = "/glossary";
var SITE_URL = "https://assuredestates.co.uk";
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
function fillFrame(frame, { path, title, desc, crumbs, main, ld }) {
  const a = frame.indexOf("<main"), b = frame.indexOf("</main>");
  if (a < 0 || b < a || frame.indexOf("<main", a + 5) !== -1) return null;
  let head = frame.slice(0, a);
  const url = SITE_URL + path;
  head = head.replace(/<title>[\s\S]*?<\/title>/, "<title>" + esc(title) + "</title>").replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(desc) + '">').replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + url + '">').replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + esc(title) + '">').replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + esc(desc) + '">').replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + url + '">').replace(/<meta name="twitter:title" content="[^"]*">/, '<meta name="twitter:title" content="' + esc(title) + '">').replace(/<meta name="twitter:description" content="[^"]*">/, '<meta name="twitter:description" content="' + esc(desc) + '">');
  const items = [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" }].concat((crumbs || []).map(([name, p], i) => ({ "@type": "ListItem", position: i + 2, name, item: SITE_URL + p })));
  const blocks = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items }].concat(ld || []);
  const tags = blocks.map((x) => '<script type="application/ld+json">' + JSON.stringify(x).replace(/</g, "\\u003c") + "<\/script>").join("");
  const LD = /<script type="application\/ld\+json">[\s\S]*?<\/script>/g;
  let first = true;
  head = head.replace(LD, () => first ? (first = false, tags) : "");
  let tail = frame.slice(b + 7).replace(LD, () => first ? (first = false, tags) : "");
  if (first) head = head.replace("</head>", tags + "</head>");
  const html = head + main + tail;
  return html;
}
async function getFrame(env, fetchImpl = fetch) {
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request(SITE_URL + "/ae-data/frame-cache/v2" + FRAME_PATH);
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return { frame: await hit.text(), fresh: false };
  }
  const req = new Request(SITE_URL + FRAME_PATH, { headers: { accept: "text/html", "user-agent": "assured-data" } });
  const r = await (env.SITE && typeof env.SITE.fetch === "function" ? env.SITE.fetch(req) : fetchImpl(req));
  if (!r.ok) return null;
  return { frame: await r.text(), fresh: true };
}
function keepFrame(ctx, frame) {
  const cache = typeof caches !== "undefined" ? caches.default : null;
  if (!cache || !ctx || !ctx.waitUntil) return;
  ctx.waitUntil(cache.put(
    new Request(SITE_URL + "/ae-data/frame-cache/v2" + FRAME_PATH),
    new Response(frame, { headers: { "cache-control": "public, max-age=600" } })
  ));
}

// src/rates.js
var BOE_SERIES = ["IUDBEDR", "IUMBV34", "IUMBV37", "IUMBV42", "IUM2WTL", "IUMTLMV"];
var MPC_DATES = [
  "2026-02-05",
  "2026-03-19",
  "2026-04-30",
  "2026-06-18",
  "2026-07-30",
  "2026-09-17",
  "2026-11-05",
  "2026-12-17",
  "2027-02-04",
  "2027-03-18",
  "2027-04-29",
  "2027-06-17",
  "2027-07-29",
  "2027-09-16",
  "2027-11-04",
  "2027-12-16"
];
var MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
var MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function boeUrl(now = /* @__PURE__ */ new Date()) {
  const from = "01/Jan/" + (now.getUTCFullYear() - 3);
  const to = String(now.getUTCDate()).padStart(2, "0") + "/" + MON3[now.getUTCMonth()] + "/" + now.getUTCFullYear();
  return "https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=" + from + "&Dateto=" + to + "&SeriesCodes=" + BOE_SERIES.join(",") + "&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N";
}
function isoDate(s) {
  const m = String(s).trim().match(/^(\d{1,2})[ \-\/]([A-Za-z]{3})[A-Za-z]*[ \-\/](\d{4})$/);
  if (!m || !(m[2].toUpperCase() in MON)) return "";
  const d = new Date(Date.UTC(+m[3], MON[m[2].toUpperCase()], +m[1]));
  return d.toISOString().slice(0, 10);
}
function parseBoeCsv(text) {
  const lines2 = String(text || "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);
  const hi = lines2.findIndex((l) => /^"?DATE"?\s*,/i.test(l));
  if (hi < 0) return null;
  const cols = lines2[hi].split(",").map((c) => c.replace(/"/g, "").trim().toUpperCase());
  const out = {};
  for (const c of cols.slice(1)) out[c] = [];
  for (const l of lines2.slice(hi + 1)) {
    const cells = l.split(",").map((c) => c.replace(/"/g, "").trim());
    const d = isoDate(cells[0]);
    if (!d) continue;
    for (let i = 1; i < cols.length; i++) {
      const v = parseFloat(cells[i]);
      if (cells[i] !== "" && isFinite(v)) out[cols[i]].push([d, v]);
    }
  }
  for (const c of Object.keys(out)) out[c].sort((a, b) => a[0] < b[0] ? -1 : 1);
  return out;
}
function summarise(series, today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) {
  if (!series) return null;
  const br = series.IUDBEDR || [];
  if (!br.length) return null;
  const last = br[br.length - 1];
  let since = last[0];
  for (let i = br.length - 1; i >= 0 && br[i][1] === last[1]; i--) since = br[i][0];
  const prev = (() => {
    for (let i = br.length - 1; i >= 0; i--) if (br[i][1] !== last[1]) return br[i][1];
    return null;
  })();
  const latest = (code) => {
    const s = series[code] || [];
    const x = s[s.length - 1];
    return x ? { rate: x[1], month: x[0].slice(0, 7) } : null;
  };
  const next = MPC_DATES.find((d) => d > today) || "";
  return {
    bank: { rate: last[1], since, prev, asOf: last[0], next },
    fix2: latest("IUMBV34"),
    fix3: latest("IUMBV37"),
    fix5: latest("IUMBV42"),
    fix2s: latest("IUM2WTL"),
    svr: latest("IUMTLMV")
  };
}
var UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "text/csv,text/plain,*/*" };
async function liveRates() {
  try {
    const r = await fetchWithTimeout(boeUrl(), { headers: UA }, 1e4);
    if (!r.ok) return null;
    return summarise(parseBoeCsv(await r.text()));
  } catch (e) {
    return null;
  }
}
function copyUrl(env) {
  return (env.DATA_URL || "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data").replace(/\/+$/, "") + "/rates/boe.json";
}
async function copyRates(env) {
  try {
    const r = await fetchWithTimeout(copyUrl(env), { headers: { accept: "application/json" }, cf: { cacheTtl: 300 } }, 9e3);
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.series ? summarise(j.series) : null;
  } catch (e) {
    return null;
  }
}
function newest(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  if (a.bank.asOf !== b.bank.asOf) return a.bank.asOf > b.bank.asOf ? a : b;
  const m = (x) => x.fix5 && x.fix5.month || "";
  return m(b) > m(a) ? b : a;
}
async function getRates(env, ctx) {
  const rec = await kvGet(env, "rates");
  if (isFresh(rec, 0.25) && rec.v && "svr" in rec.v) return rec.v;
  const refresh = async () => {
    const [live, copy] = await Promise.all([liveRates(), copyRates(env)]);
    let s = newest(live, copy);
    if (!s) return null;
    if (rec && rec.v && rec.v.bank && "svr" in rec.v && newest(rec.v, s) === rec.v && rec.v.bank.asOf > s.bank.asOf) return rec.v;
    await kvPut(env, "rates", s, 60);
    return s;
  };
  if (rec && isFresh(rec, 45) && rec.v && !("svr" in rec.v)) return await refresh() || rec.v;
  if (rec && isFresh(rec, 45)) {
    if (ctx && ctx.waitUntil) ctx.waitUntil(refresh());
    else await refresh();
    return rec.v;
  }
  return await refresh();
}

// src/comrents.js
var PD_CR = "https://api.propertydata.co.uk/rents-commercial";
var CR_TOWNS = [
  ["Birmingham", "B2"],
  ["Coventry", "CV1"],
  ["Wolverhampton", "WV1"],
  ["Stoke-on-Trent", "ST1"],
  ["Walsall", "WS1"],
  ["Solihull", "B91"],
  ["Stafford", "ST16"],
  ["Worcester", "WR1"]
];
var CR_TYPES = ["offices", "retail", "industrial"];
var MIN_ADS = 5;
var PER_CALL = 4;
function parseRent(j) {
  if (!j || j.status !== "success" || !j.data) return { n: 0 };
  const n = parseInt(j.data.points_analysed, 10) || 0;
  const psf = parseFloat(j.data.avg_quoting_rent_per_sqft);
  return n >= MIN_ADS && isFinite(psf) && psf > 0 ? { n, psf: Math.round(psf * 100) / 100 } : { n };
}
async function spendCr(env) {
  const key = "crent:day:" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const rec = await kvGet(env, key);
  const n = rec && typeof rec.v === "number" ? rec.v : 0;
  if (n >= 30) return false;
  await kvPut(env, key, n + 1, 3);
  return true;
}
async function commercialRents(env, fetchImpl) {
  if (!env.PROPERTYDATA_KEY) return { none: true };
  let budget = PER_CALL, pending = 0, at = "";
  const rows = [];
  for (const [town, pc] of CR_TOWNS) {
    const row = { town };
    for (const type of CR_TYPES) {
      const key = "crent:" + pc + ":" + type;
      let rec = await kvGet(env, key);
      if (!isFresh(rec, 30) && budget > 0 && await spendCr(env)) {
        budget--;
        try {
          const r = await (fetchImpl || fetchWithTimeout)(
            PD_CR + "?postcode=" + encodeURIComponent(pc) + "&type=" + type,
            { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } },
            9e3
          );
          const j = await r.json();
          if (j && (j.status === "success" || j.code === "X08")) {
            const v = parseRent(j);
            await kvPut(env, key, v, 55);
            rec = { at: Date.now(), v };
          }
        } catch (e) {
        }
      }
      if (!rec) {
        pending++;
        continue;
      }
      if (rec.v.psf) row[type] = rec.v.psf;
      const d = new Date(rec.at).toISOString().slice(0, 7);
      if (d > at) at = d;
    }
    rows.push(row);
  }
  const shown = rows.filter((r) => CR_TYPES.some((t) => r[t]));
  return { rows: shown, pending, month: at };
}

// src/geo.js
var PIO = "https://api.postcodes.io";
var UA2 = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json", "content-type": "application/json" };
async function postcodePoints(postcodes, fetchImpl) {
  const list = [...new Set(postcodes)].slice(0, 40);
  if (!list.length) return [];
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PIO + "/postcodes", { method: "POST", headers: UA2, body: JSON.stringify({ postcodes: list }) }, 8e3);
    if (!r.ok) return [];
    const j = await r.json();
    return (j && j.result || []).map((x) => x && x.result ? { pc: x.result.postcode, lat: x.result.latitude, lng: x.result.longitude } : null).filter((p) => p && isFinite(p.lat) && isFinite(p.lng));
  } catch (e) {
    return [];
  }
}
async function streetPoints(env, d, slug, postcodes, fetchImpl) {
  const key = "pts:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 180) && rec.v && rec.v.length) return rec.v;
  const pts = await postcodePoints(postcodes, fetchImpl);
  if (pts.length) await kvPut(env, key, pts, 365);
  return pts;
}
function middle(pts) {
  if (!pts.length) return null;
  return { lat: pts.reduce((a, p) => a + p.lat, 0) / pts.length, lng: pts.reduce((a, p) => a + p.lng, 0) / pts.length };
}
function metres(a, b) {
  const R = 6371e3, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
function miles(m) {
  return m / 1609.344;
}
function boxWkt(pts, pad) {
  let s = 90, n = -90, w = 180, e = -180;
  for (const p of pts) {
    s = Math.min(s, p.lat);
    n = Math.max(n, p.lat);
    w = Math.min(w, p.lng);
    e = Math.max(e, p.lng);
  }
  const dLat = pad / 111320, dLng = pad / (111320 * Math.cos((s + n) / 2 * Math.PI / 180));
  s -= dLat;
  n += dLat;
  w -= dLng;
  e += dLng;
  const f = (x) => x.toFixed(6);
  return "POLYGON((" + [[w, s], [e, s], [e, n], [w, n], [w, s]].map((c) => f(c[0]) + " " + f(c[1])).join(",") + "))";
}
function wktRings(wkt) {
  const rings = [];
  const re = /\(([^()]+)\)/g;
  let m;
  while (m = re.exec(String(wkt || ""))) {
    const ring = m[1].split(",").map((pair) => pair.trim().split(/\s+/).map(Number)).filter((c) => c.length >= 2 && isFinite(c[0]) && isFinite(c[1]));
    if (ring.length >= 3) rings.push(ring);
  }
  return rings;
}
function wktPoint(wkt) {
  const m = /POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i.exec(String(wkt || ""));
  return m ? { lng: +m[1], lat: +m[2] } : null;
}
function inside(rings, p) {
  let odd = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if (yi > p.lat !== yj > p.lat && p.lng < (xj - xi) * (p.lat - yi) / (yj - yi) + xi) odd = !odd;
    }
  }
  return odd;
}

// src/area.js
var POLICE = "https://data.police.uk/api";
var PIO2 = "https://api.postcodes.io";
var EA = "https://environment.data.gov.uk/flood-monitoring";
var UA3 = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
var CRIME_NAMES = {
  "anti-social-behaviour": "Anti-social behaviour",
  "bicycle-theft": "Bicycle theft",
  "burglary": "Burglary",
  "criminal-damage-arson": "Criminal damage and arson",
  "drugs": "Drugs",
  "other-theft": "Other theft",
  "possession-of-weapons": "Possession of weapons",
  "public-order": "Public order",
  "robbery": "Robbery",
  "shoplifting": "Shoplifting",
  "theft-from-the-person": "Theft from the person",
  "vehicle-crime": "Vehicle crime",
  "violent-crime": "Violence and sexual offences",
  "other-crime": "Other crime"
};
var SETTLEMENT = /^(City|Town|Suburban Area|Village|Hamlet|Other Settlement)$/;
async function getJson(url, fetchImpl, ms = 8e3) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, { headers: UA3 }, ms);
    if (!r.ok) return { status: r.status, j: null };
    return { status: r.status, j: await r.json() };
  } catch (e) {
    return { status: 0, j: null };
  }
}
function monthsBack(ym, n) {
  const [y, m] = ym.split("-").map(Number);
  const t = y * 12 + (m - 1) - n;
  return Math.floor(t / 12) + "-" + String(t % 12 + 1).padStart(2, "0");
}
var FIXED_CENTRES = {
  "t:sutton-coldfield": { lat: 52.5636, lng: -1.8224 },
  // The Parade
  "t:leamington-spa": { lat: 52.289, lng: -1.5356 }
  // The Parade, by the town hall
};
function centreKey(place) {
  return place.key + (FIXED_CENTRES[place.key] ? "@c2" : "");
}
async function centreFor(env, place, fetchImpl) {
  if (FIXED_CENTRES[place.key]) return FIXED_CENTRES[place.key];
  const key = "ctr:" + place.key;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 180)) return rec.v;
  let c = null;
  if (place.key.startsWith("d:")) {
    const { j } = await getJson(PIO2 + "/outcodes/" + place.parts[0].d, fetchImpl);
    if (j && j.result) c = { lat: j.result.latitude, lng: j.result.longitude };
  } else {
    const names = [place.name, String(place.name).split(/ and |, /)[0]];
    for (const nm of names) {
      const { j } = await getJson(PIO2 + "/places?limit=20&q=" + encodeURIComponent(nm), fetchImpl);
      const hit = (j && j.result || []).find((p) => SETTLEMENT.test(p.local_type || "") && /West Midlands/i.test(p.region || "") && String(p.name_1 || "").toLowerCase() === String(nm).toLowerCase());
      if (hit) {
        c = { lat: hit.latitude, lng: hit.longitude };
        break;
      }
    }
    if (!c && place.parts.length) {
      const { j } = await getJson(PIO2 + "/outcodes/" + place.parts[0].d, fetchImpl);
      if (j && j.result) c = { lat: j.result.latitude, lng: j.result.longitude };
    }
  }
  if (c && isFinite(c.lat) && isFinite(c.lng)) {
    await kvPut(env, key, c, 365);
    return c;
  }
  return null;
}
function countCrimes(list) {
  const by = {};
  for (const c of list || []) {
    const k = c.category || "other-crime";
    by[k] = (by[k] || 0) + 1;
  }
  const cats = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => [CRIME_NAMES[k] || k.replace(/-/g, " "), n]);
  return { n: (list || []).length, cats };
}
async function crimeFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  let latest = await kvGet(env, "cr:latest");
  if (!isFresh(latest, 1)) {
    const { j } = await getJson(POLICE + "/crimes-street-dates", fetchImpl);
    const m = j && j[0] && j[0].date;
    if (m && /^\d{4}-\d{2}$/.test(m)) {
      await kvPut(env, "cr:latest", m, 40);
      latest = { v: m };
    }
  }
  const month = latest && latest.v;
  if (!month) return { none: true };
  const key = "cr:" + centreKey(place) + ":" + month;
  const rec = await kvGet(env, key);
  if (rec) return rec.v;
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return { none: true };
  const q = "lat=" + c.lat.toFixed(5) + "&lng=" + c.lng.toFixed(5);
  const now = await getJson(POLICE + "/crimes-street/all-crime?" + q + "&date=" + month, fetchImpl, 12e3);
  if (!Array.isArray(now.j)) return { none: true, why: now.status === 503 ? "busy" : "source" };
  const prevM = monthsBack(month, 12);
  const prev = await getJson(POLICE + "/crimes-street/all-crime?" + q + "&date=" + prevM, fetchImpl, 12e3);
  const t = countCrimes(now.j);
  const v = { name: place.name, month, n: t.n, cats: t.cats.slice(0, 6), prevMonth: prevM, prev: Array.isArray(prev.j) ? prev.j.length : null };
  await kvPut(env, key, v, 70);
  return v;
}
function inSectors(pc, sectors) {
  if (!sectors) return true;
  const m = String(pc || "").match(/\s(\d)[A-Z]{2}$/);
  return !!m && sectors.includes(m[1]);
}
async function schoolsFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const all = [];
  for (const part of place.parts.slice(0, 8)) {
    const f = await dataJson(env, "area/schools/" + part.d + ".json", fetchImpl);
    for (const s of f && f.schools || []) if (inSectors(s.pc, part.sectors)) all.push(s);
  }
  if (!all.length) return { none: true };
  const counts = { P: 0, S: 0, A: 0, "16": 0, N: 0, Independent: 0, Special: 0 };
  for (const s of all) {
    if (s.t === "Independent") counts.Independent++;
    else if (s.t === "Special") counts.Special++;
    else if (s.p in counts) counts[s.p]++;
  }
  const rank = (s) => s.t === "Independent" ? 5 : s.t === "Special" ? 6 : { S: 0, A: 1, P: 2, "16": 3, N: 4 }[s.p] ?? 7;
  const list = all.sort((a, b) => rank(a) - rank(b) || (b.pu || 0) - (a.pu || 0) || (a.n < b.n ? -1 : 1)).slice(0, 60).map((s) => ({ u: s.u, n: s.n, p: s.p, t: s.t, a: s.a, pu: s.pu, g: s.g, rel: s.rel, o: s.o }));
  return { name: place.name, n: all.length, counts, schools: list };
}
var WHO_PM25 = 5;
async function councilFor(env, place, fetchImpl) {
  const key = "aq:la:" + place.key;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 365)) return rec.v;
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return null;
  const { j } = await getJson(PIO2 + "/postcodes?limit=1&radius=2000&lon=" + c.lng + "&lat=" + c.lat, fetchImpl);
  const hit = j && j.result && j.result[0];
  const la = hit && hit.codes && hit.codes.admin_district ? { code: hit.codes.admin_district, name: hit.admin_district || "" } : null;
  if (la) await kvPut(env, key, la, 365);
  return la;
}
async function airFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [la, air] = await Promise.all([councilFor(env, place, fetchImpl), dataJson(env, "area/air.json", fetchImpl)]);
  if (!la || !air || !air.la || !air.england) return { none: true };
  let v = air.la[la.code];
  if (!v && la.name) v = Object.values(air.la).find((x) => x.n === la.name);
  if (!v || !isFinite(v.v)) return { none: true };
  return { name: place.name, council: v.n, v: v.v, year: v.y, england: air.england.v, who: WHO_PM25 };
}
async function connectFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [la, c] = await Promise.all([councilFor(env, place, fetchImpl), dataJson(env, "area/connect.json", fetchImpl)]);
  if (!la || !c || !c.la || !c.england) return { none: true };
  let v = c.la[la.code];
  if (!v && la.name) v = Object.values(c.la).find((x) => x.n === la.name);
  if (!v) return { none: true };
  return { name: place.name, council: v.n, v, england: c.england, date: c.date || "" };
}
var NHS_R = 2;
var NHS_MAX = 5;
function practicesNear(list, at, n = 5) {
  const all = (list || []).map((x) => ({ n: x[0], pc: x[3], mi: Math.round(miles(metres(at, { lat: x[1], lng: x[2] })) * 10) / 10 })).filter((x) => x.mi <= NHS_MAX).sort((a, b) => a.mi - b.mi || (a.n < b.n ? -1 : 1));
  return { n: all.filter((x) => x.mi <= NHS_R).length, near: all.slice(0, n) };
}
async function nhsFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [c, data] = await Promise.all([centreFor(env, place, fetchImpl), dataJson(env, "area/nhs.json", fetchImpl)]);
  if (!c || !data || !Array.isArray(data.g) || !Array.isArray(data.d)) return { none: true };
  const gp = practicesNear(data.g, c), dent = practicesNear(data.d, c);
  if (!gp.near.length && !dent.near.length) return { none: true };
  return { name: place.name, r: NHS_R, gp, dent, built: data.built || "" };
}
async function censusFor(env, place, fetchImpl) {
  if (!place.key || !place.key.startsWith("t:") || place.county) return { none: true };
  const slug = place.key.slice(2);
  const cen = await dataJson(env, "area/census.json", fetchImpl);
  const t = cen && cen.towns && cen.towns[slug];
  if (!t || !cen.eng) return { none: true };
  let work = null;
  if (cen.work) {
    const la = await councilFor(env, place, fetchImpl);
    if (la) work = cen.work[la.code] || Object.values(cen.work).find((x) => x.n === la.name) || null;
  }
  return { name: place.name, t, eng: cen.eng, work, workEng: cen.work && cen.work.E92000001 || null };
}
function floodSum(pcsMap, pcs2) {
  const sum = [0, 0, 0, 0];
  let atRisk = 0;
  for (const pc of pcs2) {
    const v = pcsMap[pc];
    if (!v) continue;
    if (v.some((x) => x > 0)) atRisk++;
    for (let i = 0; i < 4; i++) sum[i] += v[i] || 0;
  }
  return { sum, atRisk };
}
async function liveWarnings(env, pc, fetchImpl) {
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const ck = new Request("https://assuredestates.co.uk/__ad/flood-live/" + encodeURIComponent(pc));
  if (cache) {
    try {
      const hit = await cache.match(ck);
      if (hit) return await hit.json();
    } catch (e) {
    }
  }
  const { j: p } = await getJson(PIO2 + "/postcodes/" + encodeURIComponent(pc), fetchImpl, 1500);
  if (!p || !p.result) return null;
  const { j } = await getJson(EA + "/id/floods?lat=" + p.result.latitude + "&long=" + p.result.longitude + "&dist=5", fetchImpl, 1500);
  if (!j || !Array.isArray(j.items)) return null;
  const w = j.items.filter((x) => +x.severityLevel >= 1 && +x.severityLevel <= 3).map((x) => ({ s: x.severity || "", l: +x.severityLevel, a: x.description || x.eaAreaName || "" })).sort((a, b) => a.l - b.l).slice(0, 5);
  const out = { w, at: (/* @__PURE__ */ new Date()).toISOString() };
  if (cache) {
    try {
      await cache.put(ck, new Response(JSON.stringify(out), { headers: { "cache-control": "public, max-age=1800" } }));
    } catch (e) {
    }
  }
  return out;
}
async function floodForStreet(env, d, name, postcodes, fetchImpl) {
  const f = await dataJson(env, "area/flood/" + d + ".json", fetchImpl);
  if (!f || !f.pcs) return { none: true };
  const { sum, atRisk } = floodSum(f.pcs, postcodes);
  const live = postcodes.length ? await liveWarnings(env, postcodes[0], fetchImpl) : null;
  return { name, pcs: postcodes.length, atRisk, h: sum[0], m: sum[1], l: sum[2], vl: sum[3], built: f.built, live };
}

// src/topics.js
var TOPIC_ROOT = "/local-data";
var PAGE_CACHE_V = "5";
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var n0 = (x) => Number(x).toLocaleString("en-GB");
var MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var monthName = (ym) => {
  const m = String(ym || "").match(/^(\d{4})-(\d{2})/);
  return m ? MONTH_NAMES[+m[2] - 1] + " " + m[1] : "";
};
var monthYear = (iso) => {
  const p = String(iso || "").split("-");
  return p.length >= 2 ? MONTHS[+p[1] - 1] + " " + p[0] : "";
};
var dayMonthYear = (iso) => {
  const p = String(iso || "").split("-");
  return p.length >= 3 ? +p[2] + " " + MONTHS[+p[1] - 1] + " " + p[0] : "";
};
var pct = (x) => (Math.round(x * 100) / 100).toFixed(2) + "%";
var PHASE_NAME = { P: "Primary", S: "Secondary", A: "All-through", "16": "Sixth form", N: "Nursery" };
var RC_ORDER = ["Exceptional", "Strong standard", "Expected standard", "Needs attention", "Urgent improvement"];
var RC_SHORT = { "Exceptional": "Exceptional", "Strong standard": "Strong", "Expected standard": "Expected", "Needs attention": "Needs attention", "Urgent improvement": "Urgent improvement" };
var monYr = (iso) => {
  const p = String(iso || "").split("-");
  return p.length >= 2 ? MONTHS[+p[1] - 1].slice(0, 3) + " " + p[0] : "";
};
function schoolKind(s) {
  const k = s.t === "Special" ? "Special school" : PHASE_NAME[s.p] || "School";
  const extra = [];
  if (s.t && s.t !== "Special") extra.push(s.t === "Council" ? "council-run" : s.t.toLowerCase());
  if (s.g) extra.push(s.g.toLowerCase() + " only");
  if (s.rel) extra.push(s.rel);
  return k + (extra.length ? " (" + extra.join(", ") + ")" : "");
}
function ugNote(uo) {
  if (/concern|not as strong/i.test(uo)) return "concerns at a later check";
  if (/improv/i.test(uo)) return "improving at a later check";
  return "confirmed at a later check";
}
var isCollege = (s) => s.p === "16" || /^(16|19)-/.test(String(s.a || ""));
var noResult = (s) => isCollege(s) ? "Inspected as a college: see Ofsted" : "Not inspected yet";
var plainCheck = (uo) => String(uo).replace(/ - S5 Next$/, "").replace(/\s*\(Improving\)/i, ", with signs of improvement").replace(/\s*\(Concerns\)/i, ", with some concerns");
function ofstedText(s) {
  const o = s.o;
  if (!o) return noResult(s);
  let txt = "", last = "";
  if (o.rc && (!o.od || o.rc >= o.od)) {
    const n = {};
    for (const k of Object.keys(o.g || {})) n[o.g[k]] = (n[o.g[k]] || 0) + 1;
    txt = "Report card " + monYr(o.rc) + ": " + RC_ORDER.filter((g) => n[g]).map((g) => n[g] + " " + RC_SHORT[g]).join(", ");
    if (o.sg === "Not met") txt += "; safeguarding not met";
    last = o.rc;
  } else if (o.oe) {
    txt = o.oe + " (" + o.od.slice(0, 4) + ")";
    last = o.od;
  } else if (o.od) {
    txt = "Inspected " + monYr(o.od) + (o.qe ? ": quality of education " + o.qe : "");
    last = o.od;
  }
  if (o.ud && o.uo && o.ud > last) txt = txt ? txt + ", " + ugNote(o.uo) + " (" + o.ud.slice(0, 4) + ")" : "Checked " + monYr(o.ud) + ": " + plainCheck(o.uo);
  return txt || noResult(s);
}
function ofstedBucket(s) {
  const o = s.o;
  if (!o) return "none";
  if (o.rc && (!o.od || o.rc >= o.od)) return "rc";
  if (o.oe) return o.oe;
  if (o.qe) return o.qe;
  const m = String(o.uo || "").match(/remains (Outstanding|Good)/i);
  return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : "none";
}
var ofstedLink = (u) => "https://www.ofsted.gov.uk/inspection-reports/find-inspection-report/provider/ELS/" + encodeURIComponent(u);
function schoolRows(list) {
  return list.map((s) => "<tr><td>" + esc(s.n) + "</td><td>" + esc(schoolKind(s)) + "</td><td>" + esc(s.a || "") + "</td><td>" + (s.pu ? n0(s.pu) : '<span class="tp-na">Not given</span>') + '</td><td class="tp-of">' + (s.o ? '<a href="' + ofstedLink(s.u) + '" rel="noopener">' + esc(ofstedText(s)) + "</a>" : esc(ofstedText(s))) + "</td></tr>").join("");
}
var SCHOOL_HEAD = '<table class="tp-tb tp-sch rs-x"><thead><tr><th>School</th><th>Type</th><th>Ages</th><th>Pupils</th><th>Ofsted</th></tr></thead><tbody>';
function schoolSummary(t) {
  const b = {};
  for (const s of t.sec) {
    const k = ofstedBucket(s);
    b[k] = (b[k] || 0) + 1;
  }
  const good = (b.Outstanding || 0) + (b.Good || 0), graded = good + (b["Requires improvement"] || 0) + (b.Inadequate || 0);
  return { good, graded, outstanding: b.Outstanding || 0, rc: b.rc || 0 };
}
function schoolsMain(data) {
  const towns = data.towns || [];
  let tot = { sec: 0, pri: 0 };
  for (const t of towns) {
    tot.sec += t.count.secondary;
    tot.pri += t.count.primary;
  }
  if (data.total) tot = { sec: data.total.secondary, pri: data.total.primary };
  let h = '<p class="lede">Every state secondary school in the ' + towns.length + " main towns we cover, with its latest Ofsted result, and the primary schools on request. " + n0(tot.sec) + " secondary and " + n0(tot.pri) + " primary schools in all, updated monthly from the Department for Education and Ofsted.</p>";
  h += jump(towns);
  h += '<h2 id="compare">Compare towns</h2><div class="tp-scroll"><table class="tp-tb tp-cmp"><thead><tr><th>Town</th><th>Secondary</th><th>Primary</th><th>Good or better*</th><th>New report cards</th></tr></thead><tbody>';
  for (const t of towns) {
    const m = schoolSummary(t);
    h += '<tr><td><a href="#' + esc(t.slug) + '">' + esc(t.name) + "</a></td><td>" + t.count.secondary + "</td><td>" + t.count.primary + "</td><td>" + (m.graded ? m.good + " of " + m.graded : "None graded") + "</td><td>" + m.rc + "</td></tr>";
  }
  h += '</tbody></table></div><p class="tp-src">* Secondary schools rated Good or Outstanding at their last graded inspection, out of those with a grade. For inspections from September 2024 to November 2025, which gave no overall grade, we use the quality of education grade. Schools with the new report cards are counted separately.</p>';
  h += '<div class="tp-note"><h3>Reading Ofsted results</h3><p>Since November 2025, each Ofsted inspection gives a report card with a grade for each area of the school (Exceptional, Strong, Expected, Needs attention or Urgent improvement). We show how many areas got each grade. Schools not inspected since then still show their last overall grade (Outstanding, Good, Requires improvement or Inadequate), with the year. Click a result to read the full report on the Ofsted website.</p><p>Living near a school does not guarantee a place. Always check the admissions rules with the school or the council.</p></div>';
  for (const t of towns) {
    const m = schoolSummary(t);
    h += '<section class="tp-town" id="' + esc(t.slug) + '"><h2>Schools in ' + esc(t.name) + "</h2>";
    h += "<p>" + esc(t.name) + " has <b>" + t.count.secondary + " state secondary school" + (t.count.secondary === 1 ? "" : "s") + "</b> and <b>" + t.count.primary + " primary</b>" + (t.count.special ? ", plus " + t.count.special + " special school" + (t.count.special === 1 ? "" : "s") : "") + ".";
    if (m.graded) h += " " + m.good + " of the " + m.graded + " graded secondary schools were Good or Outstanding at their last graded inspection" + (m.outstanding ? " (" + m.outstanding + " Outstanding)" : "") + ".";
    if (m.rc) h += " " + m.rc + " ha" + (m.rc === 1 ? "s" : "ve") + " the new report card.";
    h += "</p>";
    if (t.sec.length) h += '<div class="tp-scroll">' + SCHOOL_HEAD + schoolRows(t.sec) + "</tbody></table></div>";
    if (t.special.length) h += '<details class="tp-more"><summary>Special schools (' + t.special.length + ')</summary><div class="tp-scroll">' + SCHOOL_HEAD + schoolRows(t.special) + "</tbody></table></div></details>";
    if (t.count.primary) h += '<div class="tp-pri" data-t="' + esc(t.slug) + '"><button type="button" class="tp-btn">Show the ' + t.count.primary + " primary schools in " + esc(t.name) + "</button></div>";
    h += '<p class="tp-down"><a href="/house-prices/' + esc(t.slug) + '">' + esc(t.name) + " house prices and local facts</a></p></section>";
  }
  h += '<p class="tp-src">Sources: Department for Education, Get Information about Schools; Ofsted school inspection results. Open Government Licence. Independent schools are inspected separately and are not listed. Updated ' + esc(monthYear(data.built)) + ".</p>";
  h += `<script>(function(){document.addEventListener("click",function(e){var b=e.target.closest(".tp-pri .tp-btn");if(!b)return;var w=b.parentNode;b.disabled=true;b.textContent="Loading...";fetch("/ae-data/topic/primary?t="+encodeURIComponent(w.getAttribute("data-t"))).then(function(r){return r.json()}).then(function(j){if(!j||!j.html)throw 0;w.innerHTML=j.html}).catch(function(){b.disabled=false;b.textContent="Could not load the list. Try again"})})})();<\/script>`;
  return h;
}
async function primaryHtml(env, slug, fetchImpl) {
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) return null;
  const f = await dataJson(env, "topics/primary/" + slug + ".json", fetchImpl);
  if (!f || !Array.isArray(f.schools)) return null;
  return '<h3 class="tp-h3">Primary schools in ' + esc(f.name) + " (" + f.schools.length + ')</h3><div class="tp-scroll">' + SCHOOL_HEAD + schoolRows(f.schools) + "</tbody></table></div>";
}
var miTxt = (mi) => mi < 0.1 ? "under 0.1" : mi.toFixed(1);
var railCount = (t) => t.railN != null ? String(t.railN) : (t.rail || []).length >= 6 ? "6 or more" : String((t.rail || []).length);
function stationsMain(data) {
  const towns = (data.towns || []).filter((t) => t.rail && t.rail.length || t.tram && t.tram.length);
  let h = '<p class="lede">The nearest train stations and tram stops to the centre of each main town we cover, with straight-line distances. Handy if you commute, or are buying near a station.</p>';
  h += jump(towns);
  h += '<h2 id="compare">Nearest station to each town centre</h2><div class="tp-scroll"><table class="tp-tb tp-cmp"><thead><tr><th>Town</th><th>Nearest station</th><th>Miles</th><th>Stations within 4 miles</th></tr></thead><tbody>';
  for (const t of towns) {
    const r = (t.rail || [])[0];
    h += '<tr><td><a href="#' + esc(t.slug) + '">' + esc(t.name) + "</a></td><td>" + (r ? esc(r.n) : "None close by") + "</td><td>" + (r ? miTxt(r.mi) : "") + "</td><td>" + railCount(t) + "</td></tr>";
  }
  h += "</tbody></table></div>";
  for (const t of towns) {
    h += '<section class="tp-town" id="' + esc(t.slug) + '"><h2>Stations near ' + esc(t.name) + "</h2>";
    if (t.rail && t.rail.length) h += '<ul class="tp-st">' + t.rail.map((s) => "<li><b>" + esc(s.n) + "</b><span>" + miTxt(s.mi) + " miles</span></li>").join("") + "</ul>";
    if (t.tram && t.tram.length) h += '<p class="tp-sub">West Midlands Metro tram stops</p><ul class="tp-st">' + t.tram.map((s) => "<li><b>" + esc(s.n) + "</b><span>" + miTxt(s.mi) + " miles</span></li>").join("") + "</ul>";
    h += '<p class="tp-down"><a href="/house-prices/' + esc(t.slug) + '">' + esc(t.name) + " house prices and local facts</a></p></section>";
  }
  h += '<p class="tp-src">Distances are in a straight line from the middle of each town, so the walk or drive is longer. For times and fares, see <a href="https://www.nationalrail.co.uk/" target="_blank" rel="noopener">National Rail</a> and <a href="https://westmidlandsmetro.com/" target="_blank" rel="noopener">West Midlands Metro</a>. Source: Department for Transport, NaPTAN. Open Government Licence. Updated ' + esc(monthYear(data.built)) + ".</p>";
  return h;
}
function crimeMain(data) {
  const towns = (data.towns || []).filter((t) => t.crime);
  const month = towns.length ? towns[0].crime.month : "";
  let h = '<p class="lede">How much crime police recorded within a mile of the centre of each main town we cover, compared with a year earlier, and the most common types. From police.uk, updated monthly.</p>';
  h += '<p class="tp-warn">These are counts, not a rate per person. A one-mile circle takes in shops, stations and nightlife, so city and town centres show far more crime than the streets around them. Compare a town with itself over time rather than with another town.</p>';
  h += jump(towns);
  h += '<h2 id="compare">Crimes recorded in ' + esc(monthYear(month + "-01")) + '</h2><div class="tp-scroll"><table class="tp-tb tp-cmp"><thead><tr><th>Town</th><th>' + esc(monthYear(month + "-01")) + "</th><th>A year earlier</th><th>Change</th><th>Most common</th></tr></thead><tbody>";
  for (const t of towns) {
    const c = t.crime, ch = c.prev ? Math.round((c.n - c.prev) / c.prev * 100) : null;
    h += '<tr><td><a href="#' + esc(t.slug) + '">' + esc(t.name) + "</a></td><td>" + n0(c.n) + "</td><td>" + (c.prev != null ? n0(c.prev) : "") + "</td><td>" + (ch == null ? "" : (ch > 0 ? "+" : "") + ch + "%") + "</td><td>" + esc((c.cats[0] || [""])[0]) + "</td></tr>";
  }
  h += "</tbody></table></div>";
  for (const t of towns) {
    const c = t.crime, max = Math.max(1, ...c.cats.map((x) => x[1]));
    h += '<section class="tp-town" id="' + esc(t.slug) + '"><h2>Crime in ' + esc(t.name) + "</h2><p>Police recorded <b>" + n0(c.n) + " crimes</b> within a mile of the centre of " + esc(t.name) + " in " + esc(monthYear(c.month + "-01")) + (c.prev != null ? ", against " + n0(c.prev) + " in " + esc(monthYear(c.prevMonth + "-01")) : "") + ".</p>";
    h += '<div class="tp-bars">' + c.cats.map((x) => '<div class="tp-bar"><span>' + esc(x[0]) + '</span><i style="width:' + Math.max(2, Math.round(x[1] / max * 100)) + '%"></i><b>' + n0(x[1]) + "</b></div>").join("") + "</div>";
    h += '<p class="tp-down"><a href="/house-prices/' + esc(t.slug) + '">' + esc(t.name) + " house prices and local facts</a></p></section>";
  }
  h += '<p class="tp-src">Source: data.police.uk, Open Government Licence. Crime locations are approximate. See the <a href="https://www.police.uk/" target="_blank" rel="noopener">crime map on police.uk</a> for any street.</p>';
  return h;
}
var AIR_COUNCILS = [
  ["Staffordshire", ["Cannock Chase", "East Staffordshire", "Lichfield", "Newcastle-under-Lyme", "South Staffordshire", "Stafford", "Staffordshire Moorlands", "Tamworth", "Stoke-on-Trent"]],
  ["West Midlands", ["Birmingham", "Coventry", "Dudley", "Sandwell", "Solihull", "Walsall", "Wolverhampton"]],
  ["Warwickshire", ["North Warwickshire", "Nuneaton and Bedworth", "Rugby", "Stratford-on-Avon", "Warwick"]],
  ["Worcestershire", ["Bromsgrove", "Malvern Hills", "Redditch", "Worcester", "Wychavon", "Wyre Forest"]],
  ["Shropshire", ["Shropshire", "Telford and Wrekin"]]
];
function airMain(air) {
  const byName = {};
  for (const v of Object.values(air.la || {})) byName[v.n] = v;
  const eng = air.england.v, year = air.england.y;
  const all = [];
  for (const [county, names] of AIR_COUNCILS) for (const n of names) if (byName[n] && isFinite(byName[n].v)) all.push({ county, n, v: byName[n].v, y: byName[n].y });
  const lo = 3, top = Math.max(...all.map((x) => x.v), eng) + 0.3, w = (v) => Math.max(4, Math.round((v - lo) / (top - lo) * 100));
  const col = (v) => {
    const d = Math.round((v - eng) * 10) / 10;
    return d >= 0.2 ? "#a3573a" : d <= -0.2 ? "#2f4558" : "#8a96a3";
  };
  const sorted = all.slice().sort((a, b) => a.v - b.v || (a.n < b.n ? -1 : 1));
  let h = '<p class="lede">Fine-particle pollution (PM2.5), the kind most linked to health, for every council area we cover, against England as a whole (' + eng.toFixed(1) + " \xB5g/m\xB3 in " + esc(year) + ") and the World Health Organization's guideline of " + WHO_PM25 + ".</p>";
  const same = (x) => sorted.filter((y) => y.v.toFixed(1) === x.v.toFixed(1)).map((y) => y.n).sort();
  const listed = (ns) => "<b>" + (ns.length > 1 ? ns.slice(0, -1).map(esc).join(", ") + " and " + esc(ns[ns.length - 1]) : esc(ns[0])) + "</b>";
  const best = sorted[0], worst = sorted[sorted.length - 1];
  h += "<p>Cleanest: " + listed(same(best)) + " (" + best.v.toFixed(1) + "). Highest: " + listed(same(worst)) + " (" + worst.v.toFixed(1) + "). Lower is better.</p>";
  for (const [county] of AIR_COUNCILS) {
    const rows = all.filter((x) => x.county === county).sort((a, b) => a.v - b.v);
    if (!rows.length) continue;
    h += '<section class="tp-town" id="' + esc(county.toLowerCase().replace(/[^a-z0-9]+/g, "-")) + '"><h2>' + esc(county) + '</h2><div class="tp-bars tp-air">';
    h += rows.map((x) => '<div class="tp-bar"><span>' + esc(x.n) + '</span><i style="width:' + w(x.v) + "%;background:" + col(x.v) + '"></i><b>' + x.v.toFixed(1) + "</b></div>").join("");
    h += '<div class="tp-bar tp-ref"><span>England</span><i style="width:' + w(eng) + '%"></i><b>' + eng.toFixed(1) + "</b></div></div></section>";
  }
  h += '<p class="tp-key"><span class="g"></span>Below England <span class="m"></span>About the same <span class="r"></span>Above England (by 0.2 or more)</p>';
  h += '<p class="tp-src">Yearly average for each whole council area, in micrograms per cubic metre, so busy roads will be higher and parks lower. Source: DEFRA modelled background PM2.5, published by the Office for Health Improvement and Disparities (Fingertips). Open Government Licence.</p>';
  return h;
}
var pcs = (v) => v >= 99.5 && v < 100 ? "over 99%" : Math.round(v) + "%";
function connectMain(c) {
  const rows = [];
  for (const [county, names] of AIR_COUNCILS) for (const n of names) {
    const v = Object.values(c.la).find((x) => x.n === n);
    if (v) rows.push({ county, v });
  }
  const e = c.england, when = c.date ? monthName(c.date) : "";
  const byFf = rows.slice().sort((a, b) => b.v.ff - a.v.ff), by4 = rows.slice().sort((a, b) => b.v.g4all - a.v.g4all);
  let h = '<p class="lede">How many homes can get full fibre, gigabit and superfast broadband, and how good the mobile signal is, in every council area we cover' + (when ? ", from Ofcom's figures for " + esc(when) : "") + ".</p>";
  h += "<p>Most full fibre: <b>" + esc(byFf[0].v.n) + "</b> (" + pcs(byFf[0].v.ff) + " of homes). Least: <b>" + esc(byFf[byFf.length - 1].v.n) + "</b> (" + pcs(byFf[byFf.length - 1].v.ff) + "). Best 4G indoors from all four networks: <b>" + esc(by4[0].v.n) + "</b> (" + pcs(by4[0].v.g4all) + "). Across England, " + pcs(e.ff) + " of homes can get full fibre and " + pcs(e.g4all) + " get 4G indoors from all four networks.</p>";
  h += jump(AIR_COUNCILS.map(([county]) => ({ slug: county.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: county })));
  const cols = [["ff", "Full fibre"], ["gig", "Gigabit-capable"], ["sf", "Superfast, 30 Mbps+"], ["g4all", "4G indoors, all networks"], ["g5any", "5G outdoors"]];
  const tr = (name, v, cls) => "<tr" + (cls ? ' class="' + cls + '"' : "") + "><td>" + esc(name) + "</td>" + cols.map(([k, l]) => '<td data-l="' + esc(l) + '">' + pcs(v[k]) + "</td>").join("") + "</tr>";
  for (const [county] of AIR_COUNCILS) {
    const rs = rows.filter((x) => x.county === county);
    if (!rs.length) continue;
    h += '<section class="tp-town" id="' + esc(county.toLowerCase().replace(/[^a-z0-9]+/g, "-")) + '"><h2>' + esc(county) + '</h2><div class="tp-scroll"><table class="tp-tb tp-cn rs-x"><thead><tr><th>Council</th>' + cols.map(([, l]) => "<th>" + esc(l) + "</th>").join("") + "</tr></thead><tbody>";
    h += rs.map((x) => tr(x.v.n, x.v)).join("") + tr("England", e, "tp-eng");
    h += "</tbody></table></div></section>";
  }
  h += '<div class="tp-note"><h3>What the terms mean</h3><p><b>Full fibre</b> runs fibre all the way into the home. <b>Gigabit-capable</b> means 1,000 Mbps is available, over full fibre or upgraded cable. <b>Superfast</b> is 30 Mbps or more. Figures show the share of homes that can order each, not what people pay for.</p>';
  h += `<p><b>4G indoors, all networks</b> is the share of homes and businesses where all four mobile networks give a good 4G signal inside. <b>5G outdoors</b> is where at least one network gives 5G outside. Signal varies street by street, so check an address with <a href="https://checker.ofcom.org.uk/">Ofcom's broadband and mobile checker</a> before you move.</p></div>`;
  h += '<p class="tp-src">Whole council areas. Source: Ofcom Connected Nations' + (when ? ", coverage at " + esc(when) : "") + ' (<a href="' + esc(c.url) + '">data downloads</a>); broadband figures are for homes, mobile figures for all premises. Open Government Licence.</p>';
  return h;
}
async function nhsTowns(env, fetchImpl) {
  const [idx, data] = await Promise.all([dataJson(env, "reports/index.json", fetchImpl), dataJson(env, "area/nhs.json", fetchImpl)]);
  if (!idx || !data || !Array.isArray(data.g)) return null;
  const towns = (idx.towns || []).filter((t) => !t.county).sort((a, b) => a.name < b.name ? -1 : 1);
  const rows = await Promise.all(towns.map(async (t) => {
    const place = await placeForPath(env, "/estate-agents-" + t.slug, fetchImpl);
    const c = place ? await centreFor(env, place, fetchImpl) : null;
    return c ? { slug: t.slug, name: t.name, gp: practicesNear(data.g, c), dent: practicesNear(data.d, c) } : null;
  }));
  return { built: data.built, towns: rows.filter(Boolean) };
}
function nhsList(list) {
  return '<ul class="tp-st">' + list.map((s) => "<li><b>" + esc(s.n) + " <small>" + esc(s.pc) + "</small></b><span>" + (s.mi < 0.1 ? "under 0.1" : s.mi.toFixed(1)) + " miles</span></li>").join("") + "</ul>";
}
function nhsMain(d) {
  const towns = d.towns || [];
  let h = '<p class="lede">The GP practices and NHS dental practices nearest the centre of each main town we cover, with straight-line distances, and how many are within ' + NHS_R + " miles.</p>";
  h += '<div class="tp-warn">Whether a practice is taking on new patients changes week to week. Before you register, check on the NHS website: <a href="https://www.nhs.uk/service-search/find-a-gp" target="_blank" rel="noopener">find a GP</a> or <a href="https://www.nhs.uk/service-search/find-a-dentist" target="_blank" rel="noopener">find a dentist</a>.</div>';
  h += jump(towns);
  h += '<h2 id="compare">GPs and dentists within ' + NHS_R + ' miles of each town centre</h2><div class="tp-scroll"><table class="tp-tb tp-cg rs-x" style="--c:3;--cp:3"><thead><tr><th>Town</th><th>GP practices</th><th>NHS dentists</th><th>Nearest GP</th></tr></thead><tbody>';
  for (const t of towns) {
    const g = t.gp.near[0];
    h += '<tr><td><a href="#' + esc(t.slug) + '">' + esc(t.name) + '</a></td><td data-l="GP practices">' + t.gp.n + '</td><td data-l="NHS dentists">' + t.dent.n + '</td><td data-l="Nearest GP">' + (g ? g.mi.toFixed(1) + " miles" : "None close by") + "</td></tr>";
  }
  h += "</tbody></table></div>";
  for (const t of towns) {
    h += '<section class="tp-town" id="' + esc(t.slug) + '"><h2>GPs and dentists in ' + esc(t.name) + "</h2>";
    h += "<p>" + t.gp.n + " GP practice" + (t.gp.n === 1 ? "" : "s") + " and " + t.dent.n + " NHS dental practice" + (t.dent.n === 1 ? "" : "s") + " within " + NHS_R + " miles of the centre.</p>";
    h += '<div class="tp-two">';
    if (t.gp.near.length) h += '<div><p class="tp-sub">Nearest GP practices</p>' + nhsList(t.gp.near) + "</div>";
    if (t.dent.near.length) h += '<div><p class="tp-sub">Nearest NHS dentists</p>' + nhsList(t.dent.near) + "</div>";
    h += '</div><p class="tp-down"><a href="/house-prices/' + esc(t.slug) + '">' + esc(t.name) + " house prices and local facts</a></p></section>";
  }
  h += '<p class="tp-src">Distances are in a straight line from the middle of each town. Dental practices are those with an NHS contract; some only see NHS patients for some treatments. Source: NHS Organisation Data Service (GP practices and dental practices), Open Government Licence; positions from the ONS Postcode Directory. Updated ' + esc(monthYear(d.built)) + ".</p>";
  return h;
}
var pc0 = (x) => x === void 0 || x === null ? "" : Math.round(x) + "%";
function cgTable(cols, rows, eng, c, cp) {
  let h = '<div class="tp-scroll"><table class="tp-tb tp-cg rs-x" style="--c:' + c + ";--cp:" + cp + '"><thead><tr><th>' + esc(cols[0]) + "</th>" + cols.slice(1).map((c2) => "<th>" + esc(c2[0]) + "</th>").join("") + "</tr></thead><tbody>";
  const tr = (name, v, cls) => "<tr" + (cls ? ' class="' + cls + '"' : "") + "><td>" + name + "</td>" + cols.slice(1).map(([l, f]) => '<td data-l="' + esc(l) + '">' + f(v) + "</td>").join("") + "</tr>";
  h += rows.map((r) => tr(r.label, r.v)).join("") + (eng ? tr("England", eng, "tp-eng") : "");
  return h + "</tbody></table></div>";
}
function censusMain(c) {
  const towns = Object.entries(c.towns || {}).map(([slug, v]) => ({ slug, v })).sort((a, b) => a.v.bua < b.v.bua ? -1 : 1);
  const name = (t) => t.v.name || t.v.bua;
  towns.sort((a, b) => name(a) < name(b) ? -1 : 1);
  const e = c.eng;
  const old = towns.slice().sort((a, b) => b.v.med - a.v.med), deg = towns.slice().sort((a, b) => b.v.deg - a.v.deg);
  const own = towns.slice().sort((a, b) => b.v.ten.out + b.v.ten.mort - (a.v.ten.out + a.v.ten.mort));
  let h = '<p class="lede">Who lives in each main town we cover, from the 2021 Census: how many people, their age, the homes they live in, whether they own or rent, and how people get to work.</p>';
  h += "<p>Oldest: <b>" + esc(name(old[0])) + "</b> (median age " + old[0].v.med + "). Youngest: <b>" + esc(name(old[old.length - 1])) + "</b> (" + old[old.length - 1].v.med + "). Most people with a degree-level qualification: <b>" + esc(name(deg[0])) + "</b> (" + pc0(deg[0].v.deg) + "). Most homeowners: <b>" + esc(name(own[0])) + "</b> (" + pc0(own[0].v.ten.out + own[0].v.ten.mort) + " of households). England's median age is " + e.med + ".</p>";
  h += '<nav class="tp-jump" aria-label="Jump to a table"><a href="#people">People</a><a href="#homes">Homes</a><a href="#owning">Owning and renting</a><a href="#work">Getting to work</a></nav>';
  const rows = towns.map((t) => ({ label: '<a href="/house-prices/' + esc(t.slug) + '">' + esc(name(t)) + "</a>", v: t.v }));
  h += '<section class="tp-town" id="people"><h2>People</h2>' + cgTable(["Town", ["People", (v) => v.pop ? n0(v.pop) : "\u2013"], ["Median age", (v) => String(v.med)], ["Under 15", (v) => pc0(v.age && v.age.u15)], ["65 and over", (v) => pc0(v.age && v.age.o65)], ["Degree-level", (v) => pc0(v.deg)], ["In work", (v) => pc0(v.emp)]], rows, e, 3, 3) + "</section>";
  h += '<section class="tp-town" id="homes"><h2>Homes by type</h2>' + cgTable(["Town", ["Detached", (v) => pc0(v.homes.det)], ["Semi-detached", (v) => pc0(v.homes.semi)], ["Terraced", (v) => pc0(v.homes.ter)], ["Flat or maisonette", (v) => pc0(v.homes.flat)]], rows, e, 4, 2) + "</section>";
  h += '<section class="tp-town" id="owning"><h2>Owning and renting</h2>' + cgTable(["Town", ["Own outright", (v) => pc0(v.ten.out)], ["Own with a mortgage", (v) => pc0(v.ten.mort)], ["Rent privately", (v) => pc0(v.ten.priv)], ["Social rent", (v) => pc0(v.ten.soc)]], rows, e, 4, 2) + "</section>";
  const work = [];
  for (const [county, names] of AIR_COUNCILS) for (const n of names) {
    const w = Object.values(c.work || {}).find((x) => x.n === n);
    if (w) work.push({ label: esc(w.n) + " <small>" + esc(county) + "</small>", v: w });
  }
  if (work.length) {
    h += '<section class="tp-town" id="work"><h2>Getting to work, by council</h2><p>How working people usually travelled to work. Census day was in March 2021, during lockdown, so more people than usual worked from home.</p>';
    h += cgTable(["Council", ["Drove", (v) => pc0(v.car)], ["Passenger", (v) => pc0(v.pass)], ["From home", (v) => pc0(v.home)], ["Walked", (v) => pc0(v.walk)], ["Bus", (v) => pc0(v.bus)], ["Train, metro or tram", (v) => pc0(v.train + v.tram)], ["Cycled", (v) => pc0(v.cycle)]], work, (c.work || {}).E92000001, 4, 4) + "</section>";
  }
  h += `<div class="tp-note"><h3>About these figures</h3><p>Town figures are for each town's built-up area, the continuous area of buildings that ONS maps from satellite images, so they can differ from council totals. England figures for people and homes are for all of England's towns and cities; the median age and travel to work are for the whole of England. Degree-level means a level 4 qualification or above. In work is the share of people aged 16 and over.</p></div>`;
  h += '<p class="tp-src">Source: Office for National Statistics, Census 2021: "Towns and cities, characteristics of built-up areas" and travel to work (TS061, via Nomis). Open Government Licence. The next census is due in 2031.</p>';
  return h;
}
var gbp = (v) => "\xA3" + n0(Math.round(v));
function ctaxMain(c) {
  const rows = [];
  for (const [county, names] of AIR_COUNCILS) for (const n of names) if (c.la[n]) rows.push({ county, n, b: c.la[n].b, prev: c.la[n].prev });
  const byD = rows.slice().sort((a, b) => a.b[3] - b.b[3]);
  const lo = byD[0], hi = byD[byD.length - 1];
  const chg = (d, p) => {
    if (!p) return "";
    const x = Math.round((d / p - 1) * 1e3) / 10;
    return x === 0 ? "no change" : (x > 0 ? "up " : "down ") + Math.abs(x).toFixed(1) + "%";
  };
  const e = c.england || {};
  let h = '<p class="lede">Council tax for ' + esc(c.year) + " in every council area we cover, for each band from A to H. These are the average yearly bills for each area, with the county, police, fire and parish charges included.</p>";
  h += "<p>Lowest Band D: <b>" + esc(lo.n) + "</b> (" + gbp(lo.b[3]) + "). Highest: <b>" + esc(hi.n) + "</b> (" + gbp(hi.b[3]) + ")." + (e.d ? " The average Band D across England is " + gbp(e.d) + (e.prev ? ", " + chg(e.d, e.prev) + " on last year" : "") + "." : "") + "</p>";
  h += jump(AIR_COUNCILS.map(([county]) => ({ slug: county.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: county })));
  for (const [county] of AIR_COUNCILS) {
    const rs = rows.filter((x) => x.county === county);
    if (!rs.length) continue;
    h += '<section class="tp-town" id="' + esc(county.toLowerCase().replace(/[^a-z0-9]+/g, "-")) + '"><h2>' + esc(county) + '</h2><div class="tp-scroll"><table class="tp-tb tp-ct rs-x"><thead><tr><th>Council</th>' + "ABCDEFGH".split("").map((l) => "<th>Band " + l + "</th>").join("") + "</tr></thead><tbody>";
    h += rs.map((x) => "<tr><td>" + esc(x.n) + (x.prev ? "<small>Band D " + chg(x.b[3], x.prev) + "</small>" : "") + "</td>" + x.b.map((v, i) => '<td data-l="' + "ABCDEFGH"[i] + '"' + (i === 3 ? ' class="tp-d"' : "") + ">" + gbp(v) + "</td>").join("") + "</tr>").join("");
    h += "</tbody></table></div></section>";
  }
  h += `<div class="tp-note"><h3>Which band is a home in?</h3><p>Bands in England are based on what a home would have sold for on 1 April 1991, from A (up to \xA340,000) to H (over \xA3320,000). You can check any home's band on <a href="https://www.gov.uk/council-tax-bands">GOV.UK</a>, and each street page on our site shows its council's charges, with the bands for the homes on that street where we have them. Find a street from its <a href="/market-reports">town report</a>.</p>`;
  h += "<p>A home's actual bill can differ a little, because parish charges vary within a council area, and discounts such as the 25% single person discount bring it down.</p></div>";
  h += '<p class="tp-src">Average area council tax by band, including parish precepts. Source: Ministry of Housing, Communities and Local Government, <a href="' + esc(c.src) + '">Council Tax levels set by local authorities in England ' + esc(c.year) + "</a>, Table 9; changes compare with the year before. Open Government Licence.</p>";
  return h;
}
function mortgageMain(r, boe) {
  let h = '<p class="lede">The Bank of England base rate and typical mortgage rates across all lenders, updated automatically from the Bank of England. A quick way to see where rates are before you speak to a lender or a mortgage adviser.</p>';
  if (r && r.bank) {
    const b = r.bank;
    h += '<div class="tp-hero"><div><b>' + pct(b.rate) + "</b><span>Bank of England base rate</span></div><p>Set at " + pct(b.rate) + " since " + esc(dayMonthYear(b.since)) + (b.prev != null ? " (it was " + pct(b.prev) + " before)" : "") + "." + (b.next ? " The next decision is due on " + esc(dayMonthYear(b.next)) + "." : "") + "</p></div>";
  }
  const tiles = [["fix2", "2-year fixed"], ["fix3", "3-year fixed"], ["fix5", "5-year fixed"], ["fix2s", "2-year fixed, 5% deposit"], ["svr", "Standard variable rate"]];
  const month = r && r.fix5 ? r.fix5.month : "";
  const shown = tiles.filter(([k]) => r && r[k] && r[k].month === month);
  if (shown.length) {
    h += "<h2>Typical mortgage rates, " + esc(monthYear(month + "-01")) + '</h2><ul class="tp-tiles">' + shown.map(([k, l]) => "<li><b>" + pct(r[k].rate) + "</b><span>" + l + "</span></li>").join("") + "</ul>";
    h += '<p class="tp-src">Averages across lenders for new mortgages. Fixed rates are for a 25% deposit unless shown; the standard variable rate is what most lenders charge once a fixed rate ends.</p>';
  }
  const s = boe && boe.series;
  if (s && s.IUMBV34 && s.IUMBV42) {
    const last = (code) => (s[code] || []).slice(-12);
    const by = (code) => Object.fromEntries((s[code] || []).map((x) => [x[0].slice(0, 7), x[1]]));
    const f2 = by("IUMBV34"), f52 = by("IUMBV42"), f2s = by("IUM2WTL"), sv = by("IUMTLMV");
    const rows = last("IUMBV42").map((x) => x[0].slice(0, 7)).reverse();
    const v = (m, x) => x[m] != null ? pct(x[m]) : "";
    h += '<h2>The last 12 months</h2><div class="tp-scroll"><table class="tp-tb tp-cmp"><thead><tr><th>Month</th><th>2-year fixed</th><th>5-year fixed</th><th>2-year, 5% deposit</th><th>Standard variable</th></tr></thead><tbody>' + rows.map((m) => "<tr><td>" + esc(monthYear(m + "-01")) + "</td><td>" + v(m, f2) + "</td><td>" + v(m, f52) + "</td><td>" + v(m, f2s) + "</td><td>" + v(m, sv) + "</td></tr>").join("") + "</tbody></table></div>";
  }
  if (s && s.IUDBEDR) {
    const ch = [];
    const br = s.IUDBEDR;
    for (let i = 1; i < br.length; i++) if (br[i][1] !== br[i - 1][1]) ch.push([br[i][0], br[i - 1][1], br[i][1]]);
    if (ch.length) h += '<h2>Base rate changes</h2><ul class="tp-chg">' + ch.reverse().slice(0, 10).map((c) => "<li><b>" + esc(dayMonthYear(c[0])) + "</b><span>" + (c[2] < c[1] ? "Cut" : "Raised") + " from " + pct(c[1]) + " to " + pct(c[2]) + "</span></li>").join("") + "</ul>";
  }
  h += '<div class="tp-note"><h3>Work out your payments</h3><p>Try our <a href="/calculators">mortgage and stamp duty calculators</a>. We are estate agents, not mortgage advisers: these figures are averages, not offers, so speak to a lender or a qualified mortgage adviser before you decide. Your home may be repossessed if you do not keep up repayments on your mortgage.</p></div>';
  h += '<p class="tp-src">Source: Bank of England Database (Bank Rate, and quoted household interest rates). Checked several times each weekday.</p>';
  return h;
}
function comRentsMain(v) {
  let h = '<p class="lede">Typical asking rents for offices, shops and industrial units near the centre of the main towns we cover, in pounds per square foot a year. Useful whether you are buying a commercial property to let, or checking what a tenant might pay.</p>';
  const rows = v && v.rows || [];
  if (rows.length) {
    const cell = (x) => x ? "\xA3" + x.toFixed(2) : '<span class="tp-na">Too few adverts</span>';
    h += "<h2>Asking rents" + (v.month ? ", " + esc(monthYear(v.month + "-01")) : "") + '</h2><div class="tp-scroll"><table class="tp-tb tp-cmp"><thead><tr><th>Town</th><th>Offices</th><th>Retail</th><th>Industrial</th></tr></thead><tbody>' + rows.map((r) => "<tr><td>" + esc(r.town) + "</td><td>" + cell(r.offices) + "</td><td>" + cell(r.retail) + "</td><td>" + cell(r.industrial) + "</td></tr>").join("") + "</tbody></table></div>";
    h += '<p class="tp-src">Average quoting rents from current adverts near each town centre, per square foot a year, before service charges and business rates. A figure needs at least five adverts. Source: PropertyData. Refreshed monthly.</p>';
  } else {
    h += "<p>The latest figures are being gathered. Please check back shortly.</p>";
  }
  h += '<div class="tp-note"><h3>Selling or buying commercial property?</h3><p>See <a href="/commercial">commercial property for sale</a>, how we <a href="/how-we-market-commercial">market commercial property</a>, or <a href="/auctions/commercial">sell commercial property at auction</a>.</p></div>';
  return h;
}
var TOPICS = [
  {
    slug: "schools",
    name: "Schools and Ofsted results",
    blurb: "Every state secondary school in each town with its latest Ofsted result, and the primary schools on request.",
    title: "Schools and Ofsted Results in Staffordshire and the Midlands | Assured Estates",
    h1: "Schools and Ofsted results",
    desc: "State secondary and primary schools in 24 towns across Staffordshire and the Midlands, with each school's latest Ofsted result. Updated monthly."
  },
  {
    slug: "gps-and-dentists",
    part: "nhs",
    name: "GPs and dentists",
    blurb: "The nearest GP practices and NHS dentists to each town centre, and how many are within two miles.",
    title: "GPs and Dentists in Staffordshire and the Midlands | Assured Estates",
    h1: "GPs and NHS dentists by town",
    desc: "The nearest GP practices and NHS dental practices to the centre of 24 towns across Staffordshire and the Midlands, with distances. NHS data, updated monthly."
  },
  {
    slug: "stations",
    name: "Train and tram stations",
    blurb: "The nearest train stations and tram stops to each town centre, with distances.",
    title: "Train Stations Near Towns in Staffordshire and the Midlands | Assured Estates",
    h1: "Train and tram stations by town",
    desc: "The nearest train stations and West Midlands Metro tram stops to the centre of 24 towns in Staffordshire and the Midlands, with distances."
  },
  {
    slug: "crime",
    name: "Crime by town",
    blurb: "Crimes recorded near each town centre, against a year earlier, and the most common types.",
    title: "Crime by Town in Staffordshire and the Midlands | Assured Estates",
    h1: "Crime by town",
    desc: "Crimes recorded by police within a mile of 24 town centres in Staffordshire and the Midlands, compared with a year earlier. Updated monthly."
  },
  {
    slug: "census",
    part: "census",
    name: "Who lives here: Census 2021",
    blurb: "People, age, homes, owning and renting, and how people get to work, for each town.",
    title: "Census 2021 Town Profiles for Staffordshire and the Midlands | Assured Estates",
    h1: "Who lives here: Census 2021 town profiles",
    desc: "Population, median age, homes by type, owning and renting, qualifications and travel to work for 24 towns across Staffordshire and the Midlands. ONS Census 2021."
  },
  {
    slug: "council-tax",
    name: "Council tax by council",
    blurb: "This year's council tax for every band, A to H, in each council area we cover.",
    title: "Council Tax Bands and Charges in Staffordshire and the Midlands | Assured Estates",
    h1: "Council tax by council area",
    desc: "This year's council tax for every band, A to H, in 29 council areas across Staffordshire, the West Midlands, Warwickshire, Worcestershire and Shropshire."
  },
  {
    slug: "air-quality",
    name: "Air quality",
    blurb: "Fine-particle pollution for every council area we cover, against England.",
    title: "Air Quality by Council in Staffordshire and the Midlands | Assured Estates",
    h1: "Air quality by council area",
    desc: "Fine-particle pollution (PM2.5) for 29 council areas across Staffordshire, the West Midlands, Warwickshire, Worcestershire and Shropshire."
  },
  {
    slug: "broadband-and-mobile",
    part: "connect",
    name: "Broadband and mobile signal",
    blurb: "Full fibre, gigabit and superfast broadband, and 4G and 5G signal, in each council area we cover.",
    title: "Broadband and Mobile Signal in Staffordshire and the Midlands | Assured Estates",
    h1: "Broadband and mobile signal by council area",
    desc: "How many homes can get full fibre, gigabit and superfast broadband, and 4G and 5G signal, in 29 council areas across Staffordshire and the Midlands. Ofcom figures."
  },
  {
    slug: "mortgage-rates",
    name: "Mortgage rates today",
    blurb: "The Bank of England base rate and typical fixed and variable mortgage rates.",
    title: "Mortgage Rates Today and the Bank of England Base Rate | Assured Estates",
    h1: "Mortgage rates today",
    desc: "The Bank of England base rate and typical 2-year, 3-year and 5-year fixed mortgage rates across lenders, updated automatically."
  },
  {
    slug: "commercial-rents",
    name: "Commercial rents",
    blurb: "Typical asking rents for offices, shops and industrial units in eight towns.",
    title: "Commercial Rents in Birmingham and the Midlands | Assured Estates",
    h1: "Commercial rents by town",
    desc: "Typical asking rents per square foot for offices, retail and industrial units in Birmingham, Coventry, Wolverhampton, Stoke-on-Trent and more."
  }
];
function shownTopics(env) {
  const on = String(env && env.AD_ON || "").split(",").map((x) => x.trim());
  return TOPICS.filter((t) => !t.part || on.includes(t.part));
}
function jump(towns) {
  return '<nav class="tp-jump" aria-label="Jump to a town">' + towns.map((t) => '<a href="#' + esc(t.slug) + '">' + esc(t.name) + "</a>").join("") + "</nav>";
}
var STYLE = `<style>
.tp .lede{max-width:760px}
.tp h2{scroll-margin-top:110px}
.tp-town{scroll-margin-top:110px;margin:38px 0 0;padding-top:6px;border-top:1px solid #D8DDE2}
.tp-jump{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 8px}
.tp-jump a{display:inline-block;padding:7px 12px;border:1px solid #c9d2db;border-radius:999px;font-size:14px;line-height:1.2;text-decoration:none;color:#1E2328;background:#fff}
.tp-jump a:hover{background:#1E2328;color:#fff;border-color:#1E2328}
.tp-scroll{overflow-x:auto;margin:12px 0 6px}
.tp-tb{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #dde3e9;border-radius:10px;overflow:hidden;font-size:14.5px;background:#fff}
.tp-tb th{text-align:left;font-weight:600;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#4a545e;background:#f3f5f7;padding:10px 14px;vertical-align:bottom}
.tp-tb td{border-top:1px solid #e3e8ed;padding:10px 14px;vertical-align:top}
.tp-tb small{color:#5b6570}
.tp-sch td:nth-child(3),.tp-sch td:nth-child(4){white-space:nowrap}
.tp-of{font-size:13.5px;line-height:1.45}.tp-of a{color:#2f4558;text-decoration:underline}
.tp-more{margin:8px 0}.tp-more summary{cursor:pointer;text-decoration:underline;font-size:15px;padding:6px 0}
.tp-btn{margin:10px 0 4px;padding:10px 16px;border:1px solid #1E2328;border-radius:8px;background:#fff;color:#1E2328;font:inherit;font-size:15px;cursor:pointer}
.tp-btn:hover{background:#1E2328;color:#fff}
.tp-h3{margin:16px 0 4px;font-size:18px}
.tp-down{margin:12px 0 0;font-size:15px}.tp-down a:after{content:" \\2192"}
.tp-src{font-size:13px;color:#5b6570;margin-top:14px;max-width:760px}
.tp-warn{background:#f1f3f5;border-left:3px solid #2f4558;padding:12px 16px;border-radius:6px;font-size:15px;max-width:760px}
.tp-note{background:#f3f5f7;border-radius:10px;padding:16px 20px;margin:26px 0}.tp-note h3{margin:0 0 6px;font-size:18px}.tp-note p{margin:6px 0;font-size:15px}
.tp-st,.tp-chg{list-style:none;margin:10px 0;padding:0;max-width:560px}
.tp-st li,.tp-chg li{display:flex;justify-content:space-between;gap:16px;padding:9px 0;border-top:1px solid #e3e8ed}
.tp-st li:first-child,.tp-chg li:first-child{border-top:0}.tp-st span,.tp-chg span{color:#4a545e;white-space:nowrap}
.tp-chg span{white-space:normal;text-align:right}
.tp-sub{margin:14px 0 0;font-weight:600;font-size:14px;color:#4a545e}
.tp-bars{display:grid;gap:8px;max-width:680px;margin:12px 0}
.tp-bar{display:grid;grid-template-columns:minmax(130px,38%) 1fr auto;align-items:center;gap:10px;font-size:14.5px}
.tp-bar i{display:block;height:14px;border-radius:7px;background:#2f4558}
.tp-bar b{font-weight:600;min-width:34px;text-align:right}
.tp-ref span,.tp-ref b{color:#5b6570}.tp-ref i{background:#c9d1d9}
.tp-key{font-size:13px;color:#4a545e}.tp-key span{display:inline-block;width:12px;height:12px;border-radius:3px;margin:0 6px 0 12px;vertical-align:-1px}.tp-key span:first-child{margin-left:0}
.tp-key .g{background:#2f4558}.tp-key .m{background:#8a96a3}.tp-key .r{background:#a3573a}
.tp-hero{display:flex;gap:22px;align-items:center;background:#1E2328;color:#fff;border-radius:12px;padding:20px 24px;margin:20px 0}
.tp-hero b{display:block;font-size:44px;line-height:1;font-weight:600}.tp-hero span{display:block;font-size:13px;opacity:.85;margin-top:6px}.tp-hero p{margin:0;font-size:16px;line-height:1.5}
.tp-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;list-style:none;margin:12px 0;padding:0}
.tp-tiles li{border:1px solid #dde3e9;border-radius:10px;padding:14px;background:#fff}.tp-tiles b{display:block;font-size:24px;font-weight:600}.tp-tiles span{display:block;font-size:13.5px;color:#4a545e;margin-top:4px}
.tp-na{color:#8a96a3;font-size:13px}
.tp-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:22px 0}
.tp-card{display:block;border:1px solid #dde3e9;border-radius:12px;padding:18px 20px;text-decoration:none;color:#1E2328;background:#fff;transition:border-color .15s,transform .15s}
.tp-card:hover{border-color:#1E2328;transform:translateY(-2px)}
.tp-card b{display:block;font-size:18px;margin-bottom:6px}.tp-card span{display:block;font-size:15px;line-height:1.5;color:#3d4650}.tp-card em{display:block;font-style:normal;font-weight:600;margin-top:10px;font-size:14px}
.tp-side li{margin:6px 0}
.tp-ct th,.tp-ct td{padding:9px 8px;white-space:nowrap;text-align:right}.tp-ct th{letter-spacing:.02em}.tp-ct td:first-child,.tp-ct th:first-child{padding-left:12px}.tp-ct th:first-child,.tp-ct td:first-child{text-align:left;white-space:normal}
.tp-ct td:first-child small{display:block;font-size:12.5px;margin-top:2px}.tp-ct .tp-d{background:#f3f5f7;font-weight:600}
.tp-cn th,.tp-cn td{padding:9px 10px;text-align:right}.tp-cn td{white-space:nowrap}.tp-cn th:first-child,.tp-cn td:first-child{text-align:left;padding-left:12px}.tp-cn .tp-eng td{background:#f3f5f7;font-weight:600}
@media (max-width:1100px){.tp-cn,.tp-cn tbody{display:block}.tp-cn thead{display:none}.tp-cn tr{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px 10px;padding:12px 14px;border-top:1px solid #e3e8ed}.tp-cn tr:first-child{border-top:0}
.tp-cn td{border:0;padding:0!important;min-width:0!important;text-align:left;font-size:14px;white-space:normal;display:flex;flex-direction:column;justify-content:space-between}.tp-cn td:first-child{grid-column:1/-1;font-weight:600;font-size:15px}.tp-cn td[data-l]:before{content:attr(data-l);display:block;font-size:12px;color:#5b6570;font-weight:400;line-height:1.3}.tp-cn .tp-eng{background:#f3f5f7}.tp-cn .tp-eng td{background:none}}
@media (max-width:640px){.tp-cn tr{grid-template-columns:repeat(3,minmax(0,1fr))}}
.tp-cg th,.tp-cg td{padding:9px 10px;text-align:right}.tp-cg td{white-space:nowrap}.tp-cg th:first-child,.tp-cg td:first-child{text-align:left;padding-left:12px;white-space:normal}.tp-cg td:first-child small{display:block;font-size:12.5px}.tp-cg .tp-eng td{background:#f3f5f7;font-weight:600}
@media (max-width:1100px){.tp-cg,.tp-cg tbody{display:block}.tp-cg thead{display:none}.tp-cg tr{display:grid;grid-template-columns:repeat(var(--c,4),minmax(0,1fr));gap:6px 10px;padding:12px 14px;border-top:1px solid #e3e8ed}.tp-cg tr:first-child{border-top:0}
.tp-cg td{border:0;padding:0!important;min-width:0!important;text-align:left;font-size:14px;white-space:normal;display:flex;flex-direction:column;justify-content:space-between}.tp-cg td:first-child{grid-column:1/-1;font-weight:600;font-size:15px}.tp-cg td:first-child small{font-weight:400}.tp-cg td[data-l]:before{content:attr(data-l);display:block;font-size:12px;color:#5b6570;font-weight:400;line-height:1.3}.tp-cg .tp-eng{background:#f3f5f7}.tp-cg .tp-eng td{background:none}}
@media (max-width:640px){.tp-cg tr{grid-template-columns:repeat(var(--cp,3),minmax(0,1fr))}}
.tp-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px}.tp-two .tp-st{max-width:none}.tp-st b small{display:block;font-weight:400;color:#5b6570;font-size:13px}
@media (max-width:760px){.tp-two{grid-template-columns:1fr}}
@media (max-width:1100px){.tp-ct,.tp-ct tbody{display:block}.tp-ct thead{display:none}.tp-ct tr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px 8px;padding:12px 14px;border-top:1px solid #e3e8ed}.tp-ct tr:first-child{border-top:0}
.tp-ct td{border:0;padding:0!important;min-width:0!important;text-align:left;font-size:14px}.tp-ct td:first-child{grid-column:1/-1;font-weight:600;font-size:15px}.tp-ct td:first-child small{font-weight:400}.tp-ct td[data-l]:before{content:"Band " attr(data-l);display:block;font-size:12px;color:#5b6570;font-weight:400}.tp-ct .tp-d{background:none}}
@media (max-width:700px){.tp-hero{flex-direction:column;align-items:flex-start;gap:10px}.tp-bar{grid-template-columns:110px 1fr auto;font-size:13.5px}
.tp-sch,.tp-sch tbody{display:block}.tp-sch thead{display:none}.tp-sch tr{display:block;padding:10px 14px;border-top:1px solid #e3e8ed}.tp-sch tr:first-child{border-top:0}
.tp-sch td{display:inline;border:0;padding:0 8px 0 0}.tp-sch td:first-child{display:block;font-weight:600;margin-bottom:2px}.tp-sch td:nth-child(2){display:block;color:#4a545e}
.tp-sch td:nth-child(3):not(:empty):before{content:"Ages "}.tp-sch td:nth-child(4):not(:empty):before{content:"\\00b7  Pupils "}.tp-sch td.tp-of{display:block;margin-top:3px}.tp-sch td.tp-of:before{content:"Ofsted: ";color:#4a545e}}
</style>`;
function side(current, topics = TOPICS) {
  const others = topics.filter((t) => t.slug !== current);
  return '<aside class="side"><div class="box"><h3>Thinking of moving?</h3><p>Book a free valuation visit. We send a written valuation within 72 hours, for estate agency and auction.</p><a class="btn block" href="/book-a-valuation">Book a valuation</a></div><div class="box"><h3>Talk to us</h3><p>Call <a href="tel:+441218150208">0121 815 0208</a> or message us on <a href="https://wa.me/441218150208">WhatsApp</a>.</p></div><div class="box tp-side"><h3>More local facts</h3><ul>' + (current ? '<li><a href="' + TOPIC_ROOT + '">All local facts</a></li>' : "") + others.map((t) => '<li><a href="' + TOPIC_ROOT + "/" + t.slug + '">' + esc(t.name) + "</a></li>").join("") + '<li><a href="/market-reports">House prices by town</a></li></ul></div></aside>';
}
function shell(crumbs, h1, body, current, topics = TOPICS) {
  const cr = '<a href="/">Home</a>' + crumbs.map(([n, p], i) => "<span>/</span>" + (i < crumbs.length - 1 ? '<a href="' + p + '">' + esc(n) + "</a>" : esc(n))).join("");
  return '<main tabindex="-1" id="po2-main"><div class="wrap"> <div class="crumbs">' + cr + '</div> <div class="layout"><article class="tp"><h1>' + esc(h1) + "</h1>" + body + "</article> " + side(current, topics) + "</div></div>" + STYLE + "</main>";
}
function hubMain(facts, topics = TOPICS) {
  let h = '<p class="lede">Facts about the towns we cover across Staffordshire and the Midlands, drawn from official sources and kept up to date automatically. Pick a topic, or see <a href="/market-reports">house prices by town</a>.</p><div class="tp-cards">';
  for (const t of topics) h += '<a class="tp-card" href="' + TOPIC_ROOT + "/" + t.slug + '"><b>' + esc(t.name) + "</b><span>" + esc(t.blurb) + "</span>" + (facts[t.slug] ? "<em>" + esc(facts[t.slug]) + "</em>" : "") + "</a>";
  h += '<a class="tp-card" href="/market-reports"><b>House prices</b><span>Sold prices, trends and the busiest streets for every town and postcode we cover.</span></a></div>';
  h += '<p>Each street page also shows energy ratings, flood risk, council tax and planning nearby. Find a street from its <a href="/market-reports">town report</a>.</p>';
  return h;
}
async function topicPage(env, ctx, path, fetchImpl) {
  const slug = path === TOPIC_ROOT ? "" : path.slice(TOPIC_ROOT.length + 1);
  const topic = shownTopics(env).find((t) => t.slug === slug);
  if (slug && !topic) return null;
  let body = "", crumbs, title, desc, h1;
  if (!slug) {
    const [sch, towns, rates, ct] = await Promise.all([dataJson(env, "topics/schools.json", fetchImpl), dataJson(env, "topics/towns.json", fetchImpl), getRates(env, ctx), dataJson(env, "topics/ctax.json", fetchImpl)]);
    const facts = {};
    if (sch) {
      let n = 0;
      for (const t of sch.towns) n += t.count.secondary + t.count.primary;
      if (sch.total) n = sch.total.secondary + sch.total.primary;
      facts.schools = n0(n) + " schools in " + sch.towns.length + " towns";
    }
    if (towns) facts.stations = towns.towns.length + " towns";
    if (rates && rates.bank) facts["mortgage-rates"] = "Base rate " + pct(rates.bank.rate);
    if (ct && ct.la) facts["council-tax"] = Object.keys(ct.la).length + " council areas, " + ct.year;
    facts["air-quality"] = AIR_COUNCILS.reduce((n, c) => n + c[1].length, 0) + " council areas";
    title = "Local Area Facts for Staffordshire and the Midlands | Assured Estates";
    desc = "Schools and Ofsted results, stations, crime, council tax, air quality, mortgage rates and commercial rents for the towns we cover across Staffordshire and the Midlands.";
    h1 = "Local area facts";
    crumbs = [["Local area facts", TOPIC_ROOT]];
    facts["broadband-and-mobile"] = "29 council areas";
    if (towns) {
      facts["gps-and-dentists"] = towns.towns.length + " towns";
      facts.census = towns.towns.length + " towns";
    }
    body = hubMain(facts, shownTopics(env));
  } else {
    title = topic.title;
    desc = topic.desc;
    h1 = topic.h1;
    crumbs = [["Local area facts", TOPIC_ROOT], [topic.name, TOPIC_ROOT + "/" + slug]];
    if (slug === "schools") {
      const d = await dataJson(env, "topics/schools.json", fetchImpl);
      if (!d) return { status: 503 };
      body = schoolsMain(d);
    } else if (slug === "stations") {
      const d = await dataJson(env, "topics/towns.json", fetchImpl);
      if (!d) return { status: 503 };
      body = stationsMain(d);
    } else if (slug === "crime") {
      const d = await dataJson(env, "topics/towns.json", fetchImpl);
      if (!d) return { status: 503 };
      body = crimeMain(d);
    } else if (slug === "council-tax") {
      const d = await dataJson(env, "topics/ctax.json", fetchImpl);
      if (!d || !d.la) return { status: 503 };
      body = ctaxMain(d);
    } else if (slug === "broadband-and-mobile") {
      const d = await dataJson(env, "area/connect.json", fetchImpl);
      if (!d || !d.la || !d.england) return { status: 503 };
      body = connectMain(d);
    } else if (slug === "air-quality") {
      const d = await dataJson(env, "area/air.json", fetchImpl);
      if (!d || !d.england) return { status: 503 };
      body = airMain(d);
    } else if (slug === "mortgage-rates") {
      const [r, boe] = await Promise.all([getRates(env, ctx), dataJson(env, "rates/boe.json", fetchImpl)]);
      if (!r) return { status: 503 };
      body = mortgageMain(r, boe);
    } else if (slug === "gps-and-dentists") {
      const d = await nhsTowns(env, fetchImpl);
      if (!d || !d.towns.length) return { status: 503 };
      body = nhsMain(d);
    } else if (slug === "census") {
      const d = await dataJson(env, "area/census.json", fetchImpl);
      if (!d || !d.towns || !d.eng) return { status: 503 };
      body = censusMain(d);
    } else if (slug === "commercial-rents") {
      body = comRentsMain(await commercialRents(env, fetchImpl));
    }
  }
  return { status: 200, title, desc, crumbs, main: shell(crumbs, h1, body, slug, shownTopics(env)), path };
}
function sitemapXml(built, topics = TOPICS) {
  const lm = built ? "<lastmod>" + built + "</lastmod>" : "";
  const urls = [TOPIC_ROOT].concat(topics.map((t) => TOPIC_ROOT + "/" + t.slug));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map((u) => "<url><loc>" + SITE_URL + u + "</loc>" + lm + "</url>").join("\n") + "\n</urlset>\n";
}
async function topicRoute(request, env, ctx, path, fetchImpl) {
  if (path === TOPIC_ROOT + "/sitemap.xml") {
    const d = await dataJson(env, "topics/towns.json", fetchImpl);
    return new Response(sitemapXml(d && d.built, shownTopics(env)), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
  }
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request(SITE_URL + "/ae-data/page-cache/" + PAGE_CACHE_V + path);
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return hit;
  }
  const p = await topicPage(env, ctx, path, fetchImpl);
  if (!p) return null;
  if (p.status !== 200) return new Response("Please try again in a minute.", { status: 503, headers: { "retry-after": "60" } });
  const got = await getFrame(env, fetchImpl);
  const html = got && fillFrame(got.frame, p);
  if (!html) return new Response("Please try again in a minute.", { status: 503, headers: { "retry-after": "60" } });
  if (got.fresh) keepFrame(ctx, got.frame);
  const res = new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=600" } });
  if (cache && ctx && ctx.waitUntil) ctx.waitUntil(cache.put(key, new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600" } })));
  return res;
}

// src/site-js.gen.js
var site_js_gen_default = `/* Assured Estates live data: base rate, address finder, energy ratings, broadband. Served by the Worker
   "assured-data" at /ae-data/site.js; the Worker puts window.__aeDataOn (the parts switched on) in front of it.
   Every part only adds to a page and quietly does nothing if its data is missing. ?ae-try=1 shows every part for
   this browser tab (?ae-try=0 stops it), for checking before a part is switched on for everyone. */
(function () {
  "use strict";
  var W = window, D = document;
  if (W.__aeData) return;
  W.__aeData = 1;

  var TRY = false;
  try {
    var m = /[?&]ae-try=([01])/.exec(location.search);
    if (m) sessionStorage.setItem("aeTry", m[1]);
    TRY = sessionStorage.getItem("aeTry") === "1";
  } catch (e) {}
  var ON = W.__aeDataOn || [];
  // mcrates loads a script from mortgage-compare.uk, which the privacy notice doesn't name: never in test mode, only if switched on.
  function on(part) { return (TRY && part !== "mcrates") || ON.indexOf(part) !== -1; }
  if (!TRY && !ON.length) return;

  var PATH = location.pathname.replace(/\\/+$/, "") || "/";
  var BAND_COL = { A: "#008054", B: "#19b459", C: "#8dce46", D: "#ffd500", E: "#fcaa65", F: "#ef8023", G: "#e9153b" };
  var BAND_INK = { A: "#fff", B: "#fff", C: "#1e2328", D: "#1e2328", E: "#1e2328", F: "#1e2328", G: "#fff" };
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n0(n) { return Math.round(n).toLocaleString("en-GB"); }
  function pct(n) { return String(+(+n).toFixed(2)) + "%"; }
  function longDate(iso) { var p = String(iso || "").split("-"); return p.length === 3 ? (+p[2]) + " " + MONTHS[+p[1] - 1] + " " + p[0] : ""; }
  function monthYear(iso) { var p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1] + " " + p[0] : ""; }
  function getJson(url) {
    return fetch(url, { credentials: "same-origin", headers: { accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function track(name) { try { if (W.umami) W.umami.track(name, { page: PATH }); } catch (e) {} }

  function css() {
    if (D.getElementById("ae-d-css")) return;
    var s = D.createElement("style");
    s.id = "ae-d-css";
    s.textContent = [
      ".ae-d{margin:28px 0;font-size:16px;line-height:1.55}",
      ".ae-d.po2-r{opacity:1!important;translate:none!important;transform:none!important}",
      ".ae-d h2{margin:0 0 10px}",
      ".ae-d .ae-src{font-size:13px;color:#5b6570;margin-top:10px}",
      ".ae-d a{text-decoration:underline}",
      ".ae-rate{margin:10px 0 16px;padding:12px 14px;border:1px solid #c9d2db;background:#f6f8fa;font-size:14.5px;line-height:1.5}",
      ".ae-rate b{white-space:nowrap}",
      ".ae-rate small{display:block;color:#5b6570;font-size:12.5px;margin-top:4px}",
      ".ae-rate p.ae-rate-b:not(#ae-x){margin:0;font-size:14.5px;line-height:1.5}",
      ".ae-rate div.ae-rate-k:not(#ae-x){font-size:12px;line-height:1.2;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#4a545e;margin:14px 0 8px}",
      ".ae-rate ul.ae-rate-g:not(#ae-x){list-style:none;margin:0 0 8px;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px}",
      ".ae-rate ul.ae-rate-g:not(#ae-x) li{list-style:none;margin:0;padding:10px 12px;background:#fff;border:1px solid #e1e6eb;border-radius:8px}",
      ".ae-rate ul.ae-rate-g:not(#ae-x) li::before,.ae-rate ul.ae-rate-g:not(#ae-x) li::marker{content:none;display:none}",
      ".ae-rate ul.ae-rate-g:not(#ae-x) li b{display:block;font-size:20px;line-height:1.15;font-weight:600;color:#1e2328}",
      ".ae-rate ul.ae-rate-g:not(#ae-x) li span{display:block;font-size:13px;line-height:1.35;color:#3d4a57;margin-top:4px}",
      "@media (max-width:560px){.ae-rate ul.ae-rate-g:not(#ae-x){grid-template-columns:1fr;gap:6px}.ae-rate ul.ae-rate-g:not(#ae-x) li{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 12px}.ae-rate ul.ae-rate-g:not(#ae-x) li b{order:2;font-size:17px}.ae-rate ul.ae-rate-g:not(#ae-x) li span{order:1;margin:0;font-size:14px}}",
      "html body .ae-nr{margin:30px 0 36px;padding:20px 22px 18px;border:1px solid #d5dce3;border-radius:12px;background:#f6f8fa;max-width:780px;box-sizing:border-box}",
      "html body .ae-nr-k{font-size:12px;line-height:1.2;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#4a545e;margin:0 0 14px}",
      "html body .ae-nr-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}",
      "html body .ae-nr-t{background:#fff;border:1px solid #e1e6eb;border-radius:10px;padding:14px 16px 13px}",
      "html body .ae-nr-t b{display:block;font-size:30px;line-height:1.1;font-weight:600;color:#1e2328;margin:0 0 8px}",
      "html body .ae-nr-t span{display:block;font-size:15px;line-height:1.4;color:#1e2328}",
      "html body .ae-nr-t small{display:block;font-size:13px;line-height:1.45;color:#5b6570;margin-top:3px}",
      "html body .ae-nr-f{font-size:13px;line-height:1.55;color:#5b6570;margin:16px 0 0}",
      "html body .ae-book{display:flex;align-items:center;gap:18px;justify-content:space-between;margin:22px 0 26px;padding:18px 20px;border:1px solid #d5dce3;border-radius:12px;background:#f6f8fa}",
      "html body .ae-book-tx b{display:block;font-size:17px;line-height:1.3;font-weight:600;color:#1e2328;margin:0 0 4px}",
      "html body .ae-book-tx span{display:block;font-size:14.5px;line-height:1.5;color:#4a545e}",
      "html body a.ae-book-btn{flex:none;display:inline-block;background:#2f4558;color:#fff;text-decoration:none;font-weight:600;font-size:15px;line-height:1;padding:14px 20px;border-radius:8px;white-space:nowrap}",
      "html body a.ae-book-btn:hover{background:#22364a;color:#fff}",
      "html body .ae-book-alt{font-size:14px;line-height:1.5;margin:12px 0 0;text-align:center;color:#4a545e}",
      "html body .ae-book-alt a{color:#2f4558;text-decoration:underline;font-weight:600}",
      "html body .ae-rev{font-size:14px;line-height:1.5;margin:10px 0 0;text-align:center;color:#4a545e;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}",
      "html body .ae-rev a{color:#2f4558;text-decoration:underline}",
      "html body .ae-stars{position:relative;display:inline-block;font-size:17px;line-height:1;letter-spacing:2px;color:#d3d7dc}",
      "html body .ae-stars::before{content:'\\\\2605\\\\2605\\\\2605\\\\2605\\\\2605'}",
      "html body .ae-stars>span{position:absolute;left:0;top:0;overflow:hidden;white-space:nowrap;color:#e2a925}",
      "html body .ae-stars>span::before{content:'\\\\2605\\\\2605\\\\2605\\\\2605\\\\2605'}",
      "@media (max-width:640px){html body .ae-book{display:block;padding:16px}html body a.ae-book-btn{display:block;text-align:center;margin-top:14px}}",
      "@media (max-width:640px){html body .ae-nr{padding:16px 16px 14px;margin:24px 0 30px}html body .ae-nr-g{grid-template-columns:1fr;gap:10px}html body .ae-nr-t{display:grid;grid-template-columns:88px 1fr;column-gap:12px;align-items:center;padding:12px 14px}html body .ae-nr-t b{grid-row:1 / span 2;font-size:26px;margin:0}html body .ae-nr-t span,html body .ae-nr-t small{grid-column:2;margin:0}}",
      ".ae-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}",
      ".ae-tile{border:1px solid #c9d2db;padding:12px 12px 10px;background:#fff}",
      ".ae-tile b{display:block;font-size:24px;line-height:1.1;margin-bottom:4px}",
      ".ae-tile span{display:block;font-size:13px;line-height:1.35;color:#4a545e}",
      ".ae-tile b small{font-size:15px;font-weight:600}",
      "@media (max-width:700px){.ae-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}",
      ".ae-bars{margin:14px 0 6px;display:grid;gap:9px;max-width:680px}",
      ".ae-tb{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #dde3e9;border-radius:10px;overflow:hidden;font-size:14.5px;margin:12px 0 4px;background:#fff}",
      ".ae-tb th{text-align:left;font-weight:600;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#4a545e;background:#f3f5f7;border:0;padding:10px 14px}",
      ".ae-tb td{border:0;border-top:1px solid #e3e8ed;padding:10px 14px;vertical-align:top;background:none}",
      ".ae-tb td:nth-child(3),.ae-tb td:nth-child(4),.ae-tb th:nth-child(3),.ae-tb th:nth-child(4){white-space:nowrap}",
      "@media (max-width:560px){.ae-tb,.ae-tb tbody{display:block}.ae-tb thead{display:none}html body .ae-tb.rs-x tr{display:block;padding:10px 14px!important;border-top:1px solid #e3e8ed}html body .ae-tb.rs-x tr:first-child{border-top:0}html body .ae-tb.rs-x td{display:inline;border:0!important;padding:0 8px 0 0!important;background:none!important}html body .ae-tb.rs-x td:first-child{display:block;font-weight:600;margin-bottom:2px}html body .ae-tb.rs-x td:nth-child(2){display:block;color:#4a545e}.ae-sch td:nth-child(3):not(:empty)::before{content:\\"Ages \\"}.ae-sch td:nth-child(4):not(:empty)::before{content:\\"\\\\00b7  Pupils \\"}html body .ae-tb.rs-x td.ae-of{display:block;margin-top:3px}.ae-tb td.ae-of:not(:empty)::before{content:\\"Ofsted: \\";color:#4a545e}}",
      ".ae-tb td.ae-of{font-size:13.5px;line-height:1.45;white-space:normal}.ae-tb td.ae-of a{color:#2f4558}",
      ".ae-st{list-style:none;margin:10px 0 6px;padding:0;max-width:520px;border:1px solid #dde3e9;border-radius:10px;overflow:hidden;background:#fff}",
      ".ae-st li{display:flex;justify-content:space-between;gap:16px;padding:9px 14px;border-top:1px solid #e3e8ed;font-size:15px;line-height:1.4}",
      ".ae-st li:first-child{border-top:0}.ae-st b{white-space:nowrap;font-weight:600}",
      ".ae-st small.ae-kw{display:block;font-size:13px;color:#5b6570;margin-top:1px}",
      ".ae-nhs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 22px;max-width:980px}.ae-nhs .ae-st{max-width:none}",
      "p.ae-nhs-h:not(#ae-x){margin:12px 0 0;font-weight:600}",
      "@media (max-width:760px){.ae-nhs{grid-template-columns:1fr}}",
      ".ae-mct{margin:28px 0 8px}.ae-mct p.ae-mct-c:not(#ae-x){font-size:13px;line-height:1.4;color:#5b6570;margin:8px 0 0}",
      // Area pages number their own lists with ::before counters; these lists stay plain.
      "ul.ae-st.ae-st>li::before,ul.ae-st.ae-st>li::after{content:none!important;display:none!important}ul.ae-st.ae-st>li{counter-increment:none!important;list-style:none!important;padding:9px 14px!important;margin:0!important}",
      ".ae-more{margin-top:6px}.ae-more summary{cursor:pointer;text-decoration:underline;font-size:14.5px;padding:6px 0}",
      ".ae-bar{display:grid;grid-template-columns:200px minmax(0,1fr) 48px;align-items:center;gap:10px;font-size:14px}",
      "@media (max-width:560px){.ae-bar{grid-template-columns:minmax(0,1fr) 48px;row-gap:3px}.ae-bar span{grid-column:1 / -1}}",
      ".ae-bar i{display:block;height:18px;background:#eef1f4;position:relative}",
      ".ae-bar i em{position:absolute;left:0;top:0;bottom:0;display:block}",
      ".ae-bar b{text-align:right}",
      ".ae-epc{display:grid;gap:4px;margin:14px 0;max-width:560px}",
      ".ae-epc div{display:grid;grid-template-columns:minmax(0,1fr) 44px;align-items:center;gap:10px;font-size:14px}",
      ".ae-epc span{display:block;height:26px;line-height:26px;padding:0 10px;font-weight:700;min-width:36px;box-sizing:border-box;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,0 100%)}",
      ".ae-epc b{text-align:right}",
      ".ae-home{margin:18px 0 6px;padding:16px;border:1px solid #c9d2db;background:#fff;display:grid;grid-template-columns:72px minmax(0,1fr);gap:14px;align-items:start;text-align:left}",
      ".ae-home .ae-badge{width:72px;height:72px;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:800}",
      ".ae-crs table.ae-cr{width:100%;max-width:720px;border-collapse:collapse;margin:12px 0 4px;font-size:15px}.ae-crs table.ae-cr caption{text-align:left;font-size:14px;color:#5b6570;padding:0 0 6px}.ae-crs table.ae-cr th,.ae-crs table.ae-cr td{padding:9px 10px;border-bottom:1px solid #e3e8ed;text-align:right;white-space:nowrap}.ae-crs table.ae-cr th:first-child{text-align:left;white-space:normal}.ae-crs table.ae-cr thead th{font-weight:600}",
      ".ae-crs{padding-bottom:8px}.ae-crs .ae-src{max-width:720px}.ae-crs p.ae-crcap:not(#ae-x){font-size:14px;font-weight:600;color:#5b6570;margin:14px 0 0}",
      ".ae-crs table.ae-cr thead th{background:#f3f5f7;font-size:12.5px;text-transform:uppercase;letter-spacing:.05em;color:#3d4a57;border-bottom:1px solid #d5dce3}.ae-crs table.ae-cr tbody th{font-weight:600}.ae-crs table.ae-cr td{font-variant-numeric:tabular-nums}",
      // Some pages give every table display:block and wide minimum cells; this one is small enough to fit as it is.
      ".ae-crs table.ae-cr.rs-x{display:table!important;overflow:visible!important}.ae-crs table.ae-cr.rs-x th,.ae-crs table.ae-cr.rs-x td{min-width:0!important}",
      "@media (max-width:560px){.ae-crs table.ae-cr.rs-x th,.ae-crs table.ae-cr.rs-x td{padding:9px 6px!important;font-size:14.5px!important}.ae-crs table.ae-cr.rs-x thead th{font-size:11px!important;letter-spacing:.03em!important}}",
      ".ae-home .ae-ctb{background:#eef1f4;color:#1e2328;border:1px solid #c9d2db}.ae-home p.ae-src:not(#ae-x){font-size:12.5px;color:#5b6570;margin-top:4px}",
      ".ae-home h3:not(#ae-x){margin:0 0 6px;font-size:18px;line-height:1.3}",
      ".ae-home p:not(#ae-x){margin:0 0 6px;font-size:14.5px;line-height:1.5}",
      ".ae-ac{position:absolute;left:0;right:0;z-index:60;margin:2px 0 0;padding:4px 0;list-style:none;background:#fff;border:1px solid #9aa6b2;box-shadow:0 8px 24px rgba(30,35,40,.16);max-height:300px;overflow:auto;text-align:left}",
      ".ae-ac li{padding:9px 12px;font-size:14.5px;line-height:1.35;cursor:pointer;color:#1e2328;font-weight:400}",
      ".ae-ac li[aria-selected=true],.ae-ac li:hover{background:#eef2f6}",
      ".ae-ac li.ae-ac-note{cursor:default;font-size:12.5px;color:#5b6570;background:none}",
      ".ae-acw{position:relative}",
      "@media (max-width:560px){.ae-home:not(#ae-x){grid-template-columns:48px minmax(0,1fr);gap:12px;padding:14px}.ae-home .ae-badge:not(#ae-x){width:48px;height:48px;font-size:28px}}",
    ].join("\\n");
    D.head.appendChild(s);
  }

  // ---------- Bank of England base rate ----------
  var ratesP = null;
  function rates() { if (!ratesP) ratesP = getJson("/ae-data/rates.json"); return ratesP; }
  function rateLine(r) {
    if (!r || !r.bank || !isFinite(r.bank.rate)) return "";
    var h = "Bank of England base rate: <b>" + pct(r.bank.rate) + "</b>" + (r.bank.since ? " since " + longDate(r.bank.since) : "") + ".";
    if (r.bank.next) h += " Next decision: " + longDate(r.bank.next) + ".";
    return h;
  }
  // The typical rates from one month, as small tiles under the base rate line.
  function rateTiles(r) {
    if (!r || !r.fix2 || !r.fix5) return "";
    var m = r.fix5.month, rows = [[r.fix2, "2-year fixed"], [r.fix3, "3-year fixed"], [r.fix5, "5-year fixed"],
      [r.fix2s, "2-year fixed, 5% deposit"], [r.svr, "Standard variable rate"]].filter(function (x) { return x[0] && x[0].month === m && isFinite(x[0].rate); });
    return '<div class="ae-rate-k">Typical mortgage rates, ' + monthYear(m + "-01") + '</div><ul class="ae-rate-g">' + rows.map(function (x) {
      return "<li><b>" + pct(x[0].rate) + "</b><span>" + x[1] + "</span></li>";
    }).join("") + "</ul>";
  }
  var CALCS = [["mg-r", ".cx-intro"], ["pm-r", ".au-note"]];
  function doRates() {
    CALCS.forEach(function (c) {
      var inp = D.getElementById(c[0]);
      if (!inp || inp.getAttribute("data-ae-rate")) return;
      inp.setAttribute("data-ae-rate", "1");
      rates().then(function (r) {
        var line = rateLine(r);
        if (!line) return;
        var box = inp.closest("section") || inp.closest("form") || inp.parentNode;
        var intro = box.querySelector(c[1]);
        var p = D.createElement("div");
        p.className = "ae-rate";
        var started = false;
        if (r.fix5 && String(inp.value).trim() === "5" && !inp.getAttribute("data-ae-touched")) {
          inp.value = String(+(+r.fix5.rate).toFixed(2));
          ["input", "change"].forEach(function (t) { inp.dispatchEvent(new Event(t, { bubbles: true })); });
          started = true;
        }
        var tiles = rateTiles(r);
        p.innerHTML = '<p class="ae-rate-b">' + line + "</p>" + tiles + "<small>" +
          (tiles ? "Averages across lenders. Fixed rates are for a 25% deposit unless shown; the standard variable rate is what most lenders charge once a fixed rate ends. " : "") +
          "Source: Bank of England, updated automatically." + (started ? " The calculator starts at the typical 5-year fixed rate; put in the rate you have been offered." : "") + "</small>";
        if (intro && intro.parentNode) intro.parentNode.insertBefore(p, intro.nextSibling);
        else box.insertBefore(p, box.firstChild);
      });
    });
    // News: the base rate today, on the news front page and weekly editions that talk about rates.
    if (/^\\/news(\\/\\d{4}-\\d{2}-\\d{2})?$/.test(PATH) && !D.getElementById("ae-news-rate")) {
      var main = D.querySelector("main") || D.body, h1 = main.querySelector("h1");
      if (!h1 || !/interest rate|base rate|bank rate|bank of england|mortgage rate/i.test(main.textContent || "")) return;
      var box = D.createElement("div");
      box.id = "ae-news-rate";
      box.className = "ae-nr";
      box.hidden = true;
      main.setAttribute("data-ae-news", "1");
      // After the intro paragraph under the heading, so the heading and intro read together.
      var at = h1, n = h1.nextElementSibling, k = 0;
      while (n && k < 3 && n.tagName !== "P") { n = n.nextElementSibling; k++; }
      if (n && n.tagName === "P") at = n;
      at.parentNode.insertBefore(box, at.nextSibling);
      rates().then(function (r) {
        if (!r || !r.bank || !isFinite(r.bank.rate)) { box.remove(); return; }
        var tiles = [[pct(r.bank.rate), "Bank of England base rate", r.bank.since ? "Since " + longDate(r.bank.since) : ""]];
        if (r.fix2 && r.fix5) {
          var when = monthYear(r.fix5.month + "-01") + ", 75% loan to value";
          tiles.push([pct(r.fix2.rate), "Typical 2-year fixed mortgage", when]);
          tiles.push([pct(r.fix5.rate), "Typical 5-year fixed mortgage", when]);
        }
        box.innerHTML = '<div class="ae-nr-k">Rates today</div><div class="ae-nr-g">' + tiles.map(function (t) {
          return '<div class="ae-nr-t"><b>' + t[0] + "</b><span>" + t[1] + "</span>" + (t[2] ? "<small>" + t[2] + "</small>" : "") + "</div>";
        }).join("") + '</div><div class="ae-nr-f">' + (r.bank.next ? "Next Bank of England decision: " + longDate(r.bank.next) + ". " : "") +
          "Updated automatically from the Bank of England. Figures in older editions are as they were that week.</div>";
        box.hidden = false;
      });
    }
  }

  // ---------- Address finder (Ideal Postcodes) ----------
  function postcodeFor(inp) {
    if (inp.id === "iv-addr") return D.getElementById("iv-pc");
    var f = inp.form || inp.closest("form");
    return f ? f.querySelector('input[name="postcode"]') : null;
  }
  function fillAddress(inp, a) {
    var line = [a.line1, a.line2].filter(Boolean).join(", ");
    inp.value = line;
    inp.setAttribute("data-ae-uprn", a.uprn || "");
    ["input", "change"].forEach(function (t) { inp.dispatchEvent(new Event(t, { bubbles: true })); });
    var pc = postcodeFor(inp);
    if (pc && a.postcode && pc.value.replace(/\\s/g, "").toUpperCase() !== a.postcode.replace(/\\s/g, "")) {
      pc.value = a.postcode;
      ["input", "change"].forEach(function (t) { pc.dispatchEvent(new Event(t, { bubbles: true })); });
    }
  }
  function finder(inp) {
    if (inp.getAttribute("data-ae-ac")) return;
    inp.setAttribute("data-ae-ac", "1");
    var host = inp.parentNode;
    if (getComputedStyle(host).position === "static") host.classList.add("ae-acw");
    var list = D.createElement("ul");
    var lid = "ae-ac-" + Math.random().toString(36).slice(2, 8);
    list.id = lid; list.className = "ae-ac"; list.setAttribute("role", "listbox"); list.setAttribute("aria-label", "Address suggestions"); list.hidden = true;
    host.appendChild(list);
    // Read out how many addresses were found (screen readers); visually hidden.
    var say = D.createElement("span");
    say.setAttribute("role", "status"); say.setAttribute("aria-live", "polite");
    say.style.cssText = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0";
    host.appendChild(say);
    inp.setAttribute("role", "combobox");
    inp.setAttribute("aria-autocomplete", "list");
    inp.setAttribute("aria-controls", lid);
    inp.setAttribute("aria-expanded", "false");
    var hits = [], sel = -1, timer = 0, seq = 0, lastQ = "";
    function place() { list.style.top = (inp.offsetTop + inp.offsetHeight) + "px"; list.style.left = inp.offsetLeft + "px"; list.style.width = inp.offsetWidth + "px"; list.style.right = "auto"; }
    function close() { list.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); say.textContent = ""; sel = -1; }
    function draw() {
      // Only while the address box has focus: a late answer must not open the list over the next box or the send button.
      if (!hits.length || D.activeElement !== inp) { close(); return; }
      list.innerHTML = hits.map(function (h, i) { return '<li role="option" id="' + lid + "-" + i + '" aria-selected="' + (i === sel) + '" data-i="' + i + '">' + esc(h.s) + "</li>"; }).join("") +
        '<li class="ae-ac-note" aria-hidden="true">Not listed? Just type your address.</li>';
      place();
      var wasHidden = list.hidden;
      list.hidden = false;
      inp.setAttribute("aria-expanded", "true");
      if (wasHidden) say.textContent = hits.length === 1 ? "1 address found." : hits.length + " addresses found. Use the down arrow to choose one.";
      if (sel >= 0) inp.setAttribute("aria-activedescendant", lid + "-" + sel); else inp.removeAttribute("aria-activedescendant");
    }
    function look() {
      var q = inp.value.trim(), pcEl = postcodeFor(inp), pc = pcEl ? pcEl.value.trim() : "";
      if (q.length < 3 && pc.replace(/\\s/g, "").length < 5) { hits = []; close(); return; }
      var key = q + "|" + pc;
      if (key === lastQ) { draw(); return; }
      lastQ = key;
      var my = ++seq;
      getJson("/ae-data/address/find?q=" + encodeURIComponent(q) + "&pc=" + encodeURIComponent(pc)).then(function (j) {
        if (my !== seq) return;
        hits = (j && j.hits) || []; sel = -1; draw();
      });
    }
    function pick(i) {
      var h = hits[i];
      if (!h) return;
      close();
      inp.setAttribute("data-ae-touched", "1");
      getJson("/ae-data/address/get?id=" + encodeURIComponent(h.id)).then(function (a) {
        if (a && a.line1) { fillAddress(inp, a); track("Address picked"); }
        else { inp.value = h.s.split(",").slice(0, -2).join(",").trim() || h.s; }
      });
    }
    inp.addEventListener("input", function (e) { if (!e.isTrusted) return; inp.removeAttribute("data-ae-uprn"); clearTimeout(timer); if (D.activeElement !== inp) return; timer = setTimeout(look, 220); });
    inp.addEventListener("focus", function () { if (!inp.value.trim()) { clearTimeout(timer); timer = setTimeout(look, 150); } });
    inp.addEventListener("keydown", function (e) {
      if (list.hidden) return;
      if (e.key === "ArrowDown") { sel = Math.min(sel + 1, hits.length - 1); draw(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
      else if (e.key === "Enter" && sel >= 0) { pick(sel); e.preventDefault(); }
      else if (e.key === "Escape" || e.key === "Tab") { close(); }
    });
    inp.addEventListener("blur", function () { setTimeout(close, 180); });
    list.addEventListener("mousedown", function (e) { e.preventDefault(); });
    list.addEventListener("click", function (e) { var li = e.target.closest("li[data-i]"); if (li) pick(+li.getAttribute("data-i")); });
  }
  function doAddress() {
    var inputs = D.querySelectorAll('form input[name="address"], #iv-addr');
    for (var i = 0; i < inputs.length; i++) {
      var inp = inputs[i];
      if (inp.type === "hidden" || inp.getAttribute("data-ae-ac")) continue;
      finder(inp);
    }
  }

  // ---------- Energy rating of the visitor's own home (instant valuation) ----------
  function doHomeEpc() {
    var res = D.getElementById("iv-3");
    if (!res || res.hidden || !res.textContent.trim() || res.querySelector(".ae-home:not(.ae-ctax)") || res.getAttribute("data-ae-epc")) return;
    res.setAttribute("data-ae-epc", "1");
    var pc = (D.getElementById("iv-pc") || {}).value || "", addrEl = D.getElementById("iv-addr");
    var a = addrEl ? addrEl.value : "", u = addrEl ? addrEl.getAttribute("data-ae-uprn") || "" : "";
    if (!pc && !u) return;
    getJson("/ae-data/epc/home?pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(a) + "&u=" + encodeURIComponent(u)).then(function (e) {
      if (!e) return;
      css();
      var box = D.createElement("div");
      box.className = "ae-home";
      if (e.band) {
        var h = '<div class="ae-badge" style="background:' + BAND_COL[e.band] + ";color:" + BAND_INK[e.band] + '" aria-hidden="true">' + e.band + "</div><div>";
        h += "<h3>Your home's energy rating: " + e.band + "</h3>";
        h += "<p>" + (e.expired ? "Its certificate ran out in " + monthYear(e.until) + ", so you will need a new one before your home goes on the market." : "Certificate dated " + monthYear(e.date) + ", valid until " + monthYear(e.until) + ". You need a valid one before your home goes on the market.") + "</p>";
        if (e.potential && e.potential !== e.band) h += "<p>It could reach <b>" + e.potential + "</b> with the improvements on the certificate.</p>";
        if (e.area) h += "<p>Floor area: " + n0(e.area) + " m\xB2 (" + n0(e.area * 10.7639) + " sq ft).</p>";
        if (e.cert) h += '<p><a href="https://find-energy-certificate.service.gov.uk/energy-certificate/' + encodeURIComponent(e.cert) + '" target="_blank" rel="noopener">See the full certificate on GOV.UK</a></p>';
        box.innerHTML = h + "</div>";
        track("EPC shown");
      } else if (e.why === "notfound") {
        box.style.gridTemplateColumns = "minmax(0,1fr)";
        box.innerHTML = "<div><h3>Energy performance certificate</h3><p>We could not match a certificate to this address on the government register. If your home has one from the last ten years you can use it; if not, you will need one before your home goes on the market. <a href=\\"https://www.gov.uk/find-energy-certificate\\" target=\\"_blank\\" rel=\\"noopener\\">Look it up on GOV.UK</a>.</p></div>";
      } else return;
      var after = res.querySelector(".iv-facts") || res.querySelector(".iv-res");
      if (after) after.parentNode.insertBefore(box, after.nextSibling);
      else res.insertBefore(box, res.querySelector(".iv-small"));
    });
  }

  // ---------- Energy ratings on a street page ----------
  function doStreetEpc() {
    var m = /^\\/house-prices\\/([a-z0-9]+)\\/([a-z0-9-]+)$/i.exec(PATH);
    if (!m || W.__aeStreetDone) return;
    var anchor = D.getElementById("selling");
    if (!anchor) return;
    W.__aeStreetDone = 1;
    var before = anchor.closest("details") || anchor;
    var sec = D.createElement("section");
    sec.className = "ae-d";
    sec.hidden = true;
    before.parentNode.insertBefore(sec, before);
    getJson("/ae-data/epc/street?d=" + m[1] + "&s=" + m[2]).then(function (e) {
      if (!e || !e.n || e.none) { sec.remove(); return; }
      css();
      var top = "A", most = 0, bands = ["A", "B", "C", "D", "E", "F", "G"], max = 1;
      bands.forEach(function (b) { if (e.counts[b] > most) { most = e.counts[b]; top = b; } max = Math.max(max, e.counts[b]); });
      var good = (e.counts.A || 0) + (e.counts.B || 0) + (e.counts.C || 0);
      var h = '<h2 id="energy">Energy ratings on ' + esc(e.name) + "</h2>";
      h += "<p>The newest energy performance certificate for " + e.n + " homes on " + esc(e.name) + ", from the government register" + (e.first && e.last ? " (certificates from " + e.first + (e.first !== e.last ? " to " + e.last : "") + ")" : "") + ".</p>";
      h += '<div class="ae-epc" role="img" aria-label="' + bands.map(function (b) { return b + ": " + e.counts[b]; }).join(", ") + '">';
      bands.forEach(function (b, i) {
        var w = 14 + Math.round(e.counts[b] / max * 86);
        h += '<div><span style="width:' + w + "%;background:" + BAND_COL[b] + ";color:" + BAND_INK[b] + (e.counts[b] ? "" : ";opacity:.35") + '">' + b + "</span><b>" + e.counts[b] + "</b></div>";
      });
      h += "</div>";
      h += "<p>The most common rating here is <b>" + top + "</b>, and " + good + " of the " + e.n + " homes are rated C or better. Every home needs a valid certificate, less than ten years old, before it goes on the market.</p>";
      h += '<p class="ae-src">Source: Energy Performance of Buildings Register (MHCLG), Open Government Licence. Counts only; we do not show addresses. <a href="https://www.gov.uk/find-energy-certificate" target="_blank" rel="noopener">Look up any home\\'s certificate on GOV.UK</a>.</p>';
      sec.innerHTML = h;
      aeShow(sec);
    });
  }

  // ---------- Area sections: broadband, crime, schools (town, neighbourhood and postcode report pages) ----------
  // Each section gets its own slot, one after the other: after the "Local area" fold on report pages, or after the
  // "Living in ..." text on town pages. Slots stay hidden until their data arrives, and are removed if there is none.
  // Only postcode-district reports (/house-prices/ws13) have area data; the town reports (/house-prices/lichfield)
  // link to the local facts pages instead, so they make no requests.
  W.__aeSlots = W.__aeSlots || {};
  function areaSlot(id) {
    var isReport = /^\\/house-prices\\/[a-z]{1,2}\\d[a-z\\d]?$/i.test(PATH), isPlace = /^\\/estate-agents-[a-z0-9-]+$/i.test(PATH);
    if ((!isReport && !isPlace) || W.__aeSlots[id]) return null;
    // Report and neighbourhood pages that already carry their own section on this (the "Schools, crime and flood
    // risk" fold on Stoke pages) are left alone, so nothing shows twice.
    var own = D.getElementById(id);
    if (own && !own.closest(".ae-d")) { W.__aeSlots[id] = 1; return null; }
    var local = D.getElementById("local"), living = D.getElementById("living"), selling = D.getElementById("selling");
    if (!local && !living && !selling) return null;
    W.__aeSlots[id] = 1;
    var det = local ? local.closest("details") : null;
    var sellFold = !local && !living && selling ? selling.closest("details") || selling : null;
    if (sellFold && sellFold.tagName === "DETAILS") det = sellFold;
    var holder = D.createElement(det ? "details" : "section");
    // Copy the fold's look, not its one-off reveal-on-scroll classes (po2-*), which would leave the new row invisible.
    if (det) { holder.className = det.className.replace(/\\bpo2-\\S+/g, "").replace(/\\s+/g, " ").trim(); holder.open = det.open; }
    holder.classList.add("ae-d");
    holder.hidden = true;
    var last = W.__aeSlotLast && W.__aeSlotLast.isConnected ? W.__aeSlotLast : null;
    if (last) last.parentNode.insertBefore(holder, last.nextSibling);
    else if (local) { var after = det || local; after.parentNode.insertBefore(holder, after.nextSibling); }
    else if (sellFold) sellFold.parentNode.insertBefore(holder, sellFold);
    else {
      var nxt = living.nextElementSibling;
      while (nxt && !/^H2$/.test(nxt.tagName)) nxt = nxt.nextElementSibling;
      if (nxt) nxt.parentNode.insertBefore(holder, nxt); else living.parentNode.appendChild(holder);
    }
    W.__aeSlotLast = holder;
    return holder;
  }
  function fillSlot(holder, id, title, body) {
    css();
    var head = holder.tagName === "DETAILS" ? '<summary><h2 id="' + id + '">' + title + "</h2></summary>" : '<h2 id="' + id + '">' + title + "</h2>";
    holder.innerHTML = head + body;
    holder.hidden = false;
  }
  function bars(rows, label) {
    return '<div class="ae-bars" role="img" aria-label="' + esc(label) + '">' + rows.map(function (x) {
      return '<div class="ae-bar"><span>' + esc(x[0]) + '</span><i><em style="width:' + x[1] + "%;background:" + x[2] + '"></em></i><b>' + esc(x[3]) + "</b></div>";
    }).join("") + "</div>";
  }

  function doBroadband() {
    var holder = areaSlot("broadband");
    if (!holder) return;
    getJson("/ae-data/broadband?p=" + encodeURIComponent(PATH)).then(function (b) {
      if (!b || b.none || b.pending || !b.homes) { holder.remove(); return; }
      var h = "<p>The fastest broadband each home can get, from Ofcom's figures for " + n0(b.homes) + " homes" + (b.postcodes ? " in " + b.postcodes + " postcodes" : "") + " where homes change hands most often. The typical home here can get <b>" + n0(b.med) + " Mbps</b>.</p>";
      h += bars([["Gigabit, 1,000 Mbps", b.gig, "#2f4558", b.gig + "%"], ["Ultrafast, 300 Mbps or more", b.ultra, "#5b7083", b.ultra + "%"], ["Superfast, 30 Mbps or more", b.sf, "#8a96a3", b.sf + "%"]],
        "Gigabit " + b.gig + "%, ultrafast " + b.ultra + "%, superfast " + b.sf + "% of homes");
      h += '<p class="ae-src" style="margin-top:4px">Share of homes that can get each speed.</p>';
      h += '<p class="ae-src">Source: Ofcom Connected Nations, predicted speeds. To check one address, use <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\\'s broadband checker</a>.</p>';
      fillSlot(holder, "broadband", "Broadband in " + esc(b.name), h);
    });
  }

  function doCrime() {
    var holder = areaSlot("crime");
    if (!holder) return;
    getJson("/ae-data/crime?p=" + encodeURIComponent(PATH)).then(function (c) {
      if (!c || c.none || !c.n) { holder.remove(); return; }
      var max = 1;
      c.cats.forEach(function (x) { max = Math.max(max, x[1]); });
      var h = "<p>In " + monthYear(c.month + "-01") + ", the police recorded <b>" + n0(c.n) + " crimes</b> within a mile of the centre of " + esc(c.name) + ".";
      if (c.prev != null) h += " In " + monthYear(c.prevMonth + "-01") + " it was " + n0(c.prev) + ".";
      h += "</p>";
      h += bars(c.cats.map(function (x) { return [x[0], Math.max(2, Math.round(x[1] / max * 100)), "#2f4558", n0(x[1])]; }), "Most common crimes: " + c.cats.map(function (x) { return x[0] + " " + x[1]; }).join(", "));
      h += '<p class="ae-src" style="margin-top:4px">The most common types, for one month. A one-mile circle takes in shops and town centres, so busier places show more crime. These are counts, not a rate per person.</p>';
      h += '<p class="ae-src">Source: data.police.uk, Open Government Licence. Crime locations are approximate. See the <a href="https://www.police.uk/" target="_blank" rel="noopener">crime map on police.uk</a>.</p>';
      fillSlot(holder, "crime", "Crime in " + esc(c.name), h);
    });
  }

  var PHASE_NAME = { P: "Primary", S: "Secondary", A: "All-through", "16": "Sixth form", N: "Nursery" };
  function schoolKind(s) {
    var k = s.t === "Independent" ? "Independent" : s.t === "Special" ? "Special school" : (PHASE_NAME[s.p] || "School");
    var extra = [];
    if (s.t && s.t !== "Independent" && s.t !== "Special") extra.push(s.t === "Council" ? "council-run" : s.t.toLowerCase());
    if (s.g) extra.push(s.g.toLowerCase() + " only");
    if (s.rel) extra.push(s.rel);
    return k + (extra.length ? " (" + extra.join(", ") + ")" : "");
  }
  // Ofsted: report cards (from November 2025) grade each area; older inspections gave one overall grade.
  var RC_ORDER = ["Exceptional", "Strong standard", "Expected standard", "Needs attention", "Urgent improvement"];
  var RC_SHORT = { "Exceptional": "Exceptional", "Strong standard": "Strong", "Expected standard": "Expected", "Needs attention": "Needs attention", "Urgent improvement": "Urgent improvement" };
  function monYr(iso) { var p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1].slice(0, 3) + " " + p[0] : ""; }
  function ugNote(uo) {
    if (/concern|not as strong/i.test(uo)) return "concerns at a later check";
    if (/improv/i.test(uo)) return "improving at a later check";
    return "confirmed at a later check";
  }
  function ofstedCell(s) {
    var o = s.o;
    if (!o) return s.t === "Independent" ? "" : "Not inspected yet";
    var txt = "", last = "";
    if (o.rc && (!o.od || o.rc >= o.od)) {
      var n = {};
      Object.keys(o.g || {}).forEach(function (k) { n[o.g[k]] = (n[o.g[k]] || 0) + 1; });
      txt = "Report card " + monYr(o.rc) + ": " + RC_ORDER.filter(function (g) { return n[g]; }).map(function (g) { return n[g] + " " + RC_SHORT[g]; }).join(", ");
      if (o.sg === "Not met") txt += "; safeguarding not met";
      last = o.rc;
    } else if (o.oe) {
      txt = o.oe + " (" + o.od.slice(0, 4) + ")"; last = o.od;
    } else if (o.od) {
      txt = "Inspected " + monYr(o.od) + (o.qe ? ": quality of education " + o.qe : ""); last = o.od;
    }
    if (o.ud && o.uo && o.ud > last) txt = txt ? txt + ", " + ugNote(o.uo) + " (" + o.ud.slice(0, 4) + ")" : "Checked " + monYr(o.ud) + ": " + o.uo.replace(/ - S5 Next$/, "");
    if (!txt) return s.t === "Independent" ? "" : "Not inspected yet";
    return o.l ? '<a href="' + esc(o.l) + '" target="_blank" rel="noopener">' + esc(txt) + "</a>" : esc(txt);
  }

  function doSchools() {
    var holder = areaSlot("schools");
    if (!holder) return;
    getJson("/ae-data/schools?p=" + encodeURIComponent(PATH)).then(function (r) {
      if (!r || r.none || !r.n) { holder.remove(); return; }
      var c = r.counts, parts = [];
      if (c.P) parts.push(c.P + " primary");
      if (c.S + c.A) parts.push((c.S + c.A) + " secondary");
      if (c.Independent) parts.push(c.Independent + " independent");
      if (c.Special) parts.push(c.Special + " special");
      var h = "<p>There are <b>" + r.n + " schools</b> in " + esc(r.name) + (parts.length ? ": " + parts.join(", ") : "") + ".</p>";
      function row(s) {
        return "<tr><td><a href=\\"https://get-information-schools.service.gov.uk/Establishments/Establishment/Details/" + encodeURIComponent(s.u) + "\\" target=\\"_blank\\" rel=\\"noopener\\">" + esc(s.n) + "</a></td><td>" + esc(schoolKind(s)) + "</td><td>" + esc(s.a || "") + "</td><td>" + (s.pu ? n0(s.pu) : "") + '</td><td class="ae-of">' + ofstedCell(s) + "</td></tr>";
      }
      var head = '<table class="ae-tb ae-sch rs-x"><thead><tr><th>School</th><th>Type</th><th>Ages</th><th>Pupils</th><th>Ofsted</th></tr></thead><tbody>';
      var first = r.schools.slice(0, 8), rest = r.schools.slice(8);
      h += head + first.map(row).join("") + "</tbody></table>";
      if (rest.length) h += '<details class="ae-more"><summary>Show ' + rest.length + " more</summary>" + head + rest.map(row).join("") + "</tbody></table></details>";
      if (r.n > r.schools.length) h += '<p class="ae-src">These are the ' + r.schools.length + ' largest. <a href="https://get-information-schools.service.gov.uk/" target="_blank" rel="noopener">Find every school on GOV.UK</a>.</p>';
      h += '<p class="ae-src">Ofsted: since November 2025 each inspection gives a report card with a grade for each area (Exceptional, Strong, Expected, Needs attention or Urgent improvement), shown here as how many areas got each grade. Older inspections gave one overall grade. Independent schools are inspected separately and are not shown. Living near a school does not guarantee a place: check admissions with the council.</p>';
      h += '<p class="ae-src">Sources: Department for Education, Get Information about Schools; Ofsted school inspection results. Open Government Licence. Updated monthly.</p>';
      fillSlot(holder, "schools", "Schools in " + esc(r.name), h);
    });
  }

  // ---------- Air quality on area pages (yearly fine particles, PM2.5) ----------
  function doAir() {
    var holder = areaSlot("air-quality");
    if (!holder) return;
    getJson("/ae-data/air?p=" + encodeURIComponent(PATH)).then(function (a) {
      if (!a || a.none || !(a.v > 0)) { holder.remove(); return; }
      var d = a.v - a.england, cmp = Math.abs(d) < 0.25 ? "about the same as" : d < 0 ? "lower than" : "higher than";
      var top = Math.max(a.v, a.england, a.who) * 1.15;
      function pc(x) { return Math.round(x / top * 100); }
      var h = "<p>Fine-particle pollution (PM2.5), the kind most linked to health, averaged <b>" + a.v.toFixed(1) + " \xB5g/m\xB3</b> across " + esc(a.council) + " in " + esc(a.year) + ", " + cmp + " England as a whole (" + a.england.toFixed(1) + "). The World Health Organization's guideline is " + a.who + ".</p>";
      h += bars([[a.council, pc(a.v), "#2f4558", a.v.toFixed(1)], ["England", pc(a.england), "#8a96a3", a.england.toFixed(1)], ["WHO guideline", pc(a.who), "#c9d1d9", String(a.who)]], "Yearly average fine-particle pollution, micrograms per cubic metre");
      h += '<p class="ae-src">Yearly average for the whole council area, so busy roads will be higher and parks lower. Source: DEFRA modelled background PM2.5, published by the Office for Health Improvement and Disparities (Fingertips). Open Government Licence.</p>';
      fillSlot(holder, "air-quality", "Air quality in " + esc(a.name), h);
    });
  }

  // ---------- Broadband and mobile signal on area pages (Ofcom Connected Nations, whole council area) ----------
  function pcs(v) { return v >= 99.5 && v < 100 ? "over 99%" : Math.round(v) + "%"; }
  function pcb(v) { return v >= 99.5 && v < 100 ? "99%+" : Math.round(v) + "%"; }
  function doConnect() {
    var holder = areaSlot("broadband-and-mobile");
    if (!holder) return;
    getJson("/ae-data/connect?p=" + encodeURIComponent(PATH)).then(function (c) {
      if (!c || c.none || !c.v) { holder.remove(); return; }
      var v = c.v, e = c.england, when = c.date ? monthYear(c.date + "-01") : "";
      var h = "<p>Across " + esc(c.council) + ", <b>" + pcs(v.ff) + " of homes can get full fibre</b> and " + pcs(v.gig) + " can get gigabit-capable broadband, against " + pcs(e.ff) + " and " + pcs(e.gig) + " across England. "
        + (v.sf >= 99.5 ? "Almost every home" : pcs(v.sf) + " of homes") + " can get superfast broadband of 30 Mbps or more.</p>";
      h += bars([["Full fibre", v.ff, "#1e2328", pcb(v.ff)], ["Gigabit-capable", v.gig, "#2f4558", pcb(v.gig)], ["100 Mbps or more", v.u100, "#5b7083", pcb(v.u100)], ["Superfast, 30 Mbps or more", v.sf, "#8a96a3", pcb(v.sf)]],
        "Homes that can get each: full fibre " + pcs(v.ff) + ", gigabit " + pcs(v.gig) + ", 100 Mbps " + pcs(v.u100) + ", superfast " + pcs(v.sf));
      h += '<p class="ae-src" style="margin-top:4px">Share of homes that can get each. England: full fibre ' + pcs(e.ff) + ", gigabit " + pcs(e.gig) + ", 100 Mbps " + pcs(e.u100) + ", superfast " + pcs(e.sf) + ".</p>";
      h += "<p><b>Mobile signal:</b> " + pcs(v.g4all) + " of homes and businesses get 4G indoors from all four networks (England " + pcs(e.g4all) + "), and " + pcs(v.g4any) + " get it from at least one. At least one network offers 5G outdoors at " + pcs(v.g5any) + " of them.</p>";
      h += bars([["4G indoors, all four networks", v.g4all, "#2f4558", pcb(v.g4all)], ["4G indoors, at least one network", v.g4any, "#5b7083", pcb(v.g4any)], ["5G outdoors, at least one network", v.g5any, "#8a96a3", pcb(v.g5any)]],
        "Mobile signal: 4G indoors from all four networks " + pcs(v.g4all) + ", from at least one " + pcs(v.g4any) + ", 5G outdoors " + pcs(v.g5any));
      h += '<p class="ae-src">Figures are for the whole council area' + (when ? ", at " + esc(when) : "") + ', so a single street can be better or worse. To check one address, use <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\\'s broadband and mobile checker</a>. Source: Ofcom Connected Nations, Open Government Licence. See <a href="/local-data/broadband-and-mobile">every council area we cover</a>.</p>';
      fillSlot(holder, "broadband-and-mobile", "Broadband and mobile signal in " + esc(c.name), h);
    });
  }

  // ---------- Lender mortgage rates table (Mortgage Compare's free embed, CC BY 4.0) ----------
  // Thanby's choice (21 Dec 2026): their table under the mortgage calculator on /calculators. It draws in its own
  // shadow root, sets no cookies (per Mortgage Compare) and carries its own representative example and warning;
  // their credit line must stay visible. The calculator's own card is too narrow on phones, so it sits just after it.
  function doMortgageTable() {
    if (PATH !== "/calculators" || D.getElementById("ae-mct")) return;
    var inp = D.getElementById("mg-r"), sec = inp && inp.closest("section");
    if (!sec || !sec.parentNode) return;
    var w = D.createElement("div");
    w.id = "ae-mct";
    w.className = "ae-mct";
    w.innerHTML = '<div data-mc-rates="residential,buy-to-let" data-purpose="first-time-buyer" data-term="5-year-fixed" data-ltv="75" data-rows="5" data-theme="light"></div>' +
      '<p class="ae-mct-c">Rates data: <a href="https://mortgage-compare.uk/best-mortgage-rates" target="_blank" rel="sponsored noopener">Mortgage Compare</a></p>';
    sec.parentNode.insertBefore(w, sec.nextSibling);
    var s = D.createElement("script");
    s.src = "https://mortgage-compare.uk/embed/rates.js";
    s.async = true;
    D.head.appendChild(s);
  }

  // ---------- Electric car charging (Open Charge Map) ----------
  function doEv() {
    var holder = areaSlot("ev-charging");
    if (!holder) return;
    getJson("/ae-data/ev?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !(v.sites > 0) || !v.near || !v.near.length) { holder.remove(); return; }
      var h = "<p>There " + (v.sites === 1 ? "is <b>1 public charging place</b>" : "are <b>" + n0(v.sites) + " public charging places</b>") +
        " within " + v.r + " miles of the middle of " + esc(v.name) + ", with " + n0(v.points) + " charge point" + (v.points === 1 ? "" : "s") + " between them" +
        (v.rapid ? ". " + (v.rapid === 1 ? "One has" : n0(v.rapid) + " have") + " rapid chargers (50 kW or more)." : ".") + "</p>";
      h += "<p>The nearest:</p>" + '<ul class="ae-st" aria-label="Nearest public charging places">' + v.near.map(function (s) {
        return "<li><span>" + esc(s.n) + (s.kw ? ' <small class="ae-kw">up to ' + s.kw + " kW</small>" : "") + "</span><b>" + (s.mi < 0.1 ? "under 0.1" : s.mi.toFixed(1)) + " miles</b></li>";
      }).join("") + "</ul>";
      var others = (v.src || []).filter(function (p) { return p.n && !/open charge map/i.test(p.n); });
      h += '<p class="ae-src">Distances are in a straight line from the middle of the area. Chargers can be out of use, so check the operator\\'s app before you set off. Source: <a href="https://openchargemap.org/" target="_blank" rel="noopener">Open Charge Map</a> and its contributors (CC BY 4.0)' +
        (others.length ? ", with data from " + others.map(function (p) {
          // https only; the old National Chargepoint Registry site has closed, so it keeps its credit without a link.
          var u = p.u && !/chargepoints\\.dft\\.gov\\.uk/i.test(p.u) ? String(p.u).replace(/^http:\\/\\//i, "https://") : "";
          return (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(p.n) + "</a>" : esc(p.n)) + (p.l ? " (" + esc(p.l) + ")" : ""); }).join("; ") : "") + ".</p>";
      fillSlot(holder, "ev-charging", "Electric car charging near " + esc(v.name), h);
    });
  }

  // ---------- GP practices and NHS dental practices (NHS Organisation Data Service) ----------
  function practiceList(list, label) {
    return '<ul class="ae-st" aria-label="' + esc(label) + '">' + list.map(function (s) {
      return "<li><span>" + esc(s.n) + ' <small class="ae-kw">' + esc(s.pc) + "</small></span><b>" + (s.mi < 0.1 ? "under 0.1" : s.mi.toFixed(1)) + " miles</b></li>";
    }).join("") + "</ul>";
  }
  function doNhs() {
    var holder = areaSlot("gps-and-dentists");
    if (!holder) return;
    getJson("/ae-data/nhs?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !v.gp || !v.dent) { holder.remove(); return; }
      function count(n, one, many) { return n === 0 ? "no " + many : n === 1 ? "1 " + one : n0(n) + " " + many; }
      var h = "<p>There " + (v.gp.n === 1 ? "is" : "are") + " <b>" + count(v.gp.n, "GP practice", "GP practices") + "</b> and <b>" +
        count(v.dent.n, "NHS dental practice", "NHS dental practices") + "</b> within " + v.r + " miles of the middle of " + esc(v.name) + ".</p>";
      h += '<div class="ae-nhs">';
      if (v.gp.near.length) h += '<div><p class="ae-nhs-h">Nearest GP practices</p>' + practiceList(v.gp.near, "Nearest GP practices") + "</div>";
      if (v.dent.near.length) h += '<div><p class="ae-nhs-h">Nearest NHS dentists</p>' + practiceList(v.dent.near, "Nearest NHS dental practices") + "</div>";
      h += "</div>";
      h += '<p>Whether a practice is taking on new patients can change week to week. To check, search the NHS website: <a href="https://www.nhs.uk/service-search/find-a-gp" target="_blank" rel="noopener">find a GP</a> or <a href="https://www.nhs.uk/service-search/find-a-dentist" target="_blank" rel="noopener">find a dentist</a>.</p>';
      h += '<p class="ae-src">Distances are in a straight line from the middle of the area. Source: NHS Organisation Data Service (GP practices, and dental practices with an NHS contract), Open Government Licence. See <a href="/local-data/gps-and-dentists">GPs and dentists in every town we cover</a>.</p>';
      fillSlot(holder, "gps-and-dentists", "GPs and dentists near " + esc(v.name), h);
    });
  }

  // ---------- Nurseries and pre-schools (Ofsted) ----------
  function ccGrade(g) {
    if (!g) return "Not inspected yet";
    if (g.t === "o") return g.o + (g.d ? " (" + g.d.slice(0, 4) + ")" : "");
    return "Report card" + (g.d ? " " + monYr(g.d) : "") + ": " + g.c.join(", ");
  }
  function doChildcare() {
    var holder = areaSlot("childcare");
    if (!holder) return;
    getJson("/ae-data/childcare?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !v.near || !v.near.length) { holder.remove(); return; }
      function count(n, one, many) { return n === 0 ? "no " + many : n === 1 ? "1 " + one : n0(n) + " " + many; }
      var h = "<p>There " + (v.n === 1 ? "is" : "are") + " <b>" + count(v.nN, "nursery", "nurseries") + "</b> and <b>" +
        count(v.nP, "pre-school", "pre-schools") + "</b> registered with Ofsted within " + v.r + " miles of the middle of " + esc(v.name) + ".</p>";
      function row(x) {
        var g = esc(ccGrade(x.g));
        if (x.u) g = '<a href="https://reports.ofsted.gov.uk/provider/16/' + encodeURIComponent(x.u) + '" target="_blank" rel="noopener">' + g + "</a>";
        return "<tr><td>" + esc(x.n) + "</td><td>" + (x.k === "P" ? "Pre-school" : "Nursery") + "</td><td>" + miText(x.mi) + '</td><td class="ae-of">' + g + "</td></tr>";
      }
      var head = '<table class="ae-tb rs-x"><thead><tr><th>Name</th><th>Type</th><th>Distance</th><th>Ofsted</th></tr></thead><tbody>';
      var first = v.near.slice(0, 5), rest = v.near.slice(5);
      h += head + first.map(row).join("") + "</tbody></table>";
      if (rest.length) h += '<details class="ae-more"><summary>Show ' + rest.length + " more</summary>" + head + rest.map(row).join("") + "</tbody></table></details>";
      h += '<p class="ae-src">Nurseries give full day care; pre-schools run shorter sessions. Since November 2025 Ofsted gives a report card with a grade for each area, shown here as how many areas got each grade; older inspections gave one overall grade. Childminders work from their own homes, so they are not listed here: <a href="https://reports.ofsted.gov.uk/" target="_blank" rel="noopener">search Ofsted for childminders near you</a>.</p>';
      h += '<p class="ae-src">Distances are in a straight line from the middle of the area. Source: Ofsted, childcare providers and inspections' + (v.asAt ? " (as at " + esc(v.asAt) + ")" : "") + ", Open Government Licence. Updated twice a year.</p>";
      fillSlot(holder, "childcare", "Nurseries and pre-schools near " + esc(v.name), h);
    });
  }

  // ---------- Supermarkets, parks, pharmacies and pubs (OpenStreetMap) ----------
  var PL = [["s", "supermarket", "supermarkets", "Supermarkets"], ["p", "park", "parks", "Parks"], ["ph", "pharmacy", "pharmacies", "Pharmacies"], ["pub", "pub", "pubs", "Pubs"]];
  var OSM_SRC = 'Source: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">&copy; OpenStreetMap contributors</a>, Open Database Licence.';
  function miText(mi) { return (mi < 0.1 ? "under 0.1" : mi.toFixed(1)) + (mi === 1 ? " mile" : " miles"); }
  function placeList(list, label) {
    return '<ul class="ae-st" aria-label="' + esc(label) + '">' + list.map(function (s) {
      return "<li><span>" + esc(s.n) + "</span><b>" + miText(s.mi) + "</b></li>";
    }).join("") + "</ul>";
  }
  function doPlaces() {
    var holder = areaSlot("shops-and-parks");
    if (!holder) return;
    getJson("/ae-data/places?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none) { holder.remove(); return; }
      var parts = PL.filter(function (k) { return v[k[0]]; }).map(function (k) {
        var n = v[k[0]].n; return (n === 0 ? "no " + k[2] : n === 1 ? "1 " + k[1] : n0(n) + " " + k[2]);
      });
      var h = "<p>Within a mile of the middle of " + esc(v.name) + " there are <b>" + parts.slice(0, -1).join("</b>, <b>") + "</b> and <b>" + parts[parts.length - 1] + "</b>.</p>";
      h += '<div class="ae-nhs">' + PL.map(function (k) {
        var x = v[k[0]];
        return x && x.near.length ? '<div><p class="ae-nhs-h">Nearest ' + k[2] + "</p>" + placeList(x.near, "Nearest " + k[2]) + "</div>" : "";
      }).join("") + "</div>";
      if (on("ae") && v.ae && v.ae.length) h += '<p style="margin-top:16px"><b>Nearest A&amp;E:</b> ' + v.ae.map(function (x) { return esc(x.n) + " (" + miText(x.mi) + ")"; }).join(", then ") + ".</p>";
      h += '<p class="ae-src">Distances are in a straight line from the middle of the area, to the middle of each park. ' + OSM_SRC + "</p>";
      fillSlot(holder, "shops-and-parks", "Shops, parks and pubs near " + esc(v.name), h);
    });
  }
  function doStreetPlaces() {
    var t = streetSection("__aePlacesDone");
    if (!t) return;
    getJson("/ae-data/places/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.near) { t.sec.remove(); return; }
      css();
      var nr = v.near, rows = [];
      var label = { s: "Supermarket", p: "Park", ph: "Pharmacy", pub: "Pub", gp: "GP practice", ae: "A&E" };
      ["s", "gp", "ph", "p", "pub", "ae"].forEach(function (k) { if (nr[k] && (k !== "ae" || on("ae"))) rows.push({ k: label[k], n: nr[k].n, mi: nr[k].mi }); });
      var h = '<h2 id="nearby">Shops, parks and a GP near ' + esc(v.name) + "</h2>";
      h += "<p>The nearest of each to the middle of " + esc(v.name) + ":</p>";
      h += '<ul class="ae-st" aria-label="Nearest places">' + rows.map(function (r) {
        // A place with no name on the map is shown by its type alone.
        var same = String(r.n).toLowerCase() === r.k.toLowerCase();
        return "<li><span>" + esc(r.n) + (same ? "" : ' <small class="ae-kw">' + esc(r.k) + "</small>") + "</span><b>" + miText(r.mi) + "</b></li>";
      }).join("") + "</ul>";
      h += '<p class="ae-src">Distances are in a straight line, so the walk is a little longer. ' + OSM_SRC + " GP practices: NHS Organisation Data Service, Open Government Licence.</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // NaPTAN stop names end in a short indicator, e.g. "Witley Drive (opp)": spell the common ones out.
  var BUS_IND = { adj: "beside", opp: "opposite", "o/s": "outside", nr: "near", "o.s.": "outside", "o/s.": "outside" };
  function busName(n) {
    return String(n).replace(/\\(([^)]+)\\)$/, function (all, k) { var w = BUS_IND[k.toLowerCase().trim()]; return w ? "(" + w + ")" : all; });
  }

  // ---------- Food hygiene ratings (Food Standards Agency; counts per postcode district, no business names) ----------
  var FHRS = ["urgent improvement necessary", "major improvement necessary", "improvement necessary", "generally satisfactory", "good", "very good"];
  function doFood() {
    var holder = areaSlot("food-hygiene");
    if (!holder) return;
    getJson("/ae-data/food?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !v.n) { holder.remove(); return; }
      var r = v.r, n = v.n, max = Math.max.apply(null, r) || 1, low = r[0] + r[1] + r[2];
      var p5 = Math.round(r[5] / n * 100), p45 = Math.round((r[4] + r[5]) / n * 100);
      var ds = v.ds || [], where = ds.length > 1 && ds.length <= 6 ? "the " + esc(ds.slice(0, -1).join(", ") + " and " + ds[ds.length - 1]) + " postcode areas around " + esc(v.name) : esc(v.name);
      var h = "<p>Of the <b>" + n0(n) + " cafes, restaurants, takeaways and pubs</b> in " + where + " with a food hygiene rating, <b>" + p5 + "%</b> are rated 5 (very good) and " + p45 + "% are rated 4 or 5." +
        (low ? " " + n0(low) + (low === 1 ? " is" : " are") + " rated 2 or below, which means improvement is needed." : "") + "</p>";
      h += bars([5, 4, 3, 2, 1, 0].map(function (k) {
        return [k + ": " + FHRS[k], r[k] ? Math.max(2, Math.round(r[k] / max * 100)) : 0, "#2f4558", n0(r[k])];
      }), "Food hygiene ratings: " + [5, 4, 3, 2, 1, 0].map(function (k) { return "rated " + k + ", " + r[k]; }).join("; "));
      h += '<p class="ae-src">Ratings given by council food safety officers, for places in ' + (ds.length === 1 ? "the " + esc(ds[0]) + " postcode area" : esc(v.name) + '\\'s postcode areas') + '. To check any business, search the <a href="https://ratings.food.gov.uk/" target="_blank" rel="noopener">Food Standards Agency\\'s ratings</a>. Source: Food Standards Agency, Open Government Licence.</p>';
      fillSlot(holder, "food-hygiene", "Food hygiene ratings in " + esc(v.name), h);
    });
  }

  // ---------- New homes planned nearby (councils' brownfield land registers, planning.data.gov.uk) ----------
  function homesText(lo, hi) { return (lo === hi ? n0(hi) : n0(lo) + " to " + n0(hi)) + (hi === 1 ? " home" : " homes"); }
  var BF_SRC = "Brownfield land is land that has been built on before, such as old factories, yards and car parks. Being on a register doesn't mean homes will be built, and the numbers are the council's own estimates. Source: councils' brownfield land registers, via planning.data.gov.uk, Open Government Licence.";
  function doBrownfield() {
    var holder = areaSlot("new-homes");
    if (!holder) return;
    getJson("/ae-data/brownfield?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || v.pending || !v.n) { holder.remove(); return; }
      var h = "<p>Within 3 km (about 2 miles) of the middle of " + esc(v.name) + ", councils list <b>" + (v.more ? "at least " : "") + v.n + (v.n === 1 ? " brownfield site" : " brownfield sites") +
        "</b> as suitable for new homes, with room for <b>" + homesText(v.lo, v.hi) + "</b> in all." +
        (v.ok ? " " + (v.ok === v.n ? (v.n === 1 ? "It already has" : "All of them already have") : v.ok + " of them already " + (v.ok === 1 ? "has" : "have")) + " planning permission." : "") + "</p>";
      if (v.top && v.top.length) {
        h += "<p>The biggest sites:</p>" + '<ul class="ae-st" aria-label="Biggest brownfield sites">' + v.top.map(function (x) {
          return "<li><span>" + esc(x.n) + ' <small class="ae-kw">' + miText(x.mi) + (x.ok ? ", planning permission" : "") + "</small></span><b>" + homesText(x.lo, x.hi) + "</b></li>";
        }).join("") + "</ul>";
      }
      h += '<p class="ae-src">' + BF_SRC + "</p>";
      fillSlot(holder, "new-homes", "New homes planned near " + esc(v.name), h);
    });
  }
  function doStreetBrownfield() {
    var t = streetSection("__aeBfDone");
    if (!t) return;
    getJson("/ae-data/brownfield/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.n) { t.sec.remove(); return; }
      css();
      var h = '<h2 id="new-homes">New homes planned near ' + esc(v.name) + "</h2>";
      h += "<p>Within 1 km (about 0.6 miles) of " + esc(v.name) + ", councils list <b>" + v.n + (v.n === 1 ? " brownfield site" : " brownfield sites") + "</b> as suitable for new homes, with room for <b>" + homesText(v.lo, v.hi) + "</b> in all." +
        (v.ok ? " " + (v.ok === v.n ? (v.n === 1 ? "It already has" : "All of them already have") : v.ok + " of them already " + (v.ok === 1 ? "has" : "have")) + " planning permission." : "") +
        (v.near != null ? " The nearest is " + miText(v.near) + " away." : "") + "</p>";
      h += '<p class="ae-src">' + BF_SRC + "</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Green belt, National Landscapes and National Parks (planning.data.gov.uk) ----------
  var CS_SRC = "Source: Planning Data (Ministry of Housing, Communities and Local Government), with green belt from councils and National Landscapes and National Parks from Natural England, Open Government Licence.";
  function landList(list, label) {
    return '<ul class="ae-st" aria-label="' + esc(label) + '">' + list.map(function (x) {
      return "<li><span>" + esc(x.n) + "</span><b>within " + x.mi + " miles</b></li>";
    }).join("") + "</ul>";
  }
  function doCountryside() {
    var holder = areaSlot("green-belt");
    if (!holder) return;
    getJson("/ae-data/countryside?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || v.pending || !v.of) { holder.remove(); return; }
      var f = v.gb / v.of, word = !v.gb ? "none" : f <= 0.3 ? "some" : f <= 0.7 ? "about half" : f < 1 ? "most" : "all";
      var h;
      if (v.gb) {
        h = "<p>Green belt covers <b>" + word + "</b> of the land 1 to 2 miles from the middle of " + esc(v.name) + ": " + v.gb + " of the " + v.of +
          " spots we checked, in eight directions, are green belt. Green belt stops towns spreading into the countryside, so new estates on it are rare and the open land around is likely to stay open.</p>";
        var per = v.per || [];
        if (per.length === 2) h += bars([["1 mile out", Math.max(2, Math.round(per[0] / 8 * 100)), "#2f4558", per[0] + " of 8"], ["2 miles out", Math.max(2, Math.round(per[1] / 8 * 100)), "#5b7083", per[1] + " of 8"]],
          "Green belt: " + per[0] + " of 8 directions 1 mile out, " + per[1] + " of 8 directions 2 miles out");
      } else {
        h = "<p>None of the land 1 to 2 miles from the middle of " + esc(v.name) + " is green belt (we checked " + v.of + " spots, in eight directions).</p>";
      }
      if (v.land && v.land.length) h += "<p style=\\"margin-top:16px\\">Protected landscapes nearby, measured from the middle of " + esc(v.name) + ":</p>" + landList(v.land, "National Landscapes and National Parks nearby");
      else h += "<p>There is no National Landscape or National Park within 20 miles.</p>";
      h += '<p class="ae-src">National Landscapes were called Areas of Outstanding Natural Beauty until 2023. Distances are rounded up to 2, 5, 10 or 20 miles. ' + CS_SRC + "</p>";
      fillSlot(holder, "green-belt", "Green belt and countryside around " + esc(v.name), h);
    });
  }
  function doStreetCountryside() {
    var t = streetSection("__aeCsDone");
    if (!t) return;
    getJson("/ae-data/countryside/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.pcs) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), one = v.pcs === 1;
      var h = '<h2 id="green-belt">Green belt and protected countryside on ' + nm + "</h2>";
      if (!v.gb) h += "<p>" + (one ? nm + " is not" : "None of " + nm + "'s " + v.pcs + " postcodes are") + " in the green belt.</p>";
      else h += "<p>" + (v.gb === v.pcs ? (one ? nm + " is" : "All " + v.pcs + " of " + nm + "'s postcodes are") : "<b>" + v.gb + " of " + nm + "'s " + v.pcs + " postcodes</b> are") +
        " in the <b>green belt</b>. " +
        "New buildings there are allowed only in special cases, and extensions must stay modest next to the original house, so a big extension or a new home in the garden is harder to get permission for.</p>";
      (v.inside || []).forEach(function (x) {
        h += "<p>" + (x.c >= v.pcs ? nm + " is" : "Part of " + nm + " is") + " inside <b>" + esc(x.n) + "</b>. Planning decisions there must protect the landscape, and some extensions and changes that need no planning permission elsewhere do need it here.</p>";
      });
      if (v.near && v.near.length) h += "<p><b>" + v.near.map(esc).join("</b> and <b>") + "</b> " + (v.near.length > 1 ? "are" : "is") + " within " + v.mi + " miles, for walks and days out.</p>";
      else if (!(v.inside || []).length) h += "<p>There is no National Landscape or National Park within " + v.mi + " miles.</p>";
      h += '<p class="ae-src">Checked at ' + (one ? "the street's postcode" : "up to six of the street's postcodes") + ". A home near a boundary can sit just inside or outside it, so check with the council before you plan any work. National Landscapes were called Areas of Outstanding Natural Beauty until 2023. " + CS_SRC + "</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Price per square foot near a street (PropertyData: nearest sales with energy certificate floor areas) ----------
  function doStreetSqf() {
    var t = streetSection("__aeSqfDone");
    if (!t) return;
    getJson("/ae-data/sqf/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.avg) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), gbp = function (x) { return "\xA3" + n0(x); };
      var tiles = [[gbp(v.avg), "average price per sq ft"]];
      if (v.lo && v.hi) tiles.push([gbp(v.lo) + "<small> to </small>" + gbp(v.hi), "what 7 in 10 homes sold for, per sq ft"]);
      if (v.house) tiles.push([gbp(v.house.avg), "average for houses (" + v.house.n + " sales)"]);
      if (v.flat) tiles.push([gbp(v.flat.avg), "average for flats (" + v.flat.n + " sales)"]);
      if (tiles.length < 4 && v.area) tiles.push([n0(v.area) + "<small> sq ft</small>", "typical size of the homes sold"]);
      var h = '<h2 id="price-per-sq-ft">Price per square foot near ' + nm + "</h2>";
      h += "<p>Homes sold near " + nm + " went for an average of <b>" + gbp(v.avg) + " per square foot</b>, from the " + v.n + " nearest sales" +
        (v.from && v.to ? " between " + monthYear(v.from + "-01") + " and " + monthYear(v.to + "-01") : "") + (v.mi ? ", all within " + (v.mi < 0.1 ? "0.1" : v.mi.toFixed(2).replace(/0$/, "")) + " miles" : "") + ".</p>";
      h += '<div class="ae-tiles">' + tiles.slice(0, 4).map(function (x) { return '<div class="ae-tile"><b>' + x[0] + "</b><span>" + esc(x[1]) + "</span></div>"; }).join("") + "</div>";
      h += "<p>As a rough guide, " + (v.house ? "a 1,000 sq ft house at the average rate for houses here" : "1,000 sq ft at the average rate") + " is about <b>" + gbp((v.house ? v.house.avg : v.avg) * 1000) + "</b>. Condition, layout, parking and the garden can move a home's price well away from the average, so ask us to value yours.</p>";
      h += '<p class="ae-src">Floor areas come from the homes\\' energy performance certificates and prices from HM Land Registry. Source: PropertyData.</p>';
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Freehold or leasehold: tenure of the street's recent sales (HM Land Registry) ----------
  function doStreetTenure() {
    var t = streetSection("__aeTenDone");
    if (!t) return;
    getJson("/ae-data/tenure/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || !v.n) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), fr = v.n - v.l, since = v.from ? " since " + v.from : "";
      var homes = function (n) { return n + (n === 1 ? " home" : " homes"); };
      var h = '<h2 id="tenure">Freehold or leasehold on ' + nm + "</h2>";
      if (!v.l) h += "<p>Every one of the " + homes(v.n) + " sold on " + nm + since + " was <b>freehold</b>: the buyer owns the building and the land it stands on, with no lease.</p>";
      else if (!fr) h += "<p>All " + homes(v.n) + " sold on " + nm + since + " were <b>leasehold</b>.</p>";
      else h += "<p>Of the " + homes(v.n) + " sold on " + nm + since + ", <b>" + fr + " " + (fr === 1 ? "was" : "were") + " freehold</b> and <b>" + v.l + " leasehold</b>.</p>";
      var max = Math.max(v.houses, v.flats, 1), rows = [];
      if (v.houses) { rows.push(["Houses, freehold", Math.round((v.houses - v.housesL) / max * 100), "#2f4558", String(v.houses - v.housesL)]); if (v.housesL) rows.push(["Houses, leasehold", Math.max(2, Math.round(v.housesL / max * 100)), "#5b7083", String(v.housesL)]); }
      if (v.flats) { if (v.flats - v.flatsL) rows.push(["Flats, freehold", Math.max(2, Math.round((v.flats - v.flatsL) / max * 100)), "#2f4558", String(v.flats - v.flatsL)]); rows.push(["Flats, leasehold", Math.max(2, Math.round(v.flatsL / max * 100)), "#5b7083", String(v.flatsL)]); }
      if (v.l && rows.length > 1) h += bars(rows, rows.map(function (r) { return r[0] + ": " + r[3]; }).join("; "));
      if (v.flatsL) h += "<p>Flats are almost always leasehold: you own the flat for a set number of years and usually pay ground rent and service charges to the freeholder.</p>";
      if (v.housesL) h += "<p><b>" + v.housesL + (v.housesL === 1 ? " house" : " houses") + "</b> sold here " + (v.housesL === 1 ? "was" : "were") + " leasehold" + (v.newL ? ", including " + v.newL + " new " + (v.newL === 1 ? "build" : "builds") : "") +
        ", which is less usual. Before you buy a leasehold house, ask your solicitor about the years left on the lease, the ground rent and any estate charges.</p>";
      h += '<p class="ae-src">Home sales registered with HM Land Registry' + (v.from && v.to && v.to > v.from ? " from " + v.from + " to " + v.to : since) + '. Contains HM Land Registry data &copy; Crown copyright and database right 2026, Open Government Licence.</p>';
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Licensed shared houses (HMOs) near a street (councils' registers, via PropertyData; counts only) ----------
  function doStreetHmo() {
    var t = streetSection("__aeHmoDone");
    if (!t) return;
    getJson("/ae-data/hmo/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || v.got == null) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), hm = function (n) { return n + (n === 1 ? " licensed HMO" : " licensed HMOs"); };
      var near = (v.more ? "at least " : "") + v.near, h = '<h2 id="hmos">Shared houses (HMOs) near ' + nm + "</h2>";
      if (v.on) h += "<p>Councils' licence registers list <b>" + (v.more && v.on >= v.got ? "at least " : "") + hm(v.on) + " on " + nm + "</b>" + (v.near > v.on ? ", and " + near + " within a quarter of a mile" : "") + ".";
      else if (v.near) h += "<p>No licensed HMO is listed on " + nm + " itself, but councils' licence registers list <b>" + (v.more ? "at least " : "") + hm(v.near) + "</b> within a quarter of a mile.";
      else h += "<p>Councils' licence registers list <b>no licensed HMOs</b> on " + nm + " or within a quarter of a mile." + (v.next != null ? " The nearest is " + (v.next === 1 ? "1 mile" : v.next.toFixed(1) + " miles") + " away." : "");
      if (v.occ && (v.on || v.near)) h += " Most are for " + (v.occ[0] === v.occ[1] ? v.occ[0] : v.occ[0] + " to " + v.occ[1]) + " tenants.";
      h += "</p><p>An HMO (house in multiple occupation) is a home shared by three or more people who are not one household. Larger ones, for five or more people, need a licence from the council; smaller shared houses often don't, so there may be more than the registers show.</p>";
      h += '<p class="ae-src">From the ' + v.got + " registered HMOs nearest to " + esc(v.pc || nm) + ". Registers can be a few months behind with renewals. Counts only; we do not show addresses. Source: councils' HMO licence registers, via PropertyData.</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Census 2021 town profile (ONS built-up areas; travel to work by council) ----------
  function doCensus() {
    var holder = areaSlot("census");
    if (!holder) return;
    getJson("/ae-data/census?p=" + encodeURIComponent(PATH)).then(function (c) {
      if (!c || c.none || !c.t || !c.eng) { holder.remove(); return; }
      var t = c.t, e = c.eng, a = t.age || {}, ea = e.age || {}, hm = t.homes || {}, eh = e.homes || {}, tn = t.ten || {}, et = e.ten || {};
      function pc(x) { return Math.round(x) + "%"; }
      var where = t.bua && t.bua !== c.name ? esc(c.name) + " (the " + esc(t.bua) + " built-up area)" : esc(c.name);
      var h = "<p>At the 2021 Census, <b>" + n0(t.pop) + " people</b> lived in " + where + ". The median age was " + t.med +
        ", against " + e.med + " across England" + (t.med >= e.med + 3 ? ", so it is an older town than most" : t.med <= e.med - 3 ? ", so it is a younger town than most" : "") + ".</p>";
      h += '<div class="ae-tiles">' +
        '<div class="ae-tile"><b>' + pc(a.u15) + "</b><span>children under 15 (England " + pc(ea.u15) + ")</span></div>" +
        '<div class="ae-tile"><b>' + pc(a.o65) + "</b><span>aged 65 and over (England " + pc(ea.o65) + ")</span></div>" +
        '<div class="ae-tile"><b>' + pc(t.deg) + "</b><span>of people 16 and over have a degree-level qualification (England " + pc(e.deg) + ")</span></div>" +
        '<div class="ae-tile"><b>' + pc(t.emp) + "</b><span>of people 16 and over were in work (England " + pc(e.emp) + ")</span></div></div>";
      h += "<p><b>Homes by type.</b> " + pc(hm.semi) + " are semi-detached, " + pc(hm.det) + " detached, " + pc(hm.ter) + " terraced and " + pc(hm.flat) + " flats or maisonettes.</p>";
      h += bars([["Semi-detached", hm.semi, "#1e2328", pc(hm.semi)], ["Detached", hm.det, "#2f4558", pc(hm.det)], ["Terraced", hm.ter, "#5b7083", pc(hm.ter)], ["Flat or maisonette", hm.flat, "#8a96a3", pc(hm.flat)]],
        "Homes by type: semi-detached " + pc(hm.semi) + ", detached " + pc(hm.det) + ", terraced " + pc(hm.ter) + ", flats " + pc(hm.flat));
      h += '<p class="ae-src" style="margin-top:4px">England: semi-detached ' + pc(eh.semi) + ", detached " + pc(eh.det) + ", terraced " + pc(eh.ter) + ", flats " + pc(eh.flat) + ".</p>";
      h += "<p><b>Owning and renting.</b> " + pc(tn.out + tn.mort) + " of households own their home (" + pc(tn.out) + " outright), " + pc(tn.priv) + " rent privately and " + pc(tn.soc) + " rent from a council or housing association.</p>";
      h += bars([["Own outright", tn.out, "#1e2328", pc(tn.out)], ["Own with a mortgage", tn.mort, "#2f4558", pc(tn.mort)], ["Rent privately", tn.priv, "#5b7083", pc(tn.priv)], ["Social rent", tn.soc, "#8a96a3", pc(tn.soc)]],
        "Households: own outright " + pc(tn.out) + ", own with a mortgage " + pc(tn.mort) + ", rent privately " + pc(tn.priv) + ", social rent " + pc(tn.soc));
      h += '<p class="ae-src" style="margin-top:4px">England: own outright ' + pc(et.out) + ", with a mortgage " + pc(et.mort) + ", rent privately " + pc(et.priv) + ", social rent " + pc(et.soc) + ".</p>";
      var w = c.work, we = c.workEng;
      if (w && we) {
        h += "<p><b>Getting to work.</b> Across " + esc(w.n) + ", " + pc(w.car) + " of working people drove to work, " + pc(w.home) + " worked mainly from home, " + pc(w.walk) + " walked, " + pc(w.bus) + " took the bus and " + (w.train + w.tram < 1 ? "under 1%" : pc(w.train + w.tram)) + " the train, metro or tram (England: " + pc(we.car) + " drove, " + pc(we.home) + " from home).</p>";
        h += '<p class="ae-src" style="margin-top:4px">Census day was in March 2021, during lockdown, so more people than usual worked from home.</p>';
      }
      h += '<p class="ae-src">Source: Office for National Statistics, Census 2021 (towns and cities by built-up area; travel to work by council), Open Government Licence. England figures for homes and people are for all of England\\'s towns and cities. See <a href="/local-data/census">every town we cover</a>.</p>';
      fillSlot(holder, "census", "Who lives in " + esc(c.name) + ": Census 2021", h);
    });
  }

  // ---------- Flood risk on a street page (Environment Agency) ----------
  function doStreetFlood() {
    var m = /^\\/house-prices\\/([a-z0-9]+)\\/([a-z0-9-]+)$/i.exec(PATH);
    if (!m || W.__aeFloodDone) return;
    var anchor = D.getElementById("selling");
    if (!anchor) return;
    W.__aeFloodDone = 1;
    var before = anchor.closest("details") || anchor;
    var sec = D.createElement("section");
    sec.className = "ae-d";
    sec.hidden = true;
    before.parentNode.insertBefore(sec, before);
    getJson("/ae-data/flood/street?d=" + m[1] + "&s=" + m[2]).then(function (f) {
      if (!f || f.none || !f.pcs) { sec.remove(); return; }
      css();
      var tot = f.h + f.m + f.l + f.vl;
      var h = '<h2 id="flood">Flood risk on ' + esc(f.name) + "</h2>";
      if (!tot) {
        h += "<p>None of the homes in " + esc(f.name) + "'s " + (f.pcs === 1 ? "postcode" : f.pcs + " postcodes") + " are in an area the Environment Agency shows at risk of flooding from rivers or the sea.</p>";
      } else {
        h += "<p>In " + esc(f.name) + "'s " + (f.pcs === 1 ? "postcode" : f.pcs + " postcodes") + ", <b>" + n0(tot) + " homes</b> are in areas with some risk of flooding from rivers or the sea.</p>";
        var mx = Math.max(1, f.h, f.m, f.l, f.vl);
        h += bars([["High: more than 3.3% a year", Math.round(f.h / mx * 100), "#1e2328", n0(f.h)], ["Medium: 1% to 3.3% a year", Math.round(f.m / mx * 100), "#2f4558", n0(f.m)],
          ["Low: 0.1% to 1% a year", Math.round(f.l / mx * 100), "#5b7083", n0(f.l)], ["Very low: under 0.1% a year", Math.round(f.vl / mx * 100), "#8a96a3", n0(f.vl)]],
          "Homes at high risk " + f.h + ", medium " + f.m + ", low " + f.l + ", very low " + f.vl);
        h += '<p class="ae-src" style="margin-top:4px">Homes in each band: the chance of flooding in any one year.</p>';
      }
      if (f.live && f.live.w) {
        if (f.live.w.length) h += "<p><b>In force nearby now:</b> " + f.live.w.map(function (w) { return esc(w.s) + " for " + esc(w.a); }).join("; ") + '. <a href="https://check-for-flooding.service.gov.uk/" target="_blank" rel="noopener">Latest from the Environment Agency</a>.</p>';
        else h += "<p>No flood alerts or warnings are in force within 5 km right now.</p>";
      }
      var sw = on("surface") ? "<div data-ae-sw></div>" : "";
      h += sw + '<p class="ae-src">' + (sw ? "" : "This covers rivers and the sea, not surface water. ") + 'To check one address, use <a href="https://check-long-term-flood-risk.service.gov.uk/postcode" target="_blank" rel="noopener">GOV.UK\\'s long term flood risk service</a>.</p>';
      h += '<p class="ae-src">Source: Environment Agency, Risk of Flooding from Rivers and Sea' + (sw ? ", Risk of Flooding from Surface Water" : "") + ' and flood warnings, Open Government Licence. Contains OS data &copy; Crown copyright and database right and Royal Mail data &copy; Royal Mail copyright and database right.</p>';
      sec.innerHTML = h;
      aeShow(sec);
      if (sw) doStreetSurface(m[1], m[2], sec.querySelector("[data-ae-sw]"));
    });
  }

  // Surface water (Environment Agency map), at the middle of each of the street's postcodes; shown inside the flood section.
  var SW_TXT = { h: "High: more than 3.3% a year", m: "Medium: 1% to 3.3% a year", l: "Low: 0.1% to 1% a year", vl: "Very low: under 0.1% a year" };
  function doStreetSurface(d, s, slot) {
    if (!slot) return;
    getJson("/ae-data/surface/street?d=" + d + "&s=" + s).then(function (v) {
      if (!v || v.none || v.pending || !v.pcs || !v.pcs.length) { slot.remove(); return; }
      var risk = v.pcs.filter(function (p) { return p.b !== "vl"; }).length, n = v.pcs.length;
      var h = "<h3>Surface water</h3><p>Surface water flooding happens when heavy rain can't drain away fast enough. ";
      if (!risk) h += "Near the middle of " + (n === 1 ? esc(v.name) + "'s postcode" : "each of " + esc(v.name) + "'s " + n + " postcodes") + ", the Environment Agency's surface water map shows a <b>very low</b> risk.</p>";
      else h += "On the Environment Agency's surface water map, <b>" + (n === 1 ? esc(v.name) + "'s postcode has" : risk === n ? (n === 2 ? "both" : "all " + n) + " of " + esc(v.name) + "'s postcodes have" : risk + " of " + esc(v.name) + "'s " + n + " postcodes " + (risk === 1 ? "has" : "have")) + " some risk</b> near " + (n === 1 || risk === 1 ? "its" : "their") + " middle. The chance of flooding in any one year:</p>";
      h += '<ul class="ae-st" aria-label="Surface water risk by postcode">' + v.pcs.map(function (p) { return "<li><span>" + esc(p.pc) + "</span><b>" + SW_TXT[p.b] + "</b></li>"; }).join("") + "</ul>";
      h += '<p class="ae-src">The map shows where rainwater could pool or flow, often along roads, not whether a home would flood.</p>';
      slot.innerHTML = h;
    });
  }

  // ---------- Street sections that sit before "Selling on ..." (planning, transport) ----------
  // Show a street box that arrived late without pushing down the text the visitor is reading:
  // if the box opens above the middle of the screen on a scrolled page, scroll by the same amount.
  function aeShow(sec) {
    var nx = sec.nextElementSibling, y0 = nx ? nx.getBoundingClientRect().top : null;
    sec.hidden = false;
    if (y0 === null) return;
    var d = nx.getBoundingClientRect().top - y0;
    if (d > 1 && y0 < (W.innerHeight || 0) / 2 && (W.pageYOffset || D.documentElement.scrollTop || 0) > 0) W.scrollBy(0, d);
  }
  function streetSection(flag) {
    var m = /^\\/house-prices\\/([a-z0-9]+)\\/([a-z0-9-]+)$/i.exec(PATH);
    if (!m || W[flag]) return null;
    var anchor = D.getElementById("selling");
    if (!anchor) return null;
    W[flag] = 1;
    var before = anchor.closest("details") || anchor;
    var sec = D.createElement("section");
    sec.className = "ae-d";
    sec.hidden = true;
    before.parentNode.insertBefore(sec, before);
    return { sec: sec, d: m[1], s: m[2] };
  }
  function caName(n) { n = String(n || "").trim(); return /conservation area/i.test(n) ? n : n + " Conservation Area"; }

  // ---------- Planning: conservation areas, Article 4, protected trees, listed buildings (planning.data.gov.uk) ----------
  function doStreetPlanning() {
    var t = streetSection("__aePlanDone");
    if (!t) return;
    getJson("/ae-data/planning/street?d=" + t.d + "&s=" + t.s).then(function (p) {
      if (!p || p.none || p.pending || !p.name) { t.sec.remove(); return; }
      css();
      var nm = esc(p.name), ins = (p.ca || []).filter(function (c) { return c.in; }), near = (p.ca || []).filter(function (c) { return !c.in; });
      var h = '<h2 id="planning">Planning and listed buildings on ' + nm + "</h2>";
      if (ins.length) {
        h += "<p>" + (p.pcs > 1 ? "Part of " + nm + " is" : nm + " is") + " in the <b>" + ins.map(function (c) { return esc(caName(c.n)); }).join("</b> and the <b>") + "</b>. " +
          "In a conservation area, most changes to the outside of a home, and work on trees, need the council's permission first.</p>";
      } else if (near.length) {
        h += "<p>" + nm + " is not in a conservation area, but the " + esc(caName(near[0].n)) + " is close by.</p>";
      } else {
        h += "<p>The government's planning data shows no conservation area on " + nm + ".</p>";
      }
      if (p.a4 && p.a4.n) {
        // Most directions here are about shared houses (HMOs); say what those cover, and keep the general line for the rest.
        var a4n = p.a4.names || [], isHmo = function (x) { return /\\bHMOs?\\b|multiple occupation/i.test(x); };
        var hmo = a4n.filter(isHmo), oth = a4n.filter(function (x) { return !isHmo(x); });
        var caps = function (x) {
          if (x !== x.toUpperCase() || !/[A-Z]/.test(x)) return x;
          return x.toLowerCase().replace(/\\b[a-z][a-z']*/g, function (w, i) { return i && /^(of|and|the|in|on|at|to)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1); })
            .replace(/\\bHmos?\\b/g, function (w) { return w.toUpperCase().replace("HMOS", "HMOs"); });
        };
        if (hmo.length) {
          var wide = hmo.some(function (x) { return /\\b(city|borough|district)\\b|\\bwide\\b/i.test(x); });
          h += "<p>An <b>Article 4 direction</b> on shared houses covers " + (wide ? "" : "all or part of ") + nm +
            ". Turning a family home into a small shared house (an HMO, for three to six people who are not one household) needs planning permission here.</p>";
        }
        var allWide = oth.length && oth.every(function (x) { return /\\bwide\\b/i.test(x); });
        if (oth.length || !hmo.length) h += "<p>" + (hmo.length ? "Another" : "An") + " <b>Article 4 direction</b> covers " +
          (allWide ? "the whole council area" : "part of the street" + (oth.length ? " (" + oth.map(function (x) { return esc(caps(x)); }).join("; ") + ")" : "")) +
          ". Some work or changes of use that normally need no planning permission need it here. Ask the council what it covers before you plan any work.</p>";
      }
      if (p.tpz) h += "<p>Part of the street is in a <b>tree preservation</b> area, so some trees are protected and need the council's consent before work.</p>";
      var lb = p.lb || { n: 0 };
      if (lb.n) {
        var rank = function (k) { var i = ["I", "II*", "II"].indexOf(k); return i < 0 ? 9 : i; };
        var g = Object.keys(lb.g || {}).sort(function (x, y) { return rank(x) - rank(y); }).map(function (k) { return (k === "?" ? "grade not given" : "Grade " + esc(k)) + ": " + lb.g[k]; }).join(", ");
        h += "<p><b>" + lb.n + " listed " + (lb.n === 1 ? "building" : "buildings") + "</b> within 100 metres (" + g + ")" +
          (lb.names && lb.names.length ? ", including " + lb.names.map(function (x) { return esc(x[0]) + " (Grade " + esc(x[1]) + ")"; }).join(", ") : "") + ". " +
          "A listed building needs listed building consent for most changes, inside and out.</p>";
      } else {
        h += "<p>There are no listed buildings within 100 metres of " + nm + "'s postcodes.</p>";
      }
      h += '<p class="ae-src">Source: <a href="https://www.planning.data.gov.uk/" target="_blank" rel="noopener">Planning Data</a> (Ministry of Housing, Communities and Local Government), with conservation areas and listed buildings from councils and Historic England, Open Government Licence. Not every council has published all of its planning data yet, so check with the council before you plan any work.</p>';
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Road and rail noise on a street page (Defra strategic noise maps, 2022) ----------
  function noiseWord(db) {
    if (!db) return "below 40 dB, the quietest level the maps show";
    if (db < 50) return "quiet, like a side street with little through traffic";
    if (db < 55) return "moderate, like a street with steady local traffic";
    if (db < 60) return "noticeable, like a street close to a busy road";
    if (db < 65) return "loud, like a home facing a main road";
    return "very loud, like a home beside a major road or motorway";
  }
  function dbText(db) { return db ? db + " dB" : "under 40 dB"; }
  function doStreetNoise() {
    var t = streetSection("__aeNoiseDone");
    if (!t) return;
    getJson("/ae-data/noise/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.road || !v.rail) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), r = v.road, rl = v.rail;
      var h = '<h2 id="noise">Road and rail noise on ' + nm + "</h2>";
      h += "<p>Road traffic noise along " + nm + " is about <b>" + dbText(r.med) + "</b> averaged over the day, evening and night: " + noiseWord(r.med) + ".";
      if (v.pcs > 1 && r.max >= r.med + 3) h += " The noisiest part of the street reaches about " + dbText(r.max) + ".";
      h += "</p>";
      h += rl.max ? "<p>Railway noise reaches about <b>" + dbText(rl.max) + "</b> on the part of the street nearest the line.</p>"
        : "<p>The maps show no railway noise above 40 dB on " + nm + ".</p>";
      var pct = function (db) { return Math.max(3, Math.min(100, Math.round(((db || 38) - 35) / 40 * 100))); };
      var rows = [["Road traffic, typical on the street", pct(r.med), "#2f4558", dbText(r.med)]];
      if (v.pcs > 1 && r.max > r.med) rows.push(["Road traffic, noisiest part", pct(r.max), "#5b7083", dbText(r.max)]);
      rows.push(["Railway, noisiest part", pct(rl.max), "#8a96a3", dbText(rl.max)]);
      h += bars(rows, "Road noise typical " + dbText(r.med) + ", noisiest " + dbText(r.max) + "; railway " + dbText(rl.max));
      h += '<p class="ae-src" style="margin-top:4px">For comparison, the World Health Organization recommends keeping road traffic noise below 53 dB and railway noise below 54 dB on this measure.</p>';
      h += '<p class="ae-src">These are computer models of the yearly average 4 metres above the ground, not measurements. A home set back from the road, or with its bedrooms at the back, can be much quieter. Source: Defra strategic noise mapping 2022, &copy; Department for Environment, Food &amp; Rural Affairs copyright and/or database right 2023, Open Government Licence. Contains OS data &copy; Crown copyright and database right.</p>';
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Trains and trams (NaPTAN) ----------
  function stationList(list, label) {
    return '<ul class="ae-st" aria-label="' + esc(label) + '">' + list.map(function (s) {
      return "<li><span>" + esc(s.n) + "</span><b>" + (s.mi < 0.1 ? "under 0.1" : s.mi.toFixed(1)) + " miles</b></li>";
    }).join("") + "</ul>";
  }
  var ST_SRC = '<p class="ae-src">Distances are in a straight line from the middle of the area, so the walk or drive is a little longer. Source: NaPTAN (Department for Transport), Open Government Licence.</p>';
  function doStreetTransport() {
    var t = streetSection("__aeTransDone");
    if (!t) return;
    getJson("/ae-data/transport/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      var bus = on("bus") && v && v.bus && v.bus.n ? v.bus : null;
      if (!v || v.none || (!(v.rail || []).length && !(v.tram || []).length && !bus)) { t.sec.remove(); return; }
      css();
      var h = '<h2 id="transport">' + (bus ? "Buses, trains and trams near " : "Trains and trams near ") + esc(v.name) + "</h2>";
      if (bus) h += "<p>There " + (bus.n === 1 ? "is <b>1 bus stop</b>" : "are <b>" + bus.n + " bus stops</b>") + " within a 5-minute walk (400 metres) of " + esc(v.name) + ". The nearest:</p>" +
        '<ul class="ae-st" aria-label="Nearest bus stops">' + bus.near.map(function (b) { return "<li><span>" + esc(busName(b.n)) + "</span><b>" + b.m + " metres</b></li>"; }).join("") + "</ul>";
      if ((v.rail || []).length) h += "<p>The nearest train stations:</p>" + stationList(v.rail, "Nearest train stations");
      if ((v.tram || []).length) h += "<p>The nearest tram stops (West Midlands Metro):</p>" + stationList(v.tram, "Nearest tram stops");
      t.sec.innerHTML = h + ST_SRC.replace("the middle of the area", "the middle of the street");
      aeShow(t.sec);
    });
  }
  function doTransport() {
    var holder = areaSlot("transport");
    if (!holder) return;
    getJson("/ae-data/transport?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || (!v.rail.length && !v.tram.length)) { holder.remove(); return; }
      var h = "";
      if (v.rail.length) h += "<p>Train stations within " + (v.rail.length > 1 ? "a few miles" : "reach") + " of the middle of " + esc(v.name) + ":</p>" + stationList(v.rail, "Train stations");
      if (v.tram.length) h += "<p>Tram stops (West Midlands Metro):</p>" + stationList(v.tram, "Tram stops");
      fillSlot(holder, "transport", "Train stations near " + esc(v.name), h + ST_SRC);
    });
  }

  // ---------- Valuation visit booking (Google Calendar booking page, plain variable BOOK_URL) ----------
  function doBooking() {
    var url = W.__aeBook || "";
    if (!url) return;
    if (PATH === "/book-a-valuation") return;
    var ext = /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : "";
    function link(cls, text) { return '<a class="' + cls + '" href="' + esc(url) + '"' + ext + ">" + text + "</a>"; }
    function card(id) {
      var box = D.createElement("div");
      box.id = id;
      box.className = "ae-book";
      box.innerHTML = '<div class="ae-book-tx"><b>Pick a time for your free valuation visit</b><span>Choose a slot that suits you. We call you to confirm the booking, and send the written valuation within 72 hours of the visit.</span></div>' + link("ae-book-btn", "Choose a time");
      css();
      return box;
    }
    // Instant valuation: under "Get a figure you can rely on", and under the estimate once it is ready.
    var iv3 = D.getElementById("iv3");
    if (iv3 && !D.getElementById("ae-book-iv3")) {
      var nx = iv3.nextElementSibling;
      (nx && nx.tagName === "P" ? nx : iv3).insertAdjacentElement("afterend", card("ae-book-iv3"));
    }
    var res = D.getElementById("iv-3");
    if (res && !D.getElementById("ae-book-res")) {
      var small = res.querySelector(".iv-small");
      var c = card("ae-book-res");
      if (small) small.parentNode.insertBefore(c, small); else res.appendChild(c);
    }
    // The valuation form on /sell, and the "Free valuation" side card on guide and report pages.
    var f = /^\\/sell$/.test(PATH) ? D.getElementById("form") : null;
    if (f && !D.getElementById("ae-book-sell")) {
      var btn = f.querySelector("button");
      if (btn) {
        var p1 = D.createElement("p");
        p1.id = "ae-book-sell";
        p1.className = "ae-book-alt";
        p1.innerHTML = "Prefer to pick a time now? " + link("", "Choose a valuation visit slot");
        btn.insertAdjacentElement("afterend", p1);
      }
    }
    // Only under valuation forms (seller, auction appraisal), not under the buyer or "keep me posted" forms.
    var cw = D.querySelector(".gf-card .gf-cw"), gf = D.getElementById("gf-form"), gfv = gf ? gf.getAttribute("data-v") || "" : "";
    if (cw && !D.getElementById("ae-book-gf") && (!gfv || gfv === "seller" || gfv === "appraisal")) {
      var p2 = D.createElement("p");
      p2.id = "ae-book-gf";
      p2.className = "ae-book-alt";
      p2.innerHTML = link("", "Or choose a visit time online");
      cw.parentNode.insertBefore(p2, cw);
    }
  }

  // ---------- Google review score (only once there are enough reviews) ----------
  var revAsked = false, rev = null;
  function revLine(id) {
    var p = D.createElement("p");
    p.id = id;
    p.className = "ae-rev";
    var w = Math.round(rev.rating / 5 * 1000) / 10;
    var stars = '<span class="ae-stars" aria-hidden="true"><span style="width:' + w + '%"></span></span>';
    var txt = "<b>" + esc(rev.rating.toFixed(1)) + "</b> from " + n0(rev.count) + " Google reviews";
    p.innerHTML = stars + (rev.url ? '<a href="' + esc(rev.url) + '" target="_blank" rel="noopener">' + txt + "</a>" : txt);
    p.setAttribute("aria-label", "Rated " + rev.rating.toFixed(1) + " out of 5 from " + rev.count + " Google reviews");
    return p;
  }
  function placeReviews() {
    if (!rev) return;
    var f = /^\\/sell$/.test(PATH) ? D.getElementById("form") : null, btn = f && f.querySelector("button");
    if (btn && !D.getElementById("ae-rev-sell")) {
      var after = D.getElementById("ae-book-sell") || btn;
      after.insertAdjacentElement("afterend", revLine("ae-rev-sell"));
    }
    var cw = D.querySelector(".gf-card .gf-cw");
    if (cw && !D.getElementById("ae-rev-gf")) cw.parentNode.insertBefore(revLine("ae-rev-gf"), cw.nextSibling);
  }
  function doReviews() {
    if (rev) return placeReviews();
    if (revAsked) return;
    if (!/^\\/sell$/.test(PATH) && !D.querySelector(".gf-card .gf-cw")) return;
    revAsked = true;
    getJson("/ae-data/reviews").then(function (r) {
      if (!r || r.none || !(r.rating >= 1) || !(r.count > 0)) return;
      rev = r;
      css();
      placeReviews();
    });
  }

  // ---------- Council tax (Valuation Office bands and council charges, via PropertyData) ----------
  function pounds(v) { return "\xA3" + n0(v); }
  function ctaxYear(y) { return y ? " in " + esc(y) : ""; }
  function doHomeCtax() {
    var res = D.getElementById("iv-3");
    if (!res || res.hidden || !res.textContent.trim() || res.getAttribute("data-ae-ctax")) return;
    var pc = (D.getElementById("iv-pc") || {}).value || "", addrEl = D.getElementById("iv-addr");
    if (!pc) return;
    res.setAttribute("data-ae-ctax", "1");
    getJson("/ae-data/ctax/home?pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(addrEl ? addrEl.value : "")).then(function (c) {
      if (!c || c.none) return;
      var keys = Object.keys(c.bands || {}), band = c.band || (keys.length === 1 ? keys[0] : "");
      if (!band) return;
      css();
      var box = D.createElement("div");
      box.className = "ae-home ae-ctax";
      var h = '<div class="ae-badge ae-ctb" aria-hidden="true">' + esc(band) + "</div><div>";
      h += "<h3>" + (c.band ? "Your home's council tax band: " : "Council tax band for homes at this postcode: ") + esc(band) + "</h3>";
      if (c.charges && c.charges[band]) h += "<p>About <b>" + pounds(c.charges[band]) + " a year</b> with " + esc(c.council) + ctaxYear(c.year) + ", before any discounts.</p>";
      h += '<p class="ae-src">Bands from the Valuation Office Agency; charges are averages for two adults. Source: PropertyData.</p>';
      box.innerHTML = h + "</div>";
      var epc = res.querySelector(".ae-home:not(.ae-ctax)"), after = epc || res.querySelector(".iv-facts") || res.querySelector(".iv-res");
      if (after) after.parentNode.insertBefore(box, after.nextSibling);
      else res.insertBefore(box, res.querySelector(".iv-small"));
      track("Council tax shown");
    });
  }
  // A street we have no bands for yet: the council's average yearly charge for each band (government figures).
  function councilCtaxHtml(c) {
    var la = c.la, nm = esc(c.name || "this street");
    var h = '<h2 id="council-tax">Council tax on ' + nm + "</h2>";
    h += "<p>" + nm + " is in <b>" + esc(la.council) + "</b>. These are the council's yearly charges for each band. We don't have the bands for the homes on this street yet, but you can look up any home's band on " +
      '<a href="https://www.gov.uk/council-tax-bands" rel="noopener">GOV.UK</a>.</p>';
    h += '<ul class="ae-st" aria-label="Council tax by band">' + "ABCDEFGH".split("").filter(function (b) { return la.charges[b]; }).map(function (b) {
      return "<li><span>Band " + b + "</span><b>" + pounds(la.charges[b]) + " a year</b></li>";
    }).join("") + "</ul>";
    h += '<p class="ae-src">Average yearly charges in ' + esc(la.council) + ctaxYear(la.year) + ", with the county, police, fire and parish charges included, for two adults before any discounts. Source: Ministry of Housing, Communities and Local Government. Open Government Licence.</p>";
    return h;
  }
  function doStreetCtax() {
    var t = streetSection("__aeCtaxDone");
    if (!t) return;
    getJson("/ae-data/ctax/street?d=" + t.d + "&s=" + t.s).then(function (c) {
      if (!c || ((c.none || c.pending || !c.n) && !(c.la && c.la.charges))) { t.sec.remove(); return; }
      css();
      if (!c.n) { t.sec.innerHTML = councilCtaxHtml(c); aeShow(t.sec); return; }
      var order = Object.keys(c.bands).sort(), top = order.slice().sort(function (x, y) { return c.bands[y] - c.bands[x]; })[0];
      var h = '<h2 id="council-tax">Council tax on ' + esc(c.name) + "</h2>";
      h += "<p>" + (c.bands[top] === c.n ? "All " + c.n + " homes we checked on " + esc(c.name) + " are in <b>band " + esc(top) + "</b>." :
        "Most of the " + c.n + " homes we checked on " + esc(c.name) + " are in <b>band " + esc(top) + "</b>.") +
        (c.council ? " The council is " + esc(c.council) + "." : "") + "</p>";
      h += '<ul class="ae-st" aria-label="Council tax bands">' + order.map(function (b) {
        return "<li><span>Band " + esc(b) + ": " + c.bands[b] + (c.bands[b] === 1 ? " home" : " homes") + "</span><b>" + (c.charges && c.charges[b] ? pounds(c.charges[b]) + " a year" : "") + "</b></li>";
      }).join("") + "</ul>";
      h += '<p class="ae-src">Yearly charges' + ctaxYear(c.year) + " are averages for two adults, before any discounts. Bands from the Valuation Office Agency, for up to two of the street's postcodes. Source: PropertyData.</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Commercial asking rents across our area (/commercial and /auctions/commercial) ----------
  function doComRents() {
    if ((PATH !== "/commercial" && PATH !== "/auctions/commercial") || W.__aeCrDone) return;
    var after = PATH === "/commercial" ? D.querySelector("main section.px-grey") : D.querySelector("main .au-card");
    if (!after) return;
    W.__aeCrDone = 1;
    getJson("/ae-data/comrents").then(function (v) {
      if (!v || v.none || v.pending || !v.rows || v.rows.length < 4) return;
      css();
      var cell = function (x) { return x ? "\xA3" + (x >= 10 ? n0(x) : x.toFixed(2).replace(/\\.00$/, "")) : "<span aria-label=\\"not enough adverts\\">\u2013</span>"; };
      var t = '<p class="ae-crcap">Average asking rent per square foot a year</p><table class="ae-cr rs-x"><thead><tr><th scope="col">Town centre</th><th scope="col">Offices</th><th scope="col">Shops</th><th scope="col">Industrial</th></tr></thead><tbody>' +
        v.rows.map(function (r) { return '<tr><th scope="row">' + esc(r.town) + "</th><td>" + cell(r.offices) + "</td><td>" + cell(r.retail) + "</td><td>" + cell(r.industrial) + "</td></tr>"; }).join("") + "</tbody></table>";
      var h = '<h2 id="commercial-rents">Commercial rents across our area</h2><p>What landlords are asking for offices, shops and industrial units near each town centre. Rents for a single unit depend on its size, condition and lease terms, so ask us for a figure on yours.</p>' + t +
        '<p class="ae-src">Averages of current asking rents in adverts, ' + esc(monthYear(v.month + "-01")) + '. A dash means there were too few adverts. Source: PropertyData.</p>';
      var box;
      if (PATH === "/commercial") {
        box = D.createElement("section");
        box.className = "ae-d ae-crs";
        box.innerHTML = '<div class="px-band"><div class="px-head"><div>' + h + "</div></div></div>";
      } else {
        box = D.createElement("div");
        box.className = "au-card ae-d ae-crs";
        box.innerHTML = h;
      }
      after.parentNode.insertBefore(box, after.nextSibling);
      track("Commercial rents shown");
    });
  }

  var busy = false;
  function scan() {
    busy = false;
    try {
      css();
      if (on("rates")) doRates();
      if (on("address")) doAddress();
      if (on("epc")) doHomeEpc();
      if (on("sqf")) doStreetSqf();
      if (on("tenure")) doStreetTenure();
      if (on("street")) doStreetEpc();
      if (on("flood")) doStreetFlood();
      if (on("broadband")) doBroadband();
      if (on("census")) doCensus();
      if (on("crime")) doCrime();
      if (on("schools")) doSchools();
      if (on("childcare")) doChildcare();
      if (on("nhs")) doNhs();
      if (on("places")) doPlaces();
      if (on("food")) doFood();
      if (on("brownfield")) doBrownfield();
      if (on("greenbelt")) doCountryside();
      if (on("air")) doAir();
      if (on("connect")) doConnect();
      if (on("ev")) doEv();
      if (on("mcrates")) { css(); doMortgageTable(); }
      if (on("book")) doBooking();
      if (on("planning")) doStreetPlanning();
      if (on("greenbelt")) doStreetCountryside();
      if (on("hmo")) doStreetHmo();
      if (on("brownfield")) doStreetBrownfield();
      if (on("places")) doStreetPlaces();
      if (on("noise")) doStreetNoise();
      if (on("transport")) { doStreetTransport(); doTransport(); }
      if (on("ctax")) { doStreetCtax(); doHomeCtax(); }
      if (on("comrents")) doComRents();
      if (on("reviews")) doReviews();
    } catch (e) {}
  }
  function soon() { if (!busy) { busy = true; setTimeout(scan, 250); } }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", scan); else scan();
  W.addEventListener("load", soon);
  // Some pages rebuild themselves after loading, and the instant valuation shows its answer later: watch for that.
  try { new MutationObserver(soon).observe(D, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); } catch (e) {}
})();
`;

// src/booking.js
var BOOK_PATH = "/book-a-valuation";
var TITLE = "Book a Free Valuation Visit | Assured Estates";
var DESC = "Pick a time for a free valuation visit, Monday to Saturday, 8am to 6pm. We send a written valuation within 72 hours, for estate agency and auction.";
function bookEmbed(env) {
  const u = String(env.BOOK_EMBED || "").trim();
  if (!/^https:\/\/calendar\.google\.com\/calendar\/appointments\/schedules\/[A-Za-z0-9_\-]+/.test(u)) return "";
  return /[?&]gv=true/.test(u) ? u : u + (u.includes("?") ? "&" : "?") + "gv=true";
}
var BK_NOTE = 'Bookings are made through Google Calendar, which collects your details for us. See our <a href="/privacy">privacy notice</a>.';
var BK_JS = `<script>(function(){var d=document,w=d.getElementById("ae-bk-cal");if(!w)return;var b=w.querySelector("[data-bk-show]");if(!b)return;
b.addEventListener("click",function(){var s=w.getAttribute("data-src");if(!/^https:\\/\\/calendar\\.google\\.com\\//.test(s||""))return;var f=d.createElement("iframe"),n=w.querySelector(".ae-bk-note");
f.src=s;f.title="Choose a time for your valuation visit";w.classList.remove("ae-bk-wait");w.textContent="";w.appendChild(f);if(n)w.after(n);
try{f.focus();}catch(e){}});})();<\/script>`;
function bookingMain(embed, shortUrl) {
  const open = shortUrl || embed.replace(/[?&]gv=true/, "");
  return `<main tabindex="-1" id="po2-main"><div class="wrap"> <div class="crumbs"><a href="/">Home</a><span>/</span>Book a valuation</div> <div class="layout"><article class="ae-bk">
<h1>Book a free valuation visit</h1>
<p class="lede">Pick a time that suits you, Monday to Saturday between 8am and 6pm, at least five days ahead. We come to your home, then send a written valuation within 72 hours of the visit, for both estate agency and auction, with our recommendation.</p>
<p class="ae-bk-soon">Need us sooner? Call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">message us on WhatsApp</a>.</p>
<div class="meta"><span><b>Free, no obligation</b></span><span>About an hour</span><span>Staffordshire and the Midlands</span></div>
<div class="ae-bk-frame ae-bk-wait" id="ae-bk-cal" data-src="${esc(embed)}"><button type="button" class="btn ae-bk-show" data-bk-show>Show the booking calendar</button>
<p class="ae-bk-note">${BK_NOTE}</p></div>
<p class="ae-bk-alt">Calendar not showing? <a href="${esc(open)}" target="_blank" rel="noopener">Open the booking page in a new tab</a>, call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">message us on WhatsApp</a>.</p>
<style id="vw-css">.vw-pic{margin:0;overflow:hidden;background:#E9EDF1}.vw-pic img{display:block;width:100%;height:100%;object-fit:cover}.vw-strip{height:clamp(260px,37vw,534px)}.vw-wide{aspect-ratio:2/1;margin:32px 0 30px}.vw-col{aspect-ratio:16/9;margin:28px 0 30px}.vw-mk{height:clamp(240px,30vw,440px);margin:0 0 32px}@media (max-width:700px){.vw-wide,.vw-col{aspect-ratio:3/2}.vw-wide{margin:24px 0 24px}.vw-col{margin:22px 0 26px}.vw-mk{margin-bottom:24px}}</style><figure class="vw-pic vw-col"><img src="/site-photos/viewings/doorstep-1024.jpg" srcset="/site-photos/viewings/doorstep-640.jpg 640w, /site-photos/viewings/doorstep-1024.jpg 1024w, /site-photos/viewings/doorstep-1536.jpg 1536w" sizes="(max-width: 900px) 100vw, 720px" alt="Talking with a couple at their front door" width="1536" height="984" loading="lazy" decoding="async" style="object-position:50% 30%"></figure>
<h2 id="next">What happens next</h2>
<ol class="ae-bk-steps">
<li><b>We call you to confirm your booking</b><span>You also get an email straight away with the date, the time and how to change it if you need to.</span></li>
<li><b>We visit your home</b><span>We look round, ask what you want from the sale and talk you through selling on the open market or at auction.</span></li>
<li><b>Your written valuation within 72 hours</b><span>For both routes, with our recommendation. There is no obligation to go ahead.</span></li>
</ol>
<p>Prefer not to book online? <a href="/sell#form">Use the valuation form</a> and we will arrange a time with you, or get an <a href="/instant-valuation">instant online estimate</a> first.</p>
</article> <aside class="side"> <div class="box"><h3>Talk to us</h3><p>Call <a href="tel:+441218150208">0121 815 0208</a>, message us on <a href="https://wa.me/441218150208">WhatsApp</a> or email <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>.</p><a class="btn block" href="https://wa.me/441218150208">WhatsApp us</a></div> <div class="box"><h3>Our fees</h3><p>Every fee is published before we meet you.</p><a class="btn block" href="/fees">See our fees</a></div> </aside></div></div>
<style>
.ae-bk-frame{margin:26px 0 10px;border:1px solid #D8DDE2;border-radius:12px;overflow:hidden;background:#fff}
.ae-bk-frame iframe{display:block;width:100%;height:720px;border:0}
.ae-bk-wait{padding:30px 24px;text-align:center;background:#F1F3F5}
.ae-bk-show{border:0;font:inherit;font-weight:700;font-size:17px;line-height:1.3;padding:15px 26px;cursor:pointer}
.ae-bk-show:focus-visible{outline:3px solid #2F4558;outline-offset:3px}
.ae-bk-note{font-size:14px;line-height:1.5;color:#56606A;margin:14px auto 0;max-width:560px}
.ae-bk-frame+.ae-bk-note{text-align:left;margin:0 0 4px;max-width:none}
.ae-bk-alt{font-size:15px;color:#56606A;margin:8px 0 30px}
.ae-bk-small{font-size:14px;color:#56606A}
.ae-bk-soon{font-size:16px;margin:-4px 0 14px}
.ae-bk-steps{list-style:none;counter-reset:bks;margin:10px 0 26px;padding:0}
.ae-bk-steps li{counter-increment:bks;position:relative;padding:14px 0 14px 54px;border-top:1px solid #D8DDE2}
.ae-bk-steps li:first-child{border-top:0}
.ae-bk-steps li:before{content:counter(bks);position:absolute;left:0;top:14px;width:38px;height:38px;border-radius:50%;background:#1E2328;color:#fff;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center}
.ae-bk-steps b{display:block;font-size:18px;line-height:1.35;margin:0 0 3px}
.ae-bk-steps span{display:block;font-size:16px;line-height:1.55;color:#3d4650}
@media (max-width:700px){.ae-bk-frame iframe{height:980px}.ae-bk-steps li{padding-left:50px}}
</style>
${BK_JS}
</main>`;
}
function buildBookingPage(frame, embed, shortUrl) {
  return fillFrame(frame, { path: BOOK_PATH, title: TITLE, desc: DESC, crumbs: [["Book a valuation", BOOK_PATH]], main: bookingMain(embed, shortUrl) });
}
async function bookingPage(request, env, ctx, fetchImpl = fetch) {
  const embed = bookEmbed(env);
  if (!embed) return Response.redirect("https://assuredestates.co.uk/sell#form", 302);
  const got = await getFrame(env, fetchImpl);
  if (!got) return Response.redirect("https://assuredestates.co.uk/sell#form", 302);
  const html = buildBookingPage(got.frame, embed, String(env.BOOK_URL || "").trim().startsWith("https://calendar.app.google/") ? String(env.BOOK_URL).trim() : "");
  if (!html) return Response.redirect("https://assuredestates.co.uk/sell#form", 302);
  if (got.fresh) keepFrame(ctx, got.frame);
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
}

// src/planning.js
var PDG = "https://www.planning.data.gov.uk/entity.json";
var PLAN_SETS = ["conservation-area", "article-4-direction-area", "listed-building", "tree-preservation-zone"];
var UA4 = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
var NEAR_LB = 100;
function planningUrl(pts) {
  return PDG + "?" + PLAN_SETS.map((d) => "dataset=" + d).join("&") + "&geometry=" + encodeURIComponent(boxWkt(pts, 120)) + "&geometry_relation=intersects&limit=300";
}
var SMALL = /* @__PURE__ */ new Set(["of", "and", "the", "at", "in", "on", "to"]);
var titleCase = (s) => String(s || "").toLowerCase().split(/\s+/).filter(Boolean).map((w, i) => i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
function summarise2(entities2, pts) {
  const ca = [], a4 = { n: 0, names: [] }, lb = { n: 0, g: {}, names: [] };
  let tpz = 0;
  for (const e of entities2 || []) {
    const ds = e.dataset;
    if (e["end-date"]) continue;
    if (ds === "listed-building") {
      const p = wktPoint(e.point || e.geometry);
      if (!p || !pts.some((q) => metres(p, q) <= NEAR_LB)) continue;
      lb.n++;
      const g = String(e["listed-building-grade"] || "").toUpperCase().replace(/\s+/g, "") || "?";
      lb.g[g] = (lb.g[g] || 0) + 1;
      const nm = String(e.name || "").trim();
      if (nm && !/\d/.test(nm) && lb.names.length < 4) lb.names.push([titleCase(nm), g]);
      continue;
    }
    const rings = wktRings(e.geometry);
    if (!rings.length) continue;
    const isIn = pts.some((q) => inside(rings, q));
    if (ds === "conservation-area") {
      if (!ca.some((c) => c.n === e.name)) ca.push({ n: String(e.name || "").trim(), in: isIn });
    } else if (ds === "article-4-direction-area" && isIn) {
      const nm = String(e.name || "").trim();
      a4.n++;
      if (nm && !a4.names.includes(nm) && a4.names.length < 2) a4.names.push(nm);
    } else if (ds === "tree-preservation-zone" && isIn) tpz++;
  }
  ca.sort((a, b) => (b.in ? 1 : 0) - (a.in ? 1 : 0));
  return { ca: ca.slice(0, 3), a4, tpz, lb };
}
async function planningForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "plan:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 30)) return rec.v;
  const pts = await streetPoints(env, d, slug, postcodes, fetchImpl);
  if (!pts.length) return { none: true };
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(planningUrl(pts), { headers: UA4 }, 12e3);
    if (r.ok) j = await r.json();
  } catch (e) {
  }
  if (!j || !Array.isArray(j.entities)) return rec ? rec.v : { pending: true };
  const v = Object.assign({ name, pcs: pts.length, at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) }, summarise2(j.entities, pts));
  await kvPut(env, key, v, 45);
  return v;
}

// src/noise.js
var NOISE_WMS = {
  road: ["https://environment.data.gov.uk/spatialdata/road-noise-all-metrics-england-round-4/wms", "Road_Noise_Lden_England_Round_4_All"],
  rail: ["https://environment.data.gov.uk/spatialdata/noise-data/wms", "Rail_Noise_Lden_England_Round_4_All"]
};
var NOISE_PTS = 4;
var NOISE_COOL = "noise:cool";
var NOISE_COOL_MIN = 20;
var UA5 = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
function noiseUrl(kind, p) {
  const [base, layer] = NOISE_WMS[kind];
  const d = 1e-4, f = (x) => x.toFixed(5);
  const bbox = [f(p.lng - d), f(p.lat - d), f(p.lng + d), f(p.lat + d)].join(",");
  return base + "?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=" + layer + "&QUERY_LAYERS=" + layer + "&CRS=CRS:84&BBOX=" + bbox + "&WIDTH=3&HEIGHT=3&I=1&J=1&INFO_FORMAT=application/json&STYLES=";
}
async function noiseAt(kind, p, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(noiseUrl(kind, p), { headers: UA5 }, 8e3);
    if (!r.ok) return null;
    const j = await r.json();
    const f = j && Array.isArray(j.features) && j.features[0];
    const v = f && f.properties ? Number(f.properties.GRAY_INDEX) : NaN;
    if (!isFinite(v)) return null;
    return v > 0 ? Math.round(v) : 0;
  } catch (e) {
    return null;
  }
}
function summariseNoise(vals) {
  const got = vals.filter((v) => v !== null);
  if (!got.length) return null;
  return { med: Math.round(median(got)), max: Math.max(...got), n: got.length };
}
async function noiseForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "noise:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, rec && rec.v && rec.v.part ? 60 : 365)) return rec.v;
  const pts = (await streetPoints(env, d, slug, postcodes, fetchImpl)).slice(0, NOISE_PTS);
  if (!pts.length) return { none: true };
  if (isFresh(await kvGet(env, NOISE_COOL), NOISE_COOL_MIN / 1440)) return rec ? rec.v : { pending: true };
  const road = [], rail = [];
  for (const p of pts) {
    const [a, b] = await Promise.all([noiseAt("road", p, fetchImpl), noiseAt("rail", p, fetchImpl)]);
    if (a === null || b === null) {
      await kvPut(env, NOISE_COOL, 1, NOISE_COOL_MIN / 1440);
      break;
    }
    road.push(a);
    rail.push(b);
  }
  if (road.length < Math.ceil(pts.length / 2)) return rec ? rec.v : { pending: true };
  const v = { name, pcs: road.length, road: summariseNoise(road), rail: summariseNoise(rail), at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
  if (road.length < pts.length) v.part = true;
  await kvPut(env, key, v, road.length === pts.length ? 400 : 60);
  return v;
}

// src/surface.js
var SW_WMS = "https://environment.data.gov.uk/spatialdata/nafra2-risk-of-flooding-from-surface-water/wms";
var SW_PTS = 4;
var SW_COOL = "sw:cool";
var SW_COOL_MIN = 20;
var SW_BANDS = ["vl", "l", "m", "h"];
var BAND = { low: "l", medium: "m", high: "h" };
var UA6 = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
function surfaceUrl(p) {
  const d = 1e-4, f = (x) => x.toFixed(5);
  const bbox = [f(p.lng - d), f(p.lat - d), f(p.lng + d), f(p.lat + d)].join(",");
  return SW_WMS + "?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=rofsw&QUERY_LAYERS=rofsw&STYLES=&CRS=CRS:84&BBOX=" + bbox + "&WIDTH=3&HEIGHT=3&I=1&J=1&INFO_FORMAT=application/json&FEATURE_COUNT=5&propertyName=risk_band";
}
async function surfaceAt(p, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(surfaceUrl(p), { headers: UA6 }, 8e3);
    if (!r.ok) return null;
    const j = await r.json();
    if (!j || !Array.isArray(j.features)) return null;
    let best = 0;
    for (const f of j.features) {
      const b = BAND[String(f.properties && f.properties.risk_band || "").toLowerCase()];
      if (b) best = Math.max(best, SW_BANDS.indexOf(b));
    }
    return SW_BANDS[best];
  } catch (e) {
    return null;
  }
}
async function surfaceForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "sw:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, rec && rec.v && rec.v.part ? 60 : 365)) return rec.v;
  const pts = (await streetPoints(env, d, slug, postcodes, fetchImpl)).slice(0, SW_PTS);
  if (!pts.length) return { none: true };
  if (isFresh(await kvGet(env, SW_COOL), SW_COOL_MIN / 1440)) return rec ? rec.v : { pending: true };
  const got = [];
  for (const p of pts) {
    const b = await surfaceAt(p, fetchImpl);
    if (b === null) {
      await kvPut(env, SW_COOL, 1, SW_COOL_MIN / 1440);
      break;
    }
    got.push({ pc: p.pc, b });
  }
  if (got.length < Math.ceil(pts.length / 2)) return rec ? rec.v : { pending: true };
  const v = { name, pcs: got, at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
  if (got.length < pts.length) v.part = true;
  await kvPut(env, key, v, got.length === pts.length ? 400 : 60);
  return v;
}

// src/places.js
var PLACE_KINDS = ["s", "p", "ph", "pub"];
var PL_R = 1;
var PL_MAX = 3;
var AE_MAX = 25;
var AE_SHOW = {
  "County Hospital": "County Hospital, Stafford",
  "Queen's Hospital": "Queen's Hospital, Burton",
  "Queen Elizabeth Hospital": "Queen Elizabeth Hospital Birmingham",
  "Alexandra Hospital": "Alexandra Hospital, Redditch",
  "Princess Royal Hospital": "Princess Royal Hospital, Telford",
  "Leighton Hospital": "Leighton Hospital, Crewe"
};
var aeList = (list) => list.map((x) => [AE_SHOW[x[0]] || x[0], x[1], x[2]]);
var mi1 = (m) => Math.round(miles(m) * 10) / 10;
function nearestPlaces(list, at, n = 3, maxMi = PL_MAX, r = PL_R) {
  const dLat = maxMi / 69, dLng = maxMi / (69 * Math.cos(at.lat * Math.PI / 180));
  const all = [];
  for (const x of list || []) {
    if (Math.abs(x[1] - at.lat) > dLat || Math.abs(x[2] - at.lng) > dLng) continue;
    const mi = mi1(metres(at, { lat: x[1], lng: x[2] }));
    if (mi <= maxMi) all.push({ n: x[0], mi });
  }
  all.sort((a, b) => a.mi - b.mi || (a.n < b.n ? -1 : 1));
  return { n: all.filter((x) => x.mi <= r).length, near: all.slice(0, n) };
}
async function placesFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [c, data] = await Promise.all([centreFor(env, place, fetchImpl), dataJson(env, "area/places.json", fetchImpl)]);
  if (!c || !data) return { none: true };
  const v = { name: place.name, r: PL_R, built: data.built || "" };
  let any = false;
  for (const k of PLACE_KINDS) {
    v[k] = nearestPlaces(data[k], c);
    if (v[k].near.length) any = true;
  }
  if (Array.isArray(data.ae)) {
    const ae = nearestPlaces(aeList(data.ae), c, 2, AE_MAX, 0);
    if (ae.near.length) v.ae = ae.near;
  }
  return any ? v : { none: true };
}
async function placesForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "places3:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 30)) return rec.v;
  const pts = await streetPoints(env, d, slug, postcodes, fetchImpl);
  const at = middle(pts);
  if (!at) return { none: true };
  const [data, nhs] = await Promise.all([dataJson(env, "area/places.json", fetchImpl), dataJson(env, "area/nhs.json", fetchImpl)]);
  if (!data) return { pending: true };
  const near = {};
  for (const k of PLACE_KINDS) {
    const x = nearestPlaces(data[k], at, 1, 5, 0.5);
    if (x.near.length) near[k] = { n: x.near[0].n, mi: x.near[0].mi, c: x.n };
  }
  if (Array.isArray(data.ae)) {
    const ae = nearestPlaces(aeList(data.ae), at, 1, AE_MAX, 0);
    if (ae.near.length) near.ae = { n: ae.near[0].n, mi: ae.near[0].mi };
  }
  if (nhs && Array.isArray(nhs.g)) {
    const g = nearestPlaces(nhs.g, at, 1, 5, 1);
    if (g.near.length) near.gp = { n: g.near[0].n, mi: g.near[0].mi };
  }
  if (!Object.keys(near).length) return { none: true };
  const v = { name, near, at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
  await kvPut(env, key, v, 45);
  return v;
}

// src/food.js
async function foodFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const data = await dataJson(env, "area/food.json", fetchImpl);
  if (!data || !data.d) return { none: true };
  const r = [0, 0, 0, 0, 0, 0], ds = [];
  for (const p of place.parts || []) {
    const x = data.d[p.d];
    if (!Array.isArray(x) || ds.includes(p.d)) continue;
    ds.push(p.d);
    for (let i = 0; i < 6; i++) r[i] += x[i] || 0;
  }
  const n = r.reduce((a, b) => a + b, 0);
  if (n < 10) return { none: true };
  return { name: place.name, ds, n, r, built: data.built || "" };
}

// src/brownfield.js
var BF_TOWN_M = 3e3;
var BF_STREET_M = 1e3;
var BF_LIMIT = 500;
var UA7 = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
function brownfieldUrl(at, radiusM) {
  return PDG + "?dataset=brownfield-land&geometry=" + encodeURIComponent(boxWkt([at], radiusM)) + "&geometry_relation=intersects&limit=" + BF_LIMIT;
}
var int = (x) => {
  const n = parseInt(String(x == null ? "" : x).replace(/[^0-9]/g, ""), 10);
  return isFinite(n) ? n : null;
};
function brownfieldSummary(entities2, at, radiusM) {
  const sites = [];
  for (const e of entities2 || []) {
    if (e["end-date"]) continue;
    const p = wktPoint(e.point || e.geometry);
    if (!p) continue;
    const m = metres(at, p);
    if (m > radiusM) continue;
    let lo = int(e["minimum-net-dwellings"]), hi = int(e["maximum-net-dwellings"]);
    if (lo == null) lo = hi;
    if (hi == null || hi < lo) hi = lo;
    if (!hi) continue;
    const raw = String(e["site-address"] || e.name || "").replace(/\s+/g, " ").trim();
    const name = (raw === raw.toUpperCase() ? titleCase(raw) : raw).slice(0, 90);
    sites.push({ n: name, lo, hi, ok: String(e["planning-permission-status"] || "") === "permissioned", mi: Math.round(miles(m) * 10) / 10 });
  }
  if (!sites.length) return null;
  const top = sites.slice().sort((a, b) => b.hi - a.hi || a.mi - b.mi).slice(0, 5);
  return {
    n: sites.length,
    lo: sites.reduce((a, s) => a + s.lo, 0),
    hi: sites.reduce((a, s) => a + s.hi, 0),
    ok: sites.filter((s) => s.ok).length,
    more: (entities2 || []).length >= BF_LIMIT,
    top
  };
}
async function lookup(env, key, at, radiusM, fetchImpl) {
  const rec = await kvGet(env, key);
  if (isFresh(rec, 30)) return rec.v;
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(brownfieldUrl(at, radiusM), { headers: UA7 }, 12e3);
    if (r.ok) j = await r.json();
  } catch (e) {
  }
  if (!j || !Array.isArray(j.entities)) return rec ? rec.v : { pending: true };
  const s = brownfieldSummary(j.entities, at, radiusM);
  const v = s ? Object.assign({ r: Math.round(miles(radiusM) * 10) / 10, at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) }, s) : { none: true };
  await kvPut(env, key, v, 45);
  return v;
}
async function brownfieldFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return { none: true };
  const v = await lookup(env, "bf:" + centreKey(place), c, BF_TOWN_M, fetchImpl);
  return v.none || v.pending ? v : Object.assign({ name: place.name }, v);
}
async function brownfieldForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const at = middle(await streetPoints(env, d, slug, postcodes, fetchImpl));
  if (!at) return { none: true };
  const v = await lookup(env, "bf:st:" + d + ":" + slug, at, BF_STREET_M, fetchImpl);
  if (v.none || v.pending) return v;
  return { name, r: v.r, n: v.n, lo: v.lo, hi: v.hi, ok: v.ok, near: v.top.length ? v.top.reduce((a, s) => Math.min(a, s.mi), 99) : null };
}

// src/countryside.js
var CS_STREET_PTS = 6;
var CS_STREET_MI = 3;
var CS_RINGS = [2, 5, 10, 20];
var CS_SPOTS = [1, 2];
var SETS = ["green-belt", "area-of-outstanding-natural-beauty", "national-park"];
var FIELDS = "&field=name&field=dataset&field=end-date&limit=20";
var UA8 = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
var f5 = (x) => x.toFixed(5);
function offset(c, mi, deg) {
  const m = mi * 1609.344, a = deg * Math.PI / 180;
  return { lat: c.lat + m * Math.cos(a) / 111320, lng: c.lng + m * Math.sin(a) / (111320 * Math.cos(c.lat * Math.PI / 180)) };
}
function circleWkt(c, mi) {
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const p = offset(c, mi, i % 16 * 22.5);
    pts.push(f5(p.lng) + " " + f5(p.lat));
  }
  return "POLYGON((" + pts.join(",") + "))";
}
function pointUrl(p) {
  return PDG + "?" + SETS.map((d) => "dataset=" + d).join("&") + "&latitude=" + f5(p.lat) + "&longitude=" + f5(p.lng) + FIELDS;
}
function ringUrl(c, mi) {
  return PDG + "?dataset=area-of-outstanding-natural-beauty&dataset=national-park&geometry_relation=intersects&geometry=" + encodeURIComponent(circleWkt(c, mi)) + FIELDS;
}
function landName(e) {
  const n = String(e.name || "").replace(/\s+/g, " ").trim().replace(/\s*\b(AONB|Area of Outstanding Natural Beauty|National Landscape|National Park)\s*$/i, "").trim();
  if (!n) return "";
  return n + (e.dataset === "national-park" ? " National Park" : " National Landscape");
}
async function entities(url, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, { headers: UA8 }, 9e3);
    if (!r.ok) return null;
    const j = await r.json();
    if (!j || !Array.isArray(j.entities)) return null;
    return j.entities.filter((e) => e && !e["end-date"] && SETS.includes(e.dataset));
  } catch (e) {
    return null;
  }
}
async function inTurns(urls, fetchImpl, width = 4) {
  const out = new Array(urls.length);
  for (let i = 0; i < urls.length; i += width) {
    const part = await Promise.all(urls.slice(i, i + width).map((u) => entities(u, fetchImpl)));
    part.forEach((v, k) => {
      out[i + k] = v;
    });
    if (part.some((v) => v === null)) return null;
  }
  return out;
}
function summarisePoints(results) {
  let gb = 0;
  const by = /* @__PURE__ */ new Set(), inside2 = /* @__PURE__ */ new Map();
  for (const es of results) {
    const g = es.filter((e) => e.dataset === "green-belt");
    if (g.length) {
      gb++;
      g.forEach((e) => e.name && by.add(String(e.name).trim()));
    }
    for (const e of es) {
      if (e.dataset === "green-belt") continue;
      const n = landName(e);
      if (n) inside2.set(n, (inside2.get(n) || 0) + 1);
    }
  }
  return { gb, by: [...by].sort(), inside: [...inside2.entries()].map(([n, c]) => ({ n, c })) };
}
async function countrysideForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "cs:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 365)) return rec.v;
  const pts = (await streetPoints(env, d, slug, postcodes, fetchImpl)).slice(0, CS_STREET_PTS);
  if (!pts.length) return { none: true };
  const res = await inTurns(pts.map(pointUrl).concat([ringUrl(middle(pts), CS_STREET_MI)]), fetchImpl);
  if (!res) return rec ? rec.v : { pending: true };
  const ring = res.pop();
  const s = summarisePoints(res);
  const inNames = new Set(s.inside.map((x) => x.n));
  const near = [...new Set(ring.map(landName).filter((n) => n && !inNames.has(n)))].sort();
  const v = { name, pcs: pts.length, gb: s.gb, by: s.by, inside: s.inside, near, mi: CS_STREET_MI, at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
  await kvPut(env, key, v, 400);
  return v;
}
async function countrysideFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const key = "cs:" + centreKey(place);
  const rec = await kvGet(env, key);
  if (isFresh(rec, 365)) return rec.v;
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return { none: true };
  const spots = [];
  for (const mi of CS_SPOTS) for (let k = 0; k < 8; k++) spots.push(offset(c, mi, k * 45));
  const res = await inTurns(spots.map(pointUrl).concat(CS_RINGS.map((mi) => ringUrl(c, mi))), fetchImpl);
  if (!res) return rec ? rec.v : { pending: true };
  const rings = res.splice(spots.length);
  const s = summarisePoints(res);
  const seen = /* @__PURE__ */ new Map();
  rings.forEach((es, i) => es.forEach((e) => {
    const n = landName(e);
    if (n && !seen.has(n)) seen.set(n, CS_RINGS[i]);
  }));
  const land = [...seen.entries()].map(([n, mi]) => ({ n, mi })).sort((a, b) => a.mi - b.mi || a.n.localeCompare(b.n)).slice(0, 4);
  const per = CS_SPOTS.map((_, i) => res.slice(i * 8, i * 8 + 8).filter((es) => es.some((e) => e.dataset === "green-belt")).length);
  const v = { name: place.name, gb: s.gb, of: spots.length, per, by: s.by, land, at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
  await kvPut(env, key, v, 400);
  return v;
}

// src/pdstreet.js
var PD_BASE = "https://api.propertydata.co.uk/";
var HMO_RESULTS = 10;
var HMO_NEAR_MI = 0.25;
var KEEP = 55;
async function spendDay(env, kind, capVar) {
  const raw = env[capVar];
  const cap = Math.max(0, parseInt(raw == null || raw === "" ? "10" : raw, 10) || 0);
  const key = kind + ":day:" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const rec = await kvGet(env, key);
  const n = rec && typeof rec.v === "number" ? rec.v : 0;
  if (n >= cap) return false;
  await kvPut(env, key, n + 1, 3);
  return true;
}
var avg = (xs) => xs.reduce((a, x) => a + x, 0) / xs.length;
function parseSqf(j) {
  const d = j && j.status === "success" ? j.data : null;
  if (!d) return null;
  const n = parseInt(d.points_analysed, 10), a = Math.round(Number(d.average));
  if (!(n >= 8) || !(a > 0)) return null;
  const r = Array.isArray(d["70pc_range"]) ? d["70pc_range"].map(Number) : [];
  const rows = (Array.isArray(d.raw_data) ? d.raw_data : []).filter((x) => x && Number(x.price_per_sqf) > 0);
  const grp = (test) => {
    const xs = rows.filter((x) => test(String(x.type || ""))).map((x) => Number(x.price_per_sqf));
    return xs.length >= 3 ? { avg: Math.round(avg(xs)), n: xs.length } : null;
  };
  const areas = rows.map((x) => Number(x.sqf)).filter((x) => x > 0);
  const ym = (s) => /^\d{4}-\d{2}/.test(String(s || "")) ? String(s).slice(0, 7) : null;
  const mi = Number(d.radius);
  return {
    avg: a,
    lo: r[0] > 0 ? Math.round(r[0]) : null,
    hi: r[1] > 0 ? Math.round(r[1]) : null,
    n,
    mi: isFinite(mi) && mi > 0 ? Math.round(mi * 100) / 100 : null,
    from: ym(d.date_earliest),
    to: ym(d.date_latest),
    area: areas.length >= 5 ? Math.round(median(areas) / 10) * 10 : null,
    house: grp((t) => /house|bungalow/.test(t)),
    flat: grp((t) => /flat|maisonette/.test(t))
  };
}
var MONTHS2 = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
function licenceDate(s) {
  const m = /(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\s+(\d{4})/i.exec(String(s || ""));
  if (!m) return null;
  const mo = MONTHS2.indexOf(m[2].toLowerCase());
  return mo < 0 ? null : new Date(Date.UTC(+m[3], mo, +m[1]));
}
function words(s) {
  return " " + String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim() + " ";
}
function parseHmo(j, street, today) {
  const list = j && j.status === "success" && j.data && Array.isArray(j.data.hmos) ? j.data.hmos : null;
  if (!list) return null;
  const cut = (today || /* @__PURE__ */ new Date()).getTime() - 365 * 864e5;
  const live = list.filter((h) => {
    const t = licenceDate(h && h.licence_expiry);
    return h && (!t || t.getTime() >= cut);
  });
  const want = words(street);
  const dist = (h) => {
    const x = Number(h.distance_miles);
    return isFinite(x) ? x : 99;
  };
  const near = live.filter((h) => dist(h) <= HMO_NEAR_MI);
  const occ = near.map((h) => parseInt(h.occupancy, 10)).filter((x) => x > 0 && x < 100).sort((a, b) => a - b);
  const v = {
    on: want.trim() ? live.filter((h) => words(h.address).includes(want)).length : 0,
    near: near.length,
    got: live.length,
    more: list.length >= HMO_RESULTS && near.length === live.length && live.length > 0
  };
  if (!near.length && live.length) v.next = Math.round(Math.min(...live.map(dist)) * 10) / 10;
  if (occ.length) v.occ = [occ[Math.floor(occ.length * 0.15)], occ[Math.ceil(occ.length * 0.85) - 1]];
  return v;
}
async function pdGet(env, path, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PD_BASE + path, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9e3);
    return await r.json();
  } catch (e) {
    return null;
  }
}
async function forStreet(env, kind, capVar, key, postcodes, ask, parse, fetchImpl) {
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP)) return rec.v;
  if (!env.PROPERTYDATA_KEY) return { none: true };
  const pcs2 = (postcodes || []).map(cleanPostcode).filter(Boolean).slice(0, 2);
  if (!pcs2.length) return { none: true };
  for (const pc of pcs2) {
    if (!await spendDay(env, kind, capVar)) return { pending: true };
    const j = await pdGet(env, ask(pc), fetchImpl);
    if (j && j.status === "error" && /X07/.test(String(j.code || ""))) continue;
    if (!j || j.status !== "success") return { pending: true };
    const v = parse(j);
    const out2 = v ? Object.assign({ pc, at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) }, v) : { none: true };
    await kvPut(env, key, out2, KEEP);
    return out2;
  }
  const out = { none: true };
  await kvPut(env, key, out, KEEP);
  return out;
}
async function sqfForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const v = await forStreet(
    env,
    "sqf",
    "SQF_DAY",
    "sqf:" + d + ":" + slug,
    postcodes,
    (pc) => "sold-prices-per-sqf?postcode=" + encodeURIComponent(pc) + "&points=20",
    parseSqf,
    fetchImpl
  );
  return v.none || v.pending ? v : Object.assign({ name }, v);
}
async function hmoForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const v = await forStreet(
    env,
    "hmo",
    "HMO_DAY",
    "hmo:" + d + ":" + slug,
    postcodes,
    (pc) => "national-hmo-register?postcode=" + encodeURIComponent(pc) + "&results=" + HMO_RESULTS,
    (j) => parseHmo(j, name),
    fetchImpl
  );
  return v.none || v.pending ? v : Object.assign({ name }, v);
}

// src/tenure.js
function tenureSummary(sales) {
  const rows = (sales || []).filter((r) => Array.isArray(r) && (r[3] === "F" || r[3] === "L"));
  if (rows.length < 3) return null;
  const isHouse = (t) => t === "D" || t === "S" || t === "T";
  const v = { n: rows.length, l: 0, flats: 0, flatsL: 0, houses: 0, housesL: 0, newL: 0 };
  let first = 999999, last = 0;
  for (const r of rows) {
    const L = r[3] === "L";
    if (L) v.l++;
    if (r[2] === "F") {
      v.flats++;
      if (L) v.flatsL++;
    } else if (isHouse(r[2])) {
      v.houses++;
      if (L) {
        v.housesL++;
        if (r[4]) v.newL++;
      }
    }
    const ym = +r[0];
    if (ym > 19e4) {
      first = Math.min(first, ym);
      last = Math.max(last, ym);
    }
  }
  if (last) {
    v.from = Math.floor(first / 100);
    v.to = Math.floor(last / 100);
  }
  return v;
}
async function tenureForStreet(env, d, slug, fetchImpl) {
  const rep = await dataJson(env, "reports/street/" + d + ".json", fetchImpl);
  const st = rep && rep.streets && rep.streets[slug];
  if (!st || !st.s) return { none: true };
  const v = tenureSummary(st.sales);
  return v ? Object.assign({ name: st.s }, v) : { none: true };
}

// src/childcare.js
var CC_R = 1.5;
var CC_MAX = 4;
var CC_LIST = 10;
var OVERALL = { 1: "Outstanding", 2: "Good", 3: "Requires improvement", 4: "Inadequate" };
var RC = { X: "Exceptional", S: "Strong", E: "Expected", N: "Needs attention", U: "Urgent improvement" };
var RC_ORDER2 = ["X", "S", "E", "N", "U"];
function childcareGrade(g) {
  const p = String(g || "").split(":");
  if (p[0] === "o" && OVERALL[p[1]]) return { t: "o", d: p[2] || "", o: OVERALL[p[1]] };
  if (p[0] === "r" && p[1]) {
    const c = {};
    for (const ch of p[1]) if (RC[ch]) c[ch] = (c[ch] || 0) + 1;
    const parts = RC_ORDER2.filter((k) => c[k]).map((k) => c[k] + " " + RC[k]);
    if (parts.length) return { t: "r", d: p[2] || "", c: parts };
  }
  return null;
}
function childcareNear(rows, at, n = CC_LIST, maxMi = CC_MAX, r = CC_R) {
  const dLat = maxMi / 69, dLng = maxMi / (69 * Math.cos(at.lat * Math.PI / 180));
  const all = [];
  for (const x of rows || []) {
    if (Math.abs(x[1] - at.lat) > dLat || Math.abs(x[2] - at.lng) > dLng) continue;
    const mi = Math.round(miles(metres(at, { lat: x[1], lng: x[2] })) * 10) / 10;
    if (mi <= maxMi) all.push({ n: x[0], k: x[4] === "P" ? "P" : "N", mi, g: childcareGrade(x[5]), u: String(x[6] || "") });
  }
  all.sort((a, b) => a.mi - b.mi || (a.n < b.n ? -1 : 1));
  const within = all.filter((x) => x.mi <= r);
  return { n: within.length, nN: within.filter((x) => x.k === "N").length, nP: within.filter((x) => x.k === "P").length, near: all.slice(0, n) };
}
async function childcareFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [c, data] = await Promise.all([centreFor(env, place, fetchImpl), dataJson(env, "area/childcare.json", fetchImpl)]);
  if (!c || !data || !Array.isArray(data.n)) return { none: true };
  const v = childcareNear(data.n, c);
  if (!v.near.length) return { none: true };
  return { name: place.name, r: CC_R, asAt: data.asAt || "", ...v };
}

// src/transport.js
function nearest(list, at, kind, n, maxMiles) {
  return (list || []).filter((s) => s[3] === kind).map((s) => ({ n: s[0], mi: Math.round(miles(metres(at, { lat: s[1], lng: s[2] })) * 10) / 10 })).filter((s) => s.mi <= maxMiles).sort((a, b) => a.mi - b.mi || a.n.length - b.n.length || (a.n < b.n ? -1 : 1)).filter((s, i, all) => !all.slice(0, i).some((k) => s.n.startsWith(k.n + " ") && Math.abs(s.mi - k.mi) <= 0.3)).slice(0, n);
}
function stationsNear(data, at, wide) {
  const allRail = nearest(data.s, at, "r", 999, wide ? 4 : 8);
  const rail = allRail.slice(0, wide ? 6 : 3);
  const tram = nearest(data.s, at, "t", 2, wide ? 3 : 1.5);
  if (!rail.length && !tram.length) return null;
  return { rail, tram, railN: allRail.length, built: data.built };
}
var BUS_M = 400;
function busTiles(pts, padM) {
  const keys = /* @__PURE__ */ new Set();
  for (const p of pts) {
    const dLat = padM / 111320, dLng = padM / (111320 * Math.cos(p.lat * Math.PI / 180));
    for (const la of [p.lat - dLat, p.lat + dLat]) for (const ln of [p.lng - dLng, p.lng + dLng]) keys.add(Math.floor(la * 10) + "_" + Math.floor(ln * 10));
  }
  return [...keys];
}
function busNear(stops, pts, r = BUS_M) {
  const all = [];
  for (const s of stops || []) {
    let best = Infinity;
    for (const p of pts) best = Math.min(best, metres(p, { lat: s[1], lng: s[2] }));
    if (best <= r) all.push({ n: s[0], m: Math.max(10, Math.round(best / 10) * 10) });
  }
  all.sort((a, b) => a.m - b.m || (a.n < b.n ? -1 : 1));
  return { n: all.length, near: all.slice(0, 3) };
}
async function transportForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const data = await dataJson(env, "area/stations.json", fetchImpl);
  const pts = await streetPoints(env, d, slug, postcodes, fetchImpl);
  const at = middle(pts);
  if (!at) return { none: true };
  const v = data && Array.isArray(data.s) ? stationsNear(data, at, false) : null;
  const tiles = await Promise.all(busTiles(pts, BUS_M).map((k) => dataJson(env, "area/bus/" + k + ".json", fetchImpl)));
  const stops = [].concat(...tiles.map((t) => t && Array.isArray(t.s) ? t.s : []));
  const bus = stops.length ? busNear(stops, pts) : null;
  if (!v && !(bus && bus.n)) return { none: true };
  return Object.assign({ name, rail: [], tram: [] }, v || {}, bus && bus.n ? { bus } : {});
}
async function transportForPlace(env, place, fetchImpl) {
  const data = await dataJson(env, "area/stations.json", fetchImpl);
  if (!data || !Array.isArray(data.s)) return { none: true };
  const at = await centreFor(env, place, fetchImpl);
  if (!at) return { none: true };
  const v = stationsNear(data, at, true);
  return v ? Object.assign({ name: place.name }, v) : { none: true };
}

// src/ctax.js
var PD = "https://api.propertydata.co.uk/council-tax";
var BANDS = ["A", "B", "C", "D", "E", "F", "G", "H"];
var KEEP2 = 55;
function money(s) {
  const n = parseFloat(String(s == null ? "" : s).replace(/[£,\s]/g, ""));
  return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}
function parseCtax(j) {
  if (!j || j.status !== "success") return null;
  const charges = {};
  for (const b of BANDS) {
    const v = money(j.council_tax && j.council_tax["band_" + b.toLowerCase()]);
    if (v) charges[b] = v;
  }
  const homes = (j.properties || []).map((p) => [String(p.address || "").toUpperCase(), String(p.band || "").toUpperCase()]).filter((h) => h[0] && BANDS.includes(h[1]));
  return { council: String(j.council || ""), year: String(j.year || ""), charges, homes };
}
async function spend(env) {
  const cap = Math.max(0, parseInt(env.CTAX_DAY == null ? "20" : env.CTAX_DAY, 10) || 0);
  const key = "ctax:day:" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const rec = await kvGet(env, key);
  const n = rec && typeof rec.v === "number" ? rec.v : 0;
  if (n >= cap) return false;
  await kvPut(env, key, n + 1, 3);
  return true;
}
async function postcodeCtax(env, pc, fetchImpl) {
  pc = cleanPostcode(pc);
  if (!pc || !env.PROPERTYDATA_KEY) return null;
  const key = "ctax:pc:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP2)) return rec.v;
  if (!await spend(env)) return null;
  let v = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PD + "?postcode=" + encodeURIComponent(pc), { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9e3);
    v = parseCtax(await r.json());
  } catch (e) {
  }
  if (v && v.homes.length) await kvPut(env, key, v, KEEP2);
  return v && v.homes.length ? v : null;
}
function countBands(homes) {
  const c = {};
  for (const h of homes) c[h[1]] = (c[h[1]] || 0) + 1;
  return c;
}
async function ctaxForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "ctax:st:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP2)) return rec.v;
  if (!env.PROPERTYDATA_KEY) return { none: true };
  const homes = [];
  let first = null, asked = 0;
  for (const pc of postcodes.slice(0, 2)) {
    const v = await postcodeCtax(env, pc, fetchImpl);
    asked++;
    if (!v) continue;
    first = first || v;
    const want = String(name || "").toUpperCase();
    for (const h of v.homes) if (!want || h[0].includes(want)) homes.push(h);
  }
  if (!first) return { pending: true };
  if (!homes.length) {
    const out2 = { none: true };
    await kvPut(env, key, out2, 7);
    return out2;
  }
  const bands = countBands(homes);
  const charges = {};
  for (const b of Object.keys(bands)) if (first.charges[b]) charges[b] = first.charges[b];
  const out = { name, council: first.council, year: first.year, n: homes.length, bands, charges, pcs: asked };
  await kvPut(env, key, out, KEEP2);
  return out;
}
async function councilCtax(env, d, slug, postcodes, fetchImpl) {
  const key = "ctax:la:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  let council = isFresh(rec, 365) ? rec.v : "";
  if (!council) {
    for (const raw of postcodes.slice(0, 2)) {
      const pc = cleanPostcode(raw);
      if (!pc) continue;
      try {
        const r = await (fetchImpl || fetchWithTimeout)("https://api.postcodes.io/postcodes/" + encodeURIComponent(pc), {}, 8e3);
        const j = await r.json();
        council = String(j && j.result && j.result.admin_district || "");
      } catch (e) {
      }
      if (council) break;
    }
    if (council) await kvPut(env, key, council, 365);
  }
  if (!council) return null;
  const t = await dataJson(env, "topics/ctax.json", fetchImpl);
  const la = t && t.la && t.la[council];
  if (!la || !Array.isArray(la.b) || la.b.length !== BANDS.length) return null;
  const charges = {};
  BANDS.forEach((b, i) => {
    const v = money(la.b[i]);
    if (v) charges[b] = v;
  });
  return { council, year: String(t.year || ""), charges };
}
var norm = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
var SHORT = { RD: "ROAD", ST: "STREET", AVE: "AVENUE", AV: "AVENUE", DR: "DRIVE", LN: "LANE", CL: "CLOSE", CRES: "CRESCENT", GDNS: "GARDENS", PL: "PLACE", TER: "TERRACE", GR: "GROVE", CT: "COURT", SQ: "SQUARE" };
function firstLine(typed) {
  const parts = String(typed || "").split(",").map(norm).filter(Boolean);
  let t = parts[0] || "";
  if (parts[1] && (/^\d+[A-Z]?$/.test(t) || /^(FLAT|APARTMENT|UNIT)\s+\S+$/.test(t))) t += " " + parts[1];
  const w = t.split(" ");
  if (w.length > 2 && SHORT[w[w.length - 1]]) w[w.length - 1] = SHORT[w[w.length - 1]];
  return w.join(" ");
}
async function ctaxForHome(env, pcIn, typed, fetchImpl) {
  const pc = cleanPostcode(pcIn);
  if (!pc) return { none: true, why: "input" };
  const v = await postcodeCtax(env, pc, fetchImpl);
  if (!v) return { none: true, why: "unknown" };
  const t = firstLine(typed);
  const hits = t.length >= 4 ? v.homes.filter((h) => {
    const a = norm(h[0]);
    return a === t || a.startsWith(t + " ");
  }) : [];
  const bands = countBands(v.homes);
  const out = { council: v.council, year: v.year, charges: v.charges, bands, n: v.homes.length };
  if (hits.length && new Set(hits.map((h) => h[1])).size === 1) out.band = hits[0][1];
  return out;
}

// src/newhomes.js
var PD2 = "https://api.propertydata.co.uk/";
var NH_TYPES = { D: "detached_house", S: "semi-detached_house", T: "terraced_house", F: "flat" };
var NH_TOWNS = {
  birmingham: { D: "B31 5BN", S: "B28 8AT", T: "B28 8AT", F: "B1 2RT" },
  bromsgrove: { D: "B61 0NP", S: "B61 0NP" },
  "burton-upon-trent": { D: "DE13 9SJ", S: "DE13 9SJ", T: "DE13 9SJ" },
  cannock: { D: "WS12 4WJ", S: "WS11 9AR" },
  coventry: { D: "CV6 4QP", S: "CV6 4QP", T: "CV6 4QP", F: "CV6 4QP" },
  dudley: { D: "DY2 8RJ" },
  kidderminster: { D: "DY10 3RT", S: "DY10 3RT" },
  lichfield: { D: "WS13 8LJ", S: "WS14 9UG", T: "WS13 8LJ", F: "WS13 6JE" },
  "newcastle-under-lyme": { D: "ST5 5FE", S: "ST5 8RQ", T: "ST5 9FB" },
  nuneaton: { D: "CV11 7AB", S: "CV10 9BU", T: "CV11 7AB" },
  redditch: { D: "B97 6UL", S: "B97 6UL" },
  rugby: { D: "CV23 1AU", S: "CV23 1AU", T: "CV23 1AU" },
  shrewsbury: { D: "SY2 5TH", S: "SY3 5JA", T: "SY2 6AL" },
  solihull: { D: "B90 8AY", S: "B90 4GZ", T: "B90 4GZ", F: "B90 4GZ" },
  stafford: { D: "ST16 1PD", S: "ST16 1PD", T: "ST16 1PD", F: "ST16 2RP" },
  "stoke-on-trent": { D: "ST4 8TJ", S: "ST6 2PG", T: "ST3 6DQ" },
  "sutton-coldfield": { D: "B75 7SG", S: "B75 7SG" },
  tamworth: { D: "B77 4DY", S: "B79 0DY", T: "B78 3BN" },
  telford: { D: "TF2 9FH", S: "TF4 2FB", T: "TF4 2FB" },
  walsall: { D: "WS3 1JH", S: "WS3 1JH", T: "WS3 1JH" },
  wolverhampton: { D: "WV6 7UY", S: "WV10 8LB", T: "WV10 8LB" },
  worcester: { D: "WR2 5DR", S: "WR2 5DR", T: "WR2 5DR", F: "WR1 2AJ" }
};
var KEY = "nh:2";
var GATE = "nh:gate";
var FRESH = 45;
var KEEP3 = 58;
var DAY = 864e5;
var MIN_SALES = 10;
var MAX_MILES = 8;
var PER_FILL = 9;
var GAP = 7e4;
var RETRY = { X14: 12e4, "": 12e4 };
var NH_LOOKUPS = Object.entries(NH_TOWNS).flatMap(([slug, pcs2]) => [
  ...Object.entries(pcs2).map(([t, pc]) => ({ id: slug + ":" + t, url: PD2 + "sold-prices-per-sqf?postcode=" + encodeURIComponent(pc) + "&class=new_build&type=" + NH_TYPES[t] + "&max_age=36&points=60", parse: (j) => parseNew(j, NH_TYPES[t]) })),
  ...["medium", "premium"].map((f) => ({ id: slug + ":" + f, url: PD2 + "build-cost?postcode=" + encodeURIComponent(Object.values(pcs2)[0]) + "&internal_area=1000&finish_quality=" + f + "&project_type=new_build", parse: parseBuild }))
]);
var quant = (xs, f) => {
  const s = xs.slice().sort((a, b) => a - b), i = (s.length - 1) * f, lo = Math.floor(i);
  return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo);
};
var miles2 = (a, b) => Math.hypot((a[0] - b[0]) * 69, (a[1] - b[1]) * 69 * Math.cos(a[0] * Math.PI / 180));
function parseNew(j, type) {
  const raw = j && j.status === "success" && j.data && Array.isArray(j.data.raw_data) ? j.data.raw_data : [];
  const rows = raw.filter((r) => r && r.class === "new_build" && r.type === type && Number(r.price_per_sqf) > 0 && Number(r.sqf) >= 300);
  if (rows.length < MIN_SALES) return { n: rows.length };
  const mid = [median(rows.map((r) => Number(r.lat))), median(rows.map((r) => Number(r.lng)))];
  if (!(quant(rows.map((r) => miles2([Number(r.lat), Number(r.lng)], mid)), 0.9) <= MAX_MILES)) return { n: rows.length, far: 1 };
  const p = rows.map((r) => Number(r.price_per_sqf));
  return { p: Math.round(median(p)), lo: Math.round(quant(p, 0.25)), hi: Math.round(quant(p, 0.75)), s: Math.round(median(rows.map((r) => Number(r.sqf)))), n: rows.length, to: rows.map((r) => String(r.date)).sort().pop().slice(0, 7) };
}
function parseBuild(j) {
  const c = j && j.status === "success" && j.data ? Number(j.data.cost_per_sqf) : 0;
  return c > 50 && c < 1e3 ? { c: Math.round(c) } : { n: 0 };
}
var mem = null;
async function record(env) {
  const v = (await kvGet(env, KEY) || {}).v;
  return mem && (!v || mem.last > v.last) ? mem : v || { last: 0, d: {}, f: {} };
}
async function newHomes(env, fetchImpl, now = Date.now()) {
  if (!env.PROPERTYDATA_KEY) return { none: true };
  let rec = await record(env);
  const age = (id) => rec.d[id] ? (now - rec.d[id].at) / DAY : Infinity;
  const failed = (id) => {
    const f = rec.f[id];
    return !!f && now - f.at < (RETRY[f.c] || DAY);
  };
  const due = NH_LOOKUPS.filter((l) => age(l.id) >= FRESH && !failed(l.id));
  const gate = due.length && now - rec.last >= GAP ? (await kvGet(env, GATE) || {}).v || 0 : now;
  if (now - gate >= GAP) {
    await kvPut(env, GATE, now, 1);
    rec = { last: now, d: { ...rec.d }, f: { ...rec.f } };
    await Promise.all(due.slice(0, PER_FILL).map(async (l) => {
      let j = null;
      try {
        const r = await (fetchImpl || fetchWithTimeout)(l.url, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9e3);
        j = await r.json();
      } catch (e) {
      }
      if (j && (j.status === "success" || j.code === "X08")) {
        rec.d[l.id] = { at: now, v: l.parse(j) };
        delete rec.f[l.id];
      } else rec.f[l.id] = { at: now, c: String(j && j.code || "") };
    }));
    for (const id of Object.keys(rec.d)) if (age(id) >= KEEP3) delete rec.d[id];
    mem = rec;
    await kvPut(env, KEY, rec, KEEP3);
  }
  const towns = {};
  for (const l of NH_LOOKUPS) {
    const [slug, k] = l.id.split(":"), v = age(l.id) < KEEP3 ? rec.d[l.id].v : null;
    if (v && (v.p || v.c)) (towns[slug] = towns[slug] || {})[k] = v.c || v;
  }
  return { towns, pending: NH_LOOKUPS.filter((l) => age(l.id) >= FRESH).length };
}

// src/company.js
var CH = "https://api.company-information.service.gov.uk";
function chHeaders(env) {
  return { authorization: "Basic " + btoa(env.CH_KEY + ":"), accept: "application/json" };
}
async function chGet(env, path, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(CH + path, { headers: chHeaders(env) }, 8e3);
    if (r.status === 404) return { missing: true };
    if (!r.ok) return null;
    return await r.json();
  } catch (e) {
    return null;
  }
}
function companyNumber(q) {
  const t = String(q || "").toUpperCase().replace(/\s+/g, "");
  if (/^\d{1,8}$/.test(t)) return t.padStart(8, "0");
  if (/^(SC|NI|OC|SO|NC|R0|LP|SL|FC|SE|IP|SP|RS|NP|NO)\d{1,6}$/.test(t)) return t.slice(0, 2) + t.slice(2).padStart(6, "0");
  return "";
}
async function searchCompanies(env, q, fetchImpl) {
  if (!env.CH_KEY) return { none: true, why: "off" };
  const text = String(q || "").trim().slice(0, 120);
  if (text.length < 2) return { none: true, why: "input" };
  const j = await chGet(env, "/search/companies?items_per_page=8&q=" + encodeURIComponent(text), fetchImpl);
  if (!j) return { none: true, why: "error" };
  return { items: (j.items || []).slice(0, 8).map((c) => ({ no: c.company_number, name: c.title, status: c.company_status, made: c.date_of_creation || "", addr: c.address_snippet || "" })) };
}
var ROLE = { director: "Director", secretary: "Secretary", "llp-member": "LLP member", "llp-designated-member": "LLP designated member", "corporate-director": "Corporate director" };
async function companyCheck(env, num, fetchImpl) {
  if (!env.CH_KEY) return { none: true, why: "off" };
  const no = companyNumber(num);
  if (!no) return { none: true, why: "input" };
  const p = await chGet(env, "/company/" + no, fetchImpl);
  if (!p) return { none: true, why: "error" };
  if (p.missing) return { none: true, why: "notfound" };
  const [off, psc] = await Promise.all([
    chGet(env, "/company/" + no + "/officers?items_per_page=50", fetchImpl),
    chGet(env, "/company/" + no + "/persons-with-significant-control?items_per_page=25", fetchImpl)
  ]);
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const a = p.registered_office_address || {};
  const out = {
    no,
    name: p.company_name,
    status: p.company_status,
    type: p.type,
    made: p.date_of_creation || "",
    ceased: p.date_of_cessation || "",
    office: [a.premises, a.address_line_1, a.address_line_2, a.locality, a.region, a.postal_code].filter(Boolean).join(", "),
    sic: p.sic_codes || [],
    accountsDue: p.accounts && p.accounts.next_due || "",
    accountsLate: !!(p.accounts && p.accounts.overdue),
    csDue: p.confirmation_statement && p.confirmation_statement.next_due || "",
    csLate: !!(p.confirmation_statement && p.confirmation_statement.overdue),
    charges: !!p.has_charges,
    insolvency: !!p.has_insolvency_history,
    officers: (off && off.items || []).filter((o) => !o.resigned_on).map((o) => ({ name: o.name, role: ROLE[o.officer_role] || o.officer_role, since: o.appointed_on || "", nat: o.nationality || "" })),
    psc: (psc && psc.items || []).filter((x) => !x.ceased_on && !x.ceased).map((x) => ({ name: x.name || x.description || "", kind: x.kind || "", control: (x.natures_of_control || []).map((n) => n.replace(/-/g, " ")) })),
    url: "https://find-and-update.company-information.service.gov.uk/company/" + no
  };
  const flags = [];
  if (out.status && out.status !== "active") flags.push("Company status is " + out.status.replace(/-/g, " ") + ".");
  if (out.accountsLate || out.accountsDue && out.accountsDue < today) flags.push("Accounts are overdue.");
  if (out.csLate || out.csDue && out.csDue < today) flags.push("Confirmation statement is overdue.");
  if (out.insolvency) flags.push("The company has insolvency history.");
  if (out.charges) flags.push("The company has registered charges (for example a mortgage): check who must consent to a sale.");
  if (out.made && out.made > new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10)) flags.push("The company is less than a year old.");
  if (!out.psc.length) flags.push("No current person with significant control is listed: ask who owns and controls it.");
  if (off && off.items && !out.officers.length) flags.push("No current officers are listed.");
  out.flags = flags;
  return out;
}

// src/reviews.js
var PLACES = "https://places.googleapis.com/v1/places/";
function parsePlace(j, min) {
  if (!j || typeof j !== "object") return { none: true, why: "error" };
  const rating = Number(j.rating), count = parseInt(j.userRatingCount, 10) || 0;
  if (!(rating >= 1 && rating <= 5) || count < min) return { none: true, why: "few", count };
  const url = /^https:\/\/(maps\.google\.com|www\.google\.com\/maps|maps\.app\.goo\.gl)/.test(String(j.googleMapsUri || "")) ? j.googleMapsUri : "";
  return { rating: Math.round(rating * 10) / 10, count, url };
}
async function googleReviews(env, fetchImpl) {
  const id = String(env.PLACE_ID || "").trim();
  if (!env.PLACES_KEY || !/^[A-Za-z0-9_-]{10,300}$/.test(id)) return { none: true, why: "off" };
  const min = Math.max(1, parseInt(env.REVIEWS_MIN, 10) || 5);
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PLACES + encodeURIComponent(id), {
      headers: { "X-Goog-Api-Key": env.PLACES_KEY, "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri" }
    }, 8e3);
    if (!r.ok) return { none: true, why: "error" };
    return parsePlace(await r.json(), min);
  } catch (e) {
    return { none: true, why: "error" };
  }
}

// src/ev.js
var OCM = "https://api.openchargemap.io/v3/poi";
var EV_RADIUS = 2;
var UA9 = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
var PRIVATE_USE = /* @__PURE__ */ new Set([2, 6]);
var NOT_WORKING = /* @__PURE__ */ new Set([30, 100, 150, 200, 210]);
var RAPID_KW = 50;
var RESTRICTED = /\brestricted access\b|\b(customers|staff|residents|members|guests|patients) only\b|\bprivate\b/i;
function ocmUrl(c, key) {
  return OCM + "?output=json&countrycode=GB&latitude=" + c.lat.toFixed(5) + "&longitude=" + c.lng.toFixed(5) + "&distance=" + EV_RADIUS + "&distanceunit=Miles&maxresults=100&compact=true&verbose=false&key=" + encodeURIComponent(key);
}
function tidy(s) {
  return String(s || "").replace(/\s+/g, " ").trim().slice(0, 80);
}
function evSummary(list, c, name) {
  const sites = [];
  for (const p of Array.isArray(list) ? list : []) {
    const a = p && p.AddressInfo;
    if (!a || !isFinite(a.Latitude) || !isFinite(a.Longitude)) continue;
    if (PRIVATE_USE.has(p.UsageTypeID) || NOT_WORKING.has(p.StatusTypeID)) continue;
    if (RESTRICTED.test(String(a.Title || "") + " " + String(a.AccessComments || ""))) continue;
    const conns = (p.Connections || []).filter((k) => k && !NOT_WORKING.has(k.StatusTypeID));
    const kw = conns.reduce((m, k) => Math.max(m, +k.PowerKW || 0), 0);
    const pts = p.NumberOfPoints > 0 ? p.NumberOfPoints : Math.max(1, conns.reduce((t, k) => t + (k.Quantity > 0 ? k.Quantity : 1), 0));
    const mi = miles(metres(c, { lat: a.Latitude, lng: a.Longitude }));
    if (mi > EV_RADIUS + 0.05) continue;
    sites.push({ n: tidy(a.Title) || tidy(a.AddressLine1) || "Charging point", t: tidy(a.Town), mi: Math.round(mi * 10) / 10, kw: Math.round(kw), pts, dp: +p.DataProviderID || 0 });
  }
  if (!sites.length) return { name, none: true, r: EV_RADIUS };
  sites.sort((x, y) => x.mi - y.mi);
  const dp = {};
  for (const s of sites) if (s.dp) dp[s.dp] = (dp[s.dp] || 0) + 1;
  return {
    name,
    r: EV_RADIUS,
    sites: sites.length,
    points: sites.reduce((t, s) => t + s.pts, 0),
    rapid: sites.filter((s) => s.kw >= RAPID_KW).length,
    near: sites.slice(0, 6).map(({ dp: _, ...x }) => x),
    prov: Object.keys(dp).map(Number).sort((a, b) => dp[b] - dp[a] || a - b)
  };
}
async function ocmProviders(env, fetchImpl) {
  const rec = await kvGet(env, "ev:prov");
  if (isFresh(rec, 30)) return rec.v;
  try {
    const r = await (fetchImpl || fetchWithTimeout)("https://api.openchargemap.io/v3/referencedata?key=" + encodeURIComponent(env.OCM_KEY), { headers: UA9 }, 1e4);
    if (!r.ok) return rec ? rec.v : null;
    const j = await r.json();
    const v = {};
    for (const d of j && j.DataProviders || []) {
      if (!d || !d.ID) continue;
      v[d.ID] = { n: tidy(d.Title), l: String(d.License || "").replace(/\s+/g, " ").trim().slice(0, 160), u: /^https?:\/\//.test(d.WebsiteURL || "") ? String(d.WebsiteURL).replace(/^http:\/\//i, "https://").slice(0, 200) : "" };
    }
    await kvPut(env, "ev:prov", v, 60);
    return v;
  } catch (e) {
    return rec ? rec.v : null;
  }
}
async function evFor(env, place, fetchImpl) {
  if (place.county || !env.OCM_KEY) return { none: true };
  const key = "ev:" + centreKey(place);
  const rec = await kvGet(env, key);
  if (isFresh(rec, 14)) return rec.v;
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return { none: true };
  try {
    const r = await (fetchImpl || fetchWithTimeout)(ocmUrl(c, env.OCM_KEY), { headers: UA9 }, 1e4);
    if (!r.ok) return rec ? rec.v : { none: true };
    const v = evSummary(await r.json(), c, place.name);
    if (!v.none) {
      const ref = await ocmProviders(env, fetchImpl);
      v.src = ref ? v.prov.map((id) => ref[id]).filter((x) => x && x.n) : [];
    }
    delete v.prov;
    await kvPut(env, key, v, 30);
    return v;
  } catch (e) {
    return rec ? rec.v : { none: true };
  }
}

// src/address.js
var IDEAL_API = "https://api.ideal-postcodes.co.uk/v1";
function idealGet(env, path, fetchImpl) {
  return (fetchImpl || fetchWithTimeout)(IDEAL_API + path, {
    headers: { authorization: "Bearer " + env.IDEAL_KEY, accept: "application/json" }
  }, 6e3);
}
async function suggest(env, q, pc, fetchImpl) {
  if (!env.IDEAL_KEY) return { hits: [] };
  const query = String(q || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const pcode = String(pc || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (query.length < 2 && pcode.length < 5) return { hits: [] };
  const p = new URLSearchParams({ query: query || pcode, limit: "8", context: "GBR" });
  if (pcode.length >= 5 && /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(pcode)) p.set("postcode", pcode);
  try {
    const r = await idealGet(env, "/autocomplete/addresses?" + p.toString(), fetchImpl);
    if (!r.ok) return { hits: [], status: r.status };
    const j = await r.json();
    const hits = (j && j.result && j.result.hits || []).slice(0, 8).map((h) => ({ id: String(h.id || ""), s: String(h.suggestion || "") })).filter((h) => h.id && h.s);
    return { hits };
  } catch (e) {
    return { hits: [] };
  }
}
async function resolve(env, id, fetchImpl) {
  if (!env.IDEAL_KEY) return null;
  const sid = String(id || "");
  if (!/^[A-Za-z0-9_\-]{3,60}$/.test(sid)) return null;
  try {
    const r = await idealGet(env, "/autocomplete/addresses/" + encodeURIComponent(sid) + "/gbr?tags=website", fetchImpl);
    if (!r.ok) return null;
    const j = await r.json();
    const a = j && j.result;
    if (!a || !a.postcode) return null;
    return {
      line1: a.line_1 || "",
      line2: a.line_2 || "",
      line3: a.line_3 || "",
      town: a.post_town || "",
      postcode: a.postcode || "",
      uprn: a.uprn ? String(a.uprn) : ""
    };
  } catch (e) {
    return null;
  }
}

// src/epc.js
var EPC_API = "https://api.get-energy-performance-data.communities.gov.uk";
var BANDS2 = ["A", "B", "C", "D", "E", "F", "G"];
async function epcGet(env, path, fetchImpl) {
  if (!env.EPC_TOKEN) return { status: 0, data: null };
  const r = await (fetchImpl || fetchWithTimeout)(EPC_API + path, {
    headers: { authorization: "Bearer " + env.EPC_TOKEN, accept: "application/json" }
  }, 9e3);
  if (r.status === 404) return { status: 404, data: null };
  if (!r.ok) return { status: r.status, data: null };
  return { status: 200, data: await r.json() };
}
function records(j) {
  if (!j) return [];
  const d = j.data !== void 0 ? j.data : j;
  if (Array.isArray(d)) return d;
  if (d && typeof d === "object") {
    for (const k of Object.keys(d)) if (Array.isArray(d[k])) return d[k];
  }
  return [];
}
async function search(env, params, fetchImpl) {
  const qs = new URLSearchParams(Object.assign({ page_size: "5000" }, params)).toString();
  const r = await epcGet(env, "/api/domestic/search?" + qs, fetchImpl);
  return { status: r.status, list: records(r.data) };
}
var band = (r) => String(r.currentEnergyEfficiencyBand || r.currentEnergyRating || r.current_energy_rating || "").toUpperCase().trim();
var regDate = (r) => String(r.registrationDate || r.lodgementDate || r.lodgement_date || "").slice(0, 10);
var lines = (r) => [r.addressLine1, r.addressLine2, r.addressLine3, r.addressLine4].filter(Boolean).join(", ");
var norm2 = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
function newestPerHome(list) {
  const m = /* @__PURE__ */ new Map();
  for (const r of list) {
    if (!BANDS2.includes(band(r))) continue;
    const k = r.uprn ? "u" + r.uprn : "a" + norm2(lines(r)) + "|" + norm2(r.postcode);
    const o = m.get(k);
    if (!o || regDate(r) > regDate(o)) m.set(k, r);
  }
  return [...m.values()];
}
function matchesTyped(r, typed) {
  const t = norm2(typed);
  if (!t) return false;
  const a = " " + norm2([r.addressLine1, r.addressLine2, r.addressLine3].filter(Boolean).join(" ")) + " ";
  const nums = t.match(/\b\d+[A-Z]?\b/g) || [];
  for (const n of nums) if (!a.includes(" " + n + " ")) return false;
  const words2 = t.replace(/\b\d+[A-Z]?\b/g, " ").split(" ").filter((w) => w.length > 2 && !/^(FLAT|APARTMENT|UNIT|THE|ROAD|STREET|LANE|AVENUE|CLOSE|DRIVE)$/.test(w));
  if (!nums.length && !words2.length) return false;
  if (words2.length && !a.includes(" " + words2[0])) return false;
  return true;
}
function addYears(iso, n) {
  const d = /* @__PURE__ */ new Date(iso + "T12:00:00Z");
  d.setUTCFullYear(d.getUTCFullYear() + n);
  return d.toISOString().slice(0, 10);
}
function extras(cert) {
  const out = {};
  const walk = (o, depth) => {
    if (!o || typeof o !== "object" || depth > 6) return;
    for (const [k, v] of Object.entries(o)) {
      const kl = k.toLowerCase().replace(/[^a-z]/g, "");
      if (!out.potential && /potentialenergy(efficiency)?(band|rating)$|^energyratingpotential$|^potentialenergyrating$/.test(kl) && typeof v === "string" && BANDS2.includes(v.toUpperCase().trim())) out.potential = v.toUpperCase().trim();
      else if (!out.area && /^totalfloorarea$/.test(kl) && isFinite(parseFloat(v)) && parseFloat(v) > 10) out.area = Math.round(parseFloat(v));
      else if (!out.ptype && /^propertytype$/.test(kl) && typeof v === "string" && v.length < 40) out.ptype = v;
      else if (!out.form && /^builtform$/.test(kl) && typeof v === "string" && v.length < 40) out.form = v;
      if (v && typeof v === "object") walk(v, depth + 1);
    }
  };
  walk(cert, 0);
  return out;
}
async function home(env, q, fetchImpl) {
  const pc = cleanPostcode(q.pc);
  const uprn = /^\d{1,12}$/.test(String(q.u || "")) ? String(q.u) : "";
  if (!pc && !uprn) return { none: true, why: "input" };
  let found = [];
  if (uprn) {
    const r = await search(env, { uprn: uprn.padStart(12, "0") }, fetchImpl);
    found = newestPerHome(r.list);
  }
  if (!found.length && pc && q.a) {
    const r = await search(env, { postcode: pc }, fetchImpl);
    found = newestPerHome(r.list.filter((x) => matchesTyped(x, q.a)));
  }
  if (found.length !== 1) return { none: true, why: found.length ? "several" : "notfound" };
  const c = found[0];
  const date = regDate(c);
  const until = date ? addYears(date, 10) : "";
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const out = { band: band(c), date, until, expired: !!until && until <= today, cert: c.certificateNumber || "" };
  if (c.certificateNumber) {
    try {
      const full = await epcGet(env, "/api/certificate?certificate_number=" + encodeURIComponent(c.certificateNumber), fetchImpl);
      if (full.status === 200) Object.assign(out, extras(full.data));
    } catch (e) {
    }
  }
  return out;
}
async function streetCounts(env, d, slug, streetName, postcodes, fetchImpl) {
  const key = "epc:s:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 45)) return rec.v;
  if (!env.EPC_TOKEN) return null;
  const want = norm2(streetName);
  let all = [], ok = false;
  for (const pc of postcodes.slice(0, 8)) {
    const r = await search(env, { postcode: pc }, fetchImpl);
    if (r.status === 200 || r.status === 404) ok = true;
    all = all.concat(r.list.filter((x) => (" " + norm2(lines(x)) + " ").includes(" " + want + " ")));
  }
  if (!ok) return rec ? rec.v : null;
  const homes = newestPerHome(all);
  const counts = {};
  for (const b of BANDS2) counts[b] = 0;
  let first = "", last = "";
  for (const h of homes) {
    counts[band(h)]++;
    const y = regDate(h).slice(0, 4);
    if (y && (!first || y < first)) first = y;
    if (y && y > last) last = y;
  }
  const v = { n: homes.length, counts, first, last };
  await kvPut(env, key, v, 90);
  return v;
}

// src/broadband.js
var OFCOM_API = "https://api-proxy.ofcom.org.uk/broadband/coverage/";
var SAMPLE = 10;
function bestDown(p) {
  const v = [p.MaxPredictedDown, p.MaxUfbbPredictedDown, p.MaxSfbbPredictedDown, p.MaxBbPredictedDown].map((x) => parseFloat(x)).filter((x) => isFinite(x) && x >= 0);
  return v.length ? Math.max(...v) : -1;
}
async function postcodeSpeeds(env, pc, fetchImpl) {
  if (!env.OFCOM_KEY) return null;
  const r = await (fetchImpl || fetchWithTimeout)(OFCOM_API + pc.replace(/\s+/g, ""), {
    headers: { "ocp-apim-subscription-key": env.OFCOM_KEY, accept: "application/json" }
  }, 8e3);
  if (r.status === 404) return [];
  if (!r.ok) return null;
  const j = await r.json();
  const list = j && (j.Availability || j.availability) || [];
  return list.map(bestDown).filter((x) => x >= 0);
}
function totals(speeds) {
  const t = { n: speeds.length, gig: 0, ultra: 0, sf: 0, med: Math.round(median(speeds)), top: speeds.length ? Math.max(...speeds) : 0 };
  for (const s of speeds) {
    if (s >= 1e3) t.gig++;
    if (s >= 300) t.ultra++;
    if (s >= 30) t.sf++;
  }
  return t;
}
async function partTotals(env, part, allowWork, fetchImpl) {
  const key = "bb:" + part.d + (part.sectors ? ":" + part.sectors : "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, 90)) return { t: rec.v, worked: false };
  if (!allowWork || !env.OFCOM_KEY) return { t: rec ? rec.v : null, worked: false };
  const pcs2 = (await districtPostcodes(env, part.d, part.sectors, fetchImpl)).slice(0, SAMPLE);
  if (!pcs2.length) return { t: rec ? rec.v : null, worked: true };
  let speeds = [], answered = 0;
  for (const pc of pcs2) {
    const s = await postcodeSpeeds(env, pc, fetchImpl);
    if (s) {
      answered++;
      speeds = speeds.concat(s);
    }
  }
  if (answered < Math.ceil(pcs2.length / 2) || !speeds.length) return { t: rec ? rec.v : null, worked: true };
  const t = Object.assign(totals(speeds), { pcs: answered });
  await kvPut(env, key, t, 120);
  return { t, worked: true };
}
async function placeTotals(env, place, budget, fetchImpl) {
  let work = budget, have = 0, sum = { n: 0, gig: 0, ultra: 0, sf: 0, top: 0, pcs: 0 }, meds = [];
  for (const part of place.parts) {
    const r = await partTotals(env, part, work > 0, fetchImpl);
    if (r.worked) work--;
    if (!r.t || !r.t.n) continue;
    have++;
    sum.n += r.t.n;
    sum.gig += r.t.gig;
    sum.ultra += r.t.ultra;
    sum.sf += r.t.sf;
    sum.pcs += r.t.pcs || 0;
    sum.top = Math.max(sum.top, r.t.top);
    meds.push([r.t.med, r.t.n]);
  }
  const ready = place.parts.length ? have / place.parts.length : 0;
  if (ready < 0.7 || sum.n < 20) return { pending: true, have, of: place.parts.length };
  meds.sort((a, b) => a[0] - b[0]);
  let acc = 0, med = 0;
  for (const [m, n] of meds) {
    acc += n;
    if (acc >= sum.n / 2) {
      med = m;
      break;
    }
  }
  return {
    name: place.name,
    homes: sum.n,
    postcodes: sum.pcs,
    districts: have,
    gig: Math.round(sum.gig / sum.n * 100),
    ultra: Math.round(sum.ultra / sum.n * 100),
    sf: Math.round(sum.sf / sum.n * 100),
    med,
    top: sum.top
  };
}

// src/index.js
var siteTag = null;
function hashText(t) {
  let h1 = 2166136261, h2 = 16777619;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 + c, 2246822519) ^ h2 >>> 13;
  }
  return (h1 >>> 0).toString(36) + "-" + (h2 >>> 0).toString(36) + "-" + t.length.toString(36);
}
var PARTS = ["rates", "address", "epc", "street", "broadband", "crime", "schools", "flood", "book", "planning", "transport", "ctax", "comrents", "reviews", "air", "ev", "mcrates", "topics", "connect", "nhs", "census", "noise", "places", "childcare", "bus", "ae", "food", "brownfield", "surface", "greenbelt", "sqf", "tenure", "hmo"];
function bookUrl(env) {
  if (bookEmbed(env)) return BOOK_PATH;
  const u = String(env.BOOK_URL || "").trim();
  return /^https:\/\/(calendar\.app\.google|calendar\.google\.com)\//.test(u) ? u : "";
}
var INTERNAL_HOST = "ae-internal";
function partsOn(env) {
  return String(env.AD_ON || "").split(",").map((s) => s.trim()).filter((s) => PARTS.includes(s));
}
async function handle(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const q = (k) => (url.searchParams.get(k) || "").slice(0, 200);
  if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "method" }, 405);
  if (url.hostname === INTERNAL_HOST) {
    if (path === "/company/search") return json(await searchCompanies(env, q("q")));
    if (path === "/company/check") return json(await companyCheck(env, q("no")));
    return json({ error: "notfound" }, 404);
  }
  if (path === BOOK_PATH) {
    if (!partsOn(env).includes("book")) return Response.redirect("https://assuredestates.co.uk/sell#form", 302);
    return bookingPage(request, env, ctx);
  }
  if (path.startsWith(BOOK_PATH)) return Response.redirect("https://assuredestates.co.uk" + BOOK_PATH, 301);
  if (path === TOPIC_ROOT || path.startsWith(TOPIC_ROOT + "/")) {
    if (!partsOn(env).includes("topics")) return Response.redirect("https://assuredestates.co.uk/market-reports", 302);
    if (url.pathname !== path) return Response.redirect("https://assuredestates.co.uk" + path, 301);
    const r = await topicRoute(request, env, ctx, path);
    return r || Response.redirect("https://assuredestates.co.uk" + TOPIC_ROOT, 301);
  }
  if (path === "/ae-data/topic/primary") {
    if (!partsOn(env).includes("topics")) return json({ none: true }, 404);
    const html = await primaryHtml(env, q("t"));
    return html ? json({ html }, 200, 21600) : json({ none: true }, 404, 600);
  }
  if (path === "/ae-data/site.js") {
    const body = "window.__aeDataOn=" + JSON.stringify(partsOn(env)) + ";window.__aeBook=" + JSON.stringify(bookUrl(env)) + ";\n" + site_js_gen_default;
    if (!siteTag || siteTag.body !== body) siteTag = { body, etag: '"' + hashText(body) + '"' };
    const headers = { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300, stale-while-revalidate=86400", etag: siteTag.etag };
    if ((request.headers.get("if-none-match") || "").split(/\s*,\s*/).includes(siteTag.etag)) return new Response(null, { status: 304, headers });
    return new Response(body, { headers });
  }
  if (path === "/ae-data/health") {
    return json({ on: partsOn(env), epc: !!env.EPC_TOKEN, ofcom: !!env.OFCOM_KEY, ideal: !!env.IDEAL_KEY, pd: !!env.PROPERTYDATA_KEY, ch: !!env.CH_KEY, places: !!env.PLACES_KEY, ocm: !!env.OCM_KEY, kv: !!env.AD });
  }
  if (path === "/ae-data/rates.json") {
    const r = await getRates(env, ctx);
    return json(r || {}, 200, r ? 1800 : 60);
  }
  if (path === "/ae-data/address/find") {
    if (!fromOurSite(request)) return json({ hits: [] }, 403);
    if (!await allowance(request, "find", 400)) return json({ hits: [], limit: true }, 429);
    return json(await suggest(env, q("q"), q("pc")));
  }
  if (path === "/ae-data/address/get") {
    if (!fromOurSite(request)) return json({ error: "site" }, 403);
    if (!await allowance(request, "get", 20)) return json({ error: "limit" }, 429);
    const a = await resolve(env, q("id"));
    return a ? json(a) : json({ error: "notfound" }, 404);
  }
  if (path === "/ae-data/epc/home") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "epc", 30)) return json({ none: true, why: "limit" }, 429);
    if (!env.EPC_TOKEN) return json({ none: true, why: "off" });
    return json(await home(env, { pc: q("pc"), a: q("a"), u: q("u") }));
  }
  if (path === "/ae-data/epc/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await streetCounts(env, d, s, info.name, info.postcodes);
    if (!v || v.n < 5) return json({ none: true, n: v ? v.n : 0 }, 200, 3600);
    return json(Object.assign({ name: info.name }, v), 200, 21600);
  }
  if (path === "/ae-data/broadband") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const t = await placeTotals(env, place, 3);
    return json(t, 200, t.pending ? 0 : 21600);
  }
  if (path === "/ae-data/crime" || path === "/ae-data/schools" || path === "/ae-data/air" || path === "/ae-data/ev" || path === "/ae-data/connect" || path === "/ae-data/nhs" || path === "/ae-data/census" || path === "/ae-data/places" || path === "/ae-data/childcare" || path === "/ae-data/food" || path === "/ae-data/brownfield" || path === "/ae-data/countryside") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const v = path === "/ae-data/crime" ? await crimeFor(env, place) : path === "/ae-data/air" ? await airFor(env, place) : path === "/ae-data/connect" ? await connectFor(env, place) : path === "/ae-data/nhs" ? await nhsFor(env, place) : path === "/ae-data/census" ? await censusFor(env, place) : path === "/ae-data/places" ? await placesFor(env, place) : path === "/ae-data/childcare" ? await childcareFor(env, place) : path === "/ae-data/food" ? await foodFor(env, place) : path === "/ae-data/brownfield" ? await brownfieldFor(env, place) : path === "/ae-data/countryside" ? await countrysideFor(env, place) : path === "/ae-data/ev" ? await evFor(env, place) : await schoolsFor(env, place);
    return json(v, 200, v.none ? 600 : v.pending ? 60 : 21600);
  }
  if (path === "/ae-data/brownfield/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await brownfieldForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none ? 3600 : v.pending ? 60 : 21600);
  }
  if (path === "/ae-data/flood/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await floodForStreet(env, d, info.name, info.postcodes);
    return json(v, 200, v.none ? 600 : 1800);
  }
  if (path === "/ae-data/planning/street" || path === "/ae-data/transport/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = path === "/ae-data/planning/street" ? await planningForStreet(env, d, s, info.name, info.postcodes) : await transportForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 21600);
  }
  if (path === "/ae-data/places/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await placesForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 21600);
  }
  if (path === "/ae-data/noise/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await noiseForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 86400);
  }
  if (path === "/ae-data/surface/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await surfaceForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 86400);
  }
  if (path === "/ae-data/countryside/street" || path === "/ae-data/tenure/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    if (path === "/ae-data/tenure/street") {
      const v2 = await tenureForStreet(env, d, s);
      return json(v2, 200, v2.none ? 3600 : 21600);
    }
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await countrysideForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 86400);
  }
  if (path === "/ae-data/sqf/street" || path === "/ae-data/hmo/street") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    if (!await allowance(request, "pdst", 80)) return json({ none: true, why: "limit" }, 429);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = path === "/ae-data/sqf/street" ? await sqfForStreet(env, d, s, info.name, info.postcodes) : await hmoForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none ? 3600 : v.pending ? 600 : 21600);
  }
  if (path === "/ae-data/ctax/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await ctaxForStreet(env, d, s, info.name, info.postcodes);
    if (v.none || v.pending) {
      const la = await councilCtax(env, d, s, info.postcodes);
      if (la) return json(Object.assign({}, v, { name: info.name, la }), 200, v.pending ? 600 : 21600);
    }
    return json(v, 200, v.none || v.pending ? 600 : 21600);
  }
  if (path === "/ae-data/ctax/home") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "ctax", 10)) return json({ none: true, why: "limit" }, 429);
    return json(await ctaxForHome(env, q("pc"), q("a")));
  }
  if (path === "/ae-data/comrents") {
    const v = await commercialRents(env);
    return json(v, 200, v.none ? 600 : v.pending ? 60 : 21600);
  }
  if (path === "/ae-data/newhomes") {
    const v = await newHomes(env);
    return json(v, 200, v.none ? 600 : v.pending ? 15 : 21600);
  }
  if (path === "/ae-data/reviews") {
    const v = await googleReviews(env);
    return json(v, 200, v.none ? 3600 : 21600);
  }
  if (path === "/ae-data/transport") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const v = await transportForPlace(env, place);
    return json(v, 200, v.none ? 600 : 21600);
  }
  return json({ error: "notfound" }, 404);
}
var index_default = {
  async fetch(request, env, ctx) {
    try {
      return await handle(request, env, ctx);
    } catch (e) {
      return json({ error: "server" }, 500);
    }
  }
};
export {
  INTERNAL_HOST,
  PARTS,
  bookUrl,
  index_default as default,
  partsOn
};
