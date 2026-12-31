// "Track my home" (/track-my-home) and the "Is now a good time to sell?" meter on postcode and town reports.
//
//   GET  /track-my-home                 the page: postcode + house number + type of home, then the figure
//   GET  /track-my-home/api?pc&t&p&ym&home   JSON for the page's script: the estimate, sales on the street, the meter
//   POST /track-my-home/save            JSON { e, first, pc, home, t, p, ym }: holds the home for 3 days (tp:<h>) while
//                                       the person confirms their email (the page then posts the email to the main
//                                       site's /register/monthly, which checks the security test and asks us to send
//                                       the confirm email). Confirming moves it to tk:<h> (mlist.js), and the monthly
//                                       house price email then opens with their home's figure.
//   GET  /track-my-home/me?h&s          their own page, from the link in each email (signed, never indexed)
//
// What the home sold for comes from the browser asking the data Worker (/ae-data/sold/home, Land Registry since 1995):
// this Worker never reads the big per-address files, so a request stays light. The page sends that sale (price and
// month) here; it is only used to work out a figure for the person who asked, so nothing here trusts it further.
//
// The figures (site-data/reports/hpi/<district>.json, tools/sold-prices/hpi.py) are HM Land Registry medians and
// counts only. The estimate is the price paid moved by how much the middle price of that type of home in that
// postcode district has changed since the year of the sale, with a range that widens with the years. It is a guide,
// and the page says so and offers a real valuation.

import { hashOf } from "./mlist.js";

export const TYPES = { D: "detached house", S: "semi-detached house", T: "terraced house", F: "flat" };
const TYPES_PL = { D: "detached houses", S: "semi-detached houses", T: "terraced houses", F: "flats" };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const gbp = (n) => "\u00a3" + Math.round(n).toLocaleString("en-GB");
const round = (x) => (x < 100000 ? Math.round(x / 500) * 500 : Math.round(x / 1000) * 1000);
const DIST = /^[A-Z]{1,2}[0-9][0-9A-Z]?$/;

export function splitPc(pcIn) {
  const p = String(pcIn || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/.exec(p);
  return m ? { d: m[1], pc: m[1] + " " + m[2] } : null;
}

// The middle price of a type around one year: that year and the ones either side, weighted by sales, so a thin year
// does not throw the figure. null when there are fewer than `min` sales in the three years.
function around(y, year, min) {
  let sum = 0, n = 0;
  for (const k of [year - 1, year, year + 1]) { const v = y && y[String(k)]; if (v) { sum += v[0] * v[1]; n += v[1]; } }
  return n >= min ? sum / n : null;
}

// What a home is likely worth now. sale = { price, ym (yyyymm) }; t = type (D, S, T, F).
// Returns null when the figures cannot support a figure (the page then shows what homes like it sold for).
export function estimate(h, sale, t) {
  if (!h || !sale || !(sale.price > 10000) || !/^\d{6}$/.test(String(sale.ym))) return null;
  const year = Math.floor(sale.ym / 100), latestYm = Math.floor(h.latest / 100);
  const monthsAgo = (Math.floor(latestYm / 100) - year) * 12 + (latestYm % 100) - (sale.ym % 100);
  if (monthsAgo < 0) return null;
  let key = TYPES[t] ? t : "A", now = h.r && h.r[key], then = key !== "A" ? around(h.y[key], year, 30) : null;
  if (!now || now[1] < 20 || !then) { key = "A"; now = h.r && h.r.A; then = around(h.y.A, year, 30); }
  if (!now || !then) return null;
  // Sold in the last year: the price paid is the best guide there is.
  const ratio = monthsAgo < 12 ? 1 : Math.min(4, Math.max(0.5, now[0] / then));
  const mid = sale.price * ratio, years = monthsAgo / 12;
  const spread = Math.min(0.15, 0.05 + 0.005 * years);
  return { mid: round(mid), lo: round(mid * (1 - spread)), hi: round(mid * (1 + spread)), ratio: Math.round((ratio - 1) * 1000) / 10, key, year, gain: round(mid - sale.price), years: Math.round(years * 10) / 10 };
}

// What homes of this type sold for in the district in the last 12 months (standard sales).
export function typical(h, t) {
  const v = h && h.now && (h.now[t] || h.now.A);
  if (!v || v[3] < 5) return null;
  return { mid: v[0], lo: v[1], hi: v[2], n: v[3], key: h.now[t] ? t : "A" };
}

// ---- The meter ----
// chg = change in the middle price on a year before (the report's own figure), live = PropertyData summary for the
// district (market.js; may be missing). Each part scores points; the score is out of 10 over the parts we have.
export function meter(h, chg, live) {
  const parts = [];
  if (Number.isFinite(chg)) {
    const pt = chg >= 5 ? 3 : chg >= 2 ? 2 : chg >= 0 ? 1 : 0;
    parts.push({ k: "Prices", pt, max: 3, txt: (chg > 0 ? "up " : chg < 0 ? "down " : "level, ") + (chg ? Math.abs(chg).toFixed(1) + "% " : "") + "on a year before (HM Land Registry)." });
  }
  if (live && live.sp != null) {
    const sp = live.sp, pt = sp >= 50 ? 3 : sp >= 35 ? 2 : sp >= 20 ? 1 : 0;
    parts.push({ k: "Demand", pt, max: 3, txt: Math.round(sp) + "% of homes on the market are already under offer." });
  }
  if (live && live.dom != null) {
    const d = live.dom, pt = d <= 45 ? 2 : d <= 80 ? 1 : 0;
    parts.push({ k: "Speed", pt, max: 2, txt: "homes still for sale have been listed for a middle of " + Math.round(d) + " days." });
  }
  if (live && live.moi != null) {
    const m = live.moi, pt = m <= 4 ? 2 : m <= 7 ? 1 : 0;
    parts.push({ k: "Competition", pt, max: 2, txt: "about " + (Math.round(m * 10) / 10) + " months of homes for sale at the current pace of sales." });
  }
  // (Sales volumes are not scored: HM Land Registry registers sales months late, so recent quarters always look
  // thin and would read as a falling market. Without PropertyData's figures there is no meter.)
  const max = parts.reduce((s, p) => s + p.max, 0);
  if (max < 4) return null;
  const score = Math.round(parts.reduce((s, p) => s + p.pt, 0) / max * 10);
  const band = score >= 8 ? 3 : score >= 6 ? 2 : score >= 4 ? 1 : 0;
  let timing = null;
  if (h && h.m && h.m.reduce((s, x) => s + x, 0) >= 60) {
    const order = h.m.map((n, i) => [n, i]).sort((x, y) => y[0] - x[0]);
    const top = order.slice(0, 2).map((x) => x[1]).sort((x, y) => x - y);
    timing = { top, list: top.map((i) => (i + 8) % 12) };   // about four months from going on the market to completion
  }
  return { score, band, word: ["Buyers' market", "Steady market", "Sellers' market", "Strong sellers' market"][band], parts, timing };
}

// PropertyData figures for a town: the middle of its postcode districts' figures.
export function liveOf(liveMap, ds) {
  const pick = (k) => { const v = ds.map((d) => liveMap && liveMap[d] && liveMap[d][k]).filter((x) => Number.isFinite(x)).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
  const o = { sp: pick("sp"), dom: pick("dom"), moi: pick("moi") };
  return o.sp == null && o.dom == null && o.moi == null ? null : o;
}

// The gauge: four bands that match the words (0-3, 4-5, 6-7, 8-10), drawn once.
const arcPt = (v) => { const a = Math.PI * (1 - v / 10); return (140 + 110 * Math.cos(a)).toFixed(1) + " " + (140 - 110 * Math.sin(a)).toFixed(1); };
const ARCS = [[0, 3.5, "#E6E0D6"], [3.5, 5.5, "#FBD9B8"], [5.5, 7.5, "#F8A866"], [7.5, 10, "#F47B20"]]
  .map(([a, b, c]) => `<path d="M${arcPt(a)} A110 110 0 0 1 ${arcPt(b)}" stroke="${c}" stroke-width="24" fill="none"/>`).join("");

export function meterHtml(m, place, id) {
  if (!m) return "";
  const ang = Math.PI * (1 - m.score / 10), x = 140 + 92 * Math.cos(ang), y = 140 - 92 * Math.sin(ang);
  const t = m.timing ? `<li><b>Timing:</b> over the last two years the busiest months for completed sales here were ${MONTHS[m.timing.top[0]]} and ${MONTHS[m.timing.top[1]]}. A sale often takes about four months from going on the market to completion, so homes listed around ${MONTHS[m.timing.list[0]]} or ${MONTHS[m.timing.list[1]]} tend to complete in those months.</li>` : "";
  return `${METER_CSS}<section class="tmm" id="${esc(id || "good-time-to-sell")}" aria-labelledby="tmm-h"><h2 id="tmm-h">Is now a good time to sell in ${esc(place)}?</h2>
<div class="tmm-in"><div class="tmm-g"><svg viewBox="0 0 280 156" role="img" aria-label="${esc(m.word)}, ${m.score} out of 10">${ARCS}<line x1="140" y1="140" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#23262B" stroke-width="6" stroke-linecap="round"/><circle cx="140" cy="140" r="10" fill="#23262B"/></svg>
<b class="tmm-w">${esc(m.word)}</b><span class="tmm-s">${m.score} out of 10 · updated monthly</span></div>
<div class="tmm-r"><ul>${m.parts.map((p) => `<li><b>${esc(p.k)}:</b> ${esc(p.txt)}</li>`).join("")}${t}</ul>
<div class="tmm-st">${["Buyers' market", "Steady", "Sellers' market", "Strong"].map((w, i) => `<span${i === m.band ? ' class="on"' : ""}>${w}</span>`).join("")}</div>
<p class="tmm-cta"><a class="tmm-btn" href="/track-my-home">What is my home worth?</a><a class="tmm-btn tmm-wa" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></p>
<p class="tmm-n">A guide worked out from HM Land Registry sales and homes currently on the market, not advice. Every home is different: a free valuation tells you what yours would sell for.</p></div></div></section>`;
}

const METER_CSS = `<style id="tmm-css">.tmm{margin:34px 0;padding:26px;background:#FBF7F2;border:1px solid #E6E0D6;border-radius:14px}.tmm h2{margin:0 0 16px!important;border:0!important;padding:0!important}
.tmm-in{display:grid;grid-template-columns:260px 1fr;gap:26px;align-items:center}.tmm-g{background:#fff;border:1px solid #E6E0D6;border-radius:12px;padding:16px 14px;text-align:center}.tmm-g svg{width:100%;max-width:240px;height:auto;display:block;margin:0 auto}
.tmm-w{display:block;font-family:Fraunces,Georgia,serif;font-size:24px;line-height:1.2;margin-top:6px;color:#23262B}.tmm-s{display:block;font-size:13.5px;color:#5B5E66;margin-top:4px}
.tmm-r ul{margin:0 0 14px;padding-left:20px}.tmm-r li{margin:0 0 8px;line-height:1.5}.tmm-st{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 16px}.tmm-st span{background:#fff;border-radius:8px;padding:9px 4px;font-size:13px;text-align:center;color:#5B5E66}.tmm-st span.on{background:#23262B;color:#fff;font-weight:700}
.tmm-cta{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 10px!important}a.tmm-btn{display:inline-block;background:#F47B20;color:#fff!important;text-decoration:none!important;font-weight:700;border-radius:999px;padding:13px 20px;min-height:44px;box-sizing:border-box}a.tmm-btn.tmm-wa{background:#25D366;color:#0B3D1F!important}
.tmm-n{font-size:13px!important;color:#5B5E66!important;margin:0!important}@media(max-width:760px){.tmm{padding:20px 16px}.tmm-in{grid-template-columns:1fr}.tmm-st{grid-template-columns:repeat(2,1fr)}}</style>`;

// ---- The street: sales from the street pages' file, matched by the street name in the home's address ----
export function streetFor(sd, homeLabel) {
  if (!sd || !sd.streets || !homeLabel) return null;
  const L = " " + String(homeLabel).toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
  let best = null;
  for (const [slug, s] of Object.entries(sd.streets)) {
    const n = " " + s.s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
    if (L.includes(n) && (!best || n.length > best.n)) best = { slug, s, n: n.length };
  }
  return best ? { slug: best.slug, name: best.s.s, sales: (best.s.sales || []).slice(0, 5).map((x) => ({ ym: x[0], price: x[1], t: x[2] })) } : null;
}

// ---- The JSON for the page ----
export function apiResult({ pc, t, sale, home, h, d, sd, live }) {
  const est = sale ? estimate(h, sale, t) : null;
  const typ = typical(h, t);
  const st = streetFor(sd, home);
  const m = meter(h, d && d.chg, live);
  return {
    ok: true, pc, d: d.d, area: d.name, town: d.town_name, townSlug: d.town, home: home || "",
    est, typ, typeWord: TYPES[t] || "home", typePl: TYPES_PL[t] || "homes",
    sale: sale || null,
    street: st ? { name: st.name, url: "/house-prices/" + d.d.toLowerCase() + "/" + st.slug, sales: st.sales } : null,
    report: "/house-prices/" + d.d.toLowerCase(),
    meter: m ? { score: m.score, word: m.word, band: m.band } : null,
    upTo: d.latest,
  };
}

// ---- Saving a home while its email is confirmed ----
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
const EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i;
export function cleanHome(x) {
  if (!x || typeof x !== "object") return null;
  const e = String(x.e || "").trim();
  const pcs = splitPc(x.pc);
  if (e.length > 120 || !EMAIL.test(e) || !pcs) return null;
  const t = TYPES[x.t] ? x.t : "";
  const p = Math.round(+x.p || 0), ym = Math.round(+x.ym || 0);
  const first = String(x.first || "").trim().split(/\s+/)[0].replace(/[^A-Za-z\u00C0-\u024F'-]/g, "").slice(0, 30);
  const home = String(x.home || "").replace(/[^A-Za-z0-9 ,.'\/-]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
  return { e, first: first ? first[0].toUpperCase() + first.slice(1).toLowerCase() : "", pc: pcs.pc, d: pcs.d, t, home, p: p > 10000 && p < 20000000 ? p : 0, ym: ym >= 199501 && ym <= 210012 ? ym : 0 };
}
export async function save(env, req, now = Date.now()) {
  if (!env.PD) return json({ error: "off" }, 503);
  if (req.method !== "POST" || +(req.headers.get("content-length") || 0) > 2000) return json({ error: "bad" }, 400);
  const x = cleanHome(await req.json().catch(() => null));
  if (!x) return json({ error: "bad" }, 400);
  // A few saves a minute from one address at most.
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (cache) {
    const ip = req.headers.get("cf-connecting-ip") || "x";
    const gate = new Request("https://gate.invalid/tk/" + encodeURIComponent(ip) + "/" + Math.floor(now / 60000));
    const hit = await cache.match(gate), n = hit ? +(await hit.text()) : 0;
    if (n >= 5) return json({ error: "slow" }, 429);
    await cache.put(gate, new Response(String(n + 1), { headers: { "cache-control": "max-age=70" } }));
  }
  const h = await hashOf(x.e);
  const { e, ...rest } = x;   // the email address itself lives only in the list record (ml:), once confirmed
  await env.PD.put("tp:" + h, JSON.stringify({ ...rest, at: new Date(now).toISOString() }), { expirationTtl: 3 * 86400 });
  return json({ ok: true });
}

// ---- The page ----
export function trackPage(base, opts = {}) {
  const me = opts.me || null;   // their saved home, from the signed link in an email
  const title = me ? "Your home's value: " + me.home : "Track what your home is worth | Free monthly home value updates";
  const desc = "Find what you paid from HM Land Registry records, see what your home is likely worth now, and get a fresh figure by email every month. Free, for homes across Staffordshire and the Midlands.";
  const ld = me ? null : { "@context": "https://schema.org", "@type": "WebApplication", name: "Track my home", url: base + "/track-my-home", applicationCategory: "FinanceApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" }, provider: { "@type": "RealEstateAgent", name: "Assured Estates", url: base + "/", telephone: "+441218150208" } };
  const pre = me ? ` data-me="${esc(JSON.stringify({ pc: me.pc, t: me.t, home: me.home, p: me.p, ym: me.ym }))}"` : "";
  const main = `${PAGE_CSS}<div class="tk" id="tk"${pre}>
<div class="tk-wrap"><nav class="tk-crumbs"><a href="/">Home</a><span>/</span><a href="/sell">Sell</a><span>/</span>Track my home</nav>
<h1>${me ? "Your home's value this month" : "Track what your home is worth"}</h1>
<p class="tk-lead">${me ? "The latest figure for your home, worked out again from this month's HM Land Registry sales." : "Type your postcode and house number. We find what was paid for it in HM Land Registry records, show what it is likely worth now, and can email you a fresh figure every month. Free, and you can stop any time."}</p>
<div class="tk-grid"><form class="tk-pane tk-form" novalidate>
<label><b>Postcode</b><input name="pc" autocomplete="postal-code" autocapitalize="characters" maxlength="8" required value="${me ? esc(me.pc) : ""}" placeholder="e.g. ST4 7AB"></label>
<label><b>House number or name</b><input name="a" autocomplete="address-line1" maxlength="60" required value="${me ? esc(me.home) : ""}" placeholder="e.g. 12 or Rose Cottage"></label>
<label><b>Type of home</b><select name="t" required><option value="">Choose</option><option value="D">Detached house</option><option value="S">Semi-detached house</option><option value="T">Terraced house</option><option value="F">Flat</option></select></label>
<button type="submit" class="tk-btn">Show my home's value</button>
<p class="tk-msg" role="status" aria-live="polite"></p>
<p class="tk-small">We only match your postcode and house number against HM Land Registry's published sales. Nothing is kept unless you ask for the monthly email.</p>
</form>
<div class="tk-pane tk-out" aria-live="polite"><div class="tk-empty"><b>Your figure appears here</b><span>It takes a couple of seconds. You do not need to give us any contact details to see it.</span>
<ul><li>What was paid for your home, and when</li><li>What it is likely worth now, as a range</li><li>Recent sales on your street</li><li>Whether it is a good time to sell where you live</li></ul></div></div></div></div>
<div class="tk-wrap tk-how"><h2>How we work out the figure</h2>
<p>We take the last price paid for your home from HM Land Registry and move it by how much the middle price of the same type of home in your postcode district has changed since that year. The range widens the longer ago the sale was, because extensions, upkeep and the street itself all make a difference that published figures cannot see.</p>
<p>If your home has not sold since 1995, or we cannot find it, we show what homes like it in your postcode district sold for in the last 12 months instead.</p>
<p>It is a guide, not a valuation. For a figure you can rely on, book a free visit (or a video call) and we send a written valuation within 72 hours. <a href="/book-a-valuation">Book a free valuation</a> or <a href="/instant-valuation">try our instant online valuation</a>.</p></div></div>${PAGE_JS}`;
  return { path: "/track-my-home", title, desc, main, ld, noindex: !!me };
}

const PAGE_CSS = `<style id="tk-css">.tk{color:#23262B;font-family:"DM Sans",system-ui,sans-serif}.tk-wrap{max-width:1180px;margin:0 auto;padding:30px 22px}
.tk h1{font-family:Fraunces,Georgia,serif;font-weight:600;font-size:44px;line-height:1.1;margin:8px 0 10px}.tk h2{font-family:Fraunces,Georgia,serif;font-weight:600}.tk-crumbs{font-size:14px;color:#5B5E66;display:flex;gap:8px;flex-wrap:wrap}.tk-crumbs a{color:#5B5E66}
.tk-lead{font-size:18px;line-height:1.55;color:#4A4D55;max-width:660px;margin:0 0 22px}.tk-grid{display:grid;grid-template-columns:1fr 1.05fr;gap:24px;align-items:start}
.tk-pane::after,.tk-pane::before{content:none!important}.tk-pane{background:#fff;border:1px solid #E6E0D6;border-radius:14px;padding:22px;box-shadow:0 10px 30px rgba(35,38,43,.06)}.tk-form{display:grid;gap:14px}.tk-form label{display:grid;gap:6px}.tk-form label b{font-size:14px}
.tk-form input,.tk-form select,.tk-alert input{font:inherit;font-size:16px;border:1px solid #CFC8BC;border-radius:8px;padding:12px;background:#fff;color:#23262B;min-height:48px;box-sizing:border-box;width:100%}
.tk-btn{font:inherit;font-weight:700;font-size:16px;background:#F47B20;color:#fff;border:0;border-radius:999px;padding:14px 22px;min-height:50px;cursor:pointer}.tk-btn[disabled]{opacity:.6;cursor:wait}.tk-btn.tk-ghost{background:#fff;color:#23262B;border:2px solid #23262B;text-decoration:none;display:inline-block}
a.tk-btn{text-decoration:none;display:inline-block;text-align:center;box-sizing:border-box}.tk-msg{margin:0;font-weight:600;color:#B4500B}.tk-msg:empty{display:none}.tk-small{margin:0;font-size:13px;color:#5B5E66}
.tk-empty b{display:block;font-family:Fraunces,Georgia,serif;font-size:24px;margin-bottom:6px}.tk-empty span{color:#5B5E66}.tk-empty ul{margin:14px 0 0;padding-left:20px;line-height:1.7}
.tk-k{font-size:14px;color:#5B5E66}.tk-big{font-family:Fraunces,Georgia,serif;font-size:42px;font-weight:600;line-height:1.08;margin:6px 0 8px}.tk-up{display:inline-block;border-radius:999px;padding:5px 12px;font-weight:700;font-size:14px;background:#E7F5EC;color:#11703A}.tk-up.dn{background:#FDECEA;color:#9A3412}
.tk-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0}.tk-tiles div{background:#FBF7F2;border-radius:10px;padding:12px}.tk-tiles b{display:block;font-family:Fraunces,Georgia,serif;font-size:20px}.tk-tiles span{font-size:13px;color:#5B5E66}
.tk-chart{width:100%;height:auto;margin:12px 0 0}.tk-alert{background:#FFF1E4;border-radius:12px;padding:16px;margin-top:16px}.tk-alert h3{margin:0 0 6px;font-size:18px}.tk-alert p{margin:0 0 10px;font-size:14.5px}
.tk-af{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tk-tick{display:flex;gap:10px;align-items:flex-start;font-size:14px;margin:10px 0}.tk-tick input{width:22px;height:22px;min-height:0;flex:none;margin:0;accent-color:#F47B20}
.tk-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}.tk-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}.tk-ts:empty{display:none}.tk-done{background:#E7F5EC;color:#11703A;border-radius:10px;padding:12px;font-weight:600}
.tk-street-in{margin-top:16px}.tk-street-in:empty{display:none}.tk-street h3{font-size:19px;margin:6px 0 4px;font-family:Fraunces,Georgia,serif}.tk-street table{width:100%;border-collapse:collapse;font-size:14.5px}.tk-street td{padding:8px 2px;border-bottom:1px solid #E6E0D6}.tk-street td:last-child{text-align:right;font-weight:700}
.tk-meter{display:flex;gap:12px;align-items:center;margin-top:14px;padding:12px;border:1px solid #E6E0D6;border-radius:10px}.tk-meter b{font-family:Fraunces,Georgia,serif;font-size:18px}.tk-meter a{margin-left:auto;font-weight:700;color:#B4500B}
.tk-how{border-top:1px solid #E6E0D6}.tk-how p{max-width:760px;line-height:1.6}.tk-wa{background:#25D366!important;color:#0B3D1F!important}
@media(max-width:820px){.tk-grid{grid-template-columns:1fr}.tk h1{font-size:34px}.tk-big{font-size:34px}.tk-af{grid-template-columns:1fr}.tk-tiles b{font-size:17px}.tk-meter{flex-wrap:wrap}.tk-meter a{margin-left:0}}</style>`;

// The page's script. Plain ES5-ish so old iPhones run it.
const PAGE_JS = `<script>(function(){var root=document.getElementById('tk');if(!root||root.dataset.on)return;root.dataset.on=1;
var f=root.querySelector('.tk-form'),out=root.querySelector('.tk-out'),msg=f.querySelector('.tk-msg'),last=null;
var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],TW={D:'detached house',S:'semi-detached house',T:'terraced house',F:'flat'};
function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function g(n){return '\\u00a3'+Math.round(n).toLocaleString('en-GB')}function ym(v){v=+v;return M[v%100-1]+' '+Math.floor(v/100)}
function chart(p,y0,lo,hi,mid){var W=460,H=120,x0=10,x1=440,top=Math.max(hi,p)*1.05,bot=Math.min(lo,p)*0.85;function Y(v){return H-18-(v-bot)/(top-bot)*(H-36)}
return '<svg class="tk-chart" viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path d="M'+x1+' '+Y(hi).toFixed(1)+' L'+x1+' '+Y(lo).toFixed(1)+'" stroke="#FBC796" stroke-width="14" stroke-linecap="round"/><polyline fill="none" stroke="#F47B20" stroke-width="4" points="'+x0+','+Y(p).toFixed(1)+' '+x1+','+Y(mid).toFixed(1)+'"/><circle cx="'+x0+'" cy="'+Y(p).toFixed(1)+'" r="6" fill="#23262B"/><circle cx="'+x1+'" cy="'+Y(mid).toFixed(1)+'" r="7" fill="#F47B20"/><text x="'+(x0+4)+'" y="'+(H-2)+'" font-size="13" fill="#5B5E66">'+y0+' \\u00b7 '+g(p)+'</text><text x="'+(x1-4)+'" y="12" font-size="13" text-anchor="end" fill="#5B5E66">Now \\u00b7 '+g(mid)+'</text></svg>'}
function render(j){last=j;var h='',ct=j.home?e(j.home)+', '+e(j.pc):e(j.pc);
if(j.est&&j.sale){var up=j.est.gain>=0;h+='<div class="tk-k">'+ct+' \\u00b7 '+e(j.typeWord)+'</div><div class="tk-big">'+g(j.est.lo)+' to '+g(j.est.hi)+'</div>'+(j.est.years>=1?'<span class="tk-up'+(up?'':' dn')+'">'+(up?'\\u25b2 about ':'\\u25bc about ')+g(Math.abs(j.est.gain))+(up?' more':' less')+' than was paid in '+Math.floor(j.sale.ym/100)+'</span>':'<span class="tk-up">Sold within the last year</span>')
+(j.est.years>=1?chart(j.sale.price,Math.floor(j.sale.ym/100),j.est.lo,j.est.hi,j.est.mid):'')+'<div class="tk-tiles"><div><b>'+g(j.sale.price)+'</b><span>Paid, '+ym(j.sale.ym)+'</span></div>'+(j.est.years>=1?'<div><b>'+(j.est.ratio>0?'+':'')+j.est.ratio+'%</b><span>'+(j.est.key==='A'?'All homes':e(j.typePl[0].toUpperCase()+j.typePl.slice(1)))+' in '+e(j.d)+' since '+Math.floor(j.sale.ym/100)+'</span></div>':'<div><b>'+(j.typ?j.typ.n:'-')+'</b><span>'+e(j.typePl)+' sold in '+e(j.d)+' in the last year</span></div>')+'<div><b>'+(j.typ?g(j.typ.mid):'-')+'</b><span>Middle price, '+e(j.typePl)+' in '+e(j.d)+'</span></div></div>';}
else if(j.typ){h+='<div class="tk-k">'+ct+' \\u00b7 '+e(j.typeWord)+'</div><div class="tk-big">'+g(j.typ.lo)+' to '+g(j.typ.hi)+'</div><p>'+(j.noSale?'We could not find a sale of this home in HM Land Registry records since 1995, so this is ':'This is ')+'what most '+e(j.typePl)+' in '+e(j.d)+' ('+e(j.area)+') sold for in the last 12 months: the middle half of '+j.typ.n+' sales, with a middle price of '+g(j.typ.mid)+'.</p>';}
else{h+='<div class="tk-big" style="font-size:28px">We do not have enough sales to give a figure</div><p>Book a free valuation and we will tell you what your home would sell for.</p>';}
if(j.meter)h+='<div class="tk-meter"><span>Selling in '+e(j.d)+' now:</span><b>'+e(j.meter.word)+'</b><a href="'+e(j.report)+'#good-time-to-sell">Why?</a></div>';
h+='<div class="tk-alert" id="tk-alert"><h3>Get this figure by email every month</h3><p>One email a month with your home\\'s latest figure and homes sold near you. Unsubscribe any time.</p><form class="tk-af" novalidate><input name="first" autocomplete="given-name" placeholder="First name" maxlength="30"><input type="email" name="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="Email address" required><input class="tk-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="tk-tick" style="grid-column:1/-1"><input type="checkbox" name="ok" value="1"> <span>Email me my home\\'s value and local house prices once a month. Unsubscribe any time. <a href="/privacy">Privacy notice</a>.</span></label><div class="tk-ts" style="grid-column:1/-1"></div><div class="tk-row" style="grid-column:1/-1;margin-top:0"><button type="submit" class="tk-btn">Start tracking</button><a class="tk-btn tk-ghost" href="/book-a-valuation">Get an exact price</a><a class="tk-btn tk-wa" href="https://wa.me/441218150208?text='+encodeURIComponent('Hello, I would like a valuation for '+(j.home?j.home+', ':'')+j.pc)+'" target="_blank" rel="noopener">WhatsApp us</a></div><p class="tk-msg" role="status" style="grid-column:1/-1"></p></form></div>';
h+='<div class="tk-street tk-street-in"></div>';h+='<p class="tk-small" style="margin-top:12px">A guide from HM Land Registry sales up to '+ym(Math.floor(j.upTo/100))+', not a valuation. Contains HM Land Registry data \\u00a9 Crown copyright and database right, Open Government Licence v3.0.</p>';
out.innerHTML=h;var s='';if(j.street&&j.street.sales&&j.street.sales.length){s='<h3>Sold on '+e(j.street.name)+'</h3><table>'+j.street.sales.map(function(x){return '<tr><td>'+ym(x.ym)+' \\u00b7 '+e(TW[x.t]||'home')+'</td><td>'+g(x.price)+'</td></tr>'}).join('')+'</table><p class="tk-small" style="margin-top:8px"><a href="'+e(j.street.url)+'">Every sale on '+e(j.street.name)+'</a> \\u00b7 <a href="'+e(j.report)+'">'+e(j.d)+' house prices</a></p>';}
else s='<p class="tk-small"><a href="'+e(j.report)+'">See every sale in '+e(j.d)+'</a></p>';var si=out.querySelector('.tk-street-in');if(si)si.innerHTML=s;alertForm();
if(window.umami)umami.track('Track my home: figure shown');}
function ask(pc,a,t){msg.textContent='Looking up your home...';var btn=f.querySelector('button');btn.disabled=true;
fetch('/ae-data/sold/home?pc='+encodeURIComponent(pc)+'&a='+encodeURIComponent(a)).then(function(r){return r.json()}).catch(function(){return {none:true}}).then(function(sh){
var sale=null,home='',noSale=true;if(sh&&!sh.none&&sh.sales&&sh.sales.length){sale=sh.sales[0];home=sh.home||'';noSale=false;if(!t&&sale.type)t=sale.type;}
if(sh&&sh.none&&sh.why==='several'){msg.textContent='More than one home matches. Add the flat number or the full house name.';btn.disabled=false;return;}
var q='/track-my-home/api?pc='+encodeURIComponent(pc)+'&t='+encodeURIComponent(t||'')+(sale?'&p='+sale.price+'&ym='+sale.ym:'')+'&home='+encodeURIComponent(home||a);
return fetch(q).then(function(r){return r.json()}).then(function(j){btn.disabled=false;if(!j||!j.ok){msg.textContent=j&&j.error==='area'?'We do not cover that postcode yet. Call 0121 815 0208 and we will still help.':'Please check the postcode, for example ST4 7AB.';return;}
msg.textContent='';j.noSale=noSale;if(!home)j.home=a;render(j);if(window.innerWidth<820)out.scrollIntoView({behavior:'smooth',block:'start'});});}).catch(function(){btn.disabled=false;msg.textContent='That did not work. Please try again, or call 0121 815 0208.';});}
f.addEventListener('submit',function(ev){ev.preventDefault();var pc=f.pc.value.trim(),a=f.a.value.trim(),t=f.t.value;
if(!/^[A-Za-z]{1,2}\\d[A-Za-z\\d]?\\s*\\d[A-Za-z]{2}$/.test(pc)){msg.textContent='Please enter your full postcode, for example ST4 7AB.';f.pc.focus();return;}
if(!a){msg.textContent='Please enter your house number or name.';f.a.focus();return;}
try{localStorage.setItem('aePc',pc.toUpperCase())}catch(x){}ask(pc,a,t);});
function ts(cb){if(window.turnstile)return cb();var n=0,x=document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');if(!x){x=document.createElement('script');x.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';x.async=true;document.head.appendChild(x);}var t=setInterval(function(){if(window.turnstile||++n>80){clearInterval(t);cb();}},100);}
function alertForm(){var b=root.querySelector('#tk-alert');if(!b)return;var af=b.querySelector('form'),s=af.querySelector('.tk-msg'),w=null,tok='',want=false;
function go(){want=false;var j=last,btn=af.querySelector('button');btn.disabled=true;s.textContent='Sending...';
fetch('/track-my-home/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({e:af.email.value.trim(),first:af.first.value.trim(),pc:j.pc,home:j.home,t:(j.sale&&j.sale.type)||f.t.value,p:j.sale?j.sale.price:0,ym:j.sale?j.sale.ym:0})}).then(function(r){if(!r.ok)throw 0;
var fd=new FormData();fd.append('email',af.email.value.trim());fd.append('postcode',j.pc);fd.append('t',j.townSlug||'stoke-on-trent');fd.append('website',af.website.value);fd.append('cf-turnstile-response',tok);return fetch('/register/monthly',{method:'POST',body:fd});}).then(function(r){return r.json()}).then(function(k){if(!k||!k.ok)throw 0;
b.innerHTML='<div class="tk-done">Nearly done: we have sent you an email. Press the button in it to start tracking your home.</div><div class="tk-row"><a class="tk-btn" href="/book-a-valuation">Book a free valuation</a><a class="tk-btn tk-wa" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></div>';if(window.umami)umami.track('Track my home: sign-up');}).catch(function(){btn.disabled=false;s.textContent='That did not go through. Please try again, or call 0121 815 0208.';tok='';if(w!==null&&window.turnstile)turnstile.reset(w);});}
af.addEventListener('submit',function(ev){ev.preventDefault();if(!/^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$/i.test(af.email.value.trim())){s.textContent='Please enter your email address, for example name@example.com.';af.email.focus();return;}
if(!af.ok.checked){s.textContent='Please tick the box to say you would like the monthly email.';return;}
want=true;if(tok)return go();var btn=af.querySelector('button');btn.disabled=true;s.textContent='Checking, one moment...';
ts(function(){btn.disabled=false;if(!window.turnstile){want=false;s.textContent='The security check did not load. Please try again, or call 0121 815 0208.';return;}if(w===null)w=turnstile.render(b.querySelector('.tk-ts'),{sitekey:'0x4AAAAAAGbGdV-0Ls9gjPTq',appearance:'interaction-only',callback:function(t){tok=t;if(want)go();},'error-callback':function(){if(want){want=false;s.textContent='The security check did not work. Please try again, or call 0121 815 0208.';}}});else turnstile.execute(w);});});}
var me=root.dataset.me;if(me){try{var m=JSON.parse(me);if(m.t)f.t.value=m.t;var q='/track-my-home/api?pc='+encodeURIComponent(m.pc)+'&t='+m.t+(m.p?'&p='+m.p+'&ym='+m.ym:'')+'&home='+encodeURIComponent(m.home);fetch(q).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){render(j);var al=root.querySelector('#tk-alert');if(al)al.innerHTML='<div class="tk-done">You are tracking this home. We email you its new figure each month.</div><div class="tk-row"><a class="tk-btn" href="/book-a-valuation">Book a free valuation</a><a class="tk-btn tk-wa" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></div>';}});}catch(x){}}
else{try{var pc0=localStorage.getItem('aePc')||sessionStorage.getItem('aePostcode')||'';if(pc0&&!f.pc.value)f.pc.value=pc0;}catch(x){}}
})();</script>`;

// Their saved home, as the monthly email shows it. h = the record (tk:), hd = hpi figures for its district.
export function homeForMail(rec, hd) {
  if (!rec) return null;
  const est = rec.p && rec.ym ? estimate(hd, { price: rec.p, ym: rec.ym }, rec.t) : null;
  const typ = est ? null : typical(hd, rec.t);
  if (!est && !typ) return null;
  return { label: (rec.home ? rec.home + ", " : "") + rec.pc, lo: (est || typ).lo, hi: (est || typ).hi, paid: rec.p || 0, paidYm: rec.ym || 0, gain: est ? est.gain : null, typical: !est, typeWord: TYPES[rec.t] || "home", d: rec.d };
}
export { DIST };

// ---- The "Your area" bar (served as /house-prices/area-bar.js; the main site adds the script tag to its pages) ----
// Once a visitor has typed a postcode in any postcode box on the site (or on Track my home), a slim bar slides up at
// the bottom of each page after a little scrolling, with their postcode district's middle price and a "What is my home worth?" button. The postcode stays in their
// own browser (localStorage aePc); nothing is sent anywhere except the district, to fetch its figures. A close
// button hides the bar for 14 days. It waits while the cookie question (#gt-ban) is on screen. Not shown on back offices, account and sign-in pages, or Track my home itself.
export const AREA_BAR_JS = `(function(){try{if(window.__aeBar)return;window.__aeBar=1;
var P=location.pathname;if(/^\\/(track-my-home|account|register|login|properties\\/admin|auctions\\/(admin|office|staff|account|login))/.test(P)||/\\/admin\\b/.test(P))return;
var ls=window.localStorage,ss=window.sessionStorage;
function dOf(v){v=String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');var m=/^([A-Z]{1,2}\\d[A-Z\\d]?)(\\d[A-Z]{2})$/.exec(v);return m?m[1]:''}
document.addEventListener('change',function(e){var t=e.target;if(!t||t.tagName!=='INPUT')return;var n=(t.name||'')+' '+(t.id||'')+' '+(t.getAttribute('autocomplete')||'');if(!/post.?code|postal/i.test(n))return;if(dOf(t.value)){try{ls.setItem('aePc',t.value.trim().toUpperCase())}catch(x){}}},true);
var pc='';try{pc=ls.getItem('aePc')||ss.getItem('aePostcode')||ss.getItem('aeLbPc')||'';if(+ls.getItem('aeBarX')>Date.now())return;}catch(x){return}
var D=dOf(pc);if(!D)return;
fetch('/house-prices/api/area?d='+encodeURIComponent(D)).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.ok||document.getElementById('ae-bar'))return;
var g='\\u00a3'+Math.round(j.med).toLocaleString('en-GB'),c=+j.chg;
var b=document.createElement('div');b.id='ae-bar';b.setAttribute('role','region');b.setAttribute('aria-label','Your area');
b.innerHTML='<style>#ae-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147482000;background:#23262B;color:#fff;font:15px/1.4 "DM Sans",system-ui,sans-serif;padding:10px 92px 10px 14px;display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;justify-content:center;text-align:center;box-shadow:0 -6px 20px rgba(0,0,0,.18);transform:translateY(110%);transition:transform .35s ease}#ae-bar.on{transform:none}#ae-bar b{color:#F7A462}#ae-bar a.go{background:#F47B20;color:#fff;text-decoration:none;font-weight:700;padding:9px 15px;border-radius:999px;white-space:nowrap}#ae-bar a.rp{color:#fff;text-decoration:underline}#ae-bar button{background:none;border:0;color:#fff;font-size:22px;line-height:1;width:36px;height:36px;cursor:pointer;opacity:.75;padding:0}@media(max-width:600px){#ae-bar{font-size:13.5px;padding:8px 78px 8px 10px;gap:6px 10px}#ae-bar a.go{padding:8px 12px}}@media(prefers-reduced-motion:reduce){#ae-bar{transition:none}}</style>'
+'<span>Your area <a class="rp" href="'+j.url+'"><b>'+j.d+'</b></a>: homes sold for a middle <b>'+g+'</b>'+(isFinite(c)&&c?', '+(c>0?'up':'down')+' <b>'+Math.abs(c).toFixed(1)+'%</b> in a year':'')+'</span><a class="go" href="/track-my-home">What is my home worth?</a><button type="button" aria-label="Hide this bar">\\u00d7</button>';
function pad(){document.body.style.paddingBottom=b.classList.contains('on')?b.offsetHeight+'px':''}
b.querySelector('button').onclick=function(){b.classList.remove('on');pad();setTimeout(function(){b.remove()},400);try{ls.setItem('aeBarX',String(Date.now()+14*864e5))}catch(x){}};
b.querySelector('a.go').onclick=function(){if(window.umami)umami.track('Area bar: home worth')};
document.body.appendChild(b);
function show(){if(b.classList.contains('on')||!b.isConnected)return;var gb=document.getElementById('gt-ban');if(gb&&gb.offsetHeight)return;if(window.scrollY>300){b.classList.add('on');pad();window.removeEventListener('scroll',show)}}
window.addEventListener('scroll',show,{passive:true});show();}).catch(function(){});}catch(e){}})();`;
