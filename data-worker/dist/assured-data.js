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
  const day2 = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (!cache) return true;
  const key = new Request("https://assuredestates.co.uk/__ad/limit/" + bucket + "/" + day2 + "/" + encodeURIComponent(ip));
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
function fillFrame(frame, { path, title: title2, desc, crumbs, main, ld }) {
  const a = frame.indexOf("<main"), b = frame.indexOf("</main>");
  if (a < 0 || b < a || frame.indexOf("<main", a + 5) !== -1) return null;
  let head = frame.slice(0, a);
  const url = SITE_URL + path;
  head = head.replace(/<title>[\s\S]*?<\/title>/, "<title>" + esc(title2) + "</title>").replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(desc) + '">').replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + url + '">').replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + esc(title2) + '">').replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + esc(desc) + '">').replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + url + '">').replace(/<meta name="twitter:title" content="[^"]*">/, '<meta name="twitter:title" content="' + esc(title2) + '">').replace(/<meta name="twitter:description" content="[^"]*">/, '<meta name="twitter:description" content="' + esc(desc) + '">');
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
async function withResults(env, list, fetchImpl) {
  const res = await dataJson(env, "area/results.json", fetchImpl);
  if (!res || !res.r) return null;
  let n = 0;
  for (const s of list) {
    const x = res.r[String(s.u)];
    if (x) {
      s.x = x;
      n++;
    }
  }
  return n ? { ks4: res.ks4 ? res.ks4.y : "", ks2: res.ks2 ? res.ks2.y : "" } : null;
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
  const ry = await withResults(env, list, fetchImpl);
  return Object.assign({ name: place.name, n: all.length, counts, schools: list }, ry ? { ry } : {});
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
var PAGE_CACHE_V = "7";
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
  const same2 = (x) => sorted.filter((y) => y.v.toFixed(1) === x.v.toFixed(1)).map((y) => y.n).sort();
  const listed = (ns) => "<b>" + (ns.length > 1 ? ns.slice(0, -1).map(esc).join(", ") + " and " + esc(ns[ns.length - 1]) : esc(ns[0])) + "</b>";
  const best = sorted[0], worst = sorted[sorted.length - 1];
  h += "<p>Cleanest: " + listed(same2(best)) + " (" + best.v.toFixed(1) + "). Highest: " + listed(same2(worst)) + " (" + worst.v.toFixed(1) + "). Lower is better.</p>";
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
  h += "<div data-ae-bb-tool></div>";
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
    h += '<p class="tp-src">Average quoting rents from current adverts near each town centre, per square foot a year, before service charges and business rates. A figure needs at least five adverts. Refreshed monthly.</p>';
  } else {
    h += "<p>The latest figures are being gathered. Please check back shortly.</p>";
  }
  h += '<div class="tp-note"><h3>Selling or buying commercial property?</h3><p>See <a href="/commercial">commercial property for sale</a>, how we <a href="/how-we-market-commercial">market commercial property</a>, or <a href="/auctions/commercial">sell commercial property at auction</a>.</p></div>';
  return h;
}
function planMain() {
  let h = '<p class="lede">See the planning applications made near any home in Staffordshire and the Midlands over the last two years, and what the council decided. Type a postcode to see the ten nearest within a quarter of a mile.</p>';
  h += "<div data-ae-plan-tool><noscript><p>This tool needs JavaScript. You can also search your council's planning website.</p></noscript></div>";
  h += "<h2>Why check planning applications nearby?</h2>";
  h += "<p><b>Buying?</b> A plan for new homes, a shop or a big extension next door can change a street. It is worth knowing before you make an offer, and your solicitor's local search usually covers only the home you are buying, not the plans next door.</p>";
  h += "<p><b>Selling or improving?</b> What your neighbours were allowed to build is a good guide to what the council might accept from you. If similar extensions were approved on your street, buyers will see the same potential in your home.</p>";
  h += "<h2>What the results show</h2>";
  h += "<p>For each application: what was asked for, the address, when it was made, whether the council approved or refused it (or is still deciding), how far away it is, and a link to the full application on the council's planning website, where you can read the drawings and any comments.</p>";
  h += "<h2>Do I need planning permission?</h2>";
  h += `<p>Many smaller changes to a house, such as some single-storey rear extensions, loft conversions and porches, can be built without a planning application under what are called permitted development rights. Those rights are narrower in conservation areas and where the council has an Article 4 direction, and flats and maisonettes do not have them. The government's <a href="https://www.planningportal.co.uk/permission" target="_blank" rel="noopener">Planning Portal</a> explains what needs permission. If in doubt, ask your council before you start.</p>`;
  h += '<p>Each of our <a href="/market-reports">street pages</a> also shows conservation areas, listed buildings and Article 4 directions for that street.</p>';
  h += `<p class="tp-src">Applications come from councils' planning registers and can take a few weeks to appear. Distances are in a straight line from the middle of the postcode. Always check the council's own website before you rely on an application.</p>`;
  return h;
}
var TOPICS = [
  {
    slug: "schools",
    name: "Schools and Ofsted results",
    blurb: "Every state secondary school in each town with its latest Ofsted result, and the primary schools on request.",
    title: "Schools and Ofsted Results in Staffordshire and the Midlands",
    h1: "Schools and Ofsted results",
    desc: "State secondary and primary schools in 24 towns across Staffordshire and the Midlands, with each school's latest Ofsted result. Updated monthly."
  },
  {
    slug: "gps-and-dentists",
    part: "nhs",
    name: "GPs and dentists",
    blurb: "The nearest GP practices and NHS dentists to each town centre, and how many are within two miles.",
    title: "GPs and Dentists in Staffordshire and the Midlands",
    h1: "GPs and NHS dentists by town",
    desc: "The nearest GP practices and NHS dental practices to the centre of 24 towns across Staffordshire and the Midlands, with distances. NHS data, updated monthly."
  },
  {
    slug: "stations",
    name: "Train and tram stations",
    blurb: "The nearest train stations and tram stops to each town centre, with distances.",
    title: "Train Stations Near Towns in Staffordshire and the Midlands",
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
    title: "Census 2021 Town Profiles for Staffordshire and the Midlands",
    h1: "Who lives here: Census 2021 town profiles",
    desc: "Population, median age, homes by type, owning and renting, qualifications and travel to work for 24 towns across Staffordshire and the Midlands. ONS Census 2021."
  },
  {
    slug: "council-tax",
    name: "Council tax by council",
    blurb: "This year's council tax for every band, A to H, in each council area we cover.",
    title: "Council Tax Bands and Charges in Staffordshire and the Midlands",
    h1: "Council tax by council area",
    desc: "This year's council tax for every band, A to H, in 29 council areas across Staffordshire, the West Midlands, Warwickshire, Worcestershire and Shropshire."
  },
  {
    slug: "air-quality",
    name: "Air quality",
    blurb: "Fine-particle pollution for every council area we cover, against England.",
    title: "Air Quality by Council in Staffordshire and the Midlands",
    h1: "Air quality by council area",
    desc: "Fine-particle pollution (PM2.5) for 29 council areas across Staffordshire, the West Midlands, Warwickshire, Worcestershire and Shropshire."
  },
  {
    slug: "broadband-and-mobile",
    part: "connect",
    name: "Broadband and mobile signal",
    blurb: "Full fibre, gigabit and superfast broadband, and 4G and 5G signal, in each council area we cover.",
    title: "Broadband and Mobile Signal in Staffordshire and the Midlands",
    h1: "Broadband and mobile signal by council area",
    desc: "How many homes can get full fibre, gigabit and superfast broadband, and 4G and 5G signal, in 29 council areas across Staffordshire and the Midlands. Ofcom figures."
  },
  {
    slug: "planning-applications",
    part: "planapps",
    name: "Planning applications near you",
    blurb: "The ten nearest planning applications to any postcode we cover, from the last two years, and what the council decided.",
    title: "Planning Applications Near Me: Staffordshire and the Midlands",
    h1: "Planning applications near you",
    desc: "Type a postcode to see the nearest planning applications from the last two years, what was asked for and what the council decided, across Staffordshire and the Midlands."
  },
  {
    slug: "mortgage-rates",
    name: "Mortgage rates today",
    blurb: "The Bank of England base rate and typical fixed and variable mortgage rates.",
    title: "Mortgage Rates Today and the Bank of England Base Rate",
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
var HUB_STYLE = `<style>
.tpx-hero{position:relative;overflow:hidden;border-radius:18px;background:#23262B;color:#fff;margin:6px 0 30px;isolation:isolate}
.tpx-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.42;z-index:-2}
.tpx-hero:after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,rgba(35,38,43,.96) 0%,rgba(35,38,43,.82) 45%,rgba(35,38,43,.35) 100%)}
.tpx-in{padding:46px 48px 38px;max-width:1040px}
.tpx-eye{margin:0 0 10px;font-size:13px!important;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#F47B20!important}
.tpx-hero h1{margin:0;color:#fff!important;font-family:"Fraunces",Georgia,serif!important;font-size:54px;line-height:1.05;font-weight:500}
.tpx-sub{margin:14px 0 0;max-width:640px;font-size:18px!important;line-height:1.55;color:rgba(255,255,255,.88)!important}
.tpx-nums{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;list-style:none;margin:30px 0 0;padding:0;max-width:900px}
.tpx-nums li{border-top:3px solid #F47B20;padding-top:12px;margin:0}
.tpx-nums b{display:block;font-family:"Fraunces",Georgia,serif!important;font-size:36px;line-height:1.05;font-weight:500;color:#fff}
.tpx-nums span{display:block;margin-top:6px;font-size:13.5px;line-height:1.4;color:rgba(255,255,255,.78)}
.tpx-jump{display:flex;flex-wrap:wrap;gap:8px;margin:28px 0 0}
.tpx-jump a{padding:8px 14px;border:1px solid rgba(255,255,255,.35);border-radius:999px;font-size:14px;line-height:1.2;color:#fff!important;text-decoration:none!important;background:rgba(255,255,255,.06);transition:background .15s,border-color .15s}
.tpx-jump a:hover{background:#F47B20;border-color:#F47B20}
.tp .lede{font-size:17px}
.tpx-theme{margin:44px 0 0;scroll-margin-top:110px}
.tpx-theme:first-of-type{margin-top:30px}
.tpx-th{display:flex;gap:16px;align-items:flex-start;margin:0 0 18px}
.tpx-th>span{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#FFF1E4;color:#B4500B;font-weight:700;font-size:15px}
.tpx-th h2{margin:2px 0 4px;font-size:27px;line-height:1.2}
.tpx-th p{margin:0;font-size:15.5px;color:#5b5f66;max-width:620px}
.tpx{max-width:none}
.tpx .lede{max-width:760px}
.tpx-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.tpx-grid.n2{grid-template-columns:repeat(2,minmax(0,1fr))}
@media (max-width:1060px){.tpx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.tpx-grid,.tpx-grid.n2{grid-template-columns:1fr}}
.tpx-cta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px 32px;margin:56px 0 10px;padding:30px 34px;border-radius:18px;background:#FFF1E4}
.tpx-cta h2{margin:0 0 6px;font-size:28px}.tpx-cta p{margin:0;max-width:560px;font-size:15.5px;color:#4f535a}
.tpx-cta-b{display:flex;flex-wrap:wrap;gap:10px}
.tpx-cta-b a{display:inline-block;padding:13px 20px;border-radius:10px;font-weight:600;font-size:15px;text-decoration:none!important;line-height:1.2}
.tpx-go{background:#F47B20;color:#23262B!important}.tpx-go:hover{background:#E8690F}
.tpx-call{background:#fff;color:#23262B!important;border:1px solid #23262B}.tpx-call:hover{background:#23262B;color:#fff!important}
.tpx-wa{background:#25D366;color:#0b2e17!important}.tpx-wa:hover{background:#1ebe5a}
@media (max-width:560px){.tpx-cta{padding:24px 20px}.tpx-cta-b a{flex:1 1 100%;text-align:center}}
.tpx-card{display:flex;flex-direction:column;border:1px solid #E7E1D8;border-radius:16px;overflow:hidden;background:#fff;color:#23262B!important;text-decoration:none!important;transition:transform .18s,box-shadow .18s,border-color .18s}
.tpx-card:hover{transform:translateY(-3px);border-color:#F47B20;box-shadow:0 14px 30px -18px rgba(35,38,43,.45)}
.tpx-stat{background:#FBF7F2;padding:20px 22px 18px;border-bottom:1px solid #EFE7DC;min-height:96px}
.tpx-stat>b{display:block;font-family:"Fraunces",Georgia,serif!important;font-size:42px;line-height:1;font-weight:500;color:#B4500B;letter-spacing:-.01em}
.tpx-stat>span{display:block;margin-top:8px;font-size:14px;line-height:1.45;color:#4f535a}
.tpx-body{display:flex;flex-direction:column;flex:1;padding:18px 22px 20px}
.tpx-body h3{margin:0 0 6px;font-size:19px;line-height:1.25}
.tpx-body p{margin:0 0 14px;font-size:14.5px;line-height:1.55;color:#4f535a}
.tpx-body em{margin-top:auto;font-style:normal;font-weight:600;font-size:14.5px;color:#B4500B}
.tpx-body em:after{content:" \\2192";display:inline-block;transition:transform .18s}
.tpx-card:hover em:after{transform:translateX(4px)}
.tpx-bars{display:grid;gap:7px;margin:14px 0 0}
.tpx-b{display:grid;grid-template-columns:minmax(84px,42%) 1fr auto;align-items:center;gap:10px;font-size:13px;line-height:1.25;color:#4f535a}
.tpx-b span{overflow-wrap:anywhere}
.tpx-b i{display:block;height:8px;border-radius:4px;background:#EADFD2;overflow:hidden}
.tpx-b s{display:block;height:100%;border-radius:4px;background:#F47B20;text-decoration:none}
.tpx-b.ref s{background:#9AA0A6}
.tpx-b b{font-weight:600;color:#23262B;min-width:30px;text-align:right}
.tpx-cap{margin:14px 0 0!important;font-size:12px!important;letter-spacing:.06em;text-transform:uppercase;color:#7a7e85!important}
.tpx-cap+.tpx-bars{margin-top:8px}
.tpx-split{display:block;height:10px;border-radius:5px;background:#23262B;overflow:hidden;margin:16px 0 0}
.tpx-split s{display:block;height:100%;background:#F47B20;text-decoration:none}
.tpx-key{margin:8px 0 0!important;font-size:13px!important;color:#4f535a!important}
.tpx-key span{display:inline-block;width:10px;height:10px;border-radius:3px;margin:0 6px 0 14px;vertical-align:-1px}
.tpx-key span:first-child{margin-left:0}.tpx-key .a{background:#F47B20}.tpx-key .b{background:#23262B}
.tpx-range{position:relative;margin:18px 0 0;padding-top:16px}
.tpx-range i{position:absolute;top:0;left:0;right:0;height:8px;border-radius:4px;background:linear-gradient(90deg,#F47B20,#23262B)}
.tpx-range span{display:inline-block;font-weight:600;font-size:14px;color:#23262B}
.tpx-range span.h{float:right;text-align:right}
.tpx-range small{display:block;font-weight:400;font-size:12.5px;color:#6a6e75}
.tpx-dots{display:flex;flex-wrap:wrap;gap:5px;margin:16px 0 0;max-width:240px}
.tpx-dots i{width:12px;height:12px;border-radius:50%;background:#E4DACD}
.tpx-dots i.on{background:#F47B20}
.tpx-mini{list-style:none;margin:14px 0 0;padding:0}
.tpx-mini li{display:flex;justify-content:space-between;gap:12px;margin:0;padding:6px 0;border-top:1px solid #EADFD2;font-size:13.5px;color:#4f535a}
.tpx-mini b{color:#23262B}
@media (max-width:900px){.tpx-in{padding:34px 28px 30px}.tpx-hero h1{font-size:44px}.tpx-nums{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.tpx-hero{border-radius:14px;margin-bottom:22px}.tpx-hero:after{background:linear-gradient(180deg,rgba(35,38,43,.62),rgba(35,38,43,.92))}.tpx-in{padding:28px 20px 24px}.tpx-hero h1{font-size:36px}.tpx-sub{font-size:16px!important}
.tpx-nums{gap:16px 14px;margin-top:22px}.tpx-nums b{font-size:28px}.tpx-nums span{font-size:12.5px}.tpx-jump{margin-top:22px}.tpx-jump a{font-size:13px;padding:7px 12px}
.tpx-th{gap:12px}.tpx-th>span{width:36px;height:36px;font-size:13px}.tpx-th h2{font-size:22px}.tpx-theme{margin-top:36px}.tpx-stat>b{font-size:36px}}
</style>`;
function side(current, topics = TOPICS) {
  const others = topics.filter((t) => t.slug !== current);
  return '<aside class="side"><div class="box"><h3>Thinking of moving?</h3><p>Book a free valuation visit. We send a written valuation within 72 hours, for estate agency and auction.</p><a class="btn block" href="/book-a-valuation">Book a valuation</a></div><div class="box"><h3>Talk to us</h3><p>Call <a href="tel:+441218150208">0121 815 0208</a> or message us on <a href="https://wa.me/441218150208">WhatsApp</a>.</p></div>' + (current ? '<div class="box tp-side"><h3>More local facts</h3><ul><li><a href="' + TOPIC_ROOT + '">All local facts</a></li>' + others.map((t) => '<li><a href="' + TOPIC_ROOT + "/" + t.slug + '">' + esc(t.name) + "</a></li>").join("") + '<li><a href="/market-reports">House prices by town</a></li></ul></div>' : "") + "</aside>";
}
function shell(crumbs, h1, body, current, topics = TOPICS, top = "") {
  const cr = '<a href="/">Home</a>' + crumbs.map(([n, p], i) => "<span>/</span>" + (i < crumbs.length - 1 ? '<a href="' + p + '">' + esc(n) + "</a>" : esc(n))).join("");
  if (top) return '<main tabindex="-1" id="po2-main"><div class="wrap"> <div class="crumbs">' + cr + "</div> " + top + '<article class="tp tpx">' + body + HUB_CTA_BAND + "</article></div>" + STYLE + HUB_STYLE + "</main>";
  return '<main tabindex="-1" id="po2-main"><div class="wrap"> <div class="crumbs">' + cr + '</div> <div class="layout"><article class="tp">' + (h1 ? "<h1>" + esc(h1) + "</h1>" : "") + body + "</article> " + side(current, topics) + "</div></div>" + STYLE + "</main>";
}
var HUB_THEMES = [
  { id: "schools-and-health", name: "Schools and health", sub: "Where the children would go to school, and the nearest doctors and dentists.", slugs: ["schools", "gps-and-dentists"] },
  { id: "getting-around", name: "Getting around and staying connected", sub: "Trains and trams for the commute, and the broadband and signal for working from home.", slugs: ["stations", "broadband-and-mobile"] },
  { id: "safety-and-environment", name: "Safety and environment", sub: "Crime near each town centre and the air you would breathe.", slugs: ["crime", "air-quality"] },
  { id: "money", name: "Money and running costs", sub: "What a home costs to buy, borrow for and run.", slugs: ["council-tax", "mortgage-rates", "house-prices"] },
  { id: "people-and-plans", name: "People, plans and business", sub: "Who lives here, what is being built nearby, and what shops and offices rent for.", slugs: ["census", "planning-applications", "commercial-rents"] }
];
var HUB_CTA = { schools: "See every school", "gps-and-dentists": "Find a GP or dentist", stations: "See the stations", crime: "Compare the towns", "air-quality": "See every council", "broadband-and-mobile": "Check broadband", "council-tax": "See every band", "mortgage-rates": "See today's rates", "house-prices": "See house prices", census: "Meet the towns", "planning-applications": "Check a postcode", "commercial-rents": "See the rents" };
var HUB_CTA_BAND = '<section class="tpx-cta"><div><h2>Thinking of moving?</h2><p>Get a free valuation by video call, a home visit or an instant estimate. We send a written valuation within 72 hours, for estate agency and auction.</p></div><div class="tpx-cta-b"><a class="tpx-go" href="/valuation">Get a free valuation</a><a class="tpx-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="tpx-wa" href="https://wa.me/441218150208">WhatsApp us</a></div></section>';
var HUB_PHOTO = "https://images.unsplash.com/photo-1776163656904-d71d1d6aea61";
var HOUSE_PRICES = { slug: "house-prices", href: "/market-reports", name: "House prices", blurb: "Sold prices, trends and the busiest streets for every town and postcode we cover. Each street page also shows energy ratings, flood risk, council tax and planning nearby." };
var bar = (label, v, max, val, cls) => '<div class="tpx-b' + (cls ? " " + cls : "") + '"><span>' + esc(label) + '</span><i><s style="width:' + Math.max(3, Math.min(100, Math.round(v / max * 100))) + '%"></s></i><b>' + esc(val) + "</b></div>";
function hubFigures(d) {
  const f = {}, top = [];
  const { sch, towns, rates, ct, census, connect, air } = d;
  if (sch && sch.towns) {
    const pri = sch.total ? sch.total.primary : sch.towns.reduce((n, t) => n + t.count.primary, 0);
    const sec = sch.total ? sch.total.secondary : sch.towns.reduce((n, t) => n + t.count.secondary, 0);
    const all = pri + sec;
    f.schools = {
      big: n0(all),
      small: "state schools in " + sch.towns.length + " towns",
      viz: '<div class="tpx-split" role="img" aria-label="' + n0(pri) + " primary and " + n0(sec) + ' secondary"><s style="width:' + Math.round(pri / all * 100) + '%"></s></div><p class="tpx-key"><span class="a"></span>' + n0(pri) + ' primary <span class="b"></span>' + n0(sec) + " secondary</p>"
    };
    top.push([n0(all), "state schools with their Ofsted results"]);
  }
  if (towns && towns.towns && towns.towns.length) {
    top.push([String(towns.towns.length), "towns compared side by side"]);
    f["gps-and-dentists"] = { big: "2 miles", small: "GPs and NHS dentists near each of " + towns.towns.length + " town centres" };
    const st = towns.towns.filter((t) => t.railN != null).sort((a, b) => b.railN - a.railN);
    if (st.length) {
      const max = st[0].railN;
      f.stations = {
        big: String(max),
        small: "train stations within 4 miles of " + st[0].name + " centre",
        viz: '<div class="tpx-bars">' + st.slice(0, 4).map((t) => bar(t.name, t.railN, max, String(t.railN))).join("") + "</div>"
      };
    }
    const cats = {};
    let n = 0, prev = 0, has = 0;
    for (const t of towns.towns) if (t.crime) {
      has++;
      n += t.crime.n;
      prev += t.crime.prev || 0;
      for (const [c, k] of t.crime.cats || []) cats[c] = (cats[c] || 0) + k;
    }
    if (has) {
      const top3 = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 3), tot = Object.values(cats).reduce((a, b) => a + b, 0) || 1;
      f.crime = {
        big: "1 mile",
        small: "around " + has + " town centres, against a year earlier",
        viz: '<p class="tpx-cap">Most common across all the towns</p><div class="tpx-bars">' + top3.map(([c, k]) => bar(c, k, top3[0][1], Math.round(k / tot * 100) + "%")).join("") + "</div>"
      };
    }
  }
  if (ct && ct.la) {
    const rows = [];
    for (const [, names] of AIR_COUNCILS) for (const nm of names) if (ct.la[nm]) rows.push({ n: nm, d: ct.la[nm].b[3] });
    rows.sort((a, b) => a.d - b.d);
    if (rows.length) {
      const lo = rows[0], hi = rows[rows.length - 1];
      f["council-tax"] = {
        big: gbp(lo.d),
        small: "lowest Band D bill, in " + lo.n + ", " + ct.year,
        viz: '<div class="tpx-range"><i></i><span class="l">' + esc(gbp(lo.d)) + "<small>" + esc(lo.n) + '</small></span><span class="h">' + esc(gbp(hi.d)) + "<small>" + esc(hi.n) + "</small></span></div>"
      };
      top.push([String(Object.keys(ct.la).length), "council areas, every band A to H"]);
    }
  }
  if (rates && rates.bank) {
    const fx = [["2-year fixed", rates.fix2], ["5-year fixed", rates.fix5]].filter(([, x]) => x && isFinite(x.rate));
    f["mortgage-rates"] = {
      big: pct(rates.bank.rate),
      small: "Bank of England base rate",
      viz: fx.length ? '<ul class="tpx-mini">' + fx.map(([l, x]) => "<li><span>Typical " + l + "</span><b>" + pct(x.rate) + "</b></li>").join("") + "</ul>" : ""
    };
    top.push([pct(rates.bank.rate), "Bank of England base rate today"]);
  }
  if (connect && connect.la && connect.england) {
    const rows = [];
    for (const [, names] of AIR_COUNCILS) for (const nm of names) {
      const v = Object.values(connect.la).find((x) => x.n === nm);
      if (v && isFinite(v.ff)) rows.push(v);
    }
    rows.sort((a, b) => b.ff - a.ff);
    if (rows.length) f["broadband-and-mobile"] = {
      big: pcs(rows[0].ff),
      small: "of homes can get full fibre in " + rows[0].n + ", our best connected council",
      viz: '<div class="tpx-bars">' + bar(rows[0].n, rows[0].ff, 100, pcs(rows[0].ff)) + bar("England", connect.england.ff, 100, pcs(connect.england.ff), "ref") + "</div>"
    };
  }
  if (air && air.la && air.england) {
    const byName = {};
    for (const v of Object.values(air.la)) byName[v.n] = v;
    const vals = [];
    for (const [, names] of AIR_COUNCILS) for (const nm of names) if (byName[nm] && isFinite(byName[nm].v)) vals.push(byName[nm].v);
    const eng = air.england.v, below = vals.filter((v) => Math.round((v - eng) * 10) / 10 <= -0.2).length;
    if (vals.length) f["air-quality"] = {
      big: below + " of " + vals.length,
      small: "council areas have cleaner air than England as a whole",
      viz: '<div class="tpx-dots" role="img" aria-label="' + below + " of " + vals.length + ' council areas">' + vals.map((v, i) => "<i" + (i < below ? ' class="on"' : "") + "></i>").join("") + "</div>"
    };
  }
  if (census && census.towns && census.eng) {
    const ts = Object.values(census.towns).filter((t) => t.ten).map((t) => ({ n: t.name || t.bua, own: t.ten.out + t.ten.mort })).sort((a, b) => b.own - a.own);
    const e = census.eng.ten ? census.eng.ten.out + census.eng.ten.mort : null;
    if (ts.length) f.census = {
      big: Math.round(ts[0].own) + "%",
      small: "of households own their home in " + ts[0].n + ", the highest of our towns",
      viz: '<div class="tpx-bars">' + bar(ts[0].n, ts[0].own, 100, Math.round(ts[0].own) + "%") + (e ? bar("England", e, 100, Math.round(e) + "%", "ref") : "") + "</div>"
    };
  }
  f["planning-applications"] = { big: "10", small: "nearest planning applications to any postcode, with the council's decision" };
  f["commercial-rents"] = { big: "8 towns", small: "asking rents for offices, shops and industrial units" };
  f["house-prices"] = { big: "Every street", small: "sold prices and trends for each town and postcode we cover" };
  return { f, top: top.slice(0, 4) };
}
function hubCard(t, fig) {
  const href = t.href || TOPIC_ROOT + "/" + t.slug;
  return '<a class="tpx-card" href="' + href + '"><div class="tpx-stat">' + (fig ? (fig.big ? "<b>" + esc(fig.big) + "</b>" : "") + "<span>" + esc(fig.small) + "</span>" + (fig.viz || "") : "") + '</div><div class="tpx-body"><h3>' + esc(t.name) + "</h3><p>" + esc(t.blurb) + "</p><em>" + esc(HUB_CTA[t.slug] || "Find out more") + "</em></div></a>";
}
function hubTop(top, themes) {
  return '<section class="tpx-hero" aria-labelledby="tpx-h1"><img src="' + HUB_PHOTO + '?w=1600&h=640&q=60&auto=format&fit=crop" srcset="' + HUB_PHOTO + "?w=900&h=700&q=60&auto=format&fit=crop 900w, " + HUB_PHOTO + '?w=1600&h=640&q=60&auto=format&fit=crop 1600w" sizes="100vw" alt="" width="1600" height="640" fetchpriority="high"><div class="tpx-in"><p class="tpx-eye">Staffordshire and the Midlands</p><h1 id="tpx-h1">Local area facts</h1><p class="tpx-sub">Schools, stations, crime, broadband, council tax and more for every town we cover. Taken from official figures and kept up to date automatically.</p>' + (top.length ? '<ul class="tpx-nums">' + top.map(([b, s]) => "<li><b>" + esc(b) + "</b><span>" + esc(s) + "</span></li>").join("") + "</ul>" : "") + '<nav class="tpx-jump" aria-label="Jump to a theme">' + themes.map((th) => '<a href="#' + th.id + '">' + esc(th.name) + "</a>").join("") + "</nav></div></section>";
}
function hubMain(facts, topics = TOPICS, figs = { f: {}, top: [] }) {
  const by = {};
  for (const t of topics) by[t.slug] = t;
  by["house-prices"] = HOUSE_PRICES;
  const fig = (slug) => figs.f[slug] || (facts[slug] ? { big: "", small: facts[slug] } : null);
  let h = '<p class="lede">Pick a theme below, or start with a postcode to see flood risk, schools and crime for one street.</p>';
  let i = 0;
  for (const th of HUB_THEMES) {
    const cards = th.slugs.filter((s) => by[s]);
    if (!cards.length) continue;
    i++;
    h += '<section class="tpx-theme" id="' + th.id + '"><div class="tpx-th"><span>' + String(i).padStart(2, "0") + "</span><div><h2>" + esc(th.name) + "</h2><p>" + esc(th.sub) + '</p></div></div><div class="tpx-grid' + (cards.length === 2 ? " n2" : "") + '">' + cards.map((s) => hubCard(by[s], fig(s))).join("") + "</div></section>";
  }
  const placed = new Set(HUB_THEMES.flatMap((th) => th.slugs));
  const rest = topics.filter((t) => !placed.has(t.slug));
  if (rest.length) h += '<section class="tpx-theme"><div class="tpx-grid">' + rest.map((t) => hubCard(t, fig(t.slug))).join("") + "</div></section>";
  return h;
}
async function topicPage(env, ctx, path, fetchImpl) {
  const slug = path === TOPIC_ROOT ? "" : path.slice(TOPIC_ROOT.length + 1);
  const topic = shownTopics(env).find((t) => t.slug === slug);
  if (slug && !topic) return null;
  let body = "", crumbs, title2, desc, h1, figs = null, hubTopHtml = "";
  if (!slug) {
    const [sch, towns, rates, ct, census, connect, air] = await Promise.all([dataJson(env, "topics/schools.json", fetchImpl), dataJson(env, "topics/towns.json", fetchImpl), getRates(env, ctx), dataJson(env, "topics/ctax.json", fetchImpl), dataJson(env, "area/census.json", fetchImpl), dataJson(env, "area/connect.json", fetchImpl), dataJson(env, "area/air.json", fetchImpl)]);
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
    title2 = "Local Area Facts for Staffordshire and the Midlands";
    desc = "Schools and Ofsted results, stations, crime, council tax, air quality, mortgage rates and commercial rents for the towns we cover across Staffordshire and the Midlands.";
    h1 = "Local area facts";
    crumbs = [["Local area facts", TOPIC_ROOT]];
    facts["broadband-and-mobile"] = "29 council areas";
    facts["planning-applications"] = "Any postcode we cover";
    if (towns) {
      facts["gps-and-dentists"] = towns.towns.length + " towns";
      facts.census = towns.towns.length + " towns";
    }
    const shown = shownTopics(env), on = new Set(shown.map((t) => t.slug));
    figs = hubFigures({ sch, towns, rates, ct, census: on.has("census") ? census : null, connect: on.has("broadband-and-mobile") ? connect : null, air });
    body = hubMain(facts, shown, figs);
    hubTopHtml = hubTop(figs.top, HUB_THEMES.filter((th) => th.slugs.some((s2) => s2 === "house-prices" || on.has(s2))));
  } else {
    title2 = topic.title;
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
    } else if (slug === "planning-applications") {
      body = planMain();
    }
  }
  return { status: 200, title: title2, desc, crumbs, main: shell(crumbs, slug ? h1 : "", body, slug, shownTopics(env), hubTopHtml), path };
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

// src/copy-guard.js
var copy_guard_default = '/* Assured Estates: copy guard. If these pages are shown on any other website, tell visitors and link back. */\n(function(){try{var h=location.hostname;if(!h||/(^|\\.)assuredestates\\.co\\.uk$/.test(h)||/^(localhost|127\\.0\\.0\\.1)$/.test(h)||/\\.workers\\.dev$/.test(h))return;var go=function(){if(document.getElementById("ae-copy-guard"))return;var b=document.createElement("div");b.id="ae-copy-guard";b.setAttribute("role","alert");b.style.cssText="position:fixed;left:0;right:0;top:0;z-index:2147483647;background:#F47B20;color:#17191D;font:600 16px/1.45 system-ui,-apple-system,sans-serif;padding:14px 18px;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.25)";b.appendChild(document.createTextNode("This is an unauthorised copy of the Assured Estates website. The real site is "));var a=document.createElement("a");a.href="https://assuredestates.co.uk"+location.pathname;a.textContent="assuredestates.co.uk";a.style.cssText="color:#17191D;text-decoration:underline";b.appendChild(a);b.appendChild(document.createTextNode("."));document.body.appendChild(b)};if(document.body)go();else document.addEventListener("DOMContentLoaded",go)}catch(e){}})();\n';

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
      // Landlord tools (lettings pages): the page's own form fields and buttons (aec-) inside a soft box.
      ".ae-ltc{padding-top:8px}section.ae-ltc{margin:64px auto 0;padding:0 32px}",
      ".ae-ltc-in{background:#FBF7F2;border:1px solid #E2DDD6;padding:34px}",
      ".ae-ltc-in h2:not(#ae-x){margin:0 0 8px}.ae-ltc-in>p:not(#ae-x){margin:0 0 20px;max-width:660px}",
      ".ae-ltf{display:grid;grid-template-columns:1fr 1.6fr auto;gap:16px;align-items:end}.ae-ltf .aec-b{white-space:nowrap}",
      ".ae-ltf .aec-ff{position:relative}",
      "p.ae-ltm:not(#ae-x){margin:14px 0 0;color:#B3261E;font-weight:600}",
      ".ae-ltr{margin-top:24px;padding-top:24px;border-top:1px solid #E1D4C3;outline:0}p.ae-ltw:not(#ae-x){margin:0;color:#5C6067}",
      ".ae-ltg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}",
      ".ae-ltk{background:#fff;border:1px solid #E2DDD6;padding:18px 18px 14px;position:relative}",
      ".ae-ltk-h{font-size:12px;line-height:1.2;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#5C6067;margin:0 0 8px}",
      ".ae-ltk-v{font-family:Fraunces,Georgia,serif;font-size:26px;line-height:1.15;color:#23262B;margin:0 0 10px;padding-right:56px}",
      ".ae-ltk p:not(#ae-x){margin:0 0 8px;font-size:14.5px;line-height:1.5}",
      ".ae-ltb{position:absolute;top:16px;right:16px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800}",
      ".ae-ltb-c{background:#FBF7F2;color:#23262B;border:1px solid #E2DDD6}",
      ".ae-lhf{display:flex;gap:12px;align-items:end;flex-wrap:wrap;margin:14px 0 4px}.ae-lhf .aec-ff{flex:1 1 200px;max-width:260px}.ae-lhf .aec-b{white-space:nowrap}",
      ".ae-lhrow{display:flex;gap:24px;align-items:end;flex-wrap:wrap}.ae-lhrow .ae-lhf{margin:6px 0 4px}.ae-ltl .ae-lhs{flex:1 1 220px;max-width:300px;margin:6px 0 4px}.ae-ltl .ae-lhs select{width:100%}",
      ".ae-lhl{margin-top:12px}.ae-lhl p:not(#ae-x){margin:0 0 6px}",
      ".ae-area{margin:22px 0 8px;container-type:inline-size}.ae-area h3{margin:0 0 10px}.ae-acw .ae-acr h3{margin:18px 0 10px}.ae-area .ae-ltk p,.ae-acw .ae-ltk p{font-size:15px}.ae-area .ae-ltk-v,.ae-acw .ae-ltk-v{padding-right:0}",
      "@container (max-width:700px){.ae-area .ae-ltg{grid-template-columns:minmax(0,1fr)}}",
      ".ae-acf{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin:14px 0 6px}.ae-acf div{flex:0 1 280px}.ae-acf label{display:block;font-size:14px;font-weight:600;margin:0 0 6px}",
      ".ae-acf input{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px 12px;border:1px solid #C9C4BC;border-radius:8px;background:#fff;color:#23262B}",
      ".ae-acf button{font:inherit;font-size:16px;font-weight:600;padding:12px 22px;border:0;border-radius:8px;background:#F47B20;color:#23262B;cursor:pointer}.ae-acf button:hover{background:#E06A10}.ae-acf input:focus-visible,.ae-acf button:focus-visible{outline:3px solid #23262B;outline-offset:2px}",
      "@media(max-width:640px){.ae-acf div{flex-basis:100%}.ae-acf button{width:100%}}",
      ".ae-ic{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;background:#FFF1E4;color:#B4500B;flex:0 0 38px}",
      ".ae-bdg{display:inline-block;font-size:13px;font-weight:600;line-height:1.3;padding:4px 10px;border-radius:999px;white-space:normal}.ae-bdg-g{background:#E5F3EA;color:#1D6B3F}.ae-bdg-w{background:#FFF1D6;color:#8A5A00}.ae-bdg-b{background:#FBE3E1;color:#A1261B}.ae-bdg-n{background:#F1EEE9;color:#3A3E44}.ae-bdg-o{background:#FFF1E4;color:#B4500B}",
      ".ae-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:1px;background:#C9C4BC}.ae-dot-g{background:#2E8B57}.ae-dot-w{background:#D99A00}.ae-dot-b{background:#C0392B}",
      ".ae-vcg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1fr);gap:14px}.ae-area{container-type:inline-size}@container (max-width:700px){.ae-area .ae-vcg{grid-template-columns:minmax(0,1fr)}}@media (max-width:900px){.ae-vcg{grid-template-columns:minmax(0,1fr)}}",
      ".ae-vc{background:#fff;border:1px solid #E2DDD6;border-radius:14px;padding:18px}.ae-vc-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#5C6067;margin:0 0 10px}.ae-vc-h .ae-bdg{margin-left:auto;letter-spacing:0;text-transform:none}",
      ".ae-vc-big{font-family:Fraunces,Georgia,serif;font-size:34px;line-height:1.1;color:#23262B;margin:2px 0 2px}.ae-vc-big small{font-family:inherit;font-size:16px;color:#5C6067}.ae-vc-sub{font-size:14.5px;color:#5C6067;margin:0 0 12px}",
      ".ae-vc p:not(#ae-x){margin:0 0 8px;font-size:14.5px;line-height:1.5}.ae-vc p.ae-vc-k:not(#ae-x){font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#5C6067;margin:14px 0 6px}p.ae-vc-b:not(#ae-x){margin:4px 0 10px}",
      ".ae-mtr{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:6px 0 14px}.ae-mtr span{display:block;text-align:center}.ae-mtr i{display:block;height:10px;border-radius:5px;background:#EEE9E2}.ae-mtr em{display:block;font-style:normal;font-size:11.5px;white-space:nowrap;color:#5C6067;margin-top:5px}.ae-mtr .on em{color:#23262B;font-weight:700}.ae-mtr-g i{background:#2E8B57}.ae-mtr-w i{background:#D99A00}.ae-mtr-b i{background:#C0392B}",
      ".ae-sch{list-style:none;margin:0;padding:0}.ae-sch li{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:8px 0;border-top:1px solid #EEE9E2;font-size:14.5px;line-height:1.4}.ae-sch li:first-child{border-top:0}.ae-sch b{display:block;font-weight:600}.ae-sch-o{display:block;font-size:13px;color:#5C6067;margin-top:2px}.ae-sch-o a{color:inherit}.ae-sch .ae-bdg{flex:0 0 auto}",
      ".ae-hb-r{display:grid;grid-template-columns:minmax(0,46%) 1fr;gap:10px;align-items:center;margin:0 0 7px;font-size:13.5px}.ae-hb-l{color:#23262B;line-height:1.25}.ae-hb-t{display:flex;align-items:center;gap:8px}.ae-hb-t i{display:block;height:12px;background:#E06A10;border-radius:0 4px 4px 0}.ae-hb-t b{font-weight:600;color:#23262B}",
      ".ae-sold-top{display:flex;gap:14px;align-items:flex-start;margin:4px 0 6px}.ae-sold-top .ae-vc-sub{margin:2px 0 8px}.ae-pc{display:block;width:100%;height:auto;max-width:620px;margin:6px 0 12px;overflow:visible}.ae-pc-ax{stroke:#E2DDD6;stroke-width:1}.ae-pc-a{fill:#F47B20;opacity:.1}.ae-pc-l{fill:none;stroke:#E06A10;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.ae-pc-d{fill:#E06A10;stroke:#fff;stroke-width:2}.ae-pc-d:hover{r:7}.ae-pc-v{font-size:14px;font-weight:600;fill:#23262B}.ae-pc-y{font-size:12.5px;fill:#5C6067}",
      ".ae-rts{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:14px 0}.ae-rt{background:#fff;border:1px solid #E2DDD6;border-radius:14px;padding:16px}.ae-rt .ae-ic{margin:0 0 8px}.ae-rt-k{font-size:13px;font-weight:700;letter-spacing:.04em;color:#5C6067;margin:0 0 2px}",
      ".ae-rg{position:relative;height:10px;border-radius:5px;background:#EEE9E2;margin:10px 0 6px}.ae-rg-s{position:absolute;top:0;bottom:0;border-radius:5px;background:#F9C9A1}.ae-rg-d{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#E06A10;border:2px solid #fff;box-sizing:border-box}.ae-rg-l{font-size:13px;color:#5C6067}",
      ".ae-rv .ae-vc-h{margin-bottom:4px}",
      ".ae-invw{margin:28px auto}.ae-inv{display:flex;gap:18px;align-items:flex-start;text-align:left;background:#FBF7F2;border:1px solid #E2DDD6;border-radius:16px;padding:24px;max-width:960px;margin:0 auto}.ae-inv .ae-ic{width:48px;height:48px;flex-basis:48px}.ae-inv-b{flex:1;min-width:0}.ae-inv h2:not(#ae-x){margin:0 0 8px;padding:0;border:0}.ae-inv p:not(#ae-x){margin:0 0 14px;font-size:16px;line-height:1.55}",
      ".ae-invform{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px}.ae-invf label{display:block;font-size:14px;font-weight:600;margin:0 0 5px}.ae-invf input,.ae-invf select{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px 12px;border:1px solid #C9C4BC;border-radius:8px;background:#fff;color:#23262B}",
      ".ae-invhp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}.ae-inv p.ae-invc:not(#ae-x){grid-column:1/-1;font-size:13.5px;color:#5C6067;margin:2px 0 0}.ae-invform .ae-ts,.ae-invform .ae-ltm{grid-column:1/-1}.ae-invform button{grid-column:1/-1;justify-self:start;font:inherit;font-size:16px;font-weight:600;padding:13px 24px;border:0;border-radius:8px;background:#F47B20;color:#23262B;cursor:pointer}.ae-invform button:hover{background:#E06A10}.ae-invf input:focus-visible,.ae-invf select:focus-visible,.ae-invform button:focus-visible{outline:3px solid #23262B;outline-offset:2px}",
      ".ae-inv p.ae-invdone:not(#ae-x){font-size:16px;background:#fff;border:1px solid #E2DDD6;border-radius:10px;padding:14px 16px}",
      "@media(max-width:640px){.ae-inv{flex-direction:column;padding:18px}.ae-invform{grid-template-columns:minmax(0,1fr)}.ae-invform button{justify-self:stretch}}",
      ".ae-rv{text-align:left;max-width:640px;margin:16px auto 4px;padding:16px 18px;background:#fff;border:1px solid #E2DDD6;border-radius:10px}.ae-rv h4{margin:0 0 6px;font-size:17px}.ae-rv p:not(#ae-x){margin:0 0 8px;font-size:15px;line-height:1.5}.ae-rv p.ae-rv-big:not(#ae-x){font-family:Fraunces,Georgia,serif;font-size:24px;margin:4px 0 10px}.ae-rv-big span{font-family:inherit;font-size:16px;color:#5C6067}",
      "@media(max-width:640px){.ae-lhf .aec-ff,.ae-ltl .ae-lhs{max-width:none;flex-basis:100%}.ae-lhf .aec-b{width:100%}}",
      "@media (max-width:900px){.ae-ltf{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.ae-ltf .aec-b{grid-column:1 / -1}.ae-ltg{grid-template-columns:minmax(0,1fr)}}",
      "@media (max-width:640px){section.ae-ltc{margin-top:44px;padding:0 18px}}",
      "@media (max-width:560px){.ae-ltc-in{padding:24px 18px}.ae-ltf{grid-template-columns:minmax(0,1fr)}.ae-ltf .aec-b{width:100%;white-space:normal}}",
      ".ae-tb small.ae-sch-x{display:block;font-size:13px;line-height:1.45;color:#5b6570;margin-top:3px;font-weight:400}",
      ".ae-rts.ae-drv{grid-template-columns:repeat(3,minmax(0,1fr))}.ae-drv .ae-rt{padding:14px 16px}.ae-drv .ae-vc-big{font-size:30px}.ae-drv p.ae-vc-sub:not(#ae-x){margin:2px 0 0}@media (max-width:640px){.ae-rts.ae-drv{grid-template-columns:minmax(0,1fr);gap:8px}.ae-drv .ae-rt{display:grid;grid-template-columns:38px minmax(0,1fr) auto;column-gap:12px;align-items:center}.ae-drv .ae-rt .ae-ic{margin:0;grid-row:1 / span 2}.ae-drv p.ae-rt-k:not(#ae-x){margin:0}.ae-drv .ae-vc-big{grid-column:3;grid-row:1 / span 2;font-size:26px;white-space:nowrap}.ae-drv p.ae-vc-sub:not(#ae-x){grid-column:2;grid-row:2}}",
      ".ae-cmt .ae-src{max-width:none}.ae-cmtg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:16px 0 4px;text-align:left}.ae-cmtk{background:#fff;border:1px solid #E2DDD6;border-radius:14px;padding:18px}.ae-cmtk .ae-acf div{flex:1 1 100%}.ae-cmtk .ae-acf select{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px 12px;border:1px solid #C9C4BC;border-radius:8px;background:#fff;color:#23262B}.ae-cmtk .ae-acf label small{font-weight:400;color:#5C6067}.ae-cmt-er,.ae-cmt-rr{margin-top:12px}.ae-cmtk .ae-vc{background:#FBF7F2}.ae-ndl{display:grid;gap:10px}.ae-ndc .ae-vc-h{text-transform:none;letter-spacing:0;font-size:15px;color:#23262B}.ae-ndc .ae-vc-h .ae-bdg{margin-left:auto}",
      "@media (max-width:860px){.ae-cmtg{grid-template-columns:minmax(0,1fr)}}",
      ".ae-gl{background:#23262B;color:#fff;border-radius:16px;padding:22px 22px 16px;margin:0 0 34px}.ae-gl-k{font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#F7A35C;margin:0 0 14px}",
      ".ae-gl-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:10px}.ae-gl-t:not(#ae-x){display:grid;grid-template-columns:28px minmax(0,1fr);column-gap:8px;align-content:start;background:#2F343B;border:1px solid #3A4048;border-radius:12px;padding:14px;color:#fff;text-decoration:none;transition:background .15s,transform .15s}.ae-gl-t[hidden]{display:none!important}",
      ".ae-gl-t:not(#ae-x):hover{background:#383E46;transform:translateY(-2px)}.ae-gl-t:focus-visible{outline:3px solid #F47B20;outline-offset:2px}.ae-gl-t .ae-ic{background:rgba(244,123,32,.16);color:#F7A35C;width:28px;height:28px;flex-basis:28px;margin:0}.ae-gl-t .ae-ic svg{width:17px;height:17px}",
      ".ae-gl-l{font-size:12.5px;color:#C9CDD3;line-height:1.25;align-self:center}.ae-gl-t b{grid-column:1/-1;font-family:Fraunces,Georgia,serif;font-weight:600;font-size:21px;line-height:1.15;color:#fff;margin:10px 0 2px}.ae-gl-t b small{font-size:14px;color:#C9CDD3}.ae-gl-t>small{grid-column:1/-1;font-size:12.5px;color:#C9CDD3;line-height:1.35}",
      ".ae-gl-band{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:7px;font-family:'DM Sans',Arial,sans-serif;font-weight:800;font-size:22px}p.ae-gl-f:not(#ae-x){margin:12px 0 0;font-size:12.5px;color:#9EA3AA}",
      "@media (max-width:560px){.ae-gl{padding:18px 14px 12px;margin-left:-4px;margin-right:-4px}.ae-gl-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.ae-gl-t:not(#ae-x){padding:12px}.ae-gl-t b{font-size:19px}}",
      ".ae-bbl{display:grid;gap:10px;margin:12px 0 6px}.ae-bbr{display:grid;grid-template-columns:150px minmax(0,1fr) 64px;gap:12px;align-items:center;background:#fff;border:1px solid #E2DDD6;border-radius:12px;padding:12px 14px}",
      ".ae-bbn b{display:block;font-size:15px}.ae-bbn span{display:block;font-size:12.5px;color:#5C6067}.ae-bbm i{display:block;height:12px;border-radius:6px;background:#EEE9E2;overflow:hidden}.ae-bbm em{display:block;height:100%;border-radius:6px;background:#E06A10}.ae-bbm small{display:block;font-size:12.5px;color:#5C6067;margin-top:5px}",
      ".ae-bbp{font-family:Fraunces,Georgia,serif;font-size:22px;font-weight:600;text-align:right;color:#23262B}@media (max-width:560px){.ae-bbr{grid-template-columns:minmax(0,1fr) 64px}.ae-bbm{grid-column:1/-1;grid-row:2}}",
      "p.ae-bbk:not(#ae-x){font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#5C6067;margin:16px 0 8px}.ae-bbc p.ae-src:not(#ae-x),.ae-pa-o p.ae-src:not(#ae-x),section p.ae-src.ae-bbs:not(#ae-x){font-size:13px;line-height:1.5;color:#5b6570}.ae-pa-o .ae-pa-s{margin-top:14px}.ae-bbch{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}.ae-bbch li{font-size:13.5px;background:#fff;border:1px solid #E2DDD6;border-radius:999px;padding:5px 11px}.ae-bbch b{font-weight:600}",
      ".ae-bbc{margin:18px 0 8px;padding:16px 18px;background:#FBF7F2;border:1px solid #E2DDD6;border-radius:14px}.ae-bbc h3:not(#ae-x){margin:0 0 2px;font-size:18px}.ae-bbx{margin-top:14px}.ae-bbx>p:not(#ae-x){font-size:15px;margin:0 0 6px}",
      ".ae-pa-s{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.ae-pa{list-style:none;margin:10px 0;padding:0;display:grid;gap:10px}.ae-pa li{background:#fff;border:1px solid #E2DDD6;border-radius:12px;padding:14px 16px}",
      ".ae-pa-h{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 6px}.ae-pa-c{font-size:12.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#5C6067}.ae-pa p.ae-pa-p:not(#ae-x){margin:0 0 4px;font-size:15px;line-height:1.45}.ae-pa p.ae-pa-m:not(#ae-x){margin:0;font-size:13px;color:#5C6067}",
      ".ae-pa-b{font:inherit;font-size:16px;font-weight:600;padding:12px 22px;border:0;border-radius:8px;background:#F47B20;color:#23262B;cursor:pointer;margin:6px 0 4px}.ae-pa-b:hover{background:#E06A10}.ae-pa-b:disabled{opacity:.7;cursor:wait}.ae-pa-b:focus-visible{outline:3px solid #23262B;outline-offset:2px}.ae-pat{margin:10px 0 18px}",
      ".ae-buyc{background:#FBF7F2;padding:64px 24px}.ae-bc-in{max-width:1120px;margin:0 auto}.ae-bc-k{font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#B4500B;margin:0 0 6px}.ae-buyc h2:not(#ae-x){font-family:Fraunces,Georgia,serif;font-size:clamp(28px,3.4vw,40px);line-height:1.15;margin:0 0 8px;color:#23262B}",
      ".ae-buyc p.ae-bc-lede:not(#ae-x){font-size:17px;color:#3A3E44;margin:0 0 26px;max-width:640px}.ae-bc-g{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:22px;align-items:start}",
      ".ae-bc-ctl{background:#fff;border:1px solid #E2DDD6;border-radius:16px;padding:20px 22px;display:grid;gap:16px}.ae-bc-q>span{display:block;font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#5C6067;margin:0 0 8px}",
      ".ae-bc-pr b{display:block;font-family:Fraunces,Georgia,serif;font-size:30px;font-weight:600;color:#23262B;margin:0 0 6px}.ae-bc-pr input{width:100%;accent-color:#E06A10}",
      ".ae-bc-seg{display:flex;flex-wrap:wrap;gap:6px}.ae-bc-seg button{font:inherit;font-size:14.5px;font-weight:600;padding:9px 14px;border:1px solid #C9C4BC;border-radius:999px;background:#fff;color:#23262B;cursor:pointer}.ae-bc-seg button:hover{border-color:#23262B}.ae-bc-seg button[aria-pressed=true]{background:#23262B;border-color:#23262B;color:#fff}.ae-bc-seg button:focus-visible,.ae-bc-rt input:focus-visible{outline:3px solid #F47B20;outline-offset:2px}",
      ".ae-bc-rt{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}.ae-bc-rt input{width:84px;font:inherit;font-size:18px;font-weight:600;padding:8px 10px;border:1px solid #C9C4BC;border-radius:8px}.ae-bc-rt em{font-style:normal;font-weight:600}.ae-bc-rt small{flex:1 1 100%;font-size:13px;color:#5C6067}",
      ".ae-bc-out{background:#23262B;color:#fff;border-radius:16px;padding:22px;display:grid;gap:16px}.ae-bc-m span,.ae-bc-cash>span{display:block;font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#F7A35C}",
      ".ae-bc-m b{display:block;font-family:Fraunces,Georgia,serif;font-size:clamp(40px,5vw,54px);line-height:1.05;font-weight:600;margin:4px 0}.ae-bc-m small{display:block;font-size:13.5px;color:#C9CDD3}.ae-bc-st{font-size:14px;color:#E4E6E9;background:#2F343B;border-radius:10px;padding:10px 12px}.ae-bc-st b{color:#fff}",
      ".ae-bc-cash b{display:block;font-family:Fraunces,Georgia,serif;font-size:32px;font-weight:600;margin:4px 0 8px}.ae-bc-cash ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}.ae-bc-cash li{display:grid;grid-template-columns:minmax(0,1fr) 70px 82px;gap:10px;align-items:center;font-size:13.5px;color:#E4E6E9}",
      ".ae-bc-cash li i{display:block;height:8px;border-radius:4px;background:#3A4048;overflow:hidden}.ae-bc-cash li em{display:block;height:100%;background:#F47B20;border-radius:4px}.ae-bc-cash li b{font-family:'DM Sans',Arial,sans-serif;font-size:14px;margin:0;text-align:right}",
      ".ae-bc-cta:not(#ae-x){display:inline-block;justify-self:start;font-weight:600;font-size:16px;padding:12px 22px;border-radius:8px;background:#F47B20;color:#23262B;text-decoration:none}.ae-bc-cta:not(#ae-x):hover{background:#E06A10}",
      ".ae-buyc p.ae-bc-f:not(#ae-x){font-size:13px;color:#5C6067;margin:18px 0 0;max-width:900px;line-height:1.5}",
      "@media (max-width:900px){.ae-bc-g{grid-template-columns:minmax(0,1fr)}}@media (max-width:560px){.ae-buyc{padding:44px 16px}.ae-bc-ctl,.ae-bc-out{padding:18px 16px}.ae-bc-cash li{grid-template-columns:minmax(0,1fr) 40px 74px}}",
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
      glance("energy", "bolt", "Typical energy rating", '<span class="ae-gl-band" style="background:' + BAND_COL[top] + ";color:" + BAND_INK[top] + '">' + top + "</span>", good + " of " + e.n + " homes rated C or better", "energy");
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
  // Exam results (part "results"): GCSEs for secondaries, SATs for primaries, with the school's place among state
  // schools in England. ry: { ks4: "2025/26", ks2: "2025/26" }.
  function resLine(x, ry, short) {
    if (!x || !on("results")) return "";
    ry = ry || {};
    var place = x.p != null ? ", higher than " + x.p + "% of state schools in England" : "";
    if (x.k === 4 && x.e5 != null) return "GCSEs" + (ry.ks4 ? " " + esc(ry.ks4) : "") + ": " + x.e5 + (short ? "% got grade 5+ in English and maths" : "% got grade 5 or above in English and maths") + place;
    if (x.k === 2 && x.ex != null) return "SATs" + (ry.ks2 ? " " + esc(ry.ks2) : "") + ": " + x.ex + "% met the expected standard in reading, writing and maths" + place;
    return "";
  }
  function resLvl(x) { return x.p == null ? "n" : x.p >= 60 ? "g" : x.p >= 25 ? "w" : "b"; }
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
        return "<tr><td><a href=\\"https://get-information-schools.service.gov.uk/Establishments/Establishment/Details/" + encodeURIComponent(s.u) + "\\" target=\\"_blank\\" rel=\\"noopener\\">" + esc(s.n) + "</a>" + (resLine(s.x, r.ry) ? '<small class="ae-sch-x">' + dot(resLvl(s.x)) + resLine(s.x, r.ry, true) + "</small>" : "") + "</td><td>" + esc(schoolKind(s)) + "</td><td>" + esc(s.a || "") + "</td><td>" + (s.pu ? n0(s.pu) : "") + '</td><td class="ae-of">' + ofstedCell(s) + "</td></tr>";
      }
      var head = '<table class="ae-tb ae-sch rs-x"><thead><tr><th>School</th><th>Type</th><th>Ages</th><th>Pupils</th><th>Ofsted</th></tr></thead><tbody>';
      var first = r.schools.slice(0, 8), rest = r.schools.slice(8);
      h += head + first.map(row).join("") + "</tbody></table>";
      if (rest.length) h += '<details class="ae-more"><summary>Show ' + rest.length + " more</summary>" + head + rest.map(row).join("") + "</tbody></table></details>";
      if (r.n > r.schools.length) h += '<p class="ae-src">These are the ' + r.schools.length + ' largest. <a href="https://get-information-schools.service.gov.uk/" target="_blank" rel="noopener">Find every school on GOV.UK</a>.</p>';
      h += '<p class="ae-src">Ofsted: since November 2025 each inspection gives a report card with a grade for each area (Exceptional, Strong, Expected, Needs attention or Urgent improvement), shown here as how many areas got each grade. Older inspections gave one overall grade. Independent schools are inspected separately and are not shown. Living near a school does not guarantee a place: check admissions with the council.</p>';
      if (r.ry && on("results")) h += '<p class="ae-src">Exam results: GCSEs are the share of pupils getting grade 5 or above in both English and maths; SATs are the share of pupils meeting the expected standard in reading, writing and maths. Each school is compared with state schools in England for the same year. Small schools can move a lot from year to year.</p>';
      h += '<p class="ae-src">Sources: Department for Education, Get Information about Schools' + (r.ry && on("results") ? " and school performance tables" : "") + '; Ofsted school inspection results. Open Government Licence. Updated monthly.</p>';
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
      if (on("bbpc")) bbChecker(holder, "Check broadband for your postcode");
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
      if (nr.s) glance("nearby", "cart", "Nearest supermarket", miText(nr.s.mi), esc(nr.s.n), "nearby");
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

  // ---------- Price per square foot near a street (our data supplier: nearest sales with energy certificate floor areas) ----------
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
      h += '<p class="ae-src">Floor areas come from the homes\\' energy performance certificates and prices from HM Land Registry.</p>';
      glance("sqf", "pound", "Price per sq ft", gbp(v.avg), "from the " + v.n + " nearest sales", "price-per-sq-ft");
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
      var lh = v.l > fr, k2 = lh ? v.l : fr;
      glance("tenure", "key", lh ? "Leasehold" : "Freehold", Math.round(k2 / v.n * 100) + "%", k2 + " of " + homes(v.n) + " sold" + since, "tenure");
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Licensed shared houses (HMOs) near a street (councils' registers, via our data supplier; counts only) ----------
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
      h += '<p class="ae-src">From the ' + v.got + " registered HMOs nearest to " + esc(v.pc || nm) + ". Registers can be a few months behind with renewals. Counts only; we do not show addresses. Source: councils' HMO licence registers.</p>";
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
      glance("flood", "drop", "Homes at flood risk", tot ? n0(tot) : "None", tot ? "from rivers or the sea; see the bands" : "in a river or sea flood area", "flood");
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
      var lbn = lb.n ? lb.n + " listed " + (lb.n === 1 ? "building" : "buildings") + " close by" : "no listed buildings close by";
      if (ins.length || !(p.a4 && p.a4.n)) glance("planning", "doc", "Conservation area", ins.length ? "Yes" : "No", lbn, "planning");
      else glance("planning", "doc", "Planning rules", "Article 4", lbn, "planning");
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
      glance("noise", "sound", "Road noise", dbText(r.med), capFirst(noiseWord(r.med).split(",")[0]), "noise");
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
      if ((v.rail || []).length) glance("transport", "train", "Nearest station", (v.rail[0].mi < 0.1 ? "0.1" : v.rail[0].mi.toFixed(1)) + "<small> mi</small>", esc(v.rail[0].n), "transport");
      else if ((v.tram || []).length) glance("transport", "train", "Nearest tram stop", (v.tram[0].mi < 0.1 ? "0.1" : v.tram[0].mi.toFixed(1)) + "<small> mi</small>", esc(v.tram[0].n), "transport");
      else if (bus) glance("transport", "train", "Bus stops nearby", String(bus.n), "within a 5-minute walk", "transport");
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

  // ---------- Council tax (Valuation Office bands and council charges, via our data supplier) ----------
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
      h += '<p class="ae-src">Bands from the Valuation Office Agency; charges are averages for two adults.</p>';
      box.innerHTML = h + "</div>";
      var epc = res.querySelector(".ae-home:not(.ae-ctax)"), after = epc || res.querySelector(".iv-facts") || res.querySelector(".iv-res");
      if (after) after.parentNode.insertBefore(box, after.nextSibling);
      else res.insertBefore(box, res.querySelector(".iv-small"));
      track("Council tax shown");
    });
  }
  // ---------- What the visitor's home has sold for (instant valuation) ----------
  var TYPE_WORD = { D: "detached house", S: "semi-detached house", T: "terraced house", F: "flat", O: "home" };
  // ---------- Visual helpers for the data boxes: icons, badges, gauges, charts (charcoal + orange) ----------
  var ICONS = {
    drop: '<path d="M12 3c3.5 4.6 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.4 6-11z"/>',
    school: '<path d="M2 9l10-5 10 5-10 5L2 9z"/><path d="M6 11v5c3.5 2.5 8.5 2.5 12 0v-5"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    bed: '<path d="M3 18V7"/><path d="M3 14h18v4"/><path d="M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
    pound: '<path d="M16 6.5A4 4 0 0 0 9 9v9"/><path d="M6 13h7"/><path d="M6 18h11"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0"/><path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
    train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14"/><path d="M8 20l2-4"/><path d="M16 20l-2-4"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9"/><path d="M17 6l3 3"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6"/><path d="M10 17h6"/>',
    car: '<path d="M4 16V12l2.2-5h11.6L20 12v4z"/><path d="M4 12h16"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
    cart: '<path d="M3 4h2l2.5 11h11L21 8H7"/><circle cx="10" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>'
  };
  function icon(n) { return '<span class="ae-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[n] + "</svg></span>"; }
  function badge(txt, lvl) { return '<span class="ae-bdg ae-bdg-' + (lvl || "n") + '">' + txt + "</span>"; }
  function dot(lvl) { return '<i class="ae-dot ae-dot-' + (lvl || "n") + '" aria-hidden="true"></i>'; }
  function vcard(ic, head, big, sub, bdg, body) {
    return '<div class="ae-vc"><div class="ae-vc-h">' + icon(ic) + "<span>" + head + "</span>" + (bdg || "") + '</div><div class="ae-vc-big">' + big + "</div>" + (sub ? '<div class="ae-vc-sub">' + sub + "</div>" : "") + body + "</div>";
  }
  // Ofsted result -> good / warn / bad, for the coloured dot beside the words.
  function ofLevel(s) {
    var o = s.o; if (!o) return "n";
    if (o.rc && (!o.od || o.rc >= o.od)) {
      var g = Object.keys(o.g || {}).map(function (k) { return o.g[k]; });
      if (o.sg === "Not met" || g.indexOf("Urgent improvement") >= 0) return "b";
      return g.indexOf("Needs attention") >= 0 ? "w" : "g";
    }
    var t = String((o.ud && o.uo) || o.oe || o.qe || "");
    if (/inadequate|special measures|serious weakness/i.test(t)) return "b";
    if (/requires improvement|concern/i.test(t)) return "w";
    return /outstanding|good|maintained/i.test(t) ? "g" : "n";
  }
  // Four-step meter: very low, low, medium, high.
  function meter(level, word) {
    var steps = ["vl", "l", "m", "h"], names = ["Very low", "Low", "Medium", "High"], at = steps.indexOf(level), cls = ["g", "g", "w", "b"];
    return '<div class="ae-mtr" role="img" aria-label="' + esc(word) + '">' + steps.map(function (x, i) {
      return '<span class="' + (i === at ? "on ae-mtr-" + cls[i] : "") + '"><i></i><em>' + names[i] + "</em></span>";
    }).join("") + "</div>";
  }
  // Horizontal bars: rows [[label, value]]; value at the bar tip.
  function hbars(rows, label) {
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; })) || 1;
    return '<div class="ae-hb" role="list" aria-label="' + esc(label) + '">' + rows.map(function (r) {
      return '<div class="ae-hb-r" role="listitem"><span class="ae-hb-l">' + esc(r[0]) + '</span><span class="ae-hb-t"><i style="width:' + Math.max(3, Math.round((r[1] / max) * 100)) + '%"></i><b>' + n0(r[1]) + "</b></span></div>";
    }).join("") + "</div>";
  }
  // Price over time: sales [{ym, price}] newest first -> a small line chart with the first and last sale labelled.
  function priceChart(sales) {
    var pts = sales.slice().reverse(), W2 = 560, H2 = 170, L2 = 14, R2 = 14, T2 = 34, B2 = 30;
    var t = function (ym) { return Math.floor(ym / 100) + ((ym % 100) - 1) / 12; };
    var x0 = t(pts[0].ym), x1 = t(pts[pts.length - 1].ym); if (x1 - x0 < 1) { x0 -= 0.5; x1 += 0.5; }
    var lo = Math.min.apply(null, pts.map(function (p) { return p.price; })), hi = Math.max.apply(null, pts.map(function (p) { return p.price; }));
    var pad = (hi - lo) * 0.15 || hi * 0.1; lo = Math.max(0, lo - pad); hi += pad;
    var X = function (p) { return L2 + ((t(p.ym) - x0) / (x1 - x0)) * (W2 - L2 - R2); }, Y = function (p) { return T2 + (1 - (p.price - lo) / (hi - lo)) * (H2 - T2 - B2); };
    var path = pts.map(function (p, i) { return (i ? "L" : "M") + X(p).toFixed(1) + " " + Y(p).toFixed(1); }).join(" ");
    var first = pts[0], last = pts[pts.length - 1];
    var lab = function (p, anchor) { return '<text x="' + X(p).toFixed(1) + '" y="' + (Y(p) - 14).toFixed(1) + '" text-anchor="' + anchor + '" class="ae-pc-v">' + pounds(p.price) + "</text>"; };
    var yr = function (p, anchor) { return '<text x="' + X(p).toFixed(1) + '" y="' + (H2 - 8) + '" text-anchor="' + anchor + '" class="ae-pc-y">' + Math.floor(p.ym / 100) + "</text>"; };
    return '<svg class="ae-pc" viewBox="0 0 ' + W2 + " " + H2 + '" role="img" aria-label="Sale prices of this home over time, from ' + pounds(first.price) + " in " + Math.floor(first.ym / 100) + " to " + pounds(last.price) + " in " + Math.floor(last.ym / 100) + '">' +
      '<line x1="' + L2 + '" x2="' + (W2 - R2) + '" y1="' + (H2 - B2) + '" y2="' + (H2 - B2) + '" class="ae-pc-ax"/>' +
      '<path d="' + path + " L" + X(last).toFixed(1) + " " + (H2 - B2) + " L" + X(first).toFixed(1) + " " + (H2 - B2) + ' Z" class="ae-pc-a"/>' +
      '<path d="' + path + '" class="ae-pc-l"/>' +
      pts.map(function (p) { return '<circle cx="' + X(p).toFixed(1) + '" cy="' + Y(p).toFixed(1) + '" r="5" class="ae-pc-d"><title>' + monthYear(ymIso(p.ym)) + ": " + pounds(p.price) + "</title></circle>"; }).join("") +
      lab(first, pts.length > 1 ? "start" : "middle") + (pts.length > 1 ? lab(last, "end") : "") + yr(first, pts.length > 1 ? "start" : "middle") + (pts.length > 1 ? yr(last, "end") : "") + "</svg>";
  }
  function doHomeSold() {
    var res = D.getElementById("iv-3");
    if (!res || res.hidden || !res.textContent.trim() || res.getAttribute("data-ae-sold")) return;
    var pc = (D.getElementById("iv-pc") || {}).value || "", addrEl = D.getElementById("iv-addr"), a = addrEl ? addrEl.value : "";
    if (!pc || !a.trim()) return;
    res.setAttribute("data-ae-sold", "1");
    getJson("/ae-data/sold/home?pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(a)).then(function (v) {
      if (!v || (v.none && v.why !== "nomatch")) return;
      css();
      var box = D.createElement("div");
      box.className = "ae-home ae-sold";
      var h = "<div><h3>What your home has sold for</h3>";
      if (v.none) {
        h += "<p>We couldn't find a sale of this address in the Land Registry's records since " + v.from + ". Homes that haven't changed hands since then, or were passed on rather than sold, don't appear.</p>";
      } else {
        var s = v.sales, last = s[0];
        var dlt = "";
        if (s.length > 1) {
          var prev = s[1], diff = last.price - prev.price, pct = Math.round((diff / prev.price) * 100);
          dlt = badge((diff >= 0 ? "&#9650; " + pounds(diff) + " more" : "&#9660; " + pounds(-diff) + " less") + " than in " + monthYear(ymIso(prev.ym)) + " (" + (pct >= 0 ? "+" : "") + pct + "%)", diff >= 0 ? "g" : "w");
        }
        h += '<div class="ae-sold-top">' + icon("home") + '<div><div class="ae-vc-big">' + pounds(last.price) + '</div><div class="ae-vc-sub"><b>' + esc(v.home) + "</b> last sold in " + monthYear(ymIso(last.ym)) + "</div>" + dlt + "</div></div>";
        if (s.length > 1) h += priceChart(s);
        h += '<ul class="ae-st ae-sold-l" aria-label="Sales of this home">' + s.map(function (x) {
          return "<li><span>" + monthYear(ymIso(x.ym)) + " &middot; " + (TYPE_WORD[x.type] || "home") + (x.tenure === "L" ? ", leasehold" : x.tenure === "F" ? ", freehold" : "") + (x.newBuild ? ", new build" : "") + "</span><b>" + pounds(x.price) + "</b></li>";
        }).join("") + "</ul>";
        track("Sale history shown");
      }
      h += '<p class="ae-src">Every recorded sale since ' + v.from + ". Source: HM Land Registry Price Paid Data. Contains HM Land Registry data &copy; Crown copyright and database right " + new Date().getFullYear() + ". Open Government Licence.</p></div>";
      box.innerHTML = h;
      box.style.gridTemplateColumns = "minmax(0,1fr)";
      var prevBox = res.querySelectorAll(".ae-home:not(.ae-sold)"), after = prevBox.length ? prevBox[prevBox.length - 1] : res.querySelector(".iv-facts") || res.querySelector(".iv-res");
      if (after) after.parentNode.insertBefore(box, after.nextSibling);
      else res.insertBefore(box, res.querySelector(".iv-small"));
    });
  }
  // ---------- Area check for one postcode: flood risk, nearest schools, crime ----------
  var FL_WORD = { h: "high", m: "medium", l: "low", vl: "very low" };
  function miles1(m) { var x = m / 1609.344; return (x < 0.1 ? "under 0.1" : x.toFixed(1)) + " miles"; }
  function areaCards(v) {
    var gov = '<a href="https://check-long-term-flood-risk.service.gov.uk/postcode" target="_blank" rel="noopener">Check the address on GOV.UK</a>';
    var r = v.rivers || [0, 0, 0, 0], tot = r[0] + r[1] + r[2] + r[3], worst = r[0] ? "h" : r[1] ? "m" : r[2] ? "l" : r[3] ? "vl" : "";
    var sw = v.surface, rank = { h: 3, m: 2, l: 1, vl: 0 }, keyOf = ["vl", "l", "m", "h"];
    var top = Math.max(worst ? rank[worst] : 0, sw ? rank[sw] : 0), lvl = keyOf[top];
    var word = { vl: "Very low risk", l: "Low risk", m: "Medium risk", h: "High risk" }[lvl];
    var FL = '<p>' + (v.rivers ? (tot ? "<b>Rivers and the sea:</b> " + n0(tot) + (tot === 1 ? " home" : " homes") + " here " + (tot === 1 ? "is" : "are") + " in an area at " + FL_WORD[worst] + " risk or below." : "<b>Rivers and the sea:</b> no homes here are in an area at risk.") : "") + "</p>" +
      (sw ? "<p><b>Surface water</b> (heavy rain): " + FL_WORD[sw] + " risk at the postcode's centre.</p>" : "") + "<p>" + gov + "</p>";
    var flood = vcard("drop", "Flood risk", word, "", "", meter(lvl, word) + FL);
    var sc = v.schools || {};
    function rows(arr, label) {
      if (!arr || !arr.length) return '<p class="ae-vc-k">' + label + "</p><p>None within 3 miles.</p>";
      return '<p class="ae-vc-k">' + label + '</p><ul class="ae-sch">' + arr.map(function (x) {
        var o = ofstedCell(x);
        var xr = resLine(x.x, v.ry, true);
        return "<li><div><b>" + esc(x.n) + "</b>" + (o ? '<span class="ae-sch-o">' + dot(ofLevel(x)) + o + "</span>" : "") + (xr ? '<span class="ae-sch-o">' + dot(resLvl(x.x)) + xr + "</span>" : "") + "</div>" + badge(miles1(x.m).replace(" miles", " mi"), "n") + "</li>";
      }).join("") + "</ul>";
    }
    var near = sc.primary && sc.primary[0];
    var schools = vcard("school", "Schools", near ? miles1(near.m) : "None nearby", near ? "to the nearest state primary" : "", "", rows(sc.primary, "Nearest primary") + rows(sc.secondary, "Nearest secondary"));
    var c = v.crime, crime;
    if (c && c.n != null) {
      var bd = "";
      if (c.prev != null && c.prev > 0) {
        var ch = Math.round(((c.n - c.prev) / c.prev) * 100);
        bd = badge(ch === 0 ? "Same as a year ago" : (ch < 0 ? "&#9660; " + -ch + "% fewer" : "&#9650; " + ch + "% more") + " than " + monthYear(c.prevMonth + "-01"), ch <= 0 ? "g" : "w");
      }
      var cats = (c.cats || []).slice(0, 5).map(function (x) { return [x[0], x[1]]; });
      crime = vcard("shield", "Crime", n0(c.n), "crimes recorded within about a mile in " + monthYear(c.month + "-01"), "", (bd ? '<p class="ae-vc-b">' + bd + "</p>" : "") + (cats.length ? '<p class="ae-vc-k">Most common</p>' + hbars(cats, "Most common crimes") : ""));
    } else crime = vcard("shield", "Crime", "Not checked", "", "", "<p>The police figures didn't load just now. Please try again later.</p>");
    return '<div class="ae-vcg">' + flood + schools + crime + "</div>" +
      '<p class="ae-src">Flood risk from the Environment Agency, schools from the Department for Education with their latest Ofsted result, and street crime from data.police.uk. Open Government Licence. A guide only: check the details for a particular home.</p>';
  }
  function doAreaIv() {
    var res = D.getElementById("iv-3");
    if (!res || res.hidden || !res.textContent.trim() || res.getAttribute("data-ae-area")) return;
    var pc = (D.getElementById("iv-pc") || {}).value || "";
    if (!pc) return;
    res.setAttribute("data-ae-area", "1");
    getJson("/ae-data/area/check?pc=" + encodeURIComponent(pc)).then(function (v) {
      if (!v || v.none) return;
      css();
      var box = D.createElement("div");
      box.className = "ae-d ae-area";
      box.innerHTML = "<h3>Your area: " + esc(v.pc) + "</h3>" + areaCards(v);
      var small = res.querySelector(".iv-small");
      if (small) res.insertBefore(box, small); else res.appendChild(box);
      track("Area check shown");
    });
  }
  var AREA_AT = { "/local-data": ["after", "main p.lede"] };
  function doAreaTool() {
    var spot = ltSpot("area", AREA_AT);
    if (!spot) return;
    var h = '<h2 id="area-check">Check any postcode</h2><p>Flood risk, the nearest schools with their Ofsted results, and crime nearby, for any postcode we cover.</p>' +
      '<form class="ae-acf" novalidate><div><label for="ae-ac-pc">Postcode</label><input id="ae-ac-pc" autocomplete="postal-code" autocapitalize="characters" maxlength="9" placeholder="For example WS13 6EU"></div>' +
      '<button type="submit">Check this area</button></form><p class="ae-ltm" role="alert" hidden></p><div class="ae-acr" aria-live="polite"></div>';
    var box = ltPlace(spot, h, "ae-acw");
    var f = box.querySelector("form"), msg = box.querySelector(".ae-ltm"), out = box.querySelector(".ae-acr");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = f.querySelector("input").value.trim().toUpperCase();
      msg.hidden = true;
      if (!/^[A-Z]{1,2}\\d[A-Z\\d]?\\s*\\d[A-Z]{2}$/.test(pc)) { msg.textContent = "Please enter the full postcode, for example WS13 6EU."; msg.hidden = false; return; }
      out.innerHTML = '<p class="ae-src">Checking&hellip;</p>';
      getJson("/ae-data/area/check?pc=" + encodeURIComponent(pc)).then(function (v) {
        if (!v || v.none) {
          out.innerHTML = "";
          msg.textContent = v && v.why === "outside" ? "That postcode is outside the area we cover." : v && v.why === "limit" ? "You've checked a lot of postcodes today. Please try again tomorrow." : "We couldn't find that postcode. Please check it and try again.";
          msg.hidden = false; return;
        }
        out.innerHTML = "<h3>" + esc(v.pc) + (v.council ? ", " + esc(v.council) : "") + "</h3>" + areaCards(v);
        track("Area check");
      });
    });
  }
  function ymIso(ym) { var y = Math.floor(ym / 100), m = ym % 100; return y + "-" + (m < 10 ? "0" : "") + m + "-01"; }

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
      if (!c.n && c.la.charges.D) glance("ctax", "home", "Council tax, band D", pounds(c.la.charges.D), "a year in " + esc(c.la.council), "council-tax");
      if (!c.n) { t.sec.innerHTML = councilCtaxHtml(c); aeShow(t.sec); return; }
      var order = Object.keys(c.bands).sort(), top = order.slice().sort(function (x, y) { return c.bands[y] - c.bands[x]; })[0];
      glance("ctax", "home", "Council tax", "Band " + esc(top), c.charges && c.charges[top] ? pounds(c.charges[top]) + " a year" : "the most common band here", "council-tax");
      var h = '<h2 id="council-tax">Council tax on ' + esc(c.name) + "</h2>";
      h += "<p>" + (c.bands[top] === c.n ? "All " + c.n + " homes we checked on " + esc(c.name) + " are in <b>band " + esc(top) + "</b>." :
        "Most of the " + c.n + " homes we checked on " + esc(c.name) + " are in <b>band " + esc(top) + "</b>.") +
        (c.council ? " The council is " + esc(c.council) + "." : "") + "</p>";
      h += '<ul class="ae-st" aria-label="Council tax bands">' + order.map(function (b) {
        return "<li><span>Band " + esc(b) + ": " + c.bands[b] + (c.bands[b] === 1 ? " home" : " homes") + "</span><b>" + (c.charges && c.charges[b] ? pounds(c.charges[b]) + " a year" : "") + "</b></li>";
      }).join("") + "</ul>";
      h += '<p class="ae-src">Yearly charges' + ctaxYear(c.year) + " are averages for two adults, before any discounts. Bands from the Valuation Office Agency, for up to two of the street's postcodes.</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Commercial asking rents across our area (/commercial and /auctions/commercial) ----------
  function doComRents() {
    if ((PATH !== "/commercial" && PATH !== "/auctions/commercial") || W.__aeCrDone) return;
    var after = PATH === "/commercial" ? D.querySelector("section.sx-sold") || D.querySelector("main section.px-grey") : D.querySelector("main .au-card");
    if (!after) return;
    W.__aeCrDone = 1;
    getJson("/ae-data/comrents").then(function (v) {
      if (!v || v.none || v.pending || !v.rows || v.rows.length < 4) return;
      css();
      var cell = function (x) { return x ? "\xA3" + (x >= 10 ? n0(x) : x.toFixed(2).replace(/\\.00$/, "")) : "<span aria-label=\\"not enough adverts\\">\u2013</span>"; };
      var t = '<p class="ae-crcap">Average asking rent per square foot a year</p><table class="ae-cr rs-x"><thead><tr><th scope="col">Town centre</th><th scope="col">Offices</th><th scope="col">Shops</th><th scope="col">Industrial</th></tr></thead><tbody>' +
        v.rows.map(function (r) { return '<tr><th scope="row">' + esc(r.town) + "</th><td>" + cell(r.offices) + "</td><td>" + cell(r.retail) + "</td><td>" + cell(r.industrial) + "</td></tr>"; }).join("") + "</tbody></table>";
      var h = '<h2 id="commercial-rents">Commercial rents across our area</h2><p>What landlords are asking for offices, shops and industrial units near each town centre. Rents for a single unit depend on its size, condition and lease terms, so ask us for a figure on yours.</p>' + t +
        '<p class="ae-src">Averages of current asking rents in adverts, ' + esc(monthYear(v.month + "-01")) + '. A dash means there were too few adverts.</p>';
      var box;
      if (PATH === "/commercial") {
        box = D.createElement("section");
        var sx = after.classList.contains("sx-sec");
        box.className = (sx ? "sx-sec " : "") + "ae-d ae-crs";
        box.innerHTML = sx ? '<div class="sx-in">' + h + "</div>" : '<div class="px-band"><div class="px-head"><div>' + h + "</div></div></div>";
      } else {
        box = D.createElement("div");
        box.className = "au-card ae-d ae-crs";
        box.innerHTML = h;
      }
      after.parentNode.insertBefore(box, after.nextSibling);
      track("Commercial rents shown");
    });
  }

  // ---------- Commercial property checks on /commercial and /auctions/commercial (part "comtools") ----------
  // Two small tools: a commercial building's energy rating (non-domestic EPC register, looked up when asked and not
  // kept) with what the letting rules mean for it, and an estimate of the 2026/27 business rates bill from a
  // rateable value. The VOA's rating list may only be used for rating purposes, so we don't copy it: visitors look
  // their value up on GOV.UK and we do the sum.
  var RATES_YEAR = "2026/27";
  // Non-domestic rating multipliers for 2026/27 (HM Treasury and MHCLG, confirmed at Budget 2025), in pounds per
  // pound of rateable value.
  var MULT = { small: 0.432, smallRhl: 0.382, std: 0.480, stdRhl: 0.430, high: 0.508 };
  function ratesFor(rv, rhl, only) {
    var m = rv >= 500000 ? ["high", "the high-value multiplier, for rateable values of \xA3500,000 or more"]
      : rv >= 51000 ? (rhl ? ["stdRhl", "the standard retail, hospitality and leisure multiplier"] : ["std", "the standard multiplier"])
      : (rhl ? ["smallRhl", "the small business retail, hospitality and leisure multiplier"] : ["small", "the small business multiplier"]);
    var mult = MULT[m[0]], gross = rv * mult, relief = 0;
    if (only && rv <= 12000) relief = 1;
    else if (only && rv < 15000) relief = (15000 - rv) / 3000;
    return { mult: mult, word: m[1], gross: gross, relief: relief, net: gross * (1 - relief) };
  }
  function ndBadge(b) {
    var k = String(b || "").replace("+", "");
    return '<span class="ae-gl-band" style="background:' + (BAND_COL[k] || "#C9C4BC") + ";color:" + (BAND_INK[k] || "#1e2328") + '">' + esc(b) + "</span>";
  }
  function ndRules(c) {
    var b = c.band, worse = ND_ORDER.indexOf(b), out = [];
    if (c.expired) out.push(["w", "This certificate expired on " + longDate(c.until) + ". A new one is needed before the building is sold or let."]);
    if (b === "F" || b === "G") out.push(["b", "Below the minimum for letting. Since April 2023 a landlord generally can't let a commercial building rated F or G, or carry on letting it, unless it's improved to E or an exemption is registered."]);
    else if (b === "E") out.push(["w", "Meets today's minimum for letting (E), with no room to spare."]);
    else if (b) out.push(["g", "Meets today's minimum for letting, which is E."]);
    if (c.area > 1000 && worse > ND_ORDER.indexOf("B")) out.push(["w", "The government plans to require B for rented buildings over 1,000 square metres from 2031. That isn't law yet."]);
    return out;
  }
  var ND_ORDER = ["A+", "A", "B", "C", "D", "E", "F", "G"];
  function ndCard(c, one) {
    var lvl = c.band === "F" || c.band === "G" ? "b" : c.band === "E" ? "w" : "g";
    var h = '<div class="ae-vc ae-ndc"><div class="ae-vc-h">' + ndBadge(c.band) + "<span>" + esc(c.line || "This building") + "</span>" + badge(lvl === "b" ? "Can't be let as it is" : lvl === "w" ? "At the minimum" : "Meets the minimum", lvl) + "</div>";
    var bits = [];
    if (c.rating != null) bits.push("Asset rating " + c.rating);
    if (c.area) bits.push(n0(c.area) + " m\xB2 (" + n0(c.area * 10.7639) + " sq ft)");
    if (c.use) bits.push(esc(c.use));
    if (bits.length) h += '<p class="ae-vc-sub">' + bits.join(" \xB7 ") + "</p>";
    h += "<p>" + (c.expired ? "Certificate from " + esc(longDate(c.date)) + ", now expired." : "Certificate from " + esc(longDate(c.date)) + ", valid until " + esc(longDate(c.until)) + ".") + "</p>";
    if (one || lvl !== "g") h += ndRules(c).map(function (x) { return "<p>" + dot(x[0]) + esc(x[1]) + "</p>"; }).join("");
    if (c.cert) h += '<p class="ae-src"><a href="https://find-energy-certificate.service.gov.uk/energy-certificate/' + encodeURIComponent(c.cert) + '" target="_blank" rel="noopener">See the full certificate on GOV.UK</a></p>';
    return h + "</div>";
  }
  function doComTools() {
    if ((PATH !== "/commercial" && PATH !== "/auctions/commercial") || W.__aeCtDone) return;
    var after = PATH === "/commercial" ? D.querySelector("section.sx-sold") || D.querySelector("main section.px-grey") : D.querySelector("main .au-card");
    if (!after) return;
    W.__aeCtDone = 1;
    css();
    var h = '<h2 id="commercial-checks">Check a commercial property</h2><p>Two quick checks before you buy, sell or let: the building\\'s energy rating, and roughly what the business rates will be.</p>' +
      '<div class="ae-cmtg"><div class="ae-cmtk"><div class="ae-vc-h">' + icon("bolt") + "<span>Energy rating</span></div>" +
      '<form class="ae-acf ae-cmt-e" novalidate><div><label for="ae-cmt-pc">Postcode</label><input id="ae-cmt-pc" autocomplete="postal-code" autocapitalize="characters" maxlength="9" placeholder="For example WS13 6EU"></div>' +
      '<div><label for="ae-cmt-a">Unit or building <small>(optional)</small></label><input id="ae-cmt-a" maxlength="60" placeholder="For example Unit 4"></div><button type="submit">Check the rating</button></form>' +
      '<p class="ae-ltm" role="alert" hidden></p><div class="ae-cmt-er" aria-live="polite"></div>' +
      '<p class="ae-src">From the government\\'s energy certificate register for commercial buildings. We look it up when you ask and don\\'t keep it.</p></div>' +
      '<div class="ae-cmtk"><div class="ae-vc-h">' + icon("pound") + "<span>Business rates " + RATES_YEAR + "</span></div>" +
      '<form class="ae-acf ae-cmt-r" novalidate><div><label for="ae-cmt-rv">Rateable value (\xA3)</label><input id="ae-cmt-rv" inputmode="numeric" maxlength="11" placeholder="For example 14,500"></div>' +
      '<div><label for="ae-cmt-k">What is it used for?</label><select id="ae-cmt-k"><option value="0">Office, industrial or other</option><option value="1">Shop, caf\xE9, pub, restaurant, hotel, gym or similar</option></select></div>' +
      '<div><label for="ae-cmt-o">Is it the business\\'s only property?</label><select id="ae-cmt-o"><option value="1">Yes</option><option value="0">No</option></select></div>' +
      '<button type="submit">Work it out</button></form><p class="ae-ltm" role="alert" hidden></p><div class="ae-cmt-rr" aria-live="polite"></div>' +
      '<p class="ae-src">Find any property\\'s rateable value on <a href="https://www.tax.service.gov.uk/business-rates-find/search" target="_blank" rel="noopener">GOV.UK</a>. ' +
      "This is an estimate before transitional relief and other reliefs (charity, empty buildings, the Supporting Small Business scheme). The council's bill is the final figure.</p></div></div>";
    var box;
    if (PATH === "/commercial") { box = D.createElement("section"); box.className = (after.classList.contains("sx-sec") ? "sx-sec " : "") + "ae-d ae-cmt"; box.innerHTML = after.classList.contains("sx-sec") ? '<div class="sx-in">' + h + "</div>" : '<div class="px-band"><div class="px-head"><div>' + h + "</div></div></div>"; }
    else { box = D.createElement("div"); box.className = "au-card ae-d ae-cmt"; box.innerHTML = h; }
    var rents = D.querySelector(".ae-crs");
    var at = rents && rents.parentNode === after.parentNode ? rents : after;
    at.parentNode.insertBefore(box, at.nextSibling);
    // Energy rating
    var fe = box.querySelector(".ae-cmt-e"), me = fe.nextElementSibling, oe = box.querySelector(".ae-cmt-er");
    fe.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = box.querySelector("#ae-cmt-pc").value.trim().toUpperCase(), a = box.querySelector("#ae-cmt-a").value.trim();
      me.hidden = true;
      if (!/^[A-Z]{1,2}\\d[A-Z\\d]?\\s*\\d[A-Z]{2}$/.test(pc)) { me.textContent = "Please enter the full postcode, for example WS13 6EU."; me.hidden = false; return; }
      oe.innerHTML = '<p class="ae-src">Checking&hellip;</p>';
      getJson("/ae-data/epc/commercial?pc=" + encodeURIComponent(pc) + (a ? "&a=" + encodeURIComponent(a) : "")).then(function (v) {
        if (!v || v.none) {
          oe.innerHTML = "";
          me.textContent = !v ? "We couldn't check that just now. Please try again." : v.why === "limit" ? "You've checked a lot of buildings today. Please try again tomorrow."
            : v.why === "nomatch" ? "We found " + v.n + " commercial certificate" + (v.n === 1 ? "" : "s") + " at " + v.pc + ", but none matching \\u201c" + a + "\\u201d. Try leaving the unit or building blank."
            : v.why === "notfound" ? "There's no commercial energy certificate at that postcode. Shops, offices and industrial units need one before they're sold or let, so the building may need one."
            : "We couldn't check that postcode. Please check it and try again.";
          me.hidden = false; return;
        }
        var one = v.items.length === 1;
        oe.innerHTML = (one ? "" : "<p>" + v.n + " commercial certificates at " + esc(v.pc) + (v.n > v.items.length ? ", the first " + v.items.length + " shown" : "") + ". Add the unit or building to narrow it down.</p>") +
          '<div class="ae-ndl">' + v.items.map(function (c) { return ndCard(c, one); }).join("") + "</div>";
        track("Commercial EPC check");
      });
    });
    // Business rates
    var fr = box.querySelector(".ae-cmt-r"), mr = fr.nextElementSibling, or = box.querySelector(".ae-cmt-rr");
    fr.addEventListener("submit", function (e) {
      e.preventDefault();
      var rv = parseFloat(box.querySelector("#ae-cmt-rv").value.replace(/[\xA3,\\s]/g, ""));
      mr.hidden = true;
      if (!(rv > 0 && rv < 1e8)) { mr.textContent = "Please enter the rateable value in pounds, for example 14,500."; mr.hidden = false; return; }
      var rhl = box.querySelector("#ae-cmt-k").value === "1", only = box.querySelector("#ae-cmt-o").value === "1";
      var r = ratesFor(Math.round(rv), rhl, only);
      var big = r.net < 0.5 ? "\xA30" : pounds(r.net);
      var h = '<div class="ae-vc"><div class="ae-vc-big">' + big + " <small>a year</small></div>" +
        '<div class="ae-vc-sub">' + (r.net >= 0.5 ? "About " + pounds(r.net / 12) + " a month over 12 months" : "Small business rate relief covers the whole bill") + "</div>" +
        "<p>Rateable value " + pounds(rv) + " \xD7 " + (r.mult * 100).toFixed(1) + "p (" + esc(r.word) + ") = " + pounds(r.gross) + ".</p>";
      if (r.relief >= 1) h += "<p>" + dot("g") + "With a rateable value of \xA312,000 or less and no other property, small business rate relief takes off the whole bill.</p>";
      else if (r.relief > 0) h += "<p>" + dot("g") + "Small business rate relief takes off " + Math.round(r.relief * 100) + "%, because the value is between \xA312,000 and \xA315,000.</p>";
      else if (only && rv < 51000) h += "<p>Small business rate relief stops at a rateable value of \xA315,000, so none applies here.</p>";
      if (rhl && rv >= 500000) h += "<p>The lower retail, hospitality and leisure rate only applies below \xA3500,000.</p>";
      or.innerHTML = h + "</div>";
      track("Business rates estimate");
    });
    track("Commercial checks shown");
  }

  // ---------- Landlord tools on the lettings pages ----------
  // Each tool fills a placeholder the page provides (<div data-ae-lt="check|lha|town"></div>), or, on the pages
  // below, puts itself in a fixed place. Nothing else on the page changes.
  var LT_CHECK_AT = {
    "/lettings": ["after", "main section#calculators"],
    "/lettings/rental-valuation": ["after", "main section.lrg"],
    "/lettings/guides/epc-rules-landlords-2030": ["before", "main h2#questions"],
    "/lettings/guides/birmingham-landlord-licensing-selective-hmo": ["before", "main h2#questions"],
    "/lettings/guides/stafford-newcastle-under-lyme-hmo-rules": ["before", "main h2#questions"],
  };
  var LT_LHA_AT = { "/lettings/guides/renting-to-tenants-benefits-children": ["before", "main h2#questions"] };
  function ltSpot(kind, table) {
    var ph = D.querySelector('[data-ae-lt="' + kind + '"]:not([data-ae-done])');
    if (ph) { ph.setAttribute("data-ae-done", "1"); W["__aeLt" + kind] = 1; return { ph: ph }; }
    var at = table[PATH];
    if (!at || W["__aeLt" + kind]) return null;
    var el = D.querySelector(at[1]);
    if (!el) return null;
    W["__aeLt" + kind] = 1;
    return { el: el, how: at[0] };
  }
  // Put a finished block in its place: a whole section after another section, or a block inside a guide's column.
  function ltPlace(spot, inner, cls) {
    var box;
    if (spot.ph) { box = D.createElement("div"); box.className = "ae-d " + cls; spot.ph.appendChild(box); }
    else if (spot.how === "after") { box = D.createElement("section"); box.className = "aec-w ae-d " + cls; spot.el.parentNode.insertBefore(box, spot.el.nextSibling); }
    else { box = D.createElement("div"); box.className = "ae-d " + cls; spot.el.parentNode.insertBefore(box, spot.el); }
    box.innerHTML = inner;
    return box;
  }
  function ltMoney(v) { return "\xA3" + (v % 1 ? v.toFixed(2) : n0(v)); }
  var LT_BEDS = ["Room in a shared house", "1 bedroom", "2 bedrooms", "3 bedrooms", "4 bedrooms"];
  function lhaList(r) {
    return '<ul class="ae-st" aria-label="Most Universal Credit counts towards rent each month">' + r.map(function (v, i) {
      return "<li><span>" + LT_BEDS[i] + "</span><b>" + ltMoney(v) + " a month</b></li>";
    }).join("") + "</ul>";
  }
  function lhaSrc(year) {
    return '<p class="ae-src">Local Housing Allowance, the monthly Universal Credit rates for ' + esc(year) + ". Housing benefit uses the same rates worked out by the week. " +
      "The shared room rate applies to most single tenants under 35, and a tenant's own award can be lower. Rate areas don't always follow town or council boundaries: " +
      '<a href="https://lha-direct.voa.gov.uk/search.aspx" rel="noopener" target="_blank">check an address on LHA Direct</a>. Source: Valuation Office Agency and DWP. Open Government Licence.</p>';
  }

  // The rate-area answer for a postcode, drawn into a holder: the area, any neighbour within 150 m, the rates.
  function lhaForm(id) {
    return '<form class="ae-lhf" novalidate><div class="aec-ff"><label for="' + id + '-pc">Check a postcode</label><input id="' + id + '-pc" autocomplete="postal-code" autocapitalize="characters" maxlength="9" placeholder="For example WS13 6EU"></div>' +
      '<button class="aec-b aec-b1" type="submit">Show its rates</button></form><p class="ae-ltm" role="alert" hidden></p>';
  }
  function lhaWire(box, show) {
    var f = box.querySelector(".ae-lhf"), msg = box.querySelector(".ae-lhf + .ae-ltm");
    if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = f.querySelector("input").value.trim().toUpperCase();
      msg.hidden = true;
      if (!/^[A-Z]{1,2}\\d[A-Z\\d]?\\s*\\d[A-Z]{2}$/.test(pc)) { msg.textContent = "Please enter the full postcode, for example WS13 6EU."; msg.hidden = false; return; }
      getJson("/ae-data/lt/lha?pc=" + encodeURIComponent(pc)).then(function (v) {
        if (!v || v.none) {
          msg.textContent = v && v.why === "outside" ? "That postcode is outside the area these rates cover. You can check it on LHA Direct." : "We couldn't find that postcode. Please check it and try again.";
          msg.hidden = false; return;
        }
        show("<p><b>" + esc(v.pc) + "</b> is in the <b>" + esc(v.area) + "</b> rate area." + (v.edge ? " It is close to the edge of " + v.edge.map(esc).join(" and ") + ", so check the exact address on LHA Direct." : "") + "</p>" + lhaList(v.r), v);
        track("LHA postcode");
      });
    });
  }

  function doLtCheck() {
    var spot = ltSpot("check", LT_CHECK_AT);
    if (!spot) return;
    var id = "ae-lt" + Math.random().toString(36).slice(2, 7);
    var h = '<div class="ae-ltc-in"><h2 id="' + id + '-t">Check a property you let</h2>' +
      "<p>Its energy rating against the letting rules, its council tax band, and whether it is on the council's licence register for shared houses (HMOs). Free, and no name needed.</p>" +
      '<form class="ae-ltf" novalidate aria-labelledby="' + id + '-t">' +
      '<div class="aec-ff"><label for="' + id + '-pc">Postcode</label><input id="' + id + '-pc" name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="9"></div>' +
      '<div class="aec-ff"><label for="' + id + '-a">House number and street</label><input id="' + id + '-a" name="address" autocomplete="address-line1" placeholder="For example 12 High Street"></div>' +
      '<button class="aec-b aec-b1" type="submit">Check this property</button></form>' +
      '<p class="ae-ltm" role="alert" hidden></p><div class="ae-ltr" tabindex="-1" hidden></div></div>';
    var box = ltPlace(spot, h, "ae-ltc");
    var f = box.querySelector("form"), msg = box.querySelector(".ae-ltm"), out = box.querySelector(".ae-ltr");
    soon(); // lets the address finder attach to the new box
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = f.querySelector('input[name="postcode"]').value.trim().toUpperCase(), ai = f.querySelector('input[name="address"]');
      var a = ai.value.trim(), u = ai.getAttribute("data-ae-uprn") || "";
      msg.hidden = true;
      if (!/^[A-Z]{1,2}\\d[A-Z\\d]?\\s*\\d[A-Z]{2}$/.test(pc)) { msg.textContent = "Please enter the full postcode, for example WS13 6EU."; msg.hidden = false; return; }
      if (!/\\d/.test(a) && !u) { msg.textContent = "Please add the house or flat number and the street, or pick the address from the list."; msg.hidden = false; return; }
      out.hidden = false;
      out.innerHTML = '<p class="ae-ltw">Checking the registers\u2026</p>';
      var qs = "pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(a);
      Promise.all([
        getJson("/ae-data/epc/home?" + qs + "&u=" + encodeURIComponent(u)),
        getJson("/ae-data/ctax/home?" + qs),
        getJson("/ae-data/hmo/home?" + qs),
      ]).then(function (r) {
        out.innerHTML = '<div class="ae-ltg">' + ltEpc(r[0]) + ltCtax(r[1]) + ltHmo(r[2]) + "</div>" +
          '<p class="ae-src">Energy ratings from the government\\'s EPC register. Council tax bands from the Valuation Office Agency, with council charges for two adults. HMO licences from councils\\' registers, which can be a few months behind. We don\\'t keep the address you type. A guide, not legal advice.</p>';
        try { out.focus({ preventScroll: true }); } catch (x) {}
        track("Landlord check");
      });
    });
  }
  function ltCard(head, big, lines, badge) {
    return '<div class="ae-ltk"><div class="ae-ltk-h">' + head + "</div>" + (badge || "") + '<div class="ae-ltk-v">' + big + "</div>" + lines.map(function (l) { return "<p>" + l + "</p>"; }).join("") + "</div>";
  }
  function ltEpc(e) {
    var gov = '<a href="https://www.gov.uk/find-energy-certificate" rel="noopener" target="_blank">find it on GOV.UK</a>';
    if (!e || (!e.band && e.why !== "notfound" && e.why !== "several")) return ltCard("Energy rating", "Not checked", ["We couldn't reach the register just now. You can " + gov + "."]);
    if (e.why === "several") return ltCard("Energy rating", "More than one match", ["Several certificates fit that address. Pick it from the list as you type, or " + gov + "."]);
    if (!e.band) return ltCard("Energy rating", "No certificate found", ["We couldn't match a certificate to this address. You need a valid one, rated E or better, before you advertise the home or start a tenancy. If it has one, " + gov + "."]);
    var b = e.band, L = [];
    L.push(e.expired ? "<b>The certificate ran out in " + monthYear(e.until) + ".</b> You need a valid one before you advertise the home or start a new tenancy." : "Certificate valid until " + monthYear(e.until) + ".");
    if (b === "F" || b === "G") L.push("<b>Below the legal minimum.</b> Since April 2020 a home rated F or G can't be let, to a new or an existing tenant, unless an exemption is registered.");
    else if (b === "D" || b === "E") L.push("<b>Meets today's minimum of E.</b> Under the government's plan, every rented home must reach C by 1 October 2030, with spending capped at \xA310,000 a home.");
    else L.push("<b>Meets today's minimum, and the C planned for 2030.</b> Under the plan, a C or better on a certificate made before 1 October 2029 counts until that certificate runs out." + (e.until && e.until < "2030-10-01" && !e.expired ? " This one runs out in " + monthYear(e.until) + "." : ""));
    if (e.potential && e.potential !== b && "ABCDEFG".indexOf(e.potential) < "ABCDEFG".indexOf(b)) L.push("The certificate says it could reach " + e.potential + " with the improvements it lists.");
    if (e.cert) L.push('<a href="https://find-energy-certificate.service.gov.uk/energy-certificate/' + encodeURIComponent(e.cert) + '" target="_blank" rel="noopener">See the certificate on GOV.UK</a>');
    var badge = '<div class="ae-ltb" style="background:' + BAND_COL[b] + ";color:" + BAND_INK[b] + '" aria-hidden="true">' + b + "</div>";
    return ltCard("Energy rating", "Rated " + b, L, badge);
  }
  function ltCtax(c) {
    var gov = '<a href="https://www.gov.uk/council-tax-bands" rel="noopener" target="_blank">check the band on GOV.UK</a>';
    var tail = "Tenants usually pay it. You pay while the home is empty, and for most shared houses let room by room.";
    if (!c || c.none) return ltCard("Council tax", "Not checked", ["We couldn't look this up just now. You can " + gov + "."]);
    var keys = Object.keys(c.bands || {}).sort(), band = c.band || (keys.length === 1 ? keys[0] : "");
    if (band) {
      var L = [];
      if (!c.band) L.push("Every home we found at this postcode is in band " + esc(band) + ".");
      if (c.charges && c.charges[band]) L.push("About <b>" + pounds(c.charges[band]) + " a year</b> with " + esc(c.council) + ctaxYear(c.year) + ", before any discounts.");
      L.push(tail);
      return ltCard("Council tax", "Band " + esc(band), L, '<div class="ae-ltb ae-ltb-c" aria-hidden="true">' + esc(band) + "</div>");
    }
    if (!keys.length) return ltCard("Council tax", "Not found", ["We couldn't find bands for this postcode. You can " + gov + "."]);
    return ltCard("Council tax", "Band " + esc(keys[0]) + (keys.length > 1 ? " to " + esc(keys[keys.length - 1]) : ""), ["We couldn't match the exact address, but homes at this postcode are in these bands. You can " + gov + ".", tail]);
  }
  function ltHmo(h) {
    var why = "A licence is needed when five or more people from two or more households share a home. Some councils also license smaller shared houses, or every rented home in certain streets.";
    if (!h || h.none) return ltCard("HMO licence", "Not checked", ["We couldn't check the register just now. Your council's website has its register."]);
    var near = h.near ? (h.more ? "At least " : "") + h.near + " licensed shared " + (h.near === 1 ? "house is" : "houses are") + " within a quarter of a mile." : "No licensed shared houses within a quarter of a mile.";
    if (h.listed === true) {
      var L = [];
      if (h.occ) L.push("Licensed for up to <b>" + h.occ + " people</b>.");
      if (h.until) L.push(h.ended ? "The register shows the licence ended on " + longDate(h.until) + ". Registers are often slow to show renewals, so check with the council." : "Licence runs until " + longDate(h.until) + ".");
      L.push(near);
      return ltCard("HMO licence", "On the register", L);
    }
    if (h.listed === false) return ltCard("HMO licence", "Not on the register", [why, near]);
    return ltCard("HMO licence", "Couldn't tell", [h.many ? "There are more than ten licensed shared houses within a few doors, so check the council's own register." : "Add the house number to check the register.", why]);
  }

  function doLtTown() {
    var m = /^\\/lettings\\/letting-agents-([a-z-]+)$/.exec(PATH);
    var ph = D.querySelector('[data-ae-lt="town"]:not([data-ae-done])');
    if ((!m && !ph) || (!ph && W.__aeLttown)) return;
    var before = ph ? null : D.querySelector("main h2#licence") || D.querySelector("main h2#service");
    if (!ph && !before) return;
    if (ph) ph.setAttribute("data-ae-done", "1");
    W.__aeLttown = 1;
    var slug = ph ? ph.getAttribute("data-town") || (m && m[1]) : m[1];
    getJson("/ae-data/lt/town?t=" + encodeURIComponent(slug || "")).then(function (t) {
      if (!t || !t.lha) return;
      var nm = esc(t.name), h = '<h2 id="housing-benefit">Housing benefit rates in ' + nm + "</h2>";
      h += "<p>" + nm + " is in the <b>" + esc(t.area) + "</b> rate area. These are the most that Universal Credit counts towards a tenant's rent each month, by the size of home they are allowed. They have been frozen at " + esc(t.since) + " levels, so in many streets they fall short of the asking rent.</p>";
      h += '<div class="ae-lhl">' + lhaList(t.lha) + "</div>" + lhaForm("ae-lht") + lhaSrc(t.year);
      var d = t.demand;
      if (d) {
        h += '<h2 id="demand">How quickly homes let in ' + nm + "</h2>";
        h += '<div class="ae-tiles">' +
          '<div class="ae-tile"><b>' + n0(d.days) + " days</b><span>typical time a home stays advertised</span></div>" +
          (d.letPct != null && d.forRent ? '<div class="ae-tile"><b>' + n0(d.letPct) + "%</b><span>of the " + n0(d.forRent) + " homes advertised are already let agreed</span></div>" : "") +
          (d.perMonth ? '<div class="ae-tile"><b>' + n0(d.perMonth) + "</b><span>homes let a month, roughly</span></div>" : "") +
          (d.months ? '<div class="ae-tile"><b>' + (+d.months).toFixed(1) + " months</b><span>to let every advertised home at that pace</span></div>" : "") + "</div>";
        var rt = String(d.rating || "").toLowerCase();
        var word = /landlord/.test(rt) ? "Homes are letting quickly: more tenants are looking than there are homes to rent." :
          /tenant/.test(rt) ? "Tenants have plenty of choice at the moment, so price and presentation matter." :
          /balanced/.test(rt) ? "Supply and demand are fairly balanced at the moment." : "";
        if (word) h += "<p>" + word + "</p>";
        h += '<p class="ae-src">From homes advertised to let on the main property portals ' + (d.by === "town" ? "around the centre of " + nm : "in " + esc(d.by)) + ", " + esc(monthYear(d.at)) + ".</p>";
      }
      if (on("rooms") && t.rooms && t.rooms.rooms) h += '<h2 id="room-rents">Room rents in shared houses in ' + nm + "</h2>" + roomsHtml(t.rooms, nm);
      var box = D.createElement("div");
      box.className = "ae-d ae-ltt";
      box.innerHTML = h;
      if (ph) ph.appendChild(box); else before.parentNode.insertBefore(box, before);
      lhaWire(box, function (html) { box.querySelector(".ae-lhl").innerHTML = html; });
      track("Lettings town data");
    });
  }

  // ---------- Room rents in shared houses, and the instant rent estimate ----------
  var ROOM_WORD = { de: "Double room with en suite", ds: "Double room, shared bathroom", se: "Single room with en suite", ss: "Single room, shared bathroom" };
  function roomsHtml(v, place) {
    var ks = ["de", "ds", "se", "ss"].filter(function (k) { return v.rooms[k]; });
    var lo = Math.min.apply(null, ks.map(function (k) { return v.rooms[k][1]; })), hi = Math.max.apply(null, ks.map(function (k) { return v.rooms[k][2]; }));
    var span = Math.max(1, hi - lo), pos = function (x) { return Math.round(((x - lo) / span) * 100); };
    var tiles = ks.map(function (k) {
      var r = v.rooms[k];
      return '<div class="ae-rt">' + icon("bed") + '<div class="ae-rt-k">' + ROOM_WORD[k] + '</div><div class="ae-vc-big">\xA3' + n0(r[0]) + '<small> a week</small></div><div class="ae-vc-sub">about \xA3' + n0(Math.round(r[0] * 52 / 12)) + " a month</div>" +
        '<div class="ae-rg" role="img" aria-label="Most between \xA3' + r[1] + " and \xA3" + r[2] + ' a week"><span class="ae-rg-s" style="left:' + pos(r[1]) + "%;width:" + Math.max(2, pos(r[2]) - pos(r[1])) + '%"></span><span class="ae-rg-d" style="left:' + pos(r[0]) + '%"></span></div>' +
        '<div class="ae-rg-l">Most rooms \xA3' + n0(r[1]) + " to \xA3" + n0(r[2]) + " a week</div></div>";
    }).join("");
    var n = ks.reduce(function (a, k) { return a + v.rooms[k][3]; }, 0);
    return '<div class="ae-rts">' + tiles + "</div>" +
      (v.bills != null ? '<p class="ae-vc-b">' + badge(n0(v.bills) + "% include bills", "o") + " so compare like with like when you set a rent.</p>" : "") +
      '<p class="ae-src">Average asking rents from ' + n0(n) + " rooms advertised to let in " + esc(v.d || place) + ", " + esc(monthYear(v.at)) + ". Room types with too few adverts are left out.</p>";
  }
  var LT_ROOMS_AT = {
    "/lettings/guides/birmingham-landlord-licensing-selective-hmo": ["before", "main h2#questions"],
    "/lettings/guides/stafford-newcastle-under-lyme-hmo-rules": ["before", "main h2#questions"],
    "/lettings/guides/stoke-on-trent-hmo-rules-landlords": ["before", "main h2#questions"],
    "/lettings/guides/walsall-hmo-licensing-landlords": ["before", "main h2#questions"],
    "/lettings/guides/wolverhampton-hmo-rules-landlords": ["before", "main h2#questions"],
  };
  function doLtRooms() {
    var spot = ltSpot("rooms", LT_ROOMS_AT);
    if (!spot) return;
    var h = '<h2 id="room-rents">Room rents in shared houses near you</h2><p>What rooms in shared houses are advertised for around a postcode, by type of room.</p>' +
      '<form class="ae-acf" novalidate><div><label for="ae-rr-pc">Postcode</label><input id="ae-rr-pc" autocomplete="postal-code" autocapitalize="characters" maxlength="9" placeholder="For example ST4 2DF"></div><button type="submit">Show room rents</button></form>' +
      '<p class="ae-ltm" role="alert" hidden></p><div class="ae-rrr" aria-live="polite"></div>';
    var box = ltPlace(spot, h, "ae-rrw");
    var f = box.querySelector("form"), msg = box.querySelector(".ae-ltm"), out = box.querySelector(".ae-rrr");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = f.querySelector("input").value.trim().toUpperCase();
      msg.hidden = true;
      if (!/^[A-Z]{1,2}\\d[A-Z\\d]?(\\s*\\d[A-Z]{2})?$/.test(pc)) { msg.textContent = "Please enter a postcode, for example ST4 2DF."; msg.hidden = false; return; }
      out.innerHTML = '<p class="ae-src">Checking&hellip;</p>';
      getJson("/ae-data/lt/rooms?pc=" + encodeURIComponent(pc)).then(function (v) {
        out.innerHTML = "";
        if (!v || v.none) {
          msg.textContent = v && v.why === "outside" ? "That postcode is outside the area we cover." : v && v.why === "few" ? "There aren't enough rooms advertised around that postcode to give a fair figure." : "We couldn't get the figures just now. Please try again later.";
          msg.hidden = false; return;
        }
        out.innerHTML = roomsHtml(v, pc);
        track("Room rents");
      });
    });
  }
  var RV_TYPES = { "Terraced house": "T", "Semi-detached house": "S", "Detached house": "D", "Bungalow": "B", "Flat or maisonette": "F", "Shared house (HMO)": "H" };
  var RV_CONDS = { "Recently refurbished": "R", "Good": "G", "Dated but tidy": "D", "Needs work": "N" };
  var RV_WORD = { "terraced_house": "terraced house", "semi-detached_house": "semi-detached house", "detached_house": "detached house", "flat": "flat" };
  function doLtRent() {
    if (PATH !== "/lettings/rental-valuation") return;
    var done = D.getElementById("aec-done");
    if (!done || done.hidden || done.getAttribute("data-ae-rent")) return;
    done.setAttribute("data-ae-rent", "1");
    function val(id) { var x = D.getElementById(id); return x ? String(x.value || "").trim() : ""; }
    function txt(id) { var x = D.getElementById(id); return x && x.options ? x.options[x.selectedIndex].text : ""; }
    var pc = val("aec-pc").toUpperCase(), type = RV_TYPES[txt("aec-type")];
    if (!pc || !type) return;
    var box = D.createElement("div");
    box.className = "ae-d ae-rv";
    function show(h) { box.innerHTML = h; var p = done.querySelector("p"); if (p && p.nextSibling) done.insertBefore(box, p.nextSibling); else done.appendChild(box); }
    if (type === "H") {
      getJson("/ae-data/lt/rooms?pc=" + encodeURIComponent(pc)).then(function (v) {
        if (v && !v.none) { show("<h4>Room rents near you, while you wait</h4>" + roomsHtml(v, pc)); track("Rent estimate shown"); }
      });
      return;
    }
    var beds = txt("aec-beds"), b = beds === "Studio" ? 0 : parseInt(beds, 10) || 2;
    var q = "pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(val("aec-addr")) + "&type=" + type + "&beds=" + b + "&cond=" + (RV_CONDS[txt("aec-cond")] || "G");
    getJson("/ae-data/lt/rent?" + q).then(function (v) {
      if (!v || v.none || !v.month) return;
      var u = v.used, home = (u.bedrooms ? u.bedrooms + "-bedroom " : "studio ") + (RV_WORD[u.property_type] || "home");
      var used = [
        "about " + n0(u.internal_area) + " sq ft of floor space (" + (v.areaFrom === "epc" ? "from its energy certificate" : "typical for a home this size, as we couldn't match its energy certificate") + ")",
        "built " + (u.construction_date === "pre_1914" ? "before 1914" : u.construction_date === "2000_onwards" ? "since 2000" : "between 1914 and 2000") + (v.ageFrom === "epc" ? " (from the certificate)" : " (our assumption)"),
        u.bathrooms + (u.bathrooms === 1 ? " bathroom" : " bathrooms"),
        u.outdoor_space === "garden" ? "a garden" : "no garden",
        u.off_street_parking ? u.off_street_parking + " parking space" : "no off-road parking",
      ];
      show("<div class=\\"ae-vc-h\\">" + icon("pound") + "<span>Your instant estimate</span></div><p class=\\"ae-rv-big\\">About <b>\xA3" + n0(v.month) + " a month</b> <span>(\xA3" + n0(v.week) + " a week)</span></p><p class=\\"ae-vc-b\\">" + badge("Computer estimate", "o") + "</p>" +
        "<p>For a " + esc(home) + " in " + esc(v.pc) + ". It assumes " + used.slice(0, -1).join(", ") + " and " + used[used.length - 1] + ".</p>" +
        "<p>We'll still look at the property's details and send you our own view, which takes in what a computer model can't see.</p>" +
        '<p class="ae-src">A computer estimate based on homes advertised to let nearby. It is not a valuation or a guarantee of rent.</p>');
      track("Rent estimate shown");
    });
  }

  // ---------- Investor sign-up: email me tenanted homes we list or auction (a buyer entry, same route as /register) ----------
  var TS_KEY = "0x4AAAAAAGbGdV-0Ls9gjPTq";
  function whenTs(g) {
    if (W.turnstile && W.turnstile.render) return g();
    (W.__aeLbQ = W.__aeLbQ || []).push(g);
    if (W.__aeLbTsJs) return; W.__aeLbTsJs = 1;
    W.__aeLbTs = function () { var q = W.__aeLbQ || []; W.__aeLbQ = []; q.forEach(function (x) { try { x(); } catch (e) {} }); };
    var sc = D.createElement("script"); sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs"; sc.async = true; D.head.appendChild(sc);
  }
  var INV_AT = { "/lettings": ["after", "main section#guides"], "/landlords-and-investors": ["before", "main h2#l7"] };
  var INV_BUDGETS = ["Up to \xA3100,000", "Up to \xA3150,000", "Up to \xA3200,000", "Up to \xA3250,000", "Up to \xA3300,000", "Up to \xA3400,000", "Up to \xA3500,000", "Up to \xA3750,000", "\xA3750,000+"];
  function doInvestor() {
    var spot = ltSpot("investor", INV_AT);
    if (!spot) return;
    var id = "ae-inv" + Math.random().toString(36).slice(2, 6);
    function fld(n, label, type, ac, extra) { return '<div class="ae-invf"><label for="' + id + n + '">' + label + '</label><input id="' + id + n + '" name="' + n + '" type="' + type + '" autocomplete="' + ac + '"' + (extra || "") + "></div>"; }
    var h = '<div class="ae-inv">' + icon("home") + '<div class="ae-inv-b"><h2 id="tenanted-homes">Tenanted homes for investors</h2>' +
      "<p>Want a home that comes with a tenant already paying rent? Leave your details and we'll email you when we list or auction one in the areas you choose. We've just opened, so there aren't any yet.</p>" +
      '<form class="ae-invform" novalidate>' + fld("name", "Full name", "text", "name") + fld("email", "Email", "email", "email") + fld("phone", "Phone", "tel", "tel") +
      fld("areas", "Areas you're interested in", "text", "off", ' placeholder="For example Stoke, Walsall"') +
      '<div class="ae-invf"><label for="' + id + 'budget">Budget</label><select id="' + id + 'budget" name="budget"><option value="">Choose</option>' + INV_BUDGETS.map(function (x) { return "<option>" + x + "</option>"; }).join("") + "</select></div>" +
      '<div class="ae-invhp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<p class="ae-invc">We\\'ll use your details to email you tenanted homes we list or auction, and you can ask us to stop at any time. See our <a href="/privacy">privacy notice</a>.</p>' +
      '<div class="ae-ts"></div><p class="ae-ltm" role="alert" hidden></p><button type="submit">Email me tenanted homes</button></form></div></div>';
    var box = ltPlace(spot, h, "ae-invw");
    var f = box.querySelector("form"), msg = box.querySelector(".ae-ltm"), tsb = box.querySelector(".ae-ts");
    function renderTs() {
      if (tsb.__w != null || tsb.__q) return; tsb.__q = 1;
      whenTs(function () { try { tsb.__w = W.turnstile.render(tsb, { sitekey: TS_KEY, size: "flexible", appearance: "interaction-only", callback: function (t) { f.__tok = t; }, "expired-callback": function () { f.__tok = ""; }, "error-callback": function () { f.__tok = ""; } }); } catch (e) {} });
    }
    f.addEventListener("focusin", renderTs);
    function v(n) { return String((f.elements[n] || {}).value || "").trim(); }
    function say(t) { msg.textContent = t; msg.hidden = !t; }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (f.__busy) return;
      if (!v("name") || !v("areas")) return say("Please give your name and at least one area.");
      if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v("email"))) return say("Please check your email address.");
      if (v("phone").replace(/\\D/g, "").length < 10) return say("Please check your phone number.");
      say(""); renderTs(); f.__busy = 1;
      var btn = f.querySelector("button"), lab = btn.textContent; btn.disabled = true; btn.textContent = "Sending...";
      function fail(t) { f.__busy = 0; btn.disabled = false; btn.textContent = lab; say(t); }
      var t0 = Date.now();
      (function wait() {
        var tok = f.__tok;
        if (!tok && W.turnstile && tsb.__w != null) { try { tok = W.turnstile.getResponse(tsb.__w); } catch (x) {} }
        if (!tok) { if (Date.now() - t0 > 12000) return fail("Please complete the security check above the button, then press it again."); return setTimeout(wait, 150); }
        var fd = new FormData();
        fd.append("form", "buyer");
        ["name", "phone", "email", "areas", "budget", "website"].forEach(function (n) { fd.append(n, v(n)); });
        fd.append("type", "Investment"); fd.append("position", "Landlord or investor"); fd.append("route", "Both");
        fd.append("notes", "INVESTOR ALERTS: email tenanted homes we list or auction. Sent from the form on " + PATH);
        fd.append("cf-turnstile-response", tok);
        fetch("/register/submit", { method: "POST", body: fd }).then(function (x) { return x.json(); }).then(function (j) {
          if (!j || !j.ok) throw new Error((j && j.error) || "error");
          var first = v("name").split(/\\s+/)[0];
          f.outerHTML = '<p class="ae-invdone" role="status" tabindex="-1"><b>Thank you' + (first ? ", " + esc(first) : "") + ".</b> We'll email you when we have a tenanted home in the areas you chose.</p>";
          track("Investor alerts sign-up");
        }).catch(function (err) {
          f.__tok = ""; try { W.turnstile.reset(tsb.__w); } catch (x) {}
          fail(String(err && err.message).indexOf("check") > -1 ? "Please complete the security check and try again." : "Sorry, that did not send. Please try again, or call us on 0121 815 0208.");
        });
      })();
    });
  }

  function doLtLha() {
    var spot = ltSpot("lha", LT_LHA_AT);
    if (!spot) return;
    getJson("/ae-data/lt/lha").then(function (v) {
      if (!v || !v.groups) return;
      var id = "ae-lha" + Math.random().toString(36).slice(2, 7), first = v.groups[0].areas[0];
      var opts = v.groups.map(function (g) {
        return '<optgroup label="' + esc(g.county) + '">' + g.areas.map(function (a) { return "<option>" + esc(a.name) + "</option>"; }).join("") + "</optgroup>";
      }).join("");
      var h = '<h2 id="housing-benefit-rates">Housing benefit rates near you</h2><p>The most that Universal Credit counts towards a tenant\\'s rent each month depends on the rate area the home is in. Enter a postcode, or pick an area. The rates have been frozen at ' + esc(v.since) + " levels.</p>" +
        '<div class="ae-lhrow">' + lhaForm(id) + '<div class="aec-ff ae-lhs"><label for="' + id + '">Or pick a rate area</label><select id="' + id + '">' + opts + "</select></div></div>" +
        '<div class="ae-lhl"><p>The <b>' + esc(first.name) + "</b> rate area.</p>" + lhaList(first.r) + "</div>" + lhaSrc(v.year);
      var box = ltPlace(spot, h, "ae-ltl");
      lhaWire(box, function (html, a) {
        box.querySelector(".ae-lhl").innerHTML = html;
        var sel = box.querySelector("select");
        if ([].some.call(sel.options, function (o) { return o.text === a.area; })) sel.value = a.area;
      });
      var all = {};
      v.groups.forEach(function (g) { g.areas.forEach(function (a) { all[a.name] = a.r; }); });
      box.querySelector("select").addEventListener("change", function (e) { box.querySelector(".ae-lhl").innerHTML = "<p>The <b>" + esc(e.target.value) + "</b> rate area.</p>" + lhaList(all[e.target.value] || first.r); });
    });
  }

  // ---------- Drive times (part "drive"): Birmingham, the airport and the nearest motorway, clear roads ----------
  function mins(n) { n = Math.round(n); return n >= 60 ? Math.floor(n / 60) + " hr" + (n % 60 ? " " + (n % 60) + " min" : "") : n + " min"; }
  function minsBig(n) { n = Math.round(n); return n >= 60 ? Math.floor(n / 60) + "<small> hr</small>" + (n % 60 ? " " + (n % 60) + "<small> min</small>" : "") : n + "<small> min</small>"; }
  function driveHtml(v, from) {
    var card = function (label, n, note) {
      return '<div class="ae-rt">' + icon("car") + '<p class="ae-rt-k">' + label + '</p><div class="ae-vc-big">' + minsBig(n) + "</div>" + (note ? '<p class="ae-vc-sub">' + note + "</p>" : "") + "</div>";
    };
    var h = '<h2 id="drive-times">Drive times from ' + esc(from) + "</h2><p>How long the drive takes by car with clear roads. Allow longer at rush hour.</p>" +
      '<div class="ae-rts ae-drv">' + card("Birmingham city centre", v.city, "to New Street station") + card("Birmingham Airport", v.air, "") + card("Nearest motorway", v.mway, esc(v.j)) + "</div>";
    return h + '<p class="ae-src">Worked out from OpenStreetMap road data with the OSRM route planner, from the middle of the postcode sector, so a single home may be a minute or two either way. Times assume no traffic. Road data \xA9 OpenStreetMap contributors, ODbL.</p>';
  }
  function doStreetDrive() {
    var t = streetSection("__aeDriveDone");
    if (!t) return;
    getJson("/ae-data/drive/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || !(v.city > 0)) { t.sec.remove(); return; }
      css();
      t.sec.innerHTML = driveHtml(v, v.name);
      glance("drive", "car", "Birmingham by car", minsBig(v.city), esc(v.j) + " in " + mins(v.mway), "drive-times");
      aeShow(t.sec);
      track("Drive times shown");
    });
  }
  function doDrive() {
    var holder = areaSlot("drive-times");
    if (!holder) return;
    getJson("/ae-data/drive?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !(v.city > 0)) { holder.remove(); return; }
      var h = driveHtml(v, v.name).replace(/^<h2 id="drive-times">[^<]*<\\/h2>/, "");
      fillSlot(holder, "drive-times", "Drive times from " + esc(v.name), h);
    });
  }

  // ---------- Street "at a glance" panel (part "glance") ----------
  // A dark band of tiles near the top of a street page, one per data box, each linking down to its box. Tiles fill in
  // as each box's data arrives, always in the same order; the band shows once three tiles are in.
  var GL_ORDER = ["sqf", "bb", "energy", "flood", "transport", "drive", "ctax", "noise", "tenure", "planning", "nearby"];
  function glancePanel() {
    if (W.__aeGlance !== undefined) return;
    W.__aeGlance = null;
    var m = /^\\/house-prices\\/([a-z0-9]+)\\/([a-z0-9-]+)$/i.exec(PATH);
    var at = m && D.getElementById("sales");
    if (!at || !D.getElementById("selling")) return;
    var h1 = D.querySelector("h1"), name = h1 ? String(h1.textContent).split(",")[0].trim() : "";
    if (!name || name.length > 60) name = "This street";
    var box = D.createElement("section");
    box.className = "ae-gl";
    box.hidden = true;
    box.setAttribute("aria-label", name + " at a glance");
    box.innerHTML = '<div class="ae-gl-k">' + esc(name) + ' at a glance</div><div class="ae-gl-g">' +
      GL_ORDER.map(function (k) { return '<a class="ae-gl-t" data-k="' + k + '" hidden></a>'; }).join("") +
      '</div><p class="ae-gl-f">Tap a tile for the details further down this page.</p>';
    at.parentNode.insertBefore(box, at);
    W.__aeGlance = box;
  }
  function glance(k, ic, label, big, note, id) {
    var box = W.__aeGlance;
    if (!box || !on("glance")) return;
    var t = box.querySelector('[data-k="' + k + '"]');
    if (!t) return;
    t.href = "#" + id;
    t.innerHTML = icon(ic) + '<span class="ae-gl-l">' + label + "</span><b>" + big + "</b>" + (note ? "<small>" + note + "</small>" : "");
    t.hidden = false;
    if (box.hidden && box.querySelectorAll(".ae-gl-t:not([hidden])").length >= 3) aeShow(box);
  }
  function capFirst(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- Broadband for every postcode (Ofcom Connected Nations 2026; part "bbpc") ----------
  // An HD film is about 5 GB: how long it takes at each speed, to make the numbers mean something.
  var BB_ROWS = [["gig", "Gigabit", "1,000 Mbps", "an HD film downloads in under a minute"],
    ["u300", "Ultrafast", "300 Mbps or more", "an HD film in about 2 minutes"],
    ["sf", "Superfast", "30 Mbps or more", "an HD film in about 20 minutes"]];
  function bbLevel(v) { return v.gig >= 50 ? ["g", "Gigabit"] : v.u300 >= 50 ? ["g", "Ultrafast"] : v.sf >= 50 ? ["w", "Superfast"] : ["b", "Slower than superfast"]; }
  function bbLadder(v) {
    return '<div class="ae-bbl">' + BB_ROWS.map(function (r) {
      var p = Math.max(0, Math.min(100, v[r[0]]));
      return '<div class="ae-bbr"><div class="ae-bbn"><b>' + r[1] + "</b><span>" + r[2] + '</span></div><div class="ae-bbm"><i><em style="width:' + p + '%"></em></i><small>' + capFirst(r[3]) + '</small></div><div class="ae-bbp">' + p + "%</div></div>";
    }).join("") + "</div>";
  }
  var BB_SRC = '<p class="ae-src">The share of addresses at each postcode that can get each speed, from Ofcom Connected Nations 2026 (coverage at July 2026), Open Government Licence. What you actually get depends on the package you buy. To check one address, use <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\\'s broadband checker</a>.</p>';
  function bbResult(v) {
    var l = bbLevel(v.v);
    var h = '<div class="ae-bbx"><div class="ae-vc-h">' + icon("wifi") + "<span>" + esc(v.pc) + "</span>" + badge(l[1], l[0]) + "</div>";
    h += "<p>" + (v.v.gig >= 99.5 ? "Every address at " + esc(v.pc) + " can get gigabit broadband." :
      v.v.gig > 0 ? v.v.gig + "% of addresses at " + esc(v.pc) + " can get gigabit broadband." :
      "Gigabit broadband hasn't reached " + esc(v.pc) + " yet. " + (v.v.sf >= 99.5 ? "Every address can get superfast." : v.v.sf + "% of addresses can get superfast.")) +
      (v.v.nod > 0 ? " " + v.v.nod + "% can't get a decent 10 Mbps service from a fixed line." : "") + "</p>";
    h += bbLadder(v.v);
    if (v.area) h += '<p class="ae-src" style="margin-top:6px">Across ' + esc(v.d) + ", gigabit reaches " + v.area.gig + "% of addresses on average.</p>";
    return h + "</div>";
  }
  function bbChecker(host, title) {
    if (!host || host.querySelector(".ae-bbc")) return;
    var w = D.createElement("div");
    w.className = "ae-bbc";
    var id = "ae-bbpc-" + Math.random().toString(36).slice(2, 7);
    w.innerHTML = (title ? "<h3>" + title + "</h3>" : "") + '<form class="ae-acf" novalidate><div><label for="' + id + '">Postcode</label><input id="' + id + '" autocomplete="postal-code" placeholder="For example WS13 6EU" maxlength="9"></div><button type="submit">Check broadband</button></form><div class="ae-bbo" aria-live="polite"></div>';
    host.appendChild(w);
    var out = w.querySelector(".ae-bbo");
    w.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = w.querySelector("input").value.trim();
      if (!/^[A-Za-z]{1,2}\\d[A-Za-z\\d]?\\s*\\d[A-Za-z]{2}$/.test(pc)) { out.innerHTML = '<p class="ae-ltm">Please type a full postcode, like WS13 6EU.</p>'; return; }
      out.innerHTML = '<p class="ae-ltw">Checking\u2026</p>';
      getJson("/ae-data/bb/pc?pc=" + encodeURIComponent(pc)).then(function (v) {
        if (v && v.v) { out.innerHTML = bbResult(v); track("Broadband checked"); return; }
        var why = v && v.why;
        out.innerHTML = '<p class="ae-ltw">' + (why === "area" ? "That postcode is outside the areas we cover. " : why === "unknown" ? "We don't have Ofcom figures for that postcode. It may be new or business only. " : "Sorry, that didn't work. ") +
          'You can check any address on <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\\'s broadband checker</a>.</p>';
      });
    });
  }
  function doStreetBB() {
    var t = streetSection("__aeBBDone");
    if (!t) return;
    getJson("/ae-data/bb/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || !v.all) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), a = v.all;
      var h = '<h2 id="broadband">Broadband on ' + nm + "</h2>";
      h += "<p>" + (a.gig >= 99.5 ? "<b>Every address</b> on " + nm + " can get gigabit broadband, the fastest kind." :
        a.gig >= 1 ? "<b>" + a.gig + "% of addresses</b> on " + nm + " can get gigabit broadband, the fastest kind." :
        "Gigabit broadband hasn't reached " + nm + " yet, but " + (a.sf >= 99.5 ? "every address" : a.sf + "% of addresses") + " can get superfast broadband of 30 Mbps or more.") +
        (v.area ? " Across " + esc(v.d) + " it's " + v.area.gig + "%." : "") + "</p>";
      h += bbLadder(a);
      if (v.pcs.length > 1) {
        h += '<p class="ae-bbk">By postcode</p><ul class="ae-bbch">' + v.pcs.map(function (p) {
          var l = bbLevel(p);
          return "<li>" + dot(l[0]) + "<b>" + esc(p.pc) + "</b> " + l[1] + "</li>";
        }).join("") + "</ul>";
        if (v.more) h += '<p class="ae-src" style="margin-top:4px">And ' + v.more + " more postcodes.</p>";
      }
      h += "<div data-ae-bbc></div>" + BB_SRC;
      t.sec.innerHTML = h;
      bbChecker(t.sec.querySelector("[data-ae-bbc]"), "Check another postcode");
      aeShow(t.sec);
      glance("bb", "wifi", "Gigabit broadband", a.gig + "%", "of addresses can get it", "broadband");
    });
  }
  function doBBTools() {
    var spot = D.querySelector("[data-ae-bb-tool]");
    if (spot && !spot.getAttribute("data-ae-done")) { spot.setAttribute("data-ae-done", "1"); css(); bbChecker(spot, "Check broadband for any postcode"); }
  }

  // ---------- Planning applications near a street or postcode (part "planapps") ----------
  var PA_WORD = { a: ["Approved", "g"], r: ["Refused", "b"], w: ["Withdrawn", "n"], p: ["Waiting for a decision", "w"], o: ["Decided", "n"] };
  function monShort(iso) { var p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1].slice(0, 3) + " " + p[0] : ""; }
  function planHtml(v, where) {
    if (!v || v.pending) return '<p class="ae-ltw">We\\'ve had a lot of lookups today. Please try again tomorrow, or <a href="https://wa.me/441218150208" class="ae-wa-btn" target="_blank" rel="noopener">WhatsApp us</a> and we\\'ll look it up for you.</p>';
    if (v.why === "area") return '<p class="ae-ltw">That postcode is outside the areas we cover.</p>';
    if (v.none || !v.items || !v.items.length) return '<p class="ae-ltw">No planning applications were found within a quarter of a mile of ' + esc(where) + " in the last two years.</p>";
    var chips = [];
    if (v.a) chips.push(badge(v.a + " approved", "g"));
    if (v.r) chips.push(badge(v.r + " refused", "b"));
    if (v.p) chips.push(badge(v.p + " waiting", "w"));
    if (v.w) chips.push(badge(v.w + " withdrawn", "n"));
    var h = '<div class="ae-pa-s">' + chips.join(" ") + "</div>";
    if (v.homes) h += "<p>" + (v.homes === v.n ? "All " + v.n : v.homes + " of the " + v.n) + " were home improvements, such as extensions, lofts and porches." + (v.a && v.homes ? " A good sign of what the council is likely to accept nearby." : "") + "</p>";
    h += '<ol class="ae-pa">' + v.items.map(function (x) {
      var w = PA_WORD[x.o] || PA_WORD.o, word = x.o === "o" && x.dec ? x.dec : w[0];
      var when = x.decided ? "Decided " + monShort(x.decided) : x.recv ? "Applied " + monShort(x.recv) : "";
      return '<li><div class="ae-pa-h">' + badge(esc(word), w[1]) + (x.cat ? '<span class="ae-pa-c">' + esc(x.cat) + "</span>" : "") + "</div>" +
        '<p class="ae-pa-p">' + esc(x.prop) + "</p>" +
        '<p class="ae-pa-m">' + [esc(x.addr), x.mi != null ? (x.mi < 0.1 ? "under 0.1 miles" : x.mi.toFixed(1) + " miles") + " away" : "", when].filter(Boolean).join(" \xB7 ") +
        (x.url ? ' \xB7 <a href="' + esc(x.url) + '" target="_blank" rel="noopener">See it on the council\\'s website</a>' : "") + "</p></li>";
    }).join("") + "</ol>";
    h += '<p class="ae-src">The ' + v.n + " nearest applications within a quarter of a mile of " + esc(v.pc || where) + " in the last two years, from councils' planning registers" + (v.at ? ", checked " + longDate(v.at) : "") + ". New applications can take a few weeks to appear. Always check the council's website before you rely on one.</p>";
    return h;
  }
  function doStreetPlanApps() {
    var t = streetSection("__aePlanAppsDone");
    if (!t) return;
    css();
    var nm = esc((D.querySelector("h1") || {}).textContent ? String(D.querySelector("h1").textContent).split(",")[0].trim() : "this street");
    t.sec.innerHTML = '<h2 id="planning-applications">Planning applications near ' + nm + "</h2>" +
      "<p>See what neighbours have asked to build within a quarter of a mile over the last two years, and what the council decided. Useful before you buy, and a good guide to what you might be allowed to build yourself.</p>" +
      '<button type="button" class="ae-pa-b">Show planning applications</button><div class="ae-pa-o" aria-live="polite"></div>';
    var btn = t.sec.querySelector(".ae-pa-b"), out = t.sec.querySelector(".ae-pa-o");
    btn.addEventListener("click", function () {
      btn.disabled = true; btn.textContent = "Looking up\u2026";
      getJson("/ae-data/planapps/street?d=" + t.d + "&s=" + t.s).then(function (v) {
        btn.remove();
        out.innerHTML = planHtml(v, (v && v.name) || nm);
        track("Planning applications shown");
      });
    });
    t.sec.hidden = false;
  }
  function doPlanTool() {
    var spot = D.querySelector("[data-ae-plan-tool]");
    if (!spot || spot.getAttribute("data-ae-done")) return;
    spot.setAttribute("data-ae-done", "1");
    css();
    var id = "ae-papc";
    spot.innerHTML = '<div class="ae-pat"><form class="ae-acf" novalidate><div><label for="' + id + '">Postcode</label><input id="' + id + '" autocomplete="postal-code" placeholder="For example WS13 6EU" maxlength="9"></div><button type="submit">Show planning applications</button></form><div class="ae-pa-o" aria-live="polite"></div></div>';
    var out = spot.querySelector(".ae-pa-o");
    spot.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = spot.querySelector("input").value.trim();
      if (!/^[A-Za-z]{1,2}\\d[A-Za-z\\d]?\\s*\\d[A-Za-z]{2}$/.test(pc)) { out.innerHTML = '<p class="ae-ltm">Please type a full postcode, like WS13 6EU.</p>'; return; }
      out.innerHTML = '<p class="ae-ltw">Looking up\u2026</p>';
      getJson("/ae-data/planapps/pc?pc=" + encodeURIComponent(pc)).then(function (v) {
        out.innerHTML = planHtml(v, pc.toUpperCase());
        track("Planning applications shown");
      });
    });
  }

  // ---------- Monthly cost and cash needed to buy, on /buy (part "buycalc"; Bank of England typical rates) ----------
  // Stamp duty for England from 1 April 2025: [band top, rate]. First-time buyers pay nothing to \xA3300,000 and 5% to
  // \xA3500,000 (above \xA3500,000 the normal rates apply); a second home or buy-to-let pays 5% more on the whole price.
  var SD_BANDS = [[125000, 0], [250000, 2], [925000, 5], [1500000, 10], [Infinity, 12]];
  function sdBands(p, bands) { var t = 0, lo = 0; bands.forEach(function (b) { if (p > lo) t += (Math.min(p, b[0]) - lo) * b[1] / 100; lo = b[0]; }); return Math.round(t); }
  function stampDuty(p, who) {
    if (who === "ftb" && p <= 500000) return sdBands(p, [[300000, 0], [500000, 5]]);
    return sdBands(p, SD_BANDS) + (who === "second" && p >= 40000 ? Math.round(p * 0.05) : 0);
  }
  function monthly(loan, ratePct, years) {
    var r = ratePct / 1200, n = years * 12;
    return r > 0 ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n;
  }
  function doBuyCalc() {
    if (PATH !== "/buy" || D.getElementById("ae-buyc")) return;
    var sd = D.getElementById("stamp-duty");
    if (!sd || !sd.parentNode) return;
    css();
    var sec = D.createElement("section");
    sec.id = "ae-buyc";
    sec.className = "ae-buyc";
    sec.hidden = true;
    sd.parentNode.insertBefore(sec, sd.nextSibling);
    rates().then(function (r) {
      if (!r || !r.fix2 || !r.fix5 || !r.fix2s) { sec.remove(); return; }
      var st = { price: 250000, dep: 10, years: 30, fix: 5, who: "ftb", rate: null, edited: false };
      var src = D.getElementById("bx-price");
      function readSrc() { var v = src ? parseInt(String(src.value).replace(/[^0-9]/g, ""), 10) : NaN; return v >= 50000 && v <= 5000000 ? v : null; }
      if (readSrc()) st.price = readSrc();
      function seg(name, opts, cur) {
        return '<div class="ae-bc-q" role="group" aria-label="' + esc(name) + '"><span>' + esc(name) + '</span><div class="ae-bc-seg">' + opts.map(function (o) {
          return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (String(o[0]) === String(cur) ? "true" : "false") + '">' + o[1] + "</button>";
        }).join("") + "</div></div>";
      }
      function typical() {
        // Bank of England averages: 2- and 5-year fixed for a 25% deposit; 2-year fixed for a 5% deposit.
        if (st.dep >= 25) return st.fix === 2 ? [r.fix2.rate, "the typical 2-year fixed rate for a 25% deposit"] : [r.fix5.rate, "the typical 5-year fixed rate for a 25% deposit"];
        return [r.fix2s.rate, st.dep < 10 ? "the typical 2-year fixed rate for a 5% deposit" : "the typical rate for a 5% deposit (lenders don't publish one for " + st.dep + "%, so yours may well be lower)"];
      }
      var when = monthYear(r.fix5.month + "-01");
      sec.innerHTML = '<div class="ae-bc-in"><div class="ae-bc-top"><p class="ae-bc-k">Live rates, ' + esc(when) + '</p><h2 id="monthly-cost">What it costs you each month</h2><p class="ae-bc-lede">Your mortgage payment and the cash you need on day one, using the typical rates lenders are charging right now.</p></div>' +
        '<div class="ae-bc-g"><div class="ae-bc-ctl">' +
        '<div class="ae-bc-q"><span>Price</span><div class="ae-bc-pr"><b data-o="price"></b><input type="range" min="50000" max="1000000" step="5000" aria-label="Purchase price" data-i="price"></div></div>' +
        seg("Your deposit", [[5, "5%"], [10, "10%"], [15, "15%"], [25, "25%"], [40, "40%"]], st.dep) +
        seg("Mortgage term", [[25, "25 years"], [30, "30 years"], [35, "35 years"]], st.years) +
        seg("Fixed for", [[2, "2 years"], [5, "5 years"]], st.fix) +
        seg("You are", [["ftb", "A first-time buyer"], ["move", "Moving home"], ["second", "Buying a second home"]], st.who) +
        '<div class="ae-bc-q"><span>Interest rate</span><div class="ae-bc-rt"><input inputmode="decimal" aria-label="Interest rate, per cent" data-i="rate"><em>%</em><small data-o="ratewhy"></small></div></div>' +
        '</div><div class="ae-bc-out"><div class="ae-bc-m"><span>Each month</span><b data-o="pm"></b><small data-o="pmwhy"></small></div><div class="ae-bc-st" data-o="stress"></div>' +
        '<div class="ae-bc-cash"><span>Cash you need on day one</span><b data-o="cash"></b><ul data-o="cashlist"></ul></div>' +
        '<a class="ae-bc-cta" href="/register">Tell us your budget</a></div></div>' +
        '<p class="ae-bc-f">A guide, not advice. Rates are Bank of England averages across lenders, updated automatically; your own rate depends on your deposit, income and credit history, and many deals have fees. Repayment mortgage. Solicitor and survey figures are typical, so ask for quotes. Stamp duty is for England, for UK residents. Your home may be repossessed if you do not keep up repayments on your mortgage.</p></div>';
      var range = sec.querySelector('[data-i="price"]'), rateIn = sec.querySelector('[data-i="rate"]');
      function o(k) { return sec.querySelector('[data-o="' + k + '"]'); }
      function gbp(x) { return "\xA3" + n0(x); }
      function draw() {
        var t = typical();
        if (!st.edited) { st.rate = +(+t[0]).toFixed(2); rateIn.value = String(st.rate); }
        o("ratewhy").textContent = st.edited ? "Your own rate. Clear it to go back to the typical rate." : "That's " + t[1] + ". Change it if you've been quoted a rate.";
        range.value = String(Math.min(1000000, st.price));
        o("price").textContent = gbp(st.price);
        var dep = Math.round(st.price * st.dep / 100), loan = st.price - dep, pm = monthly(loan, st.rate, st.years), pm1 = monthly(loan, st.rate + 1, st.years);
        o("pm").textContent = gbp(pm);
        o("pmwhy").textContent = "On a " + gbp(loan) + " mortgage over " + st.years + " years at " + st.rate + "%, fixed for " + st.fix + " years.";
        o("stress").innerHTML = "If rates were 1% higher when your fixed rate ends, it would be about <b>" + gbp(pm1) + "</b> a month.";
        var sdt = stampDuty(st.price, st.who), sol = 1800, surv = 600, id = 60;
        var rows = [["Deposit", dep], ["Stamp duty", sdt], ["Solicitor and searches (typical)", sol], ["Survey (typical)", surv], ["Our ID checks", id]];
        var tot = rows.reduce(function (a, x) { return a + x[1]; }, 0);
        o("cash").textContent = gbp(tot);
        o("cashlist").innerHTML = rows.map(function (x) { return '<li><span>' + esc(x[0]) + '</span><i><em style="width:' + Math.max(1, Math.round(x[1] / tot * 100)) + '%"></em></i><b>' + gbp(x[1]) + "</b></li>"; }).join("");
        sec.querySelectorAll(".ae-bc-seg button").forEach(function (b) {
          var g = b.closest(".ae-bc-q").getAttribute("aria-label"), v = b.getAttribute("data-v");
          var cur = g === "Your deposit" ? st.dep : g === "Mortgage term" ? st.years : g === "Fixed for" ? st.fix : st.who;
          b.setAttribute("aria-pressed", String(v) === String(cur) ? "true" : "false");
        });
      }
      sec.addEventListener("click", function (e) {
        var b = e.target.closest(".ae-bc-seg button");
        if (!b) return;
        var g = b.closest(".ae-bc-q").getAttribute("aria-label"), v = b.getAttribute("data-v");
        if (g === "Your deposit") st.dep = +v; else if (g === "Mortgage term") st.years = +v; else if (g === "Fixed for") st.fix = +v; else st.who = v;
        draw();
      });
      range.addEventListener("input", function () { st.price = +range.value; draw(); });
      rateIn.addEventListener("input", function () {
        var v = parseFloat(String(rateIn.value).replace(",", "."));
        if (rateIn.value.trim() === "") { st.edited = false; draw(); return; }
        if (v > 0 && v < 20) { st.edited = true; st.rate = v; var keep = rateIn.value; draw(); rateIn.value = keep; }
      });
      // Follow the stamp duty calculator's price above.
      function follow() { var v = readSrc(); if (v && v !== st.price) { st.price = v; draw(); } }
      if (src) { src.addEventListener("input", follow); src.addEventListener("change", follow); }
      var sl = sd.querySelector('input[type="range"]');
      if (sl) sl.addEventListener("input", function () { setTimeout(follow, 0); });
      draw();
      sec.hidden = false;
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
      if (on("glance")) glancePanel();
      if (on("sqf")) doStreetSqf();
      if (on("tenure")) doStreetTenure();
      if (on("street")) doStreetEpc();
      if (on("flood")) doStreetFlood();
      if (on("bbpc")) { doStreetBB(); doBBTools(); }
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
      if (on("planapps")) { doStreetPlanApps(); doPlanTool(); }
      if (on("greenbelt")) doStreetCountryside();
      if (on("hmo")) doStreetHmo();
      if (on("brownfield")) doStreetBrownfield();
      if (on("places")) doStreetPlaces();
      if (on("noise")) doStreetNoise();
      if (on("transport")) { doStreetTransport(); doTransport(); }
      if (on("drive")) { doStreetDrive(); doDrive(); }
      if (on("ctax")) { doStreetCtax(); doHomeCtax(); }
      if (on("history")) doHomeSold();
      if (on("areacheck")) { doAreaIv(); doAreaTool(); }
      if (on("comrents")) doComRents();
      if (on("comtools")) doComTools();
      if (on("reviews")) doReviews();
      if (on("lettings")) { doLtCheck(); doLtTown(); doLtLha(); }
      if (on("rooms")) { doLtRooms(); doLtRent(); }
      if (on("investor")) doInvestor();
      if (on("buycalc")) doBuyCalc();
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
async function planningForPostcode(env, pc, pointImpl, fetchImpl) {
  const p = String(pc || "").toUpperCase().replace(/\s+/g, " ").trim();
  if (!/^[A-Z]{1,2}\d[A-Z\d]? \d[A-Z]{2}$/.test(p)) return { none: true, why: "pc" };
  const key = "plan:pc:" + p.replace(" ", "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, 30)) return rec.v;
  const pt = await pointImpl(env, p, fetchImpl);
  if (!pt) return { none: true, why: "pc" };
  const pts = [{ lat: pt.lat, lng: pt.lng }];
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(planningUrl(pts), { headers: UA4 }, 12e3);
    if (r.ok) j = await r.json();
  } catch (e) {
  }
  if (!j || !Array.isArray(j.entities)) return rec ? rec.v : { none: true, why: "error" };
  const sum = summarise2(j.entities, pts);
  const v = { pc: p, inCa: (sum.ca.find((c) => c.in) || {}).n || "", a4: sum.a4.n > 0, a4names: sum.a4.names, tpz: sum.tpz > 0, lb: sum.lb.n, lbNames: sum.lb.names, at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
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
async function spendDay(env, kind, capVar, def = 10) {
  const raw = env[capVar];
  const cap = Math.max(0, parseInt(raw == null || raw === "" ? String(def) : raw, 10) || 0);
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
async function forStreet(env, kind, capVar, key, postcodes, ask2, parse, fetchImpl) {
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP)) return rec.v;
  if (!env.PROPERTYDATA_KEY) return { none: true };
  const pcs2 = (postcodes || []).map(cleanPostcode).filter(Boolean).slice(0, 2);
  if (!pcs2.length) return { none: true };
  for (const pc of pcs2) {
    if (!await spendDay(env, kind, capVar, 2)) return { pending: true };
    const j = await pdGet(env, ask2(pc), fetchImpl);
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
  const cap = Math.max(0, parseInt(env.CTAX_DAY == null ? "4" : env.CTAX_DAY, 10) || 0);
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
async function companyCheck(env, num2, fetchImpl) {
  if (!env.CH_KEY) return { none: true, why: "off" };
  const no = companyNumber(num2);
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
var NEW_SIC = { "68100": "Buying and selling own property", "68209": "Letting own property", "41100": "Property development" };
var OUR_PC = /^(B|CV|DY|ST|WS|WV|WR|TF|SY|DE1[3-5]|CW3)\d/;
async function newPropertyCompanies(env, days, fetchImpl, kv) {
  if (!env.CH_KEY) return { none: true, why: "off" };
  const n = Math.max(1, Math.min(31, parseInt(days, 10) || 7));
  const to = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const from = new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const key = "chnew:" + from + ":" + to;
  if (kv) {
    const rec = await kv.get(env, key);
    if (rec && rec.v && Date.now() - rec.at < 864e5) return rec.v;
  }
  const seen = /* @__PURE__ */ new Map();
  let failed = 0;
  for (const sic of Object.keys(NEW_SIC)) {
    let start = 0;
    for (let page = 0; page < 3; page++) {
      const j = await chGet(env, `/advanced-search/companies?sic_codes=${sic}&incorporated_from=${from}&incorporated_to=${to}&company_status=active&size=5000&start_index=${start}`, fetchImpl);
      if (!j || j.missing) {
        if (!j) failed++;
        break;
      }
      const items2 = j.items || [];
      for (const c of items2) {
        const a = c.registered_office_address || {};
        const pc = String(a.postal_code || "").toUpperCase().replace(/\s+/g, " ").trim();
        if (!OUR_PC.test(pc.replace(/\s/g, ""))) continue;
        const was = seen.get(c.company_number);
        if (was) {
          if (!was.what.includes(NEW_SIC[sic])) was.what.push(NEW_SIC[sic]);
          continue;
        }
        seen.set(c.company_number, {
          no: c.company_number,
          name: c.company_name,
          made: c.date_of_creation || "",
          what: [NEW_SIC[sic]],
          office: [a.premises, a.address_line_1, a.address_line_2, a.locality, a.region].filter(Boolean).join(", "),
          pc,
          url: "https://find-and-update.company-information.service.gov.uk/company/" + c.company_number
        });
      }
      start += items2.length;
      if (!items2.length || start >= (j.hits || 0)) break;
    }
  }
  if (failed === Object.keys(NEW_SIC).length) return { none: true, why: "error" };
  const items = [...seen.values()].sort((a, b) => (b.made || "").localeCompare(a.made || "") || a.pc.localeCompare(b.pc));
  const out = { from, to, n: items.length, items };
  if (kv && !failed) await kv.put(env, key, out, 2);
  return out;
}

// src/sanctions.js
var SANC_SEARCH = "https://search-uk-sanctions-list.service.gov.uk/";
function norm2(s) {
  return String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/['’`]/g, "").replace(/[^A-Z0-9]+/g, " ").trim();
}
var TITLES = /* @__PURE__ */ new Set(["MR", "MRS", "MS", "MISS", "DR", "PROF", "SIR", "LORD", "LADY", "HAJI", "SHEIKH", "MX"]);
var tokens = (s) => norm2(s).split(" ").filter((t) => t && !TITLES.has(t));
function lev(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = v[0];
    v[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = v[j];
      v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return v[b.length];
}
var same = (a, b) => a === b || a.length >= 5 && b.length >= 5 && lev(a, b) <= 1;
function score(qTokens, name) {
  const nt = name.split(" ").filter((t) => !TITLES.has(t));
  if (!qTokens.length || !nt.length) return 0;
  if (qTokens.join(" ") === nt.join(" ")) return 100;
  const used = /* @__PURE__ */ new Set();
  let hit = 0;
  for (const q of qTokens) {
    const j = nt.findIndex((t, k) => !used.has(k) && same(q, t));
    if (j >= 0) {
      used.add(j);
      hit++;
    }
  }
  if (hit < 2 && !(qTokens.length === 1 && nt.length === 1 && hit === 1)) return 0;
  const cover = hit / qTokens.length, back = hit / nt.length;
  if (cover === 1 && back === 1) return 95;
  if (cover === 1) return Math.round(70 + 20 * back);
  return Math.round(60 * cover * back);
}
var yearOf = (d) => {
  const m = /(\d{4})/.exec(String(d || ""));
  return m ? m[1] : "";
};
function searchIndex(idx, name, opts = {}) {
  const qt = tokens(name);
  if (!idx || !qt.length) return [];
  const want = opts.kind === "person" ? "I" : opts.kind === "company" ? "ES" : "IES";
  const y = yearOf(opts.dob);
  const out = [];
  for (const e of idx.e) {
    if (!want.includes(e[1])) continue;
    let best = 0;
    for (const n of e[3]) {
      const s = score(qt, n);
      if (s > best) best = s;
      if (best === 100) break;
    }
    if (best < 70) continue;
    let dobNote = "";
    if (y && e[4].length) {
      if (e[4].some((d) => yearOf(d) === y)) {
        dobNote = "same";
        best = Math.min(100, best + 5);
      } else {
        dobNote = "differs";
        best -= 25;
      }
    }
    if (best < 60) continue;
    out.push({
      id: e[0],
      type: e[1] === "I" ? "individual" : e[1] === "S" ? "ship" : "entity",
      name: e[2] || e[3][0],
      score: best,
      dob: e[4],
      dobNote,
      nat: e[5],
      regime: e[6],
      designated: e[7]
    });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 8);
}
var GROUPS = 40;
var PREP = /* @__PURE__ */ new WeakMap();
function prep(words2) {
  let p = PREP.get(words2);
  if (p) return p;
  p = /* @__PURE__ */ new Map();
  for (const t of Object.keys(words2.k)) if (t.length >= 5) {
    const g = t[0];
    if (!p.has(g)) p.set(g, []);
    p.get(g).push(t);
  }
  PREP.set(words2, p);
  return p;
}
function candidates(words2, name) {
  const qt = tokens(name);
  const need = Math.min(2, qt.length);
  const p = prep(words2);
  const hit = /* @__PURE__ */ new Map();
  qt.forEach((q, qi) => {
    const keys = words2.k[q] ? [q] : [];
    if (q.length >= 5) {
      for (const t of p.get(q[0]) || []) if (t !== q && Math.abs(t.length - q.length) <= 1 && same(q, t)) keys.push(t);
    }
    for (const t of keys) for (const i of words2.k[t]) {
      let s = hit.get(i);
      if (!s) hit.set(i, s = /* @__PURE__ */ new Set());
      s.add(qi);
    }
  });
  const out = [];
  for (const [i, s] of hit) if (s.size >= need) out.push(i);
  return out;
}
var MEM2 = /* @__PURE__ */ new Map();
async function sancJson(env, path, ttlS, fetchImpl) {
  const base = (env.DATA_URL || "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data").replace(/\/+$/, "");
  const url = base + "/sanctions/" + path;
  const m = MEM2.get(url);
  if (m && Date.now() - m.at < ttlS * 1e3) return m.j;
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, { cf: { cacheTtl: ttlS, cacheEverything: true } }, 9e3);
    if (!r.ok) return null;
    j = await r.json();
  } catch (e) {
    return null;
  }
  if (MEM2.size > 100) MEM2.clear();
  MEM2.set(url, { at: Date.now(), j });
  return j;
}
async function loadEntries(env, names, fetchImpl) {
  const meta = await sancJson(env, "meta.json", 600, fetchImpl);
  if (!meta || !meta.n || !meta.h) return { err: "no data" };
  const words2 = await sancJson(env, "words.json?h=" + meta.h, 86400, fetchImpl);
  if (!words2 || !words2.k) return { err: "no words" };
  const G = meta.groups || GROUPS;
  const want = /* @__PURE__ */ new Set();
  for (const x of names) for (const i of candidates(words2, x.name)) want.add(i);
  const need = [...new Set([...want].map((i) => i % G))].sort((a, b) => a - b);
  const e = [];
  for (const g of need) {
    const f = await sancJson(env, "b/" + g + ".json?h=" + meta.h, 86400, fetchImpl);
    if (!f || !f.e) return { err: "group " + g };
    for (const [i, x] of Object.entries(f.e)) if (want.has(+i)) e.push(x);
  }
  return { v: { listDate: meta.listDate || "", fetched: meta.built || "", n: meta.n, e } };
}
async function sanctionsCheck(env, names, fetchImpl) {
  const list = (names || []).filter((x) => x && tokens(x.name).length).slice(0, 40);
  if (!list.length) return { none: true, why: "input" };
  const m = await loadEntries(env, list, fetchImpl);
  if (!m.v) return { none: true, why: "list", err: m.err || "", search: SANC_SEARCH };
  const idx = m.v;
  const ld = Date.parse(idx.listDate || "");
  const stale = !!ld && Date.now() - ld > 21 * 864e5;
  return {
    list: { date: idx.listDate || "", fetched: idx.fetched || "", n: idx.n, stale },
    checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
    results: list.map((x) => {
      const hits = searchIndex(idx, x.name, x);
      return { name: String(x.name).slice(0, 120), role: x.role || "", dob: x.dob || "", clear: !hits.length, hits };
    }),
    source: "UK Sanctions List (FCDO)",
    search: SANC_SEARCH
  };
}
function chName(s) {
  const t = String(s || "").trim();
  const m = /^([^,]+),\s*(.+)$/.exec(t);
  return m ? `${m[2]} ${m[1]}` : t;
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
function sortKey(s) {
  const first = String(s || "").split(",")[0];
  const m = /(\d+)/.exec(first);
  return [m ? parseInt(m[1], 10) : 1e9, first.toLowerCase(), String(s || "").toLowerCase()];
}
async function listPostcode(env, pc, fetchImpl) {
  if (!env.IDEAL_KEY) return { hits: [] };
  const pcode = String(pc || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(pcode)) return { hits: [], bad: true };
  const p = new URLSearchParams({ query: pcode, postcode: pcode, limit: "100", context: "GBR" });
  try {
    const r = await idealGet(env, "/autocomplete/addresses?" + p.toString(), fetchImpl);
    if (!r.ok) return { hits: [], status: r.status };
    const j = await r.json();
    const seen = /* @__PURE__ */ new Set();
    const hits = (j && j.result && j.result.hits || []).map((h) => ({ id: String(h.id || ""), s: String(h.suggestion || "") })).filter((h) => h.id && h.s && !seen.has(h.s) && seen.add(h.s)).slice(0, 100);
    hits.sort((a, b) => {
      const x = sortKey(a.s), y = sortKey(b.s);
      return x[0] - y[0] || (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0) || (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0);
    });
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
var norm3 = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
function newestPerHome(list) {
  const m = /* @__PURE__ */ new Map();
  for (const r of list) {
    if (!BANDS2.includes(band(r))) continue;
    const k = r.uprn ? "u" + r.uprn : "a" + norm3(lines(r)) + "|" + norm3(r.postcode);
    const o = m.get(k);
    if (!o || regDate(r) > regDate(o)) m.set(k, r);
  }
  return [...m.values()];
}
function matchesTyped(r, typed) {
  const t = norm3(typed);
  if (!t) return false;
  const a = " " + norm3([r.addressLine1, r.addressLine2, r.addressLine3].filter(Boolean).join(" ")) + " ";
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
function descOf(v, depth = 0) {
  if (v == null || depth > 4) return "";
  if (typeof v === "string") {
    const t = v.replace(/\s+/g, " ").trim();
    return t.length > 2 && t.length <= 160 && /[a-z]/i.test(t) ? t.slice(0, 120) : "";
  }
  if (Array.isArray(v)) {
    for (const x of v) {
      const d = descOf(x, depth + 1);
      if (d) return d;
    }
    return "";
  }
  if (typeof v === "object") return descOf(v.description ?? v.value ?? v.text ?? v.Description ?? "", depth + 1);
  return "";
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
      else if (!out.age && /^constructionageband$|^constructionage$/.test(kl) && (typeof v === "string" || typeof v === "number") && String(v).length < 60) out.age = String(v);
      else if (!out.walls && /^walls?(description)?$/.test(kl)) {
        const d = descOf(v);
        if (d) out.walls = d;
      } else if (!out.heating && /^main(heating|heat)(description)?$/.test(kl)) {
        const d = descOf(v);
        if (d) out.heating = d;
      } else if (!out.fuel && /^mainfuel(type)?$/.test(kl)) {
        const d = descOf(v);
        if (d && !/^\d+$/.test(d)) out.fuel = d;
      }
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
  const want = norm3(streetName);
  let all = [], ok = false;
  for (const pc of postcodes.slice(0, 8)) {
    const r = await search(env, { postcode: pc }, fetchImpl);
    if (r.status === 200 || r.status === 404) ok = true;
    all = all.concat(r.list.filter((x) => (" " + norm3(lines(x)) + " ").includes(" " + want + " ")));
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
var ND_BANDS = ["A+", "A", "B", "C", "D", "E", "F", "G"];
function ndBandOf(n) {
  if (!isFinite(n)) return "";
  return n < 0 ? "A+" : n <= 25 ? "A" : n <= 50 ? "B" : n <= 75 ? "C" : n <= 100 ? "D" : n <= 125 ? "E" : n <= 150 ? "F" : "G";
}
function ndBand(r) {
  for (const k of ["currentEnergyEfficiencyBand", "currentEnergyBand", "assetRatingBand", "energyRatingBand", "currentEnergyRating", "asset_rating_band", "current_energy_band"]) {
    const v = String(r[k] == null ? "" : r[k]).toUpperCase().replace(/\s+/g, "");
    if (ND_BANDS.includes(v)) return v;
  }
  for (const k of ["assetRating", "asset_rating", "currentEnergyEfficiencyRating", "currentAssetRating"]) {
    const n = parseFloat(r[k]);
    if (isFinite(n)) return ndBandOf(n);
  }
  return "";
}
function ndRating(r) {
  for (const k of ["assetRating", "asset_rating", "currentEnergyEfficiencyRating", "currentAssetRating"]) {
    const n = parseFloat(r[k]);
    if (isFinite(n)) return Math.round(n);
  }
  return null;
}
function ndNewest(list) {
  const m = /* @__PURE__ */ new Map();
  for (const r of list) {
    if (!ndBand(r)) continue;
    const k = r.uprn ? "u" + r.uprn : "a" + norm3(lines(r)) + "|" + norm3(r.postcode);
    const o = m.get(k);
    if (!o || regDate(r) > regDate(o)) m.set(k, r);
  }
  return [...m.values()];
}
function ndExtras(cert) {
  const out = {};
  const walk = (o, depth) => {
    if (!o || typeof o !== "object" || depth > 6) return;
    for (const [k, v] of Object.entries(o)) {
      const kl = k.toLowerCase().replace(/[^a-z]/g, "");
      if (!out.area && /^(totalfloorarea|floorarea|technicalinformationfloorarea)$/.test(kl) && isFinite(parseFloat(v)) && parseFloat(v) > 5) out.area = Math.round(parseFloat(v));
      else if (!out.use && /^(propertytype|buildingtype|mainbenchmark|buildinguse)$/.test(kl)) {
        const d = descOf(v);
        if (d && !/^\d+$/.test(d)) out.use = d;
      }
      if (v && typeof v === "object") walk(v, depth + 1);
    }
  };
  walk(cert, 0);
  return out;
}
var firstLine2 = (r) => [r.addressLine1, r.addressLine2].filter(Boolean).join(", ").slice(0, 90);
async function commercial(env, q, fetchImpl) {
  const pc = cleanPostcode(q.pc);
  if (!pc) return { none: true, why: "input" };
  const qs = new URLSearchParams({ postcode: pc, page_size: "5000" }).toString();
  const r = await epcGet(env, "/api/non-domestic/search?" + qs, fetchImpl);
  if (r.status && r.status !== 200 && r.status !== 404) return { none: true, why: "error" };
  let found = ndNewest(records(r.data));
  if (!found.length) return { none: true, why: "notfound", pc };
  const typed = String(q.a || "").trim();
  if (typed) {
    const hit = found.filter((x) => matchesTyped(x, typed));
    if (hit.length) found = hit;
    else return { none: true, why: "nomatch", pc, n: found.length };
  }
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const items = found.sort((a, b) => firstLine2(a) < firstLine2(b) ? -1 : 1).slice(0, 12).map((c) => {
    const date = regDate(c), until = date ? addYears(date, 10) : "";
    return { line: firstLine2(c), band: ndBand(c), rating: ndRating(c), date, until, expired: !!until && until <= today, cert: c.certificateNumber || "" };
  });
  if (items.length === 1 && items[0].cert) {
    try {
      const full = await epcGet(env, "/api/certificate?certificate_number=" + encodeURIComponent(items[0].cert), fetchImpl);
      if (full.status === 200) Object.assign(items[0], ndExtras(full.data));
    } catch (e) {
    }
  }
  return { pc, n: found.length, items };
}

// src/drive.js
function pack(v, name) {
  if (!Array.isArray(v) || v.length < 4) return null;
  return { name, city: v[0], air: v[1], mway: v[2], j: v[3] };
}
function mainSector(d, postcodes) {
  const n = {};
  for (const pc of postcodes || []) {
    const m = String(pc).toUpperCase().replace(/\s+/g, " ").match(/^([A-Z]{1,2}\d[A-Z\d]?) (\d)[A-Z]{2}$/);
    if (m && m[1] === d) n[m[2]] = (n[m[2]] || 0) + 1;
  }
  let best = "", top = 0;
  for (const [k, c] of Object.entries(n)) if (c > top) {
    best = k;
    top = c;
  }
  return best;
}
async function driveForStreet(env, d, name, postcodes, fetchImpl) {
  const f = await dataJson(env, "area/drive/" + d + ".json", fetchImpl);
  if (!f) return { none: true };
  const s = mainSector(d, postcodes);
  const v = pack(s && f.s && f.s[s] || f.d, name);
  return v ? Object.assign(v, { built: f.built }) : { none: true };
}
async function driveForPlace(env, place, fetchImpl) {
  if (!place || place.county || !place.parts || !place.parts.length) return { none: true };
  const part = place.parts[0];
  const f = await dataJson(env, "area/drive/" + part.d + ".json", fetchImpl);
  if (!f) return { none: true };
  let v = f.d;
  if (part.sectors && f.s) {
    const list = part.sectors.map((k) => f.s[k]).filter(Boolean).sort((a, b) => a[0] - b[0]);
    if (list.length) v = list[Math.floor((list.length - 1) / 2)];
  }
  const out = pack(v, place.name);
  return out ? Object.assign(out, { built: f.built }) : { none: true };
}

// src/lha.gen.js
var lha_gen_default = { "Birmingham": { "r": [341.58, 695, 750, 825, 1100], "s": [[[-16776, 524761, -85, 18, -84, -11, -108, -4, -53, 9, -6, -32, 14, -80, -9, -81, 18, -70, 0, -41, -14, -21, -237, -9, -137, 20, -68, 15, -67, 37, -54, 0, -1, -4, -65, 4, -59, -10, 1, 4, -23, 1, -9, 5, -4, -3, -64, 23, -15, -4, -8, 3, 3, 2, -47, 19, -21, 19, -25, 13, -46, -38, -4, 2, -7, -6, 9, -8, -12, -17, 2, -19, -5, 0, -25, -43, -9, -1, 4, -5, -26, -18, 6, -6, -8, -4, 6, -6, -9, -8, 8, -1, -17, -21, -9, -7, -16, 1, -9, -52, -23, -17, -65, -19, -12, -11, -13, -27, -29, -29, -17, -31, -15, -7, 7, -4, -54, -38, -33, -17, -13, -18, -41, -8, -10, 0, -6, 8, -45, -22, -40, -2, -46, 8, -14, 7, -9, 11, -12, 2, -7, -2, 11, -10, -16, -14, -20, -7, 4, -32, -35, 0, 0, -25, -56, 2, -7, -26, -63, 0, -54, 10, -35, -19, -19, -29, -12, -32, 0, -62, 14, -32, 83, -73, 10, -23, -4, -31, -28, -75, -1, -23, 16, -30, 22, -26, -147, -1, -151, -11, -66, 10, -133, 50, -17, 51, -58, 42, -108, 54, -33, 12, -98, -1, -86, 9, -109, -13, -22, 4, -55, -11, -196, -1, -63, 12, -130, -12, -138, 36, 3, 34, -14, 29, -33, 49, -28, 57, 3, 22, 22, 30, 34, 16, 76, 21, 82, 36, 34, 24, 86, 123, 17, 35, 15, 68, 1, 65, -5, 40, 9, 33, 12, 11, 21, 7, -2, 14, 13, 23, 6, 27, -1, 22, -16, 41, 2, 40, -18, 61, 6, 7, 33, 24, 26, 4, 24, 10, 107, -53, 5, 44, 53, 36, 120, 33, -34, 13, 39, 41, -2, 3, -112, 44, -45, 40, -32, 48, 53, 8, 80, 1, 14, 4, 30, -8, 60, -34, 28, -3, 54, 17, 13, 62, 16, 15, -7, 9, 6, 7, -10, 0, 3, 16, -65, 7, 6, 58, -23, 83, -6, 73, 7, 35, 18, 42, 50, 58, 73, 47, 33, 42, -1, 27, 61, 13, 50, 28, 33, 2, 46, -14, 24, 18, 14, 3, 7, 6, 5, 65, -8, 26, 43, 34, 11, 22, 85, -9, 11, 30, 53, 18, -11, 45, 17, 12, 16, 41, 37, 22, 20, 22, 67, 31, 4, 21, -4, 4, 1, 16, 12, 7, 42, 5, 8, -7, -1, -4, 12, 1, 84, 33, 30, -16, 6, -8, 37, 19, 33, 10, 232, 3, 36, 62, 71, 3, 35, -24, -1, -10, 12, -16, 19, 2, 161, -43, 79, -31, 21, -2, 42, -19, 11, -1, 22, -30, -10, -10, 56, -36, 17, -37, -5, -9, 2, -23, 35, -29, 34, -14, 11, -15, 8, -1, 8, -21, -5, -1, 4, -7, 8, -1, 0, -6, 13, -5, 48, 1, 12, 4, 25, -8, 5, -9, -5, -4, 12, -18, 34, -2, 2, -5, -11, -11, -34, -13, 212, -101, 52, -44, 67, -38, 20, -19, 39, -19, 23, -29, 6, -45, 5, 11, 56, 61, 163, 158, 3, -17, 34, -13, 31, -29, 33, 9, 29, -4, 2, -15, -7, -11, 16, -12, 91, 23, 63, 8, 131, 4, 78, -6, 50, -22, 42, -5, 38, 0, 148, 28, 49, 17, 64, -1, 60, -59, 1, -25, -6, -18, -31, -32, 10, -38, 33, -47, 37, -26, -73, -26, -28, -25, 83, -48, 53, -26, -82, -61, -131, -23, -119, 12, -25, -2, 64, -41, -48, -25, -43, -259, -9, -13, 38, -103, -282, 30, -94, 25, -43, 21]]] }, "Black Country": { "r": [320, 495, 625, 750, 925], "s": [[[-19157, 525765, -85, 9, -11, -22, -43, -34, 8, -26, -5, -65, -7, -6, -14, -3, -24, -18, -46, 14, -33, -2, -50, -28, -61, -13, 1, -27, -33, -42, -73, -47, -50, -58, -18, -42, -7, -35, 6, -73, 23, -83, -6, -58, 65, -7, -3, -16, 10, 0, -6, -7, 7, -9, -16, -15, -13, -62, -54, -17, -28, 3, -60, 34, -30, 8, -14, -4, -80, -1, -53, -8, 32, -48, 45, -40, 112, -44, 2, -3, -39, -41, 34, -13, -120, -33, -53, -36, -5, -44, -107, 53, -63, -20, -26, -25, 18, -61, 0, -47, 13, -30, 3, -19, -6, -32, -14, -25, 2, -14, -32, -15, -10, -36, 5, -40, -1, -65, -15, -68, -17, -35, -86, -123, -34, -24, -82, -36, -76, -21, -34, -16, -22, -30, -3, -22, 39, -73, -191, -7, -186, 42, -76, 34, -108, 63, -21, 27, 10, 55, -29, 21, -65, 6, -158, -30, -16, 13, -105, 11, 2, -14, -14, -4, -88, 2, -38, -5, -20, 72, -17, -3, -6, -6, -4, 3, -10, 12, 1, 21, -8, 23, -30, 23, -27, 8, -48, 5, -65, -2, -41, 13, -33, -10, -23, -15, -15, -4, -35, 15, -6, 8, 7, 16, -7, 5, -38, -6, -56, 24, -22, -1, -18, 5, -10, 5, -7, 23, -26, -8, -10, 2, -3, 12, -14, 6, 8, 6, -13, 9, -89, -3, -138, 13, -34, 10, -46, 4, -129, -9, -4, 24, -5, 1, -3, 13, -21, -3, -37, -19, -10, 1, -25, 11, -32, 5, -42, 32, -67, 4, 0, 9, -11, 6, 5, 7, -5, 6, -43, 20, -35, 3, 89, 58, -56, 12, 10, 19, 16, 16, 2, 13, 5, 2, -39, 15, -23, 14, 6, 57, -13, 40, -17, 15, -29, 3, -11, 52, -35, 54, 8, 12, 87, 19, 22, 24, 1, 14, 48, 10, -38, 47, -24, 17, -39, 11, -3, 16, 64, 76, 43, 30, 110, 53, 68, 45, 20, 19, 20, 28, 0, 27, -15, 24, -7, 32, 12, -2, -19, 19, 47, 33, -27, 16, -56, 16, -46, 0, -9, 15, -3, 53, 17, 11, -22, 20, 71, 45, 12, 13, -67, -9, -47, 5, -1, -16, -136, -1, -134, 90, -4, 55, 44, 62, 38, 7, -5, 33, -35, 75, 27, 17, 27, 9, 11, -9, 30, 4, 10, 12, 11, 45, 14, 20, 71, 9, 32, 16, 19, 0, 31, 14, 51, -3, 64, 10, 27, 9, 23, 24, -6, 7, -10, 37, 53, 64, 12, 77, 22, 17, 34, 9, 18, 83, -6, 48, 39, 72, 90, -7, -10, 19, -9, 5, 19, 15, 9, 32, -130, 8, -1, 4, 89, 50, 2, 17, -11, 12, 3, 19, -8, 22, 1, 26, -16, 9, -14, 16, -10, 34, 5, 24, -10, 11, -20, 0, -10, 21, -24, -2, -20, -12, -53, 2, -39, 9, -9, 29, 33, 75, 39, 7, 24, -34, 44, 17, 54, 4, 47, -6, 54, 1, 45, 9, 19, 28, 67, 59, 34, 2, 71, -14, 178, 6, 49, 17, 50, 27, 66, 28, 49, 6, 50, 0, 59, -2, 59, -12, 61, -15, 125, -50, -11, -25, -39, -38, 0, -13, 38, -19, 46, -8, 59, -33, 82, -10, 46, 11, 107, -2, 63, -10, 58, 3, -56, -22, -19, -17, 22, -18, 57, -33, 186, -101, 65, -93, 123, -67, 91, 15, 56, -35, 98, -39, 25, -54, 34, -43, 49, 8, 5, 10, 13, 4, 13, -4, 90, 11, 32, -14, 55, 9, 22, -1, 26, -15, 22, 24, 17, 12, 22, -7, 20, 17, 16, -15, 25, 3, 25, -4, 10, 16, 19, -7, 22, 9, 16, 0, 21, 1, 0, -6, 28, -2, 16, 30, 20, -10, 7, 13, 3, 51, -8, 1, 2, 44, 51, -1, 4, 5, -12, 29, -37, 50, 63, 7, 35, -31, 7, 3, 31, -22, 10, -14, 50, 0, -1, 6, 19, 4, 16, 18, 6, -1, -2, 10, 11, -3, 19, 19, 50, -30, 28, -25, 21, -6, 41, 14, 68, 13, 41, -42, -79, -18, 7, -7, -21, -16, 56, -34, 27, -22, 6, 4, 40, -15, -14, -11, 6, -3, -16, -12, 0, -8, -5, 3, -52, -31, 5, -3, -4, -6, -10, 1, -19, -9, 60, -35, 53, -40, 75, -32, 44, -30, 71, -67, 7, -44, -42, -66, -42, -5, -12, -7, -1, -16, 4, -4, -4, -21, -67, -31, -20, -22, -37, -22, -16, -41, -17, -12, 11, -45, -53, -18, -11, -30]]] }, "Cheltenham": { "r": [436.5, 625, 800, 1e3, 1470], "s": [[[-21712, 519024, -1, 208, -40, 105, -68, 63, -312, -49, -395, 39, -202, 139, 55, 3, -10, 54, -31, 19, 8, 11, -2, 15, 13, 44, -9, 14, -64, 6, -52, 12, -61, 0, -42, -9, -73, 84, 86, 133, 11, 96, 26, 23, 31, 61, 164, 143, 20, 68, 37, 29, 3, 29, 20, 14, 128, 20, 93, 26, 94, 2, 115, 16, 165, 63, 5, 25, 37, 2, 62, -8, 159, -9, 25, -41, 8, 1, 2, -4, 24, 16, 21, 4, 17, 9, 31, 5, 39, -5, 20, -7, 2, -8, 58, -16, 72, -12, 88, 6, 65, -27, 74, 14, 7, 26, 14, 21, -6, 19, 5, 13, -9, 28, 117, 0, 75, -10, 13, 16, 55, 16, 364, -3, 69, -17, 179, -8, 321, -6, 397, -19, 227, -15, 106, 7, 116, 19, 276, 57, 124, 31, 109, 19, -13, 19, -67, -9, -27, 46, 47, 12, -23, 7, 33, 20, 55, -1, 76, 6, 12, -15, 12, -5, 23, 21, 17, 28, 26, 21, 90, -51, 31, -12, 27, -3, 0, 4, 20, 21, 73, 58, 35, 43, 12, -6, 17, -52, 21, -9, 13, 0, 4, 32, -8, 8, 38, 32, 1, 13, -6, 3, 36, 55, 103, -34, 64, -36, 146, -90, 55, -50, 120, -36, 99, 9, 107, 18, 63, 21, 23, -5, -6, -11, 44, -20, 77, -16, 24, -13, 25, -1, -9, 17, 6, 26, 11, 17, 11, 7, 21, -8, 61, 3, 1, -25, -18, -28, -7, -42, -14, -20, 73, -17, 41, -27, 16, -16, 23, -6, 2, -15, 13, -13, -18, -4, -6, -31, -38, -60, -1, -12, 10, -16, 27, -1, 15, -13, 27, -5, 110, -8, 25, -8, 40, 5, 23, -7, 35, -46, 57, 5, 20, 7, -1, 9, 9, 16, 17, 4, 55, -12, 14, 7, 12, -6, 62, 29, 38, -5, 5, 3, 26, -11, 33, 14, 6, -2, 27, 17, 14, 2, 3, -5, -9, -13, 9, -5, 1, -6, 14, 0, 21, -11, 1, -6, 9, 4, 16, -11, 54, 13, 40, -3, 212, 23, 28, -1, 0, -81, -40, -15, -23, -32, 18, -28, 20, -65, -5, -69, -41, -25, -45, -47, -96, -21, -12, -23, 13, -28, 53, -11, 16, -14, 16, -27, 39, -36, 10, -39, 2, -25, -81, -216, 57, -109, 30, -101, 13, -93, 76, -128, 178, 21, 104, 26, 61, -32, 21, -115, 31, -26, 0, -10, -6245, 0, -37, 24]]] }, "Cherwell Valley": { "r": [466.5, 775, 950, 1185, 1450], "s": [[[-13510, 519e3, -71, 48, -74, 10, -65, -16, -37, -4, -49, 6, -142, 64, -30, 39, -70, 22, -100, 20, -92, 45, -193, 62, -53, 28, -67, -9, -94, -31, -151, -11, -85, -43, -31, -20, -39, -45, -32, -22, -63, -12, -151, -7, -103, 5, -75, -5, -105, 27, -61, 32, -104, -26, -178, -21, -76, 128, -13, 93, -30, 101, -57, 109, 81, 216, -12, 64, -39, 36, -16, 27, -16, 14, -53, 11, -13, 28, 12, 23, 96, 21, 45, 47, 41, 25, 5, 69, -20, 65, -18, 28, 23, 32, 40, 15, 0, 81, 54, 3, -2, 17, -41, 18, -5, 26, 4, 30, 45, 88, 9, 28, 45, 65, 8, 37, -6, 31, 6, 10, 29, 34, 34, 25, 109, 20, 8, 22, 2, 16, -7, 11, 9, 31, 34, 25, 31, 14, 12, 14, 14, 8, 117, 24, 93, 3, 50, 12, 26, 20, 59, 67, 61, 51, 39, 20, 44, 10, 84, 9, 2, 5, 36, 10, 60, 75, 14, 6, 7, -2, 24, -29, 83, -23, 42, 5, 4, 17, 30, 12, 59, 34, 43, 35, 11, 34, -5, 14, 22, 30, 20, 14, 29, -16, 95, 7, 56, 12, 136, 16, 102, 23, 30, -15, -2, 20, 38, 9, 10, -12, 20, -1, 32, 8, -10, 43, -35, 8, -16, 13, -4, 23, 9, 18, -51, 7, 3, 19, 17, 7, 57, 11, 9, -3, 92, 11, 92, 30, 18, 7, 40, 63, 41, -2, 17, -25, 39, 3, 59, -13, 67, 1, 58, -25, 13, 3, 4, 17, 12, 19, 32, 4, 3, 10, -7, 10, 12, 9, -12, 9, 11, 22, 85, 74, 45, -5, 0, 16, 7, 18, 31, 33, 13, 24, 42, -7, 83, 20, 57, -1, 41, 4, 71, -5, 25, 3, 0, 39, 71, -4, 27, 10, 34, 1, 64, -4, 66, 17, 2, 14, -12, 22, -2, 17, 40, 12, 65, 0, 73, -15, 62, -5, 150, 2, 73, -26, 57, -8, 48, -20, 146, -32, 97, -1, 162, 17, 77, -1, 99, -10, 58, 6, 43, -18, 24, -38, -30, -65, -86, -66, -33, -35, -48, -32, -20, -6, -2, -13, -31, -30, 11, -17, 16, -9, 48, -13, 27, -18, -16, -53, 10, -10, 35, -12, 32, -26, 2, -11, 10, 0, 18, -15, 6, -15, 22, -24, -2, -7, 57, -53, 71, -41, 2, -34, 100, -38, 22, -25, 14, -43, 0, -65, -39, -77, 55, -98, 37, -14, 0, -1929, -2510, 0]]] }, "Chesterfield": { "r": [351.33, 450, 525, 600, 850], "s": [[[-12588, 532561, 17, -142, -4, -35, -68, -79, -24, -50, -30, -39, 15, -31, 5, -29, -15, -36, -1, -42, 8, -18, -8, -47, 10, -65, -8, -54, 12, -43, -65, -36, -34, -14, -40, -9, -10, -17, -15, -7, -38, -1, -28, 16, -29, 7, -113, -10, -26, 24, -69, -14, -52, -21, -42, 13, -7, -41, 7, -97, -5, -22, -175, -22, -52, -41, -41, -10, -23, -14, -19, -57, -11, -15, -27, -2, -32, -29, -38, -8, -3, -7, -34, -18, -42, -8, -36, -30, 5, -8, 14, -4, 4, -9, 7, 1, 10, -8, 10, -17, -6, -7, 7, -9, -7, -6, 7, -8, -22, -22, 16, -6, -8, -10, -7, -1, -1, -30, -16, -16, -8, -16, 34, -45, 5, -20, 20, -14, 5, -16, -28, -12, -33, 8, -9, 0, -2, -4, -9, 6, -1, -4, -6, 1, 1, -6, -16, 5, -1, -5, -21, -3, -6, -6, -20, -4, -3, 3, -5, -6, -4, 4, -11, -3, 1, -5, -8, 5, -8, -2, 3, -4, -9, 0, 1, -4, -46, -7, -56, 15, -24, 11, -13, -7, -16, 14, -97, 24, -57, 6, -7, 42, -37, 84, -2, 40, 32, 148, -8, 61, -2, 91, 3, 11, -16, 2, -13, 7, -5, 48, -6, 8, -10, 8, -43, 8, -6, 27, 11, 7, 0, 10, 47, 39, 3, 7, -42, -3, -10, 3, -19, 10, -21, 21, 10, 2, -4, 8, 24, 13, 24, 4, 6, 14, -39, 53, 21, 21, -5, 18, -77, 42, -75, 17, -8, 5, -21, 1, -17, -13, -44, -16, -28, -16, -39, -7, -10, -7, -26, 10, -43, 2, -35, -15, -49, 37, 33, 65, -5, 19, -26, 14, -144, 14, -100, 1, -89, -2, -60, -15, -24, 6, -32, 1, -15, 10, -58, 4, -35, 32, -21, 4, -28, -8, -24, 12, 37, 23, -4, 9, 27, 13, -33, 50, 41, 13, 4, 25, -111, 7, 16, 137, 79, 4, -31, 29, -40, 28, -17, 36, 20, 34, -23, 110, 17, 41, -90, -1, 49, 52, -5, 9, 86, 115, 39, -7, 10, -9, 73, -17, 24, -11, 63, 7, 200, -2, 122, -18, 387, 96, 18, 49, 120, 9, 22, -11, 22, -29, 71, -30, 37, 6, 19, 17, 200, -11, 105, -31, 6, 8, -7, 30, 10, 24, -4, 14, 7, 4, 0, 8, 53, 6, -2, 11, 37, 2, 1, 22, 52, -14, -3, -2, 10, -7, -1, -13, 12, -13, 128, 59, 1266, 0, -19, -22, 9, -26, -19, -48, 4, -27, -35, -47, -28, -58, -28, -39, -38, -4, -18, -7, -39, -31, -40, -55, -30, -75]]] }, "Coventry": { "r": [432.35, 575, 675, 775, 1e3], "s": [[[-13625, 523875, -40, -10, -25, -25, 1, -35, 65, -5, -9, -55, -28, -27, -100, -18, -27, -31, -16, -57, -75, 15, 5, 26, -84, 19, -129, -19, -41, -35, 60, -23, -107, -49, -46, -7, -39, -31, -41, -14, -8, -19, -60, 9, -74, -37, 6, 8, -21, 4, -46, -4, -58, 13, -3, 24, 41, 32, 43, 13, -31, 33, -39, -2, -64, 21, -25, -9, -33, -4, -157, -9, -85, 29, -102, 10, -21, 13, -84, -18, -70, 10, -81, 1, -107, -15, -32, -13, -56, 69, -26, 10, -30, -24, -51, 18, 16, 20, -34, 18, 1, 7, -9, 9, -35, 15, -41, 3, -67, 23, -32, 44, -22, -14, -207, 0, -74, -17, 6, 26, -3, 0, 7, 19, -34, 15, 9, 5, -4, 4, 7, 0, 3, -4, 13, 16, 23, -7, 6, 9, -9, 1, 4, 8, 16, 2, 15, 15, -13, 7, 22, 12, 9, -5, -4, 4, -19, 5, -7, 6, 16, 12, 6, 14, 10, 0, -7, 21, -16, -1, -4, 9, 11, 1, -28, 41, 1, 35, 32, 2, -3, 10, -23, -2, -21, 14, -1, 14, 25, 4, -7, 14, 4, 1, -9, 67, 24, 1, -26, 27, -64, 36, 18, 18, 29, 13, -48, 10, -32, 16, 31, 41, 48, -11, 3, 19, -35, 7, 1, 13, 7, 8, -6, 8, 0, 15, 13, 8, 25, 12, 14, 0, 54, -5, 22, -11, 15, 14, 25, 57, -9, 30, -16, 15, -7, 15, 21, 5, -8, 10, 12, 5, -20, 24, -28, -13, -14, 5, -12, 9, -25, 49, -78, 6, -12, 29, 0, 25, -233, 16, -38, 103, 9, 13, 43, 259, 48, 25, -64, 41, 25, 2, 119, -12, 131, 23, 82, 61, -53, 26, -83, 48, 28, 25, 73, 26, -37, 26, -33, 47, -10, 38, 31, 32, 6, 18, -1, 25, -60, 59, 35, 52, 81, 91, 76, 31, 62, 34, 13, 27, 35, 36, 45, 4, 22, 19, 95, 44, 74, 56, 29, 42, 4, 15, -1, 72, 28, 42, -2, 12, -61, 23, -6, 28, -19, 5, -14, -3, -24, 6, -7, 20, 16, 33, -5, 32, 6, 12, 13, 9, -64, 28, -4, 13, 4, 8, 53, 2, 67, 9, 29, 11, 26, 24, 64, 15, 26, 24, 17, 35, -15, 13, -6, 13, 2, 8, 23, 21, -49, 24, 12, 30, -61, 79, 4, 5, 80, -7, 52, 8, -3, -17, 21, -1, 93, 22, 96, 30, 116, 44, 39, 23, 1, -7, 17, -3, 15, -14, 11, -2, 0, -7, 12, -4, 3, -3, -5, -3, 11, -8, -5, -2, 6, -6, -4, -2, 8, -18, 14, -7, 63, 22, 20, 19, 87, 46, 36, -68, 40, 3, 19, -21, 3, -11, 82, 0, 1, -10, 24, -2, -5, -20, 112, -9, 26, 14, 51, -3, 16, -41, 46, -45, -27, -53, 28, -101, -109, -89, 53, -67, 3, -82, 34, -69, 110, -76, 48, -26, -99, -84, 18, -49, -97, -85, -73, -32, -27, -41, 22, -19, 77, -47, -6, -23, -228, -101, 303, -111, 17, -6, 2, 3, 80, -28, 7, -13, 9, -4, 0, -17, 22, 0, 81, -28, 338, -125, -3, -10, 54, -9, 0, -8, 32, -5, 232, -85, 33, -16, 307, -113, 27, -16, 0, -9, -10, -7, -63, -94, -49, -84, -20, -49, -56, -74, -55, -115, -79, -105, -22, -42, -22, -14, -28, 0, -64, -139, 29, -120, -58, -36, -56, -78, -21, -88]]] }, "Derby": { "r": [359.83, 450, 595, 700, 935], "s": [[[-13202, 528718, -1, -22, -11, -11, -42, -27, -25, 0, -32, -28, -24, 6, 3, -4, -19, -2, -7, -25, -58, -1, -9, -14, -70, -4, -17, -7, -9, -13, 3, -10, 15, -17, -8, -11, -31, 7, -2, 10, -22, 11, -31, -2, -19, -8, -41, -27, -15, -16, -32, -16, -107, -24, -19, -15, -33, -42, -27, -12, -5, -12, -35, -10, -16, -13, -9, -26, -42, -42, -38, -18, 30, -7, -9, -8, -17, 8, -36, -17, 0, -9, 50, -18, 75, -43, -38, -12, -5, -10, 32, -32, -46, -16, -45, 8, -156, -43, -59, -11, -7, -57, -39, 14, -52, 5, -84, -8, -41, -9, -45, 9, -20, 12, -85, -19, -21, 2, -21, -8, -37, 8, -10, -16, -73, -25, -44, 15, -54, 0, -144, 127, -1, 35, -29, 18, -25, 9, 37, 57, 88, 99, 2, 96, -11, 53, -49, 7, -39, -12, -44, 9, -32, 24, -27, 10, -41, 3, -101, 37, -16, 18, -36, 14, -96, 29, -21, 14, -15, 18, -23, 6, -148, -3, -143, 38, -332, 63, -75, 29, -41, 54, -138, 13, -271, -51, -167, 25, -192, -11, -37, 11, -48, 0, -30, 8, -29, 1, -9, 35, -24, 9, 2, 15, -9, 25, -12, 17, -30, -5, 21, 48, -13, 73, -9, 17, -39, 37, 31, 7, 32, -4, 6, -8, 35, 2, 6, 36, -6, 23, 4, 13, 43, 16, 29, 4, 28, 26, 26, 7, 38, 2, 52, -17, 50, -7, 9, -6, 69, -16, 6, 3, 8, 17, 43, 13, 16, -12, 22, -25, 1, -15, 35, 4, 170, 43, 0, 32, 10, 2, 3, 22, -9, 0, 0, 16, 22, 22, 7, 40, 7, 2, -2, 11, 9, 10, -6, 4, 9, 25, -12, 21, -3, 27, 28, 7, 17, 12, 44, 17, 56, -3, 26, -12, 37, 2, 46, -9, 39, 19, 40, -18, 26, -7, 17, -11, 96, 51, 1, 15, -10, 22, -13, 10, -29, 10, 9, 12, -8, 2, 11, 10, 16, 5, 59, 47, 30, -6, 77, 0, 30, -10, 11, 12, 15, 1, 19, -13, 6, 8, -1, 12, 32, 8, -2, 15, 8, 2, 5, 8, 30, 1, 3, 7, 20, -5, -8, 10, -3, 16, -12, 7, 11, 9, -4, 4, 12, 28, -15, 0, -7, 8, -9, -1, 3, 4, -26, 9, -1, 8, -9, 7, -28, 8, -5, 6, -30, 12, -5, -2, -26, 16, -11, 2, -2, 17, 8, -1, 2, 15, 8, 11, 6, 0, -18, 60, -3, 35, 31, 21, -20, 19, 3, 31, 29, 25, 22, 6, -30, 45, -58, 42, -4, 31, 25, 22, 29, 10, -17, 3, 20, 22, -12, 4, 9, 27, -7, 11, -110, 25, 18, 7, 27, 2, 1, 9, 32, -2, 16, -17, 67, 4, 27, 13, 81, 0, 129, 20, 409, 78, -4, 13, 19, 8, 5, 8, 39, 3, 43, -16, 86, 15, 14, 5, 3, 22, 43, -7, 5, -8, 32, -5, 141, -2, 137, -31, 0, -8, 23, -12, 33, -8, 27, 1, 11, -10, 33, 4, 96, 31, -9, 8, 62, 21, 15, 10, 32, 0, 43, 68, 122, 105, 25, 37, 8, 28, -7, 137, 11, 17, -8, 16, 15, 27, -54, 21, 7, 7, -1, 19, 56, 54, 14, 3, 12, 12, -3, 65, 12, 3, 23, -11, 56, -15, 19, 1, 5, 5, 22, 1, -1, 4, 9, 0, -3, 3, 7, 3, 9, -5, -1, 5, 11, 3, 4, -4, 5, 6, 3, -3, 20, 4, 6, 6, 21, 3, 0, 4, 17, -4, -1, 6, 6, -1, 1, 4, 9, -6, 2, 4, 9, 0, 38, -9, 4, -6, 1, -16, -5, -5, 4, -12, 25, -14, 14, -23, -1, -8, -6, -3, 55, -31, 1, -14, -10, -13, 27, -14, 9, 0, 7, -14, 17, -6, 60, -36, 21, 4, 65, -4, 7, 4, 39, -24, 94, -39, -45, -37, 35, -23, 17, -17, 1, -9, -18, -21, -84, -9, -23, -12, -24, -74, 33, -14, 41, -34, 7, -23, 5, -1, -5, -7, 1, -6, 5, 0, -2, -6, 16, -8, 9, -13, 2, -8, -13, -8, 9, -16, -3, -10, 10, -1, 0, -6, -6, 1, 6, -7, -8, -5, 14, -7, -12, 0, 0, -5, -14, -3, 7, -1, -3, -7, 14, -9, 6, -14, 0, -11, -5, -2, 5, -6, -6, -8, 6, -10, -5, 0, 4, -3, -4, -4, 8, 1, 5, -8, -3, -3, 5, -1, -3, -3, 6, -7, -7, -7, 8, -2, 2, -5, 19, 3, 13, -23, 32, -23, 25, -59, 35, -41, -16, -6, 19, -17, -13, -21, 4, -15, 34, -16, 22, -19, 2, -21, 22, -4, -30, -20, -130, -51, -56, -86, 33, -33, 9, -32, -24, -15, -22, -35, 48, -26, 16, -13, 11, -21, 7, -43, -17, 0, -5, -4, -75, 3, -16, -24, 3, -21, -14, -13, -3, -20, 21, -17, 44, -64, 34, -24, 5, -19, -7, -16, 10, -11, -10, -4, 0, -10, -14, -14, 4, -8, 36, -13, -44, -39, 18, -14, 2, -16, 17, -17, -18, -26, 18, -20, -50, -22, 7, -12, -13, -10, 3, -19, 20, -12, 13, -20, 17, 1, 4, -22, 21, 1, 8, -10, 184, 16, 51, 11, -9, -88, 20, -72, -3, -34, -8, -23, -13, -20, -64, -56, -27, -44, -7, -42, 16, -48, -78, 0, -23, -5, -10, -8]]] }, "East Cheshire": { "r": [421.5, 550, 725, 995, 1750], "s": [[[-20082, 532894, -1, -59, -10, -34, 12, -34, 7, -8, 8, -43, 4, -2, 10, -24, -2, -14, -23, -31, -18, -39, 92, -52, -7, -15, -9, -54, 27, -21, -5, -14, 87, -40, 73, -24, 18, 0, 28, -53, 42, -23, 0, -25, -12, -10, -16, 1, -16, -9, -41, -9, -25, -1, 0, -3, -19, -6, -3, -7, -22, -11, 2, -20, 10, -15, -9, -1, 5, -13, -1, -23, 19, -17, 5, -21, -14, -8, -5, -14, -16, -5, -1, -10, -21, -7, -9, -23, 10, -5, -13, -6, -4, -9, 2, -26, -4, -10, -17, -10, -4, -12, -20, -5, 0, -10, -15, -14, 2, -8, -16, -8, -33, 4, -4, -6, -16, -4, -31, 4, -63, -35, -14, -2, -35, 7, -26, 17, -47, 18, -51, 3, -8, -5, -19, 0, -19, 5, -21, -11, -24, 3, -41, -3, -53, -47, -28, -14, 2, -7, 14, -4, 11, -14, -40, -11, -7, -12, -22, -7, -4, -9, 12, -4, 2, -9, 13, -11, -8, -10, -56, -18, -48, -1, -23, -16, 13, -2, -11, -12, -14, 2, -66, -15, -13, 6, -22, 0, -12, -9, -27, 2, -16, -5, -19, 10, -14, 14, -24, 7, -20, -4, -10, -14, -18, 4, -9, -11, -29, -15, -22, 10, -50, -16, -12, 4, -3, 7, -16, -8, -38, 10, -3, 16, 20, 9, -11, 5, -11, -8, -18, 0, -14, 10, -1, 10, 5, 4, -9, 5, -47, -13, -5, 6, 4, 7, -7, 4, -26, -5, -17, 12, -4, 9, 1, 17, -35, 43, -48, 13, -25, -4, -21, 22, -2, 18, -11, 0, -10, -15, -17, -5, -6, -9, -40, 13, -4, 9, -29, 19, -84, -10, -14, 16, -17, -13, -28, -1, -12, 3, -4, 6, 12, 10, -14, -2, -12, 4, -3, -1, 0, -19, -20, 6, -41, -7, -16, 4, -17, -8, -56, 16, -19, 12, -80, 16, -91, 5, -72, 13, -64, -2, -17, 18, -12, -2, -7, 14, -15, 14, -29, 15, 0, 4, -36, 6, -94, -17, -16, 30, -55, 6, -13, 10, -19, 2, -8, 5, -29, 2, -10, 5, -43, 0, -1, 7, -38, 7, 0, 9, -26, 3, -31, 21, -55, 8, -46, 16, -44, 39, -32, 20, -38, 40, -30, 3, -55, 19, -2, 5, -29, 17, -9, 14, -15, 7, -8, 14, 21, 9, -12, 7, -6, 38, -17, 46, -26, 44, 8, 11, -4, 17, -22, -3, -33, 9, -17, -4, -3, 6, -9, 1, 2, 3, -34, 5, -7, 5, 3, 4, -8, 0, -14, 15, -9, -3, -5, 4, 1, 7, -11, -1, -1, 5, -26, 4, -2, 6, -10, -4, -13, 5, -4, -6, -15, 1, -6, -6, -10, 5, -21, -6, -30, 3, -3, -5, -22, -4, -7, -10, -18, -6, -2, -5, -24, -7, -9, 3, -7, -5, -15, -26, 7, -23, 9, -7, -29, -11, -64, 14, -27, -6, -62, 6, -7, -4, -37, 8, -104, 9, -52, 32, -16, -11, -98, 51, -125, 15, -46, 48, -44, 23, -27, -4, -19, 11, -32, 4, 17, 18, -20, 14, -25, 8, -28, 32, -28, 11, 65, 21, 9, 21, -9, 11, -16, 6, -63, 10, -21, 30, -21, 22, -13, 71, -29, 26, -60, 20, -42, 25, -164, 25, -23, 15, 4496, 0, 24, -28, 44, -19, 36, -8, 47, 5, 18, -4, -9, -52, 14, 0]]] }, "Eastern Staffordshire": { "r": [321.33, 495, 600, 725, 985.8], "s": [[[-14974, 527568, -55, -81, 2, -93, 78, -13, 25, -15, 1, -10, -71, -29, -46, -43, -29, -48, -137, -29, -110, -29, -52, -55, -15, -75, -35, -21, -50, -110, -65, -108, -74, -92, -42, 22, -55, 19, 12, 10, 27, 8, -26, 21, -8, -9, -4, 9, -66, -14, -7, 3, -18, 10, -20, 28, -31, 27, -52, 21, 12, 35, -1, 21, 15, 15, 8, 2, -35, 15, -11, 20, -61, 24, -16, 0, -4, -6, -6, 1, -1, -5, 6, -3, 6, 2, 2, -5, -24, -12, -33, -9, -12, 2, -3, -4, -13, 2, 2, 9, -12, -3, 2, 10, -4, 3, -19, 3, -8, -3, -7, 6, -7, -1, -5, 8, -28, 8, -12, -2, -15, -9, -28, -1, -23, -20, -21, -1, -20, 22, 10, 6, -56, 1, -14, 12, -9, 0, 5, 5, -12, -1, -4, 6, -10, -1, -14, -11, -5, -11, 2, -4, 5, 2, -2, -3, -32, -1, -15, 8, -61, -21, -5, 4, 4, 6, -8, 3, -32, -1, -13, -2, 0, -5, -11, 0, -6, 7, 12, 5, -7, 20, 9, 10, -1, 52, -20, 4, 4, 18, -18, 2, -5, 20, -11, 15, 17, 8, -3, 4, 22, 6, -5, 19, 3, 20, -7, 19, -60, 13, -4, 6, -16, 0, -2, 4, -44, -4, -64, 13, 2, 19, -26, 7, -41, -5, -149, 2, -43, 12, -19, 11, -13, 15, 3, 11, -31, -15, -29, -7, -18, 0, -44, 10, -12, 4, 7, 1, -3, 9, -7, 4, 5, 7, -26, 0, -6, 8, 8, 5, -25, 7, 9, 8, -5, 17, -12, 2, -13, -11, -3, 8, 16, 8, -6, 7, -19, -2, -3, -5, 3, -6, -6, -2, -10, 2, -9, 10, -8, -6, -22, -1, 2, 8, -4, 1, -27, -3, 9, 10, -9, 3, -3, -1, 5, -3, -10, -6, -60, -9, -34, 1, 1, 10, -51, 3, -14, -6, -34, 12, 7, 5, -28, 8, -9, 20, -11, 5, 6, 11, -3, 5, -24, 15, -36, 13, -34, 23, -5, -2, -1, -6, -20, 1, 8, -6, -6, -4, 9, -10, -4, -1, -12, 11, -24, 0, 9, 6, -10, 10, -31, 1, -26, -18, 1, -8, 8, 6, 3, -2, -12, -24, -57, -4, -25, 13, 5, 22, -39, 22, 12, 10, -16, 13, -28, 5, -6, -4, -1, -11, -13, -5, -34, 15, -27, 5, -2, 8, -9, 2, -6, 9, -48, 12, -40, -10, -13, 2, -17, -10, -18, 0, -8, -4, -15, 18, -15, 59, -20, 44, -8, -3, -2, 21, -49, -1, 14, 24, -2, 3, 37, 26, 24, 11, 8, 10, -3, 6, 78, 20, 33, 41, -5, 3, -2, 17, -40, 52, -34, 27, -57, 11, -43, -9, -61, 21, -36, 0, -6, 6, -15, 2, -30, -2, -27, -25, 7, -33, -6, -24, -20, -10, -16, -17, -8, 0, -23, -18, -8, 0, -2, -7, -10, -2, -5, 9, -56, 13, -5, 4, 2, 4, -5, 1, 1, 6, -5, -2, 2, 4, -16, 8, 6, 12, -19, 17, -8, -1, -4, 6, -17, 4, -5, 7, -34, 5, -12, 12, -7, 0, 0, 8, -12, 7, -28, 5, -18, 10, -40, 1, -20, 9, -5, 13, -30, 6, -22, 13, -22, -10, -5, -11, -14, -11, -33, -15, -46, -4, -9, 14, -18, 11, -31, 3, -37, 17, -14, 3, -25, -10, -26, 13, -7, -3, -43, 15, -32, 3, -29, 13, 1, 5, -23, 6, 5, 6, -1, 7, -22, -4, -3, 8, -29, -7, 4, 12, -60, 9, -71, 4, -24, -4, -25, 47, -45, 18, 0, 6, -14, 10, -7, 17, -42, 33, 1, 10, -11, 4, -23, 24, 6, 9, 62, 20, 53, 37, 9, 12, 17, 2, 11, 25, 13, 16, -15, 6, 36, 37, -5, 7, 7, 10, -20, -1, -6, 14, 42, 20, 6, 12, 95, 12, -7, 11, -10, 4, 3, 4, -9, 3, 6, 3, -7, 9, -7, 2, 11, 7, -3, 3, 12, 0, -1, 5, 7, 2, 28, 1, 4, -3, -6, -2, 7, -3, 7, 17, -16, 31, -22, 6, -5, 7, 11, 6, 5, 14, -6, 7, 6, 5, -7, 7, 11, 6, 0, 6, -12, -1, -2, 6, 18, 4, 2, 9, 7, 5, -6, 2, -1, 7, -22, 3, 4, 10, -4, 4, 6, 4, -4, 4, 10, 10, -104, -11, -36, 3, -14, 5, -10, -19, -81, 18, -37, 23, -8, 12, -34, 11, -15, 70, -2, 33, -96, 82, -63, 16, 1, 4, -8, -5, -72, -12, -27, -14, -31, 1, -30, 45, -47, 24, -96, 31, 5, 14, 37, 29, -47, 16, -64, 14, -33, 19, -58, 21, -11, 11, -28, 10, -37, 8, 0, -6, -21, -2, -8, 16, 20, 2, 9, -8, 26, 8, 30, 3, 8, 5, 13, 27, -10, 14, 31, 4, 49, 20, 86, -5, 81, 29, 19, -1, 22, 8, 9, -2, 34, 19, -12, 4, 10, 12, 73, 27, 54, 8, 30, 10, 13, -10, 38, -7, 5, 5, 23, 1, 11, 8, -4, 3, 4, 4, 0, 19, 23, 8, 30, 20, 29, -4, 3, -3, -9, 0, 2, -5, 33, -9, -1, -3, 30, -18, 24, -2, 10, -7, 9, 3, 3, -7, 11, 2, -3, -5, 31, 2, 12, -9, 12, 3, -3, -7, 11, -4, 30, -1, 31, -11, 1, 4, 18, -1, 6, -8, 9, 2, 6, -5, 61, 2, 22, 22, 17, 41, 23, 26, 13, 7, 34, -8, 0, 17, 31, -3, 13, -8, 49, -6, 16, -6, 24, -1, 40, 43, 30, 11, -7, 11, -48, 24, -22, 3, -69, 29, 19, 16, -16, 24, 5, 12, -14, 5, -49, -2, -47, 23, 6, 11, 16, 10, 3, 14, 30, 3, 37, 22, 19, 2, 6, -3, 0, -5, 13, 4, 40, -27, 13, -3, 52, 32, 142, 42, 19, -5, -2, 5, 7, 6, 41, 0, 38, -6, 3, 12, 22, -1, 4, 14, 47, -8, 15, 28, 50, -2, 71, -35, 101, -41, 17, -14, 117, -55, 60, -19, -13, -7, -8, -14, -30, -8, 3, -10, 18, -17, 16, -7, 21, -33, -11, -14, -2, -13, -26, 4, -31, -7, -8, -18, 1, -8, 6, -2, 31, 12, 3, -5, -6, -17, -26, -7, -24, 8, -12, 0, -11, -19, -15, 3, -16, -5, -17, -19, -14, -6, -4, -9, -23, -3, -13, -16, -1, -13, 17, -5, -7, -12, 242, -69, 363, -63, 459, -126, -3, 7, -48, 21, 12, 23, -19, 21, 89, 9, 39, -9, 53, -3, 8, -8, 6, 0, 21, -29, 22, -17, 9, -17, 13, -73, -21, -48, 30, 5, 12, -17, 9, -25, -2, -15, 24, -9, 9, -35, 29, -1, 30, -8, 48, 0, 37, -11, 192, 11, 167, -25, 271, 51, 138, -13, 41, -54, 75, -29, 332, -63, 143, -38, 148, 3, 23, -6, 15, -18, 21, -14, 96, -29, 36, -14, 16, -18, 101, -37, 41, -3, 27, -10, 32, -24, 44, -9, 39, 12, 49, -7, 11, -53, -2, -96, -88, -99, -37, -57, 25, -9, 29, -18, 1, -35, 144, -127, -14, -39, -7, -51, 18, -38, 37, -17, 27, -37, 15, -49, -26, -27, -127, -43, -3, -117]]] }, "Gloucester": { "r": [406.33, 550, 725, 850, 1200], "s": [[[-24695, 519e3, 18, 30, 20, 17, 29, 10, 78, 5, 32, 11, 5, 13, 4, 16, -5, 31, -29, 9, -39, 2, -56, -4, -71, 28, -36, 32, 21, 31, 85, 37, 29, 26, 39, 15, 30, 37, 1, 12, -17, 15, -77, 15, 4, 8, -13, 0, -15, 31, -44, 55, -3, 14, -20, 21, -37, 10, -103, 7, -90, 26, -54, 23, -9, 11, -5, 23, -42, 27, -8, 12, 9, 13, 26, 11, 22, 4, 66, -7, 7, 3, -10, 26, -5, 31, 2, 13, 29, 22, 10, 14, -3, 37, 19, 14, 59, 24, 40, 32, 3, 8, -7, 5, -67, 42, -78, 29, 87, 26, 117, 21, 269, 63, 34, 4, 36, -3, 28, -14, 36, -32, 10, -45, 13, -16, 40, -23, 54, -6, 54, 17, 67, -2, 45, -29, 115, -36, 17, 4, 188, -2, 54, 17, 28, 18, 61, 23, 141, 11, 80, 21, 36, 3, 23, 15, 21, 23, 29, 3, 37, 1, 108, -23, 58, -5, 190, 23, -26, -23, -11, -96, -86, -133, 73, -84, 42, 9, 61, 0, 52, -12, 64, -6, 9, -14, -13, -44, 2, -15, -8, -11, 31, -19, 10, -54, -55, -3, 202, -139, 395, -39, 312, 49, 68, -63, 23, -56, 17, -49, 1, -208, 37, -24, -3020, 0]]] }, "Herefordshire": { "r": [351.5, 475, 600, 750, 975], "s": [[[-23849, 520646, 26, -67, 47, -37, 113, -1, 1, -14, 95, -45, 11, -96, 25, -29, -42, -24, -9, -11, -50, -21, 3, -9, 67, -16, 45, -46, 4, -23, 19, -29, -11, -13, -14, -8, -6, -22, 14, -3, 18, -18, 17, -1, 19, -10, 17, -15, 9, 4, 12, -4, 14, -21, 41, 11, 26, -1, 72, -18, 17, -20, -48, -4, -21, -23, -23, -15, -36, -3, -80, -21, -141, -11, -61, -23, -28, -18, -54, -17, -188, 2, -17, -4, -115, 36, -45, 29, -67, 2, -54, -17, -54, 6, -40, 23, -13, 16, -10, 45, -36, 32, -21, 12, -26, 5, -51, -4, -269, -63, -117, -21, -87, -26, 78, -29, 67, -42, 7, -5, -3, -8, -40, -32, -59, -24, -19, -14, 3, -37, -10, -14, -29, -22, -2, -13, 5, -31, 10, -26, -7, -3, -66, 7, -22, -4, -31, -16, -2, -15, 48, -32, 5, -23, 9, -11, 54, -23, 90, -26, 103, -7, 37, -10, 20, -21, 3, -14, 44, -55, 15, -31, 13, 0, -4, -8, 77, -15, 17, -15, -1, -12, -30, -37, -39, -15, -29, -26, -85, -37, -21, -31, 36, -32, 71, -28, 56, 4, 39, -2, 29, -9, 5, -31, -9, -29, -32, -11, -78, -5, -29, -10, -20, -17, -18, -30, -3468, 0, -5, 10, 2, 8, -10, 18, -20, 1, -15, 17, -44, -5, -70, 3, -11, 2, -8, 7, -17, -1, 0, 13, -8, 10, 8, 13, -9, 5, -4, 15, 3, 23, -30, 8, -3, 13, -15, 17, -10, 2, -14, -8, 1, -7, -9, -12, -14, 4, 2, 9, -11, 4, -7, -1, -4, -9, -52, -2, -4, -24, -13, 2, -2, 10, -26, 5, -11, -2, -9, -10, -19, 3, -17, 19, 5, 12, 97, 12, 52, 15, 20, 1, 0, 7, 15, 13, -15, 12, -16, 5, -64, 1, -9, 12, -16, 5, -10, 17, -11, 5, -64, -12, -17, 8, -30, -3, -18, 18, -2, 16, -18, 7, -15, 20, -73, 13, -58, -8, -6, -10, 1, -11, 20, -33, -40, -17, -14, -11, -58, -1, -26, 6, -33, -7, -10, -7, -12, -19, -20, -9, 1, -6, -7, -3, -28, -13, -14, 5, -22, -12, -8, -11, -40, -7, -2, 4, -71, -34, -35, 9, -29, 2, -18, -25, -33, -7, -30, -23, -29, -1, -20, -9, -19, 8, -11, -9, -18, -4, -1, -3, 7, -5, -13, -10, -85, 4, -41, -19, -16, 3, -19, -6, -22, 10, -13, -5, -9, 11, 4, 18, -5, 11, -25, 5, 15, 10, 15, 3, 1, 5, -13, -1, -3, 3, 27, 19, -16, 12, 0, 9, -10, 11, 7, 3, -2, 10, -16, 7, -13, 26, 21, 0, 1, 14, -10, 16, 5, 2, 0, 7, -17, 9, -5, 15, -6, 3, -5, -6, -15, -2, -13, 7, -6, -11, -25, -9, -34, 1, -121, -23, -31, 5, -58, 31, -19, 33, -3, 16, 2, 15, 15, 28, 1, 17, -23, 29, -24, 40, -83, 50, -6, 9, -3, 21, -35, 44, -43, 15, -51, 9, -14, 19, -16, 35, -13, 14, -26, 16, -92, 40, -7, 8, -49, 23, -4, 13, -20, 15, -2, 6, -52, 28, -34, 24, -4, 33, -8, 24, -31, 27, -31, 37, -33, 17, -33, 48, -19, 17, -20, 59, -8, 39, -74, 48, -49, 40, 64, 63, 0, 25, 5, 17, 14, 22, 40, 38, 6, 10, -2, 9, 30, -14, 55, 0, 27, 14, 5, 30, 14, 13, 41, 17, 13, 12, 5, 14, 13, -2, 48, 31, 103, 2, 128, -38, 59, -31, 19, 19, 40, 22, 13, 20, 87, 38, 12, 8, 4, 13, 19, 3, 13, 9, 23, 2, 15, 15, 33, 7, 17, 9, 5, 9, 22, 3, 21, -12, 17, 3, 20, -6, 47, 2, 20, 9, -3, 5, 9, 6, 27, -13, 8, 8, 13, 1, 39, -7, 2, -7, 20, -13, 31, 4, 98, 49, 23, 17, 20, 3, 58, 48, 16, 19, -24, 19, -92, 58, 53, 1, -1, 17, 11, 7, 4, 9, -71, 14, -38, 14, -27, 31, -8, 21, 1, 11, 26, 30, 22, 42, -1, 6, -11, 5, -30, -5, -23, 2, -35, 13, -5, 11, -14, 9, -49, 1, -39, 6, -7, 10, 12, 19, 27, 19, 3, 7, -19, 24, -31, 13, -38, -18, -37, -11, -4, -6, 0, -27, -22, -11, -145, -23, -82, -22, -56, -10, -110, 1, -40, 4, -11, 8, 9, 6, 64, 12, 8, 8, 2, 11, -15, 13, -32, -2, -47, -15, -17, 2, -22, 11, -28, -1, -69, -19, -70, 5, -15, 8, -44, 7, -3, 12, 15, 9, 64, 1, 7, 24, -50, 31, -68, 31, -24, 2, -58, -9, -73, 18, -16, -2, -87, -12, -54, -35, -9, 2, -8, 18, -59, 15, -24, 14, -25, 4, -43, -4, -17, 3, -46, 27, -28, -3, -30, -12, -29, 2, -30, 34, -21, 12, 7, 20, 40, 14, 14, 20, 17, 3, -18, 43, 71, -1, 48, 9, 87, 5, 86, 26, 87, 21, 43, 4, 104, 40, 50, 39, 58, 36, 9, 24, -29, 19, -49, 13, -8, 8, -23, 8, -24, -2, -8, -9, 3, -4, -3, -9, -14, -2, -17, -11, -3, -10, -13, 1, 5, -4, -2, -7, -30, -4, 3, -6, -17, -11, -17, 2, -27, -7, -10, 16, -18, 11, -24, -5, -12, 3, -11, 13, -17, 5, -40, 0, -9, 3, -4, 9, -35, 2, -25, 23, -30, 7, 4, 35, 95, 33, 1, 21, 6, 6, -7, 7, 56, 28, 55, 9, 8, 10, 39, 22, 20, 32, -26, 6, 2, 25, 14, 30, -7, 49, -15, 30, -21, 17, -6, 20, -12, 12, 17, -4, 60, 15, 32, 21, 38, 15, 14, 15, 20, 13, 28, 6, 41, 26, 33, 2, 11, -7, 3, 3, -1, 19, -58, 10, 8, 31, 14, 6, 37, 31, -1, 5, -10, 4, 15, 21, 4, 18, -8, 11, 17, 5, -36, 49, 10, 18, 53, 9, 3, -6, 13, -4, 28, 9, 0, -4, 46, -2, 41, 19, 8, -3, 46, 12, 14, -5, 8, 3, 9, -6, 7, 7, 12, -9, 1, 14, -15, 15, 17, 7, 8, 12, 2, 13, -8, 15, -62, -5, 46, 18, 1, 5, -21, 12, -10, 17, 8, 2, 9, 18, 14, 11, 63, 3, 18, 26, 11, 6, 71, 12, 35, 2, 19, 11, 65, 22, 32, 4, 42, 15, 40, 8, 69, -1, 24, -26, 13, -4, 4, 4, 17, 1, 6, -7, 25, -4, 50, 18, 62, 1, 15, -15, -9, -4, 7, -8, 55, 15, 18, -1, -1, 6, 26, 1, 3, -4, 16, 6, -2, 4, 8, -1, 6, 9, -3, 8, 9, 3, -6, 7, -7, 31, 45, 8, 32, 10, 14, 10, 3, -6, 11, -4, 50, -4, -19, 13, -30, 8, -6, -3, 1, 4, -84, 9, 1, 11, -17, 6, -20, -6, -33, 3, -27, -4, 0, -4, -12, 3, 0, -4, -7, 2, 0, -3, -7, 2, 1, 3, -14, 0, -11, -5, -9, 3, 3, -5, -5, -2, -15, 8, -66, -3, 3, 5, -16, -7, -18, 8, -12, -6, -9, 4, 2, -5, -5, -2, -4, 6, -14, -2, -4, 5, 3, 7, -9, 2, 0, 8, -5, 4, -11, -9, -24, 4, 1, -5, -19, 2, -39, 14, -22, -1, -6, 2, 8, 2, -6, 5, -18, -2, -23, 6, -7, 17, 12, 6, 9, 16, -3, 2, 15, 11, -2, 21, -5, 2, 3, 6, -10, 4, -13, 19, 20, 7, 18, 16, 27, 4, 9, 12, -7, 21, 12, 31, 28, 30, 7, 43, -8, 21, -22, 28, -2, 19, 22, 69, -5, 19, 6, 2, 6, 16, 38, 27, 66, 2, 9, -8, 36, -4, 49, 35, 32, 9, 35, 2, 22, 11, 33, -2, 21, 5, -5, 12, 5, 17, 51, 35, 8, 27, 234, -17, 159, -28, 183, -14, 115, -29, 160, -14, 122, 10, 122, 34, 72, 0, 200, -15, 76, 6, 120, -5, 237, 17, 139, 30, 21, -32, 17, -12, 47, -24, 20, -5, 5, 7, 3, -8, 23, -13, 20, -4, 19, 3, 36, -7, 4, -2, -12, -11, 5, -4, 9, 9, 13, -8, 7, -14, 46, -15, 7, -8, -1, -10, 9, -8, 63, 2, -27, -131, 49, -98, 169, -27, 127, -5, 115, -33, 126, -2, 177, -23, 68, -29, 52, -14, -1, -13, 28, -47, 58, -23, 3, -20, 49, -62, 22, -10, 15, -33, -4, -15, 5, -9, -31, -29, -5, -32, 7, -5, -35, -30, 10, -10, 4, -20, -15, -5, 28, -34, 10, -1, 15, -33, 74, 16, 5, 7, 6, -7, 42, 13, 14, -15, 42, 8, 0, 7, 16, 5, 48, -10, 24, 10, 54, 4, 68, 16, 24, 20, 19, 5, 93, -6, 15, 19, 4, 31, 42, 1, 8, -20, 18, -7, 77, 18, 51, 1, 15, 5, 4, -2, 2, -10, 45, -16, 69, 33, 14, 1, 7, -5, 0, -11, 32, -7, 17, 5, 24, 20, 27, -16, -4, -10, 5, -10, 31, -16, 7, 7, 17, 6, 6, 6, 4, 17, 29, 12, 69, -16, 43, 3, 41, -6, 99, -74, 59, -19, 51, -23, 27, -27, 157, -23, 12, -5, 166, 8, 81, 13, 31, -18, 9, -8, 3, -17, -25, -9, -13, -1, -3, -6, 4, -5, -9, -10, 8, -6, 2, -14, -15, -13, -4, -14, 6, -7, 1, -9, -8, -13, -10, -6, 12, -16, 21, -1, 15, -7, 8, -12, -3, -8, 40, -25, 8, -14, -3, -23, 8, -11, -12, -3, 32, -30, -7, -12, -65, -15, -21, 0, -32, 16, -42, -12, -33, -21, -6, -16, -27, -26, -38, -16, -27, -30, -30, -5, 8, -11, 31, -19, 17, -2, 1, -18, -10, -12, 19, -12, 2, -19, -4, -19, -31, -34, -17, -11, 0, -12, -35, -39, 1, -23, 31, -22, 43, -48, -24, -19, 17, -21, 36, -30, 8, -14, 6, -15, -8, -23, 13, -38, 72, -84, -5, -15, 24, -17, 10, -28, 23, -22, 5, -26, 36, -46, 10, -28, 36, -3, 26, -9, -18, -38, 29, -6, 37, -23, 48, -19, 23, -26, 123, -38, 91, -17, 9, -63, 14, -13, -33, -38, -4, -17, 19, -4, 11, -33, 15, -9, 6, -19, -54, -15, -25, -31, 24, -47, 45, -27, 32, -5, 14, -27, 19, -17]]] }, "Leicester": { "r": [395.42, 540, 650, 775, 1050], "s": [[[-11013, 524018, -32, 5, -14, 23, 42, 12, 17, 10, 0, -66, -13, 16]], [[-11034, 525172, -32, 9, -93, 1, -117, 14, -90, -7, -86, 14, -149, -9, -69, 4, -53, -19, -36, -1, -73, -14, -87, -4, -62, 5, -49, -10, -136, 20, -92, 6, -104, 33, -39, 3, -32, 18, -53, 0, -2, 43, -33, 35, -40, 32, -409, -349, -51, -38, -23, -26, -11, 4, -5, -2, -18, 11, -307, 113, -33, 16, -232, 85, -32, 5, 0, 8, -54, 9, 3, 10, -338, 125, -81, 28, -22, 0, 0, 17, -9, 4, -7, 13, -80, 28, -2, -3, -17, 6, -303, 111, 228, 101, 6, 23, -77, 47, -22, 19, 27, 41, 73, 32, 97, 85, -18, 49, 99, 84, -48, 26, -110, 76, -34, 69, -3, 82, -53, 67, 109, 89, -28, 101, 27, 53, -46, 45, -16, 41, -51, 3, -26, -14, -112, 9, 5, 20, -24, 2, -1, 10, -82, 0, -3, 11, -19, 21, -40, -3, -36, 68, -87, -46, -20, -19, -63, -22, -14, 7, -8, 18, 4, 2, -6, 6, 5, 2, -11, 8, 5, 3, -3, 3, -12, 4, 0, 7, -11, 2, -15, 14, -17, 3, -1, 7, -39, -23, -116, -44, -96, -30, -93, -22, -21, 1, 3, 17, -52, -8, -76, 6, -34, 21, -59, 23, 74, 92, 65, 108, 50, 110, 35, 21, 15, 75, 52, 55, 110, 29, 137, 29, 29, 48, 46, 43, 71, 29, -1, 10, -25, 15, -78, 13, -2, 93, 55, 81, 3, 117, 127, 43, 26, 27, -15, 49, -27, 37, -37, 17, -18, 38, 7, 51, 14, 39, 54, 0, 44, -15, 73, 25, 10, 16, 37, -8, 21, 8, 21, -2, 85, 19, 20, -12, 45, -9, 41, 9, 84, 8, 52, -5, 39, -14, 7, 57, 59, 11, 156, 43, 45, -8, 46, 16, -32, 32, 5, 10, 38, 12, -75, 43, -50, 18, 0, 9, 36, 17, 17, -8, 9, 8, -30, 7, 38, 18, 42, 42, 9, 26, 16, 13, 35, 10, 5, 12, 27, 12, 33, 42, 19, 15, 107, 24, 32, 16, 15, 16, 41, 27, 19, 8, 31, 2, 22, -11, 2, -10, 31, -7, 8, 11, -15, 17, -3, 10, 9, 13, 17, 7, 70, 4, 9, 14, 58, 1, 7, 25, 19, 2, -3, 4, 24, -6, 32, 28, 25, 0, 42, 27, 11, 11, 3, 11, -3, 14, 34, 10, 78, 0, 14, 11, 2, 15, 12, 13, 40, -15, 64, -7, 64, -24, 35, 2, 54, 27, 22, 3, 69, -6, 36, -17, -23, -15, -6, -26, -7, -10, 3, -6, 15, -4, 2, -7, -21, -13, 1, -12, -12, -11, -1, -7, -25, -19, 15, -8, 31, -6, 20, 1, 15, 8, 26, -14, -5, -15, -31, -7, -16, -13, -8, -11, -5, -27, -11, -22, 11, -14, 3, -14, 28, -8, 12, -18, 29, -5, 178, -14, 104, 12, 67, 14, 88, 30, 117, 25, 100, -3, 124, -13, 66, 27, 21, 28, 126, 57, 89, -69, 141, -12, 170, -64, -4, -28, 28, -65, -4, -25, 15, -23, 14, -41, 9, -49, 20, -23, 170, 11, 0, -3088, -34, 55]]] }, "Mid Staffs": { "r": [352.4, 500, 625, 740, 995], "s": [[[-15556, 526385, -109, -24, -45, 0, -4, -10, 4, -11, 64, -28, -13, -9, -6, -12, 5, -32, -16, -33, 7, -20, 24, -6, 14, 3, 19, -5, 6, -28, 61, -23, 2, -12, -28, -42, 0, -80, -23, -37, -9, -12, -74, -56, -95, -44, -22, -19, -45, -4, -35, -36, -13, -27, -62, -34, -76, -31, -81, -91, -35, -52, -64, 1, -49, -17, -148, -28, -38, 0, -42, 5, -50, 22, -78, 6, -131, -4, -63, -8, -91, -23, -16, 12, 7, 11, -2, 15, -29, 4, -33, -9, -31, 29, -34, 13, -3, 17, -163, -158, -56, -61, -5, -11, -6, 45, -23, 29, -39, 19, -20, 19, -67, 38, -52, 44, -212, 101, 34, 13, 11, 11, -2, 5, -34, 2, -12, 18, 5, 4, -5, 9, -25, 8, -12, -4, -48, -1, -13, 5, 0, 6, -8, 1, -4, 7, 5, 1, -8, 21, -8, 1, -11, 15, -34, 14, -35, 29, -2, 23, 5, 9, -17, 37, -56, 36, 10, 10, -22, 30, -11, 1, -42, 19, -21, 2, -79, 31, -161, 43, -19, -2, -12, 16, 1, 10, -35, 24, -71, -3, -36, -62, -232, -3, -33, -10, -37, -19, -6, 8, -30, 16, -84, -33, -12, -1, -6, 15, 20, 23, 5, 18, 16, 21, -3, 28, -8, 21, -67, 62, -36, 25, -83, 37, -53, 40, -60, 35, 19, 9, 10, -1, 4, 6, -5, 3, 52, 31, 5, -3, 0, 8, 16, 12, -6, 3, 14, 11, -40, 15, -6, -4, -27, 22, -56, 34, 21, 16, -7, 7, 79, 18, -41, 42, -68, -13, -41, -14, -21, 6, -28, 25, -50, 30, -19, -19, -11, 3, 2, -10, -6, 1, -16, -18, -19, -4, 1, -6, -50, 0, -10, 14, -31, 22, -7, -3, -35, 31, -63, -7, 37, -50, 12, -29, -4, -5, -51, 1, -2, -44, 8, -1, -3, -51, -7, -13, -20, 10, -16, -30, -28, 2, 0, 6, -21, -1, -16, 0, -22, -9, -19, 7, -10, -16, -25, 4, -25, -3, -16, 15, -20, -17, -22, 7, -17, -12, -22, -24, -26, 15, -22, 1, -55, -9, -32, 14, -90, -11, -13, 4, -13, -4, -5, -10, -49, -8, -34, 43, -25, 54, -98, 39, -56, 35, -91, -15, -123, 67, -65, 93, -186, 101, -57, 33, -22, 18, 19, 17, 56, 22, -58, -3, -63, 10, -107, 2, -46, -11, -82, 10, -59, 33, -46, 8, -38, 19, 0, 13, 39, 38, 11, 25, -125, 50, -61, 15, -59, 12, -59, 2, -50, 0, -49, -6, -66, -28, -50, -27, -49, -17, -178, -6, -71, 14, -34, -2, -67, -59, -19, -28, -45, -9, -54, -1, -47, 6, -54, -4, -44, -17, -24, 34, 46, 107, 23, 108, -27, 2, -40, 12, -21, 10, -6, 9, -9, 22, 1, 38, 12, 11, 8, 19, 23, 4, -17, 24, -70, -7, -5, 9, -12, 2, -6, 8, -3, 13, 5, 11, -15, 28, -19, 70, -13, 148, -118, 73, -135, 7, -32, 31, -136, 166, -97, 67, -63, 31, -66, 78, -145, 148, -26, 34, 7, 30, 27, 25, 0, 47, -45, 36, -28, 46, -48, 26, -106, 191, -45, 125, 31, 157, 183, 119, 148, 131, 58, 113, 2, 13, 48, 18, 26, 0, 24, 9, 3, -3, 30, 19, 74, -21, 18, 8, 18, -5, 28, 17, 39, -23, 57, 19, 29, -16, 3, -6, 43, -13, 34, -18, 33, 3, 31, -3, 10, -8, 19, -5, -4, -4, 5, -2, 34, -2, 34, -12, 52, 4, 15, 39, -7, 27, -14, 1, 3, 21, 6, 1, -3, 10, 8, 3, -21, 15, 24, 10, 179, 23, 17, -27, 52, -15, 101, 9, 130, -12, 34, 3, 19, 5, 13, 13, 13, 37, 21, 108, 20, 27, 17, 9, 42, 3, 30, -10, 23, -13, 6, -23, 53, 9, 39, -34, -8, -4, 13, -10, 30, 19, 41, -9, -1, 27, 111, 21, 16, 27, -5, 17, 10, 11, -4, 4, 19, 11, 3, 16, 86, -6, 97, -55, 181, -14, 15, -20, 7, -42, 11, -19, 72, -12, 137, -8, 45, 3, 26, -11, 63, -11, 34, -16, 23, -25, 7, -16, 19, -18, 25, -6, 7, -12, 20, -5, 82, 18, 81, 43, 59, 20, 41, -10, -5, -16, -30, -8, -25, -24, -42, -23, -70, -89, 92, -34, 123, -14, -20, -3, 8, -16, 21, 2, 0, 6, 37, -8, 28, -10, 11, -11, 58, -21, 33, -19, 64, -14, 47, -16, -37, -29, -5, -14, 96, -31, 47, -24, 30, -45, 31, -1, 27, 14, 72, 12, 8, 5, -1, -4, 59, -14, 100, -84, 2, -33, 15, -70, 34, -11, 8, -12, 37, -23, 81, -18, 10, 19, 14, -5, 36, -3, 104, 11, -10, -10, 4, -4, -6, -4, 4, -4, -4, -10, 22, -3, 1, -7, 6, -2, -7, -5, -2, -9, -18, -4, 2, -6, 12, 1, 0, -6, -11, -6, 7, -7, -6, -5, 6, -7, -5, -14, -11, -6, 5, -7, 22, -6, 16, -31, -7, -17, -7, 3, 6, 2, -4, 3, -28, -1, -7, -2, 1, -5, -12, 0, 3, -3, -11, -7, 7, -2, 7, -9, -6, -3, 9, -3, -3, -4, 10, -4, 7, -11, -95, -12, -6, -12, -42, -20, 6, -14, 20, 1, -7, -10, 5, -7, -36, -37, 15, -6, -13, -16, -11, -25, -17, -2, -9, -12, -53, -37, -62, -20, -6, -9, 23, -24, 11, -4, -1, -10, 42, -33, 7, -17, 14, -10, 0, -6, 45, -18, 25, -47, 24, 4, 71, -4, 60, -9, -4, -12, 29, 7, 3, -8, 22, 4, 1, -7, -5, -6, 23, -6, -1, -5, 29, -13, 32, -3, 43, -15, 7, 3, 26, -13, 25, 10, 14, -3, 37, -17, 31, -3, 18, -11, 9, -14, 46, 4, 33, 15, 14, 11, 5, 11, 22, 10, 22, -13, 30, -6, 5, -13, 20, -9, 40, -1, 18, -10, 28, -5, 12, -7, 0, -8, 7, 0, 12, -12, 34, -5, 5, -7, 17, -4, 4, -6, 8, 1, 19, -17, -6, -12, 16, -8, -2, -4, 5, 2, -1, -6, 5, -1, -2, -4, 5, -4, 56, -13, 5, -9, 10, 2, 2, 7, 8, 0, 23, 18, 8, 0, 16, 17, 20, 10, 6, 24, -7, 33, 27, 25, 30, 2, 15, -2, 6, -6, 36, 0, 61, -21, 43, 9, 54, -10, 37, -28, 40, -52, 2, -17, 5, -3, -33, -41, -78, -20, 3, -6, -8, -10, -24, -11, -37, -26, 2, -3, -14, -24, 49, 1, 2, -21, 8, 3, 20, -44, 15, -59, 15, -18, 8, 4, 18, 0, 17, 10, 13, -2, 40, 10, 48, -12, 6, -9, 9, -2, 2, -8, 27, -5, 34, -15, 13, 5, 1, 11, 6, 4, 28, -5, 16, -13, -12, -10, 39, -22, -5, -22, 25, -13, 57, 4, 12, 24, -3, 2, -8, -6, -1, 8, 26, 18, 31, -1, 10, -10, -9, -6, 24, 0, 12, -11, 4, 1, -9, 10, 6, 4, -8, 6, 20, -1, 1, 6, 5, 2, 34, -23, 36, -13, 24, -15, 3, -5, -6, -11, 11, -5, 9, -20, 28, -8, -7, -5, 34, -12, 14, 6, 51, -3, -1, -10, 34, -1, 60, 9, 10, 6, -5, 3, 3, 1, 9, -3, -9, -10, 27, 3, 4, -1, -2, -8, 22, 1, 8, 6, 9, -10, 10, -2, 6, 2, -3, 6, 3, 5, 19, 2, 6, -7, -16, -8, 3, -8, 13, 11, 12, -2, 5, -17, -9, -8, 25, -7, -8, -5, 6, -8, 26, 0, -5, -7, 7, -4, 3, -9, -7, -1, 12, -4, 44, -10, 18, 0, 29, 7, 31, 15, -3, -11, 13, -15, 19, -11, 43, -12, 149, -2, 41, 5, 26, -7, -2, -19, 64, -13, 44, 4, 2, -4, 16, 0, 4, -6, 60, -13, 7, -19, -3, -20, 5, -19, -22, -6, 3, -4, -17, -8, 11, -15, 5, -20, 18, -2, -4, -18, 20, -4, 1, -52, -9, -10, 7, -20, -12, -5, 6, -7, 11, 0, 0, 5, 13, 2, 32, 1, 8, -3, -4, -6, 5, -4, 61, 21, 15, -8, 32, 1, 2, 3, -5, -2, -2, 4, 4, 10, 20, 13, 9, -1, 0, -5, 12, 1, -5, -5, 9, 0, 14, -12, 56, -1, -10, -6, 23, -22, 18, 1, 23, 20, 28, 1, 15, 9, 12, 2, 28, -8, 5, -8, 7, 1, 7, -6, 8, 3, 19, -3, 4, -3, -2, -10, 12, 3, -2, -8, 9, -3, 49, 9, 22, 11, 5, 3, -2, 5, -6, -2, -7, 5, 12, 8, 16, 0, 58, -22, 14, -22, 35, -15, -8, -2, -15, -15, 1, -21, -12, -35, 52, -21, 31, -27, 20, -28, 18, -10, 7, -3, 66, 14, 4, -9, 8, 9, 26, -21, -27, -8, -12, -10, 44, -14, 60, -31, 72, -29, 10, -10, -4, -5, 25, -36, 36, -43, -12, -30, 49, -24, -23, -21, -2, -8, 6, -13, 15, -13, -23, -43, -20, -16, -64, -15, -21, -22]]] }, "North Cheshire": { "r": [341.5, 475, 590, 695, 1e3], "s": [[[-26369, 533e3, 23, -53, 12, -46, 21, -41, -23, -26, -112, -3, -25, 28, -17, 5, -77, 5, -30, -8, -65, -38, -58, 18, -6, 6, 0, 36, -11, 7, -89, 19, -37, 50, -3, 17, -9, 19, -8, 5, 514, 0]]] }, "North Nottingham": { "r": [338.93, 445, 550, 585, 810], "s": [[[-11039, 530666, 12, -4, -20, -22, -22, 8, -225, 14, -184, -4, -150, -20, -307, -18, 8, -7, -13, -32, -201, -47, -47, -35, -120, -13, 2, -104, -220, 13, -27, 55, 0, 19, -9, 42, 35, 1, 10, 6, -3, 136, -66, -12, -31, 3, -59, -9, -23, 5, -78, 59, -123, 68, -51, 38, -77, 76, -50, -19, -135, -13, -2, -8, -22, -3, -46, -18, -21, -18, -94, 39, -39, 24, -11, -4, -61, 4, -22, -4, -59, 36, -17, 6, -7, 14, -9, 0, -26, 14, 9, 13, -1, 14, -55, 31, 6, 3, 1, 8, -14, 23, -25, 14, -4, 12, 5, 5, -1, 16, -9, 7, 24, 9, 3, 9, -8, 15, -16, 9, -5, 20, -34, 45, 8, 16, 16, 16, 1, 30, 7, 1, 8, 10, -16, 6, 22, 22, -7, 8, 7, 6, -7, 9, 6, 7, -10, 17, -10, 8, -7, -1, -4, 9, -14, 4, -5, 8, 36, 30, 42, 8, 34, 18, 3, 7, 38, 8, 32, 29, 27, 2, 11, 15, 19, 57, 23, 14, 41, 10, 52, 41, 175, 22, 5, 22, -7, 97, 7, 41, 42, -13, 52, 21, 69, 14, 26, -24, 113, 10, 29, -7, 28, -16, 38, 1, 15, 7, 10, 17, 40, 9, 34, 14, 65, 36, -12, 43, 8, 54, -10, 65, 8, 47, -8, 18, 1, 42, 15, 36, -5, 29, -15, 31, 30, 39, 24, 50, 68, 79, 4, 35, -17, 142, 30, 75, 40, 55, 39, 31, 18, 7, 38, 4, 28, 39, 28, 58, 35, 47, -4, 27, 19, 48, -9, 26, 19, 22, 1307, 0, 0, -2300, -39, -34]]] }, "Northampton": { "r": [410.62, 645, 750, 900, 1160], "s": [[[-11037, 520943, -55, 98, 39, 77, 0, 65, -14, 43, -22, 25, -100, 38, -2, 34, -71, 41, -57, 53, 2, 7, -22, 24, -6, 15, -18, 15, -10, 0, -2, 11, -32, 26, -35, 12, -10, 10, 16, 53, -27, 18, -48, 13, -16, 9, -11, 17, 31, 30, 2, 13, 20, 6, 48, 32, 33, 35, 86, 66, 28, 59, 2, 9, -10, 9, 25, 29, 109, 64, 70, 24, 70, 33, 24, 26, 0, -1153, -37, 14]], [[-11015, 522142, -135, 88, -23, 44, -4, 52, 46, 164, 6, 62, -16, 87, 94, 75, 24, 2, 23, -1, 0, -629, -15, 56]]] }, "Nottingham": { "r": [380, 550, 650, 750, 970], "s": [[[-11e3, 528205, -170, -11, -20, 23, -9, 49, -14, 41, -15, 23, 4, 25, -28, 65, 4, 28, -170, 64, -141, 12, -89, 69, -126, -57, -21, -28, -66, -27, -124, 13, -100, 3, -117, -25, -88, -30, -67, -14, -104, -12, -148, 10, -59, 9, -12, 18, -28, 9, -3, 13, -11, 13, 2, 11, 9, 12, 6, 29, 23, 22, 31, 7, 4, 16, -25, 13, -15, -8, -20, -1, -31, 6, -15, 8, 25, 19, 1, 7, 12, 11, -1, 12, 21, 13, -2, 7, -15, 4, -3, 6, 7, 10, 6, 26, 23, 15, -36, 17, -69, 6, -22, -3, -54, -27, -35, -2, -64, 24, -64, 7, -37, 16, -15, -14, -3, -16, -14, -7, -10, 20, -5, 25, 7, 42, 27, 44, 64, 56, 13, 20, 8, 23, 3, 34, -20, 72, 9, 88, -51, -11, -184, -16, -8, 10, -21, -1, -4, 22, -17, -1, -13, 20, -20, 12, -3, 19, 13, 10, -7, 12, 50, 22, -18, 20, 18, 26, -17, 17, -2, 16, -18, 14, 44, 39, -36, 13, -4, 8, 14, 14, 0, 10, 10, 4, -10, 11, 7, 16, -5, 19, -34, 24, -44, 64, -21, 17, 3, 20, 14, 13, -3, 21, 16, 24, 75, -3, 5, 4, 17, 0, -7, 43, -11, 21, -16, 13, -48, 26, 22, 35, 24, 15, -9, 32, -33, 33, 56, 86, 130, 51, 30, 20, -22, 4, -2, 21, -22, 19, -34, 16, -4, 15, 13, 21, -19, 17, 16, 6, -35, 41, -25, 59, -32, 23, -13, 23, -19, -3, -2, 5, -8, 2, 7, 7, -6, 7, 3, 3, -5, 1, 3, 3, -5, 8, -8, -1, 4, 4, -4, 3, 5, 0, -6, 10, 6, 8, -5, 6, 5, 2, 0, 11, -6, 14, -14, 9, 3, 7, -7, 1, 14, 3, 0, 5, 12, 0, -14, 7, 8, 5, -6, 7, 6, -1, 0, 6, -10, 1, 3, 10, -9, 16, 13, 8, -2, 8, -9, 13, -16, 8, 2, 6, -5, 0, -1, 6, 5, 7, -5, 1, -7, 23, -41, 34, -33, 14, 24, 74, 23, 12, 84, 9, 18, 21, -1, 9, -17, 17, -35, 23, 66, 55, 46, 18, 22, 3, 2, 8, 135, 13, 50, 19, 77, -76, 51, -38, 123, -68, 78, -59, 23, -5, 59, 9, 31, -3, 66, 12, 3, -136, -10, -6, -35, -1, 9, -42, 0, -19, 27, -55, 220, -13, -2, 104, 120, 13, 47, 35, 201, 47, 13, 32, -8, 7, 307, 18, 150, 20, 184, 4, 225, -14, 22, -8, 20, 22, -12, 4, 39, 34, 0, -2495]]] }, "Oxford": { "r": [550, 900, 1125, 1325, 1750], "s": [[[-15430, 519010, -31, 26, -21, 115, 105, -27, 75, 5, 103, -5, 151, 7, 63, 12, 32, 22, 39, 45, 31, 20, 85, 43, 151, 11, 94, 31, 67, 9, 53, -28, 193, -62, 92, -45, 100, -20, 70, -22, 30, -39, 142, -64, 49, -6, 37, 4, 65, 16, 74, -10, 71, -48, -1920, 0, 0, 10]]] }, "Peaks and Dales": { "r": [347.62, 475, 595, 695, 900], "s": [[[-14226, 531424, -32, -148, 2, -40, 37, -84, 7, -42, 57, -6, 97, -24, 16, -14, 5, -61, -12, -12, -14, -3, -56, -54, 1, -19, -7, -7, 54, -21, -15, -27, 8, -16, -11, -17, 7, -137, -8, -28, -25, -37, -122, -105, -43, -68, -32, 0, -15, -10, -62, -21, 9, -8, -96, -31, -33, -4, -11, 10, -27, -1, -33, 8, -23, 12, 0, 8, -137, 31, -141, 2, -32, 5, -5, 8, -43, 7, -3, -22, -14, -5, -86, -15, -43, 16, -39, -3, -5, -8, -19, -8, 4, -13, -409, -78, -129, -20, -81, 0, -27, -13, -67, -4, -16, 17, -32, 2, -1, -9, -27, -2, -18, -7, 110, -25, 7, -11, -9, -27, 12, -4, -20, -22, 17, -3, -29, -10, -25, -22, 4, -31, 58, -42, 30, -45, -22, -6, -29, -25, -3, -31, 20, -19, -31, -21, 3, -35, 18, -60, -6, 0, -8, -11, -2, -15, -8, 1, 2, -17, 11, -2, 26, -16, 5, 2, 30, -12, 5, -6, 28, -8, 9, -7, 1, -8, 26, -9, -3, -4, 9, 1, 7, -8, 15, 0, -12, -28, 4, -4, -11, -9, 12, -7, 3, -16, 8, -10, -20, 5, -3, -7, -30, -1, -5, -8, -8, -2, 2, -15, -32, -8, 1, -12, -6, -8, -19, 13, -15, -1, -11, -12, -30, 10, -77, 0, -30, 6, -59, -47, -16, -5, -11, -10, 8, -2, -9, -12, 29, -10, 13, -10, 10, -22, -1, -15, -96, -51, -17, 11, -26, 7, -40, 18, -39, -19, -46, 9, -37, -2, -26, 12, -56, 3, -44, -17, -17, -12, -28, -7, 3, -27, 12, -21, -9, -25, 6, -4, -9, -10, 2, -11, -7, -2, -7, -40, -22, -22, 0, -16, 9, 0, -3, -22, -10, -2, 0, -32, -170, -43, -35, -4, -1, 15, -22, 25, -16, 12, -43, -13, -8, -17, -6, -3, -69, 16, -9, 6, -50, 7, -52, 17, -38, -2, -26, -7, -28, -26, -29, -4, -43, -16, -4, -13, 6, -23, -6, -36, -35, -2, -6, 8, -32, 4, -31, -7, -4, 9, -6, 0, -9, 8, -52, 3, -37, 9, -91, -9, 19, -21, -12, -23, 48, -21, 3, -7, -459, 126, -363, 63, -242, 69, 7, 12, -18, 6, 1, 11, 14, 17, 22, 2, 5, 10, 14, 6, 20, 20, 28, 1, 9, 18, 14, 1, 24, -8, 25, 6, 7, 18, -3, 5, -31, -12, -6, 2, -1, 8, 8, 18, 31, 7, 26, -4, 2, 13, 11, 14, -21, 33, -16, 7, -18, 17, -3, 10, 30, 8, 8, 14, 13, 7, -60, 19, -117, 55, -17, 14, -101, 41, -71, 35, 34, 0, 10, 5, 1, 14, 7, 3, -2, 9, 10, 5, -14, 6, -4, 9, -40, 18, 17, 4, -5, 5, -13, 0, 5, 10, -28, 21, 80, 44, 1, 12, -6, 8, 32, 16, 0, 6, -26, 17, -7, 10, 0, 34, 18, 27, -8, 14, -21, 19, -3, 46, -37, 29, -13, 21, 19, 51, 17, 98, 4, 54, -3, 117, 30, 21, -1, 20, 28, 21, -20, 9, -7, 12, 2, 26, 12, 12, -11, 15, -19, 12, 11, 9, 9, 0, -21, 21, 19, 10, -12, 21, 0, 12, -13, 8, -1, 8, 29, 44, 17, 12, 36, 20, 43, 0, 4, 25, 18, 3, 13, 7, 2, 7, -52, 7, -3, 25, -12, 10, -42, 5, -17, 16, -2, 22, 16, 7, 23, 2, 10, 12, -24, 13, -1, 10, 28, 20, -25, 11, -10, 22, -34, 11, -2, 14, 164, 88, 73, 29, 163, 43, 104, 17, -3, 6, 32, 15, -17, 4, -2, 5, 0, 14, -5, 5, 10, 10, -9, 8, -6, 21, -16, 2, -8, 9, 17, 6, -7, 4, -18, -3, 13, 9, -26, 2, -9, 11, -10, -7, 0, 3, -12, -2, -13, 4, -17, 19, 6, 10, -10, -1, 9, 9, -5, 3, -3, -4, -4, 5, 3, 16, 5, -2, 1, 9, 7, 2, -6, 9, 15, 11, 12, -2, 8, 7, 1, 4, -10, 3, 9, 7, -5, 8, 8, 3, 6, 10, -6, 8, 13, 4, -6, 2, -3, 14, 4, 1, 0, 6, 42, 20, 4, 7, -5, 16, -29, 8, 3, 11, -5, 12, -8, 5, 3, 7, -21, 12, -10, 0, 0, 8, -9, 7, -10, 0, -16, 16, -11, 1, 1, 6, -15, 4, 3, 9, -8, 0, -13, 15, -16, 1, -5, 4, 3, 4, -15, 5, -27, 28, 9, 23, -22, 6, -2, 5, -14, 2, -6, 11, -29, 11, -1, 6, -13, -1, -22, 12, -8, -5, -6, 5, 2, 3, -20, 1, -3, 6, 3, 5, -13, -2, 0, 6, -10, 5, 3, 3, -15, 13, -12, 3, 1, 5, -11, -1, -8, 11, -17, 5, 1, 5, -12, 1, -5, 5, -31, 11, -2, 11, -12, -1, -4, 9, -31, 3, -13, 10, -9, -1, -13, 12, -26, 6, 1, 7, -10, 0, -9, 7, 5, 2, -3, 8, -21, 0, 3, 6, -7, 3, 2, 5, -7, -2, -12, 4, -5, -6, -41, 14, -4, -4, -16, 7, 0, -5, -13, 5, -9, -2, 1, 3, -25, 16, -13, 1, -22, 10, -24, -4, -9, 6, -13, -3, -4, 5, -14, -4, -3, 5, -19, 2, -18, -4, -7, -8, -21, 1, -1, -4, -14, 2, -13, -4, -9, 5, -5, -4, -35, 14, -9, 9, 0, 7, -10, -1, -6, 8, -11, 0, -3, 8, -12, -2, -6, 6, -9, 1, -10, -5, -39, 3, -20, 23, -34, 11, -14, 7, -7, 12, -23, 5, -28, 19, -21, 8, -16, 3, -95, -5, -61, 14, -18, 7, -43, 57, -14, 68, -84, -53, -55, -21, -19, -20, -26, -4, -20, -14, -35, -8, -11, -6, -22, 22, 1, 23, -5, 13, 9, 1, -10, 15, -2, 20, 22, 11, 3, 7, 19, 6, 0, 3, 25, 1, 41, 9, 16, 9, 16, -1, 12, 10, 0, 25, -42, 23, -28, 53, -18, 0, -73, 24, -87, 40, 5, 14, -27, 21, 9, 54, 7, 15, -92, 52, 18, 39, 23, 31, 2, 14, -10, 24, -4, 2, -8, 43, -7, 8, -12, 34, 10, 34, 0, 35, 2, 6, 24, -7, 21, -15, 9, -14, 24, -13, 57, -16, 33, 2, 126, -7, 54, 15, 51, 2, 122, 37, 212, 6, 99, 18, 25, 12, -8, 23, 111, 52, 40, 29, 3514, 0, 108, -117, 42, -27, 13, -3, -86, -115, 5, -9, -49, -52, 90, 1, -17, -41, 23, -110, -20, -34, 17, -36, 40, -28, 31, -29, -79, -4, -16, -137, 111, -7, -4, -25, -41, -13, 33, -50, -27, -13, 4, -9, -37, -23, 24, -12, 28, 8, 21, -4, 35, -32, 58, -4, 15, -10, 32, -1, 24, -6, 60, 15, 89, 2, 100, -1, 144, -14, 26, -14, 5, -19, -33, -65, 49, -37, 35, 15, 43, -2, 26, -10, 10, 7, 39, 7, 28, 16, 44, 16, 17, 13, 21, -1, 8, -5, 75, -17, 77, -42, 5, -18, -21, -21, 39, -53, -6, -14, -24, -4, -24, -13, 4, -8, -10, -2, 21, -21, 19, -10, 10, -3, 42, 3, -3, -7, -47, -39, 0, -10, -11, -7, 6, -27, 43, -8, 10, -8, 6, -8, 5, -48, 13, -7, 16, -2, -3, -11, 2, -91, 8, -61]]] }, "Rugby and East": { "r": [425, 595, 725, 850, 1200], "s": [[[-11017, 524058, -42, -12, 14, -23, 32, -5, 13, -16, 0, -1287, -47, -1, -94, -75, 16, -87, -6, -62, -46, -164, 4, -52, 23, -44, 135, -88, 15, -60, -24, -26, -70, -33, -70, -24, -109, -64, -25, -29, -14, 26, -43, 18, -58, -6, -99, 10, -77, 1, -78, -11, -142, -8, -39, 3, -146, 32, -48, 20, -57, 8, -73, 26, -150, -2, -62, 5, -73, 15, -65, 0, -40, -12, -12, 25, 1, 30, -26, 32, -10, 42, -69, 17, -75, 43, -11, 11, -5, 21, 12, 11, 22, 5, 9, 7, -58, 12, -18, 47, -25, 29, -13, 8, -7, 15, -107, 69, -24, 30, -46, 25, -1, 42, -14, 33, 17, 11, -4, 24, -29, -19, -7, -12, -28, -14, -26, 24, 22, 8, -32, 21, -7, 0, -14, 27, -10, 2, -1, 13, -56, -3, -13, 10, -21, 3, -90, 32, -14, 0, -58, 36, -55, 15, -1, 11, -82, 17, -4, 13, -18, -3, 0, 4, -37, 5, 14, 19, -31, 5, -1, 18, -15, 12, -6, 16, -18, 0, 2, 6, -20, 5, 4, 5, -27, 18, -52, 22, -34, 9, 1, 3, -41, 23, -67, 32, 5, 6, -29, 9, -136, 21, -27, 3, -5, -13, -104, 8, 2, 12, 5, 5, -8, 4, 0, 11, 5, 1, -19, 11, 4, 5, -6, 5, 21, 26, -10, 5, 13, 10, 23, 4, 9, -2, -2, -9, 30, -7, 2, 6, 21, 8, -9, 5, 10, 3, -1, 7, 14, 2, -1, 4, 25, 0, 5, 13, -9, 25, -23, 16, -34, 2, -7, -4, -12, 5, -16, 11, 0, 20, -8, 9, 3, 6, -13, 7, -21, 5, -41, -6, -8, 4, -25, -9, -11, 11, -31, 0, -43, 16, -43, 43, -15, 7, 0, 12, -14, 21, 3, 15, -12, 29, -24, -8, -15, 3, 23, 32, 88, 46, 60, -9, 8, 19, 41, 14, 39, 31, 46, 7, 107, 49, -60, 23, 41, 35, 129, 19, 84, -19, -5, -26, 75, -15, 16, 57, 27, 31, 100, 18, 28, 27, 9, 55, -65, 5, -1, 35, 25, 25, 40, 10, 21, 88, 56, 78, 58, 36, -29, 120, 64, 139, 28, 0, 22, 14, 22, 42, 79, 105, 55, 115, 56, 74, 20, 49, 49, 84, 63, 94, 10, 7, 0, 9, -7, 7, 14, -4, 23, 26, 51, 38, 409, 349, 40, -32, 33, -35, 2, -43, 53, 0, 32, -18, 39, -3, 104, -33, 92, -6, 136, -20, 49, 10, 62, -5, 87, 4, 73, 14, 36, 1, 53, 19, 69, -4, 149, 9, 86, -14, 90, 7, 117, -14, 93, -1, 32, -9, 34, -55, 0, -1049, -17, -10]]] }, "Sheffield": { "r": [350, 575, 620, 680, 950], "s": [[[-13701, 532941, -12, 13, 1, 13, -10, 7, 3, 2, -52, 14, -1, -22, -37, -2, 2, -11, -53, -6, 0, -8, -7, -4, 4, -14, -10, -24, 7, -30, -6, -8, -105, 31, -200, 11, -19, -17, -37, -6, -71, 30, -22, 29, -22, 11, -120, -9, -18, -49, -387, -96, -122, 18, -200, 2, -63, -7, -24, 11, -73, 17, -10, 9, -52, 10, -42, 27, -108, 117, 1994, 0, -128, -59]]] }, "Shropshire": { "r": [369.35, 475, 595, 725, 975], "s": [[[-22441, 526769, 14, -36, 25, -17, -1, -26, 8, -22, -3, -19, 11, -12, -2, -17, -89, -50, 1, -4, 130, -8, -9, -32, -19, -15, 9, -5, 10, -19, -90, 7, -39, -72, 6, -48, -18, -83, -34, -9, -22, -17, -12, -77, -53, -64, 10, -37, 6, -7, -23, -24, -27, -9, -64, -10, -51, 3, -31, -14, -19, 0, -32, -16, -71, -9, -14, -20, -11, -45, -10, -12, -30, -4, -11, 9, -27, -9, -27, -17, 35, -75, 5, -33, -38, -7, -44, -62, 4, -55, 134, -90, 136, 1, 1, 16, 47, -5, 67, 9, -12, -13, -71, -45, 22, -20, -17, -11, 3, -53, 9, -15, 46, 0, 56, -16, 27, -16, -47, -33, 19, -19, -12, 2, 7, -32, 15, -24, 0, -27, -20, -28, -20, -19, -68, -45, -110, -53, -43, -30, -64, -76, 3, -16, 39, -11, 24, -17, 38, -47, -48, -10, -1, -14, -22, -24, -87, -19, -8, -12, 35, -54, 11, -52, 29, -3, 17, -15, 13, -40, -6, -57, 23, -14, 39, -15, -5, -2, -2, -13, -16, -16, -10, -19, 43, -6, -64, -41, -72, -33, -23, -4, -8, -11, -21, -5, -8, -9, 2, -11, -28, -21, -6, -10, 1, -29, -95, -16, -27, 1, -29, 11, -8, 8, -31, -9, -40, -21, -40, 13, -17, -8, -18, 12, -21, 6, -24, 17, -57, -10, -46, 15, -55, -1, -26, -3, 0, -40, -6, -32, -5, 0, -5, 6, -17, 5, -65, 0, -36, 13, -9, -5, -37, -5, 2, -3, -7, -9, -55, -13, -71, 8, -23, 7, -10, 9, -15, 2, -27, -4, -6, -5, -89, 17, -305, 23, -385, -29, -170, -35, -29, 7, -48, 4, -21, 9, -20, 26, -122, 19, -180, 5, -77, -23, -11, -11, 5, -12, -7, -1, -5, -20, -81, 1, -85, -21, -26, -38, 11, -16, -37, -32, -81, -9, -58, -12, -88, -27, -1, -47, -23, -15, -29, -88, 38, -34, 5, -48, -20, -46, -30, -24, -39, -63, -29, -27, -3, -25, 3, -28, 41, -36, 29, -51, -17, -32, -45, -23, -31, -41, 50, -27, 52, -55, -33, -17, -88, -27, -13, -52, 27, -53, -26, -19, -42, -16, -71, 0, -31, -12, -16, -11, -11, -16, 3, -12, 13, 2, 0, 5, 20, -4, 5, 0, -2, 4, 10, -1, 2, -8, -6, -7, 9, -1, -9, -14, -17, -8, 5, -7, -7, -9, 7, -10, -25, -14, 12, -7, -2, -17, 4, -8, 12, -6, 26, 4, 4, -13, 21, 8, 19, -8, 30, -1, 6, -11, -26, 0, -8, -17, -7, -4, -41, 8, -38, -3, -28, 5, -24, -10, -10, 2, -7, 15, -25, 16, -25, -12, -44, 5, -22, -20, -26, -10, -49, 6, -14, 14, -26, 7, -8, -1, -1, -10, -9, -15, -17, -1, -28, -13, 11, -18, 9, -1, -4, -6, 5, -3, -3, -3, 3, -4, 51, -13, 36, -39, -1, -38, 20, -65, -68, 29, -177, 23, -126, 2, -115, 33, -127, 5, -169, 27, -49, 98, 27, 131, -63, -2, -9, 8, 1, 10, -7, 8, -46, 15, -7, 14, -13, 8, -9, -9, -5, 4, 12, 11, -4, 2, -36, 7, -19, -3, -20, 4, -23, 13, -3, 8, -5, -7, -20, 5, -47, 24, -17, 12, -21, 32, -139, -30, -237, -17, -120, 5, -76, -6, -200, 15, -72, 0, -122, -34, -122, -10, -160, 14, -115, 29, -183, 14, -159, 28, -234, 17, 44, 58, 18, 48, -29, 5, -15, -6, -13, 1, -15, 16, -23, 7, -47, 4, -17, -5, -20, 27, -15, 6, -42, -8, -5, -11, -12, -5, -9, 2, -11, -4, -15, 12, -26, -24, -14, 5, -20, -7, -8, 9, -7, 1, -15, -2, -2, -8, -10, -1, -18, 11, -28, 2, -51, -9, 6, -9, -2, -5, -22, -5, -48, 4, -40, -14, -78, -16, -48, 3, -134, -24, -13, -1, -54, 23, -56, 12, -38, -3, -38, 5, -53, 21, -1, 32, -53, 17, 1, 10, -66, 22, -4, 5, -60, 8, -19, 12, -65, 19, -20, 13, -14, 16, -23, 13, 0, 11, -14, 6, -12, -8, -8, 2, -12, 26, 3, 9, -24, 24, -31, 9, -32, 24, -96, 3, -23, 16, -37, 15, -9, 9, -9, 20, -16, 11, -40, 8, -10, -1, -65, 16, -65, 5, -17, 8, -30, -8, -23, 5, -11, 18, -12, 2, -13, 17, -25, -2, -8, 8, -4, 19, 16, 13, -1, 7, 11, 20, -14, 19, -38, 8, -5, 9, -17, 9, -34, 5, -16, 16, 1, 9, -11, 2, -2, 8, -62, 30, -73, 22, -9, -1, -11, 6, -2, 5, 5, 3, -38, 14, -40, 5, -22, 10, -12, 11, -72, 11, -37, 11, -16, -2, -20, 7, -3, 7, -10, -2, -46, 11, 4, 7, -7, 13, -8, 4, -1, 13, -14, 17, -16, 7, -10, 14, -10, 5, -48, 12, -2, 13, 7, 4, -2, 13, 8, 5, -7, 8, 1, 5, 13, 12, -8, 12, 0, 7, 13, 11, -16, 4, -33, -2, -23, 28, 7, 7, -4, 5, 2, 13, 8, -2, 8, 13, -4, 5, 3, 6, -6, 13, 1, 9, 22, 37, 38, 14, 23, 15, 26, 11, 6, 8, 29, 16, 27, 32, 9, 26, 27, 13, 14, 15, 38, 18, 23, 5, 41, 24, 49, 18, -4, 14, 27, 4, 140, -25, 23, 7, 71, 41, 134, 64, 126, 34, 6, 9, 29, 18, 26, 6, 126, 5, 58, 21, 29, 3, 10, 14, 32, 21, 21, 6, 128, 10, 135, -13, 95, 9, 199, 6, 94, -10, 17, 3, 4, 8, 151, 12, -5, 10, -11, 8, -27, 7, -11, 12, 3, 13, 21, 34, -42, 18, 6, 13, -8, 4, 4, 7, 19, 13, 9, 22, 7, 2, 10, 18, 9, 1, -16, 42, 16, 1, 4, -6, 16, 7, 8, -3, 20, 3, 16, -4, -1, -4, 14, -1, 6, -6, 22, 8, 21, -4, 20, -10, 32, 3, 10, -8, 7, 0, 6, -12, 39, 5, 4, -2, 1, -7, 25, 1, 1, 16, 22, 11, 4, 21, -12, 5, -1, 13, -27, 30, 8, 1, 8, 13, 18, 13, -20, 3, -4, 2, 2, 9, 12, 18, -2, 5, 9, 7, 4, 21, 16, 18, 22, 76, 30, 32, 6, 17, -21, 3, -34, 15, 5, 10, 11, 6, 2, 17, -15, 10, -1, 7, 10, 15, -2, 12, 6, 1, 5, 13, -10, 7, -1, 8, -15, 3, 1, 6, -8, 10, 3, 8, -10, 9, -15, 4, -1, 11, -31, 33, -82, 18, -221, -38, -47, -28, -26, -8, 0, -8, -18, -17, 5, -1, -2, -3, -11, -5, -3, -11, -31, -5, -1, -24, -42, -19, -28, -3, -34, -32, -46, 15, -43, -19, -17, 3, 2, -8, -6, -4, -29, -3, -66, -19, -64, -5, 11, -27, -43, -1, -2, -6, -16, -1, -16, -29, 33, -21, 71, -13, 5, -13, -2, -6, 24, -5, -6, -10, -6, -1, 1, -8, -8, -3, 0, -8, -16, -5, -2, -6, -9, 2, 0, -7, -12, 2, -22, -10, -12, 2, -11, -7, -22, -2, -10, 3, -18, -12, -18, 5, -22, -18, -68, -4, -3, -8, -13, 1, -2, -5, -15, 3, -20, -7, -9, 5, -4, -5, -31, 1, -5, -5, -7, 3, -11, -6, -24, 2, -13, -5, -35, 5, -4, 4, -21, -5, -21, -12, -26, 6, -17, 9, -2, 20, -18, 21, 0, 15, 69, 26, 19, -6, 24, 9, 42, 4, 29, 11, 17, -1, 6, 7, -3, 7, 34, 6, 18, 10, -58, 101, -101, 145, -12, 3, -4, 9, -28, 11, -28, 36, -32, 19, -8, 90, 23, 0, 14, 8, -14, 6, -11, -3, -21, 13, -1, 5, 33, 4, 19, -12, 13, 9, 30, 1, 10, 6, 23, -4, 18, 11, -2, 4, 20, -5, 10, 5, 30, -18, 18, -1, 5, 4, -5, 4, 7, 2, -2, 5, 10, 1, 4, 9, 16, 5, 7, 14, -4, 5, 20, 5, 6, -6, 9, 5, 3, -7, 43, 46, 35, 0, 0, 8, 7, 0, 3, 6, -6, 3, 14, 5, -1, 5, 46, 13, 4, -5, 7, 5, -1, -4, 7, -6, 46, 17, -3, 16, 4, 21, -19, 23, 3, 1, -7, 13, -20, 23, 55, 28, 1, 7, 17, 11, 36, 16, 7, 8, -11, 7, 4, 12, -5, 3, 16, 29, 22, 19, 72, 26, -27, 11, 16, 8, 2, 11, 32, 3, 21, 13, 34, -5, 46, 7, -39, 34, -42, 19, -15, 14, -29, -1, -14, 12, -26, 9, -32, 3, -18, -4, -22, 20, 18, -2, 118, 47, 82, -4, -2, 3, 14, 1, 9, 10, 15, 6, 70, -1, -4, 8, 2, 13, -9, 17, 13, 22, 10, 13, 27, -2, 23, 15, -5, 8, -32, 8, 0, 26, -7, 9, 2, 12, 30, 28, 22, 12, 11, 23, -2, 35, 45, 33, -28, 4, -43, -3, 31, 40, -2, 15, 6, 6, -12, 25, 6, 29, -39, 32, -4, 11, 56, 15, 10, -4, 26, 5, 17, -3, 19, 9, 12, 26, 8, 5, 2, 18, -5, 5, 5, 11, 12, 7, 6, 13, 8, 8, 29, 4, 8, 6, 2, 14, 30, 15, -4, 12, 11, 26, -18, 16, -18, 27, 0, 15, 2, 8, 15, 15, 0, 11, 14, 2, 18, 13, -9, 32, 24, 10, -5, -4, 14, -28, -3, -9, 70, -6, 30, 14, 28, -15, 23, 4, 27, -7, 29, 6, 10, 10, 60, 7, 50, 0, 36, 32, 46, 8, 1, -9, 11, -10, 9, -21, -5, -6, 4, -3, -14, -9, 0, -7, -5, -3, 4, -8, -3, -2, 1, -17, -9, -17, 126, -9, 40, 12, 4, 8, -3, 23, -7, 2, -2, 9, 12, 9, -7, 25, 3, 4, -5, 2, -2, 8, 5, 2, -1, 9, -49, -1, 0, 15, 12, 16, -11, 3, 16, 32, -40, -2, -7, 9, 3, 4, -12, 15, 2, 2, -32, 7, -64, -21, -64, -3, -47, 4, -27, 17, -27, 6, -8, 24, 15, 7, 24, -8, 9, 2, 2, 8, -8, 7, 1, 6, 21, 11, 3, 8, -17, 13, -31, 6, -22, -5, -48, 24, -19, 2, -13, 11, -24, 0, -4, 4, 2, 10, -16, 13, -37, -7, -11, -12, -13, -3, -21, 26, -38, 12, 1, 6, 21, 6, 28, 3, 23, -5, 1, 14, 11, 13, 4, 11, 21, 18, -4, 18, 5, 16, -16, 10, -9, 15, -35, 21, -5, 12, -14, -2, -12, -13, -16, -6, -13, -14, -36, 9, 6, 14, -7, 5, -24, -12, -22, 3, -20, -3, -4, -15, -12, -3, -19, 4, -6, 7, 21, 10, 19, 4, 5, 6, -28, 5, -7, 14, -15, 1, -4, 8, -10, 5, -13, -13, -42, 2, -20, -23, -11, 3, -22, 21, -21, -9, -9, 2, -3, 7, 3, 10, 50, 15, 0, 7, -23, -3, -35, 12, -43, 2, -6, -2, 2, -5, -6, -8, 0, -9, -24, -6, 1, -14, -9, -2, -20, 5, 13, 15, -21, 5, -19, 21, -18, 5, -9, 0, -10, -8, -4, -14, 7, -2, -20, -21, -28, 1, -45, 17, -2, 16, 18, 7, -26, 22, -2, 14, -32, 5, -14, -6, -36, 2, 11, 23, -37, 61, -2, 7, 5, 8, 19, 5, 36, 25, 1, 29, -13, 23, -34, 7, -34, -28, -38, -16, -2, -5, -48, 12, -37, 3, -23, -15, 10, -7, 2, -9, -24, -15, 3, -11, -4, -5, -24, -10, -7, 8, -9, 1, -20, -13, -6, -12, -13, -5, -6, 0, -12, 19, 6, 17, -44, 3, -24, -6, -54, 6, -114, 28, -12, -4, -10, -14, -15, 7, -4, 18, -14, 10, -54, 12, -51, 3, -26, 27, -7, 31, 27, 4, 50, 28, -5, 9, 10, 2, 4, 7, 0, 20, -11, 12, -20, 5, -23, -10, -28, -34, -8, 0, -22, 6, 2, 4, -8, 12, -12, 0, 0, 7, -8, 7, -12, 1, -2, 7, 11, 23, 19, 18, -6, 32, -17, 20, -1, 20, 24, 21, 5, 15, 36, 28, 18, 21, 4, 15, 8, 6, -6, 7, 11, -6, 18, 2, 9, 6, -5, 7, 15, 6, -25, 49, 10, 3, 2, 14, 30, 16, 11, 23, -71, 40, -47, 9, 6, 6, 11, 0, 5, 6, -5, 5, 16, 11, 18, 2, 2, 4, -6, 3, 2, 3, 8, -2, 16, 18, 17, 2, 2, 10, 14, 7, 18, 0, 0, 5, 31, 2, 13, 14, 17, 4, 11, 8, 11, 17, 18, 8, 62, 10, 67, 53, -12, 20, -63, 10, -37, 31, -35, 5, -32, 18, -41, 15, -27, 17, -1, 10, 6, 5, 14, 8, 21, 3, 14, 34, 68, 9, 46, -6, -10, 14, -71, 20, -38, 18, 29, 28, 70, 19, 44, 2, 33, -8, 31, 0, 47, 11, 69, -8, 11, -6, 5, 6, -2, 7, -31, 46, 22, 46, 20, 20, -6, 32, 12, 36, 36, 68, 28, 16, 31, 28, 8, 17, 23, 21, 35, 20, 52, -11, 26, 2, 25, -9, 13, -19, 12, 1, 68, -12, 62, 13, 62, -5, 13, 9, 13, 20, 7, 1, 42, -13, 16, 10, 22, 3, 47, -14, 13, 2, 10, 10, 43, -12, 44, 8, 55, 27, 5, 24, 18, 6, 0, 12, 9, 12, 18, -7, 24, 2, -15, 9, 4, 5, -3, 5, 25, 25, -9, 16, 15, 10, 15, 2, -4, 10, 21, 5, -9, 8, 17, 12, 16, 2, 0, 15, 24, -4, 12, 5, 34, 73, 48, 10, 15, 8, 100, 3, 31, 16, 42, -11, 42, 5, 21, 27, 4, 34, 44, 37, 66, -48, -10, -14, -17, -8, -16, -15, 7, -9, 16, -9, 14, 3, 13, -5, 18, -14, 4, -11, 17, 3, 21, -7, -6, -20, 22, -12, 4, -12, 83, -36, 7, -7, 20, -1, 1, -8, 21, -1, 32, -10, 27, -15, 56, -16, 7, -7, 20, -6, 5, -7, 30, -11, 16, 1, -2, 31, 71, 15, 14, 2, 43, -11, 64, -4, 59, 28, 14, 32, 27, 21, 47, 10, 33, -7, 28, 20, 14, -41, 26, -18, 136, -18, 31, 6, 30, -7, 91, -10, 58, 12, 57, -27, 21, 3, 9, -6, -4, -28, -12, -11, 20, -43, 8, -3, 6, -12, 26, -1, 3, -10, 11, -3, -3, -11, 100, -63, 25, -31, -3, -4, 3, -2, 9, -6, 20, -1, 13, -13, 53, -31, 4, -19, -8, -24, 4, -11, 26, -16, 29, -10, 27, -32, 25, -35, 6, -32, 9, -1, -4, -7, 4, -5, 64, 19, 14, 21, -4, 18, 9, 7, 104, 67, 4, 6, 26, 11, 3, -3, 232, 146, 107, -2, 161, 8, 18, 27, 8, 24, -12, 40, 5, 17, -3, 38, 13, 11, -5, 48, -10, 1, -10, 12, 9, 22, -7, 44, 16, 9, 22, 24, -6, 9, -27, 15, -7, 26, 14, 15, 1, 15, -9, 15, -54, 11, -24, 25, 19, 16, 27, 31, -11, 9, 2, 8, -5, 4, 9, 7, -3, 3, 14, 3, 8, 6, -4, 9, 27, 11, -3, 4, 7, 6, -7, 5, -1, 9, 23, -2, 48, 11, 37, 0, 15, 10, 32, 11, 73, 43, 38, 29, 15, 21, 48, -15, 1, -6, 24, -27, 32, -7, 24, -17, -7, -14, 24, -2, 1, -5, 84, 4, 15, -9, 31, 15, 72, 19, 36, 24, 25, 6, 6, -4, 23, 15, 10, 2, 20, 17, 37, 7, 1, -5, 41, -2, 17, -15, 54, 13, 10, 17, 13, 2, 10, -7, 14, 7, 47, -15, -2, -27, 6, -5, 0, -10, 18, -18, 40, -25, 28, -1, 40, 12, 73, 5, 1, -6, 9, -4, -4, -6, 33, -32, -3, -4, 4, -13, -20, -24, 51, -6, 57, 8, -18, -17, -25, -12, -4, -13, 7, -3, 35, 8, 26, -17, -38, -7, -18, -18, 15, -22, -1, -9, 10, -9, -3, -12, 5, -10, -19, -25, 18, -9, 10, -11, 23, -1, 13, -5, 7, -12, 15, -3, 2, -9, 6, -4, -2, -6, 23, -17, 18, 3, 8, 7, 55, -6, 13, 4, 19, 13, 0, 9, 13, 2, 5, 7, 28, 6, -29, 16, -6, 9, 3, 4, 11, -2, 3, 3, 8, -7, 25, -2, 8, 6, -1, 6, 16, 8, 21, -4, 27, 7, 4, 7, 7, -13, 15, -14, 15, 0, 17, -32, 22, -15, 32, -9, 41, 2, 54, -41, 18, -8, 41, -38, 56, -10, 2, 23, 24, 18, -6, 6, 2, 4, 19, 15, 9, -2, 12, 8, -10, 16, 7, 3, -3, 9, 6, 3, 5, 15, -7, 3, 2, 5, -5, 0, 9, 4, -6, 8, 9, 2, -4, 5, -1, 15, -7, 6, 5, 6, -12, 4, 8, 3, -3, 10, 12, 13, -6, 5, 11, 4, -4, 13, -5, 1, 7, 4, -7, 3, 2, 8, 6, 0, -2, 9, 7, 4, -4, 3, 8, 3, -7, 7, 9, 6, 15, -5, 2, -5, 53, -14, 12, -7, 24, -31, -5, -2, 1, -11, 42, -19, 4, 9, 57, 14, 18, 12, 50, -1, 27, -10, 6, -10, -1, -13, 31, 1, 8, -22, 22, -17, 6, -11, 29, -13, 11, 12, 24, 8, -1, 9, 26, 8, 48, -10, 50, 21, 21, 5, 24, -3, 7, 1, 4, 7, 11, 1, -6, -10, 4, -24, 15, -22, 22, -18, 56, -27, 63, -19, 164, -34, 182, -28, 177, -35, 111, -29, 197, -64, 118, -28, 74, -6, 81, -22, -2, -13, -58, -113, -148, -131, -183, -119, -31, -157, 45, -125, 106, -191, 48, -26, 28, -46, 45, -36, 0, -47, -27, -25, -7, -30, 26, -34, 145, -148, 66, -78, 63, -31, 97, -67, 136, -166, 32, -31, 135, -7, 118, -73, 13, -148, 19, -70, 15, -28, -5, -11, 3, -13, 6, -8, 12, -2, 5, -9, 70, 7, 17, -24, -23, -4, -8, -19, -12, -11, -1, -38, 9, -22, 6, -9, 21, -10, 40, -12, 27, -2, -23, -108, -46, -107, -39, -7, -33, -75, 9, -29, 39, -9, 53, -2, 20, 12, 24, 2, 10, -21, 20, 0, 10, -11, -4, -30]]] }, "Solihull": { "r": [412.5, 700, 825, 1e3, 1375], "s": [[[-16079, 523765, -10, 0, 0, -7, -28, -11, -37, -3, -10, 2, -18, 16, 0, -28, 7, 0, 4, -8, -14, -10, -5, -11, -32, 12, -15, 1, -11, -16, -18, -10, 56, -13, -24, -24, -31, 11, -32, -14, -25, -36, -9, -19, -7, -48, 14, -55, -6, -31, -15, -13, -41, -2, -25, 11, -22, 2, -91, -4, -70, -7, -50, -25, -53, 18, -39, 3, -73, 19, -136, -5, -36, -29, -14, -2, 6, -42, -14, -19, -40, -19, -38, -10, -54, -24, -45, -26, -75, -14, -24, 4, 12, -38, 47, -29, 104, -94, 37, -25, 60, -32, -33, -21, -57, -14, -43, -1, -76, -16, -1, -8, -10, -6, -69, -31, -25, -41, -11, -9, -49, -16, -43, -7, -31, -16, -24, -42, -87, -28, -273, 18, -88, -12, -45, 6, -52, -3, -57, 44, 23, 12, -23, 62, 22, 107, -13, 40, -2, 17, -19, 15, -23, 9, -49, 9, -43, 26, -28, 10, -84, 0, -160, 43, -19, 13, -11, 32, -18, 18, -31, 9, -32, 0, -75, 31, -9, 18, -47, 43, -17, 23, -5, 38, -16, 30, -67, 62, 5, 2, -38, 43, -23, 39, 1, 23, 28, 75, 4, 31, -10, 23, -83, 73, -14, 32, -3, 35, 3, 27, 12, 32, 19, 29, 35, 19, 54, -10, 63, 0, 7, 26, 56, -2, 0, 25, 35, 0, -4, 32, 20, 7, 16, 14, -11, 10, 19, 0, 9, -11, 14, -7, 46, -8, 40, 2, 45, 22, 6, -8, 10, 0, 41, 8, 13, 18, 33, 17, 54, 38, -7, 4, 15, 7, 17, 31, 29, 29, 13, 27, 12, 11, 65, 19, 23, 17, 9, 52, 16, -1, 9, 7, 17, 21, -8, 1, 9, 8, -6, 6, 8, 4, -6, 6, 26, 18, -4, 5, 9, 1, 25, 43, 5, 0, -2, 19, 12, 17, -9, 8, 7, 6, 4, -2, 46, 38, 25, -13, 21, -19, 47, -19, -3, -2, 8, -3, 15, 4, 64, -23, 4, 3, 9, -5, 23, -1, -1, -4, 59, 10, 65, -4, 1, 4, 54, 0, 67, -37, 68, -15, 137, -20, 237, 9, 14, 21, 0, 41, -18, 70, 9, 81, -14, 80, 6, 32, 53, -9, 108, 4, 84, 11, 85, -18, 43, -21, 94, -25, 282, -30, 233, -16, 0, -25, 12, -29, 78, -6, 25, -49, 12, -9, 14, -5, 28, 13, 20, -24, -12, -5, 8, -10, -21, -5, 7, -15, 16, -15, 9, -30, -25, -57, -15, -14, -22, 11, -54, 5, -14, 0, -25, -12, -13, -8, 0, -15, 6, -8, -7, -8, -1, -13, 35, -7, -3, -19, -48, 11, -31, -41, 32, -16, 48, -10, -29, -13, -18, -18, 64, -36, 26, -27, -24, -1, 9, -67, -4, -1, 7, -14, -25, -4, 1, -14, 21, -14, 23, 2, 3, -10, -32, -2, -1, -35, 28, -41, -11, -1, 4, -9, 16, 1, 7, -21, -10, 0, -6, -14, -16, -12, 7, -6, 19, -5, 4, -4, -9, 5, -22, -12, 13, -7, -15, -15, -16, -2, -4, -8, 9, -1, -6, -9, -23, 7, -13, -16, -3, 4, -7, 0, 4, -4, -9, -5, 34, -15, -7, -19, 3, 0, -6, -26]]] }, "South Cheshire": { "r": [325, 475, 575, 680, 995], "s": [[[-22304, 531195, -32, 0, -88, -71, -32, -37, -8, -66, -1, -119, -11, -4, -21, 9, 6, 9, -6, 6, -1, 6, 4, 2, -5, 2, -10, -4, 2, 3, -25, 9, -1, -7, -15, -17, -23, -16, -10, 2, -29, -12, -52, -8, -25, 3, -7, -10, -17, -8, -60, -8, 26, -21, -8, -16, -24, -10, -73, -15, -35, 0, -49, -14, -14, 0, -6, 9, 1, 5, -14, 13, -48, 2, -4, 8, -15, 9, -65, -5, -51, -14, -31, 3, -43, -23, -13, -14, -53, -10, -5, -13, 7, -13, -12, -8, -5, -24, -13, -12, -41, -22, -4, -11, -25, -19, -3, -12, -23, -32, -38, -14, -24, -24, -12, -4, -2, 5, -12, 4, 2, 4, -16, 2, 0, 4, -11, 2, -10, 9, -30, -6, -9, -35, -18, 0, -21, -6, -2, 10, -49, -6, -37, 3, -4, -5, -16, 3, -13, -4, -15, 3, -11, -15, -53, -6, -7, -13, 15, -15, -44, -15, 15, -7, 14, -16, -13, -3, 10, -13, 0, -13, -7, -12, -13, 0, 6, -9, -7, -24, 8, -18, -5, -27, -19, -4, 20, -17, 16, -3, 13, -10, 15, -29, -44, -14, 29, -21, -1, -3, 39, -39, 70, -53, -26, -14, -2, -15, -14, -11, -17, -4, -19, 2, -25, -12, -9, -12, -13, -2, 0, -6, 12, -3, 0, -7, 10, -10, -2, -12, 6, -6, -3, -7, 6, -6, -4, -7, 5, -9, -7, -6, 5, -9, -7, -9, -33, -2, -13, -13, -36, -4, -1, -7, -5, -1, -15, 11, -63, -15, -33, 4, -19, -4, -14, 9, -29, 0, -5, -3, 2, -4, 22, -10, 0, -11, -5, -6, 11, -9, -7, -8, -31, -11, 0, -6, -11, 0, -16, -12, -12, 3, -53, -3, -14, 6, -17, -7, -4, -6, -28, -9, -51, -5, -27, 2, -8, 11, -44, -9, -15, -7, -2, -8, 27, -16, -9, -10, 26, -25, -1, -7, -18, -11, 15, -7, 3, -9, -15, -11, -6, -17, 9, -4, 9, -13, -4, -14, 3, -8, -42, -2, -30, 7, -12, 7, -37, -26, -25, -10, -11, -11, -95, -14, -4, -7, -7, -1, -30, 2, -65, -25, -47, 10, -27, -8, 1, -9, -24, -8, -11, -12, -29, 13, -6, 11, -22, 17, -8, 22, -31, -1, 1, 13, -10, 14, -40, 8, -33, -1, -18, -12, -57, -14, -4, -9, -42, 19, -1, 11, 5, 2, -24, 31, -83, 30, -8, -5, 7, -7, -8, -3, 4, -3, -7, -4, 2, -9, -6, 0, -2, -8, 7, -3, -7, -4, 5, -1, 4, -13, -11, -4, 6, -5, -12, -13, 3, -10, -8, -3, 12, -4, -5, -6, 7, -6, 1, -15, 4, -5, -9, -2, 6, -8, -9, -4, 5, 0, -2, -5, 7, -3, -5, -15, -6, -3, 3, -9, -7, -3, 10, -16, -12, -8, -9, 2, -19, -15, -2, -4, 6, -6, -24, -18, -2, -23, -56, 10, -41, 38, -18, 8, -54, 41, -41, -2, -32, 9, -22, 15, -17, 32, -15, 0, -15, 14, -7, 13, -4, -7, -27, -7, -21, 4, -16, -8, 1, -6, -8, -6, -25, 2, -8, 7, -3, -3, -11, 2, -3, -4, 6, -9, 29, -16, -28, -6, -5, -7, -13, -2, 0, -9, -19, -13, -13, -4, -55, 6, -8, -7, -20, -2, -21, 16, 2, 6, -6, 4, -2, 9, -15, 3, -7, 12, -13, 5, -23, 1, -10, 11, -18, 9, 19, 25, -5, 10, 3, 12, -10, 9, 1, 9, -15, 22, 18, 18, 38, 7, -26, 17, -35, -8, -7, 3, 4, 13, 25, 12, 18, 17, -57, -8, -51, 6, 20, 24, -4, 13, 3, 4, -33, 32, 4, 6, -9, 4, -1, 6, -73, -5, -40, -12, -29, 1, -39, 25, -18, 18, 0, 10, -6, 5, 2, 27, -47, 15, -14, -7, -10, 7, -13, -2, -9, -16, -55, -14, -17, 15, -41, 2, -1, 5, -37, -7, -20, -17, -10, -2, -23, -15, -6, 4, -25, -6, -36, -24, -72, -19, -31, -15, -15, 9, -84, -4, -1, 5, -24, 2, 7, 14, -24, 17, -30, 6, -26, 28, -1, 6, -48, 15, 30, 51, 25, 23, 33, 47, 17, 48, 87, 29, 18, -2, -42, 52, -25, 15, 18, 18, 7, 14, 32, 10, 9, 21, -6, 29, 7, 5, -5, 6, 5, 3, -4, 4, 64, 13, 10, 26, 25, 20, -103, 50, -101, 57, -22, 7, -25, 18, -62, 13, -23, 12, -25, -3, 3, -8, -50, -10, 3, -20, -12, -20, -58, -6, -19, -21, -2, -12, -8, 5, 1, 13, -30, 29, -12, -2, -32, 23, -25, 5, -15, 19, -41, 15, 1, 16, 21, 11, -23, 10, -12, 11, 2, 4, -19, 2, 3, 6, -29, 3, 5, 11, -22, 10, 9, 11, -26, 14, -93, 33, 16, 22, 14, 3, -11, 26, 4, 22, 24, 21, 15, 3, 15, 17, -3, 15, 37, -3, 69, 47, -7, 21, 29, 16, 10, 16, 16, -3, 52, 8, 23, -1, 50, 13, 45, -5, 17, 6, -3, 28, 24, 18, 10, 69, 18, 15, -11, 11, -9, 25, -15, 16, 0, 16, 10, 11, 5, 17, 26, 23, 22, -11, 36, 23, 28, 3, 68, -13, 30, -15, 38, -1, 17, -11, 33, 0, 43, -9, 6, 9, 26, 0, -2, 4, 13, 6, -7, 9, 7, 5, 32, 18, 31, 4, 14, 7, 19, 37, -1, 25, 9, 18, 0, 14, 35, -7, 38, 3, 24, -11, 75, -7, 12, 0, 2, 4, 7, 1, -1, 31, 9, 15, -37, 16, 24, 45, 6, 2, 0, 7, 19, 12, 39, 11, 23, 26, 21, 8, 8, 9, 2, 15, 7, 0, 14, 13, 37, 14, 23, -3, 6, -8, 12, -2, 49, 6, 29, -3, 67, 71, 148, 64, 160, 48, -13, 68, 12, 80, -5, 43, -15, 22, -7, 40, 4, 37, 109, 47, 69, 19, 52, 3, 25, 41, 54, 16, 39, 27, 111, 1, 39, -8, 43, 13, -11, 10, 10, 8, 27, 5, 279, 13, 93, 10, 10, -3, 119, 62, 192, 46, 119, 66, 162, -5, 59, -34, 16, 4, 21, -11, 41, -5, 20, 6, 45, 61, 11, 24, -5, 27, -4, 103, 30, -6, 98, -51, 16, 11, 52, -32, 104, -9, 37, -8, 7, 4, 62, -6, 27, 6, 64, -14, 29, 11, -9, 7, -7, 23, 15, 26, 7, 5, 9, -3, 24, 7, 2, 5, 18, 6, 7, 10, 22, 4, 3, 5, 30, -3, 21, 6, 10, -5, 6, 6, 15, -1, 4, 6, 13, -5, 10, 4, 2, -6, 26, -4, 1, -5, 11, 1, -1, -7, 5, -4, 9, 3, 14, -15, 8, 0, -3, -4, 7, -5, 34, -5, -2, -3, 9, -1, 3, -6, 17, 4, 33, -9, 22, 3, 4, -17, -8, -11, 26, -44, 17, -46, 6, -38, 12, -7, -21, -9, 8, -14, 15, -7, 20, -23, 50, -25, 55, -10, 38, -40, 32, -20, 44, -39, 46, -16, 55, -8, 31, -21, 26, -3, 0, -9, 38, -7, -1, -7, 18, -3, 27, 3, 10, -5, 29, -2, 8, -5, 19, -2, 13, -10, 55, -6, 16, -30, 94, 17, 36, -6, 0, -4, 29, -15, 15, -14, 7, -14, 12, 2, 17, -18, 64, 2, 72, -13, 91, -5, 80, -16, 19, -12, 56, -16, 17, 8, 16, -4, 41, 7, 20, -6, 0, 19, 15, -3, 10, 4, 5, -4, -13, -8, 16, -9, 28, 1, 17, 13, 14, -16, 86, 9, 27, -18, 4, -9, 40, -13, 6, 9, 17, 5, 10, 15, 13, -2, 0, -16, 21, -22, -15, -14, -1, -11, 9, -13, -10, -7, -2, -13, -17, -9, -2, -7, 10, -8, -10, -7, -4, -10, 4, -2, 0, -22, 31, -147, -41, 7, -18, 12, -14, -2, -23, 13, -38, -3, -8, 3, 5, -19, -6, -12, -39, -37, -43, -14, -42, -33, -36, -7, -7, 6, -9, -4, -68, -51, -78, -80, -17, -6, -45, -7, -57, -21, -88, -83, -21, -13, -142, -9, -50, -6, -5, -5]]] }, "Southern Greater Manchester": { "r": [411.58, 625, 750, 900, 1400], "s": [[[-19560, 532860, -122, -37, -51, -2, -54, -15, -126, 7, -33, -2, -57, 16, -24, 13, -9, 14, -21, 15, -24, 7, -1, 18, -14, 0, 9, 52, -18, 4, -47, -5, -36, 8, -44, 19, -24, 28, 1175, 0, -40, -29, -111, -52, 8, -23, -25, -12, -99, -18, -212, -6]]] }, "Staffordshire North": { "r": [301.33, 425, 480, 595, 800], "s": [[[-18614, 530695, 0, -12, 12, -21, -19, -10, 21, -21, -9, 0, -11, -9, 27, -19, 3, -8, -12, -12, -2, -26, 7, -12, 20, -9, -28, -21, 1, -20, -30, -21, 3, -117, -4, -54, -17, -98, -19, -51, 13, -21, 37, -29, 3, -46, 21, -19, 8, -14, -18, -27, 0, -34, 7, -10, 26, -17, 0, -6, -32, -16, 6, -8, -1, -12, -80, -44, 28, -21, -5, -10, 13, 0, 5, -5, -17, -4, 13, -3, 28, -16, 3, -8, 13, -5, -9, -6, 2, -9, -7, -3, 2, -12, -13, -7, -55, -2, -29, 4, -15, -28, -47, 8, -4, -14, -22, 1, -3, -12, -38, 6, -41, 0, -7, -6, 2, -5, -19, 5, -142, -42, -52, -32, -13, 3, -40, 27, -13, -4, 0, 5, -6, 3, -19, -2, -37, -22, -30, -3, -3, -14, -16, -10, -6, -11, 47, -23, 49, 2, 14, -5, -5, -12, 16, -24, -19, -16, 69, -29, 22, -3, 48, -24, 7, -11, -30, -11, -40, -43, -24, 1, -16, 6, -49, 6, -13, 8, -31, 3, 0, -17, -34, 8, -13, -7, -23, -26, -17, -41, -22, -22, -61, -2, -6, 5, -9, -2, -6, 8, -18, 1, -1, -4, -31, 11, -30, 1, -11, 4, 3, 7, -12, -3, -12, 9, -31, -2, 3, 5, -11, -2, -3, 7, -9, -3, -10, 7, -24, 2, -30, 18, 1, 3, -33, 9, -2, 5, 9, 0, -3, 3, -30, 4, -29, -20, -23, -8, 0, -19, -4, -4, 4, -3, -11, -8, -23, -1, -5, -5, -38, 7, -13, 10, -30, -10, -54, -8, -73, -27, -10, -12, 12, -4, -34, -19, -9, 2, -22, -8, -19, 1, -81, -29, -85, 5, -50, -20, -30, -4, 9, -14, -14, -29, -66, -14, -8, 9, -121, 14, -92, 34, 70, 89, 42, 23, 25, 24, 30, 8, 5, 16, -41, 10, -59, -20, -81, -43, -82, -18, -20, 5, -7, 12, -25, 6, -19, 18, -7, 16, -23, 25, -34, 16, -63, 11, -26, 11, -45, -3, -137, 8, -72, 12, -11, 19, -7, 42, -15, 20, -181, 14, -97, 55, -86, 6, -3, -16, -19, -11, 4, -4, -10, -11, 5, -17, -16, -27, -111, -21, 1, -27, -41, 9, -30, -19, -13, 10, 8, 4, -39, 34, -53, -9, -6, 23, -23, 13, -30, 10, -42, -3, -17, -9, -20, -27, -21, -108, -13, -37, -13, -13, -19, -5, -34, -3, -130, 12, -101, -9, -52, 15, -17, 27, -179, -23, -24, -10, 21, -15, -8, -3, 3, -10, -6, -1, -3, -21, 14, -1, 3, -5, 4, -22, -7, -23, -8, -16, -24, 0, -21, -5, -41, 13, -34, 2, -5, 2, 4, 4, -19, 5, -10, 8, -31, 3, -31, -3, -7, 5, -8, -1, -3, 6, -18, 8, -43, 13, -3, 6, -29, 16, -57, -19, -39, 23, -28, -17, -18, 5, -18, -8, -74, 21, -30, -19, -3, 3, -24, -9, -26, 0, -49, -19, -80, 23, -74, 6, -118, 28, -197, 64, -111, 29, -177, 35, -182, 28, -164, 34, -63, 19, -56, 27, -22, 18, -15, 22, -4, 24, 6, 10, 84, 13, 11, 11, 25, 10, 37, 26, 42, -14, 42, 3, -3, 7, 4, 14, -9, 13, -9, 4, 6, 17, 15, 11, -3, 9, -15, 7, 18, 11, 1, 7, -26, 25, 9, 10, -27, 16, 2, 8, 15, 7, 44, 9, 8, -11, 27, -2, 51, 5, 28, 9, 4, 6, 17, 7, 14, -6, 53, 3, 12, -3, 16, 12, 11, 0, 0, 6, 31, 11, 7, 8, -11, 9, 5, 6, 0, 11, -22, 10, -2, 4, 5, 3, 29, 0, 14, -9, 19, 4, 33, -4, 63, 15, 15, -11, 5, 1, 1, 7, 36, 4, 13, 13, 37, 6, 3, 5, -6, 7, 8, 11, -5, 6, 4, 7, -6, 6, 2, 11, -5, 2, 2, 12, -10, 10, 0, 7, -12, 3, 0, 6, 13, 2, 9, 12, 25, 12, 19, -2, 17, 4, 14, 11, 2, 15, 26, 14, -70, 53, -39, 39, 1, 3, -29, 21, 44, 14, -15, 29, -13, 10, -16, 3, -20, 17, 19, 4, 5, 27, -8, 18, 7, 24, -6, 9, 13, 0, 7, 12, 0, 13, -10, 13, 13, 3, -14, 16, -15, 7, 44, 15, -15, 15, 10, 14, 50, 5, 11, 15, 15, -3, 13, 4, 16, -3, 4, 5, 37, -3, 49, 6, 2, -10, 21, 6, 18, 0, 9, 35, 30, 6, 10, -9, 11, -2, 0, -4, 16, -2, -2, -4, 12, -4, 2, -5, 12, 4, 24, 24, 38, 14, 23, 32, 3, 12, 25, 19, 4, 11, 41, 22, 13, 12, 5, 24, 12, 8, -7, 13, 5, 13, 53, 10, 13, 14, 43, 23, 31, -3, 51, 14, 65, 5, 15, -9, 4, -8, 48, -2, 14, -13, -1, -5, 6, -9, 14, 0, 49, 14, 35, 0, 73, 15, 24, 10, 8, 16, -26, 21, 60, 8, 17, 8, 7, 10, 25, -3, 52, 8, 29, 12, 10, -2, 23, 16, 15, 17, 1, 7, 25, -9, -2, -3, 10, 4, 5, -2, -4, -2, 1, -6, 6, -6, -6, -9, 21, -9, 11, 4, 1, 119, 8, 66, 32, 37, 88, 71, 229, 20, 21, 13, 88, 83, 57, 21, 45, 7, 17, 6, 78, 80, 68, 51, 9, 4, 7, -6, 36, 7, 42, 33, 43, 14, 39, 37, 6, 12, -5, 19, 8, -3, 38, 3, 23, -13, 14, 2, 18, -12, 41, -7, -31, 147, 0, 22, -4, 2, 4, 10, 10, 7, -10, 8, 2, 7, 17, 9, 2, 13, 10, 7, -9, 13, 1, 11, 18, 16, 22, 2, 44, -10, 39, -46, -1, -17, 7, -13, 16, -8, 24, 5, 7, -4, -4, -7, 5, -6, 50, 12, 6, -4, -5, -4, 1, -10, 14, -10, 18, 0, 11, 8, 11, -5, -20, -9, 1, -14, 37, -12, 17, 8, 5, -7, 12, -4, 50, 16, 20, -10, 31, 15, 9, 11, 18, -4, 10, 14, 20, 4, 24, -7, 14, -14, 19, -10, 16, 5, 27, -2, 12, 9, 22, 0, 13, -6, 66, 15, 14, -2, 11, 12, -13, 2, 23, 16, 48, 1, 56, 18, 8, 10, -13, 11, -2, 9, -12, 4, 4, 9, 22, 7, 7, 12, 40, 11, -11, 14, -14, 4, -2, 7, 28, 14, 26, 25, 13, 6, 7, 12, 11, 5, 61, -1, 21, 11, 19, -5, 19, 0, 8, 5, 51, -3, 47, -18, 26, -17, 31, -8, 18, 3, 63, 35, 32, -4, 15, 4, 4, 6, 28, -5, 20, 8, -1, 9, 15, 14, 0, 10, 20, 5, 4, 12, 17, 10, 4, 10, -2, 26, 4, 9, 13, 6, -10, 5, 9, 23, 21, 7, 4, 13, 14, 3, 4, 13, 14, 7, -2, 17, 3, 3, 32, 6, 31, 18, 26, 5, 19, 20, 55, 21, 84, 53, 14, -68, 43, -57, 18, -7, 61, -14, 95, 5, 16, -3, 21, -8, 28, -19, 23, -5, 7, -12, 14, -7, 34, -11, 20, -23, 39, -3, 10, 5, 9, -1, 6, -6, 12, 2, 3, -8, 11, 0, 6, -8, 10, 1, 0, -7, 9, -9, 35, -14, 5, 4, 9, -5, 13, 4, 14, -2, 1, 4, 21, -1, 7, 8, 18, 4, 19, -2, 3, -5, 14, 4, 4, -5, 13, 3, 9, -6, 24, 4, 22, -10, 13, -1, 25, -16, -1, -3, 9, 2, 13, -5, 0, 5, 16, -7, 4, 4, 41, -14, 5, 6, 12, -4, 7, 2, -2, -5, 7, -3, -3, -6, 21, 0, 3, -8, -5, -2, 9, -7, 10, 0, -1, -7, 26, -6, 13, -12, 9, 1, 13, -10, 31, -3, 4, -9, 12, 1, 2, -11, 31, -11, 5, -5, 12, -1, -1, -5, 17, -5, 8, -11, 11, 1, -1, -5, 12, -3, 15, -13, -3, -3, 10, -5, 0, -6, 13, 2, -3, -5, 3, -6, 20, -1, -2, -3, 6, -5, 8, 5, 22, -12, 13, 1, 1, -6, 29, -11, 6, -11, 14, -2, 2, -5, 22, -6, -9, -23, 27, -28, 15, -5, -3, -4, 5, -4, 16, -1, 13, -15, 8, 0, -3, -9, 15, -4, -1, -6, 11, -1, 16, -16, 10, 0, 9, -7, 0, -8, 10, 0, 21, -12, -3, -7, 8, -5, 5, -12, -3, -11, 29, -8, 5, -16, -4, -7, -42, -20, 0, -6, -4, -1, 3, -14, 6, -2, -13, -4, 6, -8, -6, -10, -8, -3, 5, -8, -9, -7, 10, -3, -1, -4, -8, -7, -12, 2, -15, -11, 6, -9, -7, -2, -1, -9, -5, 2, -3, -16, 4, -5, 3, 4, 5, -3, -9, -9, 10, 1, -6, -10, 17, -19, 13, -4, 12, 2, 0, -3, 10, 7, 9, -11, 26, -2, -13, -9, 18, 3, 7, -4, -17, -6, 8, -9, 16, -2, 6, -21, 9, -8, -10, -10, 5, -5, 0, -14, 2, -5, 17, -4, -32, -15, 3, -6, -104, -17, -163, -43, -73, -29, -164, -88, 2, -14, 34, -11, 10, -22, 25, -11, -28, -20, 1, -10, 24, -13, -10, -12, -23, -2, -16, -7, 2, -22, 17, -16, 42, -5, 12, -10, 3, -25, 52, -7, -2, -7, -13, -7, -18, -3, -4, -25, -43, 0, -53, -32, -29, -44, 1, -8, 13, -8]]] }, "Warwickshire South": { "r": [412.5, 700, 850, 1045, 1350], "s": [[[-13227, 521819, -88, -78, -8, -18, 12, -9, -12, -9, 7, -10, -3, -10, -32, -4, -12, -19, 0, -11, -11, -9, -64, 25, -67, -1, -59, 13, -39, -3, -17, 25, -41, 2, -40, -63, -18, -7, -92, -30, -92, -11, -9, 3, -74, -18, -2, -19, 16, 1, 34, -8, -9, -18, 4, -23, 16, -13, 35, -8, 10, -43, -32, -8, -20, 1, -10, 12, -38, -9, 2, -20, -30, 15, -102, -23, -136, -16, -56, -12, -95, -7, -29, 16, -20, -14, -22, -30, 5, -14, -11, -34, -43, -35, -59, -34, -30, -12, -4, -17, -42, -5, -83, 23, -24, 29, -7, 2, -14, -6, -60, -75, -36, -10, -2, -5, -84, -9, -44, -10, -39, -20, -61, -51, -59, -67, -26, -20, -50, -12, -93, -3, -117, -24, -14, -8, -12, -14, -31, -14, -34, -25, -9, -31, 7, -11, -2, -16, -8, -22, -109, -20, -34, -25, -35, -44, 6, -31, -8, -37, -45, -65, -9, -28, -45, -88, -4, -30, 5, -26, 41, -18, 2, -17, -82, -2, -212, -23, -40, 3, -54, -13, -16, 11, -9, -4, -1, 6, -21, 11, -14, 0, -1, 6, -9, 5, 9, 13, -3, 5, -14, -2, -27, -17, -6, 2, -33, -14, -26, 11, -5, -3, -38, 5, -62, -29, -12, 6, -14, -7, -55, 12, -17, -4, -9, -16, 1, -9, -20, -7, -57, -5, -35, 46, -23, 7, -40, -5, -25, 8, -110, 8, -27, 5, -15, 13, -27, 1, -10, 16, 1, 12, 38, 60, 6, 31, 18, 4, -13, 13, -2, 15, -23, 6, -16, 16, -41, 27, -73, 17, 14, 20, 7, 42, 18, 28, -1, 25, -61, -3, -21, 8, -11, -7, -11, -17, -6, -26, 9, -17, -25, 1, -24, 13, -77, 16, -44, 20, 6, 11, -23, 5, -63, -21, -107, -18, -99, -9, -120, 36, -55, 50, -146, 90, -64, 36, -103, 34, -78, 169, -107, 34, -107, -3, -65, 49, -64, 56, -11, 94, -34, 42, -101, 46, -41, 29, -54, 74, -50, 35, -70, 97, -4, 16, 6, 35, 58, 109, 19, 74, 3, 28, -33, 24, 218, 40, 69, 21, 86, -35, 50, -2, 49, 10, 56, -11, 54, 5, 58, -2, 25, -7, 24, 13, -25, 81, 27, 36, 13, 41, 30, 46, 42, 29, -14, 5, -1, 27, -43, -8, -33, 16, 16, 30, 11, 51, -7, 8, -45, 9, 60, 29, -42, 26, -54, 13, -5, 54, 28, 34, 97, 38, -47, 15, 13, 19, 54, 27, -43, 19, -74, 41, -18, 35, -83, 38, -7, 51, 39, 16, 69, -8, 14, 2, 35, 27, 6, 41, 57, -44, 52, 3, 45, -6, 88, 12, 273, -18, 87, 28, 24, 42, 31, 16, 43, 7, 49, 16, 11, 9, 25, 41, 69, 31, 10, 6, 1, 8, 76, 16, 43, 1, 57, 14, 33, 21, -60, 32, -37, 25, -104, 94, -47, 29, -12, 38, 24, -4, 75, 14, 45, 26, 54, 24, 38, 10, 40, 19, 14, 19, -6, 42, 14, 2, 36, 29, 136, 5, 73, -19, 39, -3, 53, -18, 50, 25, 70, 7, 91, 4, 22, -2, 25, -11, 41, 2, 15, 13, 6, 31, -14, 55, 7, 48, 9, 19, 29, 38, 28, 12, 31, -11, 14, 10, 10, 14, -56, 13, 18, 10, 11, 16, 15, -1, 32, -12, 5, 11, 14, 10, -4, 8, -7, 0, 0, 28, 18, -16, 47, 1, 28, 11, 0, 7, 9, -2, 75, 19, 207, 0, 22, 14, 32, -44, 67, -23, 41, -3, 35, -15, 9, -9, -1, -7, 34, -18, -16, -20, 51, -18, 30, 24, 26, -10, 56, -69, 32, 13, 107, 15, 81, -1, 70, -10, 84, 18, 21, -13, 102, -10, 85, -29, 157, 9, 33, 4, 25, 9, 64, -21, 39, 2, 31, -33, -43, -13, -41, -32, 3, -24, 58, -13, 46, 4, 21, -4, -23, -20, -20, -29, 15, -3, 24, 8, 12, -29, -3, -15, 14, -21, 0, -12, 15, -7, 40, -40, 38, -17, 39, -2, 11, -11, 25, 9, 8, -4, 41, 6, 21, -5, 13, -7, -3, -6, 8, -9, 0, -20, 16, -11, 12, -5, 7, 4, 34, -2, 23, -16, 9, -25, -5, -13, -25, 0, 1, -4, -14, -2, 1, -7, -10, -3, 9, -5, -21, -8, -2, -6, -30, 7, 2, 9, -9, 2, -23, -4, -13, -10, 10, -5, -21, -26, 6, -5, -4, -5, 19, -11, -5, -1, 0, -11, 8, -4, -5, -5, -2, -12, 104, -8, 5, 13, 27, -3, 136, -21, 29, -9, -5, -6, 67, -32, 41, -23, -1, -3, 34, -9, 52, -22, 27, -18, -4, -5, 20, -5, -2, -6, 18, 0, 6, -16, 15, -12, 1, -18, 31, -5, -14, -19, 37, -5, 0, -4, 18, 3, 4, -13, 82, -17, 1, -11, 55, -15, 58, -36, 14, 0, 90, -32, 21, -3, 13, -10, 56, 3, 1, -13, 10, -2, 14, -27, 7, 0, 32, -21, -22, -8, 26, -24, 28, 14, 7, 12, 29, 19, 4, -24, -17, -11, 14, -33, 1, -42, 46, -25, 24, -30, 107, -69, 7, -15, 13, -8, 25, -29, 18, -47, 58, -12, -9, -7, -22, -5, -12, -11, 5, -21, 11, -11, 75, -43, 69, -17, 10, -42, 26, -32, -1, -30, 14, -31, 0, -11, 12, -22, -1, -12, -77, -21, -54, 6, -34, -1, -27, -10, -71, 4, 0, -39, -25, -3, -71, 5, -41, -4, -57, 1, -83, -20, -42, 7, -13, -24, -31, -33, -7, -18, 0, -16, -45, 5]]] }, "West Cheshire": { "r": [375.86, 550, 675, 795, 1224], "s": [[[-24695, 532241, -119, -62, -10, 3, -93, -10, -279, -13, -27, -5, -10, -8, 11, -10, -43, -13, -39, 8, -111, -1, -39, -27, -54, -16, -25, -41, -52, -3, -69, -19, -109, -47, -4, -37, 7, -40, 15, -22, 5, -43, -12, -80, 13, -68, -160, -48, -148, -64, -67, -71, -29, 3, -49, -6, -12, 2, -6, 8, -23, 3, -37, -14, -14, -13, -7, 0, -2, -15, -8, -9, -21, -8, -23, -26, -39, -11, -19, -12, 0, -7, -6, -2, -24, -45, 37, -16, -9, -15, 1, -31, -7, -1, -2, -4, -12, 0, -75, 7, -24, 11, -38, -3, -35, 7, 0, -14, -9, -18, 1, -25, -19, -37, -14, -7, -31, -4, -32, -18, -7, -5, 7, -9, -13, -6, 2, -4, -26, 0, -6, -9, -43, 9, -33, 0, -17, 11, -38, 1, -30, 15, -68, 13, -28, -3, -36, -23, -22, 11, -26, -23, -5, -17, -10, -11, 0, -16, 15, -16, 9, -25, 11, -11, -18, -15, -10, -69, -24, -18, 2, -29, -16, -5, -45, 5, -50, -13, -23, 1, -52, -8, -16, 3, -10, -16, -29, -16, 7, -21, -69, -47, -37, 3, 3, -15, -15, -17, -15, -3, -24, -21, -4, -22, 11, -26, -14, -3, -16, -22, 93, -33, 26, -14, -9, -11, 22, -10, -5, -11, 29, -3, -3, -6, 19, -2, -2, -4, 12, -11, 23, -10, -21, -11, -1, -16, 41, -15, 15, -19, 25, -5, 32, -23, 12, 2, 30, -29, -1, -13, 8, -5, 2, 12, 19, 21, 58, 6, 12, 20, -3, 20, 50, 10, -3, 8, 25, 3, 23, -12, 62, -13, 25, -18, 22, -7, 101, -57, 103, -50, -25, -20, -10, -26, -64, -13, 4, -4, -5, -3, 5, -6, -7, -5, 6, -29, -9, -21, -32, -10, -7, -14, -18, -18, 25, -15, 42, -52, -18, 2, -84, -28, -20, -49, -33, -47, -25, -23, -42, -70, -66, -48, -48, -26, -52, -21, -32, 0, -53, -11, -33, 16, -45, -2, -14, 7, -19, -4, -28, 12, -7, -1, -7, 8, -11, -1, -19, 8, -41, -6, -27, 3, -29, -7, -62, 2, -17, 10, -3, 8, 7, 28, -15, 4, -3, 7, -13, 6, -2, 8, -25, 11, -9, -3, -8, 4, -18, -7, -5, -7, -7, 7, -10, -1, -11, 8, -32, 0, 1, -3, -29, -11, -7, 7, -11, 2, 4, 5, -5, 6, 8, 2, -4, 1, 5, 2, -2, 4, -10, 1, -17, -9, -2, 3, -6, -7, 3, -3, -10, -8, -25, 14, -23, 4, -43, -28, 3, -5, 18, -3, 3, -9, -4, -2, -22, -3, -3, 7, -14, 3, -10, -4, -4, -7, 4, 0, -9, -11, -13, 1, -12, 11, -5, -2, 1, 5, -24, -14, -6, 4, 4, 2, -6, 9, 2, 4, -64, 2, 4, 10, -29, 0, 2, -2, -5, -2, -3, 6, -6, -2, -22, 11, -10, -2, -21, 7, -14, 1, -34, -11, -37, 11, -5, 10, -39, 6, 0, 6, -12, 3, -26, 2, 4, 4, -4, 3, 11, 4, 1, 5, -13, 19, -1, 10, -8, 3, -4, 10, -6, 0, -4, 23, -15, 17, -7, 2, -3, 14, 2, 19, 21, -2, 8, 3, -35, 37, -22, 12, -8, 11, 2, 11, -18, 11, -16, 3, -27, -9, -13, -12, -71, 29, -1, 9, -23, 21, 13, 29, -7, 7, -1, 22, 13, 13, 0, 7, 9, 3, 1, 5, 20, 15, 7, 16, -11, 14, 9, 14, -25, 8, -6, 8, -30, -3, -6, 6, -42, 11, 3, 5, 52, 18, -7, 14, -8, 2, -22, -8, -18, 7, 15, 9, 0, 6, -39, -11, -8, 2, -3, 7, 17, 6, 30, 19, 23, 7, -3, 12, 5, 18, -5, 5, -14, -3, -12, -17, -8, -4, -15, 3, -1, 7, 9, 7, 16, 2, -2, 11, 32, 6, 19, -13, 13, 8, 5, 14, -9, 5, -67, 4, -6, 4, 2, 10, 11, 7, 34, -7, 18, 9, -15, 11, -32, 2, -26, -19, -20, 0, -18, 9, -5, 10, 3, 3, 26, 9, 12, -4, 27, 12, 32, -6, 11, 5, -25, 26, -29, 1, -36, 9, 3, 6, 46, 13, -21, 8, -18, 29, -33, 5, -48, -14, -6, 5, -1, 11, 26, 18, 1, 11, -61, 10, 0, 8, 21, 11, 2, 16, 21, 13, 14, 23, -42, 21, -112, 40, -6, 7, -1, 17, -15, 15, -25, 4, -47, -12, -13, 11, 0, 14, 28, 10, -2, 38, 22, 10, 23, -2, 8, -7, -2, -7, -30, -3, -6, -6, 10, -13, 29, 8, 13, 10, 34, 44, 18, 30, -1, 12, -21, -2, -32, -14, -6, 2, 3, 16, 14, 18, -1, 16, 5, 4, 27, -7, 18, 19, 29, 6, -3, 21, 24, 44, 8, 31, -3, 7, -37, -12, -15, 9, -15, -7, 0, -9, -37, -11, -6, -4, 2, -3, -30, -15, 1, -11, -12, -10, -9, -5, -23, 1, -40, -22, -46, 13, -22, -5, -36, 11, -6, 6, -29, 5, 2, 4, -26, 9, -3, 7, -13, 5, 5, 11, -23, -3, -59, 22, -30, -2, -24, 14, -32, -7, -28, 16, -20, -10, -13, 2, -13, 7, -18, 49, -114, 32, -20, 21, -97, 7, -26, 10, -82, -25, -20, 5, -37, -10, -42, 1, -21, -10, -26, 3, -21, -12, -32, 32, -20, -9, -12, 11, -9, -6, -58, 16, -10, -1, -40, -23, -32, 19, -41, -28, -22, 56, -62, -11, -27, 0, -9, 5, -21, -12, -10, 9, -32, -8, -4, 5, -43, -23, 11, -11, -10, -3, -26, 16, -23, -21, -11, 6, -7, -6, 8, -13, -5, 7, -30, 9, 1, 11, -36, 17, -6, 25, -36, 29, 31, 5, -1, 5, 4, 2, -4, 8, 8, 6, -5, 4, 4, 15, 18, 13, 20, 1, -13, 18, -29, 14, -10, 15, 9, 10, 33, -5, 3, 6, -27, 5, 12, 5, 4, 15, -3, 41, 5, 14, 12, 2, 3, 9, 7, -2, 6, 24, 16, 23, 1, 11, 76, 25, 51, 30, 14, 1, 14, -6, 15, 10, 9, -3, 16, 15, 7, -1, -4, -12, 8, -2, 13, -2, 7, 10, 14, 2, 27, -14, 0, 8, 23, 32, 44, -14, 6, -14, 30, -5, 58, 0, 16, 5, 9, -3, 28, 10, 22, -7, 36, 5, -48, 27, 61, 38, 30, 28, -5, 3, 38, 24, 26, -13, 19, 17, 35, 17, 6, 13, 28, 15, 29, -4, 45, 5, 13, 11, 8, 22, 10, 11, -548, 192, -175, 68, 118, 114, -11, 26, 53, -3, 23, 51, 27, -6, 39, 59, 96, -45, 107, 78, 154, 139, 11, 16, -96, 117, 5, 27, 13, 27, 24, 27, 103, 30, 22, 19, -24, 37, -35, 87, 2901, 0, 8, -5, 9, -19, 3, -17, 37, -50, 89, -19, 11, -7, 0, -36, 6, -6, 58, -18, 65, 38, 30, 8, 77, -5, 17, -5, 25, -28, 112, 3, 23, 26, -21, 41, -12, 46, -23, 53, 1617, 0, 23, -15, 164, -25, 42, -25, 60, -20, 29, -26, 13, -71, 21, -22, 21, -30, 63, -10, 16, -6, 9, -11, -9, -21, -65, -21, 28, -11, 28, -32, 25, -8, 20, -14, -17, -18, 32, -4, 19, -11, 27, 4, 44, -23, 46, -48, 95, -9, 4, -103, 5, -27, -11, -24, -45, -61, -20, -6, -41, 5, -21, 11, -16, -4, -59, 34, -162, 5, -119, -66, -192, -46]]] }, "Wirral": { "r": [318.71, 425, 525, 650, 825], "s": [[[-29784, 533e3, 35, -87, 24, -37, -22, -19, -103, -30, -24, -27, -13, -27, -5, -27, 96, -117, -11, -16, -154, -139, -107, -78, -187, 87, -105, 35, -349, 14, -96, 17, -55, 19, -82, 41, -205, 175, -163, 96, -184, 120, 1710, 0]]] }, "Worcester North": { "r": [329.83, 515, 650, 750, 995], "s": [[[-26632, 523039, 28, 13, 17, 1, 9, 15, 1, 10, 8, 1, 26, -7, 14, -14, 49, -6, 26, 10, 22, 20, 44, -5, 25, 12, 25, -16, 7, -15, 10, -2, 24, 10, 28, -5, 38, 3, 41, -8, 7, 4, 8, 17, 26, 0, -6, 11, -30, 1, -19, 8, -21, -8, -4, 13, -26, -4, -12, 6, -4, 8, 2, 17, -12, 7, 25, 14, -7, 10, 7, 9, -5, 7, 17, 8, 9, 14, -9, 1, 6, 7, -2, 8, -10, 1, 2, -4, -5, 0, -20, 4, 0, -5, -13, -2, -3, 12, 11, 16, 16, 11, 31, 12, 71, 0, 42, 16, 26, 19, -27, 53, 13, 52, 88, 27, 33, 17, -52, 55, -50, 27, 31, 41, 45, 23, 17, 32, -29, 51, -41, 36, -3, 28, 3, 25, 29, 27, 39, 63, 30, 24, 20, 46, -5, 48, -38, 34, 29, 88, 23, 15, 1, 47, 88, 27, 58, 12, 81, 9, 37, 32, -11, 16, 26, 38, 85, 21, 81, -1, 5, 20, 7, 1, -5, 12, 11, 11, 77, 23, 180, -5, 122, -19, 20, -26, 21, -9, 48, -4, 29, -7, 170, 35, 385, 29, 305, -23, 89, -17, 6, 5, 27, 4, 15, -2, 10, -9, 23, -7, 71, -8, 55, 13, 7, 9, -2, 3, 37, 5, 9, 5, 36, -13, 65, 0, 17, -5, 5, -6, 5, 0, 6, 32, 0, 40, 26, 3, 55, 1, 46, -15, 57, 10, 24, -17, 21, -6, 18, -12, 17, 8, 40, -13, 40, 21, 31, 9, 8, -8, 29, -11, 27, -1, 95, 16, -1, 29, 6, 10, 28, 21, -2, 11, 8, 9, 21, 5, 8, 11, 23, 4, 72, 33, 64, 41, 13, -6, -89, -58, 35, -3, 43, -20, 5, -6, -5, -7, 11, -6, 0, -9, 67, -4, 42, -32, 32, -5, 25, -11, 10, -1, 37, 19, 21, 3, 3, -13, 5, -1, 4, -24, 129, 9, 46, -4, 34, -10, 138, -13, 89, 3, 13, -9, -8, -6, 14, -6, 3, -12, 10, -2, 26, 8, 7, -23, 10, -5, 18, -5, 22, 1, 56, -24, 38, 6, 7, -5, -7, -16, 6, -8, 35, -15, 15, 4, 23, 15, 33, 10, 41, -13, 97, 1, 43, -12, 30, -23, 8, -23, -1, -21, 8, -10, 6, -5, 6, 6, 17, 3, 20, -72, 38, 5, 88, -2, 14, 4, -2, 14, 105, -11, 16, -13, 158, 30, 65, -6, 27, -20, 2, -1, -10, -55, 21, -27, 108, -63, 76, -34, 186, -42, 191, 7, 36, -62, -3, -34, 138, -36, 130, 12, 63, -12, 196, 1, 55, 11, 22, -4, 109, 13, 86, -9, 98, 1, 33, -12, 108, -54, 58, -42, 17, -51, 133, -50, 66, -10, 151, 11, 147, 1, 23, -26, -5, -2, 67, -62, 16, -30, 5, -38, 17, -23, 47, -43, 9, -18, 75, -31, 32, 0, 31, -9, 18, -18, 11, -32, 19, -13, 160, -43, 84, 0, 28, -10, 43, -26, 49, -9, 23, -9, 19, -15, 2, -17, 13, -40, -22, -107, 23, -62, -23, -12, -6, -41, -35, -27, -14, -2, -69, 8, -39, -16, 0, -5, 7, -46, 83, -38, 18, -35, 74, -41, 43, -19, -54, -27, -13, -19, 47, -15, -97, -38, -28, -34, 5, -54, 54, -13, 42, -26, -60, -29, 45, -9, 7, -8, -11, -51, -16, -30, 33, -16, 43, 8, 1, -27, 14, -5, -42, -29, -30, -46, -13, -41, -27, -36, 25, -81, -24, -13, -25, 7, -58, 2, -54, -5, -56, 11, -49, -10, -50, 2, -86, 35, -69, -21, -218, -40, -85, -2, -63, -24, -30, 4, -29, 21, -42, 4, -72, -2, -39, 6, -36, -2, -79, 21, -73, 4, -25, 7, -105, 0, -35, 13, -45, 26, -83, -5, -58, -23, -17, -18, -74, -14, -99, 15, -32, 14, -38, 6, -19, 7, -8, 36, -82, 121, -11, 90, 52, 77, -16, 54, 1, 27, -20, 62, -3, 37, -9, 36, -274, 241, -58, 17, -83, -2, -80, 10, -43, -9, -81, -4, -13, 20, -10, 29, -71, 13, -36, -1, -135, 26, 18, 60, -13, 25, -146, 1, -51, 32, 88, 82, 0, 19, -65, 13, -71, 6, -91, -21, -189, 14, -72, -27, -60, 4, -101, -12, -98, 5, -150, -37, -93, 5, -160, 35, -123, 16, -45, -4, -164, -44, -111, -18, -56, 2, -55, -10, -2, -39, -27, -11, -123, 29, -56, -14, -33, 5, -35, 14, -71, 15, -24, 22, -13, 2, -30, -10, -27, -1, -18, 31, -40, 31, -8, 20, -39, 16, 0, 6, 11, 4, 2, 8, -45, 17, -48, 2, -24, -5, -52, 17, -177, 28, -77, -10, -33, -28, -57, -31, -29, -39, -18, -32, -30, -93, -13, -21, -62, -26, -53, -4, -32, -15, -30, -21, -38, -35, -52, -10, -35, -25, -97, -47, 17, -75, -130, -35, -61, -26, -48, -3, -53, -15, -220, -24, -43, -68, 0, -22, -28, -30, 11, -33, 45, -74, -27, 27, -51, 23, -59, 19, -99, 74, -41, 6, -43, -3, -74, 16, -10, -8, -14, -4, -4, -17, -6, -6, -17, -6, -7, -7, -31, 16, -5, 10, 4, 10, -27, 16, -24, -20, -17, -5, -32, 7, 0, 11, -7, 5, -14, -1, -69, -33, -45, 16, -2, 10, -4, 2, -15, -5, -51, -1, -77, -18, -18, 7, -8, 20, -42, -1, -4, -31, -15, -19, -93, 6, -19, -5, -24, -20, -68, -16, -54, -4, -24, -10, -48, 10, -16, -5, 0, -7, -42, -8, -14, 15, -42, -13, -6, 7, -5, -7, -74, -16, -15, 33, -10, 1, -28, 34, 15, 5, -4, 20, -10, 10, 31, 22, -4, 3, 9, 5, -7, 4, 3, 7, -4, 6, 5, 20, 31, 30, -5, 8, 4, 15, -15, 33, -22, 10, -49, 62, -3, 20, -58, 23, -28, 47, 1, 13, -52, 14, -20, 65, 1, 38, -36, 39, -51, 13, -3, 4, 3, 3, -5, 3, 4, 6, -9, 1, -11, 18], [-18678, 523311, 0, -4, 0, 4, 0, 0]]] }, "Worcester South": { "r": [382.58, 569, 700, 825, 1150], "s": [[[-18528, 521371, 34, -42, 11, -94, 129, -105, 107, 3, 107, -34, 78, -169, -36, -55, 6, -3, -1, -13, -38, -32, 8, -8, -4, -32, -13, 0, -21, 9, -17, 52, -12, 6, -35, -43, -73, -58, -20, -21, 0, -4, -27, 3, -31, 12, -90, 51, -26, -21, -17, -28, -23, -21, -12, 5, -12, 15, -76, -6, -55, 1, -33, -20, 23, -7, -47, -12, 27, -46, 67, 9, 13, -19, -109, -19, -124, -31, -276, -57, -182, -25, -40, -1, -227, 15, -397, 19, -321, 6, -179, 8, -69, 17, -364, 3, -55, -16, -13, -16, -75, 10, -117, 0, 9, -28, -5, -13, 6, -19, -14, -21, -7, -26, -74, -14, -67, 27, -78, -7, -80, 13, -58, 16, -2, 8, -26, 9, -39, 4, -25, -6, -17, -9, -21, -4, -24, -16, -2, 4, -8, -1, -25, 41, -159, 9, -62, 8, -37, -2, -5, -25, -165, -63, -115, -16, -94, -2, -93, -26, -128, -20, -20, -14, -3, -29, -37, -29, -20, -68, -164, -143, -31, -61, -190, -23, -116, 15, -68, 13, -17, 20, -72, 18, -28, 1, -38, -11, -15, 21, -12, 4, -9, -4, -17, 15, -19, 10, -17, 1, -18, 18, -14, 3, 6, 22, 14, 8, 11, 13, -19, 29, -4, 23, -45, 46, -67, 16, -3, 9, 50, 21, 9, 11, 42, 24, -25, 29, -11, 96, -95, 45, -1, 14, -113, 1, -47, 37, -26, 67, -19, 17, -14, 27, -32, 5, -45, 27, -24, 47, 25, 31, 54, 15, -6, 19, -15, 9, -11, 33, -19, 4, 4, 17, 33, 38, -14, 13, -9, 63, -91, 17, -123, 38, -23, 26, -48, 19, -37, 23, -29, 6, 18, 38, -26, 9, -36, 3, -10, 28, -36, 46, -5, 26, -23, 22, -10, 28, -24, 17, 5, 15, -72, 84, -13, 38, 8, 23, -6, 15, -8, 14, -36, 30, -17, 21, 24, 19, -43, 48, -31, 22, -1, 23, 35, 39, 0, 12, 17, 11, 31, 34, 4, 19, -2, 19, -19, 12, 10, 12, -1, 18, -17, 2, -31, 19, -8, 11, 30, 5, 27, 30, 38, 16, 27, 26, 6, 16, 33, 21, 42, 12, 32, -16, 21, 0, 65, 15, 7, 12, -32, 30, 12, 3, -8, 11, 3, 23, -8, 14, -40, 25, 3, 8, -8, 12, -15, 7, -21, 1, -12, 16, 10, 6, 8, 13, -1, 9, -6, 7, 4, 14, 15, 13, -2, 14, -8, 6, 9, 10, -4, 5, 3, 6, 13, 1, 25, 9, -3, 17, -40, 26, -81, -13, -166, -8, -12, 5, -157, 23, -45, 74, -11, 33, 28, 30, 0, 22, 43, 68, 220, 24, 53, 15, 48, 3, 61, 26, 130, 35, -17, 75, 97, 47, 35, 25, 52, 10, 38, 35, 30, 21, 32, 15, 53, 4, 62, 26, 13, 21, 30, 93, 18, 32, 29, 39, 57, 31, 33, 28, 77, 10, 177, -28, 52, -17, 24, 5, 48, -2, 45, -17, -2, -8, -11, -4, 0, -6, 39, -16, 8, -20, 40, -31, 18, -31, 27, 1, 30, 10, 13, -2, 24, -22, 71, -15, 35, -14, 33, -5, 56, 14, 123, -29, 27, 11, 2, 39, 55, 10, 56, -2, 111, 18, 164, 44, 45, 4, 123, -16, 160, -35, 93, -5, 150, 37, 98, -5, 101, 12, 60, -4, 72, 27, 189, -14, 91, 21, 71, -6, 65, -13, 0, -19, -88, -82, 51, -32, 146, -1, 13, -25, -18, -60, 135, -26, 36, 1, 71, -13, 10, -29, 13, -20, 81, 4, 43, 9, 80, -10, 83, 2, 58, -17, 274, -241, 9, -36, 3, -37, 20, -62, -1, -27, 16, -54, -52, -77, 11, -90, 82, -121, 8, -36, 57, -13, 32, -14, 99, -15, 74, 14, 17, 18, 58, 23, 83, 5, 45, -26, 35, -13, 105, 0, 25, -7, 73, -4, 79, -21, 36, 2, 39, -6, 72, 2, 42, -4, 29, -21, 30, -4, 63, 24, 85, 2, 33, -24, -3, -28, -19, -74, -58, -109, -6, -35, 4, -16, 70, -97, 50, -35, 54, -74, 41, -29, 101, -46]]] } };

// src/lettings.js
var LHA_YEAR = "April 2026 to March 2027";
var LHA_FROZEN_SINCE = "April 2024";
var LHA = {
  "Birmingham": [341.58, 695, 750, 825, 1100],
  "Black Country": [320, 495, 625, 750, 925],
  "Coventry": [432.35, 575, 675, 775, 1e3],
  "Eastern Staffordshire": [321.33, 495, 600, 725, 985.8],
  "Mid Staffs": [352.4, 500, 625, 740, 995],
  "Rugby and East": [425, 595, 725, 850, 1200],
  "Shropshire": [369.35, 475, 595, 725, 975],
  "Solihull": [412.5, 700, 825, 1e3, 1375],
  "Staffordshire North": [301.33, 425, 480, 595, 800],
  "Warwickshire South": [412.5, 700, 850, 1045, 1350],
  "Worcester North": [329.83, 515, 650, 750, 995],
  "Worcester South": [382.58, 569, 700, 825, 1150]
};
var LHA_GROUPS = [
  ["Staffordshire", ["Staffordshire North", "Mid Staffs", "Eastern Staffordshire"]],
  ["West Midlands", ["Birmingham", "Black Country", "Solihull", "Coventry"]],
  ["Warwickshire", ["Warwickshire South", "Rugby and East"]],
  ["Worcestershire", ["Worcester North", "Worcester South"]],
  ["Shropshire", ["Shropshire"]]
];
var TOWNS = {
  "stoke-on-trent": ["Stoke-on-Trent", "Staffordshire North", "Stoke-on-Trent", "ST4"],
  "newcastle-under-lyme": ["Newcastle-under-Lyme", "Staffordshire North", "Newcastle-under-Lyme", "ST5"],
  "stafford": ["Stafford", "Mid Staffs", "Stafford", "ST16"],
  "cannock": ["Cannock", "Mid Staffs", "Cannock", "WS11"],
  "lichfield": ["Lichfield", "Mid Staffs", "Lichfield", "WS13"],
  "tamworth": ["Tamworth", "Mid Staffs", "Tamworth", "B79"],
  "burton-upon-trent": ["Burton upon Trent", "Eastern Staffordshire", "Burton upon Trent", "DE14"],
  "birmingham": ["Birmingham", "Birmingham", "Birmingham", "B5"],
  "wolverhampton": ["Wolverhampton", "Black Country", "Wolverhampton", "WV1"],
  "walsall": ["Walsall", "Black Country", "Walsall", "WS1"],
  "dudley": ["Dudley", "Black Country", "Dudley", "DY1"],
  "west-bromwich": ["West Bromwich", "Black Country", "West Bromwich", "B70"],
  "solihull": ["Solihull", "Solihull", "Solihull", "B91"],
  "coventry": ["Coventry", "Coventry", "Coventry", "CV1"],
  "leamington-spa": ["Leamington Spa", "Warwickshire South", "Leamington Spa", "CV32"],
  "rugby": ["Rugby", "Rugby and East", "Rugby", "CV21"],
  "nuneaton": ["Nuneaton", "Coventry", "Nuneaton", "CV11"],
  "worcester": ["Worcester", "Worcester South", "Worcester", "WR1"],
  "shrewsbury": ["Shrewsbury", "Shropshire", "Shrewsbury", "SY1"],
  "telford": ["Telford", "Shropshire", "Telford", "TF3"],
  // Added 24 December 2026 with the 22 new town pages. The fifth field marks towns that show the free figures only
  // (housing benefit rates): how quickly homes let and room rents cost data credits, so they are looked up for these
  // towns only when "ltpaid" is in AD_ON. Whitchurch's centre is in Shropshire, a mile or two from South Cheshire.
  "leek": ["Leek", "Staffordshire North", "Leek", "ST13", 1],
  "stone": ["Stone", "Mid Staffs", "Stone", "ST15", 1],
  "rugeley": ["Rugeley", "Mid Staffs", "Rugeley", "WS15", 1],
  "uttoxeter": ["Uttoxeter", "Eastern Staffordshire", "Uttoxeter", "ST14", 1],
  "sutton-coldfield": ["Sutton Coldfield", "Birmingham", "Sutton Coldfield", "B72", 1],
  "stourbridge": ["Stourbridge", "Black Country", "Stourbridge", "DY8", 1],
  "halesowen": ["Halesowen", "Black Country", "Halesowen", "B63", 1],
  "warwick": ["Warwick", "Warwickshire South", "Warwick", "CV34", 1],
  "stratford-upon-avon": ["Stratford-upon-Avon", "Warwickshire South", "Stratford-upon-Avon", "CV37", 1],
  "kenilworth": ["Kenilworth", "Warwickshire South", "Kenilworth", "CV8", 1],
  "bedworth": ["Bedworth", "Coventry", "Bedworth", "CV12", 1],
  "kidderminster": ["Kidderminster", "Worcester North", "Kidderminster", "DY10", 1],
  "redditch": ["Redditch", "Worcester North", "Redditch", "B97", 1],
  "bromsgrove": ["Bromsgrove", "Worcester North", "Bromsgrove", "B61", 1],
  "malvern": ["Malvern", "Worcester South", "Malvern", "WR14", 1],
  "evesham": ["Evesham", "Worcester South", "Evesham", "WR11", 1],
  "droitwich-spa": ["Droitwich Spa", "Worcester South", "Droitwich", "WR9", 1],
  "oswestry": ["Oswestry", "Shropshire", "Oswestry", "SY11", 1],
  "bridgnorth": ["Bridgnorth", "Shropshire", "Bridgnorth", "WV16", 1],
  "ludlow": ["Ludlow", "Shropshire", "Ludlow", "SY8", 1],
  "market-drayton": ["Market Drayton", "Shropshire", "Market Drayton", "TF9", 1],
  "whitchurch": ["Whitchurch", "Shropshire", "Whitchurch", "SY13", 1]
};
var paidOk = (env, t) => !t[4] || String(env.AD_ON || "").split(",").map((x) => x.trim()).includes("ltpaid");
function lhaAll() {
  return { year: LHA_YEAR, since: LHA_FROZEN_SINCE, groups: LHA_GROUPS.map(([county, areas]) => ({ county, areas: areas.map((a) => ({ name: a, r: LHA[a] })) })) };
}
var KEEP4 = 55;
var num = (x) => {
  const n = parseFloat(String(x == null ? "" : x).replace(/[^0-9.]/g, ""));
  return isFinite(n) ? n : null;
};
function parseDemand(j) {
  if (!j || j.status !== "success") return null;
  const v = {
    forRent: num(j.total_for_rent),
    letAgreed: num(j.total_let_agreed),
    letPct: num(j.let_agreed_percentage),
    perMonth: num(j.transactions_per_month),
    months: num(j.months_of_inventory),
    days: num(j.days_on_market),
    rating: String(j.rental_demand_rating || "").trim().slice(0, 40)
  };
  if (!(v.forRent >= 10) || v.days == null) return null;
  return v;
}
async function pdGet2(env, path, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PD_BASE + path, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9e3);
    return await r.json();
  } catch (e) {
    return null;
  }
}
async function ltTown(env, slug, fetchImpl, wantAll) {
  const out = await ltTownBase(env, slug, fetchImpl);
  if (!out) return out;
  const on = String(env.AD_ON || "").split(",").map((x) => x.trim());
  if (!on.includes("rooms") && !wantAll || !paidOk(env, TOWNS[slug])) return out;
  const r = await roomsFor(env, TOWNS[slug][3], fetchImpl);
  if (r && !r.none) out.rooms = r;
  return out;
}
async function ltTownBase(env, slug, fetchImpl) {
  const t = TOWNS[slug];
  if (!t) return null;
  const out = { name: t[0], area: t[1], lha: LHA[t[1]], year: LHA_YEAR, since: LHA_FROZEN_SINCE };
  const key = "lt:dem:" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP4)) {
    if (rec.v && !rec.v.none) out.demand = rec.v;
    return out;
  }
  if (!env.PROPERTYDATA_KEY || !paidOk(env, t)) return out;
  for (const ask2 of ["town=" + encodeURIComponent(t[2]), "postcode=" + encodeURIComponent(t[3])]) {
    if (!await spendDay(env, "lt", "LT_DAY", 2)) {
      if (rec && rec.v && !rec.v.none) out.demand = rec.v;
      return out;
    }
    const j = await pdGet2(env, "demand-rent?" + ask2, fetchImpl);
    if (!j) break;
    const v = parseDemand(j);
    if (v) {
      v.at = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      v.by = ask2.startsWith("town") ? "town" : t[3];
      await kvPut(env, key, v, KEEP4);
      out.demand = v;
      return out;
    }
    if (j.status === "error" && /X14|X04/.test(String(j.code || ""))) break;
  }
  if (rec && rec.v && !rec.v.none) out.demand = rec.v;
  else await kvPut(env, key, { none: true }, 7);
  return out;
}
var normA = (s) => " " + String(s || "").toUpperCase().replace(/&/g, " AND ").replace(/[^A-Z0-9]+/g, " ").trim() + " ";
var SKIP = /^(FLAT|APARTMENT|UNIT|THE|ROAD|STREET|LANE|AVENUE|CLOSE|DRIVE|WAY|HOUSE|COURT|PLACE|GROVE|CRESCENT)$/;
function sameHome(regAddress, typed) {
  const t = normA(typed).trim();
  const nums = t.match(/\b\d+[A-Z]?\b/g) || [];
  if (!nums.length) return false;
  const a = normA(regAddress);
  for (const n of nums) if (!a.includes(" " + n + " ")) return false;
  const w = t.replace(/\b\d+[A-Z]?\b/g, " ").split(" ").filter((x) => x.length > 2 && !SKIP.test(x));
  return !w.length || a.includes(" " + w[0] + " ");
}
function slimHmo(j) {
  const list = j && j.status === "success" && j.data && Array.isArray(j.data.hmos) ? j.data.hmos : null;
  if (!list) return null;
  return list.slice(0, 50).map((h) => {
    const t = licenceDate(h && h.licence_expiry);
    const d = Number(h && h.distance_miles);
    return [normA(h && h.address).trim(), t ? t.toISOString().slice(0, 10) : "", parseInt(h && h.occupancy, 10) || 0, isFinite(d) ? Math.round(d * 100) / 100 : 99];
  });
}
function hmoAnswer(slim, typed, today) {
  const now = (today || /* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const yearAgo = new Date((today || /* @__PURE__ */ new Date()).getTime() - 365 * 864e5).toISOString().slice(0, 10);
  const live = slim.filter((h2) => !h2[1] || h2[1] >= yearAgo);
  const near = live.filter((h2) => h2[3] <= HMO_NEAR_MI).length;
  const out = { near, more: slim.length >= 10 && near === live.length && near > 0 };
  const hits = slim.filter((h2) => h2[3] <= 0.2 && sameHome(h2[0], typed));
  if (!normA(typed).match(/\b\d+[A-Z]?\b/)) {
    out.listed = null;
    return out;
  }
  if (!hits.length) {
    const close = slim.filter((h2) => h2[3] <= 0.05).length;
    out.listed = slim.length >= 10 && close >= 10 ? null : false;
    if (out.listed === null) out.many = true;
    return out;
  }
  const h = hits.sort((x, y) => (y[1] || "").localeCompare(x[1] || ""))[0];
  out.listed = true;
  if (h[1]) {
    out.until = h[1];
    out.ended = h[1] < now;
  }
  if (h[2] > 0 && h[2] < 100) out.occ = h[2];
  return out;
}
async function hmoForHome(env, pcIn, typed, fetchImpl) {
  const pc = cleanPostcode(pcIn);
  if (!pc) return { none: true, why: "input" };
  const key = "lt:hmo:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  let slim = isFresh(rec, KEEP4) ? rec.v : null;
  if (!slim) {
    if (!env.PROPERTYDATA_KEY) return { none: true, why: "off" };
    if (!await spendDay(env, "lthmo", "LT_HMO_DAY", 2)) return { none: true, why: "later" };
    const j = await pdGet2(env, "national-hmo-register?postcode=" + encodeURIComponent(pc) + "&results=10", fetchImpl);
    if (j && j.status === "error" && /X07/.test(String(j.code || ""))) return { none: true, why: "postcode" };
    slim = slimHmo(j);
    if (!slim) return { none: true, why: "later" };
    await kvPut(env, key, slim, KEEP4);
  }
  return Object.assign({ pc }, hmoAnswer(slim, typed));
}
var decoded = null;
function shapes() {
  if (decoded) return decoded;
  decoded = Object.entries(lha_gen_default).map(([name, a]) => ({
    name,
    r: a.r,
    polys: a.s.map((poly) => poly.map((flat) => {
      const pts = new Float64Array(flat.length);
      let x = 0, y = 0;
      for (let i = 0; i < flat.length; i += 2) {
        x += flat[i];
        y += flat[i + 1];
        pts[i] = x / 1e4;
        pts[i + 1] = y / 1e4;
      }
      return pts;
    }))
  }));
  return decoded;
}
function inRing(pts, x, y) {
  let inside2 = false;
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
    const xi = pts[i], yi = pts[i + 1], xj = pts[j], yj = pts[j + 1];
    if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside2 = !inside2;
  }
  return inside2;
}
function inArea(a, x, y) {
  return a.polys.some((rings) => inRing(rings[0], x, y) && !rings.slice(1).some((h) => inRing(h, x, y)));
}
function edgeMetres(a, x, y) {
  const kx = 111320 * Math.cos(y * Math.PI / 180), ky = 110540;
  let best = Infinity;
  for (const rings of a.polys) for (const pts of rings) for (let i = 2; i < pts.length; i += 2) {
    const ax = (pts[i - 2] - x) * kx, ay = (pts[i - 1] - y) * ky, bx = (pts[i] - x) * kx, by = (pts[i + 1] - y) * ky;
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L)) : 0;
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) best = d;
  }
  return best;
}
var EDGE_M = 150;
function areaAt(lat, lng) {
  const all = shapes();
  const hit = all.find((a) => inArea(a, lng, lat));
  if (!hit) return null;
  const out = { area: hit.name, r: hit.r };
  if (edgeMetres(hit, lng, lat) < EDGE_M) {
    const others = all.filter((a) => a !== hit && edgeMetres(a, lng, lat) < EDGE_M).map((a) => a.name);
    if (others.length) out.edge = others;
  }
  return out;
}
async function lhaForPostcode(env, pcIn, fetchImpl) {
  const pc = cleanPostcode(pcIn);
  if (!pc) return { none: true, why: "input" };
  const key = "lt:lha:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  let pt = isFresh(rec, 180) ? rec.v : null;
  if (!pt) {
    const pts = await postcodePoints([pc], fetchImpl);
    if (!pts.length) return { none: true, why: "postcode" };
    pt = { lat: pts[0].lat, lng: pts[0].lng };
    await kvPut(env, key, pt, 365);
  }
  const a = areaAt(pt.lat, pt.lng);
  return a ? Object.assign({ pc, year: LHA_YEAR, since: LHA_FROZEN_SINCE }, a) : { none: true, why: "outside", pc };
}
var ROOM_KINDS = [["double-ensuite", "de"], ["double-shared-bath", "ds"], ["single-ensuite", "se"], ["single-shared-bath", "ss"]];
function parseRooms(j) {
  const d = j && j.status === "success" && j.data;
  if (!d) return null;
  const out = { rooms: {} };
  for (const [k, s] of ROOM_KINDS) {
    const r = d[k];
    const n = r && typeof r.points_analysed === "number" ? r.points_analysed : 0;
    if (n >= 5 && isFinite(r.average)) {
      const rng = Array.isArray(r["70pc_range"]) ? r["70pc_range"] : [];
      out.rooms[s] = [Math.round(r.average), Math.round(rng[0] || r.average), Math.round(rng[1] || r.average), n];
    }
  }
  const a = d.attributes || {};
  if (isFinite(a.bills_inc)) out.bills = Math.round(a.bills_inc);
  return Object.keys(out.rooms).length ? out : null;
}
var districtOf = (s) => {
  const t = String(s || "").toUpperCase().replace(/\s+/g, " ").trim();
  const m = t.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\s*\d[A-Z]{2})?$/);
  return m ? m[1] : "";
};
var OUR_AREAS = /^(B|CV|DY|ST|WS|WV|WR|TF|SY|DE1[3-5]|CW3)\d/;
async function roomsFor(env, district, fetchImpl) {
  const d = districtOf(district);
  if (!d || !OUR_AREAS.test(d)) return { none: true, why: "outside" };
  const key = "lt:rooms:" + d;
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP4)) return rec.v;
  if (!env.PROPERTYDATA_KEY) return { none: true, why: "off" };
  if (!await spendDay(env, "ltrooms", "LT_ROOMS_DAY", 2)) return rec && rec.v && !rec.v.none ? rec.v : { none: true, why: "later" };
  const j = await pdGet2(env, "rents-hmo?postcode=" + encodeURIComponent(d), fetchImpl);
  const v = parseRooms(j);
  if (v) {
    v.d = d;
    v.at = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    await kvPut(env, key, v, KEEP4);
    return v;
  }
  if (j && j.status === "error" && /X14|X04/.test(String(j.code || ""))) return rec && rec.v && !rec.v.none ? rec.v : { none: true, why: "later" };
  const none = { none: true, why: "few", d };
  await kvPut(env, key, none, 14);
  return none;
}
var RV_TYPE = { T: "terraced_house", S: "semi-detached_house", D: "detached_house", B: "detached_house", F: "flat" };
var RV_COND = { R: "high", G: "average", D: "below_average", N: "unmodernised" };
var RV_TYPICAL = { F: [400, 500, 700, 850, 950, 1050], T: [500, 600, 750, 900, 1100, 1300], S: [550, 650, 800, 950, 1200, 1450], D: [600, 750, 950, 1150, 1450, 1800], B: [550, 650, 800, 1e3, 1200, 1400] };
function ageBand(s) {
  const y = String(s || "").match(/(1[5-9]\d\d|20\d\d)/g);
  if (!y) return /before 1900|pre[- ]?19/i.test(String(s || "")) ? "pre_1914" : "";
  const last = Math.max(...y.map(Number));
  const first = Math.min(...y.map(Number));
  if (last < 1914 || first < 1914 && last <= 1929) return "pre_1914";
  return (first + last) / 2 >= 2e3 ? "2000_onwards" : "1914_2000";
}
function rvParams(q, epc) {
  const t = String(q.type || "").toUpperCase();
  const pt = RV_TYPE[t];
  if (!pt) return null;
  const beds = Math.max(0, Math.min(5, parseInt(q.beds, 10) || 0));
  const fin = RV_COND[String(q.cond || "G").toUpperCase()] || "average";
  const flat = pt === "flat";
  let area = epc && epc.area ? Math.round(epc.area * 10.764) : 0, areaFrom = "epc";
  if (!area) {
    area = RV_TYPICAL[t][beds];
    areaFrom = "typical";
  }
  area = Math.max(300, Math.min(5e3, area));
  const age = epc && ageBand(epc.age) || "1914_2000";
  return {
    p: { property_type: pt, bedrooms: beds, bathrooms: beds >= 4 ? 2 : 1, internal_area: area, construction_date: age, finish_quality: fin, outdoor_space: flat ? "none" : "garden", off_street_parking: flat || t === "T" ? 0 : 1 },
    areaFrom,
    ageFrom: epc && ageBand(epc.age) ? "epc" : "assumed"
  };
}
async function rentEstimate(env, q, epcLookup, fetchImpl) {
  const pc = cleanPostcode(q.pc);
  if (!pc || !RV_TYPE[String(q.type || "").toUpperCase()]) return { none: true, why: "input" };
  if (!OUR_AREAS.test(pc.replace(/\s/g, ""))) return { none: true, why: "outside" };
  let epc = null;
  if (q.a) {
    try {
      const e = await epcLookup();
      if (e && !e.none) epc = e;
    } catch (e) {
    }
  }
  const r = rvParams(q, epc);
  const key = "lt:rv:" + [pc, r.p.property_type, r.p.bedrooms, r.p.internal_area, r.p.construction_date, r.p.finish_quality].join("|").replace(/\s/g, "");
  const rec = await kvGet(env, key);
  const out = (est2) => ({ pc, week: est2, month: Math.round(est2 * 52 / 12), used: r.p, areaFrom: r.areaFrom, ageFrom: r.ageFrom, band: epc && epc.band ? epc.band : "" });
  if (isFresh(rec, KEEP4) && rec.v && rec.v.est) return out(rec.v.est);
  if (!env.PROPERTYDATA_KEY) return { none: true, why: "off" };
  if (!await spendDay(env, "ltrv", "LT_RV_DAY", 2)) return { none: true, why: "later" };
  const qs = Object.entries(Object.assign({ postcode: pc }, r.p)).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
  const j = await pdGet2(env, "valuation-rent?" + qs, fetchImpl);
  const est = j && j.status === "success" && j.result && isFinite(j.result.estimate) ? Math.round(j.result.estimate) : 0;
  if (!est) return { none: true, why: "later" };
  await kvPut(env, key, { est }, KEEP4);
  return out(est);
}

// src/soldhome.js
var SKIP2 = /^(FLAT|APARTMENT|UNIT|THE|ROAD|STREET|LANE|AVENUE|CLOSE|DRIVE|WAY|HOUSE|COURT|PLACE|GROVE|CRESCENT|BIRMINGHAM|LICHFIELD|COVENTRY|STOKE|ON|TRENT|UPON|UNDER|WEST|MIDLANDS|STAFFORDSHIRE|WARWICKSHIRE|WORCESTERSHIRE|SHROPSHIRE|ENGLAND|UK)$/;
function splitPostcode(pcIn) {
  const p = String(pcIn || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/.exec(p);
  return m ? { d: m[1], s: m[2], pc: m[1] + " " + m[2] } : null;
}
function salesAt(hist, recent, s) {
  const out = [];
  const streets = hist && hist.p && hist.p[s] || {};
  for (const [street, list] of Object.entries(streets)) for (const x of list) out.push({ street, paon: x[3], saon: x[4], ym: x[0], price: x[1], code: x[2] });
  for (const r of recent && recent.s || []) {
    if (r[2] !== s) continue;
    out.push({ street: r[8], paon: r[6], saon: r[7], ym: Math.floor(r[0] / 100), price: r[1], code: (r[3] || "O") + (r[4] || "U") + (r[5] ? "N" : "") });
  }
  return out;
}
function matches(sale, typed) {
  const t = normA(typed);
  const nums = t.match(/\b\d+[A-Z]?\b/g) || [];
  const home2 = normA(sale.saon + " " + sale.paon);
  if (nums.length) {
    for (const n of nums) if (!home2.includes(" " + n + " ")) return false;
    if (sale.saon && /\d/.test(sale.saon) && nums.length < (home2.match(/\b\d+[A-Z]?\b/g) || []).length) return false;
    const w = t.replace(/\b\d+[A-Z]?\b/g, " ").split(" ").filter((x) => x.length > 2 && !SKIP2.test(x));
    if (!w.length) return true;
    const st = normA(sale.street + " " + sale.paon + " " + sale.saon);
    return w.some((x) => st.includes(" " + x + " "));
  }
  const name = normA(sale.paon).trim();
  return name.length > 3 && !/\d/.test(name) && t.includes(" " + name + " ");
}
var title = (s) => String(s || "").toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase());
function homeLabel(sale) {
  const num2 = /^\d+[A-Z]?(-\d+[A-Z]?)?$/i.test(sale.paon || "");
  const main = sale.street ? num2 ? title(sale.paon) + " " + title(sale.street) : [title(sale.paon), title(sale.street)].filter(Boolean).join(", ") : title(sale.paon);
  return (sale.saon ? title(sale.saon) + ", " : "") + main;
}
function pickHome(sales, typed) {
  const hit = sales.filter((x) => matches(x, typed));
  if (!hit.length) return { none: true, why: "nomatch", atPostcode: sales.length };
  const homes = /* @__PURE__ */ new Map();
  for (const x of hit) {
    const k = normA(x.saon + " " + x.paon + " " + x.street);
    if (!homes.has(k)) homes.set(k, []);
    homes.get(k).push(x);
  }
  if (homes.size > 1) return { none: true, why: "several", homes: homes.size };
  const list = [...homes.values()][0].sort((a, b) => b.ym - a.ym);
  return {
    home: homeLabel(list[0]),
    sales: list.slice(0, 12).map((x) => ({ ym: x.ym, price: x.price, type: x.code[0], tenure: x.code[1], newBuild: x.code[2] === "N" }))
  };
}
async function soldForHome(env, pcIn, typed, fetchImpl) {
  const p = splitPostcode(pcIn);
  const a = String(typed || "").slice(0, 120).replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, " ");
  if (!p || !a.trim()) return { none: true, why: "input" };
  const [hist, recent] = await Promise.all([dataJson(env, "sold-history/" + p.d + ".json", fetchImpl), dataJson(env, "sold/" + p.d + ".json", fetchImpl)]);
  if (!hist && !recent) return { none: true, why: "area", pc: p.pc };
  const v = pickHome(salesAt(hist, recent, p.s), a);
  return Object.assign({ pc: p.pc, from: hist && hist.y && hist.y[0] || 1995, to: recent && recent.u || null }, v);
}

// src/areacheck.js
var PIO3 = "https://api.postcodes.io";
var UA10 = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
var SCHOOL_M = 4828;
var SCHOOLS_EACH = 3;
async function getJson2(url, fetchImpl, ms = 8e3) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, { headers: UA10 }, ms);
    return { status: r.status, j: r.ok ? await r.json() : null };
  } catch (e) {
    return { status: 0, j: null };
  }
}
async function pcPoint(env, pc, fetchImpl) {
  const key = "ac:pt:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, 180) && rec.v) return rec.v;
  const { j } = await getJson2(PIO3 + "/postcodes/" + encodeURIComponent(pc), fetchImpl);
  const r = j && j.result;
  if (!r || !isFinite(r.latitude) || !isFinite(r.eastings)) return null;
  const v = { lat: r.latitude, lng: r.longitude, e: r.eastings, n: r.northings, la: r.admin_district || "" };
  await kvPut(env, key, v, 365);
  return v;
}
async function nearDistricts(env, d, fetchImpl) {
  const key = "ac:oc:" + d;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 180) && rec.v) return rec.v;
  const { j } = await getJson2(PIO3 + "/outcodes/" + encodeURIComponent(d) + "/nearest?radius=6000&limit=8", fetchImpl);
  const list = j && Array.isArray(j.result) ? j.result.map((x) => x.outcode).filter(Boolean) : [];
  const v = [d, ...list.filter((x) => x !== d)].slice(0, 7);
  if (list.length) await kvPut(env, key, v, 365);
  return v;
}
function nearestSchools(lists, pt) {
  const seen = /* @__PURE__ */ new Set(), all = [];
  for (const f of lists) for (const s of f && f.schools || []) {
    if (seen.has(s.u) || !isFinite(s.e) || !isFinite(s.no) || s.t === "Independent" || s.t === "Special") continue;
    seen.add(s.u);
    const m = Math.hypot(s.e - pt.e, s.no - pt.n);
    if (m <= SCHOOL_M) all.push({ u: s.u, n: s.n, p: s.p, t: s.t, a: s.a, pu: s.pu, o: s.o, m: Math.round(m) });
  }
  all.sort((a, b) => a.m - b.m);
  return {
    primary: all.filter((s) => s.p === "P" || s.p === "A").slice(0, SCHOOLS_EACH),
    secondary: all.filter((s) => s.p === "S" || s.p === "A").slice(0, SCHOOLS_EACH)
  };
}
async function crimeAt(env, pc, pt, fetchImpl) {
  let latest = await kvGet(env, "cr:latest");
  if (!isFresh(latest, 1)) {
    const { j } = await getJson2(POLICE + "/crimes-street-dates", fetchImpl);
    const m = j && j[0] && j[0].date;
    if (m && /^\d{4}-\d{2}$/.test(m)) {
      await kvPut(env, "cr:latest", m, 40);
      latest = { v: m };
    }
  }
  const month = latest && latest.v;
  if (!month) return null;
  const key = "ac:cr:" + pc.replace(" ", "") + ":" + month;
  const rec = await kvGet(env, key);
  if (rec) return rec.v;
  const q = "lat=" + pt.lat.toFixed(5) + "&lng=" + pt.lng.toFixed(5);
  const now = await getJson2(POLICE + "/crimes-street/all-crime?" + q + "&date=" + month, fetchImpl, 12e3);
  if (!Array.isArray(now.j)) return null;
  const prevM = monthsBack(month, 12);
  const prev = await getJson2(POLICE + "/crimes-street/all-crime?" + q + "&date=" + prevM, fetchImpl, 12e3);
  const t = countCrimes(now.j);
  const v = { month, n: t.n, cats: t.cats.slice(0, 5), prevMonth: prevM, prev: Array.isArray(prev.j) ? prev.j.length : null };
  await kvPut(env, key, v, 70);
  return v;
}
async function surfaceKept(env, pc, pt, fetchImpl) {
  const key = "ac:sw:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, 365)) return rec.v;
  const b = await surfaceAt(pt, fetchImpl);
  if (b) await kvPut(env, key, b, 400);
  return b;
}
async function areaCheck(env, pcIn, fetchImpl) {
  const p = splitPostcode(pcIn);
  if (!p) return { none: true, why: "input" };
  const pt = await pcPoint(env, p.pc, fetchImpl);
  if (!pt) return { none: true, why: "postcode" };
  const [flood, ds] = await Promise.all([dataJson(env, "area/flood/" + p.d + ".json", fetchImpl), nearDistricts(env, p.d, fetchImpl)]);
  const files = await Promise.all(ds.map((d) => dataJson(env, "area/schools/" + d + ".json", fetchImpl)));
  if (!flood && !files.some(Boolean)) return { none: true, why: "outside", pc: p.pc };
  const [crime, sw] = await Promise.all([crimeAt(env, p.pc, pt, fetchImpl), surfaceKept(env, p.pc, pt, fetchImpl)]);
  const rs = flood && flood.pcs ? flood.pcs[p.pc] || [0, 0, 0, 0] : null;
  const schools = nearestSchools(files, pt);
  const ry = await withResults(env, schools.primary.concat(schools.secondary), fetchImpl);
  return Object.assign({ pc: p.pc, council: pt.la, rivers: rs, surface: sw, schools, crime, floodBuilt: flood && flood.built }, ry ? { ry } : {});
}

// src/bbpc.js
var FIELDS2 = ["gig", "u300", "u100", "sf", "nod"];
var MEMO = /* @__PURE__ */ new Map();
var ALL = null;
async function decodeAll(b64) {
  const bin = atob(String(b64 || "").replace(/\s+/g, ""));
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
}
async function loadAll(env) {
  if (ALL) return ALL;
  const b64 = await env.AD.get("bbpc:all");
  if (!b64) return null;
  try {
    ALL = await decodeAll(b64);
  } catch (e) {
    return null;
  }
  return ALL;
}
function districtFrom(txt, d) {
  const head = /"v":"([^"]+)","pub":"([^"]+)"/.exec(txt.slice(0, 200));
  const k = '"' + d + '":{';
  let i = txt.indexOf(k);
  while (i > 0 && txt[i - 1] !== "{" && txt[i - 1] !== ",") i = txt.indexOf(k, i + 1);
  if (i < 0) return null;
  const a = i + k.length - 1, b = txt.indexOf("}", a);
  if (b < 0) return null;
  try {
    return { v: head ? head[1] : "", pub: head ? head[2] : "", p: JSON.parse(txt.slice(a, b + 1)) };
  } catch (e) {
    return null;
  }
}
async function bbDistrict(env, d) {
  if (!env.AD || !d) return null;
  if (MEMO.has(d)) return MEMO.get(d);
  let v = null;
  try {
    const s = await env.AD.get("bbpc:" + d);
    v = s ? JSON.parse(s) : null;
  } catch (e) {
    v = null;
  }
  if (!v) {
    const txt = await loadAll(env);
    if (!txt) return null;
    v = districtFrom(txt, d);
    if (v) {
      try {
        await env.AD.put("bbpc:" + d, JSON.stringify(v));
      } catch (e) {
      }
    }
  }
  if (v) MEMO.set(d, v);
  return v;
}
function asObj(r) {
  const o = {};
  FIELDS2.forEach((f, i) => {
    o[f] = Math.round(+r[i] || 0);
  });
  return o;
}
function summarise3(rows) {
  const xs = rows.filter(Array.isArray);
  if (!xs.length) return null;
  const s = [0, 0, 0, 0, 0];
  for (const r of xs) for (let i = 0; i < 5; i++) s[i] += +r[i] || 0;
  const o = { n: xs.length };
  FIELDS2.forEach((f, i) => {
    o[f] = Math.round(s[i] / xs.length);
  });
  o.allGig = xs.filter((r) => r[0] >= 99.5).length;
  o.noGig = xs.filter((r) => r[0] < 0.5).length;
  return o;
}
async function bbForStreet(env, d, name, postcodes) {
  const dist = await bbDistrict(env, d);
  if (!dist) return { none: true };
  const pcs2 = [];
  for (const pc of postcodes || []) {
    const c = cleanPostcode(pc);
    if (!c || !c.startsWith(d + " ")) continue;
    const r = dist.p[c.slice(d.length + 1)];
    if (r) pcs2.push(Object.assign({ pc: c }, asObj(r)));
  }
  if (!pcs2.length) return { none: true };
  const all = summarise3(pcs2.map((p) => FIELDS2.map((f) => p[f])));
  const area = summarise3(Object.values(dist.p));
  return { name, d, when: dist.v, all, area, pcs: pcs2.slice(0, 12), more: Math.max(0, pcs2.length - 12) };
}
async function bbForPostcode(env, pcRaw) {
  const pc = cleanPostcode(pcRaw);
  if (!pc) return { none: true, why: "pc" };
  const d = pc.split(" ")[0];
  const dist = await bbDistrict(env, d);
  if (!dist) return { none: true, why: "area", pc };
  const r = dist.p[pc.split(" ")[1]];
  if (!r) return { none: true, why: "unknown", pc };
  return { pc, d, when: dist.v, v: asObj(r), area: summarise3(Object.values(dist.p)) };
}
async function bbForPlace(env, place) {
  const rows = [];
  for (const part of place.parts || []) {
    const dist = await bbDistrict(env, part.d);
    if (!dist) continue;
    const pcs2 = await districtPostcodes(env, part.d, part.sectors);
    for (const pc of pcs2) {
      const r = dist.p[pc.split(" ")[1]];
      if (r) rows.push(r);
    }
  }
  const s = summarise3(rows);
  return s ? Object.assign({ name: place.name }, s) : { none: true };
}

// src/planapps.js
var PLAN_RESULTS = 10;
var PLAN_MI = 0.25;
var PLAN_DAYS = 730;
var KEEP5 = 55;
function clip(s, n) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "\u2026" : s;
}
function day(s) {
  return /^\d{4}-\d{2}-\d{2}/.test(String(s || "")) ? String(s).slice(0, 10) : null;
}
function shortAddr(a) {
  return clip(String(a || "").replace(/\b[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}\b/g, "").replace(/\b(Staffordshire|West Midlands|Warwickshire|Worcestershire|Shropshire|England|United Kingdom)\b/gi, "").replace(/[\s,]+$/, "").replace(/\s{2,}/g, " "), 80);
}
var CATS = {
  "home improvement": "Home improvement",
  "small residential": "New homes, small scheme",
  "medium residential": "New homes, medium scheme",
  "large residential": "New homes, large scheme",
  "mixed": "Commercial or mixed use",
  "tree": "Tree work"
};
function outcome(a) {
  const dec = a && a.decision || {}, txt = String(dec.text || "") + " " + String(a.status || "");
  if (/withdraw/i.test(txt)) return "w";
  if (dec.rating === "positive") return "a";
  if (dec.rating === "negative") return "r";
  if (!day(a.dates && a.dates.decided_at)) return "p";
  return "o";
}
function parsePlanApps(j) {
  const list = j && j.status === "success" && j.data && Array.isArray(j.data.planning_applications) ? j.data.planning_applications : null;
  if (!list) return null;
  const items = list.slice(0, PLAN_RESULTS).map((a) => {
    const url = /^https:\/\/[^\s"'<>]+$/.test(String(a.url || "")) ? String(a.url) : null;
    const mi = Number(a.distance);
    return {
      ref: clip(a.reference, 30),
      prop: clip(a.proposal, 220),
      cat: CATS[String(a.category || "").toLowerCase()] || "",
      kind: clip(a.type, 50),
      o: outcome(a),
      dec: clip(a.decision && a.decision.text, 40),
      auth: clip(a.authority, 40),
      recv: day(a.dates && a.dates.received_at),
      decided: day(a.dates && a.dates.decided_at),
      mi: isFinite(mi) ? Math.round(mi * 100) / 100 : null,
      addr: shortAddr(a.address),
      url
    };
  });
  const c = { a: 0, r: 0, w: 0, p: 0, o: 0 };
  items.forEach((x) => {
    c[x.o]++;
  });
  const homes = items.filter((x) => x.cat === "Home improvement").length;
  return Object.assign({ n: items.length, homes, mi: PLAN_MI }, c, { items });
}
var ask = (pc) => "planning-applications?postcode=" + encodeURIComponent(pc) + "&max_radius=" + PLAN_MI + "&max_age=" + PLAN_DAYS + "&results=" + PLAN_RESULTS;
async function planForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const v = await forStreet(env, "papp", "PLAN_DAY", "papp:" + d + ":" + slug, postcodes, ask, parsePlanApps, fetchImpl);
  return Object.assign({ name }, v);
}
async function planForPostcode(env, pcRaw, fetchImpl) {
  const pc = cleanPostcode(pcRaw);
  if (!pc) return { none: true, why: "pc" };
  const key = "papp:pc:" + pc;
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP5)) return rec.v;
  if (!env.PROPERTYDATA_KEY) return { none: true };
  if (!await spendDay(env, "papp", "PLAN_DAY", 2)) return { pending: true, pc };
  const j = await pdGet(env, ask(pc), fetchImpl);
  if (j && j.status === "error" && /X07/.test(String(j.code || ""))) {
    const out2 = { none: true, why: "unknown", pc };
    await kvPut(env, key, out2, KEEP5);
    return out2;
  }
  if (!j || j.status !== "success") return { pending: true, pc };
  const v = parsePlanApps(j);
  const out = v ? Object.assign({ pc, at: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) }, v) : { none: true, pc };
  await kvPut(env, key, out, KEEP5);
  return out;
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
var PARTS = ["rates", "address", "epc", "street", "broadband", "crime", "schools", "flood", "book", "planning", "transport", "ctax", "comrents", "reviews", "air", "ev", "mcrates", "topics", "connect", "nhs", "census", "noise", "places", "childcare", "bus", "ae", "food", "brownfield", "surface", "greenbelt", "sqf", "tenure", "hmo", "lettings", "history", "areacheck", "rooms", "investor", "bbpc", "planapps", "glance", "buycalc", "comtools", "results", "drive"];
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
    if (path === "/company/check") {
      const c = await companyCheck(env, q("no"));
      if (!c.none && q("sanc") === "1") {
        const corp = (o) => /corporate|legal-person/.test(String(o.kind || o.role || "").toLowerCase());
        const names = [{ name: c.name, kind: "company", role: "Company" }].concat(c.officers.map((o) => ({ name: chName(o.name), kind: corp(o) ? "company" : "person", role: o.role }))).concat(c.psc.map((x) => ({ name: x.name.replace(/^(Mr|Mrs|Ms|Miss|Dr)\.?\s+/i, ""), kind: corp(x) ? "company" : "person", role: "Owner (PSC)" })));
        c.sanctions = await sanctionsCheck(env, names);
      }
      return json(c);
    }
    if (path === "/sanctions/check") {
      const names = url.searchParams.getAll("n").slice(0, 20).map((v) => {
        const [name, kind, dob, role] = String(v).slice(0, 300).split("|");
        return { name, kind: kind === "company" ? "company" : kind === "person" ? "person" : "", dob: dob || "", role: role || "" };
      });
      return json(await sanctionsCheck(env, names));
    }
    if (path === "/company/new") return json(await newPropertyCompanies(env, q("days"), void 0, { get: kvGet, put: kvPut }));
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
    const body = "window.__aeDataOn=" + JSON.stringify(partsOn(env)) + ";window.__aeBook=" + JSON.stringify(bookUrl(env)) + ";\n" + copy_guard_default + site_js_gen_default;
    if (!siteTag || siteTag.body !== body) siteTag = { body, etag: '"' + hashText(body) + '"' };
    const headers = { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300, stale-while-revalidate=86400", etag: siteTag.etag };
    if ((request.headers.get("if-none-match") || "").split(/\s*,\s*/).includes(siteTag.etag)) return new Response(null, { status: 304, headers });
    return new Response(body, { headers });
  }
  if (path === "/ae-data/health") {
    return json({ on: partsOn(env), epc: !!env.EPC_TOKEN, ofcom: !!env.OFCOM_KEY, ideal: !!env.IDEAL_KEY, pd: !!env.PROPERTYDATA_KEY, ch: !!env.CH_KEY, places: !!env.PLACES_KEY, ocm: !!env.OCM_KEY, kv: !!env.AD, bbpc: !!(env.AD && await bbDistrict(env, "B1")) });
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
  if (path === "/ae-data/address/list") {
    if (!fromOurSite(request)) return json({ hits: [] }, 403);
    if (!await allowance(request, "list", 200)) return json({ hits: [], limit: true }, 429);
    return json(await listPostcode(env, q("pc")), 200, 86400);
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
  if (path === "/ae-data/epc/commercial") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "epcnd", 30)) return json({ none: true, why: "limit" }, 429);
    if (!env.EPC_TOKEN) return json({ none: true, why: "off" });
    return json(await commercial(env, { pc: q("pc"), a: q("a") }));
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
  if (path === "/ae-data/drive/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await driveForStreet(env, d, info.name, info.postcodes);
    return json(v, 200, v.none ? 600 : 86400);
  }
  if (path === "/ae-data/drive") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const v = await driveForPlace(env, place);
    return json(v, 200, v.none ? 600 : 86400);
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
  if (path === "/ae-data/bb/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await bbForStreet(env, d, info.name, info.postcodes);
    return json(v, 200, v.none ? 3600 : 86400);
  }
  if (path === "/ae-data/bb/pc") {
    const v = await bbForPostcode(env, q("pc"));
    return json(v, v.why === "pc" ? 400 : 200, v.why === "pc" ? 0 : 86400);
  }
  if (path === "/ae-data/bb/place") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const v = await bbForPlace(env, place);
    return json(v, 200, v.none ? 3600 : 86400);
  }
  if (path === "/ae-data/planapps/street" || path === "/ae-data/planapps/pc") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (path === "/ae-data/planapps/pc") {
      const pc = cleanPostcode(q("pc"));
      if (!pc) return json({ none: true, why: "pc" }, 400);
      const idx = await dataJson(env, "reports/index.json");
      if (!idx || !(idx.districts || []).some((x) => x.d === pc.split(" ")[0])) return json({ none: true, why: "area", pc });
      if (!await allowance(request, "papp", 12)) return json({ none: true, why: "limit" }, 429);
      const v2 = await planForPostcode(env, pc);
      return json(v2, 200, v2.pending ? 0 : 3600);
    }
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    if (!await allowance(request, "papp", 12)) return json({ none: true, why: "limit" }, 429);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await planForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.pending ? 0 : 3600);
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
  if (path === "/ae-data/lt/rooms") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "ltrooms", 30)) return json({ none: true, why: "limit" }, 429);
    return json(await roomsFor(env, q("pc")));
  }
  if (path === "/ae-data/lt/rent") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "ltrent", 4)) return json({ none: true, why: "limit" }, 429);
    const pc = q("pc"), a = q("a");
    const epcLookup = () => env.EPC_TOKEN ? home(env, { pc, a }) : null;
    return json(await rentEstimate(env, { pc, a, type: q("type"), beds: q("beds"), cond: q("cond") }, epcLookup));
  }
  if (path === "/ae-data/planning/pc") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "planpc", 40)) return json({ none: true, why: "limit" }, 429);
    const v = await planningForPostcode(env, q("pc"), pcPoint);
    return json(v, v.why === "pc" ? 400 : 200, v.none ? 0 : 3600);
  }
  if (path === "/ae-data/area/check") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "areacheck", 40)) return json({ none: true, why: "limit" }, 429);
    const v = await areaCheck(env, q("pc"));
    return json(v, 200, v.none ? 0 : 3600);
  }
  if (path === "/ae-data/sold/home") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "soldhome", 60)) return json({ none: true, why: "limit" }, 429);
    return json(await soldForHome(env, q("pc"), q("a")));
  }
  if (path === "/ae-data/lt/lha") {
    if (!url.searchParams.get("pc")) return json(lhaAll(), 200, 86400);
    if (!await allowance(request, "ltlha", 200)) return json({ none: true, why: "limit" }, 429);
    const v = await lhaForPostcode(env, q("pc"));
    return json(v, 200, v.why === "input" ? 0 : 86400);
  }
  if (path === "/ae-data/lt/town") {
    const v = await ltTown(env, q("t").toLowerCase());
    if (!v) return json({ none: true }, 404, 3600);
    return json(v, 200, v.demand ? 21600 : 900);
  }
  if (path === "/ae-data/hmo/home") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "lthmo", 15)) return json({ none: true, why: "limit" }, 429);
    return json(await hmoForHome(env, q("pc"), q("a")));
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
