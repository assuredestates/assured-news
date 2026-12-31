// Topic pages under /local-data: one page per subject (schools, stations, crime, air quality, mortgage rates,
// commercial rents) for people interested in that subject across Staffordshire and the Midlands, with a section per
// town. Thanby asked for these on 21 Dec 2026 ("separate for people that may be interested in those things"). Agreed
// with the search thread the same day: one page per topic, no per-town pages (no thin pages), aimed at the topic across
// the area, linking down to the town reports (/house-prices/<town>), and our own sitemap at /local-data/sitemap.xml.
//
// Data: site-data/topics/schools.json + primary/<town>.json and topics/towns.json (stations, crime), built monthly by
// tools/topics/build.py; site-data/area/air.json; site-data/rates/boe.json and the live rates; commercial rents from
// KV (PropertyData, never stored in the repository). Finished pages are kept in Cloudflare's cache for an hour.
import { dataJson, placeForPath } from "./sitedata.js";
import { esc, fillFrame, getFrame, keepFrame, SITE_URL } from "./frame.js";
import { getRates } from "./rates.js";
import { commercialRents } from "./comrents.js";
import { WHO_PM25, centreFor, practicesNear, NHS_R } from "./area.js";

export const TOPIC_ROOT = "/local-data";
const PAGE_CACHE_V = "7"; // 7: more visual hub page (26 Dec 2026); 6: broadband postcode checker, planning applications page (24 Dec 2026)
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const n0 = (x) => Number(x).toLocaleString("en-GB");
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthName = (ym) => { const m = String(ym || "").match(/^(\d{4})-(\d{2})/); return m ? MONTH_NAMES[+m[2] - 1] + " " + m[1] : ""; };
const monthYear = (iso) => { const p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1] + " " + p[0] : ""; };
const dayMonthYear = (iso) => { const p = String(iso || "").split("-"); return p.length >= 3 ? +p[2] + " " + MONTHS[+p[1] - 1] + " " + p[0] : ""; };
const pct = (x) => (Math.round(x * 100) / 100).toFixed(2) + "%";

// ---------- Schools ----------
const PHASE_NAME = { P: "Primary", S: "Secondary", A: "All-through", "16": "Sixth form", N: "Nursery" };
const RC_ORDER = ["Exceptional", "Strong standard", "Expected standard", "Needs attention", "Urgent improvement"];
const RC_SHORT = { "Exceptional": "Exceptional", "Strong standard": "Strong", "Expected standard": "Expected", "Needs attention": "Needs attention", "Urgent improvement": "Urgent improvement" };
const monYr = (iso) => { const p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1].slice(0, 3) + " " + p[0] : ""; };

export function schoolKind(s) {
  const k = s.t === "Special" ? "Special school" : (PHASE_NAME[s.p] || "School");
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

// Report cards (from November 2025) grade each area; older inspections gave one overall grade. Same wording as the
// schools tables on the area pages.
// Sixth form and adult colleges are inspected under the further education rules, so they have no school result here.
export const isCollege = (s) => s.p === "16" || /^(16|19)-/.test(String(s.a || ""));
const noResult = (s) => (isCollege(s) ? "Inspected as a college: see Ofsted" : "Not inspected yet");
// Ofsted's own short codes in a later check, in plain words.
const plainCheck = (uo) => String(uo).replace(/ - S5 Next$/, "").replace(/\s*\(Improving\)/i, ", with signs of improvement").replace(/\s*\(Concerns\)/i, ", with some concerns");
export function ofstedText(s) {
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
    txt = o.oe + " (" + o.od.slice(0, 4) + ")"; last = o.od;
  } else if (o.od) {
    txt = "Inspected " + monYr(o.od) + (o.qe ? ": quality of education " + o.qe : ""); last = o.od;
  }
  if (o.ud && o.uo && o.ud > last) txt = txt ? txt + ", " + ugNote(o.uo) + " (" + o.ud.slice(0, 4) + ")" : "Checked " + monYr(o.ud) + ": " + plainCheck(o.uo);
  return txt || noResult(s);
}

// The latest result in one word, for the town comparison: "rc" for a report card; otherwise the overall grade, or,
// for inspections from September 2024 to November 2025 (which gave no overall grade), the quality of education grade,
// or what a later short check said ("School remains Good"); "none" if never inspected.
export function ofstedBucket(s) {
  const o = s.o;
  if (!o) return "none";
  if (o.rc && (!o.od || o.rc >= o.od)) return "rc";
  if (o.oe) return o.oe;
  if (o.qe) return o.qe;
  const m = String(o.uo || "").match(/remains (Outstanding|Good)/i);
  return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : "none";
}

const ofstedLink = (u) => "https://www.ofsted.gov.uk/inspection-reports/find-inspection-report/provider/ELS/" + encodeURIComponent(u);

export function schoolRows(list) {
  // School names are plain text here (the page lists hundreds); the Ofsted result links to the school's reports.
  return list.map((s) => "<tr><td>" + esc(s.n) + "</td><td>" + esc(schoolKind(s)) +
    "</td><td>" + esc(s.a || "") + "</td><td>" + (s.pu ? n0(s.pu) : '<span class="tp-na">Not given</span>') + '</td><td class="tp-of">' +
    (s.o ? '<a href="' + ofstedLink(s.u) + '" rel="noopener">' + esc(ofstedText(s)) + "</a>" : esc(ofstedText(s))) + "</td></tr>").join("");
}
const SCHOOL_HEAD = '<table class="tp-tb tp-sch rs-x"><thead><tr><th>School</th><th>Type</th><th>Ages</th><th>Pupils</th><th>Ofsted</th></tr></thead><tbody>';

export function schoolSummary(t) {
  const b = {};
  for (const s of t.sec) { const k = ofstedBucket(s); b[k] = (b[k] || 0) + 1; }
  const good = (b.Outstanding || 0) + (b.Good || 0), graded = good + (b["Requires improvement"] || 0) + (b.Inadequate || 0);
  return { good, graded, outstanding: b.Outstanding || 0, rc: b.rc || 0 };
}

function schoolsMain(data) {
  const towns = data.towns || [];
  let tot = { sec: 0, pri: 0 };
  for (const t of towns) { tot.sec += t.count.secondary; tot.pri += t.count.primary; }
  // A school on the edge of two towns is listed under both, but counted once in the total.
  if (data.total) tot = { sec: data.total.secondary, pri: data.total.primary };
  let h = '<p class="lede">Every state secondary school in the ' + towns.length + " main towns we cover, with its latest Ofsted result, and the primary schools on request. " + n0(tot.sec) + " secondary and " + n0(tot.pri) + " primary schools in all, updated monthly from the Department for Education and Ofsted.</p>";
  h += jump(towns);
  h += '<h2 id="compare">Compare towns</h2><div class="tp-scroll"><table class="tp-tb tp-cmp"><thead><tr><th>Town</th><th>Secondary</th><th>Primary</th><th>Good or better*</th><th>New report cards</th></tr></thead><tbody>';
  for (const t of towns) {
    const m = schoolSummary(t);
    h += '<tr><td><a href="#' + esc(t.slug) + '">' + esc(t.name) + "</a></td><td>" + t.count.secondary + "</td><td>" + t.count.primary + "</td><td>" +
      (m.graded ? m.good + " of " + m.graded : "None graded") + "</td><td>" + m.rc + "</td></tr>";
  }
  h += '</tbody></table></div><p class="tp-src">* Secondary schools rated Good or Outstanding at their last graded inspection, out of those with a grade. For inspections from September 2024 to November 2025, which gave no overall grade, we use the quality of education grade. Schools with the new report cards are counted separately.</p>';
  h += '<div class="tp-note"><h3>Reading Ofsted results</h3><p>Since November 2025, each Ofsted inspection gives a report card with a grade for each area of the school (Exceptional, Strong, Expected, Needs attention or Urgent improvement). We show how many areas got each grade. Schools not inspected since then still show their last overall grade (Outstanding, Good, Requires improvement or Inadequate), with the year. Click a result to read the full report on the Ofsted website.</p><p>Living near a school does not guarantee a place. Always check the admissions rules with the school or the council.</p></div>';
  for (const t of towns) {
    const m = schoolSummary(t);
    h += '<section class="tp-town" id="' + esc(t.slug) + '"><h2>Schools in ' + esc(t.name) + "</h2>";
    h += "<p>" + esc(t.name) + " has <b>" + t.count.secondary + " state secondary school" + (t.count.secondary === 1 ? "" : "s") + "</b> and <b>" + t.count.primary + " primary</b>" +
      (t.count.special ? ", plus " + t.count.special + " special school" + (t.count.special === 1 ? "" : "s") : "") + ".";
    if (m.graded) h += " " + m.good + " of the " + m.graded + " graded secondary schools were Good or Outstanding at their last graded inspection" + (m.outstanding ? " (" + m.outstanding + " Outstanding)" : "") + ".";
    if (m.rc) h += " " + m.rc + " ha" + (m.rc === 1 ? "s" : "ve") + " the new report card.";
    h += "</p>";
    if (t.sec.length) h += '<div class="tp-scroll">' + SCHOOL_HEAD + schoolRows(t.sec) + "</tbody></table></div>";
    if (t.special.length) h += '<details class="tp-more"><summary>Special schools (' + t.special.length + ")</summary>" + '<div class="tp-scroll">' + SCHOOL_HEAD + schoolRows(t.special) + "</tbody></table></div></details>";
    if (t.count.primary) h += '<div class="tp-pri" data-t="' + esc(t.slug) + '"><button type="button" class="tp-btn">Show the ' + t.count.primary + " primary schools in " + esc(t.name) + "</button></div>";
    h += '<p class="tp-down"><a href="/house-prices/' + esc(t.slug) + '">' + esc(t.name) + " house prices and local facts</a></p></section>";
  }
  h += '<p class="tp-src">Sources: Department for Education, Get Information about Schools; Ofsted school inspection results. Open Government Licence. Independent schools are inspected separately and are not listed. Updated ' + esc(monthYear(data.built)) + ".</p>";
  h += `<script>(function(){document.addEventListener("click",function(e){var b=e.target.closest(".tp-pri .tp-btn");if(!b)return;var w=b.parentNode;b.disabled=true;b.textContent="Loading...";fetch("/ae-data/topic/primary?t="+encodeURIComponent(w.getAttribute("data-t"))).then(function(r){return r.json()}).then(function(j){if(!j||!j.html)throw 0;w.innerHTML=j.html}).catch(function(){b.disabled=false;b.textContent="Could not load the list. Try again"})})})();</script>`;
  return h;
}

export async function primaryHtml(env, slug, fetchImpl) {
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) return null;
  const f = await dataJson(env, "topics/primary/" + slug + ".json", fetchImpl);
  if (!f || !Array.isArray(f.schools)) return null;
  return '<h3 class="tp-h3">Primary schools in ' + esc(f.name) + " (" + f.schools.length + ')</h3><div class="tp-scroll">' + SCHOOL_HEAD + schoolRows(f.schools) + "</tbody></table></div>";
}

// ---------- Stations ----------
const miTxt = (mi) => (mi < 0.1 ? "under 0.1" : mi.toFixed(1));
// Older files only kept the nearest six, so "6 or more" until the monthly rebuild stores the full count.
const railCount = (t) => (t.railN != null ? String(t.railN) : (t.rail || []).length >= 6 ? "6 or more" : String((t.rail || []).length));
function stationsMain(data) {
  const towns = (data.towns || []).filter((t) => (t.rail && t.rail.length) || (t.tram && t.tram.length));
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

// ---------- Crime ----------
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

// ---------- Air quality ----------
// The councils we cover, by county.
export const AIR_COUNCILS = [
  ["Staffordshire", ["Cannock Chase", "East Staffordshire", "Lichfield", "Newcastle-under-Lyme", "South Staffordshire", "Stafford", "Staffordshire Moorlands", "Tamworth", "Stoke-on-Trent"]],
  ["West Midlands", ["Birmingham", "Coventry", "Dudley", "Sandwell", "Solihull", "Walsall", "Wolverhampton"]],
  ["Warwickshire", ["North Warwickshire", "Nuneaton and Bedworth", "Rugby", "Stratford-on-Avon", "Warwick"]],
  ["Worcestershire", ["Bromsgrove", "Malvern Hills", "Redditch", "Worcester", "Wychavon", "Wyre Forest"]],
  ["Shropshire", ["Shropshire", "Telford and Wrekin"]],
];

function airMain(air) {
  const byName = {};
  for (const v of Object.values(air.la || {})) byName[v.n] = v;
  const eng = air.england.v, year = air.england.y;
  const all = [];
  for (const [county, names] of AIR_COUNCILS) for (const n of names) if (byName[n] && isFinite(byName[n].v)) all.push({ county, n, v: byName[n].v, y: byName[n].y });
  // Bars start at 3 µg/m³ so the differences between councils can be seen; the figure is always printed beside each bar.
  const lo = 3, top = Math.max(...all.map((x) => x.v), eng) + 0.3, w = (v) => Math.max(4, Math.round((v - lo) / (top - lo) * 100));
  const col = (v) => { const d = Math.round((v - eng) * 10) / 10; return d >= 0.2 ? "#a3573a" : d <= -0.2 ? "#2f4558" : "#8a96a3"; };
  const sorted = all.slice().sort((a, b) => a.v - b.v || (a.n < b.n ? -1 : 1));
  let h = '<p class="lede">Fine-particle pollution (PM2.5), the kind most linked to health, for every council area we cover, against England as a whole (' + eng.toFixed(1) + ' µg/m³ in ' + esc(year) + ") and the World Health Organization's guideline of " + WHO_PM25 + ".</p>";
  // Name every council that shares the lowest or highest figure (to one decimal place, as shown).
  const same = (x) => sorted.filter((y) => y.v.toFixed(1) === x.v.toFixed(1)).map((y) => y.n).sort();
  const listed = (ns) => "<b>" + (ns.length > 1 ? ns.slice(0, -1).map(esc).join(", ") + " and " + esc(ns[ns.length - 1]) : esc(ns[0])) + "</b>";
  const best = sorted[0], worst = sorted[sorted.length - 1];
  h += "<p>Cleanest: " + listed(same(best)) + " (" + best.v.toFixed(1) + "). Highest: " + listed(same(worst)) + " (" + worst.v.toFixed(1) + "). Lower is better.</p>";
  for (const [county] of AIR_COUNCILS) {
    const rows = all.filter((x) => x.county === county).sort((a, b) => a.v - b.v);
    if (!rows.length) continue;
    h += '<section class="tp-town" id="' + esc(county.toLowerCase().replace(/[^a-z0-9]+/g, "-")) + '"><h2>' + esc(county) + "</h2><div class=\"tp-bars tp-air\">";
    h += rows.map((x) => '<div class="tp-bar"><span>' + esc(x.n) + '</span><i style="width:' + w(x.v) + "%;background:" + col(x.v) + '"></i><b>' + x.v.toFixed(1) + "</b></div>").join("");
    h += '<div class="tp-bar tp-ref"><span>England</span><i style="width:' + w(eng) + '%"></i><b>' + eng.toFixed(1) + "</b></div></div></section>";
  }
  h += '<p class="tp-key"><span class="g"></span>Below England <span class="m"></span>About the same <span class="r"></span>Above England (by 0.2 or more)</p>';
  h += '<p class="tp-src">Yearly average for each whole council area, in micrograms per cubic metre, so busy roads will be higher and parks lower. Source: DEFRA modelled background PM2.5, published by the Office for Health Improvement and Disparities (Fingertips). Open Government Licence.</p>';
  return h;
}

// ---------- Broadband and mobile signal ----------
const pcs = (v) => (v >= 99.5 && v < 100 ? "over 99%" : Math.round(v) + "%");
function connectMain(c) {
  const rows = [];
  for (const [county, names] of AIR_COUNCILS) for (const n of names) { const v = Object.values(c.la).find((x) => x.n === n); if (v) rows.push({ county, v }); }
  const e = c.england, when = c.date ? monthName(c.date) : "";
  const byFf = rows.slice().sort((a, b) => b.v.ff - a.v.ff), by4 = rows.slice().sort((a, b) => b.v.g4all - a.v.g4all);
  let h = '<p class="lede">How many homes can get full fibre, gigabit and superfast broadband, and how good the mobile signal is, in every council area we cover' + (when ? ", from Ofcom's figures for " + esc(when) : "") + ".</p>";
  h += '<div data-ae-bb-tool></div>';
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
  h += "<p><b>4G indoors, all networks</b> is the share of homes and businesses where all four mobile networks give a good 4G signal inside. <b>5G outdoors</b> is where at least one network gives 5G outside. Signal varies street by street, so check an address with <a href=\"https://checker.ofcom.org.uk/\">Ofcom's broadband and mobile checker</a> before you move.</p></div>";
  h += '<p class="tp-src">Whole council areas. Source: Ofcom Connected Nations' + (when ? ", coverage at " + esc(when) : "") + ' (<a href="' + esc(c.url) + '">data downloads</a>); broadband figures are for homes, mobile figures for all premises. Open Government Licence.</p>';
  return h;
}

// ---------- GPs and dentists (site-data/area/nhs.json; each town's centre as on its area page) ----------
export async function nhsTowns(env, fetchImpl) {
  const [idx, data] = await Promise.all([dataJson(env, "reports/index.json", fetchImpl), dataJson(env, "area/nhs.json", fetchImpl)]);
  if (!idx || !data || !Array.isArray(data.g)) return null;
  const towns = (idx.towns || []).filter((t) => !t.county).sort((a, b) => (a.name < b.name ? -1 : 1));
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

// ---------- Census 2021 (site-data/area/census.json) ----------
const pc0 = (x) => (x === undefined || x === null ? "" : Math.round(x) + "%");
function cgTable(cols, rows, eng, c, cp) {
  let h = '<div class="tp-scroll"><table class="tp-tb tp-cg rs-x" style="--c:' + c + ";--cp:" + cp + '"><thead><tr><th>' + esc(cols[0]) + "</th>" + cols.slice(1).map((c) => "<th>" + esc(c[0]) + "</th>").join("") + "</tr></thead><tbody>";
  const tr = (name, v, cls) => "<tr" + (cls ? ' class="' + cls + '"' : "") + "><td>" + name + "</td>" + cols.slice(1).map(([l, f]) => '<td data-l="' + esc(l) + '">' + f(v) + "</td>").join("") + "</tr>";
  h += rows.map((r) => tr(r.label, r.v)).join("") + (eng ? tr("England", eng, "tp-eng") : "");
  return h + "</tbody></table></div>";
}

function censusMain(c) {
  const towns = Object.entries(c.towns || {}).map(([slug, v]) => ({ slug, v })).sort((a, b) => (a.v.bua < b.v.bua ? -1 : 1));
  const name = (t) => t.v.name || t.v.bua;
  towns.sort((a, b) => (name(a) < name(b) ? -1 : 1));
  const e = c.eng;
  const old = towns.slice().sort((a, b) => b.v.med - a.v.med), deg = towns.slice().sort((a, b) => b.v.deg - a.v.deg);
  const own = towns.slice().sort((a, b) => (b.v.ten.out + b.v.ten.mort) - (a.v.ten.out + a.v.ten.mort));
  let h = '<p class="lede">Who lives in each main town we cover, from the 2021 Census: how many people, their age, the homes they live in, whether they own or rent, and how people get to work.</p>';
  h += "<p>Oldest: <b>" + esc(name(old[0])) + "</b> (median age " + old[0].v.med + "). Youngest: <b>" + esc(name(old[old.length - 1])) + "</b> (" + old[old.length - 1].v.med + "). Most people with a degree-level qualification: <b>" + esc(name(deg[0])) + "</b> (" + pc0(deg[0].v.deg) + "). Most homeowners: <b>" + esc(name(own[0])) + "</b> (" + pc0(own[0].v.ten.out + own[0].v.ten.mort) + " of households). England's median age is " + e.med + ".</p>";
  h += '<nav class="tp-jump" aria-label="Jump to a table"><a href="#people">People</a><a href="#homes">Homes</a><a href="#owning">Owning and renting</a><a href="#work">Getting to work</a></nav>';
  const rows = towns.map((t) => ({ label: '<a href="/house-prices/' + esc(t.slug) + '">' + esc(name(t)) + "</a>", v: t.v }));
  h += '<section class="tp-town" id="people"><h2>People</h2>' + cgTable(["Town", ["People", (v) => (v.pop ? n0(v.pop) : "\u2013")], ["Median age", (v) => String(v.med)], ["Under 15", (v) => pc0(v.age && v.age.u15)], ["65 and over", (v) => pc0(v.age && v.age.o65)], ["Degree-level", (v) => pc0(v.deg)], ["In work", (v) => pc0(v.emp)]], rows, e, 3, 3) + "</section>";
  h += '<section class="tp-town" id="homes"><h2>Homes by type</h2>' + cgTable(["Town", ["Detached", (v) => pc0(v.homes.det)], ["Semi-detached", (v) => pc0(v.homes.semi)], ["Terraced", (v) => pc0(v.homes.ter)], ["Flat or maisonette", (v) => pc0(v.homes.flat)]], rows, e, 4, 2) + "</section>";
  h += '<section class="tp-town" id="owning"><h2>Owning and renting</h2>' + cgTable(["Town", ["Own outright", (v) => pc0(v.ten.out)], ["Own with a mortgage", (v) => pc0(v.ten.mort)], ["Rent privately", (v) => pc0(v.ten.priv)], ["Social rent", (v) => pc0(v.ten.soc)]], rows, e, 4, 2) + "</section>";
  const work = [];
  for (const [county, names] of AIR_COUNCILS) for (const n of names) { const w = Object.values(c.work || {}).find((x) => x.n === n); if (w) work.push({ label: esc(w.n) + " <small>" + esc(county) + "</small>", v: w }); }
  if (work.length) {
    h += '<section class="tp-town" id="work"><h2>Getting to work, by council</h2><p>How working people usually travelled to work. Census day was in March 2021, during lockdown, so more people than usual worked from home.</p>';
    h += cgTable(["Council", ["Drove", (v) => pc0(v.car)], ["Passenger", (v) => pc0(v.pass)], ["From home", (v) => pc0(v.home)], ["Walked", (v) => pc0(v.walk)], ["Bus", (v) => pc0(v.bus)], ["Train, metro or tram", (v) => pc0(v.train + v.tram)], ["Cycled", (v) => pc0(v.cycle)]], work, (c.work || {}).E92000001, 4, 4) + "</section>";
  }
  h += '<div class="tp-note"><h3>About these figures</h3><p>Town figures are for each town\'s built-up area, the continuous area of buildings that ONS maps from satellite images, so they can differ from council totals. England figures for people and homes are for all of England\'s towns and cities; the median age and travel to work are for the whole of England. Degree-level means a level 4 qualification or above. In work is the share of people aged 16 and over.</p></div>';
  h += '<p class="tp-src">Source: Office for National Statistics, Census 2021: "Towns and cities, characteristics of built-up areas" and travel to work (TS061, via Nomis). Open Government Licence. The next census is due in 2031.</p>';
  return h;
}

// ---------- Council tax ----------
const gbp = (v) => "£" + n0(Math.round(v));
function ctaxMain(c) {
  const rows = [];
  for (const [county, names] of AIR_COUNCILS) for (const n of names) if (c.la[n]) rows.push({ county, n, b: c.la[n].b, prev: c.la[n].prev });
  const byD = rows.slice().sort((a, b) => a.b[3] - b.b[3]);
  const lo = byD[0], hi = byD[byD.length - 1];
  const chg = (d, p) => { if (!p) return ""; const x = Math.round((d / p - 1) * 1000) / 10; return x === 0 ? "no change" : (x > 0 ? "up " : "down ") + Math.abs(x).toFixed(1) + "%"; };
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
  h += '<div class="tp-note"><h3>Which band is a home in?</h3><p>Bands in England are based on what a home would have sold for on 1 April 1991, from A (up to £40,000) to H (over £320,000). You can check any home\'s band on <a href="https://www.gov.uk/council-tax-bands">GOV.UK</a>, and each street page on our site shows its council\'s charges, with the bands for the homes on that street where we have them. Find a street from its <a href="/market-reports">town report</a>.</p>';
  h += "<p>A home's actual bill can differ a little, because parish charges vary within a council area, and discounts such as the 25% single person discount bring it down.</p></div>";
  h += '<p class="tp-src">Average area council tax by band, including parish precepts. Source: Ministry of Housing, Communities and Local Government, <a href="' + esc(c.src) + '">Council Tax levels set by local authorities in England ' + esc(c.year) + "</a>, Table 9; changes compare with the year before. Open Government Licence.</p>";
  return h;
}

// ---------- Mortgage rates ----------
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
    const f2 = by("IUMBV34"), f5 = by("IUMBV42"), f2s = by("IUM2WTL"), sv = by("IUMTLMV");
    const rows = last("IUMBV42").map((x) => x[0].slice(0, 7)).reverse();
    const v = (m, x) => (x[m] != null ? pct(x[m]) : "");
    h += '<h2>The last 12 months</h2><div class="tp-scroll"><table class="tp-tb tp-cmp"><thead><tr><th>Month</th><th>2-year fixed</th><th>5-year fixed</th><th>2-year, 5% deposit</th><th>Standard variable</th></tr></thead><tbody>' +
      rows.map((m) => "<tr><td>" + esc(monthYear(m + "-01")) + "</td><td>" + v(m, f2) + "</td><td>" + v(m, f5) + "</td><td>" + v(m, f2s) + "</td><td>" + v(m, sv) + "</td></tr>").join("") + "</tbody></table></div>";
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

// ---------- Commercial rents ----------
function comRentsMain(v) {
  let h = '<p class="lede">Typical asking rents for offices, shops and industrial units near the centre of the main towns we cover, in pounds per square foot a year. Useful whether you are buying a commercial property to let, or checking what a tenant might pay.</p>';
  const rows = (v && v.rows) || [];
  if (rows.length) {
    const cell = (x) => (x ? "£" + x.toFixed(2) : "<span class=\"tp-na\">Too few adverts</span>");
    h += "<h2>Asking rents" + (v.month ? ", " + esc(monthYear(v.month + "-01")) : "") + '</h2><div class="tp-scroll"><table class="tp-tb tp-cmp"><thead><tr><th>Town</th><th>Offices</th><th>Retail</th><th>Industrial</th></tr></thead><tbody>' +
      rows.map((r) => "<tr><td>" + esc(r.town) + "</td><td>" + cell(r.offices) + "</td><td>" + cell(r.retail) + "</td><td>" + cell(r.industrial) + "</td></tr>").join("") + "</tbody></table></div>";
    h += '<p class="tp-src">Average quoting rents from current adverts near each town centre, per square foot a year, before service charges and business rates. A figure needs at least five adverts. Refreshed monthly.</p>';
  } else {
    h += "<p>The latest figures are being gathered. Please check back shortly.</p>";
  }
  h += '<div class="tp-note"><h3>Selling or buying commercial property?</h3><p>See <a href="/commercial">commercial property for sale</a>, how we <a href="/how-we-market-commercial">market commercial property</a>, or <a href="/auctions/commercial">sell commercial property at auction</a>.</p></div>';
  return h;
}

// Planning applications near a postcode: the tool itself is drawn by the page script (part "planapps").
function planMain() {
  let h = '<p class="lede">See the planning applications made near any home in Staffordshire and the Midlands over the last two years, and what the council decided. Type a postcode to see the ten nearest within a quarter of a mile.</p>';
  h += '<div data-ae-plan-tool><noscript><p>This tool needs JavaScript. You can also search your council\'s planning website.</p></noscript></div>';
  h += '<h2>Why check planning applications nearby?</h2>';
  h += '<p><b>Buying?</b> A plan for new homes, a shop or a big extension next door can change a street. It is worth knowing before you make an offer, and your solicitor\'s local search usually covers only the home you are buying, not the plans next door.</p>';
  h += '<p><b>Selling or improving?</b> What your neighbours were allowed to build is a good guide to what the council might accept from you. If similar extensions were approved on your street, buyers will see the same potential in your home.</p>';
  h += '<h2>What the results show</h2>';
  h += '<p>For each application: what was asked for, the address, when it was made, whether the council approved or refused it (or is still deciding), how far away it is, and a link to the full application on the council\'s planning website, where you can read the drawings and any comments.</p>';
  h += '<h2>Do I need planning permission?</h2>';
  h += '<p>Many smaller changes to a house, such as some single-storey rear extensions, loft conversions and porches, can be built without a planning application under what are called permitted development rights. Those rights are narrower in conservation areas and where the council has an Article 4 direction, and flats and maisonettes do not have them. The government\'s <a href="https://www.planningportal.co.uk/permission" target="_blank" rel="noopener">Planning Portal</a> explains what needs permission. If in doubt, ask your council before you start.</p>';
  h += '<p>Each of our <a href="/market-reports">street pages</a> also shows conservation areas, listed buildings and Article 4 directions for that street.</p>';
  h += '<p class="tp-src">Applications come from councils\' planning registers and can take a few weeks to appear. Distances are in a straight line from the middle of the postcode. Always check the council\'s own website before you rely on an application.</p>';
  return h;
}

// ---------- The pages ----------
export const TOPICS = [
  { slug: "schools", name: "Schools and Ofsted results", blurb: "Every state secondary school in each town with its latest Ofsted result, and the primary schools on request.",
    title: "Schools and Ofsted Results in Staffordshire and the Midlands", h1: "Schools and Ofsted results",
    desc: "State secondary and primary schools in 24 towns across Staffordshire and the Midlands, with each school's latest Ofsted result. Updated monthly." },
  { slug: "gps-and-dentists", part: "nhs", name: "GPs and dentists", blurb: "The nearest GP practices and NHS dentists to each town centre, and how many are within two miles.",
    title: "GPs and Dentists in Staffordshire and the Midlands", h1: "GPs and NHS dentists by town",
    desc: "The nearest GP practices and NHS dental practices to the centre of 24 towns across Staffordshire and the Midlands, with distances. NHS data, updated monthly." },
  { slug: "stations", name: "Train and tram stations", blurb: "The nearest train stations and tram stops to each town centre, with distances.",
    title: "Train Stations Near Towns in Staffordshire and the Midlands", h1: "Train and tram stations by town",
    desc: "The nearest train stations and West Midlands Metro tram stops to the centre of 24 towns in Staffordshire and the Midlands, with distances." },
  { slug: "crime", name: "Crime by town", blurb: "Crimes recorded near each town centre, against a year earlier, and the most common types.",
    title: "Crime by Town in Staffordshire and the Midlands | Assured Estates", h1: "Crime by town",
    desc: "Crimes recorded by police within a mile of 24 town centres in Staffordshire and the Midlands, compared with a year earlier. Updated monthly." },
  { slug: "census", part: "census", name: "Who lives here: Census 2021", blurb: "People, age, homes, owning and renting, and how people get to work, for each town.",
    title: "Census 2021 Town Profiles for Staffordshire and the Midlands", h1: "Who lives here: Census 2021 town profiles",
    desc: "Population, median age, homes by type, owning and renting, qualifications and travel to work for 24 towns across Staffordshire and the Midlands. ONS Census 2021." },
  { slug: "council-tax", name: "Council tax by council", blurb: "This year's council tax for every band, A to H, in each council area we cover.",
    title: "Council Tax Bands and Charges in Staffordshire and the Midlands", h1: "Council tax by council area",
    desc: "This year's council tax for every band, A to H, in 29 council areas across Staffordshire, the West Midlands, Warwickshire, Worcestershire and Shropshire." },
  { slug: "air-quality", name: "Air quality", blurb: "Fine-particle pollution for every council area we cover, against England.",
    title: "Air Quality by Council in Staffordshire and the Midlands", h1: "Air quality by council area",
    desc: "Fine-particle pollution (PM2.5) for 29 council areas across Staffordshire, the West Midlands, Warwickshire, Worcestershire and Shropshire." },
  { slug: "broadband-and-mobile", part: "connect", name: "Broadband and mobile signal", blurb: "Full fibre, gigabit and superfast broadband, and 4G and 5G signal, in each council area we cover.",
    title: "Broadband and Mobile Signal in Staffordshire and the Midlands", h1: "Broadband and mobile signal by council area",
    desc: "How many homes can get full fibre, gigabit and superfast broadband, and 4G and 5G signal, in 29 council areas across Staffordshire and the Midlands. Ofcom figures." },
  { slug: "planning-applications", part: "planapps", name: "Planning applications near you", blurb: "The ten nearest planning applications to any postcode we cover, from the last two years, and what the council decided.",
    title: "Planning Applications Near Me: Staffordshire and the Midlands", h1: "Planning applications near you",
    desc: "Type a postcode to see the nearest planning applications from the last two years, what was asked for and what the council decided, across Staffordshire and the Midlands." },
  { slug: "mortgage-rates", name: "Mortgage rates today", blurb: "The Bank of England base rate and typical fixed and variable mortgage rates.",
    title: "Mortgage Rates Today and the Bank of England Base Rate", h1: "Mortgage rates today",
    desc: "The Bank of England base rate and typical 2-year, 3-year and 5-year fixed mortgage rates across lenders, updated automatically." },
  { slug: "commercial-rents", name: "Commercial rents", blurb: "Typical asking rents for offices, shops and industrial units in eight towns.",
    title: "Commercial Rents in Birmingham and the Midlands | Assured Estates", h1: "Commercial rents by town",
    desc: "Typical asking rents per square foot for offices, retail and industrial units in Birmingham, Coventry, Wolverhampton, Stoke-on-Trent and more." },
];

// A topic with a "part" only shows once that part is in AD_ON (the same switch as the rest of the data service).
export function shownTopics(env) {
  const on = String((env && env.AD_ON) || "").split(",").map((x) => x.trim());
  return TOPICS.filter((t) => !t.part || on.includes(t.part));
}

function jump(towns) {
  return '<nav class="tp-jump" aria-label="Jump to a town">' + towns.map((t) => '<a href="#' + esc(t.slug) + '">' + esc(t.name) + "</a>").join("") + "</nav>";
}

const STYLE = `<style>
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

const HUB_STYLE = `<style>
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
  return '<aside class="side"><div class="box"><h3>Thinking of moving?</h3><p>Book a free valuation visit. We send a written valuation within 72 hours, for estate agency and auction.</p><a class="btn block" href="/book-a-valuation">Book a valuation</a></div>' +
    '<div class="box"><h3>Talk to us</h3><p>Call <a href="tel:+441218150208">0121 815 0208</a> or message us on <a href="https://wa.me/441218150208">WhatsApp</a>.</p></div>' +
    (current ? '<div class="box tp-side"><h3>More local facts</h3><ul><li><a href="' + TOPIC_ROOT + '">All local facts</a></li>' + others.map((t) => '<li><a href="' + TOPIC_ROOT + "/" + t.slug + '">' + esc(t.name) + "</a></li>").join("") + '<li><a href="/market-reports">House prices by town</a></li></ul></div>' : "") + "</aside>";
}

function shell(crumbs, h1, body, current, topics = TOPICS, top = "") {
  const cr = '<a href="/">Home</a>' + crumbs.map(([n, p], i) => "<span>/</span>" + (i < crumbs.length - 1 ? '<a href="' + p + '">' + esc(n) + "</a>" : esc(n))).join("");
  // The hub uses the full width (no side column), so its cards can sit three to a row; it ends with its own call to action.
  if (top) return '<main tabindex="-1" id="po2-main"><div class="wrap"> <div class="crumbs">' + cr + "</div> " + top + '<article class="tp tpx">' + body + HUB_CTA_BAND + "</article></div>" + STYLE + HUB_STYLE + "</main>";
  return '<main tabindex="-1" id="po2-main"><div class="wrap"> <div class="crumbs">' + cr + '</div> <div class="layout"><article class="tp">' + (h1 ? "<h1>" + esc(h1) + "</h1>" : "") + body + "</article> " + side(current, topics) + "</div></div>" + STYLE + "</main>";
}

// ---------- The hub page (/local-data) ----------
// Made more visual on 26 Dec 2026 (Thanby: "make the local area facts page more engaging to look at"): a dark photo
// band with the headline numbers, then the topics grouped by theme, each card led by one real figure from the data and
// a small chart. Every figure is worked out from the same files as the topic pages; a card without data just shows
// its description, so a missing file never breaks the page.
const HUB_THEMES = [
  { id: "schools-and-health", name: "Schools and health", sub: "Where the children would go to school, and the nearest doctors and dentists.", slugs: ["schools", "gps-and-dentists"] },
  { id: "getting-around", name: "Getting around and staying connected", sub: "Trains and trams for the commute, and the broadband and signal for working from home.", slugs: ["stations", "broadband-and-mobile"] },
  { id: "safety-and-environment", name: "Safety and environment", sub: "Crime near each town centre and the air you would breathe.", slugs: ["crime", "air-quality"] },
  { id: "money", name: "Money and running costs", sub: "What a home costs to buy, borrow for and run.", slugs: ["council-tax", "mortgage-rates", "house-prices"] },
  { id: "people-and-plans", name: "People, plans and business", sub: "Who lives here, what is being built nearby, and what shops and offices rent for.", slugs: ["census", "planning-applications", "commercial-rents"] },
];
const HUB_CTA = { schools: "See every school", "gps-and-dentists": "Find a GP or dentist", stations: "See the stations", crime: "Compare the towns", "air-quality": "See every council", "broadband-and-mobile": "Check broadband", "council-tax": "See every band", "mortgage-rates": "See today's rates", "house-prices": "See house prices", census: "Meet the towns", "planning-applications": "Check a postcode", "commercial-rents": "See the rents" };
const HUB_CTA_BAND = '<section class="tpx-cta"><div><h2>Thinking of moving?</h2><p>Get a free valuation by video call, a home visit or an instant estimate. We send a written valuation within 72 hours, for estate agency and auction.</p></div><div class="tpx-cta-b"><a class="tpx-go" href="/valuation">Get a free valuation</a><a class="tpx-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="tpx-wa" href="https://wa.me/441218150208">WhatsApp us</a></div></section>';
const HUB_PHOTO = "https://images.unsplash.com/photo-1776163656904-d71d1d6aea61";
const HOUSE_PRICES = { slug: "house-prices", href: "/market-reports", name: "House prices", blurb: "Sold prices, trends and the busiest streets for every town and postcode we cover. Each street page also shows energy ratings, flood risk, council tax and planning nearby." };

const bar = (label, v, max, val, cls) => '<div class="tpx-b' + (cls ? " " + cls : "") + '"><span>' + esc(label) + '</span><i><s style="width:' + Math.max(3, Math.min(100, Math.round(v / max * 100))) + '%"></s></i><b>' + esc(val) + "</b></div>";

// Works out each card's headline figure ({ big, small, viz }) and the numbers in the top band.
export function hubFigures(d) {
  const f = {}, top = [];
  const { sch, towns, rates, ct, census, connect, air } = d;
  if (sch && sch.towns) {
    const pri = sch.total ? sch.total.primary : sch.towns.reduce((n, t) => n + t.count.primary, 0);
    const sec = sch.total ? sch.total.secondary : sch.towns.reduce((n, t) => n + t.count.secondary, 0);
    const all = pri + sec;
    f.schools = { big: n0(all), small: "state schools in " + sch.towns.length + " towns",
      viz: '<div class="tpx-split" role="img" aria-label="' + n0(pri) + " primary and " + n0(sec) + ' secondary"><s style="width:' + Math.round(pri / all * 100) + '%"></s></div><p class="tpx-key"><span class="a"></span>' + n0(pri) + ' primary <span class="b"></span>' + n0(sec) + " secondary</p>" };
    top.push([n0(all), "state schools with their Ofsted results"]);
  }
  if (towns && towns.towns && towns.towns.length) {
    top.push([String(towns.towns.length), "towns compared side by side"]);
    f["gps-and-dentists"] = { big: "2 miles", small: "GPs and NHS dentists near each of " + towns.towns.length + " town centres" };
    const st = towns.towns.filter((t) => t.railN != null).sort((a, b) => b.railN - a.railN);
    if (st.length) {
      const max = st[0].railN;
      f.stations = { big: String(max), small: "train stations within 4 miles of " + st[0].name + " centre",
        viz: '<div class="tpx-bars">' + st.slice(0, 4).map((t) => bar(t.name, t.railN, max, String(t.railN))).join("") + "</div>" };
    }
    const cats = {}; let n = 0, prev = 0, has = 0;
    for (const t of towns.towns) if (t.crime) { has++; n += t.crime.n; prev += t.crime.prev || 0; for (const [c, k] of t.crime.cats || []) cats[c] = (cats[c] || 0) + k; }
    if (has) {
      const top3 = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 3), tot = Object.values(cats).reduce((a, b) => a + b, 0) || 1;
      f.crime = { big: "1 mile", small: "around " + has + " town centres, against a year earlier",
        viz: '<p class="tpx-cap">Most common across all the towns</p><div class="tpx-bars">' + top3.map(([c, k]) => bar(c, k, top3[0][1], Math.round(k / tot * 100) + "%")).join("") + "</div>" };
    }
  }
  if (ct && ct.la) {
    const rows = [];
    for (const [, names] of AIR_COUNCILS) for (const nm of names) if (ct.la[nm]) rows.push({ n: nm, d: ct.la[nm].b[3] });
    rows.sort((a, b) => a.d - b.d);
    if (rows.length) {
      const lo = rows[0], hi = rows[rows.length - 1];
      f["council-tax"] = { big: gbp(lo.d), small: "lowest Band D bill, in " + lo.n + ", " + ct.year,
        viz: '<div class="tpx-range"><i></i><span class="l">' + esc(gbp(lo.d)) + "<small>" + esc(lo.n) + '</small></span><span class="h">' + esc(gbp(hi.d)) + "<small>" + esc(hi.n) + "</small></span></div>" };
      top.push([String(Object.keys(ct.la).length), "council areas, every band A to H"]);
    }
  }
  if (rates && rates.bank) {
    const fx = [["2-year fixed", rates.fix2], ["5-year fixed", rates.fix5]].filter(([, x]) => x && isFinite(x.rate));
    f["mortgage-rates"] = { big: pct(rates.bank.rate), small: "Bank of England base rate",
      viz: fx.length ? '<ul class="tpx-mini">' + fx.map(([l, x]) => "<li><span>Typical " + l + "</span><b>" + pct(x.rate) + "</b></li>").join("") + "</ul>" : "" };
    top.push([pct(rates.bank.rate), "Bank of England base rate today"]);
  }
  if (connect && connect.la && connect.england) {
    const rows = [];
    for (const [, names] of AIR_COUNCILS) for (const nm of names) { const v = Object.values(connect.la).find((x) => x.n === nm); if (v && isFinite(v.ff)) rows.push(v); }
    rows.sort((a, b) => b.ff - a.ff);
    if (rows.length) f["broadband-and-mobile"] = { big: pcs(rows[0].ff), small: "of homes can get full fibre in " + rows[0].n + ", our best connected council",
      viz: '<div class="tpx-bars">' + bar(rows[0].n, rows[0].ff, 100, pcs(rows[0].ff)) + bar("England", connect.england.ff, 100, pcs(connect.england.ff), "ref") + "</div>" };
  }
  if (air && air.la && air.england) {
    const byName = {}; for (const v of Object.values(air.la)) byName[v.n] = v;
    const vals = []; for (const [, names] of AIR_COUNCILS) for (const nm of names) if (byName[nm] && isFinite(byName[nm].v)) vals.push(byName[nm].v);
    const eng = air.england.v, below = vals.filter((v) => Math.round((v - eng) * 10) / 10 <= -0.2).length;
    if (vals.length) f["air-quality"] = { big: below + " of " + vals.length, small: "council areas have cleaner air than England as a whole",
      viz: '<div class="tpx-dots" role="img" aria-label="' + below + " of " + vals.length + ' council areas">' + vals.map((v, i) => "<i" + (i < below ? ' class="on"' : "") + "></i>").join("") + "</div>" };
  }
  if (census && census.towns && census.eng) {
    const ts = Object.values(census.towns).filter((t) => t.ten).map((t) => ({ n: t.name || t.bua, own: t.ten.out + t.ten.mort })).sort((a, b) => b.own - a.own);
    const e = census.eng.ten ? census.eng.ten.out + census.eng.ten.mort : null;
    if (ts.length) f.census = { big: Math.round(ts[0].own) + "%", small: "of households own their home in " + ts[0].n + ", the highest of our towns",
      viz: '<div class="tpx-bars">' + bar(ts[0].n, ts[0].own, 100, Math.round(ts[0].own) + "%") + (e ? bar("England", e, 100, Math.round(e) + "%", "ref") : "") + "</div>" };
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
  return '<section class="tpx-hero" aria-labelledby="tpx-h1"><img src="' + HUB_PHOTO + '?w=1600&h=640&q=60&auto=format&fit=crop" srcset="' + HUB_PHOTO + "?w=900&h=700&q=60&auto=format&fit=crop 900w, " + HUB_PHOTO + '?w=1600&h=640&q=60&auto=format&fit=crop 1600w" sizes="100vw" alt="" width="1600" height="640" fetchpriority="high">' +
    '<div class="tpx-in"><p class="tpx-eye">Staffordshire and the Midlands</p><h1 id="tpx-h1">Local area facts</h1><p class="tpx-sub">Schools, stations, crime, broadband, council tax and more for every town we cover. Taken from official figures and kept up to date automatically.</p>' +
    (top.length ? '<ul class="tpx-nums">' + top.map(([b, s]) => "<li><b>" + esc(b) + "</b><span>" + esc(s) + "</span></li>").join("") + "</ul>" : "") +
    '<nav class="tpx-jump" aria-label="Jump to a theme">' + themes.map((th) => '<a href="#' + th.id + '">' + esc(th.name) + "</a>").join("") + "</nav></div></section>";
}

function hubMain(facts, topics = TOPICS, figs = { f: {}, top: [] }) {
  const by = {}; for (const t of topics) by[t.slug] = t;
  by["house-prices"] = HOUSE_PRICES;
  // Old one-line facts stay as the card's caption when there is no richer figure.
  const fig = (slug) => figs.f[slug] || (facts[slug] ? { big: "", small: facts[slug] } : null);
  let h = '<p class="lede">Pick a theme below, or start with a postcode to see flood risk, schools and crime for one street.</p>';
  let i = 0;
  for (const th of HUB_THEMES) {
    const cards = th.slugs.filter((s) => by[s]);
    if (!cards.length) continue;
    i++;
    h += '<section class="tpx-theme" id="' + th.id + '"><div class="tpx-th"><span>' + String(i).padStart(2, "0") + "</span><div><h2>" + esc(th.name) + "</h2><p>" + esc(th.sub) + '</p></div></div><div class="tpx-grid' + (cards.length === 2 ? " n2" : "") + '">' + cards.map((s) => hubCard(by[s], fig(s))).join("") + "</div></section>";
  }
  // Any topic not placed in a theme still gets a card.
  const placed = new Set(HUB_THEMES.flatMap((th) => th.slugs));
  const rest = topics.filter((t) => !placed.has(t.slug));
  if (rest.length) h += '<section class="tpx-theme"><div class="tpx-grid">' + rest.map((t) => hubCard(t, fig(t.slug))).join("") + "</div></section>";
  return h;
}

// Builds one page's HTML. Returns { status, html } or null when the path is not a topic page.
export async function topicPage(env, ctx, path, fetchImpl) {
  const slug = path === TOPIC_ROOT ? "" : path.slice(TOPIC_ROOT.length + 1);
  const topic = shownTopics(env).find((t) => t.slug === slug);
  if (slug && !topic) return null;
  let body = "", crumbs, title, desc, h1, figs = null, hubTopHtml = "";
  if (!slug) {
    const [sch, towns, rates, ct, census, connect, air] = await Promise.all([dataJson(env, "topics/schools.json", fetchImpl), dataJson(env, "topics/towns.json", fetchImpl), getRates(env, ctx), dataJson(env, "topics/ctax.json", fetchImpl), dataJson(env, "area/census.json", fetchImpl), dataJson(env, "area/connect.json", fetchImpl), dataJson(env, "area/air.json", fetchImpl)]);
    const facts = {};
    if (sch) { let n = 0; for (const t of sch.towns) n += t.count.secondary + t.count.primary; if (sch.total) n = sch.total.secondary + sch.total.primary; facts.schools = n0(n) + " schools in " + sch.towns.length + " towns"; }
    if (towns) facts.stations = towns.towns.length + " towns";
    if (rates && rates.bank) facts["mortgage-rates"] = "Base rate " + pct(rates.bank.rate);
    if (ct && ct.la) facts["council-tax"] = Object.keys(ct.la).length + " council areas, " + ct.year;
    facts["air-quality"] = AIR_COUNCILS.reduce((n, c) => n + c[1].length, 0) + " council areas";
    title = "Local Area Facts for Staffordshire and the Midlands";
    desc = "Schools and Ofsted results, stations, crime, council tax, air quality, mortgage rates and commercial rents for the towns we cover across Staffordshire and the Midlands.";
    h1 = "Local area facts";
    crumbs = [["Local area facts", TOPIC_ROOT]];
    facts["broadband-and-mobile"] = "29 council areas";
    facts["planning-applications"] = "Any postcode we cover";
    if (towns) { facts["gps-and-dentists"] = towns.towns.length + " towns"; facts.census = towns.towns.length + " towns"; }
    const shown = shownTopics(env), on = new Set(shown.map((t) => t.slug));
    figs = hubFigures({ sch, towns, rates, ct, census: on.has("census") ? census : null, connect: on.has("broadband-and-mobile") ? connect : null, air });
    body = hubMain(facts, shown, figs);
    hubTopHtml = hubTop(figs.top, HUB_THEMES.filter((th) => th.slugs.some((s2) => s2 === "house-prices" || on.has(s2))));
  } else {
    title = topic.title; desc = topic.desc; h1 = topic.h1;
    crumbs = [["Local area facts", TOPIC_ROOT], [topic.name, TOPIC_ROOT + "/" + slug]];
    if (slug === "schools") { const d = await dataJson(env, "topics/schools.json", fetchImpl); if (!d) return { status: 503 }; body = schoolsMain(d); }
    else if (slug === "stations") { const d = await dataJson(env, "topics/towns.json", fetchImpl); if (!d) return { status: 503 }; body = stationsMain(d); }
    else if (slug === "crime") { const d = await dataJson(env, "topics/towns.json", fetchImpl); if (!d) return { status: 503 }; body = crimeMain(d); }
    else if (slug === "council-tax") { const d = await dataJson(env, "topics/ctax.json", fetchImpl); if (!d || !d.la) return { status: 503 }; body = ctaxMain(d); }
    else if (slug === "broadband-and-mobile") { const d = await dataJson(env, "area/connect.json", fetchImpl); if (!d || !d.la || !d.england) return { status: 503 }; body = connectMain(d); }
    else if (slug === "air-quality") { const d = await dataJson(env, "area/air.json", fetchImpl); if (!d || !d.england) return { status: 503 }; body = airMain(d); }
    else if (slug === "mortgage-rates") { const [r, boe] = await Promise.all([getRates(env, ctx), dataJson(env, "rates/boe.json", fetchImpl)]); if (!r) return { status: 503 }; body = mortgageMain(r, boe); }
    else if (slug === "gps-and-dentists") { const d = await nhsTowns(env, fetchImpl); if (!d || !d.towns.length) return { status: 503 }; body = nhsMain(d); }
    else if (slug === "census") { const d = await dataJson(env, "area/census.json", fetchImpl); if (!d || !d.towns || !d.eng) return { status: 503 }; body = censusMain(d); }
    else if (slug === "commercial-rents") { body = comRentsMain(await commercialRents(env, fetchImpl)); }
    else if (slug === "planning-applications") { body = planMain(); }
  }
  return { status: 200, title, desc, crumbs, main: shell(crumbs, slug ? h1 : "", body, slug, shownTopics(env), hubTopHtml), path };
}

export function sitemapXml(built, topics = TOPICS) {
  const lm = built ? "<lastmod>" + built + "</lastmod>" : "";
  const urls = [TOPIC_ROOT].concat(topics.map((t) => TOPIC_ROOT + "/" + t.slug));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map((u) => "<url><loc>" + SITE_URL + u + "</loc>" + lm + "</url>").join("\n") + "\n</urlset>\n";
}

// For previews and tests.
export const _mains = { hubFigures, hubTop, planMain, nhsMain, censusMain, connectMain, ctaxMain, schoolsMain, stationsMain, crimeMain, airMain, mortgageMain, comRentsMain, hubMain, shell };

// The request handler for /local-data and everything under it.
export async function topicRoute(request, env, ctx, path, fetchImpl) {
  if (path === TOPIC_ROOT + "/sitemap.xml") {
    const d = await dataJson(env, "topics/towns.json", fetchImpl);
    return new Response(sitemapXml(d && d.built, shownTopics(env)), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
  }
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request(SITE_URL + "/ae-data/page-cache/" + PAGE_CACHE_V + path);
  if (cache) { const hit = await cache.match(key); if (hit) return hit; }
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
