// Market report pages: pure page builders. No network and no Worker globals here, so the same code runs in the
// Worker (src/index.js), in the local preview (dev/build.mjs) and in the tests (test/render.test.mjs).
//
// Pages:   /market-reports                 the hub (every report, one table and one list)
//          /house-prices/<town>            20 town and county reports (stoke-on-trent, staffordshire, ...)
//          /house-prices/<district>        153 postcode reports (st4, b13, cv34, ...)
// Figures: site-data/reports/*.json, written by tools/sold-prices/reports.py from HM Land Registry Price Paid Data.

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export const gbp = (n) => "\u00a3" + num(n);
const gbpK = (n) => (n >= 999500 ? "\u00a3" + (n / 1e6).toFixed(2).replace(/0$/, "") + "m" : "\u00a3" + Math.round(n / 1000) + "k");
const monthOf = (ymd) => MONTHS[Math.floor(ymd / 100) % 100 - 1] + " " + Math.floor(ymd / 10000);          // 20261030 -> October 2026
const monthShort = (ymd) => MONTHS[Math.floor(ymd / 100) % 100 - 1].slice(0, 3) + " " + Math.floor(ymd / 10000);
const builtMonth = (iso) => MONTHS[+iso.slice(5, 7) - 1] + " " + iso.slice(0, 4);                             // 2026-12-20 -> December 2026
const pctAbs = (c) => Math.abs(c).toFixed(1) + "%";
const pctSigned = (c) => (c == null ? "\u2013" : c === 0 ? "0.0%" : (c > 0 ? "+" : "\u2212") + pctAbs(c));
const pctWords = (c) => (c == null ? "" : c === 0 ? "level with" : (c > 0 ? "up " : "down ") + pctAbs(c) + " on");
const pctCls = (c) => (c == null || c === 0 ? "" : c > 0 ? "rp-up" : "rp-dn");
const TYPE = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" };
const TYPE_PL = { D: "Detached homes", S: "Semi-detached homes", T: "Terraced homes", F: "Flats" };
const TYPE_A = { D: "a detached house", S: "a semi-detached house", T: "a terraced house", F: "a flat" };
const dNum = (d) => +d.replace(/^[A-Z]+/, "");
const dSort = (a, b) => a.d.replace(/\d+/, "").localeCompare(b.d.replace(/\d+/, "")) || dNum(a.d) - dNum(b.d);
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const townUrl = (slug) => "/house-prices/" + slug;
const distUrl = (d) => "/house-prices/" + d.toLowerCase();
const clip = (s, max) => (s.length <= max ? s : s.slice(0, s.lastIndexOf(" ", max - 1)).replace(/[,.;:]$/, "") + "\u2026");

// ---------- styles (own "rp-" names; colours come from the site's own variables so a restyle carries over) ----------
export const CSS = `<style id="rp-css">
.rp [hidden]{display:none!important}
.rp-up{color:#1E6B3A;font-weight:700}.rp-dn{color:#A3321F;font-weight:700}
.rp-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:20px 0 6px}
.rp-st div{background:#fff;border:1px solid var(--line,#E4DED1);border-radius:16px;padding:16px 18px}
.rp-st b{display:block;font-size:24px;line-height:1.2;font-weight:800;color:var(--blue,#12213F);margin:0 0 4px}
.rp-st b.rp-up{color:#1E6B3A}.rp-st b.rp-dn{color:#A3321F}
.rp-st span{display:block;font-size:15px;line-height:1.5;color:#3A3D45}
.rp-cta{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0 4px}
.rp-cta a.btn{text-decoration:none}
.rp-cta a.rp-ghost{background:#fff;border:1.5px solid var(--blue,#12213F)}
.rp-body h2{font-size:30px;line-height:1.15;font-weight:800;letter-spacing:-.02em;margin:44px 0 8px;scroll-margin-top:96px}
.rp-body h3{font-size:19px;line-height:1.35;font-weight:700;margin:26px 0 6px;scroll-margin-top:96px}
.rp-body p{font-size:17px;line-height:1.6;margin:0 0 12px}
.rp-body p a,.rp-body td a,.rp-body h3 a{color:#1E3A6E;text-decoration:underline;text-underline-offset:2px}
.rp-sc{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:12px 0 8px;border:1px solid var(--line,#E4DED1);border-radius:12px;background:#fff}
.rp-tb{width:100%;border-collapse:collapse;font-size:15.5px}
.rp-tb th{text-align:left;background:var(--blue,#12213F);color:#fff;font-weight:600;padding:10px 12px;font-size:13.5px;white-space:nowrap}
.rp-tb td{padding:10px 12px;border-top:1px solid #EEE9DD;vertical-align:top}
.rp-tb .rp-n{text-align:right;white-space:nowrap}
.rp-tb td.rp-s{overflow-wrap:anywhere}.rp-tb td.rp-k{white-space:nowrap}
.rp-tb tr.rp-x{display:none}.rp-tb.rp-open tr.rp-x{display:table-row}
.rp-new{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:var(--sand,#ECE6D8);font-size:12px;font-weight:600;white-space:nowrap}
.rp-show{display:block;width:100%;margin:0 0 8px;padding:12px;border:1.5px solid var(--blue,#12213F);border-radius:10px;background:#fff;color:var(--blue,#12213F);font:inherit;font-weight:700;cursor:pointer}
.rp-find{display:block;margin:12px 0 0}
.rp-find span{display:block;font-size:14px;font-weight:600;margin:0 0 4px}
.rp-find input{width:100%;max-width:420px;font:inherit;font-size:16px;padding:12px 14px;border:1px solid #8A8D94;border-radius:10px;background:#fff}
.rp-chart{display:flex;align-items:flex-end;gap:10px;height:240px;background:#fff;border:1px solid var(--line,#E4DED1);border-radius:14px;padding:40px 16px 44px;margin:14px 0 8px}
.rp-bar{flex:1;min-width:0;height:100%;position:relative;display:flex;align-items:flex-end}
.rp-bar i{display:block;width:100%;background:var(--blue,#12213F);border-radius:6px 6px 0 0}
.rp-bar.rp-part i{background:repeating-linear-gradient(45deg,#C9A66B,#C9A66B 6px,#E6D3AE 6px,#E6D3AE 12px)}
.rp-bar b{position:absolute;left:0;right:0;text-align:center;font-size:12.5px;white-space:nowrap}
.rp-bar span{position:absolute;left:0;right:0;top:calc(100% + 8px);text-align:center;font-size:12px;line-height:1.25;color:var(--muted,#5B5E66);white-space:nowrap}
.rp-bar span small{font-size:inherit}
.rp-list{list-style:none;margin:12px 0;padding:0;background:#fff;border:1px solid var(--line,#E4DED1);border-radius:12px}
.rp-list li{display:flex;gap:14px;align-items:center;padding:11px 14px;border-top:1px solid #EEE9DD}
.rp-list li:first-child{border-top:0}
.rp-list time{flex:0 0 72px;font-size:13px;color:var(--muted,#5B5E66)}
.rp-list div{flex:1;min-width:0;font-weight:600}
.rp-list small{display:block;font-weight:400;font-size:13.5px;color:var(--muted,#5B5E66)}
.rp-list b{white-space:nowrap}
.rp-two{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.rp-two h3{margin-top:14px}
.rp-rank{list-style:none;margin:8px 0;padding:0;counter-reset:rp;background:#fff;border:1px solid var(--line,#E4DED1);border-radius:12px}
.rp-rank li{counter-increment:rp;display:flex;gap:10px;padding:10px 14px;border-top:1px solid #EEE9DD;font-size:15.5px}
.rp-rank li:first-child{border-top:0}
.rp-rank li:before{content:counter(rp);flex:0 0 18px;font-weight:700;color:#8A6A2F}
.rp-rank span{flex:1;min-width:0}.rp-rank b{white-space:nowrap}
.rp-faq{background:#fff;border:1px solid var(--line,#E4DED1);border-radius:12px;padding:14px 16px;margin:10px 0}
.rp-faq summary{font-weight:700;font-size:17px;cursor:pointer}
.rp-body .rp-faq p{margin:10px 0 0}
.rp-ch{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 14px}
.rp-ch a{border:1.5px solid var(--blue,#12213F);border-radius:999px;padding:9px 16px;font-weight:700;font-size:15px;line-height:1.3;color:var(--blue,#12213F);text-decoration:none;background:#fff}
.rp-ch a:hover{background:var(--blue,#12213F);color:#fff}
.rp-ch a small{font-weight:500;font-size:14px}
.rp p.rp-note{font-size:14px;line-height:1.55;color:var(--muted,#5B5E66);margin:18px 0 0}
.rp-grp{margin:0 0 6px}
@media(max-width:760px){.rp-st{grid-template-columns:1fr}.rp-st b{font-size:22px}.rp-cta a.btn{flex:1 1 100%;text-align:center;margin:0}
.rp-body h2{font-size:26px;margin-top:36px}.rp-tb{font-size:14px}.rp-tb th,.rp-tb td{padding:9px 7px}.rp-tb th,.rp-tb th.rp-n{white-space:normal;line-height:1.25;font-size:12.5px;vertical-align:bottom}.rp-tb .rp-h{display:none}
.rp-two{grid-template-columns:1fr;gap:0}.rp-chart{gap:5px;padding:36px 8px 50px}.rp-bar b{font-size:10.5px}.rp-bar span{font-size:10.5px}.rp-bar span small{display:block}
.rp-list li{gap:10px;padding:10px 12px}.rp-list time{flex-basis:62px;font-size:12.5px}.rp-ch a{padding:8px 13px;font-size:14.5px}}
@media(max-width:360px){.rp-tb{font-size:13.5px}.rp-tb th,.rp-tb td{padding:8px 5px}.rp-new{margin-left:4px;padding:1px 6px;font-size:11px}.rp-chart{gap:3px;padding-left:4px;padding-right:4px}.rp-bar b{font-size:9px;letter-spacing:-.02em}.rp-bar span{font-size:9.5px}}
</style><noscript><style>.rp-tb tr.rp-x{display:table-row}.rp-show,.rp-find{display:none}</style></noscript>`;

// "Show all" buttons and the find-as-you-type boxes. Plain DOM, no libraries.
const JS = `<script>(function(){var d=document;
d.querySelectorAll("[data-rp-show]").forEach(function(b){b.addEventListener("click",function(){var t=d.getElementById(b.getAttribute("data-rp-show"));if(t)t.classList.add("rp-open");b.remove();});});
d.querySelectorAll("[data-rp-find]").forEach(function(i){var id=i.getAttribute("data-rp-find");i.addEventListener("input",function(){var t=d.getElementById(id);if(!t)return;
var q=i.value.trim().toLowerCase(),n=0;t.classList.add("rp-open");var b=d.querySelector('[data-rp-show="'+id+'"]');if(b)b.remove();
t.querySelectorAll("[data-k]").forEach(function(r){var ok=!q||r.getAttribute("data-k").indexOf(q)>-1;r.hidden=!ok;if(ok)n++;});
t.querySelectorAll("[data-g]").forEach(function(g){g.hidden=!g.querySelector("[data-k]:not([hidden])");});
var e=d.getElementById(id+"-none");if(e)e.hidden=n>0;});});})();</script>`;

// ---------- small building blocks ----------
const table = (label, head, rows, o = {}) =>
  `<div class="rp-sc" role="region" tabindex="0" aria-label="${esc(label)}"><table class="rp-tb"${o.id ? ` id="${o.id}"` : ""}><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
const th = (t, c) => `<th${c ? ` class="${c}"` : ""} scope="col">${t}</th>`;
const chgCell = (c) => `<td class="rp-n ${pctCls(c)}">${pctSigned(c)}</td>`;
const newTag = (s) => (s.new ? '<span class="rp-new">New homes</span>' : "");

function tiles(o, month) {
  return `<div class="rp-st"><div><b>${gbp(o.med)}</b><span>middle price of homes sold in the 12 months to ${month}</span></div>` +
    (o.chg == null ? "" : `<div><b class="${pctCls(o.chg)}">${pctSigned(o.chg)}</b><span>change on the 12 months before (${gbp(o.prev)})</span></div>`) +
    `<div><b>${num(o.n)}</b><span>sales registered so far in those 12 months</span></div></div>`;
}

function typeSection(o, place) {
  const rows = o.types.filter((t) => t.n > 0);
  const top = rows.slice().sort((a, b) => b.n - a.n)[0];
  const share = Math.round((top.n / o.n) * 100);
  return `<h2 id="types">${esc(place)} house prices by type of home</h2>
<p>${rows.length === 1 ? `All ${num(o.n)} homes sold in ${esc(place)} in the year were ${TYPE_PL[top.t].toLowerCase()}, at a middle price of ${gbp(top.med)}.`
    : `${TYPE_PL[top.t]} were the most sold type in ${esc(place)}: ${num(top.n)} of ${num(o.n)} sales (${share}%), at a middle price of ${gbp(top.med)}.`}</p>` +
    table(`House prices in ${place} by type of home`, th("Type") + th("Middle price", "rp-n") + th("Change in a year", "rp-n") + th("Sales", "rp-n"),
      rows.map((t) => `<tr><td>${TYPE[t.t]}</td><td class="rp-n">${gbp(t.med)}</td>${chgCell(t.chg)}<td class="rp-n">${num(t.n)}</td></tr>`).join("")) +
    (rows.some((t) => t.chg == null) ? `<p class="rp-note">A dash means too few sales in one of the two years for a fair comparison.</p>` : "");
}

function chartSection(o, place) {
  const qs = o.quarters || [];
  const full = qs.filter((q) => !q.part);
  if (qs.length < 4 || full.some((q) => q.n < 10)) {
    return `<h2 id="trend">How ${esc(place)} prices have moved</h2>
<p>Too few homes sell in ${esc(place)} each quarter to draw a reliable trend line, so we compare whole years instead: the middle sold price was ${gbp(o.prev)} in the 12 months before and ${gbp(o.med)} in the latest 12 months.</p>`;
  }
  const max = Math.max(...qs.map((q) => q.med));
  const hi = full.slice().sort((a, b) => b.med - a.med)[0];
  const bars = qs.map((q) => {
    const h = Math.max(4, Math.round((q.med / max) * 100));
    return `<div class="rp-bar${q.part ? " rp-part" : ""}"><i style="height:${h}%"></i><b style="bottom:calc(${h}% + 4px)">${gbpK(q.med)}</b><span>Q${q.q} <small>${q.y}</small></span></div>`;
  }).join("");
  const label = `Middle sold price in ${place} by quarter: ` + qs.map((q) => `Q${q.q} ${q.y} ${gbp(q.med)}${q.part ? " (part)" : ""}`).join(", ");
  const part = qs.some((q) => q.part);
  return `<h2 id="trend">How ${esc(place)} prices have moved</h2>
<p>The middle sold price in each three months. The highest full quarter was Q${hi.q} ${hi.y}, at ${gbp(hi.med)}.${part ? " The striped bar is the latest quarter, which is still filling up because sales take a few weeks to reach the register." : ""}</p>
<div class="rp-chart" role="img" aria-label="${esc(label)}">${bars}</div>`;
}

function recentSection(o, names, place) {
  if (!o.recent || !o.recent.length) return "";
  return `<h2 id="latest">Latest sales in ${esc(place)}</h2>
<p>The most recent sales on HM Land Registry's records.</p>
<ul class="rp-list">` + o.recent.map((r) =>
    `<li><time>${monthShort(r.date)}</time><div>${esc(r.street)}${names[r.d] ? ", " + esc(names[r.d]) : ""}<small>${TYPE[r.t] || "Home"} \u00b7 ${r.ten === "L" ? "Leasehold" : "Freehold"} \u00b7 ${r.d}</small></div><b>${gbp(r.price)}</b></li>`).join("") + `</ul>`;
}

const faqHtml = (faq) => `<h2 id="faq">Questions people ask</h2>` + faq.map(([q, a]) => `<details class="rp-faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");

const sourceNote = (built, extra = "") =>
  `<p class="rp-note">Contains HM Land Registry data \u00a9 Crown copyright and database right ${built.slice(0, 4)}. This data is licensed under the Open Government Licence v3.0. Middle price means the median: half of homes sold for more and half for less, so a few very high or low sales do not pull it about. Figures count standard sales of houses and flats at full market value. ${extra}These are recorded sale prices, not valuations.</p>`;

function aside(toc) {
  return `<aside class="side">
<div class="box"><h3>Free valuation</h3><p>A written valuation within one working day, from sold prices near you. No obligation.</p><a class="btn block" href="/sell#form">Request my free valuation</a><small>Or call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a>.</small></div>
<div class="box toc"><h3 style="font-size:18px">On this page</h3>${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("")}</div>
</aside>`;
}

const ctaBand = (h, p) => `<div class="wrap"><div class="cta"><div><h2>${esc(h)}</h2><p>${esc(p)}</p></div><a class="btn" href="/sell#form">Book a free valuation</a></div></div>`;

function ld(base, path, crumbs, faq, page) {
  const g = [{ "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: base + href })) },
    { "@type": "WebPage", "@id": base + path, url: base + path, name: page.h1, description: page.desc, dateModified: page.built, inLanguage: "en-GB",
      isPartOf: { "@type": "WebSite", name: "Assured Estates", url: base + "/" } }];
  if (faq && faq.length) g.push({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return { "@context": "https://schema.org", "@graph": g };
}

const crumbsHtml = (crumbs) => `<div class="crumbs">` + crumbs.map(([name, href], i) => (i < crumbs.length - 1 ? `<a href="${href}">${esc(name)}</a><span>/</span>` : esc(name))).join("") + `</div>`;

function frame(o) {
  // o: crumbs, h1, lede, meta, top (tiles + buttons), body, toc, cta [h, p]
  return `<div class="wrap rp">${CSS}
${crumbsHtml(o.crumbs)}
<div class="layout"><article>
<h1>${esc(o.h1)}</h1>
<p class="lede">${o.lede}</p>
<div class="meta">${o.meta.map((m) => `<span>${m}</span>`).join("")}</div>
${o.top || ""}
<div class="rp-body">
${o.body}
</div></article>
${aside(o.toc)}
</div></div>${ctaBand(o.cta[0], o.cta[1])}${JS}`;
}

const metaLine = (built, latest) => [`<b>Updated:</b> ${builtMonth(built)}`, `Sales to ${monthOf(latest)}`, "Source: HM Land Registry"];

// ---------- town and county report ----------
export function townPage(t, index, base = "https://assuredestates.co.uk") {
  const month = monthOf(t.latest), name = t.name, path = townUrl(t.slug);
  const names = Object.fromEntries(index.districts.map((d) => [d.d, d.name]));
  const hasReport = new Set(index.districts.map((d) => d.d));
  const core = t.dists.filter((d) => d.core).sort(dSort), around = t.dists.filter((d) => !d.core).sort(dSort);
  const coreText = t.core.length <= 6 ? list(t.core.slice().sort((a, b) => dNum(a) - dNum(b))) : `${t.core.length} ${esc(name)} postcode districts`;
  const byMed = core.slice().sort((a, b) => b.med - a.med);
  const dear = byMed[0], cheap = byMed[byMed.length - 1];
  const risers = core.filter((d) => d.chg != null && d.n >= 50).sort((a, b) => b.chg - a.chg);
  const where = t.county ? "the county" : /^(Birmingham|Coventry|Wolverhampton|Stoke-on-Trent|Lichfield)$/.test(name) ? "the city" : "the town";

  const distRow = (d) => `<tr><td class="rp-k">${hasReport.has(d.d) ? `<a href="${distUrl(d.d)}">${d.d}</a>` : d.d}</td><td class="rp-h">${esc(d.name)}</td><td class="rp-n">${gbp(d.med)}</td>${chgCell(d.chg)}<td class="rp-n">${num(d.n)}</td></tr>`;
  const distHead = th("Postcode") + th("Area", "rp-h") + th("Middle price", "rp-n") + th("Change in a year", "rp-n") + th("Sales", "rp-n");
  let postcodes = `<h2 id="postcodes">${esc(name)} house prices by postcode</h2>`;
  if (core.length >= 2) {
    postcodes += `<p>${dear.d} (${esc(dear.name)}) is the dearest of ${where}'s postcodes at ${gbp(dear.med)} and ${cheap.d} (${esc(cheap.name)}) the most affordable at ${gbp(cheap.med)}.` +
      (risers.length >= 2 && risers[0].chg > 0 ? ` Prices rose fastest in ${risers[0].d} (${esc(risers[0].name)}), ${pctWords(risers[0].chg)} the year before.` : "") +
      ` Tap a postcode for its own report, street by street.</p>`;
  } else {
    postcodes += `<p>Tap a postcode for its own report, street by street.</p>`;
  }
  const split = core.length > 14;
  postcodes += table(`House prices in ${name} by postcode`, distHead, core.map((d, i) => (split && i >= 12 ? distRow(d).replace("<tr>", '<tr class="rp-x">') : distRow(d))).join(""), { id: "rp-pc" });
  if (split) postcodes += `<button type="button" class="rp-show" data-rp-show="rp-pc">Show all ${core.length} postcodes</button>`;
  if (around.length) {
    postcodes += `<h3 id="around">Postcodes around ${esc(name)}</h3>` + table(`House prices in postcodes around ${name}`, distHead, around.map(distRow).join(""));
  }

  const streetHead = th("#") + th("Street") + th("Postcode") + th("Middle price", "rp-n") + th("Sales", "rp-n") + th("Lowest to highest", "rp-n rp-h");
  const streetRows = (a) => a.map((s, i) => `<tr><td class="rp-k">${i + 1}</td><td class="rp-s">${esc(s.s)}${newTag(s)}</td><td class="rp-k">${hasReport.has(s.d) ? `<a href="${distUrl(s.d)}">${s.d}</a>` : s.d}</td><td class="rp-n">${gbp(s.med)}</td><td class="rp-n">${s.n}</td><td class="rp-n rp-h">${gbp(s.lo)} to ${gbp(s.hi)}</td></tr>`).join("");
  let streets = "";
  if (t.top && t.top.length) {
    streets += `<h2 id="top">Most expensive streets in ${esc(name)}</h2>
<p>Streets with at least five sales in the last two years (${num(t.streets_ranked)} streets), ranked by middle sold price.${t.top.some((s) => s.new) ? " \u201cNew homes\u201d marks a street where most of those sales were brand-new homes." : ""}</p>` +
      table(`Most expensive streets in ${name}`, streetHead, streetRows(t.top));
  }
  if (t.low && t.low.length) {
    streets += `<h2 id="low">Most affordable streets in ${esc(name)}</h2>
<p>The same ${num(t.streets_ranked)} streets from the other end: the lowest middle sold prices over the last two years.</p>` +
      table(`Most affordable streets in ${name}`, streetHead, streetRows(t.low));
  }

  const selling = `<h2 id="selling">What this means if you are selling in ${esc(name)}</h2>
<p>Area-wide figures hide big gaps between streets, so price from what has sold near you in the last few months, not from the average. We send a free written valuation within one working day, built from the same sold prices you see here.</p>
<p>Read more about <a href="/estate-agents-${t.slug}">selling with our estate agents in ${esc(name)}</a>. If speed matters more than the last few thousand pounds, <a href="/property-auction-${t.slug}">selling at auction in ${esc(name)}</a> may suit you better; our auctions are launching soon. Not sure which? <a href="/which-route">Answer five questions to see which route fits</a>.</p>`;

  const topType = t.types.filter((x) => x.n > 0).sort((a, b) => b.n - a.n)[0];
  const faq = [[`What is the average house price in ${name}?`,
    `The middle (median) price of homes sold in ${name} in the 12 months to ${month} was ${gbp(t.med)}, from ${num(t.n)} sales registered so far with HM Land Registry. We use the middle price because a few very expensive or very cheap sales do not pull it about.`]];
  if (t.chg != null) faq.push([`Are house prices in ${name} going up or down?`,
    t.chg === 0 ? `The middle sold price is level with the 12 months before, at ${gbp(t.med)}.`
      : `The middle sold price is ${t.chg > 0 ? "up" : "down"} ${pctAbs(t.chg)} on the 12 months before: ${gbp(t.prev)} then, ${gbp(t.med)} now.` + (risers.length >= 2 && risers[0].chg > 0 ? ` ${risers[0].d} (${risers[0].name}) rose fastest.` : "")]);
  faq.push([`How much does ${TYPE_A[topType.t]} cost in ${name}?`, `${TYPE_PL[topType.t]} sold for a middle price of ${gbp(topType.med)} in the 12 months to ${month}, from ${num(topType.n)} sales. They are the most sold type of home in ${name}.`]);
  if (t.top && t.top.length) faq.push([`Which is the most expensive street in ${name}?`,
    `Of streets with at least five sales in the last two years, ${t.top[0].s} (${t.top[0].d}) had the highest middle price, at ${gbp(t.top[0].med)}.` + (t.top[0].new ? " Most of those sales were brand-new homes." : "")]);
  if (core.length >= 2) faq.push([`Where are the cheapest houses in ${name}?`,
    `${cheap.d} (${cheap.name}) has the lowest middle price of ${where}'s postcodes, at ${gbp(cheap.med)}.` + (t.low && t.low.length ? ` The most affordable street with at least five sales is ${t.low[0].s} (${t.low[0].d}), at ${gbp(t.low[0].med)}.` : "")]);
  faq.push(["How up to date are these figures?", `They include every sale registered with HM Land Registry up to ${month} and are rebuilt each month. Sales take a few weeks to a few months to reach the register, so the latest months rise as more are added.`]);

  const near = `<h2 id="nearby">Reports for nearby areas</h2><div class="rp-ch">` + t.near.map((n) => `<a href="${townUrl(n.slug)}">${esc(n.name)} house prices</a>`).join("") + `<a href="/market-reports">All market reports</a></div>`;

  const h1 = `${name} house prices: sold price report`;
  const title = `${name} house prices: sold prices to ${month}`;
  const descLead = `Homes in ${name} sold for a middle price of ${gbp(t.med)} in the year to ${month}${t.chg ? ", " + (t.chg > 0 ? "up " : "down ") + pctAbs(t.chg) : ""}.`;
  const descFull = descLead + " Sold prices by postcode, type of home and street, from HM Land Registry.";
  const desc = descFull.length <= 158 ? descFull : clip(descLead + " Sold prices by postcode, home type and street.", 158);
  const crumbs = [["Home", "/"], ["Market reports", "/market-reports"], [`${name} house prices`, path]];
  const toc = [["types", "Prices by type of home"], ["postcodes", "Prices by postcode"], ["trend", "How prices have moved"]];
  if (t.top && t.top.length) toc.push(["top", "Most expensive streets"]);
  if (t.low && t.low.length) toc.push(["low", "Most affordable streets"]);
  toc.push(["latest", "Latest sales"], ["selling", "If you are selling"], ["faq", "Questions people ask"]);
  const main = frame({
    crumbs, h1,
    lede: `Homes in ${esc(name)} sold for a middle price of ${gbp(t.med)} in the 12 months to ${month}${t.chg == null ? "" : ", " + pctWords(t.chg) + " the year before"}. This report is rebuilt every month from HM Land Registry's record of every sale in ${coreText}.`,
    meta: metaLine(t.built, t.latest),
    top: tiles(t, month) + `<div class="rp-cta"><a class="btn" href="/instant-valuation">What is my home worth?</a><a class="btn rp-ghost" href="/price-guide">Check your own street</a></div>`,
    body: typeSection(t, name) + postcodes + chartSection(t, name) + streets + recentSection(t, names, name) +
      `<p>Want a figure for your own home? <a href="/instant-valuation">Get an instant online valuation</a> from these sales.</p>` +
      selling + faqHtml(faq) + near + sourceNote(t.built, t.county && t.slug === "staffordshire" ? "Stoke-on-Trent has its own report and is not counted here. " : ""),
    toc, cta: [`Selling in ${name}?`, "Start with a free valuation and an honest recommendation."],
  });
  return { path, title, desc, h1, built: t.built, main, ld: ld(base, path, crumbs, faq, { h1, desc, built: t.built }) };
}

// ---------- postcode report ----------
export function districtPage(d, index, base = "https://assuredestates.co.uk") {
  const month = monthOf(d.latest), D = d.d, path = distUrl(D);
  const town = index.towns.find((x) => x.slug === d.town);
  // "core" = truly inside the town or county. A postcode that is only near a town (Halesowen B62 under Dudley) is
  // never described as being in it.
  const inTown = d.core !== false;
  const withTown = !inTown || d.name.toLowerCase().includes(d.town_name.toLowerCase().split(" ")[0]) ? d.name : `${d.name}, ${d.town_name}`;
  const streets = d.streets || [];
  const ranked = streets.slice().sort((a, b) => b.med - a.med || a.s.localeCompare(b.s));
  const few = d.n < 100;

  let cmp = "";
  if (town && town.med && town.slug !== undefined) {
    const diff = Math.round((d.med / town.med - 1) * 100);
    const than = inTown ? `${esc(town.name)} as a whole` : `nearby ${esc(town.name)}`;
    cmp = Math.abs(diff) < 2 ? ` That is in line with ${than} (${gbp(town.med)}).`
      : ` That is ${Math.abs(diff)}% ${diff > 0 ? "above" : "below"} the middle price for ${than} (${gbp(town.med)}).`;
  }

  let streetSec = "";
  if (streets.length) {
    const SHOW = 25;
    const rows = streets.map((s, i) => `<tr${i >= SHOW ? ' class="rp-x"' : ""} data-k="${esc(s.s.toLowerCase())}"><td class="rp-s">${esc(s.s)}${newTag(s)}</td><td class="rp-n">${gbp(s.med)}</td><td class="rp-n">${s.n}</td><td class="rp-n rp-h">${gbp(s.lo)} to ${gbp(s.hi)}</td></tr>`).join("");
    streetSec = `<h2 id="streets">${D} sold prices street by street</h2>
<p>Every street in ${D} with at least three sales in the last two years (${num(streets.length)} streets), in A to Z order.${streets.some((s) => s.new) ? " \u201cNew homes\u201d marks a street where most of those sales were brand-new homes." : ""}</p>` +
      (streets.length > 12 ? `<label class="rp-find"><span>Find your street</span><input type="search" data-rp-find="rp-streets" placeholder="Start typing a street name" autocomplete="off"></label>` : "") +
      table(`Sold prices in ${D} street by street`, th("Street") + th("Middle price", "rp-n") + th("Sales", "rp-n") + th("Lowest to highest", "rp-n rp-h"), rows, { id: "rp-streets" }) +
      `<p id="rp-streets-none" hidden>No street with three or more sales matches that. <a href="/price-guide#${D}">Search every sale in ${D}</a> instead.</p>` +
      (streets.length > SHOW ? `<button type="button" class="rp-show" data-rp-show="rp-streets">Show all ${streets.length} streets</button>` : "");
    if (ranked.length >= 12) {
      const li = (s) => `<li><span>${esc(s.s)}${newTag(s)}</span><b>${gbp(s.med)}</b></li>`;
      streetSec += `<div class="rp-two"><div><h3 id="top">Most expensive streets in ${D}</h3><ol class="rp-rank">${ranked.slice(0, 5).map(li).join("")}</ol></div>` +
        `<div><h3 id="low">Most affordable streets in ${D}</h3><ol class="rp-rank">${ranked.slice(-5).reverse().map(li).join("")}</ol></div></div>`;
    }
  }

  const selling = `<h2 id="selling">What this means if you are selling in ${D}</h2>
<p>Two homes on the same street can sell tens of thousands of pounds apart, so price from what has sold near you in the last few months, not from the postcode average. We send a free written valuation within one working day, built from the same sold prices you see here.</p>
<p>Read more about <a href="/estate-agents-${d.town}">selling with our estate agents ${inTown ? "in" : "in and around"} ${esc(d.town_name)}</a>, or <a href="/which-route">answer five questions to see whether estate agency or auction fits you</a>.</p>`;

  const topType = d.types.filter((x) => x.n > 0).sort((a, b) => b.n - a.n)[0];
  const faq = [[`What is the average house price in ${D}?`,
    `The middle (median) price of homes sold in ${D} (${d.name}) in the 12 months to ${month} was ${gbp(d.med)}, from ${num(d.n)} sales registered so far with HM Land Registry.`]];
  if (d.chg != null) faq.push([`Are house prices in ${D} going up or down?`,
    (d.chg === 0 ? `The middle sold price is level with the 12 months before, at ${gbp(d.med)}.` : `The middle sold price is ${d.chg > 0 ? "up" : "down"} ${pctAbs(d.chg)} on the 12 months before: ${gbp(d.prev)} then, ${gbp(d.med)} now.`) +
    (few ? ` With ${num(d.n)} sales in the year, the figure moves with the mix of homes sold as well as with prices.` : "")]);
  faq.push([`Which areas does ${D} cover?`, inTown ? `${D} covers ${d.name}. It is part of our ${d.town_name} house price report.`
    : `${D} covers ${d.name}. You will find it in our ${d.town_name} house price report, under the postcodes around ${d.town_name}.`]);
  faq.push([`How much does ${TYPE_A[topType.t]} cost in ${D}?`, `${TYPE_PL[topType.t]} sold for a middle price of ${gbp(topType.med)} in the 12 months to ${month}, from ${num(topType.n)} sales. They are the most sold type of home in ${D}.`]);
  if (ranked.length >= 5) faq.push([`Which is the most expensive street in ${D}?`,
    `Of streets with at least three sales in the last two years, ${ranked[0].s} had the highest middle price, at ${gbp(ranked[0].med)}.` + (ranked[0].new ? " Most of those sales were brand-new homes." : "")]);
  faq.push(["How up to date are these figures?", `They include every sale registered with HM Land Registry up to ${month} and are rebuilt each month. Sales take a few weeks to a few months to reach the register, so the latest months rise as more are added.`]);

  const near = `<h2 id="nearby">Nearby postcode reports</h2><div class="rp-ch">` + (d.near || []).map((n) => `<a href="${distUrl(n.d)}">${n.d} <small>${esc(n.name)}</small></a>`).join("") +
    `<a href="${townUrl(d.town)}">${esc(d.town_name)} house prices</a><a href="/market-reports">All market reports</a></div>`;

  const h1 = `${D} house prices: ${d.name}`;
  const title = `${D} house prices: ${withTown}` + (`${D} house prices: ${withTown}`.length <= 40 ? " | Sold prices by street" : "");
  const desc = clip(`Homes in ${D} (${d.name}) sold for a middle price of ${gbp(d.med)} in the year to ${month}${d.chg ? ", " + (d.chg > 0 ? "up " : "down ") + pctAbs(d.chg) : ""}. Sold prices ${streets.length >= 10 ? `for ${streets.length} streets` : "street by street"}, from HM Land Registry.`, 158);
  const crumbs = [["Home", "/"], ["Market reports", "/market-reports"], [d.town_name, townUrl(d.town)], [D, path]];
  const toc = [["types", "Prices by type of home"], ["trend", "How prices have moved"]];
  if (streets.length) toc.push(["streets", "Street by street"]);
  toc.push(["latest", "Latest sales"], ["selling", "If you are selling"], ["faq", "Questions people ask"], ["nearby", "Nearby postcodes"]);
  const main = frame({
    crumbs, h1,
    lede: `Homes in ${D} (${esc(withTown)}) sold for a middle price of ${gbp(d.med)} in the 12 months to ${month}${d.chg == null ? "" : ", " + pctWords(d.chg) + " the year before"}.${cmp}`,
    meta: metaLine(d.built, d.latest),
    top: tiles(d, month) + `<div class="rp-cta"><a class="btn" href="/instant-valuation">What is my home worth?</a><a class="btn rp-ghost" href="/price-guide#${D}">See every sale in ${D}</a></div>` +
      (few ? `<p class="rp-note">Only ${num(d.n)} homes sold in ${D} in the year, so the figures here move with the mix of homes sold as well as with prices.</p>` : ""),
    body: typeSection(d, D) + chartSection(d, D) + streetSec + recentSection(d, {}, D) +
      `<p>Want a figure for your own home? <a href="/instant-valuation">Get an instant online valuation</a> from these sales.</p>` +
      selling + faqHtml(faq) + near + sourceNote(d.built),
    toc, cta: [`Selling in ${D}?`, "Start with a free valuation and an honest recommendation."],
  });
  return { path, title, desc, h1, built: d.built, main, ld: ld(base, path, crumbs, faq, { h1, desc, built: d.built }) };
}

// ---------- hub ----------
export function hubPage(index, base = "https://assuredestates.co.uk") {
  const month = monthOf(index.latest), path = "/market-reports";
  const towns = index.towns.slice().sort((a, b) => a.name.localeCompare(b.name));
  const ds = index.districts;
  const big = ds.filter((d) => d.n >= 100);
  const dear = ds.slice().sort((a, b) => b.med - a.med)[0], cheap = ds.slice().sort((a, b) => a.med - b.med)[0];
  const riser = big.filter((d) => d.chg != null).sort((a, b) => b.chg - a.chg)[0];
  const townName = Object.fromEntries(index.towns.map((t) => [t.slug, t.name]));
  const totalSales = ds.reduce((s, d) => s + d.n, 0);

  const townRows = towns.map((t) => `<tr><td><a href="${townUrl(t.slug)}">${esc(t.name)}</a>${t.county ? ' <span class="rp-new">County</span>' : ""}</td><td class="rp-n">${gbp(t.med)}</td>${chgCell(t.chg)}<td class="rp-n">${num(t.n)}</td></tr>`).join("");
  const groups = towns.map((t) => {
    const mine = ds.filter((d) => d.town === t.slug).sort(dSort);
    if (!mine.length) return "";
    return `<div class="rp-grp" data-g><h3 id="pc-${t.slug}"><a href="${townUrl(t.slug)}">${esc(t.name)}</a></h3><div class="rp-ch">` +
      mine.map((d) => `<a href="${distUrl(d.d)}" data-k="${esc((d.d + " " + d.name + " " + t.name).toLowerCase())}">${d.d} <small>${esc(d.name)} \u00b7 ${gbp(d.med)}</small></a>`).join("") + `</div></div>`;
  }).join("");

  const h1 = "House price reports for Staffordshire and the West Midlands";
  const title = "House price reports: Staffordshire, West Midlands, Warwickshire";
  const desc = clip(`Free house price reports for ${towns.length} towns and counties and ${ds.length} postcodes across Staffordshire, the West Midlands and Warwickshire, rebuilt monthly from HM Land Registry sold prices.`, 158);
  const crumbs = [["Home", "/"], ["Market reports", path]];
  const faq = [
    ["Where do the figures come from?", "Every report is built from HM Land Registry's Price Paid Data, the official record of what each home in England and Wales sold for. We count standard sales of houses and flats at full market value."],
    ["How often are the reports updated?", "Once a month, a few days after HM Land Registry publishes its monthly update. Sales take a few weeks to a few months to reach the register, so the latest months rise as more are added."],
    ["Why do you show the middle price and not the average?", "The middle (median) price is the one in the middle when all sales are lined up. A handful of very expensive or very cheap sales can drag a simple average a long way, but they barely move the middle price, so it is a fairer picture of a typical home."],
    ["Can I see what homes on my own street sold for?", "Yes. Each postcode report lists every street with at least three sales in the last two years, and our free price guide shows every individual sale for any postcode."],
  ];
  const body = `<h2 id="towns">Town and county reports</h2>
<p>The middle price of homes sold in the 12 months to ${month}, and how it compares with the 12 months before. Tap a place for its full report: prices by postcode, by type of home and by street.</p>` +
    table("House prices by town and county", th("Report") + th("Middle price", "rp-n") + th("Change in a year", "rp-n") + th("Sales", "rp-n"), townRows) +
    `<h2 id="postcodes">Postcode reports</h2>
<p>${ds.length} postcode reports, each with sold prices street by street. Across them, ${dear.d} (${esc(dear.name)}, ${esc(townName[dear.town])}) has the highest middle price at ${gbp(dear.med)} and ${cheap.d} (${esc(cheap.name)}, ${esc(townName[cheap.town])}) the lowest at ${gbp(cheap.med)}.` +
    (riser && riser.chg > 0 ? ` Of the busier postcodes, ${riser.d} (${esc(riser.name)}) rose fastest, ${pctWords(riser.chg)} the year before.` : "") + `</p>
<label class="rp-find"><span>Find a postcode or place</span><input type="search" data-rp-find="rp-pcs" placeholder="For example ST4 or Kings Heath" autocomplete="off"></label>
<div id="rp-pcs">${groups}</div>
<p id="rp-pcs-none" hidden>No report matches that yet. <a href="/price-guide">Search sold prices for any postcode</a> instead.</p>
<h2 id="how">How we build these reports</h2>
<p>We take every sale HM Land Registry has recorded in our area since January 2024, ${num(totalSales)} of them in the latest 12 months alone, and work out the middle price for each town, postcode and street. A postcode gets its own report when at least 20 homes sold there in the last 12 months, and a street is listed when it has at least three sales in two years.</p>
<p>The reports show what homes have sold for, which is the best starting point for pricing, but they cannot see condition, size or extensions. For a figure for your own home, <a href="/instant-valuation">get an instant online valuation</a> or <a href="/sell#form">ask for a free written valuation</a>.</p>` +
    faqHtml(faq) + sourceNote(index.built);
  const main = frame({
    crumbs, h1,
    lede: `What homes really sold for across Staffordshire, the West Midlands and Warwickshire, from HM Land Registry's record of every sale. ${towns.length} town and county reports and ${ds.length} postcode reports, free to read and rebuilt every month.`,
    meta: metaLine(index.built, index.latest),
    top: `<div class="rp-cta"><a class="btn" href="/instant-valuation">What is my home worth?</a><a class="btn rp-ghost" href="/price-guide">Check your own street</a></div>`,
    body, toc: [["towns", "Town and county reports"], ["postcodes", "Postcode reports"], ["how", "How we build these reports"], ["faq", "Questions people ask"]],
    cta: ["Thinking of selling?", "Start with a free valuation and an honest recommendation."],
  });
  return { path, title, desc, h1, built: index.built, main, ld: ld(base, path, crumbs, faq, { h1, desc, built: index.built }) };
}

export function notFoundPage() {
  const main = `<div class="wrap rp">${CSS}<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/market-reports">Market reports</a></div>
<div class="layout"><article><h1>We do not have a report for that place yet</h1>
<p class="lede">We publish house price reports for towns and postcodes across Staffordshire, the West Midlands and Warwickshire.</p>
<div class="rp-cta"><a class="btn" href="/market-reports">See all market reports</a><a class="btn rp-ghost" href="/price-guide">Search sold prices by postcode</a></div>
</article></div></div>`;
  return { path: "", title: "Report not found", desc: "", h1: "We do not have a report for that place yet", main, noindex: true, status: 404 };
}

export function sitemapXml(index, base = "https://assuredestates.co.uk") {
  const urls = ["/market-reports", ...index.towns.map((t) => townUrl(t.slug)), ...index.districts.map((d) => distUrl(d.d))];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `<url><loc>${base}${u}</loc><lastmod>${index.built}</lastmod></url>`).join("\n") + `\n</urlset>\n`;
}

// ---------- put a page inside the site's own header and footer ----------
// shell: the HTML of any guide-style page from the main site (we use /glossary). Everything between <main> and </main>
// is replaced, and the title, description, canonical and structured data in the head are swapped for this page's.
export function merge(shell, page, base = "https://assuredestates.co.uk") {
  const a = shell.indexOf("<main"), z = shell.indexOf("</main>");
  if (a < 0 || z < a) throw new Error("shell has no main");
  let head = shell.slice(0, a), tail = shell.slice(z + 7);
  head = head.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(page.title)}</title>`);
  head = head.replace(/<meta[^>]+(?:name="description"|property="og:(?:title|description|url|type)"|name="robots")[^>]*>\s*/g, "");
  head = head.replace(/<link[^>]+rel="canonical"[^>]*>\s*/g, "");
  const strip = (h) => h.replace(/<script[^>]+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/g, "");
  head = strip(head); tail = strip(tail);
  const canon = base + page.path;
  const add = (page.noindex ? `<meta name="robots" content="noindex">\n`
    : `<link rel="canonical" href="${esc(canon)}">\n<meta name="description" content="${esc(page.desc)}">\n<meta property="og:title" content="${esc(page.title)}">\n<meta property="og:description" content="${esc(page.desc)}">\n<meta property="og:type" content="website">\n<meta property="og:url" content="${esc(canon)}">\n`) +
    (page.ld ? `<script type="application/ld+json">${JSON.stringify(page.ld).replace(/</g, "\\u003c")}</script>\n` : "");
  if (!head.includes("</head>")) throw new Error("shell has no head");
  head = head.replace("</head>", () => add + "</head>");
  return head + `<main>${page.main}</main>` + tail;
}
