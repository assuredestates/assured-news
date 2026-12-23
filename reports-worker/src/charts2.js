// Charts, version 2 (round 3, 23 Dec 2026): livelier charts for the report pages, shown to the owner as pictures first.
// Everything here is behind one switch. With CHARTS_V2 = false the pages are exactly as before (render.js calls
// nothing in this file and C2_HEAD is empty); set it to true to switch every report chart over at once.
//
// The chart system (site-blocks/chart-lift/BRIEF.md): steel blue #2F6FA0 for one series, grey #B8C2CC for "the
// others", a light-to-dark steel ramp for size, teal #1E9C86 for a rise and copper #C47A2A for a fall (always with a
// + or - sign and an arrow, never colour alone). Text stays in the text inks. Bars start at zero; a price line may
// start above zero and then says so. Every figure is real text in the page (labels, values, small lists), so search
// engines and screen readers get the numbers; the shapes are plain HTML and inline SVG, drawn on the server.
// Motion: bars grow and lines draw in once, when a chart scrolls into view (IntersectionObserver), and headline
// numbers count up. The HTML already shows the final values, so a page without JavaScript loses nothing, and there
// is no motion at all for visitors who ask for reduced motion.
export const CHARTS_V2 = false;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const gbp = (n) => "\u00a3" + num(n);
const gbpK = (n) => (n >= 999500 ? "\u00a3" + (n / 1e6).toFixed(2).replace(/0$/, "") + "m" : "\u00a3" + Math.round(n / 1000) + "k");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthOf = (ymd) => MONTHS[Math.floor(ymd / 100) % 100 - 1] + " " + Math.floor(ymd / 10000);
const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
const pct1 = (c) => Math.abs(c).toFixed(1) + "%";
const signed = (c) => (c > 0 ? "+" : c < 0 ? "\u2212" : "") + pct1(c);
const TYPE = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" };
const r10 = (x) => Math.round(x / 10) * 10;
const w = (v, max) => Math.max(0.6, Math.min(100, (v / (max || 1)) * 100)).toFixed(1) + "%";

const BLUE = "#2F6FA0", GREY = "#B8C2CC", RISE = "#1E9C86", FALL = "#C47A2A";
// The four darker steps of the steel ramp (the two lightest are too faint for a bar on white).
const RAMP = ["#77A2C8", "#4C80B0", "#2F6FA0", "#24557C"];
const ramp = (i, n) => RAMP[Math.max(0, RAMP.length - n) + i] || RAMP[RAMP.length - 1];

// A rise, a fall or no change: the arrow badge (a mark, so it may be coloured) and the signed figure (text, in ink).
const arrow = (c) => `<span class="c2-ar ${c > 0 ? "u" : c < 0 ? "d" : "f"}" aria-hidden="true">${c > 0 ? "\u25B2" : c < 0 ? "\u25BC" : "\u25B6"}</span>`;
// A headline number that counts up: data-v is the figure, data-d its decimals, data-p and data-s what goes either side.
const countUp = (text, v, d = 0, p = "", s = "") => `<b class="c2-n" data-v="${v}"${d ? ` data-d="${d}"` : ""}${p ? ` data-p="${p}"` : ""}${s ? ` data-s="${s}"` : ""}>${text}</b>`;
const head = (kicker, big, words) => `<figcaption class="c2-k">${kicker}</figcaption>` + (big ? `<div class="c2-big">${big}<span>${words}</span></div>` : "");

// ---------- one row of bars: label (and a small second line), the bar, and its value ----------
// rows: [{ l (html), sub, v, txt, c (colour), t (tooltip) }]. o: { max, ref: { v, label }, cls }
function bars(rows, o = {}) {
  const max = o.max || Math.max(...rows.map((r) => r.v), 1);
  const p = o.ref ? Math.min(1, o.ref.v / max) : 0;
  const ref = o.ref ? `<span class="c2-ref${p > 0.55 ? " c2-refr" : ""}" aria-hidden="true"><em>${o.ref.label}</em></span>` : "";
  return `<div class="c2-bars${o.ref ? " c2-hasref" : ""}${o.cls ? " " + o.cls : ""}"${o.ref ? ` style="--p:${p.toFixed(4)}"` : ""}>${ref}` + rows.map((r, i) =>
    `<div class="c2-r${r.hl ? " c2-hl" : ""}" style="--i:${i}"${r.t ? ` data-t="${esc(r.t)}"` : ""}><span class="c2-l">${r.l}${r.sub ? `<small>${r.sub}</small>` : ""}</span>` +
    `<span class="c2-b" aria-hidden="true"><i style="width:${w(r.v, max)};background:${r.c || BLUE}"></i></span><b>${r.txt}</b></div>`).join("") + `</div>`;
}

// ---------- rises and falls either side of zero ----------
// rows: [{ l (html), sub, c (change %), t (tooltip) }], already in the order to show.
function diverge(rows, cls) {
  const max = Math.max(...rows.map((r) => Math.abs(r.c)), 1);
  return `<div class="c2-bars c2-dvg${cls ? " " + cls : ""}">` + rows.map((r, i) => {
    const wd = Math.max(0.8, (Math.abs(r.c) / max) * 50).toFixed(1);
    return `<div class="c2-r" style="--i:${i}"${r.t ? ` data-t="${esc(r.t)}"` : ""}><span class="c2-l">${r.l}${r.sub ? `<small>${r.sub}</small>` : ""}</span>` +
      `<span class="c2-b c2-z" aria-hidden="true"><i class="${r.c > 0 ? "u" : r.c < 0 ? "d" : "f"}" style="width:${wd}%"></i></span><b>${arrow(r.c)}${signed(r.c)}</b></div>`;
  }).join("") + `</div>`;
}

// ---------- a price line over time, with a zoomed and labelled price scale ----------
// pts: [{ x, x2, v, n, part, t }]; o: { label (aria), cls, partScale }. Returns { html, lo, off } (lo = where the scale
// starts; off = a part point beyond the scale). The scale comes from the full periods only, as on the old quarterly bar
// chart (reports#6): a part quarter never sets it, and one that falls outside it is an arrow on the edge pointing the
// way it went, with its real figure under the chart and in a sentence. With partScale (the street's years, whose old bar
// chart was scaled to every year) the part year is inside the scale like the others.
function niceScale(vals) {
  const mn = Math.min(...vals), mx = Math.max(...vals);
  const span = Math.max(mx - mn, mx * 0.1, 1), pad = span * 0.12, mid = (mn + mx) / 2;
  const STEPS = [100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 100000, 200000, 250000, 500000, 1e6];
  for (const st of STEPS) {
    const lo = Math.max(0, Math.floor((Math.min(mn, mid - span / 2) - pad) / st) * st), hi = Math.ceil((Math.max(mx, mid + span / 2) + pad) / st) * st;
    if ((hi - lo) / st <= 5) return { lo, hi, st };
  }
  return { lo: 0, hi: Math.ceil(mx / 1e6) * 1e6 || 1, st: 1e6 };
}
// Where the end figure's box goes: the nearest height, above or below its point, at which the box clears every marker
// and the line itself, for a range of plot widths (so it holds on any phone, or any computer width). Falls back to
// clearing the markers only. Returns the distance from the top of the plot in px. pts: [{ x, y }] in %, e = the end point.
function endTop(pts, e, H, widths, bw, bh) {
  const right = e.x > 45, free = (top, lines) => widths.every((W) => {
    const px = pts.map((p) => [p.x / 100 * W, p.y / 100 * H]), ex = e.x / 100 * W;
    const l = right ? ex + 10 - bw : ex - 10, hit = (x, y, m) => x > l - m && x < l + bw + m && y > top - m && y < top + bh + m;
    if (px.some(([x, y]) => hit(x, y, 9))) return false;
    if (lines) for (let i = 1; i < px.length; i++) for (let k = 1; k < 24; k++) {
      const f = k / 24; if (hit(px[i - 1][0] + (px[i][0] - px[i - 1][0]) * f, px[i - 1][1] + (px[i][1] - px[i - 1][1]) * f, 2)) return false;
    }
    return true;
  });
  const y = e.y / 100 * H, tops = [];
  for (let q = 0; q <= H - bh; q += 2) tops.push(q);
  tops.sort((a, b) => Math.abs(a + bh / 2 - y) - Math.abs(b + bh / 2 - y));
  const best = tops.find((q) => free(q, true));
  // Close to its point matters more than clearing the line: the box is opaque, so a line may pass behind it.
  return best != null && Math.abs(best + bh / 2 - y) <= 46 ? best : tops.find((q) => free(q, false)) ?? 0;
}
// A point may carry at (its place on a calendar, 0 = the first): years with too few sales then keep their gap.
function lineChart(pts, o = {}) {
  const at = pts.map((p, i) => p.at ?? i), n = Math.max(...at) + 1, { lo, hi, st } = niceScale(pts.filter((p) => o.partScale || !p.part).map((p) => p.v));
  const X = (i) => ((at[i] + 0.5) / n) * 100, Y = (v) => Math.min(100, Math.max(0, ((hi - v) / (hi - lo)) * 100));
  const off = pts.find((p) => p.part && (p.v > hi || p.v < lo));
  const full = pts.filter((p) => !p.part), lastFull = full.length - 1, partIdx = pts.findIndex((p) => p.part);
  const xy = (p, i) => `${(X(i) * 10).toFixed(1)},${Y(p.v).toFixed(2)}`;
  const line = full.map((p, i) => (i ? "L" : "M") + xy(p, i)).join("");
  const area = `M${(X(0) * 10).toFixed(1)},100L` + full.map((p, i) => xy(p, i)).join("L") + `L${(X(lastFull) * 10).toFixed(1)},100Z`;
  const dash = partIdx > 0 ? `<path class="c2-ln c2-dsh" d="M${xy(pts[partIdx - 1], partIdx - 1)}L${xy(pts[partIdx], partIdx)}"/>` : "";
  let grid = "";
  for (let v = lo; v <= hi + 0.5; v += st) grid += `<span class="c2-g" style="top:${Y(v).toFixed(2)}%"><em>${v ? gbpK(v) : "0"}</em></span>`;
  const end = full[lastFull], ex = X(lastFull), ey = Y(end.v);
  const spots = pts.map((p, i) => ({ x: X(i), y: Y(p.v) })), here = { x: ex, y: ey };
  const top1 = endTop(spots, here, o.short ? 170 : 210, [440, 520, 600, 680, 760], 82, 23), top2 = endTop(spots, here, o.short ? 150 : 180, [222, 238, 254, 270, 290], 76, 22);
  // The highest and lowest full points are named in the list under the chart, but only when there is no tie.
  const vs = full.map((p) => p.v), top = Math.max(...vs), bot = Math.min(...vs);
  const tag = (p) => (p.part || full.length < 3 ? "" : p.v === top && vs.filter((v) => v === top).length === 1 ? "<i>High</i>" : p.v === bot && vs.filter((v) => v === bot).length === 1 ? "<i>Low</i>" : "");
  const html = `<div class="c2-lc${o.cls ? " " + o.cls : ""}" role="img" aria-label="${esc(o.label || "")}"><div class="c2-pl">${grid}<div class="c2-w">` +
    `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="c2-ar2" d="${area}"/><path class="c2-ln" d="${line}"/>${dash}</svg>` +
    pts.map((p, i) => `<span class="c2-pt${p.part ? " c2-pp" + (p === off ? (p.v > hi ? " c2-po u" : " c2-po d") : "") : i === lastFull ? " c2-pe" : ""}" style="left:${X(i).toFixed(2)}%;top:${Y(p.v).toFixed(2)}%"></span>`).join("") +
    `<span class="c2-end${ex > 45 ? "" : " c2-el"}" style="left:${ex.toFixed(2)}%;--t:${top1}px;--tm:${top2}px">${gbp(end.v)}</span></div>` +
    pts.map((p, i) => `<span class="c2-hit" style="left:${(at[i] / n * 100).toFixed(2)}%;width:${(100 / n).toFixed(2)}%" data-t="${esc(p.t)}"></span>`).join("") +
    `</div><ol class="c2-x" style="grid-template-columns:repeat(${n},minmax(0,1fr))">` +
    Array.from({ length: n }, (_, k) => { const p = pts[at.indexOf(k)]; if (!p) return `<li><span>${esc(o.slot ? o.slot(k) : "")}</span><b>\u2013</b></li>`;
      return `<li${p.part ? ' class="c2-xp"' : ""}><span>${esc(p.x)}${p.x2 ? ` <small>${esc(p.x2)}</small>` : ""}</span><b>${gbpK(p.v).replace("\u00a3", "<em>\u00a3</em>")}</b>${p.part ? "<i>so far</i>" : tag(p)}</li>`; }).join("") + `</ol></div>`;
  return { html, lo, off };
}
const scaleNote = (lc, what) => (lc.lo > 0 ? ` The price scale starts at ${gbp(lc.lo)}, not at zero, so the changes are easier to see.` : "") +
  (lc.off ? ` ${what} so far, at ${gbp(lc.off.v)}, is ${lc.off.v > lc.lo ? "above the top" : "below the bottom"} of the scale, which is set by the full ${what.startsWith("Q") ? "quarters" : "years"}.` : "");

// ---------- How <place> prices have moved (town, postcode and neighbourhood reports) ----------
// x: what render.js chartSection worked out: o (the report), place, shown (quarters on the chart), hi (highest full
// quarter), note (its sentence on the part quarter), label (its summary of every figure). The rules on which quarters
// show are render.js's; only the drawing differs.
export function trendSection(x) {
  const { o, place, shown, hi, note, label } = x;
  const pts = shown.map((q) => ({ x: `Q${q.q}`, x2: String(q.y), v: q.med, n: q.n, part: !!q.part,
    t: `Q${q.q} ${q.y}${q.part ? " so far" : ""}: ${gbp(q.med)} from ${plural(q.n, "sale", "sales")}` }));
  const lc = lineChart(pts, { label });
  const c = o.chg;
  const big = c == null ? "" : arrow(c) + countUp(c === 0 ? "0.0%" : signed(c), Math.abs(c), 1, c > 0 ? "+" : c < 0 ? "\u2212" : "", "%");
  const words = c == null ? "" : `${c === 0 ? "no change" : c > 0 ? "up" : "down"} in a year: ${gbp(o.med)} in the 12 months to ${monthOf(o.latest)}, against ${gbp(o.prev)} in the 12 months before.`;
  const tied = shown.filter((q) => !q.part && q.med === hi.med).map((q) => `Q${q.q} ${q.y}`);
  const peak = tied.length > 1 ? `${tied.slice(0, -1).join(", ")} and ${tied[tied.length - 1]} were the joint highest full quarters` : `The highest full quarter was Q${hi.q} ${hi.y}`;
  return `<h2 id="trend">How ${esc(place)} prices have moved</h2>
<p>The middle sold price in each three months. ${peak}, at ${gbp(hi.med)}.${(note || "").replace("The striped bar is", "The dashed end of the line is")}</p>
<figure class="rp-viz c2 c2-tr">${head("Middle sold price, quarter by quarter", big, words)}${lc.html}` +
    `<p class="rp-vs">Each point is the middle price of the homes sold in those three months.${shown.some((q) => q.part) ? (lc.off ? " The dashed line runs to a quarter still filling up; the arrow on the edge marks it." : " The hollow point on the dashed line is a quarter still filling up.") : ""}${scaleNote(lc, (shown.find((q) => q.part) ? `Q${shown.find((q) => q.part).q} ${shown.find((q) => q.part).y}` : ""))}</p></figure>`;
}

// ---------- prices by type of home: sorted dearest first, one steel ramp (darker = dearer), share of sales as text ----------
export function typeChart(rows, place) {
  if (rows.length < 2) return "";
  const n = rows.reduce((a, t) => a + t.n, 0), pc = (t) => Math.max(1, Math.round((t.n / n) * 100));
  const sorted = rows.slice().sort((a, b) => b.med - a.med);
  return `<figure class="rp-viz c2 c2-type">${head("Middle sold price by type of home")}` +
    bars(sorted.map((t, i) => ({ l: TYPE[t.t], sub: `${plural(t.n, "sale", "sales")} \u00b7 ${pc(t)}%`, v: t.med, txt: gbp(t.med), c: ramp(sorted.length - 1 - i, sorted.length),
      t: `${TYPE[t.t]}: ${gbp(t.med)}, from ${plural(t.n, "sale", "sales")} (${pc(t)}% of the ${num(n)} in ${place})` }))) +
    `<p class="rp-vs">Dearest first. The darker the bar, the higher the price. Under each type, its share of the ${num(n)} sales.</p></figure>`;
}

// ---------- change in a year by postcode, rises and falls either side of zero ----------
// The headline counts the larger side (never "0 rose"), then the other side and any that stayed level.
function moved(up, down, lvl, of) {
  const lead = up >= down && up ? [up, "rose"] : down ? [down, "fell"] : [lvl, "stayed level"], rest = [];
  if (lead[1] !== "rose" && up) rest.push(`${num(up)} rose`);
  if (lead[1] !== "fell" && down) rest.push(`${num(down)} fell`);
  if (lead[1] !== "stayed level" && lvl) rest.push(`${num(lvl)} stayed level`);
  return [countUp(num(lead[0]), lead[0]), `${of} ${lead[1]} in a year${rest.length ? `; ${rest.join(" and ")}` : ""}.`];
}
// swingNote = render.js's sentence on very big moves, shown when a postcode on the chart moved 10% or more.
export function changeChart(dists, name, link, swingNote = "") {
  const rows = dists.filter((d) => d.chg != null).sort((a, b) => b.chg - a.chg);
  if (rows.length < 3) return "";
  const show = rows.length > 14 ? rows.slice(0, 7).concat(rows.slice(-7)) : rows;
  const up = rows.filter((d) => d.chg > 0).length, down = rows.filter((d) => d.chg < 0).length;
  const [big, words] = moved(up, down, rows.length - up - down, `of the ${rows.length} ${name} postcodes with figures for both years`);
  return `<figure class="rp-viz c2 c2-chg">${head("Change in a year by postcode", big, esc(words))}` +
    `<p class="rp-vs">Bars to the right rose, bars to the left fell.${rows.length > 14 ? " The seven biggest rises and the seven biggest falls." : ""}${swingNote && show.some((d) => Math.abs(d.chg) >= 10) ? " " + swingNote : ""}</p>` +
    diverge(show.map((d) => ({ l: link(d), sub: plural(d.n, "sale", "sales"), c: d.chg, t: `${d.d} ${d.name}: ${signed(d.chg)}, middle price ${gbp(d.med)} from ${plural(d.n, "sale", "sales")}` }))) + `</figure>`;
}

// ---------- the same bars as render.js barChart, drawn for each use ----------
// Asking prices and rents by number of bedrooms: the steel ramp, lighter for fewer bedrooms. rows: [label, value, text, note]
export function bedBars(caption, rows, hue, what, note) {
  if (rows.length < 2) return "";
  return `<figure class="rp-viz c2 c2-beds">${head(esc(caption))}${note ? `<p class="rp-vs">${esc(note)}</p>` : ""}` +
    bars(rows.map((r, i) => ({ l: esc(r[0]), sub: r[3] ? esc(r[3]) : "", v: r[1], txt: esc(r[2]), c: ramp(i, rows.length), t: r[0] + ": " + r[2] + (r[3] ? ", " + r[3] : "") }))) + `</figure>`;
}
// Kinds of crime: one hue, most reported first.
export function crimeBars(caption, rows) {
  if (rows.length < 2) return "";
  const s = rows.slice().sort((a, b) => b[1] - a[1]);
  return `<figure class="rp-viz c2 c2-crime">${head(esc(caption))}` + bars(s.map((r) => ({ l: esc(r[0]), v: r[1], txt: esc(r[2]), c: BLUE, t: r[0] + ": " + r[2] }))) + `</figure>`;
}
// A street and the area around it: the street in steel, the wider areas in grey. rows: [label, value, text, period]
export function streetVsArea(caption, rows) {
  if (rows.length < 2) return "";
  return `<figure class="rp-viz c2 c2-sva">${head(esc(caption))}` +
    bars(rows.map((r, i) => ({ l: esc(r[0]), sub: r[3] ? `sales over ${esc(r[3])}` : "", v: r[1], txt: esc(r[2]), c: i ? GREY : BLUE, hl: !i, t: `${r[0]}: ${r[2]}, sales over ${r[3]}` }))) + `</figure>`;
}
// A street year by year: a short price line; this year, still filling up, is the dashed end. rows: [label, value, text, sales]
export function streetYears(caption, rows) {
  if (rows.length < 2) return "";
  const y0 = parseInt(rows[0][0], 10);
  const pts = rows.map((r) => { const part = / so far$/.test(r[0]), y = r[0].replace(/ so far$/, "");
    return { x: y, x2: "", at: +y - y0, v: r[1], part, t: `${r[0]}: ${r[2]} from ${r[3]}` }; });
  const lc = lineChart(pts, { label: caption + ": " + rows.map((r) => `${r[0]} ${r[2]} (${r[3]})`).join(", "), cls: "c2-short", short: true, slot: (k) => String(y0 + k), partScale: true });
  return `<figure class="rp-viz c2 c2-yr">${head(esc(caption))}${lc.html}<p class="rp-vs">Each point is the middle price of that year's sales; the number of sales is in the table.${pts.some((p) => p.part) ? " This year is still filling up, so its point is hollow." : ""}${pts.some((p, i) => i && p.at - pts[i - 1].at > 1) ? " A dash marks a year with too few sales for a fair figure." : ""}${scaleNote(lc, (pts.find((p) => p.part) || {}).x || "")}</p></figure>`;
}
// Middle time on the market by postcode, quickest first, with the figure for the whole town as a dashed line.
// rows: [postcode, days, text, area]; da = render.js domAcross(); inName = "in Birmingham" or "across Staffordshire"
export function fastBars(caption, rows, hue, what, note, da, inName) {
  if (rows.length < 2 || !da) return "";
  const max = Math.max(...rows.map((r) => r[1]), da.dom) * 1.12;
  const word = da.dn === 1 ? "Middle" : "Typical";
  return `<figure class="rp-viz c2 c2-fast">${head("Time on the market for homes still for sale",
    countUp(plural(da.dom, "day", "days"), da.dom, 0, "", da.dom === 1 ? " day" : " days"),
    da.dn === 1 ? `the middle time on the market ${esc(inName)}.` : `a typical time on the market ${esc(inName)}, from ${da.dn} postcodes, weighted by how many homes each has for sale.`)}` +
    (note ? `<p class="rp-vs">${esc(note)}</p>` : "") +
    bars(rows.map((r, i) => ({ l: esc(r[0]), sub: esc(r[3] || ""), v: r[1], txt: esc(r[2]), c: i ? BLUE : "#24557C", hl: !i, t: `${r[0]} ${r[3] || ""}: ${r[2]}` })),
      { max, ref: { v: da.dom, label: `${word} ${esc(inName)}: ${plural(da.dom, "day", "days")}` } }) + `</figure>`;
}

// ---------- the market right now: homes listed, as one bar split into for sale and under offer ----------
// fs, so = homes for sale and under offer; sp = the share under offer as PropertyData gives it (else worked out here).
export function nowCounts(fs, so, sp, where) {
  if (!(fs > 0) || so == null) return "";
  const tot = fs + so, p = sp != null ? Math.round(sp) : Math.round((so / tot) * 100);
  return `<figure class="rp-viz c2 c2-now">${head(`Homes listed ${esc(where)} right now`, countUp(num(tot), tot), `homes listed: ${num(fs)} for sale and ${num(so)} under offer (sold subject to contract).`)}` +
    `<div class="c2-stk" aria-hidden="true"><i style="flex:${fs} 1 0;background:${BLUE}" data-t="For sale: ${num(fs)}"></i>${so ? `<i style="flex:${so} 1 0;background:${FALL}" data-t="Under offer: ${num(so)} (${p}%)"></i>` : ""}</div>` +
    `<ul class="c2-leg"><li><i style="background:${BLUE}"></i>For sale <b>${num(fs)}</b></li><li><i style="background:${FALL}"></i>Under offer <b>${num(so)}</b> (${p}%)</li></ul></figure>`;
}

// ---------- estate agent fees: our 1.2% against a typical high-street agent at 1.5%, both including VAT ----------
// name = "in Birmingham" or "across Staffordshire"; M = the local middle price; rows = render.js's fee rows (the
// first is ours). 1.5% including VAT is the middle of the 1.2% to 1.8% the page gives for high-street agents.
export function feeChart(name, M, rows) {
  const ours = rows[0].lo, typ = r10(Math.round(M * 0.0125 * 1.2)), save = typ - ours;
  const label = `What a seller pays on a ${gbp(M)} home ${name}, including VAT: Assured Estates at 1.2% ${gbp(ours)}; a typical high-street agent at 1.5% ${gbp(typ)}; ${gbp(save)} less with us`;
  return `<figure class="rp-viz c2 c2-fee" aria-label="${esc(label)}">${head(`What a seller pays on a ${gbp(M)} home`, countUp(gbp(save), save, 0, "\u00a3"),
    `less with us than with a typical high-street agent at 1.5%, on a home at the middle sold price ${esc(name)}.`)}` +
    bars([{ l: "Assured Estates", sub: "1.2% including VAT", v: ours, txt: gbp(ours), c: BLUE, hl: true, t: `Assured Estates: ${gbp(ours)} (1.2% including VAT)` },
      { l: "Typical high-street agent", sub: "1.5% including VAT", v: typ, txt: gbp(typ), c: GREY, t: `Typical high-street agent: ${gbp(typ)} (1.5% including VAT)` }], { max: typ, cls: "c2-hero" }) +
    `<p class="rp-vs">All figures include VAT. 1.5% is the middle of the 1.2% to 1.8% most high-street agents charge. The table below has every way to sell, with its range. Where a table further down gives 1.8%, that is the top of the range.</p></figure>`;
}

// ---------- the hub: middle price by town, then the change in a year by town ----------
export function townChart(towns, month) {
  const rows = towns.filter((t) => !t.county && t.med).sort((a, b) => b.med - a.med || a.name.localeCompare(b.name));
  if (rows.length < 2) return "";
  const top = rows[0], low = rows[rows.length - 1];
  const price = `<figure class="rp-viz c2 c2-town">${head("Middle sold price by town", countUp(gbp(top.med), top.med, 0, "\u00a3"),
    `in ${esc(top.name)}, the highest of the ${rows.length} towns, against ${gbp(low.med)} in ${esc(low.name)}. Homes sold in the 12 months to ${month}.`)}` +
    bars(rows.map((t, i) => ({ l: esc(t.name), v: t.med, txt: gbp(t.med), c: BLUE, t: `${t.name}: ${gbp(t.med)} from ${plural(t.n, "sale", "sales")}` })), { cls: "c2-tight" }) + `</figure>`;
  const ch = rows.filter((t) => t.chg != null).sort((a, b) => b.chg - a.chg || a.name.localeCompare(b.name));
  if (ch.length < 3) return price;
  const up = ch.filter((t) => t.chg > 0), down = ch.filter((t) => t.chg < 0), lvl = ch.length - up.length - down.length;
  const say = `Prices rose in ${num(up.length)} of the ${ch.length} towns and fell in ${num(down.length)}${lvl ? `; ${num(lvl)} stayed level` : ""}.` +
    (up.length ? ` ${esc(ch[0].name)} rose most, ${signed(ch[0].chg)}.` : "") + (down.length ? ` ${esc(ch[ch.length - 1].name)} fell most, ${signed(ch[ch.length - 1].chg)}.` : "");
  return price + `<h3 id="change">Change in a year by town</h3>
<p>The middle sold price in the 12 months to ${month}, against the 12 months before. ${say}</p>` +
    `<figure class="rp-viz c2 c2-chg">${head("Change in a year by town", ...moved(up.length, down.length, lvl, `of the ${ch.length} towns`))}` +
    `<p class="rp-vs">Bars to the right rose, bars to the left fell. Under each town, its sales in the latest 12 months.</p>` +
    diverge(ch.map((t) => ({ l: `<a href="/house-prices/${esc(t.slug)}">${esc(t.name)}</a>`, sub: plural(t.n, "sale", "sales"), c: t.chg, t: `${t.name}: ${signed(t.chg)}, middle price ${gbp(t.med)} from ${plural(t.n, "sale", "sales")}` })), "c2-dvgw") + `</figure>`;
}

// ---------- styles and the small script, added once to every report page when the switch is on ----------
const SERIF = 'Fraunces,"Gilda Display",Georgia,serif';
const CSS = `<style id="c2-css">
.rp .c2{margin:18px 0 16px;padding:20px 22px 16px;background:#fff;border:1px solid #D8DDE2;border-radius:0;color:#1E2328}
.rp .c2 figcaption.c2-k{margin:0 0 8px;font-size:12px;line-height:1.4;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#56606A}
.rp .c2 .c2-big{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:0 0 14px}
.rp .c2 .c2-big>b{display:block;font-family:${SERIF};font-weight:400;font-size:42px;line-height:1.05;letter-spacing:-.01em;color:#1E2328;font-variant-numeric:tabular-nums;white-space:nowrap}
.rp .c2 .c2-big>span:last-child{flex:1 1 240px;min-width:0;font-size:15px;line-height:1.45;color:#56606A}
.rp .c2 .c2-ar{display:inline-flex;align-items:center;justify-content:center;flex:none;width:30px;height:30px;font-size:13px;line-height:1;color:#fff;background:#8A949E}
.rp .c2 .c2-ar.u{background:${RISE}}.rp .c2 .c2-ar.d{background:${FALL}}
.rp .c2 .c2-big .c2-ar{margin-right:-6px}
.rp .c2 p.rp-vs{margin:0 0 12px;font-size:13.5px;line-height:1.5;color:#56606A}
.rp .c2 .c2-bars+p.rp-vs,.rp .c2 .c2-lc+p.rp-vs{margin:14px 0 0}
.c2-bars{position:relative;--lw:190px;--vw:100px}
.c2-r{display:grid;grid-template-columns:var(--lw) minmax(0,1fr) var(--vw);align-items:center;gap:12px;padding:5px 0;font-size:15px;line-height:1.25}
.c2-r>b{text-align:right;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;color:#1E2328}
.c2-l{min-width:0;overflow-wrap:break-word;color:#1E2328}.c2-l small{display:block;margin-top:2px;font-size:12.5px;color:#56606A;font-weight:400}
.rp .c2 .c2-l a{color:#1E2328;font-weight:700;text-decoration:underline;text-decoration-color:#B8C2CC;text-underline-offset:3px}.rp .c2 .c2-l a:hover{text-decoration-color:#1E2328}
.c2-hl .c2-l{font-weight:700}
.c2-b{position:relative;display:block;height:18px}
.c2-b i{display:block;height:100%;border-radius:0 4px 4px 0;transform-origin:0 50%}
.c2-r:hover .c2-b i{filter:brightness(.9)}
.c2-hero .c2-b{height:24px}.c2-hero .c2-r{padding:8px 0;font-size:16px}.c2-hero .c2-r>b{font-size:18px}
.c2-tight .c2-r{padding:3px 0}.c2-tight .c2-b{height:16px}
.c2-hasref{padding-top:26px}
.c2-ref{position:absolute;top:0;bottom:0;z-index:1;left:calc(var(--lw) + 12px + (100% - var(--lw) - var(--vw) - 24px) * var(--p));border-left:1.5px dashed #56606A;pointer-events:none}
.c2-ref em{position:absolute;top:0;left:6px;font-style:normal;font-size:12.5px;font-weight:700;color:#1E2328;white-space:nowrap;background:#fff;padding:0 4px}.c2-refr em{left:auto;right:6px}
.c2-dvg .c2-z{background:linear-gradient(90deg,transparent calc(50% - .75px),#D8DDE2 calc(50% - .75px),#D8DDE2 calc(50% + .75px),transparent calc(50% + .75px))}
.c2-dvg .c2-z i{position:absolute;top:0;bottom:0}
.c2-dvg .c2-z i.u{left:calc(50% + 1px);background:${RISE};transform-origin:0 50%}
.c2-dvg .c2-z i.d{right:calc(50% + 1px);background:${FALL};border-radius:4px 0 0 4px;transform-origin:100% 50%}
.c2-dvg .c2-z i.f{left:calc(50% - 2px);width:4px!important;background:#8A949E;border-radius:0}
.c2-dvg .c2-r>b{display:flex;align-items:center;justify-content:flex-end;gap:7px}
.c2-dvg .c2-r>b .c2-ar{width:18px;height:18px;font-size:9px}
.c2-dvg{--lw:170px;--vw:92px}.c2-dvgw{--lw:210px}
.c2-stk{display:flex;gap:2px;height:24px;margin:2px 0 10px}.c2-stk i{display:block;min-width:3px}.c2-stk i:last-child{border-radius:0 4px 4px 0}
.c2-leg{display:flex;flex-wrap:wrap;gap:6px 22px;list-style:none;margin:0;padding:0;font-size:14px;color:#56606A}
.c2-leg li{display:flex;align-items:center;gap:7px;margin:0}.c2-leg i{width:12px;height:12px;flex:none}.c2-leg b{color:#1E2328;font-variant-numeric:tabular-nums}
.c2-lc{position:relative;margin:4px 0 0}
.c2-pl{position:relative;height:210px;margin:0 0 0 46px}
.c2-g{position:absolute;left:0;right:0;height:0;border-top:1px solid #E4E7EA}
.c2-g em{position:absolute;right:calc(100% + 8px);top:-8px;font-style:normal;font-size:12px;line-height:16px;color:#56606A;font-variant-numeric:tabular-nums;white-space:nowrap}
.c2-w{position:absolute;inset:0}
.c2-w svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.c2-ar2{fill:${BLUE};fill-opacity:.1;stroke:none}
.c2-ln{fill:none;stroke:${BLUE};stroke-width:2;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
.c2-dsh{stroke-dasharray:5 5;stroke-linecap:butt}
.c2-pt{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:${BLUE};box-shadow:0 0 0 2px #fff;pointer-events:none}
.c2-pe{width:14px;height:14px;margin:-7px 0 0 -7px;background:#24557C}
.c2-pp{background:#fff;border:2px solid ${BLUE};width:12px;height:12px;margin:-6px 0 0 -6px}
.c2-po{width:0;height:0;border-radius:0;background:none;box-shadow:none;border:0;border-left:8px solid transparent;border-right:8px solid transparent;margin:-1px 0 0 -8px}
.c2-po.u{border-bottom:13px solid ${BLUE}}.c2-po.d{border-top:13px solid ${BLUE};margin-top:-12px}
.c2-end{position:absolute;top:var(--t);transform:translateX(calc(-100% + 10px));font-size:14px;font-weight:700;line-height:17px;color:#1E2328;white-space:nowrap;background:#fff;padding:2px 6px;border:1px solid #D8DDE2;pointer-events:none;font-variant-numeric:tabular-nums}
.c2-end.c2-el{transform:translateX(-10px)}
.c2-hit{position:absolute;top:0;bottom:0;z-index:2;cursor:default}
.c2-hit:hover:after{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:1px solid #B8C2CC}
.c2-x{display:grid;list-style:none;margin:10px 0 0 46px;padding:0;text-align:center}
.c2-x li{margin:0;padding:0 2px;font-size:12.5px;line-height:1.3;color:#56606A}
.c2-x li span{display:block;white-space:nowrap}.c2-x small{font-size:inherit}
.c2-x b{display:block;margin-top:2px;font-size:13.5px;font-weight:700;color:#1E2328;font-variant-numeric:tabular-nums}
.c2-x i{display:block;font-style:normal;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#56606A}
.c2-x .c2-xp b{font-weight:600}.c2-x em{font-style:normal}
.c2-short .c2-pl{height:170px}
.c2-tip{position:fixed;z-index:2147483000;max-width:260px;padding:7px 10px;background:#1E2328;color:#fff;font-size:13px;font-weight:600;line-height:1.35;pointer-events:none;box-shadow:0 6px 18px rgba(30,35,40,.22);opacity:0;transition:opacity .12s}
.c2-tip.on{opacity:1}
.c2-arm .c2-b i,.c2-arm .c2-stk{transform:scaleX(0)}.c2-arm .c2-stk{transform-origin:0 50%}
.c2-in .c2-b i,.c2-in .c2-stk{transition:transform .55s cubic-bezier(.22,.8,.3,1);transition-delay:min(calc(var(--i,0) * 30ms),200ms)}
.c2-arm .c2-w{clip-path:inset(-20px 100% -20px -20px)}
.c2-in .c2-w{clip-path:inset(-20px -20px -20px -20px);transition:clip-path .7s ease-out}
.c2-arm .c2-end{opacity:0}.c2-in .c2-end{transition:opacity .2s .55s}
/* The older charts that stay (plain-English cards, market now cards, compare two areas): the same look. */
.rp .rp-pe-c{border-radius:0;border-color:#D8DDE2}
.rp .rp-pe-tr polyline{stroke:${BLUE}}.rp .rp-pe-tr circle{fill:${BLUE}}
.rp .rp-pe-ar{border-radius:0}.rp .rp-pe-ar.u{background:${RISE}}.rp .rp-pe-ar.d{background:${FALL}}.rp .rp-pe-ar.f{background:#8A949E}
.rp .rp-pe-rng{border-radius:0;background:linear-gradient(90deg,#D6E3EF,${BLUE})}
.rp .rp-pe-gg span{border-radius:0}.rp .rp-pe-gg span:nth-child(1){background:${RISE}}.rp .rp-pe-gg span:nth-child(2){background:#77A2C8}.rp .rp-pe-gg span:nth-child(3){background:#D8DDE2}
.rp .rp-nv-t,.rp .rp-nv-t i,.rp .rp-nv-r,.rp .rp-nv-r span,.rp .rp-nv-s span{border-radius:0}
.rp .rp-nv-t i{border-radius:0 4px 4px 0}
.rp .rp-nv-b .rp-nv-t:nth-of-type(1) i{background:${FALL}!important}.rp .rp-nv-b .rp-nv-t:nth-of-type(2) i{background:${BLUE}!important}
.rp .rp-nv-r span{background:#A9C4DD}.rp .rp-nv-s span.on{background:#1E2328}
.rp .rp-cmp-out .rp-hb .rp-ht{background:none}.rp .rp-cmp-out .rp-hb .rp-ht i{border-radius:0 4px 4px 0}
.rp .rp-cmp-out .rp-hb:nth-of-type(1) .rp-ht i{background:${BLUE}!important}.rp .rp-cmp-out .rp-hb:nth-of-type(2) .rp-ht i{background:${GREY}!important}
@media(max-width:600px){
.rp .c2{padding:16px 14px 12px}
.rp .c2 .c2-big>b{font-size:36px}.rp .c2 .c2-big>span:last-child{font-size:14px;flex-basis:100%}
.c2-r{grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:6px 0;font-size:14.5px}
.c2-r .c2-l{grid-column:1}.c2-r>b{grid-column:2;grid-row:1}.c2-r .c2-b{grid-column:1/-1;grid-row:2;margin-top:4px}
.c2-l small{display:inline;margin:0 0 0 6px;font-size:12.5px}
.c2-hasref{padding-top:0}
.c2-ref{position:static;display:block;border-left:0}.c2-ref em,.c2-refr em{position:static;display:block;margin:0 0 8px;padding:0;white-space:normal}.c2-ref em:before{content:"";display:inline-block;width:20px;margin:0 7px 4px 0;border-top:1.5px dashed #56606A;vertical-align:middle}
.c2-tight{--lw:122px;--vw:66px}.c2-tight .c2-r{grid-template-columns:var(--lw) minmax(0,1fr) var(--vw);gap:8px;padding:3px 0;font-size:13.5px}.c2-tight .c2-r .c2-b{grid-column:2;grid-row:1;margin:0;height:14px}.c2-tight .c2-r>b{grid-column:3}
.c2-hasref .c2-b:after{content:"";position:absolute;top:-6px;bottom:-6px;left:calc(100% * var(--p));border-left:1.5px dashed #56606A}
.c2-dvg{--lw:60px;--vw:68px}.c2-dvg .c2-r{grid-template-columns:var(--lw) minmax(0,1fr) var(--vw);gap:8px;padding:4px 0}.c2-dvg .c2-r .c2-b{grid-column:2;grid-row:1;margin:0}.c2-dvg .c2-r>b{grid-column:3}
.c2-dvg .c2-l small{display:block;margin:1px 0 0;font-size:11.5px}.c2-dvgw{--lw:104px;--vw:68px}.c2-dvgw .c2-l{font-size:13px}
.c2-hero .c2-l small{display:block;margin:2px 0 0}.c2-dvg .c2-r>b{gap:5px;font-size:14px}.c2-dvg .c2-r>b .c2-ar{width:15px;height:15px;font-size:8px}
.c2-pl{height:180px;margin-left:40px}.c2-short .c2-pl{height:150px}
.c2-g em{font-size:11px;right:calc(100% + 6px)}
.c2-x{margin-left:40px}.c2-x li{padding:0 1px;font-size:11px}.c2-x small{display:block}.c2-x b{font-size:11.5px}.c2-x em{display:none}.c2-x i{font-size:10px;letter-spacing:0;text-transform:none;white-space:nowrap}
.c2-end{top:var(--tm);font-size:13px;line-height:16px}
}
@media(prefers-reduced-motion:reduce){.c2 *{transition:none!important}}
</style>`;
// Tooltips on hover (or a tap) on anything with data-t, and the grow-in and count-up when a chart scrolls into view.
const JS = `<script>(function(){var d=document,W=window,cs=d.querySelectorAll(".c2");if(!cs.length)return;
var tp=d.createElement("div");tp.className="c2-tip";tp.setAttribute("aria-hidden","true");d.body.appendChild(tp);var on=0;
function place(x,y){var r=tp.getBoundingClientRect(),l=Math.min(Math.max(8,x-r.width/2),innerWidth-r.width-8),t=y-r.height-14;if(t<8)t=y+18;tp.style.left=l+"px";tp.style.top=t+"px";}
function show(el,x,y){on=el;tp.textContent=el.getAttribute("data-t");tp.classList.add("on");place(x,y);}
function hide(){on=0;tp.classList.remove("on");}
d.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse")return;var el=e.target.closest?e.target.closest(".c2 [data-t]"):0;if(el)show(el,e.clientX,e.clientY);else if(on)hide();});
d.addEventListener("pointerdown",function(e){if(e.pointerType==="mouse")return;var el=e.target.closest?e.target.closest(".c2 [data-t]"):0;if(!el||el===on){hide();return;}var r=el.getBoundingClientRect();show(el,e.clientX||r.left+r.width/2,e.clientY||r.top);});
W.addEventListener("scroll",function(){if(on)hide();},{passive:true});
if(!("IntersectionObserver" in W)||(W.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))return;
function count(f){f.querySelectorAll(".c2-n[data-v]").forEach(function(el){var v=+el.getAttribute("data-v"),k=+(el.getAttribute("data-d")||0),p=el.getAttribute("data-p")||"",s=el.getAttribute("data-s")||"",fin=el.textContent,t0=0;el.style.minWidth=Math.ceil(el.getBoundingClientRect().width)+"px";
function fm(x){var a=x.toFixed(k).split(".");a[0]=a[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,",");return p+a.join(".")+s;}
function st(ts){if(!t0)t0=ts;var q=Math.min(1,(ts-t0)/700);q=1-Math.pow(1-q,3);el.textContent=q<1?fm(v*q):fin;if(q<1)requestAnimationFrame(st);else el.style.minWidth="";}requestAnimationFrame(st);});}
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);var f=x.target;requestAnimationFrame(function(){f.classList.remove("c2-arm");f.classList.add("c2-in");count(f);});});},{threshold:.2});
cs.forEach(function(f){var r=f.getBoundingClientRect();if(r.top>innerHeight*.85||f.closest("details:not([open])")){f.classList.add("c2-arm");io.observe(f);}});
})();</script>`;
// What render.js adds to every report page next to its own styles: nothing at all while the switch is off.
export const C2_HEAD = CHARTS_V2 ? CSS : "";
export const C2_TAIL = CHARTS_V2 ? JS : "";
