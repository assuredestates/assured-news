// src/px-css.js
var PX_CSS = '.px-hero{position:relative;color:#fff;background:#1E2328;overflow:hidden;margin:0}.px-hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.px-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(22,26,30,.9) 0%,rgba(22,26,30,.7) 42%,rgba(22,26,30,.22) 100%)}.px-hero-in{position:relative;z-index:1;max-width:1280px;margin:0 auto;padding:40px 48px 56px;box-sizing:border-box;min-height:470px;display:flex;flex-direction:column;justify-content:flex-end}.px-hero .px-crumbs{font-size:13px;color:rgba(255,255,255,.78);margin:0 0 auto;padding-bottom:40px}.px-hero .px-crumbs a{color:rgba(255,255,255,.78);text-decoration:none}.px-hero .px-kick{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.8);margin:0 0 12px}.px-hero h1{font-weight:400;font-size:clamp(34px,4.4vw,58px);line-height:1.08;margin:0 0 16px;max-width:15em;color:#fff}.px-hero .px-lede{font-size:18px;line-height:1.55;max-width:36em;color:rgba(255,255,255,.92);margin:0 0 26px}.px-btns{display:flex;gap:12px;flex-wrap:wrap}a.px-btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;font-weight:600;font-size:15px;text-decoration:none;border:1px solid transparent;box-sizing:border-box}a.px-btn.px-w{background:#fff;color:#1E2328}a.px-btn.px-o{border-color:rgba(255,255,255,.75);color:#fff;background:transparent}a.px-btn.px-s{background:#2F4558;color:#fff}.px-facts{display:flex;flex-wrap:wrap;gap:8px 26px;margin:24px 0 0;padding:0;list-style:none;font-size:14px;color:rgba(255,255,255,.9)}.px-facts li{display:flex;align-items:center;gap:8px}.px-facts li:before{content:"";width:7px;height:7px;background:#fff;display:block;flex:none}@media (max-width:900px){.px-hero>img{position:relative;inset:auto;height:auto;aspect-ratio:16/9}.px-hero:after{display:none}.px-hero-in{padding:18px 20px 30px;min-height:0}.px-hero .px-lede{font-size:15.5px;margin-bottom:20px}.px-hero .px-crumbs{padding-bottom:16px;margin:0}.px-hero .px-btns{flex-wrap:nowrap;gap:10px}.px-hero a.px-btn{flex:1 1 0;padding:0 10px;font-size:14px;text-align:center;min-height:50px}.px-facts{gap:6px 18px;margin-top:18px;font-size:13px}}.px-hero.px-nop:after{display:none}.px-hero.px-nop .px-hero-in{min-height:0;padding-top:34px;padding-bottom:46px}.px-hero .px-crumbs span{margin:0 7px;opacity:.7}.px-hero~figure.ae-hero-img,.px-hero~* figure.ae-hero-img:not(.tp-photo2){display:none}.px-k-res~.wrap>.layout{margin-top:48px}.px-k-town~.wrap>.layout{margin-top:8px}.px-k-rep~.wrap>.layout{margin-top:36px}.px-band{max-width:1280px;margin:0 auto;padding:64px 48px;box-sizing:border-box}.px-band.px-tight{padding-top:40px;padding-bottom:40px}.px-grey{background:#F2F4F6}.px-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin:0 0 28px}.px-head h2{font-weight:400;font-size:clamp(26px,3vw,38px);line-height:1.15;margin:0;color:#1E2328}.px-head p{margin:8px 0 0;color:#56606A;font-size:16px;max-width:40em}.px-head a{color:#2F4558;font-weight:600;font-size:15px;white-space:nowrap;text-decoration:underline;text-underline-offset:4px}@media (max-width:900px){.px-band{padding:44px 20px}.px-head{display:block}.px-head a{display:inline-block;margin-top:12px}}.px-sold ul.hx-ours-grid{max-width:none;margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}@media (max-width:900px){.px-sold ul.hx-ours-grid{display:flex;justify-content:flex-start;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-left:20px;gap:14px;margin:0 -20px;padding:0 20px 8px;-webkit-overflow-scrolling:touch}.px-sold ul.hx-ours-grid>li{flex:0 0 78%;scroll-snap-align:start}}.px-sold .hx-ours-card a{display:block;color:inherit!important;text-decoration:none}.px-sold .hx-ours-img{overflow:hidden}.px-sold .hx-ours-img img{width:100%;height:100%;object-fit:cover;display:block}.px-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;counter-reset:px}.px-steps li{counter-increment:px;padding:26px 22px 24px;border-top:2px solid #1E2328;border-right:1px solid #DDE2E7;background:#fff}.px-steps li:last-child{border-right:0}.px-steps svg{width:34px;height:34px;stroke:#2F4558;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;display:block;margin:0 0 18px}.px-steps b{display:block;font-size:17px;color:#1E2328;margin:0 0 8px;font-weight:600}.px-steps b:before{content:counter(px) ". ";color:#8A949E;font-weight:500}.px-steps span{display:block;font-size:14.5px;line-height:1.55;color:#56606A}@media (max-width:1000px){.px-steps{grid-template-columns:1fr}.px-steps li{display:grid;grid-template-columns:46px 1fr;column-gap:14px;border-right:0;border-top:1px solid #DDE2E7;padding:18px 0}.px-steps li:first-child{border-top:2px solid #1E2328}.px-steps svg{grid-row:1 / span 2;margin:2px 0 0}}.px-tiles{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:#DDE2E7;border:1px solid #DDE2E7}.px-tiles li{background:#fff;padding:28px 26px}.px-tiles svg{width:32px;height:32px;stroke:#2F4558;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;display:block;margin:0 0 16px}.px-tiles b{display:block;font-size:17px;font-weight:600;color:#1E2328;margin:0 0 6px}.px-tiles span{display:block;font-size:14.5px;line-height:1.55;color:#56606A}@media (max-width:900px){.px-tiles{grid-template-columns:1fr 1fr}.px-tiles li{padding:22px 18px}}@media (max-width:600px){.px-tiles{grid-template-columns:1fr}.px-tiles li{display:grid;grid-template-columns:44px 1fr;column-gap:12px;padding:18px 16px}.px-tiles li>svg{grid-row:1 / span 3;margin:2px 0 0}.px-tiles li>a{grid-column:1 / -1}.px-tiles li.px-dark{display:block}}.px-routes{display:grid;grid-template-columns:1fr 1fr;gap:24px}.px-route{background:#fff;border:1px solid #DDE2E7;display:flex;flex-direction:column}.px-route img{display:block;width:100%;aspect-ratio:16/8;object-fit:cover}.px-route-in{padding:26px 26px 28px;display:flex;flex-direction:column;flex:1}.px-route small{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#56606A}.px-route h3{font-weight:400;font-size:26px;margin:8px 0 10px;color:#1E2328}.px-route ul{margin:0 0 22px;padding:0;list-style:none}.px-route li{position:relative;padding:7px 0 7px 22px;font-size:15px;line-height:1.5;color:#3C454D;border-bottom:1px solid #EEF1F4}.px-route li:before{content:"";position:absolute;left:2px;top:15px;width:7px;height:7px;background:#2F4558}.px-route a.px-btn{margin-top:auto;align-self:flex-start}@media (max-width:900px){.px-routes{grid-template-columns:1fr}}details.px-fold{border-top:1px solid #DDE2E7;border-bottom:1px solid #DDE2E7;margin:28px 0}details.px-fold>summary{cursor:pointer;list-style:none;padding:18px 34px 18px 0;font-size:18px;font-weight:600;color:#1E2328;position:relative}details.px-fold>summary::-webkit-details-marker{display:none}details.px-fold>summary:after{content:"+";position:absolute;right:4px;top:12px;font-size:26px;font-weight:300;color:#2F4558}details.px-fold[open]>summary:after{content:"\\2212"}details.px-fold>div{padding:0 0 18px}.px-tiles li.px-dark{background:#1E2328}.px-tiles li.px-dark b{color:#fff}.px-tiles li.px-dark span{color:rgba(255,255,255,.85)}.px-tiles li.px-cta b{font-size:20px;font-weight:400}.px-tiles li.px-cta span{margin-bottom:16px}.px-tiles li.px-cta a.px-btn{min-height:46px}.px-tiles a.px-t{display:block;text-decoration:none}.px-steps.px-n3{grid-template-columns:repeat(3,minmax(0,1fr))}.px-steps.px-n4{grid-template-columns:repeat(4,minmax(0,1fr))}.px-steps.px-n6{grid-template-columns:repeat(6,minmax(0,1fr))}@media (max-width:1000px){.px-steps.px-n3,.px-steps.px-n4,.px-steps.px-n6{grid-template-columns:1fr}}';

// src/charts2.js
var CHARTS_V2 = true;
var esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
var gbp = (n) => "\xA3" + num(n);
var gbpK = (n) => n >= 999500 ? "\xA3" + (n / 1e6).toFixed(2).replace(/0$/, "") + "m" : "\xA3" + Math.round(n / 1e3) + "k";
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var monthOf = (ymd2) => MONTHS[Math.floor(ymd2 / 100) % 100 - 1] + " " + Math.floor(ymd2 / 1e4);
var plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
var pct1 = (c) => Math.abs(c).toFixed(1) + "%";
var signed = (c) => (c > 0 ? "+" : c < 0 ? "\u2212" : "") + pct1(c);
var TYPE = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" };
var r10 = (x) => Math.round(x / 10) * 10;
var w = (v, max) => Math.max(0.6, Math.min(100, v / (max || 1) * 100)).toFixed(1) + "%";
var BLUE = "#2F6FA0";
var GREY = "#B8C2CC";
var RISE = "#1E9C86";
var FALL = "#C47A2A";
var RAMP = ["#77A2C8", "#4C80B0", "#2F6FA0", "#24557C"];
var ramp = (i, n) => RAMP[Math.max(0, RAMP.length - n) + i] || RAMP[RAMP.length - 1];
var arrow = (c) => `<span class="c2-ar ${c > 0 ? "u" : c < 0 ? "d" : "f"}" aria-hidden="true">${c > 0 ? "\u25B2" : c < 0 ? "\u25BC" : "\u25B6"}</span>`;
var countUp = (text, v, d = 0, p = "", s = "") => `<b class="c2-n" data-v="${v}"${d ? ` data-d="${d}"` : ""}${p ? ` data-p="${p}"` : ""}${s ? ` data-s="${s}"` : ""}>${text}</b>`;
var head = (kicker, big, words) => `<figcaption class="c2-k">${kicker}</figcaption>` + (big ? `<div class="c2-big">${big}<span>${words}</span></div>` : "");
function bars(rows, o = {}) {
  const max = o.max || Math.max(...rows.map((r) => r.v), 1);
  const p = o.ref ? Math.min(1, o.ref.v / max) : 0;
  const ref = o.ref ? `<span class="c2-ref${p > 0.55 ? " c2-refr" : ""}" aria-hidden="true"><em>${o.ref.label}</em></span>` : "";
  return `<div class="c2-bars${o.ref ? " c2-hasref" : ""}${o.cls ? " " + o.cls : ""}"${o.ref ? ` style="--p:${p.toFixed(4)}"` : ""}>${ref}` + rows.map((r, i) => `<div class="c2-r${r.hl ? " c2-hl" : ""}" style="--i:${i}"${r.t ? ` data-t="${esc(r.t)}"` : ""}><span class="c2-l">${r.l}${r.sub ? `<small>${r.sub}</small>` : ""}</span><span class="c2-b" aria-hidden="true"><i style="width:${w(r.v, max)};background:${r.c || BLUE}"></i></span><b>${r.txt}</b></div>`).join("") + `</div>`;
}
function diverge(rows, cls) {
  const max = Math.max(...rows.map((r) => Math.abs(r.c)), 1);
  return `<div class="c2-bars c2-dvg${cls ? " " + cls : ""}">` + rows.map((r, i) => {
    const wd = Math.max(0.8, Math.abs(r.c) / max * 50).toFixed(1);
    return `<div class="c2-r" style="--i:${i}"${r.t ? ` data-t="${esc(r.t)}"` : ""}><span class="c2-l">${r.l}${r.sub ? `<small>${r.sub}</small>` : ""}</span><span class="c2-b c2-z" aria-hidden="true"><i class="${r.c > 0 ? "u" : r.c < 0 ? "d" : "f"}" style="width:${wd}%"></i></span><b>${arrow(r.c)}${signed(r.c)}</b></div>`;
  }).join("") + `</div>`;
}
function niceScale(vals) {
  const mn = Math.min(...vals), mx = Math.max(...vals);
  const span = Math.max(mx - mn, mx * 0.1, 1), pad = span * 0.12, mid = (mn + mx) / 2;
  const STEPS = [100, 200, 250, 500, 1e3, 2e3, 2500, 5e3, 1e4, 2e4, 25e3, 5e4, 1e5, 2e5, 25e4, 5e5, 1e6];
  for (const st of STEPS) {
    const lo = Math.max(0, Math.floor((Math.min(mn, mid - span / 2) - pad) / st) * st), hi = Math.ceil((Math.max(mx, mid + span / 2) + pad) / st) * st;
    if ((hi - lo) / st <= 5) return { lo, hi, st };
  }
  return { lo: 0, hi: Math.ceil(mx / 1e6) * 1e6 || 1, st: 1e6 };
}
function endTop(pts, e, H, widths, bw, bh) {
  const right = e.x > 45, free = (top, lines) => widths.every((W) => {
    const px = pts.map((p) => [p.x / 100 * W, p.y / 100 * H]), ex = e.x / 100 * W;
    const l = right ? ex + 10 - bw : ex - 10, hit = (x, y2, m) => x > l - m && x < l + bw + m && y2 > top - m && y2 < top + bh + m;
    if (px.some(([x, y2]) => hit(x, y2, 9))) return false;
    if (lines) for (let i = 1; i < px.length; i++) for (let k = 1; k < 24; k++) {
      const f = k / 24;
      if (hit(px[i - 1][0] + (px[i][0] - px[i - 1][0]) * f, px[i - 1][1] + (px[i][1] - px[i - 1][1]) * f, 2)) return false;
    }
    return true;
  });
  const y = e.y / 100 * H, tops = [];
  for (let q = 0; q <= H - bh; q += 2) tops.push(q);
  tops.sort((a, b) => Math.abs(a + bh / 2 - y) - Math.abs(b + bh / 2 - y));
  const best = tops.find((q) => free(q, true));
  return best != null && Math.abs(best + bh / 2 - y) <= 46 ? best : tops.find((q) => free(q, false)) ?? 0;
}
function lineChart(pts, o = {}) {
  const at = pts.map((p, i) => p.at ?? i), n = Math.max(...at) + 1, { lo, hi, st } = niceScale(pts.filter((p) => o.partScale || !p.part).map((p) => p.v));
  const X = (i) => (at[i] + 0.5) / n * 100, Y = (v) => Math.min(100, Math.max(0, (hi - v) / (hi - lo) * 100));
  const off = pts.find((p) => p.part && (p.v > hi || p.v < lo));
  const full = pts.filter((p) => !p.part), lastFull = full.length - 1, partIdx = pts.findIndex((p) => p.part);
  const xy = (p, i) => `${(X(i) * 10).toFixed(1)},${Y(p.v).toFixed(2)}`;
  const line = full.map((p, i) => (i ? "L" : "M") + xy(p, i)).join("");
  const area2 = `M${(X(0) * 10).toFixed(1)},100L` + full.map((p, i) => xy(p, i)).join("L") + `L${(X(lastFull) * 10).toFixed(1)},100Z`;
  const dash = partIdx > 0 ? `<path class="c2-ln c2-dsh" d="M${xy(pts[partIdx - 1], partIdx - 1)}L${xy(pts[partIdx], partIdx)}"/>` : "";
  let grid = "";
  for (let v = lo; v <= hi + 0.5; v += st) grid += `<span class="c2-g" style="top:${Y(v).toFixed(2)}%"><em>${v ? gbpK(v) : "0"}</em></span>`;
  const end = full[lastFull], ex = X(lastFull), ey = Y(end.v);
  const spots = pts.map((p, i) => ({ x: X(i), y: Y(p.v) })), here = { x: ex, y: ey };
  const top1 = endTop(spots, here, o.short ? 170 : 210, [440, 520, 600, 680, 760], 82, 23), top2 = endTop(spots, here, o.short ? 150 : 180, [222, 238, 254, 270, 290], 76, 22);
  const vs = full.map((p) => p.v), top = Math.max(...vs), bot = Math.min(...vs);
  const tag2 = (p) => p.part || full.length < 3 ? "" : p.v === top && vs.filter((v) => v === top).length === 1 ? "<i>High</i>" : p.v === bot && vs.filter((v) => v === bot).length === 1 ? "<i>Low</i>" : "";
  const html = `<div class="c2-lc${o.cls ? " " + o.cls : ""}" role="img" aria-label="${esc(o.label || "")}"><div class="c2-pl">${grid}<div class="c2-w"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="c2-ar2" d="${area2}"/><path class="c2-ln" d="${line}"/>${dash}</svg>` + pts.map((p, i) => `<span class="c2-pt${p.part ? " c2-pp" + (p === off ? p.v > hi ? " c2-po u" : " c2-po d" : "") : i === lastFull ? " c2-pe" : ""}" style="left:${X(i).toFixed(2)}%;top:${Y(p.v).toFixed(2)}%"></span>`).join("") + `<span class="c2-end${ex > 45 ? "" : " c2-el"}" style="left:${ex.toFixed(2)}%;--t:${top1}px;--tm:${top2}px">${gbp(end.v)}</span></div>` + pts.map((p, i) => `<span class="c2-hit" style="left:${(at[i] / n * 100).toFixed(2)}%;width:${(100 / n).toFixed(2)}%" data-t="${esc(p.t)}"></span>`).join("") + `</div><ol class="c2-x" style="grid-template-columns:repeat(${n},minmax(0,1fr))">` + Array.from({ length: n }, (_, k) => {
    const p = pts[at.indexOf(k)];
    if (!p) return `<li><span>${esc(o.slot ? o.slot(k) : "")}</span><b>\u2013</b></li>`;
    return `<li${p.part ? ' class="c2-xp"' : ""}><span>${esc(p.x)}${p.x2 ? ` <small>${esc(p.x2)}</small>` : ""}</span><b>${gbpK(p.v).replace("\xA3", "<em>\xA3</em>")}</b>${p.part ? "<i>so far</i>" : tag2(p)}</li>`;
  }).join("") + `</ol></div>`;
  return { html, lo, off };
}
var scaleNote = (lc, what) => (lc.lo > 0 ? ` The price scale starts at ${gbp(lc.lo)}, not at zero, so the changes are easier to see.` : "") + (lc.off ? ` ${what} so far, at ${gbp(lc.off.v)}, is ${lc.off.v > lc.lo ? "above the top" : "below the bottom"} of the scale, which is set by the full ${what.startsWith("Q") ? "quarters" : "years"}.` : "");
function trendSection(x) {
  const { o, place, shown, hi, note, label } = x;
  const pts = shown.map((q) => ({
    x: `Q${q.q}`,
    x2: String(q.y),
    v: q.med,
    n: q.n,
    part: !!q.part,
    t: `Q${q.q} ${q.y}${q.part ? " so far" : ""}: ${gbp(q.med)} from ${plural(q.n, "sale", "sales")}`
  }));
  const lc = lineChart(pts, { label });
  const c = o.chg;
  const big = c == null ? "" : arrow(c) + countUp(c === 0 ? "0.0%" : signed(c), Math.abs(c), 1, c > 0 ? "+" : c < 0 ? "\u2212" : "", "%");
  const words = c == null ? "" : `${c === 0 ? "no change" : c > 0 ? "up" : "down"} in a year: ${gbp(o.med)} in the 12 months to ${monthOf(o.latest)}, against ${gbp(o.prev)} in the 12 months before.`;
  const tied = shown.filter((q) => !q.part && q.med === hi.med).map((q) => `Q${q.q} ${q.y}`);
  const peak = tied.length > 1 ? `${tied.slice(0, -1).join(", ")} and ${tied[tied.length - 1]} were the joint highest full quarters` : `The highest full quarter was Q${hi.q} ${hi.y}`;
  return `<h2 id="trend">How ${esc(place)} prices have moved</h2>
<p>The middle sold price in each three months. ${peak}, at ${gbp(hi.med)}.${(note || "").replace("The striped bar is", "The dashed end of the line is")}</p>
<figure class="rp-viz c2 c2-tr">${head("Middle sold price, quarter by quarter", big, words)}${lc.html}<p class="rp-vs">Each point is the middle price of the homes sold in those three months.${shown.some((q) => q.part) ? lc.off ? " The dashed line runs to a quarter still filling up; the arrow on the edge marks it." : " The hollow point on the dashed line is a quarter still filling up." : ""}${scaleNote(lc, shown.find((q) => q.part) ? `Q${shown.find((q) => q.part).q} ${shown.find((q) => q.part).y}` : "")}</p></figure>`;
}
function typeChart(rows, place) {
  if (rows.length < 2) return "";
  const n = rows.reduce((a, t) => a + t.n, 0), pc = (t) => Math.max(1, Math.round(t.n / n * 100));
  const sorted = rows.slice().sort((a, b) => b.med - a.med);
  return `<figure class="rp-viz c2 c2-type">${head("Middle sold price by type of home")}` + bars(sorted.map((t, i) => ({
    l: TYPE[t.t],
    sub: `${plural(t.n, "sale", "sales")} \xB7 ${pc(t)}%`,
    v: t.med,
    txt: gbp(t.med),
    c: ramp(sorted.length - 1 - i, sorted.length),
    t: `${TYPE[t.t]}: ${gbp(t.med)}, from ${plural(t.n, "sale", "sales")} (${pc(t)}% of the ${num(n)} in ${place})`
  }))) + `<p class="rp-vs">Dearest first. The darker the bar, the higher the price. Under each type, its share of the ${num(n)} sales.</p></figure>`;
}
function moved(up, down, lvl, of) {
  const lead = up >= down && up ? [up, "rose"] : down ? [down, "fell"] : [lvl, "stayed level"], rest = [];
  if (lead[1] !== "rose" && up) rest.push(`${num(up)} rose`);
  if (lead[1] !== "fell" && down) rest.push(`${num(down)} fell`);
  if (lead[1] !== "stayed level" && lvl) rest.push(`${num(lvl)} stayed level`);
  return [countUp(num(lead[0]), lead[0]), `${of} ${lead[1]} in a year${rest.length ? `; ${rest.join(" and ")}` : ""}.`];
}
function changeChart(dists, name, link2, swingNote = "") {
  const rows = dists.filter((d) => d.chg != null).sort((a, b) => b.chg - a.chg);
  if (rows.length < 3) return "";
  const show2 = rows.length > 14 ? rows.slice(0, 7).concat(rows.slice(-7)) : rows;
  const up = rows.filter((d) => d.chg > 0).length, down = rows.filter((d) => d.chg < 0).length;
  const [big, words] = moved(up, down, rows.length - up - down, `of the ${rows.length} ${name} postcodes with figures for both years`);
  return `<figure class="rp-viz c2 c2-chg">${head("Change in a year by postcode", big, esc(words))}<p class="rp-vs">Bars to the right rose, bars to the left fell.${rows.length > 14 ? " The seven biggest rises and the seven biggest falls." : ""}${swingNote && show2.some((d) => Math.abs(d.chg) >= 10) ? " " + swingNote : ""}</p>` + diverge(show2.map((d) => ({ l: link2(d), sub: plural(d.n, "sale", "sales"), c: d.chg, t: `${d.d} ${d.name}: ${signed(d.chg)}, middle price ${gbp(d.med)} from ${plural(d.n, "sale", "sales")}` }))) + `</figure>`;
}
function bedBars(caption, rows, hue, what, note) {
  if (rows.length < 2) return "";
  return `<figure class="rp-viz c2 c2-beds">${head(esc(caption))}${note ? `<p class="rp-vs">${esc(note)}</p>` : ""}` + bars(rows.map((r, i) => ({ l: esc(r[0]), sub: r[3] ? esc(r[3]) : "", v: r[1], txt: esc(r[2]), c: ramp(i, rows.length), t: r[0] + ": " + r[2] + (r[3] ? ", " + r[3] : "") }))) + `</figure>`;
}
function crimeBars(caption, rows) {
  if (rows.length < 2) return "";
  const s = rows.slice().sort((a, b) => b[1] - a[1]);
  return `<figure class="rp-viz c2 c2-crime">${head(esc(caption))}` + bars(s.map((r) => ({ l: esc(r[0]), v: r[1], txt: esc(r[2]), c: BLUE, t: r[0] + ": " + r[2] }))) + `</figure>`;
}
function streetVsArea(caption, rows) {
  if (rows.length < 2) return "";
  return `<figure class="rp-viz c2 c2-sva">${head(esc(caption))}` + bars(rows.map((r, i) => ({ l: esc(r[0]), sub: r[3] ? `sales over ${esc(r[3])}` : "", v: r[1], txt: esc(r[2]), c: i ? GREY : BLUE, hl: !i, t: `${r[0]}: ${r[2]}, sales over ${r[3]}` }))) + `</figure>`;
}
function streetYears(caption, rows) {
  if (rows.length < 2) return "";
  const y0 = parseInt(rows[0][0], 10);
  const pts = rows.map((r) => {
    const part = / so far$/.test(r[0]), y = r[0].replace(/ so far$/, "");
    return { x: y, x2: "", at: +y - y0, v: r[1], part, t: `${r[0]}: ${r[2]} from ${r[3]}` };
  });
  const lc = lineChart(pts, { label: caption + ": " + rows.map((r) => `${r[0]} ${r[2]} (${r[3]})`).join(", "), cls: "c2-short", short: true, slot: (k) => String(y0 + k), partScale: true });
  return `<figure class="rp-viz c2 c2-yr">${head(esc(caption))}${lc.html}<p class="rp-vs">Each point is the middle price of that year's sales; the number of sales is in the table.${pts.some((p) => p.part) ? " This year is still filling up, so its point is hollow." : ""}${pts.some((p, i) => i && p.at - pts[i - 1].at > 1) ? " A dash marks a year with too few sales for a fair figure." : ""}${scaleNote(lc, (pts.find((p) => p.part) || {}).x || "")}</p></figure>`;
}
function fastBars(caption, rows, hue, what, note, da, inName) {
  if (rows.length < 2 || !da) return "";
  const max = Math.max(...rows.map((r) => r[1]), da.dom) * 1.12;
  const word = da.dn === 1 ? "Middle" : "Typical";
  return `<figure class="rp-viz c2 c2-fast">${head(
    "Time on the market for homes still for sale",
    countUp(plural(da.dom, "day", "days"), da.dom, 0, "", da.dom === 1 ? " day" : " days"),
    da.dn === 1 ? `the middle time on the market ${esc(inName)}.` : `a typical time on the market ${esc(inName)}, from ${da.dn} postcodes, weighted by how many homes each has for sale.`
  )}` + (note ? `<p class="rp-vs">${esc(note)}</p>` : "") + bars(
    rows.map((r, i) => ({ l: esc(r[0]), sub: esc(r[3] || ""), v: r[1], txt: esc(r[2]), c: i ? BLUE : "#24557C", hl: !i, t: `${r[0]} ${r[3] || ""}: ${r[2]}` })),
    { max, ref: { v: da.dom, label: `${word} ${esc(inName)}: ${plural(da.dom, "day", "days")}` } }
  ) + `</figure>`;
}
function nowCounts(fs, so, sp, where) {
  if (!(fs > 0) || so == null) return "";
  const tot = fs + so, p = sp != null ? Math.round(sp) : Math.round(so / tot * 100);
  return `<figure class="rp-viz c2 c2-now">${head(`Homes listed ${esc(where)} right now`, countUp(num(tot), tot), `homes listed: ${num(fs)} for sale and ${num(so)} under offer (sold subject to contract).`)}<div class="c2-stk" aria-hidden="true"><i style="flex:${fs} 1 0;background:${BLUE}" data-t="For sale: ${num(fs)}"></i>${so ? `<i style="flex:${so} 1 0;background:${FALL}" data-t="Under offer: ${num(so)} (${p}%)"></i>` : ""}</div><ul class="c2-leg"><li><i style="background:${BLUE}"></i>For sale <b>${num(fs)}</b></li><li><i style="background:${FALL}"></i>Under offer <b>${num(so)}</b> (${p}%)</li></ul></figure>`;
}
function feeChart(name, M, rows) {
  const ours = rows[0].lo, typ = r10(Math.round(M * 0.0125 * 1.2)), save2 = typ - ours;
  const label = `What a seller pays on a ${gbp(M)} home ${name}, including VAT: Assured Estates at 1.2% ${gbp(ours)}; a typical high-street agent at 1.5% ${gbp(typ)}; ${gbp(save2)} less with us`;
  return `<figure class="rp-viz c2 c2-fee" aria-label="${esc(label)}">${head(
    `What a seller pays on a ${gbp(M)} home`,
    countUp(gbp(save2), save2, 0, "\xA3"),
    `less with us than with a typical high-street agent at 1.5%, on a home at the middle sold price ${esc(name)}.`
  )}` + bars([
    { l: "Assured Estates", sub: "1.2% including VAT", v: ours, txt: gbp(ours), c: BLUE, hl: true, t: `Assured Estates: ${gbp(ours)} (1.2% including VAT)` },
    { l: "Typical high-street agent", sub: "1.5% including VAT", v: typ, txt: gbp(typ), c: GREY, t: `Typical high-street agent: ${gbp(typ)} (1.5% including VAT)` }
  ], { max: typ, cls: "c2-hero" }) + `<p class="rp-vs">All figures include VAT. 1.5% is the middle of the 1.2% to 1.8% most high-street agents charge. The table below has every way to sell, with its range. Where a table further down gives 1.8%, that is the top of the range.</p></figure>`;
}
function townChart(towns, month) {
  const rows = towns.filter((t) => !t.county && t.med).sort((a, b) => b.med - a.med || a.name.localeCompare(b.name));
  if (rows.length < 2) return "";
  const top = rows[0], low = rows[rows.length - 1];
  const price = `<figure class="rp-viz c2 c2-town">${head(
    "Middle sold price by town",
    countUp(gbp(top.med), top.med, 0, "\xA3"),
    `in ${esc(top.name)}, the highest of the ${rows.length} towns, against ${gbp(low.med)} in ${esc(low.name)}. Homes sold in the 12 months to ${month}.`
  )}` + bars(rows.map((t, i) => ({ l: esc(t.name), v: t.med, txt: gbp(t.med), c: BLUE, t: `${t.name}: ${gbp(t.med)} from ${plural(t.n, "sale", "sales")}` })), { cls: "c2-tight" }) + `</figure>`;
  const ch = rows.filter((t) => t.chg != null).sort((a, b) => b.chg - a.chg || a.name.localeCompare(b.name));
  if (ch.length < 3) return price;
  const up = ch.filter((t) => t.chg > 0), down = ch.filter((t) => t.chg < 0), lvl = ch.length - up.length - down.length;
  const say = `Prices rose in ${num(up.length)} of the ${ch.length} towns and fell in ${num(down.length)}${lvl ? `; ${num(lvl)} stayed level` : ""}.` + (up.length ? ` ${esc(ch[0].name)} rose most, ${signed(ch[0].chg)}.` : "") + (down.length ? ` ${esc(ch[ch.length - 1].name)} fell most, ${signed(ch[ch.length - 1].chg)}.` : "");
  return price + `<h3 id="change">Change in a year by town</h3>
<p>The middle sold price in the 12 months to ${month}, against the 12 months before. ${say}</p><figure class="rp-viz c2 c2-chg">${head("Change in a year by town", ...moved(up.length, down.length, lvl, `of the ${ch.length} towns`))}<p class="rp-vs">Bars to the right rose, bars to the left fell. Under each town, its sales in the latest 12 months.</p>` + diverge(ch.map((t) => ({ l: `<a href="/house-prices/${esc(t.slug)}">${esc(t.name)}</a>`, sub: plural(t.n, "sale", "sales"), c: t.chg, t: `${t.name}: ${signed(t.chg)}, middle price ${gbp(t.med)} from ${plural(t.n, "sale", "sales")}` })), "c2-dvgw") + `</figure>`;
}
var SERIF = 'Fraunces,"Gilda Display",Georgia,serif';
var CSS = `<style id="c2-css">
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
var JS = `<script>(function(){var d=document,W=window,cs=d.querySelectorAll(".c2");if(!cs.length)return;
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
})();<\/script>`;
var C2_HEAD = CHARTS_V2 ? CSS : "";
var C2_TAIL = CHARTS_V2 ? JS : "";

// src/centres.js
var CENTRES = {
  B1: [4059, 2870],
  B3: [4068, 2872],
  B4: [4077, 2872],
  B5: [4065, 2847],
  B6: [4077, 2896],
  B8: [4106, 2882],
  B9: [4110, 2866],
  B10: [4099, 2858],
  B11: [4094, 2841],
  B12: [4079, 2845],
  B13: [4080, 2825],
  B14: [4076, 2800],
  B15: [4054, 2856],
  B16: [4045, 2866],
  B17: [4027, 2847],
  B18: [4049, 2881],
  B19: [4067, 2888],
  B20: [4058, 2905],
  B21: [4042, 2897],
  B23: [4099, 2920],
  B24: [4117, 2911],
  B25: [4119, 2855],
  B26: [4143, 2848],
  B27: [4123, 2831],
  B28: [4107, 2815],
  B29: [4032, 2821],
  B30: [4045, 2803],
  B31: [4021, 2793],
  B32: [4001, 2831],
  B33: [4148, 2869],
  B34: [4152, 2886],
  B35: [4144, 2914],
  B36: [4161, 2895],
  B37: [4171, 2870],
  B38: [4040, 2780],
  B42: [4063, 2935],
  B43: [4045, 2946],
  B44: [4077, 2941],
  B45: [3996, 2773],
  B46: [4201, 2892],
  B47: [4084, 2767],
  B49: [4090, 2578],
  B50: [4097, 2521],
  B60: [3967, 2697],
  B61: [3957, 2716],
  B62: [3982, 2850],
  B63: [3960, 2837],
  B64: [3955, 2863],
  B65: [3968, 2873],
  B66: [4027, 2881],
  B67: [4014, 2874],
  B68: [3999, 2873],
  B69: [3977, 2896],
  B70: [4e3, 2913],
  B71: [4005, 2931],
  B72: [4125, 2952],
  B73: [4107, 2949],
  B74: [4088, 2981],
  B75: [4129, 2971],
  B76: [4142, 2933],
  B77: [4228, 3024],
  B78: [4215, 3015],
  B79: [4210, 3056],
  B80: [4072, 2636],
  B90: [4118, 2786],
  B91: [4149, 2793],
  B92: [4140, 2817],
  B93: [4179, 2762],
  B94: [4137, 2720],
  B95: [4151, 2656],
  B96: [4043, 2620],
  B97: [4032, 2666],
  B98: [4066, 2671],
  CV1: [4340, 2795],
  CV2: [4369, 2808],
  CV3: [4355, 2768],
  CV4: [4291, 2778],
  CV5: [4297, 2795],
  CV6: [4329, 2817],
  CV7: [4308, 2847],
  CV8: [4293, 2727],
  CV9: [4312, 2980],
  CV10: [4338, 2916],
  CV11: [4368, 2913],
  CV12: [4359, 2870],
  CV21: [4515, 2756],
  CV22: [4492, 2738],
  CV23: [4518, 2736],
  CV31: [4325, 2645],
  CV32: [4321, 2667],
  CV33: [4317, 2611],
  CV34: [4290, 2648],
  CV35: [4265, 2590],
  CV36: [4255, 2410],
  CV37: [4198, 2547],
  CV47: [4419, 2619],
  DE13: [4212, 3246],
  DE14: [4241, 3237],
  DE15: [4260, 3216],
  DY1: [3932, 2908],
  DY2: [3946, 2885],
  DY3: [3917, 2930],
  DY4: [3963, 2929],
  DY5: [3919, 2864],
  DY6: [3888, 2886],
  DY7: [3842, 2840],
  DY8: [3899, 2844],
  DY9: [3917, 2825],
  DY10: [3842, 2769],
  DY11: [3824, 2767],
  DY12: [3784, 2757],
  DY13: [3808, 2720],
  DY14: [3672, 2759],
  ST1: [3887, 3477],
  ST2: [3910, 3483],
  ST3: [3922, 3426],
  ST4: [3876, 3446],
  ST5: [3845, 3465],
  ST6: [3874, 3512],
  ST7: [3820, 3551],
  ST8: [3887, 3571],
  ST9: [3932, 3511],
  ST10: [4014, 3430],
  ST11: [3951, 3412],
  ST12: [3882, 3384],
  ST13: [3980, 3565],
  ST14: [4087, 3338],
  ST15: [3900, 3340],
  ST16: [3917, 3242],
  ST17: [3926, 3212],
  ST18: [3928, 3240],
  ST19: [3913, 3108],
  ST20: [3831, 3206],
  ST21: [3827, 3287],
  SY1: [3502, 3146],
  SY2: [3510, 3127],
  SY3: [3478, 3120],
  SY4: [3478, 3221],
  SY5: [3439, 3060],
  SY6: [3484, 2944],
  SY7: [3389, 2815],
  SY8: [3515, 2745],
  SY10: [3288, 3276],
  SY11: [3299, 3302],
  SY12: [3398, 3347],
  SY13: [3545, 3391],
  TF1: [3660, 3120],
  TF2: [3704, 3116],
  TF3: [3704, 3075],
  TF4: [3682, 3072],
  TF5: [3636, 3136],
  TF6: [3623, 3162],
  TF7: [3693, 3044],
  TF8: [3666, 3042],
  TF9: [3675, 3343],
  TF10: [3744, 3187],
  TF11: [3753, 3073],
  TF12: [3677, 3015],
  TF13: [3624, 2995],
  WR1: [3847, 2560],
  WR2: [3836, 2545],
  WR3: [3853, 2573],
  WR4: [3870, 2567],
  WR5: [3869, 2538],
  WR6: [3746, 2599],
  WR7: [3961, 2555],
  WR8: [3838, 2425],
  WR9: [3891, 2630],
  WR10: [3950, 2463],
  WR11: [4043, 2439],
  WR12: [4100, 2380],
  WR13: [3772, 2426],
  WR14: [3777, 2460],
  WR15: [3597, 2684],
  WS1: [4017, 2976],
  WS2: [3996, 2990],
  WS3: [4003, 3021],
  WS4: [4029, 3015],
  WS5: [4021, 2963],
  WS6: [3988, 3071],
  WS7: [4047, 3093],
  WS8: [4048, 3056],
  WS9: [4057, 3011],
  WS10: [3989, 2960],
  WS11: [3983, 3104],
  WS12: [4002, 3122],
  WS13: [4119, 3104],
  WS14: [4122, 3083],
  WS15: [4049, 3174],
  WV1: [3929, 2986],
  WV2: [3918, 2975],
  WV3: [3890, 2982],
  WV4: [3917, 2962],
  WV5: [3867, 2931],
  WV6: [3887, 2999],
  WV7: [3822, 3042],
  WV8: [3879, 3031],
  WV9: [3903, 3034],
  WV10: [3924, 3023],
  WV11: [3952, 3012],
  WV12: [3976, 3004],
  WV13: [3961, 2985],
  WV14: [3948, 2959],
  WV15: [3759, 2931],
  WV16: [3712, 2926]
};

// src/render.js
var esc2 = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var MONTHS2 = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var num2 = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
var gbp2 = (n) => "\xA3" + num2(n);
var gbpK2 = (n) => n >= 999500 ? "\xA3" + (n / 1e6).toFixed(2).replace(/0$/, "") + "m" : "\xA3" + Math.round(n / 1e3) + "k";
var monthOf2 = (ymd2) => MONTHS2[Math.floor(ymd2 / 100) % 100 - 1] + " " + Math.floor(ymd2 / 1e4);
var monthShort = (ymd2) => MONTHS2[Math.floor(ymd2 / 100) % 100 - 1].slice(0, 3) + " " + Math.floor(ymd2 / 1e4);
var builtMonth = (iso) => MONTHS2[+iso.slice(5, 7) - 1] + " " + iso.slice(0, 4);
var pctAbs = (c) => Math.abs(c).toFixed(1) + "%";
var pctSigned = (c) => c == null ? "\u2013" : c === 0 ? "0.0%" : (c > 0 ? "+" : "\u2212") + pctAbs(c);
var pctWords = (c) => c == null ? "" : c === 0 ? "level with" : (c > 0 ? "up " : "down ") + pctAbs(c) + " on";
var pctCls = (c) => c == null || c === 0 ? "" : c > 0 ? "rp-up" : "rp-dn";
var TYPE2 = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" };
var TYPE_PL = { D: "Detached homes", S: "Semi-detached homes", T: "Terraced homes", F: "Flats" };
var TYPE_A = { D: "a detached house", S: "a semi-detached house", T: "a terraced house", F: "a flat" };
var dNum = (d) => +d.replace(/^[A-Z]+/, "");
var dSort = (a, b) => a.d.replace(/\d+/, "").localeCompare(b.d.replace(/\d+/, "")) || dNum(a.d) - dNum(b.d);
var list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
var townUrl = (slug) => "/house-prices/" + slug;
var distUrl = (d) => "/house-prices/" + d.toLowerCase();
var MERGED = {
  "/house-valuation-wolverhampton": "/news/house-valuation-wolverhampton",
  "/sell-my-house-fast-stoke-on-trent": "/news/sell-house-fast-stoke-on-trent",
  "/property-auction-stoke-on-trent": "/guides/property-auctions-stoke-on-trent",
  "/guides/stoke-on-trent-house-prices": "/house-prices/stoke-on-trent"
};
var mergedLinks = (h) => h.replace(/href="(\/[a-z0-9\/-]+)"/g, (all, u) => Object.hasOwn(MERGED, u) ? `href="${MERGED[u]}"` : all);
var valUrl = (slug) => "/house-valuation-" + slug;
var fastUrl = (slug) => "/sell-my-house-fast-" + slug;
var feesUrl = (slug) => "/estate-agent-fees-" + slug;
var feesHref = (slug) => slug === "solihull" ? "/guides/estate-agent-fees-solihull-compared" : feesUrl(slug);
var placeUrl = (slug) => "/estate-agents-" + slug;
var streetUrl = (u) => "/house-prices/" + u;
var placeLinks = (places) => list((places || []).map((x) => `<a href="${placeUrl(x.slug)}">estate agents in ${esc2(x.name)}</a>`));
var clip = (s, max) => s.length <= max ? s : s.slice(0, s.lastIndexOf(" ", max - 1)).replace(/[,.;:]$/, "") + "\u2026";
var fit = (list2, max = 158) => list2.find((x) => x.length <= max) || clip(list2[list2.length - 1], max);
var mostSold = (rows) => {
  const mx = Math.max(...rows.map((t) => t.n));
  return rows.filter((t) => t.n === mx);
};
var typesWord = (ts) => list(ts.map((t, i) => i ? TYPE_PL[t.t].toLowerCase() : TYPE_PL[t.t]));
var mostWord = (rows, top) => {
  const tied = mostSold(rows).filter((t) => t.t !== top.t);
  return tied.length ? `joint most sold with ${list(tied.map((t) => TYPE_PL[t.t].toLowerCase()))}` : "the most sold type";
};
function domAcross(list2) {
  const counted = (list2 || []).filter((s) => s && s.fs != null);
  const rows = counted.filter((s) => s.dom != null && s.fs > 0);
  if (!rows.length) return null;
  const w2 = rows.reduce((a, s) => a + s.fs, 0);
  return {
    dom: rows.length === 1 ? rows[0].dom : Math.round(rows.reduce((a, s) => a + s.dom * s.fs, 0) / w2),
    dn: rows.length,
    n: counted.length,
    fs: counted.reduce((a, s) => a + s.fs, 0),
    so: counted.reduce((a, s) => a + (s.so || 0), 0)
  };
}
var coreLive = (t, index, live) => {
  const has = new Set(index.districts.map((d) => d.d));
  return t.dists.filter((d) => d.core && has.has(d.d)).map((d) => (live || {})[d.d]);
};
var domWords = (a) => `${a.dn === 1 ? "a middle of" : "a typical"} ${plural2(a.dom, "day", "days")}`;
var CSS2 = `<style id="rp-css">
.rp [hidden]{display:none!important}
.rp-up{color:#1E6B3A;font-weight:700}.rp-dn{color:#A3321F;font-weight:700}
.rp-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:20px 0 6px}
.rp-st div{background:#fff;border:1px solid var(--line,#E4DED1);border-radius:16px;padding:16px 18px}
.rp-st b{display:block;font-size:24px;line-height:1.2;font-weight:800;color:var(--blue,#12213F);margin:0 0 4px}
.rp-st b.rp-up{color:#1E6B3A}.rp-st b.rp-dn{color:#A3321F}
.rp-st span{display:block;font-size:15px;line-height:1.5;color:#3A3D45}
.rp-cta{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0 4px}
.rp-cta a.btn{text-decoration:none}
.rp .rp-cta a.btn.rp-ghost{background:#fff!important;border:1.5px solid var(--blue,#12213F);color:var(--blue,#12213F)!important}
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
.rp-bar.rp-part i{background:repeating-linear-gradient(45deg,var(--coral,#C9A66B),var(--coral,#C9A66B) 6px,var(--sand,#E6D3AE) 6px,var(--sand,#E6D3AE) 12px)}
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
.rp-more{font-size:14px;line-height:1.7;color:#5B6B7A;margin:4px 0 16px}.rp-more summary{cursor:pointer;font-weight:600;color:#2F4558}.rp-more p{margin:8px 0 0}.rp-more a{color:#2F4558}
.rp-ch a{border:1.5px solid var(--blue,#12213F);border-radius:999px;padding:9px 16px;font-weight:700;font-size:15px;line-height:1.3;color:var(--blue,#12213F);text-decoration:none;background:#fff}
.rp-ch a:hover{background:var(--blue,#12213F);color:#fff}
.rp-ch a small{font-weight:500;font-size:14px}
.rp p.rp-note{font-size:14px;line-height:1.55;color:var(--muted,#5B5E66);margin:18px 0 0}
.rp-grp{margin:0 0 6px}
.rp-st.rp-six{margin:14px 0 20px}
.rp-ways{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:20px 0 6px}
.rp-ways div{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line,#E4DED1);border-radius:16px;padding:18px}
.rp-ways em{font-style:normal;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted,#5B5E66)}
.rp-ways b{display:block;font-size:19px;line-height:1.25;font-weight:800;color:var(--blue,#12213F);margin:4px 0 6px}
.rp-ways span{display:block;font-size:15px;line-height:1.5;color:#3A3D45;margin:0 0 12px;flex:1}
.rp-ways a{font-weight:700;color:#1E3A6E;text-decoration:underline;text-underline-offset:2px}
.gf-cw,.gf-card>p.gf-cw{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0!important;padding:0}
.gf-cw a{flex:1 1 150px;display:flex;align-items:center;justify-content:center;min-height:46px;padding:10px 8px;font-size:14px;font-weight:700;line-height:1.2;text-decoration:none!important;text-align:center;white-space:nowrap;box-sizing:border-box}
.gf-cw a.gf-call{background:#fff;color:#2F4558!important;border:1px solid #2F4558}
.gf-cw a.gf-wa{background:#25D366;color:#fff!important;border:1px solid #25D366}
.gf-cw a:hover{filter:brightness(.96)}
.rp-pts{margin:10px 0 14px;padding:0 0 0 22px}.rp-pts li{font-size:17px;line-height:1.6;margin:0 0 8px}.rp-pts li a{color:#1E3A6E;text-decoration:underline;text-underline-offset:2px}
#rp-now th,#rp-local th{white-space:normal;line-height:1.25;vertical-align:bottom}#rp-now td:nth-child(2){min-width:140px}
.rp-asof{display:inline-block;margin:0 0 4px;padding:4px 12px;border-radius:999px;background:var(--sand,#ECE6D8);font-size:13.5px;font-weight:600}
.rp-map{margin:14px 0 4px}
.rp-map button{margin:0}
.rp-map small{display:block;margin:6px 0 0;font-size:13px;color:var(--muted,#5B5E66)}
.rp-map iframe{display:block;width:100%;height:380px;border:1px solid var(--line,#E4DED1);border-radius:14px;background:#fff}
@media(max-width:760px){.rp-st{grid-template-columns:1fr}.rp-ways{grid-template-columns:1fr}.rp-st.rp-six{grid-template-columns:1fr 1fr;gap:10px}.rp-st.rp-six div{padding:13px 14px}.rp-st.rp-six span{font-size:14px;line-height:1.4}.rp-map iframe{height:300px}.rp-st b{font-size:22px}.rp-cta a.btn{flex:1 1 100%;text-align:center;margin:0}
.rp-body h2{font-size:26px;margin-top:36px}.rp-tb{font-size:14px}.rp-tb th,.rp-tb td{padding:9px 7px}.rp-tb th,.rp-tb th.rp-n{white-space:normal;line-height:1.25;font-size:12.5px;vertical-align:bottom}.rp-tb .rp-h{display:none}
.rp-two{grid-template-columns:1fr;gap:0}.rp-chart{gap:5px;padding:36px 8px 50px}.rp-bar b{font-size:10.5px}.rp-bar span{font-size:10.5px}.rp-bar span small{display:block}
.rp-list li{gap:10px;padding:10px 12px}.rp-list time{flex-basis:62px;font-size:12.5px}.rp-ch a{padding:8px 13px;font-size:14.5px}}
@media(max-width:360px){.rp-tb{font-size:13.5px}.rp-tb th,.rp-tb td{padding:8px 5px}.rp-new{margin-left:4px;padding:1px 6px;font-size:11px}.rp-chart{gap:3px;padding-left:4px;padding-right:4px}.rp-bar b{font-size:9px;letter-spacing:-.02em}.rp-bar span{font-size:9.5px}}
@media(max-width:900px){.side .box.toc{display:none}}
.rp-viz{--v-d:#257de0;--v-s:#f47230;--v-t:#00b894;--v-f:#f2a600;--v-up:#257de0;--v-dn:#ec4647;margin:16px 0 14px;padding:18px 18px 16px;background:#fff;border:1px solid var(--line,#D8DDE2)}
.rp-viz figcaption{font-size:15px;font-weight:700;margin:0 0 12px;color:var(--ink,#191919)}.rp-viz figcaption+.rp-vs{margin-top:-8px}.rp-vs{font-size:13px;color:var(--muted,#5B5E66);margin:0 0 12px}.rp .rp-viz p.rp-vs{font-size:13.5px;line-height:1.5;color:#56606A}
.rp-hb{display:grid;grid-template-columns:118px 1fr 84px;align-items:center;gap:10px;margin:0 0 8px;font-size:14.5px}.rp-hb>b{text-align:right;font-variant-numeric:tabular-nums}.rp-hb>span:first-child{line-height:1.2;overflow-wrap:anywhere}
.rp-ht{display:block;height:22px;background:linear-gradient(90deg,#F1F3F5,#F1F3F5);position:relative}.rp-ht i{display:block;height:100%;border-radius:0 4px 4px 0;transition:filter .15s}.rp-hb:hover .rp-ht i,.rp-seg i:hover{filter:brightness(.88)}
.rp-seg{display:flex;gap:2px;height:26px;margin:4px 0 10px}.rp-seg i{display:block;min-width:3px}.rp-seg i:first-child{border-radius:4px 0 0 4px}.rp-seg i:last-child{border-radius:0 4px 4px 0}
.rp-leg{display:flex;flex-wrap:wrap;gap:6px 18px;list-style:none;margin:0;padding:0;font-size:13.5px}.rp-leg li{display:flex;align-items:center;gap:7px;margin:0}.rp-leg i{width:12px;height:12px;border-radius:3px;flex:none}
.rp-viz hr{border:0;border-top:1px solid #E7E7E7;margin:16px 0 14px}
.rp-dv{display:grid;grid-template-columns:54px 1fr 62px;align-items:center;gap:10px;margin:0 0 6px;font-size:14px}.rp-dv>b{text-align:right;font-variant-numeric:tabular-nums}.rp-dv>a,.rp-dv>span:first-child{font-weight:700}
.rp-dt{display:block;height:18px;position:relative;background:linear-gradient(90deg,transparent calc(50% - .5px),#9AA0A6 calc(50% - .5px),#9AA0A6 calc(50% + .5px),transparent calc(50% + .5px))}
.rp-dt i{position:absolute;top:0;bottom:0}.rp-dt i.u{left:calc(50% + 1px);background:var(--v-up);border-radius:0 4px 4px 0}.rp-dt i.d{right:calc(50% + 1px);background:var(--v-dn);border-radius:4px 0 0 4px}.rp-dv:hover .rp-dt i{filter:brightness(.88)}
.rp-bar i{background:#257de0}
@media(max-width:560px){.rp-viz{padding:14px 12px}.rp-hb{grid-template-columns:96px 1fr 76px;gap:8px;font-size:13.5px}.rp-dv{grid-template-columns:46px 1fr 56px;gap:8px}}
.rp-map .rp-mapb{display:flex;flex-wrap:wrap;gap:10px}.rp-map .rp-mapb button{flex:1 1 220px;width:auto}
.rp-map .rp-mapb button[aria-pressed=true]{background:var(--blue,#12213F);color:#fff}
.rp-map .rp-mapf{margin:10px 0 0}.rp-map .rp-mapf:empty{display:none}
.rp-sv{display:inline-block;margin:0 0 0 10px;padding:3px 10px;border:1px solid #C9CED6;border-radius:999px;background:#fff;color:#1E3A6E;font-family:inherit;font-size:12.5px;font-weight:600;line-height:1.4;cursor:pointer;white-space:nowrap;vertical-align:middle}
.rp-sv:hover,.rp-sv[aria-expanded=true]{background:var(--sand,#ECE6D8)}
.rp-tb tr.rp-svr td{padding:10px 12px 14px;background:#FAF8F3;white-space:normal}
.rp-svr iframe{display:block;width:100%;height:340px;border:1px solid var(--line,#E4DED1);border-radius:10px;background:#fff}
div.rp-svr{margin:10px 0 18px}
.rp-svr p{margin:8px 0 0;font-size:13px;line-height:1.5;color:var(--muted,#5B5E66)}
.rp p.rp-gm{display:flex;align-items:center;gap:6px;margin:10px 0 8px;font-size:13px;line-height:1.5;color:var(--muted,#5B5E66)}
.rp p.rp-gm svg{flex:none;color:#1E3A6E}
.rp-st+p{margin-top:14px}
.rp-risk{display:inline-block;padding:2px 10px;border-radius:999px;font-size:13px;font-weight:700;background:#E7F1E8;color:#1F5130;white-space:nowrap}
.rp-risk.rp-r2{background:#FBF0D5;color:#6B4A00}.rp-risk.rp-r3{background:#F8E1DD;color:#8A1F11}
@media(max-width:760px){.rp-sv{display:table;margin:5px 0 0}.rp-svr iframe{height:260px}}
html.rs .rp :is(.rp-sv,.rp-svr iframe,.rp-risk){border-radius:0}html.rs .rp .rp-sv{color:var(--pop,#2F4558)}
/* The newer site look (html.rs): square corners and its own link colour, to match the rest of the site. */
html.rs .rp :is(.rp-st div,.rp-sc,.rp-new,.rp-show,.rp-find input,.rp-chart,.rp-bar i,.rp-list,.rp-rank,.rp-faq,.rp-ch a,.rp-ways div,.rp-asof,.rp-map iframe){border-radius:0}
html.rs .rp :is(.rp-st div,.rp-sc,.rp-chart,.rp-list,.rp-faq,.rp-ways div){border-color:var(--line,#D8DDE2)}
html.rs .rp :is(.rp-body p a,.rp-body td a,.rp-body h3 a,.rp-ways a,.rp-pts li a){color:var(--pop,#2F4558)}
/* Tables, 21 Dec 2026: light header, room to breathe, shaded rows, strong prices, price-range bars, cards on phones */
.rp .rp-sc{border:1px solid #D8DDE2;border-radius:0;background:#fff}
.rp .rp-tb{font-size:15.5px}.rp .rp-tb .rp-n,.rp .rp-tb td.rp-p{font-variant-numeric:tabular-nums}
.rp .rp-tb th{background:#F3F5F7;color:#5B6B7A;font-size:11.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;padding:12px 16px;border-bottom:1px solid #C9D2DB}
.rp .rp-tb td{padding:14px 16px;border-top:1px solid #E6E9ED;vertical-align:middle}
@media(max-width:600px){.rp .rp-tb th,.rp .rp-tb td{padding:11px 7px}.rp .rp-tb{font-size:14.5px}.rp .rp-tb th{font-size:11px;letter-spacing:.03em}}
.rp .rp-tb tbody tr:first-child td{border-top:0}
.rp .rp-tb tbody tr:nth-child(even) td{background:none}
.rp .rp-tb tbody tr:hover td{background:#EEF1F4}
.rp .rp-tb td.rp-p,.rp .rp-tb td.rp-n:first-of-type{font-weight:700;color:#1E2328}
.rp .rp-tb td.rp-k:first-child,.rp .rp-tb.rp-cards th:first-child:empty{color:#8E96A0;font-weight:600;width:1%}
.rp .rp-tb td a{font-weight:600}
.rp .rp-rg{display:block;position:relative;height:6px;background:#E6E9ED;margin:0 0 6px;max-width:160px}
.rp .rp-rg i{position:absolute;top:0;bottom:0;background:#2F4558}
.rp .rp-tb td.rp-h,.rp .rp-tb td.rp-w{font-size:13.5px;color:#5B6B7A;text-align:left}.rp .rp-tb td.rp-n.rp-h{text-align:right;white-space:nowrap}
.rp .rp-tb td.rp-s .rp-new,.rp .rp-tb td.rp-s .rp-sv{text-indent:0}.rp .rp-tb td.rp-s .rp-new{margin-left:8px;vertical-align:1px}.rp .rp-tb td.rp-s a{color:inherit;font-weight:inherit;text-decoration:none}.rp .rp-tb td.rp-s a::after{content:"\xA0\u203A";color:#8E96A0}.rp .rp-tb td.rp-s a:hover{text-decoration:underline}
@media(min-width:601px){.rp .rp-tb td.rp-s{min-width:165px}.rp .rp-tb td.rp-s:has(>.rp-sv){padding-left:40px;text-indent:-24px}.rp .rp-tb td{height:52px}.rp .rp-tb.rp-cards th,.rp .rp-tb.rp-cards td{padding-left:12px;padding-right:12px}}
.rp .rp-sv{display:inline-flex;align-items:center;justify-content:center;width:18px;height:24px;margin:0 6px 0 0;padding:0;border:0;border-radius:0;background:none;color:#8FA5B7;vertical-align:-5px;cursor:pointer}.rp .rp-sv svg{width:16px;height:16px}
.rp .rp-sv:hover,.rp .rp-sv[aria-expanded=true]{background:none;color:#1E2328}
html.rs .rp .rp-sv{border-radius:50%}
@media(max-width:760px){.rp .rp-sv{display:inline-flex;margin:0 6px 0 0}}
@media(max-width:600px){
.rp .rp-tb.rp-cards,.rp .rp-tb.rp-cards tbody{display:block}
.rp .rp-tb.rp-cards thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.rp .rp-tb.rp-cards td{min-width:0!important;width:auto!important;white-space:normal!important}
.rp .rp-tb.rp-cards tr{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;padding:12px 14px;border-top:1px solid #E6E9ED;position:relative}
.rp .rp-tb.rp-cards tbody tr:first-child{border-top:0}
.rp .rp-tb.rp-cards tr.rp-x{display:none}.rp .rp-tb.rp-cards.rp-open tr.rp-x{display:flex}
.rp .rp-tb.rp-cards tr.rp-svr{display:block;padding:0 14px 14px;border-top:0}
.rp .rp-tb.rp-cards td{display:block;padding:0;border:0;background:none!important;text-align:left;white-space:normal;font-size:13px;color:#56606A;font-weight:400}
.rp .rp-tb.rp-cards td[data-l]:before{content:attr(data-l) " ";font-size:13px;color:#6B7580}
.rp .rp-tb.rp-cards td.rp-s,.rp .rp-tb.rp-cards td:first-child:not(.rp-k){flex:1 1 55%;min-width:0;font-size:16px;font-weight:700;color:#1E2328}
.rp .rp-tb.rp-cards td.rp-s:before,.rp .rp-tb.rp-cards td:first-child:not(.rp-k):before,.rp .rp-tb.rp-cards td.rp-p:before,.rp .rp-tb.rp-cards td.rp-h:not(.rp-n):before{display:none}
.rp .rp-tb.rp-cards td.rp-r:first-child{position:absolute;opacity:0;pointer-events:none}
.rp .rp-tb.rp-cards td.rp-p{order:-1;margin-left:auto;font-size:16px;font-weight:700;color:#1E2328}
.rp .rp-tb.rp-cards td.rp-s{order:-2}
.rp .rp-tb.rp-cards td.rp-h{flex-basis:100%;text-align:left}
.rp .rp-tb.rp-cards td.rp-n.rp-h{flex-basis:auto}
.rp .rp-tb.rp-cards td.rp-w{flex-basis:100%;text-align:left;font-size:13.5px;line-height:1.45}
.rp .rp-tb.rp-cards .rp-rg{display:none}
.rp .rp-tb.rp-cards.rp-pk td.rp-k:first-child{order:-3;flex:0 0 auto;font-size:16px;font-weight:700;color:#1E2328}
.rp .rp-tb.rp-cards.rp-pk td.rp-k:first-child:before{display:none}
.rp .rp-tb.rp-cards.rp-pk td.rp-k:first-child a{color:#1E2328;text-decoration:underline;text-underline-offset:3px}
.rp .rp-tb.rp-cards.rp-pk td.rp-k:first-child a:after{content:"";position:absolute;inset:0}
.rp .rp-tb.rp-cards.rp-pk td.rp-k:first-child+td.rp-h{order:-3;flex:1 1 70%;min-width:0;margin-left:-4px;font-size:16px;font-weight:700;color:#1E2328}
.rp .rp-tb.rp-cards.rp-pk td.rp-k:first-child+td.rp-h:before{display:inline;content:"\\b7\\a0";color:#6B7580}
.rp .rp-tb.rp-cards.rp-pk td.rp-p{order:0;margin-left:0;font-size:inherit;color:#1E2328}
.rp .rp-tb.rp-cards.rp-pk td.rp-p:before{display:inline}
.rp .rp-tb.rp-cards.rp-pk tbody tr:hover td{background:none}
.rp .rp-tb.rp-cards#rp-cash-tb td.rp-s{flex-basis:100%}.rp .rp-tb.rp-cards#rp-cash-tb td.rp-p{order:0;margin-left:0;flex-basis:100%;font-size:15px}.rp .rp-tb.rp-cards#rp-cash-tb td.rp-p:before{display:block;font-weight:400}
}
/* A narrow table that would otherwise hide a column on a phone (rp-l2) shows that column as a second line in each
   row instead. The columns of each row line up through --rp-l2, set on the table. */
@media(max-width:760px){
.rp .rp-tb.rp-l2,.rp .rp-tb.rp-l2 thead,.rp .rp-tb.rp-l2 tbody{display:block}
.rp .rp-tb.rp-l2 tr{display:grid;grid-template-columns:var(--rp-l2)}
.rp .rp-tb.rp-l2 tr.rp-x{display:none}.rp .rp-tb.rp-l2.rp-open tr.rp-x{display:grid}
.rp .rp-tb.rp-l2 tr.rp-svr{display:block}
.rp .rp-tb.rp-l2 th.rp-h{display:none}
.rp .rp-tb.rp-l2 td{border-top:1px solid #E6E9ED}.rp .rp-tb.rp-l2 tbody tr:first-child td{border-top:0}
.rp .rp-tb.rp-l2 td{height:auto}.rp .rp-tb.rp-l2 th,.rp .rp-tb.rp-l2 td{padding-left:8px;padding-right:8px}
.rp .rp-tb.rp-l2 td.rp-h{display:block;grid-column:1/-1;margin-top:-7px;padding-top:0;border-top:0;text-align:left;white-space:normal;font-size:13px;color:#56606A}
.rp .rp-tb.rp-l2 td.rp-h:before{content:attr(data-l) ": ";color:#6B7580}
.rp .rp-tb.rp-l2 td.rp-h .rp-rg{display:none}
.rp .rp-tb.rp-l2.rp-l2t td.rp-h{grid-column:3}.rp .rp-tb.rp-l2.rp-l2t td.rp-h:before{content:none}
.rp .rp-tb.rp-l2 tbody tr:hover td{background:none}
.rp .rp-tb.rp-l2#rp-sales td:first-child{white-space:nowrap}
}
/* Engage v1: postcode box, tap-to-open sections, compare two areas, where next */
.rp-go{margin:0 0 32px;padding:16px 18px 18px;background:#F3F5F7;border:1px solid var(--line,#D8DDE2)}
.rp-go label{display:block;font-weight:700;font-size:19px;line-height:1.3;margin:0 0 10px;color:var(--ink,#191919)}
.rp-go div{display:flex;flex-wrap:wrap;gap:8px}
.rp-go input{flex:1 1 180px;min-width:0;font:inherit;font-size:16px;padding:12px 14px;border:1px solid #8A8D94;border-radius:0;background:#fff;text-transform:uppercase}
.rp-go input::placeholder{text-transform:none}
.rp-go button{flex:0 0 auto;font:inherit;font-size:16px;font-weight:700;padding:12px 20px;border:0;border-radius:0;background:#2F4558;color:#fff;cursor:pointer}
.rp-go button:hover{filter:brightness(1.15)}
.rp-go-m{margin:10px 0 0;font-size:15px}
.rp-fold{border-top:1px solid var(--line,#D8DDE2);border-bottom:1px solid var(--line,#D8DDE2);margin:0 0 -1px}
.rp-fold>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 0}
.rp-fold>summary::-webkit-details-marker{display:none}
.rp-body .rp-fold>summary h2{margin:0;font-size:21px;line-height:1.3}
.rp-fold>summary::after{content:"+";flex:0 0 34px;width:34px;height:34px;display:flex;align-items:center;justify-content:center;border:1.5px solid #2F4558;color:#2F4558;font-size:22px;line-height:1}
.rp-fold[open]>summary::after{content:"\u2212"}
.rp-fold>summary:hover h2{text-decoration:underline}
.rp-fold[open]{padding-bottom:12px}
.rp-fold+h2,.rp-fold+p,.rp-fold+div{margin-top:28px}
.rp-cmp select{display:block;width:100%;max-width:420px;font:inherit;font-size:16px;padding:12px 14px;border:1px solid #8A8D94;border-radius:0;background:#fff;color:inherit}
.rp-cmp-out{margin:14px 0 0}
.rp-body .rp-cmp-say{font-size:18px;line-height:1.5;margin:0 0 4px}
.rp-cmp-out .rp-viz{margin-top:12px}
.rp-next{margin-top:36px;margin-bottom:8px}
.rp-next h2{font-size:26px;margin:0 0 16px}
.rp-next-g{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.rp-next-g a{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line,#D8DDE2);color:var(--ink,#191919);text-decoration:none!important;overflow:hidden}
.rp-next-g img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:#E9ECEF;transition:transform .25s}
.rp-next-g a:hover img{transform:scale(1.03)}
.rp-next-g span{display:block;padding:14px 16px 16px}
.rp-next-g small{display:block;font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#5B5E66);margin:0 0 6px}
.rp-next-g b{display:block;font-size:18px;line-height:1.3}
.rp-next-g a:hover b{text-decoration:underline}
@media(max-width:760px){.rp-next-g{grid-template-columns:1fr;gap:12px}.rp-next-g a{flex-direction:row;align-items:stretch}.rp-next-g img{width:36%;flex:0 0 36%;aspect-ratio:auto;min-height:96px;height:auto}.rp-next-g span{padding:12px 14px;align-self:center}.rp-next-g b{font-size:16.5px}.rp-next h2{font-size:22px}.rp-go label{font-size:17px}.rp-go button{flex:1 1 100%}.rp-body .rp-fold>summary h2{font-size:19px}}
.rp-pe{margin:20px 0 8px}
.rp-pe-k{font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#5B5E66);margin:0 0 10px}
.rp-pe-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.rp-pe-c{background:#fff;border:1px solid var(--line,#E4DED1);border-radius:16px;padding:16px 18px 14px;display:flex;flex-direction:column}
.rp-pe-c h3{font-size:15px;line-height:1.35;font-weight:700;color:#3A3D45;margin:0 0 6px}
.rp-pe-c b{display:block;font-size:26px;line-height:1.15;font-weight:800;color:var(--blue,#12213F);margin:0 0 10px}
.rp-pe-c p{font-size:15px;line-height:1.5;color:#3A3D45;margin:10px 0 0}
.rp-pe-v{height:44px;position:relative}
.rp-pe-rng{position:relative;height:10px;border-radius:5px;margin:14px 0 6px;background:linear-gradient(90deg,#BFD9F5,#257de0)}
.rp-pe-rng i{position:absolute;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--blue,#12213F);box-shadow:0 0 0 3px #fff}
.rp-pe-ends span:last-child{text-align:right}
.rp-pe-ends{display:flex;justify-content:space-between;line-height:1.35;font-size:12.5px;color:var(--muted,#5B5E66)}
.rp-pe-tr{display:flex;align-items:center;gap:12px}
.rp-pe-tr svg{flex:1 1 auto;height:44px;min-width:0}
.rp-pe-ar{flex:0 0 auto;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;color:#fff}
.rp-pe-ar.u{background:#1E8C4A}.rp-pe-ar.d{background:#C2412B}.rp-pe-ar.f{background:#6B7280}
.rp-pe-gg{position:relative;display:grid;grid-template-columns:5fr 4fr 3fr;gap:2px;height:10px;margin:14px 0 6px}
.rp-pe-gg span{border-radius:5px}
.rp-pe-gg span:nth-child(1){background:#1E8C4A}.rp-pe-gg span:nth-child(2){background:#E3A21A}.rp-pe-gg span:nth-child(3){background:#C9CED6}
.rp-pe-gg i{position:absolute;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--blue,#12213F);box-shadow:0 0 0 3px #fff}
.rp-pe-gl{display:grid;grid-template-columns:5fr 4fr 3fr;font-size:12.5px;color:var(--muted,#5B5E66)}
.rp-nv{margin:4px 0 20px}
.rp-nv-b{font-size:14.5px;color:#3A3D45;margin:6px 0 0}
.rp-nv-b div{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.rp-nv-b strong{font-size:18px;font-weight:800;color:var(--blue,#12213F)}
.rp-nv-t{display:block;height:12px;border-radius:6px;background:#EEF1F4;margin:6px 0 12px;overflow:hidden}
.rp-nv-t i{display:block;height:100%;border-radius:6px}
.rp-pe-c h3{margin-top:0!important}
.rp-pe-c p{margin-bottom:0!important}
.rp-nv-r{position:relative;height:10px;border-radius:5px;background:#E3E7EC;margin:14px 0 6px}
.rp-nv-r span{position:absolute;top:0;bottom:0;border-radius:5px;background:#9CC3EE}
.rp-nv-r i{position:absolute;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--blue,#12213F);box-shadow:0 0 0 3px #fff}
.rp-nv-s{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:4px 0 0}
.rp-nv-s span{text-align:center;font-size:13px;line-height:1.3;padding:8px 4px;border-radius:8px;background:#EEF1F4;color:#5B5E66}
.rp-nv-s span.on{background:var(--blue,#12213F);color:#fff;font-weight:700}
@media(max-width:860px){.rp-pe-g{grid-template-columns:1fr}}
</style><noscript><style>.rp-tb tr.rp-x{display:table-row}@media(max-width:760px){.rp .rp-tb.rp-l2 tr.rp-x{display:grid}}@media(max-width:600px){.rp .rp-tb.rp-cards tr.rp-x{display:flex}}.rp-show,.rp-find{display:none}</style></noscript>`;
function cmpHtml(a, b) {
  var e = function(x) {
    return String(x).replace(/[&<>"]/g, function(c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };
  var f = function(v) {
    return "\xA3" + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };
  var ch = function(c) {
    return typeof c !== "number" || c !== c ? "\u2013" : c === 0 ? "Level" : (c > 0 ? "Up " : "Down ") + Math.abs(c).toFixed(1) + "%";
  };
  var mx = Math.max(a.m, b.m, 1), diff = a.m - b.m, pc = Math.round(Math.abs(diff) / (b.m || 1) * 100);
  var say = pc < 2 ? "Homes in <b>" + e(a.l) + "</b> and <b>" + e(b.l) + "</b> sell for about the same middle price." : "The middle sold price in <b>" + e(a.l) + "</b> is " + f(Math.abs(diff)) + " (" + pc + "%) " + (diff > 0 ? "higher" : "lower") + " than in <b>" + e(b.l) + "</b>.";
  var bar = function(x, hue) {
    return '<div class="rp-hb" title="' + e(x.l) + ": " + f(x.m) + '"><span>' + e(x.l) + '</span><span class="rp-ht"><i style="width:' + Math.max(3, Math.round(x.m / mx * 100)) + "%;background:" + hue + '"></i></span><b>' + f(x.m) + "</b></div>";
  };
  var row = function(t, x, y) {
    return '<tr><th scope="row" class="rp-k">' + t + '</th><td class="rp-n">' + x + '</td><td class="rp-n">' + y + "</td></tr>";
  };
  return '<p class="rp-cmp-say">' + say + '</p><figure class="rp-viz"><figcaption>Middle sold price</figcaption>' + bar(a, "#257de0") + bar(b, "#e24d8b") + '</figure><div class="rp-sc"><table class="rp-tb"><thead><tr><th scope="col"><span class="rp-h">Last 12 months</span></th><th scope="col" class="rp-n">' + e(a.l) + '</th><th scope="col" class="rp-n">' + e(b.l) + "</th></tr></thead><tbody>" + row("Middle sold price", f(a.m), f(b.m)) + row("Change in a year", ch(a.c), ch(b.c)) + row("Homes sold", String(a.n).replace(/\B(?=(\d{3})+(?!\d))/g, ","), String(b.n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")) + "</tbody></table></div>" + (b.u ? '<p><a href="' + e(b.u) + '">See the full ' + e(b.l) + " house price report</a></p>" : "");
}
function compareSec(self, groups, month) {
  const gs = groups.map(([g, xs]) => [g, xs.filter((x) => x && x.m && x.u)]).filter(([, xs]) => xs.length);
  const all = gs.flatMap(([, xs]) => xs);
  if (!all.length || !self.m) return "";
  const first = all.find((x) => x.sel) || all[0];
  const opt = (x) => `<option value="${esc2(x.u)}" data-l="${esc2(x.l)}" data-m="${x.m}" data-c="${x.c == null ? "" : x.c}" data-n="${x.n || 0}"${x === first ? " selected" : ""}>${esc2(x.t || x.l)}</option>`;
  return `<h2 id="compare">Compare ${esc2(self.l)} with another area</h2>
<p>Pick a town or postcode to set it beside ${esc2(self.l)}. Figures are sold prices for the 12 months to ${month}.</p>
<div class="rp-cmp" data-rp-cmp="${esc2(JSON.stringify({ l: self.l, m: self.m, c: self.c == null ? "" : self.c, n: self.n }))}"><label class="rp-find"><span>Compare ${esc2(self.l)} with</span><select>` + gs.map(([g, xs]) => `<optgroup label="${esc2(g)}">${xs.map(opt).join("")}</optgroup>`).join("") + `</select></label><div class="rp-cmp-out" aria-live="polite">${cmpHtml(self, first)}</div></div>`;
}
var GO_EX = { wo: "WR1 2EY", sh: "SY2 6ND" };
var goBar = (index, key) => !index || !index.districts ? "" : `<form class="rp-go" data-rp-go="${index.districts.map((d) => d.d).join(" ")}" role="search" action="/market-reports" method="get"><label for="rp-go-i">See sold prices for your postcode</label><div><input id="rp-go-i" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" placeholder="For example ${GO_EX[key] || "ST4 5EY"}"><button type="submit">See sold prices</button></div><p class="rp-go-m" role="status" hidden></p></form>`;
var OPEN_IDS = /* @__PURE__ */ new Set(["auction-suits", "auction-guides", "auction-near", "types", "postcodes", "trend", "streets", "compare", "faq", "nearby", "other-streets", "more-data", "prices", "towns"]);
function foldBody(body) {
  let n = 0;
  return body.split(/(?=<h2 id="(?!rp-net-h"))|(?=<style id="rp-net-css">)/).map((part) => {
    if (part.startsWith('<style id="rp-net-css">')) {
      n++;
      return part;
    }
    const m = /^<h2 id="([^"]+)">[\s\S]*?<\/h2>/.exec(part);
    if (!m) return part;
    n++;
    if (n <= 2 || OPEN_IDS.has(m[1]) || CHARTS_V2 && m[1] === "years") return part;
    return `<details class="rp-fold"><summary>${m[0]}</summary>${part.slice(m[0].length)}</details>`;
  }).join("");
}
var AGENT_TOWNS = /* @__PURE__ */ new Set(["worcester", "shrewsbury", "telford", "kidderminster", "redditch", "bromsgrove", "worcestershire", "shropshire", "birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield", "newcastle-under-lyme", "nuneaton", "rugby", "solihull", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield", "tamworth", "walsall", "warwickshire", "west-bromwich", "wolverhampton"]);
var AUCTION_PLACES = /* @__PURE__ */ new Set(["worcester", "shrewsbury", "telford", "kidderminster", "redditch", "bromsgrove", "worcestershire", "shropshire", "birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield", "newcastle-under-lyme", "nuneaton", "rugby", "solihull", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield", "tamworth", "walsall", "warwickshire", "west-bromwich", "wolverhampton"]);
var AUC = { entry: 350, t: 1.5, tMin: 2100, c: 0, cMin: 0, vat: 0 };
var aucT = (p) => Math.round((AUC.entry + Math.max(p * AUC.t / 100, AUC.tMin)) * (1 + AUC.vat));
var aucC = (p) => Math.round((AUC.entry + (AUC.c ? Math.max(p * AUC.c / 100, AUC.cMin) : 0)) * (1 + AUC.vat));
var aucG = (n) => "\xA3" + n.toLocaleString("en-GB");
var AUC_E = aucG(AUC.entry) + " entry fee";
var AUC_T = `${AUC.t}%`;
var AUC_TM = `${aucG(AUC.tMin)}`;
var AUC_C = AUC.c ? `${AUC.c}%` : "0%";
var AUC_CM = aucG(AUC.cMin);
var AUC_CTEXT = AUC.c ? `${AUC_C} (minimum ${AUC_CM})` : "the entry fee only, with no commission,";
var AUC_AGENCY = "If your home is already on the market with our estate agency, you don't pay the entry fee.";
var AUC_TEXT = `a ${AUC_E}, then ${AUC_T} of the sale price (minimum ${AUC_TM}) for a traditional auction, or ${AUC_CTEXT} for a conditional one, all including VAT`;
var auctionUrl = (slug) => AUCTION_PLACES.has(slug) ? "/property-auction-" + slug : "/auctions";
var agentsUrl = (slug) => AGENT_TOWNS.has(slug) ? "/estate-agents-" + slug : "/estate-agency";
var agentsWords = (slug, local2, general) => AGENT_TOWNS.has(slug) ? local2 : general;
var auctionWords = (slug, local2, general) => AUCTION_PLACES.has(slug) ? local2 : general;
var CARD_TOWN = {
  "stoke-on-trent": "1584132214649-86e5d5f185c9",
  birmingham: "1719669753130-38c2245c014b",
  wolverhampton: "1706608936557-58e29826a511",
  coventry: "1597585444434-9d80cad08290",
  solihull: "1697055783300-c9b593501aa7",
  walsall: "1653478344992-f6766a5c985f",
  stafford: "1682627251313-647981b6c333",
  staffordshire: "1629845964841-7e4287c36c71",
  worcester: "1709830807317-df535f9c7177",
  worcestershire: "1709830807317-df535f9c7177",
  shrewsbury: "1790412573638-887f2fb8491e",
  shropshire: "1790412573638-887f2fb8491e"
};
var cardImg = (id) => {
  const u = (w2) => `https://images.unsplash.com/photo-${id}?w=${w2}&amp;q=70&amp;auto=format&amp;fit=crop`;
  return `<img src="${u(640)}" srcset="${u(480)} 480w, ${u(640)} 640w, ${u(960)} 960w" sizes="(max-width:760px) 36vw, 380px" alt="" width="640" height="400" loading="lazy" onerror="this.remove()">`;
};
function nextCards(n = {}) {
  const a = n.area || ["/market-reports", "Every area", "House price reports for every town and postcode", ""];
  const cards = n.cards || [
    [a[0], a[1], a[2], CARD_TOWN[a[3]] || "1689867373120-355ce130d485"],
    ["/price-guide", "Sold prices", "See recent sales on your street", "1632301819487-d4677ed93fe2"],
    n.route ? ["/which-route", "Five questions", "Estate agency or auction: which suits you?", "1762523454393-517bd0d99729"] : ["/instant-valuation", "Two minutes", "Get an instant valuation of your home", "1761474911445-3e5b46b50f3f"]
  ];
  return `<nav class="wrap rp-next" aria-label="Where next"><h2>Where next?</h2><div class="rp-next-g">` + cards.map(([href, kick, title, id]) => `<a href="${href}">${cardImg(id)}<span><small>${esc2(kick)}</small><b>${esc2(title)}</b></span></a>`).join("") + `</div></nav>`;
}
var JS2 = `<script>(function(){var d=document;
d.querySelectorAll("[data-rp-show]").forEach(function(b){b.addEventListener("click",function(){var t=d.getElementById(b.getAttribute("data-rp-show"));if(t)t.classList.add("rp-open");b.remove();});});
d.querySelectorAll("[data-rp-find]").forEach(function(i){var id=i.getAttribute("data-rp-find");i.addEventListener("input",function(){var t=d.getElementById(id);if(!t)return;
var q=i.value.trim().toLowerCase(),n=0,pm=id==="rp-pcs"?/^([a-z]{1,2}[0-9][a-z0-9]?) +[0-9][a-z]{0,2}$/.exec(q)||/^([a-z]{1,2}[0-9][a-z0-9]?)[0-9][a-z]{2}$/.exec(q):0;t.classList.add("rp-open");var b=d.querySelector('[data-rp-show="'+id+'"]');if(b)b.remove();
t.querySelectorAll("[data-k]").forEach(function(r){var k=r.getAttribute("data-k"),ok=!q||(pm?(" "+k+" ").indexOf(" "+pm[1]+" ")>-1:k.indexOf(q)>-1);r.hidden=!ok;if(ok)n++;});
t.querySelectorAll("[data-g]").forEach(function(g){g.hidden=!g.querySelector("[data-k]:not([hidden])");});
var e=d.getElementById(id+"-none");if(e)e.hidden=n>0;});});
d.querySelectorAll("[data-rp-map]").forEach(function(m){var f=m.querySelector(".rp-mapf"),bs=m.querySelectorAll("button[data-src]");bs.forEach(function(b){b.addEventListener("click",function(){var i=d.createElement("iframe");i.src=b.getAttribute("data-src");i.title=b.getAttribute("data-t")||"Map";i.loading="lazy";i.allowFullscreen=true;i.referrerPolicy="strict-origin-when-cross-origin";f.textContent="";f.appendChild(i);bs.forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});});});});
var kx=d.querySelector("[data-rp-svkey]"),K=kx?kx.getAttribute("data-rp-svkey"):"";
function svOff(){var o=d.querySelector(".rp-svr");if(o)o.remove();d.querySelectorAll('button[data-rp-sv][aria-expanded="true"]').forEach(function(x){x.setAttribute("aria-expanded","false");});}
d.querySelectorAll("[data-rp-find]").forEach(function(i){i.addEventListener("input",svOff);});
d.addEventListener("click",function(e){var b=e.target&&e.target.closest?e.target.closest("button[data-rp-sv]"):0;if(!b||!K)return;var r=b.closest("tr")||b.closest("[data-rp-svh]"),o=d.querySelector(".rp-svr"),was=o&&o.previousElementSibling===r;svOff();if(was||!r)return;
var row=r.tagName==="TR",n=d.createElement(row?"tr":"div"),c=row?d.createElement("td"):n,p=d.createElement("p"),pc=b.getAttribute("data-rp-sv"),no="Street View is not available for this street at the moment.";n.className="rp-svr";if(row){c.colSpan=r.cells.length;n.appendChild(c);}p.textContent="Finding the street\u2026";c.appendChild(p);r.after(n);b.setAttribute("aria-expanded","true");
fetch("/house-prices/sv?pc="+encodeURIComponent(pc.replace(" ",""))).then(function(x){return x.ok?x.json():0;}).then(function(j){if(!n.isConnected)return;if(!j||!/^-?[0-9.]+,-?[0-9.]+$/.test(j.ll||"")){p.textContent=no;return;}
var i=d.createElement("iframe");i.src="https://www.google.com/maps/embed/v1/streetview?key="+encodeURIComponent(K)+"&location="+j.ll+"&radius=150";i.title="Street View near "+pc;i.loading="lazy";i.allowFullscreen=true;i.referrerPolicy="strict-origin-when-cross-origin";
p.textContent="Google Street View near "+pc+", on or beside "+(b.getAttribute("data-n")||"this street")+". Drag to look around.";c.insertBefore(i,p);}).catch(function(){if(n.isConnected)p.textContent=no;});});
var cmpHtml=${cmpHtml.toString()};
d.querySelectorAll("[data-rp-cmp]").forEach(function(w){var s=w.querySelector("select"),o=w.querySelector(".rp-cmp-out"),a;try{a=JSON.parse(w.getAttribute("data-rp-cmp"));}catch(e){return;}
s.addEventListener("change",function(){var p=s.options[s.selectedIndex],c=p.getAttribute("data-c");o.innerHTML=cmpHtml(a,{l:p.getAttribute("data-l"),m:+p.getAttribute("data-m"),c:c===""?"":+c,n:+p.getAttribute("data-n"),u:p.value});});});
d.querySelectorAll("[data-rp-go]").forEach(function(f){var i=f.querySelector("input"),m=f.querySelector(".rp-go-m"),L=" "+f.getAttribute("data-rp-go")+" ";
function say(t,a){m.hidden=false;m.textContent=t;if(a){var l=d.createElement("a");l.href="/market-reports";l.textContent=a;m.appendChild(l);}}
function clear(){m.hidden=true;m.textContent="";}
function open(D){var to="/house-prices/"+D.toLowerCase();if(location.pathname===to){var t=d.getElementById("streets");if(t){clear();location.hash="#streets";t.scrollIntoView();return;}}
say("Opening "+D+"\u2026");location.href=to+"#streets";}
addEventListener("pageshow",function(e){if(e.persisted)clear();});
f.addEventListener("submit",function(e){e.preventDefault();clear();var r=i.value.toUpperCase().replace(/[^A-Z0-9 ]/g,"").replace(/ +/g," ").trim(),v=r.replace(/ /g,""),x=/^([A-Z]{1,2}[0-9][0-9A-Z]?) [0-9][A-Z]{0,2}$/.exec(r)||/^([A-Z]{1,2}[0-9][0-9A-Z]?)[0-9][A-Z]{2}$/.exec(v)||/^([A-Z]{1,2}[0-9][0-9A-Z]?)$/.exec(v);
if(!x){say("Please type a postcode, for example ST4 5EY.");i.focus();return;}
if(L.indexOf(" "+x[1]+" ")<0){say("We do not have a house price report for "+x[1]+" yet. ","See every area we cover");return;}
var inw=v.slice(x[1].length);if(!/^[0-9][A-Z]{2}$/.test(inw)){open(x[1]);return;}
var pc=x[1]+" "+inw,ac=window.AbortController?new AbortController():0,tm=setTimeout(function(){if(ac)ac.abort();},6000);say("Opening sold prices for "+pc+"\u2026");
fetch("/price-guide/data?postcode="+encodeURIComponent(pc),ac?{signal:ac.signal}:{}).then(function(r){clearTimeout(tm);if(!r.ok)throw 0;var kept=1;try{sessionStorage.setItem("aePgPostcode",pc);}catch(e){kept=0;}location.href="/price-guide"+(kept?"":"#"+x[1]);}).catch(function(){clearTimeout(tm);open(x[1]);});});});
function unfold(){var h=location.hash.slice(1),t=h?d.getElementById(h):0,x=t&&t.closest?t.closest("details.rp-fold"):0;if(x&&!x.open){x.open=true;t.scrollIntoView();}}
unfold();addEventListener("hashchange",unfold);
})();<\/script>`;
function labelRows(head3, rows) {
  const names = [...head3.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/"/g, "&quot;").trim());
  return rows.split("<tr").map((r, i) => {
    if (!i || /colspan/i.test(r)) return r;
    let k = 0;
    return r.replace(/<td(?=[\s>])/g, () => {
      const n = names[k++];
      return n ? `<td data-l="${n}"` : "<td";
    });
  }).join("<tr");
}
var table = (label, head3, rows, o = {}) => {
  const cols = (head3.match(/<th[\s>]/g) || []).length;
  const cls = (cols >= 5 ? " rp-cards" : "") + (/^<tr[^>]*><td class="rp-k">/.test(rows) ? " rp-pk" : "") + (o.l2 ? " rp-l2" + (o.l2t ? " rp-l2t" : "") : "");
  return `<div class="rp-sc" role="region" tabindex="0" aria-label="${esc2(label)}"><table class="rp-tb${cls}"${o.id ? ` id="${o.id}"` : ""}${o.l2 ? ` style="--rp-l2:${o.l2}"` : ""}><thead><tr>${head3}</tr></thead><tbody>${labelRows(head3, rows)}</tbody></table></div>`;
};
var rangeCell = (s) => `<td class="rp-n rp-h">${gbp2(s.lo)} to ${gbp2(s.hi)}</td>`;
var th = (t, c) => `<th${c ? ` class="${c}"` : ""} scope="col">${t}</th>`;
var chgCell = (c) => `<td class="rp-n ${pctCls(c)}">${pctSigned(c)}</td>`;
var sName = (s) => s.u ? `<a href="${streetUrl(s.u)}">${esc2(s.s)}</a>` : esc2(s.s);
var newTag = (s) => s.new ? '<span class="rp-new">New homes</span>' : "";
function plainBox(o, place, peers, kind, liveRows, month) {
  const meds = peers.map((x) => x.med).filter((m) => m > 0).sort((a, b) => a - b);
  const lo = meds[0], hi = meds[meds.length - 1];
  const pos = hi > lo ? Math.min(100, Math.max(0, Math.round((o.med - lo) / (hi - lo) * 100))) : 50;
  const dearer = meds.filter((m) => m > o.med).length, cheaper = meds.filter((m) => m < o.med).length;
  const rank = dearer >= cheaper ? `Cheaper than ${dearer} of the ${meds.length} ${kind} we cover.` : `Dearer than ${cheaper} of the ${meds.length} ${kind} we cover.`;
  const c1 = `<div class="rp-pe-c"><h3>What a typical home sells for</h3><b>${gbp2(o.med)}</b>` + (meds.length >= 3 ? `<div class="rp-pe-rng" role="img" aria-label="${esc2(`${place} at ${gbp2(o.med)}, on a scale from ${gbp2(lo)} to ${gbp2(hi)}`)}"><i style="left:${pos}%"></i></div><div class="rp-pe-ends"><span>${gbpK2(lo)}<br>cheapest</span><span>${gbpK2(hi)}<br>dearest</span></div>` : "") + `<p>The middle price paid in the 12 months to ${month}. ${meds.length >= 3 ? rank : ""}</p></div>`;
  const full = (o.quarters || []).filter((q) => !q.part);
  let spark = "";
  if (full.length >= 4 && !full.some((q) => q.n < 10)) {
    const v = full.map((q) => q.med), mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1;
    const pts = v.map((m, i) => `${Math.round(i / (v.length - 1) * 200)},${Math.round(40 - (m - mn) / r * 34)}`).join(" ");
    const last = pts.split(" ").pop().split(",");
    spark = `<svg viewBox="-6 -4 212 50" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#257de0" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="4" fill="#257de0"/></svg>`;
  }
  let c2 = "";
  if (o.chg != null && o.prev) {
    const flat = Math.abs(o.chg) < 1, up = o.chg > 0, raw = Math.abs(o.med - o.prev), step = raw < 1e4 ? 500 : 1e3, diff = Math.max(step, Math.round(raw / step) * step);
    const head3 = flat ? "Roughly level" : `${up ? "Up" : "Down"} ${pctAbs(o.chg)}`;
    const line = flat ? `Within 1% of the year before, when the middle price was ${gbp2(o.prev)}.` : `${up ? "About " + gbp2(diff) + " more" : "About " + gbp2(diff) + " less"} than the year before, when the middle price was ${gbp2(o.prev)}.`;
    c2 = `<div class="rp-pe-c"><h3>Are prices rising or falling?</h3><b>${head3}</b><div class="rp-pe-tr"><span class="rp-pe-ar ${flat ? "f" : up ? "u" : "d"}" aria-hidden="true">${flat ? "\u2192" : up ? "\u2197" : "\u2198"}</span>${spark}</div><p>${line}${spark ? " The line shows each full quarter." : ""}</p></div>`;
  }
  const rows = liveRows.filter((s) => s && s.fs != null && s.spm > 0);
  let c3;
  if (rows.length) {
    const spm = rows.reduce((a, s) => a + s.spm, 0), moi = paceMonths(rows.reduce((a, s) => a + s.fs, 0), spm);
    const da = domAcross(liveRows);
    const fs = liveRows.filter((s) => s && s.fs != null).reduce((a, s) => a + s.fs, 0);
    const word = moi <= 5 ? "Selling fast" : moi <= 9 ? "Selling steadily" : "Selling slowly";
    const m = paceWords(moi);
    const at = Math.min(100, Math.round(Math.min(moi, 12) / 12 * 100));
    c3 = `<div class="rp-pe-c"><h3>How fast homes are selling</h3><b>${word}</b><div class="rp-pe-gg" role="img" aria-label="${esc2(`${m} to sell the homes for sale now, on a scale of 0 to 12 months`)}"><span></span><span></span><span></span><i style="left:${at}%"></i></div><div class="rp-pe-gl"><span>Fast</span><span>Steady</span><span>Slow</span></div><p>At today's pace, the ${num2(fs)} homes for sale would all sell in ${m}.${da ? ` Homes still listed have been on the market for ${domWords(da)}.` : ""}</p></div>`;
  } else {
    c3 = `<div class="rp-pe-c"><h3>How many homes sell</h3><b>About ${num2(Math.max(1, Math.round(o.n / 12)))} a month</b><p>` + (o.n < 100 ? `${plural2(o.n, "sale", "sales")} registered in the 12 months to ${month}. That is a small number, so treat the figures as a guide.` : `${num2(o.n)} sales registered in the 12 months to ${month}, so there is plenty of recent evidence to price from.`) + `</p></div>`;
  }
  return `<section class="rp-pe" aria-label="In plain English"><p class="rp-pe-k" role="heading" aria-level="2">In plain English</p><div class="rp-pe-g">${c1}${c2}${c3}</div></section>`;
}
function tiles(o, month) {
  return `<div class="rp-st"><div><b>${gbp2(o.med)}</b><span>middle price of homes sold in the 12 months to ${month}</span></div>` + (o.chg == null ? "" : `<div><b class="${pctCls(o.chg)}">${pctSigned(o.chg)}</b><span>change on the 12 months before (${gbp2(o.prev)})</span></div>`) + `<div><b>${num2(o.n)}</b><span>sales registered so far in those 12 months</span></div></div>`;
}
var V_VAR = { D: "--v-d", S: "--v-s", T: "--v-t", F: "--v-f" };
function typeChart2(rows, place) {
  if (CHARTS_V2) return typeChart(rows, place);
  if (rows.length < 2) return "";
  const max = Math.max(...rows.map((t) => t.med)), n = rows.reduce((a, t) => a + t.n, 0);
  const pct = (t) => Math.max(1, Math.round(t.n / n * 100));
  const label = `Middle sold price in ${place} by type of home: ` + rows.map((t) => `${TYPE2[t.t]} ${gbp2(t.med)}, ${pct(t)}% of sales`).join("; ");
  return `<figure class="rp-viz" role="img" aria-label="${esc2(label)}"><figcaption>Middle sold price by type of home</figcaption>` + rows.map((t) => `<div class="rp-hb" title="${TYPE2[t.t]}: ${gbp2(t.med)} from ${plural2(t.n, "sale", "sales")}"><span>${TYPE2[t.t]}</span><span class="rp-ht"><i style="width:${Math.max(3, Math.round(t.med / max * 100))}%;background:var(${V_VAR[t.t]})"></i></span><b>${gbp2(t.med)}</b></div>`).join("") + `<hr><figcaption>Share of the ${num2(n)} sales</figcaption><div class="rp-seg">` + rows.map((t) => `<i style="flex:${t.n} 1 0;background:var(${V_VAR[t.t]})" title="${TYPE2[t.t]}: ${plural2(t.n, "sale", "sales")}, ${pct(t)}%"></i>`).join("") + `</div><ul class="rp-leg">` + rows.map((t) => `<li><i style="background:var(${V_VAR[t.t]})"></i>${TYPE2[t.t]} ${pct(t)}%</li>`).join("") + `</ul></figure>`;
}
function barChart(caption, rows, hue, what, note) {
  if (rows.length < 2) return "";
  const max = Math.max(...rows.map((r) => r[1]), 1);
  return `<figure class="rp-viz" role="img" aria-label="${esc2(caption + ": " + rows.map((r) => r[0] + " " + r[2]).join(", ") + (note ? ". " + note : ""))}"><figcaption>${esc2(caption)}</figcaption>${note ? `<p class="rp-vs">${esc2(note)}</p>` : ""}` + rows.map((r) => `<div class="rp-hb" title="${esc2(r[0] + ": " + r[2] + (r[3] ? ", " + r[3] : ""))}"><span>${esc2(r[0])}</span><span class="rp-ht"><i style="width:${Math.max(3, Math.round(r[1] / max * 100))}%;background:${hue}"></i></span><b>${esc2(r[2])}</b></div>`).join("") + `</figure>`;
}
var SWING_NOTE = "A very big rise or fall in one postcode usually means a different mix of homes sold, such as a block of new flats or a few large houses, not that every home there changed in value by that much.";
var bigSwing = (d) => d.chg != null && Math.abs(d.chg) >= 10;
function changeChart2(dists, name, link2) {
  if (CHARTS_V2) return changeChart(dists, name, link2, SWING_NOTE);
  const rows = dists.filter((d) => d.chg != null).sort((a, b) => b.chg - a.chg);
  if (rows.length < 3) return "";
  const show2 = rows.length > 14 ? rows.slice(0, 7).concat(rows.slice(-7)) : rows;
  const max = Math.max(...show2.map((d) => Math.abs(d.chg)), 1);
  const sign2 = (c) => (c > 0 ? "+" : c < 0 ? "\u2212" : "") + Math.abs(c).toFixed(1) + "%";
  const swing = show2.some(bigSwing) ? " " + SWING_NOTE : "";
  return `<figure class="rp-viz"><figcaption>Change in a year by postcode</figcaption><p class="rp-vs">Bars to the right rose, bars to the left fell.${rows.length > 14 ? " The seven biggest rises and the seven biggest falls." : ""}${swing}</p>` + show2.map((d) => `<div class="rp-dv" title="${d.d} ${esc2(d.name)}: ${sign2(d.chg)}, middle price ${gbp2(d.med)}">${link2(d)}<span class="rp-dt"><i class="${d.chg >= 0 ? "u" : "d"}" style="width:${Math.max(0.6, Math.abs(d.chg) / max * 48).toFixed(1)}%"></i></span><b>${sign2(d.chg)}</b></div>`).join("") + `</figure>`;
}
var thinTypeNote = (rows) => rows.some((t) => t.n > 0 && t.n < 3) ? `<p class="rp-note">A type with only one or two sales shows what those homes fetched, not a reliable average.</p>` : "";
function typeSection(o, place) {
  const rows = o.types.filter((t) => t.n > 0);
  const top = rows.slice().sort((a, b) => b.n - a.n)[0];
  const share = Math.round(top.n / o.n * 100);
  return `<h2 id="types">${esc2(place)} house prices by type of home</h2>
<p>${rows.length === 1 ? `All ${num2(o.n)} homes sold in ${esc2(place)} in the year were ${TYPE_PL[top.t].toLowerCase()}, at a middle price of ${gbp2(top.med)}.` : mostSold(rows).length > 1 ? `${typesWord(mostSold(rows))} were the joint most sold types in ${esc2(place)}, with ${num2(top.n)} of the ${num2(o.n)} sales each (${share}%).` : `${TYPE_PL[top.t]} were the most sold type in ${esc2(place)}: ${num2(top.n)} of ${num2(o.n)} sales (${share}%), at a middle price of ${gbp2(top.med)}.`}</p>` + typeChart2(rows, place) + table(
    `House prices in ${place} by type of home`,
    th("Type") + th("Middle price", "rp-n") + th("Change in a year", "rp-n") + th("Sales", "rp-n"),
    rows.map((t) => `<tr><td>${TYPE2[t.t]}</td><td class="rp-n">${gbp2(t.med)}</td>${chgCell(t.chg)}<td class="rp-n">${num2(t.n)}</td></tr>`).join("")
  ) + (rows.some((t) => t.chg == null) ? `<p class="rp-note">A dash means too few sales in one of the two years for a fair comparison.</p>` : "") + thinTypeNote(rows);
}
function chartSection(o, place) {
  const qs = o.quarters || [];
  const full = qs.filter((q) => !q.part);
  if (qs.length < 4 || full.some((q) => q.n < 10)) {
    return `<h2 id="trend">How ${esc2(place)} prices have moved</h2>
<p>Too few homes sell in ${esc2(place)} each quarter to draw a reliable trend line, so we compare whole years instead: the middle sold price was ${gbp2(o.prev)} in the 12 months before and ${gbp2(o.med)} in the latest 12 months.</p>`;
  }
  const typical2 = full.map((q) => q.n).sort((a, b) => a - b)[Math.floor(full.length / 2)];
  const partMin = Math.max(10, Math.ceil(typical2 / 2));
  const thin = qs.filter((q) => q.part && (q.n || 0) < partMin);
  const shown = qs.filter((q) => !thin.includes(q));
  const max = Math.max(...full.map((q) => q.med));
  const hi = full.slice().sort((a, b) => b.med - a.med)[0];
  const bars2 = shown.map((q) => {
    const h = Math.min(100, Math.max(4, Math.round(q.med / max * 100)));
    return `<div class="rp-bar${q.part ? " rp-part" : ""}"${q.part ? ` title="${esc2(`Q${q.q} ${q.y} so far: ${gbp2(q.med)} from ${plural2(q.n, "sale", "sales")}`)}"` : ""}><i style="height:${h}%"></i><b style="bottom:calc(${h}% + 4px)">${gbpK2(q.med)}</b><span>Q${q.q} <small>${q.y}</small></span></div>`;
  }).join("");
  const label = `Middle sold price in ${place} by quarter: ` + shown.map((q) => `Q${q.q} ${q.y} ${gbp2(q.med)}${q.part ? ` (so far, ${plural2(q.n, "sale", "sales")})` : ""}`).join(", ");
  const part = shown.find((q) => q.part);
  const t0 = thin[0], soFar = t0 && (t0.n ? `${num2(t0.n)} so far` : "none so far");
  const note = part ? ` The striped bar is Q${part.q} ${part.y}, which is still filling up because sales take a few weeks to reach the register: ${gbp2(part.med)} from ${plural2(part.n, "sale", "sales")} so far.` : t0 ? ` Q${t0.q} ${t0.y} is left out until more of its sales reach the register: ${soFar}, against a typical ${num2(typical2)} in a full quarter, so its middle price would not be a fair guide yet.` : "";
  if (CHARTS_V2) return trendSection({ o, place, shown, hi, note, label });
  return `<h2 id="trend">How ${esc2(place)} prices have moved</h2>
<p>The middle sold price in each three months. The highest full quarter was Q${hi.q} ${hi.y}, at ${gbp2(hi.med)}.${note}</p>
<div class="rp-chart" role="img" aria-label="${esc2(label)}">${bars2}</div>`;
}
function recentSection(o, names, place) {
  if (!o.recent || !o.recent.length) return "";
  return `<h2 id="latest">Latest sales in ${esc2(place)}</h2>
<p>The most recent sales on HM Land Registry's records.</p>
<ul class="rp-list">` + o.recent.map((r) => `<li><time>${monthShort(r.date)}</time><div>${esc2(r.street)}${names[r.d] ? ", " + esc2(names[r.d]) : ""}<small>${TYPE2[r.t] || "Home"} \xB7 ${r.ten === "L" ? "Leasehold" : "Freehold"} \xB7 ${r.d}</small></div><b>${gbp2(r.price)}</b></li>`).join("") + `</ul>`;
}
var faqHtml = (faq) => `<h2 id="faq">Questions people ask</h2>` + faq.map(([q, a], i) => `<details class="rp-faq"${i ? "" : " open"}><summary>${esc2(q)}</summary><p>${esc2(a)}</p></details>`).join("");
var sourceNote = (built, extra = "") => `<p class="rp-note">Contains HM Land Registry data \xA9 Crown copyright and database right ${built.slice(0, 4)}. This data is licensed under the Open Government Licence v3.0. Middle price means the median: half of homes sold for more and half for less, so a few very high or low sales do not pull it about. Figures count standard sales of houses and flats at full market value. ${extra}These are recorded sale prices, not valuations.</p>`;
function aside(toc) {
  return `<aside class="side">
<div class="box" data-rp-form><h3>Free valuation</h3><p>A written valuation within 72 hours of our visit, from sold prices near you. No obligation.</p><a class="btn block" href="/sell#form">Request my free valuation</a><p class="gf-cw"><a class="gf-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="gf-wa gf-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></p></div>
<div class="box toc"><h3 style="font-size:18px">On this page</h3>${toc.map(([id, t]) => `<a href="#${id}">${esc2(t)}</a>`).join("")}</div>
</aside>`;
}
var asAt = (t) => {
  const d = new Date(t * 1e3);
  return `${d.getUTCDate()} ${MONTHS2[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};
var BEDS = { 1: "1 bedroom", 2: "2 bedrooms", 3: "3 bedrooms", 4: "4 or more bedrooms" };
var RATING = { S: "a seller's market, where well-priced homes tend to go quickly", E: "a balanced market, where neither buyers nor sellers have the upper hand", B: "a buyer's market, where pricing well from day one matters most" };
var plural2 = (n, one, many) => `${num2(n)} ${n === 1 ? one : many}`;
var verdict = (s) => RATING[s.dr] && s.sp > 0 ? RATING[s.dr] : "";
var hasPace = (s) => s.spm != null && s.spm > 0 && s.fs != null;
var paceMonths = (fs, spm) => fs / spm;
var paceWords = (moi) => moi < 1.5 ? "about a month" : moi <= 24 ? `about ${Math.round(moi)} months` : moi < 30 ? "more than two years" : `about ${Math.round(moi / 12)} years`;
function nowViz(s, D, sold) {
  const cards = [];
  if (s.ask != null && sold) {
    const mx = Math.max(s.ask, sold), w2 = (v) => Math.max(6, Math.round(v / mx * 100));
    cards.push(`<div class="rp-pe-c"><h3>Asking prices and sold prices</h3><div class="rp-nv-b" role="img" aria-label="${esc2(`Middle asking price ${gbp2(s.ask)}, middle sold price ${gbp2(sold)}`)}"><div><span>Asking now</span><strong>${gbp2(s.ask)}</strong></div><span class="rp-nv-t"><i style="width:${w2(s.ask)}%;background:#7B61E8"></i></span><div><span>Sold, last 12 months</span><strong>${gbp2(sold)}</strong></div><span class="rp-nv-t"><i style="width:${w2(sold)}%;background:#257de0"></i></span></div><p>What sellers are hoping for today, next to what buyers actually paid over the last year.</p></div>`);
  }
  if (s.sqf != null && s.sql != null && s.sqh > s.sql) {
    const lo = Math.max(0, s.sql - (s.sqh - s.sql) * 0.25), hi = s.sqh + (s.sqh - s.sql) * 0.25, at = (v) => Math.round((v - lo) / (hi - lo) * 100);
    cards.push(`<div class="rp-pe-c"><h3>Price per square foot</h3><b>\xA3${num2(s.sqf)}</b><div class="rp-nv-r" role="img" aria-label="${esc2(`Average \xA3${num2(s.sqf)} per square foot, most sales between \xA3${num2(s.sql)} and \xA3${num2(s.sqh)}`)}"><span style="left:${at(s.sql)}%;width:${at(s.sqh) - at(s.sql)}%"></span><i style="left:${at(s.sqf)}%"></i></div><div class="rp-pe-ends"><span>\xA3${num2(s.sql)}<br>most from</span><span>\xA3${num2(s.sqh)}<br>most up to</span></div><p>So a typical 900 sq ft three-bedroom house would be around ${gbp2(Math.round(s.sqf * 900 / 1e3) * 1e3)}. Size, condition and street all move it.</p></div>`);
  }
  if (verdict(s)) {
    const k = { B: 0, E: 1, S: 2 }[s.dr], lab = ["Buyer's market", "Balanced", "Seller's market"];
    cards.push(`<div class="rp-pe-c"><h3>Who has the upper hand</h3><b>${lab[k]}</b><div class="rp-nv-s" role="img" aria-label="${esc2(lab[k])}">${lab.map((l, i) => `<span class="${i === k ? "on" : ""}">${l}</span>`).join("")}</div><p>${hasPace(s) ? `This rating is based on how many homes are for sale in ${D} against how many sell each month.` : `Going by how many homes are for sale in ${D} against how many sell each month, this is ${verdict(s)}.`}</p></div>`);
  }
  return cards.length >= 2 ? `<div class="rp-pe-g rp-nv">${cards.join("")}</div>` : "";
}
function marketNow(s, D, intro, sold) {
  if (!s) return "";
  const t = [];
  if (s.fs != null) t.push(`<div><b>${num2(s.fs)}</b><span>${s.fs === 1 ? "home" : "homes"} for sale now${s.so ? `, plus ${num2(s.so)} under offer` : ""}</span></div>`);
  if (s.sp != null && s.fs != null) t.push(`<div><b>${Math.round(s.sp)}%</b><span>of homes listed are under offer (sold subject to contract)</span></div>`);
  if (s.ask != null) t.push(`<div><b>${gbp2(s.ask)}</b><span>middle asking price, from a separate sample of ${plural2(s.an, "listing", "listings")}</span></div>`);
  if (s.dom != null) t.push(`<div><b>${plural2(s.dom, "day", "days")}</b><span>middle time on the market for homes still for sale</span></div>`);
  if (s.sqf != null) t.push(`<div><b>\xA3${num2(s.sqf)}</b><span>average sold price per square foot${s.sql != null ? `, most between \xA3${num2(s.sql)} and \xA3${num2(s.sqh)}` : ""}</span></div>`);
  if (s.y != null) t.push(`<div><b>${s.y.toFixed(1)}%</b><span>typical gross rental yield</span></div>`);
  if (t.length < 2) return "";
  let h = `<h2 id="now">The ${D} market right now</h2>
<p><span class="rp-asof">As at ${asAt(s.t)}</span></p>
<p>${intro || `What is on the market in ${D} today, next to the sold prices in the rest of this report.`}</p>
<div class="rp-st rp-six">${t.join("")}</div>` + (CHARTS_V2 ? nowCounts(s.fs, s.so, s.sp, "in " + D) : "") + nowViz(s, D, sold);
  if (hasPace(s)) {
    const m = paceWords(paceMonths(s.fs, s.spm));
    h += `<p>Around ${plural2(Math.round(s.spm), "home", "homes")} a month ${Math.round(s.spm) === 1 ? "sells" : "sell"} in ${D}. At that pace the homes for sale now would take ${m} to sell${verdict(s) ? `, which points to ${verdict(s)}` : ""}.</p>`;
  }
  if (s.beds && s.beds.length >= 2) {
    h += `<h3 id="asking">Asking prices in ${D} by number of bedrooms</h3>` + (CHARTS_V2 ? bedBars : barChart)("Middle asking price by number of bedrooms", s.beds.map(([b, med, n]) => [BEDS[b], med, gbp2(med), num2(n) + " listings in the sample"]), "#6a4ce2") + table(
      `Asking prices in ${D} by number of bedrooms`,
      th("Bedrooms") + th("Middle asking price", "rp-n") + th("Listings in the sample", "rp-n"),
      s.beds.map(([b, med, n]) => `<tr><td>${BEDS[b]}</td><td class="rp-n">${gbp2(med)}</td><td class="rp-n">${num2(n)}</td></tr>`).join("")
    );
  }
  if (s.ask != null) h += `<p>Asking prices are what sellers hope for. Sold prices are what buyers paid, often for a different mix of homes, so the gap between the two is not a typical discount. For your own home, <a href="/sell#form">a free valuation</a> weighs up both.</p>`;
  const rents = s.rv && s.rt && s.rb && s.rb.length >= 2;
  if (rents) {
    h += `<h3 id="rents">Asking rents in ${D} by number of bedrooms</h3>
<p>For buyers weighing up a purchase to let: the middle asking rent across the ${num2(s.rn)} homes advertised to let in ${D} is ${gbp2(s.rt)} a month.</p>` + (CHARTS_V2 ? bedBars : barChart)("Middle asking rent a month by number of bedrooms", s.rb.map(([b, pcm, n]) => [BEDS[b], pcm, gbp2(pcm), num2(n) + " homes advertised"]), "#008a17") + table(
      `Asking rents in ${D} by number of bedrooms`,
      th("Bedrooms") + th("Middle asking rent a month", "rp-n") + th("Homes advertised", "rp-n"),
      s.rb.map(([b, pcm, n]) => `<tr><td>${BEDS[b]}</td><td class="rp-n">${gbp2(pcm)}</td><td class="rp-n">${num2(n)}</td></tr>`).join("")
    );
  }
  if (s.y != null) h += `<p>Buying to let in ${D}? A gross yield of ${s.y.toFixed(1)}% means a year's rent is about ${s.y.toFixed(1)}% of the price, before costs. Test a property with our <a href="/calculators/rental-yield-calculator">rental yield calculator</a>.${rents ? " These rents are a guide only. Our own lettings service is opening soon." : ""}</p>`;
  h += `<p class="rp-note">Homes for sale, asking prices and rents are gathered from the main property portals and change every day.${s.ask != null && s.fs != null ? " The asking prices come from a separate sample of listings, so their number differs from the count of homes for sale." : ""}` + (s.sqf != null ? ` Price per square foot is from ${num2(s.sqn)} Land Registry sales${s.sqm ? ` in the last ${s.sqm} months` : ""}, matched to the floor areas on energy certificates.` : "") + ` We refresh these figures about once a month.</p>`;
  return h;
}
var marketFaq = (s, D) => {
  const f = [];
  if (!s) return f;
  if (s.fs != null) f.push([`How many homes are for sale in ${D}?`, `${plural2(s.fs, "home was", "homes were")} for sale in ${D} on ${asAt(s.t)}${s.so ? `, with a further ${num2(s.so)} under offer` : ""}.` + (s.ask != null ? ` The middle asking price was ${gbp2(s.ask)}.` : "")]);
  if (s.rv && s.rt) f.push([`What is the average rent in ${D}?`, `The middle asking rent of the ${num2(s.rn)} homes advertised to let in ${D} on ${asAt(s.t)} was ${gbp2(s.rt)} a month.` + (s.y != null ? ` The typical gross rental yield was ${s.y.toFixed(1)}%.` : "")]);
  if (s.sqf != null) f.push([`What is the price per square foot in ${D}?`, `Homes in ${D} sold for an average of \xA3${num2(s.sqf)} per square foot${s.sqm ? ` over the last ${s.sqm} months` : ""}, from ${num2(s.sqn)} sales.`]);
  return f;
};
function marketByPostcode(dists, live, place, hasReport) {
  const rows = dists.filter((d) => live[d.d] && live[d.d].fs != null);
  if (rows.length < Math.min(2, dists.length) || !rows.length) return "";
  const all = rows.length === dists.length;
  const fs = rows.reduce((a, d) => a + live[d.d].fs, 0), so = rows.reduce((a, d) => a + (live[d.d].so || 0), 0);
  const latest = Math.max(...rows.map((d) => live[d.d].t));
  const dash = "\u2013";
  const SHOW = 12, split = rows.length > 14, anyRent = rows.some((d) => live[d.d].rv && live[d.d].rt);
  const tr = (d, i) => {
    const s = live[d.d];
    return `<tr${split && i >= SHOW ? ' class="rp-x"' : ""}><td class="rp-k">${hasReport.has(d.d) ? `<a href="${distUrl(d.d)}#now">${d.d}</a>` : d.d}</td><td class="rp-h">${esc2(d.name)}</td><td class="rp-n">${num2(s.fs)}</td><td class="rp-n">${s.sp != null ? Math.round(s.sp) + "%" : dash}</td><td class="rp-n">${s.ask != null ? gbp2(s.ask) : dash}</td><td class="rp-n rp-h">${s.sqf != null ? "\xA3" + num2(s.sqf) : dash}</td><td class="rp-n rp-h">${s.y != null ? s.y.toFixed(1) + "%" : dash}</td>${anyRent ? `<td class="rp-n rp-h">${s.rv && s.rt ? gbp2(s.rt) : dash}</td>` : ""}</tr>`;
  };
  return `<h2 id="now">The ${esc2(place)} market right now</h2>
<p><span class="rp-asof">As at ${asAt(latest)}</span></p>
<p>${all ? `Across these ${rows.length === 1 ? "postcode" : rows.length + " postcodes"} there are ${plural2(fs, "home", "homes")} for sale now${so ? ` and ${num2(so)} under offer` : ""}.` : `What is on the market today in ${rows.length} of the ${dists.length} postcodes. The rest are added as their figures are refreshed.`} Tap a postcode for asking prices by number of bedrooms.</p>` + (CHARTS_V2 && all ? nowCounts(fs, so, null, "in " + place) : "") + table(`Homes for sale in ${place} by postcode`, th("Postcode") + th("Area", "rp-h") + th("For sale", "rp-n") + th("Under offer", "rp-n") + th("Middle asking price", "rp-n") + th("Sold price per sq ft", "rp-n rp-h") + th("Rental yield", "rp-n rp-h") + (anyRent ? th("Middle rent a month", "rp-n rp-h") : ""), rows.map(tr).join(""), { id: "rp-now" }) + (split ? `<button type="button" class="rp-show" data-rp-show="rp-now">Show all ${rows.length} postcodes</button>` : "") + `<p class="rp-note">Homes for sale, asking prices and rents are gathered from the main property portals and change every day. We refresh these figures about once a month.</p>`;
}
var mapBox = (key, q, label, sv) => {
  if (!key) return "";
  const u = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&amp;q=${encodeURIComponent(q)}`;
  return `<div class="rp-map" data-rp-map data-rp-svkey="${esc2(key)}"${sv && sv.pc ? " data-rp-svh" : ""}><div class="rp-mapb"><button type="button" class="rp-show" data-src="${u}" data-t="Map of ${esc2(label)}">Show ${esc2(label)} on a map</button><button type="button" class="rp-show" data-src="${u}&amp;maptype=satellite" data-t="Satellite view of ${esc2(label)}">See ${esc2(label)} from above</button>` + (sv && sv.pc ? `<button type="button" class="rp-show" data-rp-sv="${esc2(sv.pc)}" data-n="${esc2(sv.s)}" aria-expanded="false">Look along ${esc2(label)} in Street View</button>` : "") + `</div><div class="rp-mapf"></div><small>${GM_NOTE}</small></div>`;
};
var SV_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
var svBtn = (key, s) => key && s && s.pc ? `<button type="button" class="rp-sv" data-rp-sv="${esc2(s.pc)}" data-n="${esc2(s.s)}" aria-expanded="false" aria-label="Street View of ${esc2(s.s)}" title="Street View of ${esc2(s.s)}">${SV_ICON}</button>` : "";
var GM_NOTE = "Loads Google Maps, which may set cookies.";
var svNote = (key, streets) => key && (streets || []).some((s) => s && s.pc) ? `<p class="rp-gm">${SV_ICON}<span>${GM_NOTE}</span></p>` : "";
var PHASES = { P: "Primary", S: "Secondary", A: "All-through", X: "Special", N: "Nursery", 6: "16 plus", U: "Pupil referral unit" };
var PH_ORDER = "PSAX6NU";
var ofsted = (urn) => `https://reports.ofsted.gov.uk/inspection-reports/find-inspection-report/provider/ELS/${urn}`;
var FLOOD_URL = "https://www.gov.uk/check-long-term-flood-risk";
var RISK_CLS = { Medium: " rp-r2", High: " rp-r3" };
var lower1 = (x) => x.charAt(0).toLowerCase() + x.slice(1);
var cap1 = (x) => x.charAt(0).toUpperCase() + x.slice(1);
var phaseCount = (sc) => {
  const c = {};
  for (const x of sc) c[x[1]] = (c[x[1]] || 0) + 1;
  return PH_ORDER.split("").filter((k) => c[k]).map((k) => `${c[k]} ${lower1(PHASES[k])}`);
};
function localSection(o) {
  const { D, label, loc, flood } = o;
  if (!loc && !flood) return null;
  const faq = [];
  let h = "", t = Math.max(loc && loc.t || 0, flood && flood.t || 0);
  let sc = (loc && loc.sc || []).slice();
  if (o.sectors) sc = sc.filter((x) => o.sectors.includes((x[2].split(" ")[1] || "").charAt(0)));
  const SORT = "SAPX6NU";
  sc.sort((a, b) => SORT.indexOf(a[1]) - SORT.indexOf(b[1]) || a[0].localeCompare(b[0]));
  if (sc.length) {
    const SHOW = 10, counts = phaseCount(sc), addr = o.sectors ? `an address in ${esc2(label)}` : `${/^[AEFHILMNORSX]/.test(D) ? "an" : "a"} ${D} address`;
    h += `<h3 id="schools">Schools in ${esc2(label)}</h3>
<p>${plural2(sc.length, "state school has", "state schools have")} ${addr}${counts.length > 1 || sc.length > 1 ? `: ${list(counts)}` : ""}. Tap a school to find its Ofsted reports.</p>` + table(
      `Schools in ${label}`,
      th("School") + th("Type") + th("Pupils", "rp-n") + th("Postcode", "rp-h"),
      sc.map((x, i) => `<tr${i >= SHOW ? ' class="rp-x"' : ""}><td class="rp-s">${x[5] ? `<a href="${ofsted(x[5])}" rel="noopener">${esc2(x[0])}</a>` : esc2(x[0])}</td><td>${PHASES[x[1]]}${x[4] ? ", with a sixth form" : ""}</td><td class="rp-n">${x[3] ? num2(x[3]) : "\u2013"}</td><td class="rp-k rp-h">${esc2(x[2])}</td></tr>`).join(""),
      { id: "rp-schools" }
    ) + (sc.length > SHOW ? `<button type="button" class="rp-show" data-rp-show="rp-schools">Show all ${sc.length} schools</button>` : "") + `<p class="rp-note">Children here may also go to schools just outside ${esc2(o.sectors ? label : D)}. Places and catchment areas are decided by the school or the council, so check with them before you rely on one.</p>`;
    const names = sc.filter((x) => x[1] === "S" || x[1] === "A").slice(0, 4).map((x) => x[0]);
    faq.push([`Which schools are in ${label}?`, `${plural2(sc.length, "state school has", "state schools have")} ${o.sectors ? `an address in ${label}` : `${/^[AEFHILMNORSX]/.test(D) ? "an" : "a"} ${D} address`}: ${list(counts)}.` + (names.length === 1 ? ` The secondary school is ${names[0]}.` : names.length ? ` The secondary schools include ${list(names)}.` : "")]);
  }
  const cr = loc && loc.cr;
  if (cr) {
    const rating = cr.g ? cap1(cr.g) : "";
    h += `<h3 id="crime">Crime in ${D}</h3>` + (o.wider ? `<p>Crime is counted for the whole of ${D}, which is wider than ${esc2(label)}.</p>` : "") + `<div class="rp-st"><div><b>${num2(cr.r)}</b><span>crimes reported for every 1,000 residents in the last 12 months</span></div>` + (rating ? `<div><b>${esc2(rating)}</b><span>how that rate compares with other areas</span></div>` : "") + `<div><b>${num2(cr.n)}</b><span>crimes recorded by the police in ${D} in the last 12 months</span></div></div>` + (cr.top && cr.top.length >= 3 ? (CHARTS_V2 ? crimeBars : barChart)("Most reported kinds of crime in the last 12 months", cr.top.slice(0, 6).map(([k, n]) => [k, n, num2(n)]), "#e24d8b") : "") + (cr.top && cr.top.length >= 3 ? `<p>The most reported were ${list(cr.top.slice(0, 4).map(([k, n]) => `${esc2(lower1(k))} (${num2(n)})`))}.</p>` : "") + `<p class="rp-note">Police-recorded crime for the ${D} postcode district. A district that takes in a town or city centre reads higher for each resident, because shops, pubs and visitors add crimes but not residents. Streets within a district differ a great deal.</p>`;
    faq.push([`What is the crime rate in ${D}?`, `The police recorded ${num2(cr.n)} crimes in ${D} in the last 12 months, about ${num2(cr.r)} for every 1,000 residents.` + (rating ? ` That rates as ${cr.g} compared with other areas.` : "")]);
  }
  if (flood && flood.s && flood.s.length) {
    const worst = ["High", "Medium", "Low", "Very Low"].find((r) => flood.s.some((x) => x[2] === r));
    h += `<h3 id="flood">Flood risk in ${esc2(label)}</h3>
<p>The long-term risk of flooding from rivers and the sea at one postcode on each of the streets where most homes sold.</p>` + table(
      `Flood risk on streets in ${label}`,
      th("Street") + th("Postcode checked") + th("Risk from rivers and the sea"),
      flood.s.map((x) => `<tr><td class="rp-s">${esc2(x[0])}</td><td class="rp-k">${esc2(x[1])}</td><td><span class="rp-risk${RISK_CLS[x[2]] || ""}">${esc2(x[2] === "Very Low" ? "Very low" : x[2])}</span></td></tr>`).join("")
    ) + `<p class="rp-note">From the Environment Agency's flood risk data. It does not cover surface water after heavy rain, and risk can change within a street. <a href="${FLOOD_URL}" rel="noopener">Check any address free on GOV.UK</a> before you buy.</p>`;
    faq.push([`Is ${label} at risk of flooding?`, `Of the ${flood.s.length} streets we checked in ${label}, the highest long-term risk from rivers and the sea was ${worst === "Very Low" ? "very low" : worst.toLowerCase()}. That does not cover surface water, and risk changes from street to street, so check the exact address on GOV.UK.`]);
  } else if (h) {
    h += `<h3 id="flood">Flood risk in ${esc2(label)}</h3>
<p>Flood risk changes from one street to the next, so there is no single figure for ${esc2(label)}. <a href="${FLOOD_URL}" rel="noopener">Check any address free on GOV.UK</a>, which covers rivers, the sea and surface water.</p>`;
  }
  if (!h) return null;
  const bits = [sc.length ? "Schools" : "", cr ? "crime" : "", "flood risk"].filter(Boolean);
  const title = cap1(list(bits.map((x) => x.toLowerCase())));
  return { title, faq, html: `<h2 id="local">${title} in ${esc2(label)}</h2>
<p><span class="rp-asof">As at ${asAt(t)}</span></p>
<p>What buyers ask about ${esc2(label)} beyond the price.</p>` + h };
}
function localByPostcode(dists, all, place, hasReport) {
  const rows = dists.filter((d) => all[d.d] && (all[d.d].r != null || all[d.d].np != null));
  if (rows.length < Math.min(2, dists.length) || !rows.length) return "";
  const dash = "\u2013", SHOW = 12, split = rows.length > 14, latest = Math.max(...rows.map((d) => all[d.d].t));
  const tr = (d, i) => {
    const m = all[d.d];
    return `<tr${split && i >= SHOW ? ' class="rp-x"' : ""}><td class="rp-k">${hasReport.has(d.d) ? `<a href="${distUrl(d.d)}#local">${d.d}</a>` : d.d}</td><td class="rp-h">${esc2(d.name)}</td><td class="rp-n">${m.r != null ? num2(m.r) : dash}</td><td>${m.g ? esc2(cap1(m.g)) : dash}</td><td class="rp-n">${m.np != null ? m.np : dash}</td><td class="rp-n">${m.ns != null ? m.ns : dash}</td></tr>`;
  };
  return `<h2 id="local">Schools and crime in ${esc2(place)} by postcode</h2>
<p><span class="rp-asof">As at ${asAt(latest)}</span></p>
<p>${rows.length === dists.length ? "" : `Figures for ${rows.length} of the ${dists.length} postcodes so far. The rest are added as they are refreshed. `}Tap a postcode for its list of schools, the kinds of crime reported and how to check flood risk.</p>` + table(`Schools and crime in ${place} by postcode`, th("Postcode") + th("Area", "rp-h") + th("Crimes per 1,000 residents a year", "rp-n") + th("Crime rating") + th("Primary schools", "rp-n") + th("Secondary schools", "rp-n"), rows.map(tr).join(""), { id: "rp-local" }) + (split ? `<button type="button" class="rp-show" data-rp-show="rp-local">Show all ${rows.length} postcodes</button>` : "") + `<p class="rp-note">Police-recorded crime and state schools by postcode district. A district that takes in a town or city centre reads higher for each resident, because shops, pubs and visitors add crimes but not residents.</p>`;
}
var ctaBand = (h, p, href = "/sell#form", label = "Book a free valuation") => `<div class="wrap"><div class="cta"><div><h2>${esc2(h)}</h2><p>${esc2(p)}</p></div><a class="btn" href="${href}">${esc2(label)}</a></div></div>`;
function ld(base, path, crumbs2, faq, page2) {
  const g = [
    { "@type": "BreadcrumbList", itemListElement: crumbs2.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: base + href })) },
    {
      "@type": "WebPage",
      "@id": base + path,
      url: base + path,
      name: page2.h1,
      description: page2.desc,
      dateModified: page2.built,
      inLanguage: "en-GB",
      isPartOf: { "@type": "WebSite", name: "Assured Estates", url: base + "/" }
    }
  ];
  if (faq && faq.length) g.push({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return { "@context": "https://schema.org", "@graph": g };
}
var crumbsHtml = (crumbs2) => `<div class="crumbs">` + crumbs2.map(([name, href], i) => i < crumbs2.length - 1 ? `<a href="${href}">${esc2(name)}</a><span>/</span>` : esc2(name)).join("") + `</div>`;
var PX_TOWN = {
  "stoke-on-trent": "stoke",
  "newcastle-under-lyme": "stoke",
  staffordshire: "stoke",
  stafford: "stoke",
  cannock: "stoke",
  lichfield: "stoke",
  "burton-upon-trent": "stoke",
  tamworth: "stoke",
  birmingham: "wm",
  dudley: "wm",
  "west-bromwich": "wm",
  wolverhampton: "wm",
  walsall: "wm",
  solihull: "wm",
  "sutton-coldfield": "wm",
  coventry: "wm",
  warwickshire: "mix",
  "leamington-spa": "mix",
  nuneaton: "mix",
  rugby: "mix",
  worcester: "wo",
  kidderminster: "wo",
  redditch: "wo",
  bromsgrove: "wo",
  worcestershire: "wo",
  shrewsbury: "sh",
  telford: "sh",
  shropshire: "sh"
};
var pxKey = (slug, D) => PX_TOWN[slug] || (D ? /^WR\d|^DY1[0-3]$|^B(6[01]|9[6-8])$/.test(D) ? "wo" : /^(SY|TF)\d|^DY14$|^WV1[56]$/.test(D) ? "sh" : /^(ST|DE)\d/.test(D) ? "stoke" : /^(B|DY|WV|WS)\d/.test(D) ? "wm" : "mix" : "mix");
var pxU = (w2) => `https://images.unsplash.com/photo-1771153607888-b144a86a2d8f?w=${w2}&amp;q=72&amp;auto=format&amp;fit=crop`;
var pxImg = (id, w2) => `https://images.unsplash.com/photo-${id}?w=${w2}&amp;q=72&amp;auto=format&amp;fit=crop`;
var pxStatic = (id, alt, pos) => `<img src="${pxImg(id, 1400)}" srcset="${[640, 960, 1400, 1920].map((w2) => pxImg(id, w2) + " " + w2 + "w").join(", ")}" sizes="100vw" alt="${alt}" width="1600" height="700" loading="eager" fetchpriority="high" style="object-position:${pos}" onerror="this.remove()">`;
var PX_STATIC = {
  wo: pxStatic("1709830807317-df535f9c7177", "Worcester Cathedral seen across the racecourse", "50% 55%"),
  sh: pxStatic("1790412573638-887f2fb8491e", "Timber-framed shops on a street in Shrewsbury", "50% 58%"),
  mix: `<img src="${pxU(1400)}" srcset="${[640, 960, 1400, 1920].map((w2) => pxU(w2) + " " + w2 + "w").join(", ")}" sizes="100vw" alt="A church spire and red-brick houses above the river in Leamington Spa" width="1600" height="700" loading="eager" fetchpriority="high" style="object-position:50% 45%" onerror="this.remove()">`
};
function pxTop(o) {
  const cta = /<div class="rp-cta">([\s\S]*?)<\/div>/.exec(o.top || ""), found = cta ? [...cta[1].matchAll(/<a class="btn[^"]*" href="([^"]+)">([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]) : [];
  const btns = (found.length ? found.slice(0, 2) : o.px.btns || []).map(([href, text], i) => `<a class="px-btn ${i ? "px-o" : "px-w"}" href="${href}">${text}</a>`).join("");
  const ph = o.px.img ? `<section class="px-hero px-k-rep">${pxStatic(o.px.img[0], esc2(o.px.img[1]), o.px.img[2] || "50% 50%")}` : o.px.img === false ? `<section class="px-hero px-k-rep px-nop">` : `<section class="px-hero px-k-rep"><!--px-photo:${o.px.key}:${o.px.kind}-->`;
  return `<style id="px-css">${PX_CSS}</style>${ph}<div class="px-hero-in"><p class="px-crumbs">` + o.crumbs.map(([name, href], i) => i < o.crumbs.length - 1 ? `<a href="${href}">${esc2(name)}</a><span>/</span>` : esc2(name)).join("") + `</p><p class="px-kick">${o.px.kick}</p><h1>${esc2(o.h1)}</h1>
<p class="px-lede">${o.lede}</p>${btns ? `<div class="px-btns">${btns}</div>` : ""}<ul class="px-facts">${o.meta.map((m) => `<li>${m.replace(/<[^>]+>/g, "")}</li>`).join("")}</ul></div></section>`;
}
function pxFill(main, feed) {
  return main.replace(/class="px-hero px-k-rep"><!--px-photo:([a-z]+):([a-z]+)-->/g, (all, key, kind) => {
    const img = feed && feed[key] && feed[key][kind] || PX_STATIC[key] || "";
    return (img ? 'class="px-hero px-k-rep">' : 'class="px-hero px-k-rep px-nop">') + img;
  }).replace(/<!--px-sold:([a-z]+)-->/g, (all, key) => feed && feed[key] && typeof feed[key].sold === "string" ? feed[key].sold : "");
}
function pxFeedOf(shell2) {
  try {
    const m = /<template id="px-feed">([\s\S]*?)<\/template>/.exec(shell2);
    return m ? JSON.parse(m[1]) : null;
  } catch (e) {
    return null;
  }
}
function frame(o) {
  if (o.px) return `${pxTop(o)}<div class="wrap rp">${CSS2}${C2_HEAD}
<div class="layout"><article>
${o.noGo ? "" : goBar(o.index, o.px && o.px.key)}${(o.top || "").replace(/<div class="rp-cta">[\s\S]*?<\/div>/, "")}
<div class="rp-body">
${foldBody(o.body)}
</div></article>
${aside(o.toc)}
</div></div><!--px-sold:${o.px.key}-->${nextCards(o.next)}${ctaBand(o.cta[0], o.cta[1])}${JS2}${C2_TAIL}`;
  return `<div class="wrap rp">${CSS2}${C2_HEAD}
${crumbsHtml(o.crumbs)}
<div class="layout"><article>
<h1>${esc2(o.h1)}</h1>
<p class="lede">${o.lede}</p>
<div class="meta">${o.meta.map((m) => `<span>${m}</span>`).join("")}</div>
${o.noGo ? "" : goBar(o.index, o.px && o.px.key)}${o.top || ""}
<div class="rp-body">
${foldBody(o.body)}
</div></article>
${aside(o.toc)}
</div></div>${nextCards(o.next)}${ctaBand(o.cta[0], o.cta[1], o.cta[2], o.cta[3])}${JS2}${C2_TAIL}`;
}
var metaLine = (built, latest) => [`<b>Updated:</b> ${builtMonth(built)}`, `Sales to ${monthOf2(latest)}`, "Source: HM Land Registry"];
var LD_TOWNS = /* @__PURE__ */ new Set([
  "birmingham",
  "bromsgrove",
  "burton-upon-trent",
  "cannock",
  "coventry",
  "dudley",
  "kidderminster",
  "leamington-spa",
  "lichfield",
  "newcastle-under-lyme",
  "nuneaton",
  "redditch",
  "rugby",
  "shrewsbury",
  "solihull",
  "stafford",
  "stoke-on-trent",
  "sutton-coldfield",
  "tamworth",
  "telford",
  "walsall",
  "west-bromwich",
  "wolverhampton",
  "worcester"
]);
var LD_COUNTIES = /* @__PURE__ */ new Set(["staffordshire", "west-midlands", "warwickshire", "worcestershire", "shropshire"]);
function localDataLinks(t, name) {
  const a = (href, label) => `<a href="${href}">${label}</a>`;
  let links;
  if (LD_TOWNS.has(t.slug)) {
    links = [
      a(`/local-data/schools#${t.slug}`, `Schools in ${esc2(name)}`),
      a(`/local-data/stations#${t.slug}`, `Train and tram stations`),
      a(`/local-data/crime#${t.slug}`, `Crime in ${esc2(name)}`),
      a("/local-data/council-tax", "Council tax bands"),
      a("/local-data/air-quality", "Air quality"),
      a("/local-data/mortgage-rates", "Mortgage rates today"),
      a("/local-data/commercial-rents", "Commercial rents")
    ];
  } else if (LD_COUNTIES.has(t.slug)) {
    links = [
      a(`/local-data/council-tax#${t.slug}`, `Council tax in ${esc2(name)}`),
      a(`/local-data/air-quality#${t.slug}`, `Air quality in ${esc2(name)}`),
      a("/local-data/schools", "Schools by town"),
      a("/local-data/stations", "Stations by town"),
      a("/local-data/crime", "Crime by town"),
      a("/local-data/mortgage-rates", "Mortgage rates today")
    ];
  } else return "";
  return `<h2 id="more-data">More local data</h2><div class="rp-ch">${links.join("")}<a href="/local-data">All local data</a></div>`;
}
function townPage(t, index, base = "https://assuredestates.co.uk", opt = {}) {
  const month = monthOf2(t.latest), name = t.name, path = townUrl(t.slug);
  const names = Object.fromEntries(index.districts.map((d) => [d.d, d.name]));
  const hasReport = new Set(index.districts.map((d) => d.d));
  const core = t.dists.filter((d) => d.core).sort(dSort), around2 = t.dists.filter((d) => !d.core).sort(dSort);
  const coreText = t.core.length <= 6 ? list(t.core.slice().sort((a, b) => dNum(a) - dNum(b))) : `${t.core.length} ${esc2(name)} postcode districts`;
  const byMed = core.slice().sort((a, b) => b.med - a.med);
  const dear = byMed[0], cheap = byMed[byMed.length - 1];
  const risers = core.filter((d) => d.chg != null && d.n >= 50).sort((a, b) => b.chg - a.chg);
  const where = t.county ? "the county" : /^(Birmingham|Coventry|Wolverhampton|Stoke-on-Trent|Lichfield)$/.test(name) ? "the city" : "the town";
  const distRow = (d) => `<tr><td class="rp-k">${hasReport.has(d.d) ? `<a href="${distUrl(d.d)}">${d.d}</a>` : d.d}</td><td class="rp-h">${esc2(d.name)}</td><td class="rp-n">${gbp2(d.med)}</td>${chgCell(d.chg)}<td class="rp-n">${num2(d.n)}</td></tr>`;
  const distHead = th("Postcode") + th("Area", "rp-h") + th("Middle price", "rp-n") + th("Change in a year", "rp-n") + th("Sales", "rp-n");
  let postcodes = `<h2 id="postcodes">${esc2(name)} house prices by postcode</h2>`;
  if (core.length >= 2) {
    postcodes += `<p>${dear.d} (${esc2(dear.name)}) is the dearest of ${where}'s postcodes at ${gbp2(dear.med)} and ${cheap.d} (${esc2(cheap.name)}) the most affordable at ${gbp2(cheap.med)}.` + (risers.length >= 2 && risers[0].chg > 0 ? ` The middle price rose fastest in ${risers[0].d} (${esc2(risers[0].name)}), ${pctWords(risers[0].chg)} the year before.` : "") + ` Tap a postcode for its own report, street by street.</p>`;
  } else {
    postcodes += `<p>Tap a postcode for its own report, street by street.</p>`;
  }
  const thinD = (t.core || []).length - core.length;
  if (thinD > 0 && core.length) postcodes += `<p>The table has ${core.length} of the ${t.core.length} postcode districts this report covers. The other ${thinD === 1 ? "one" : num2(thinD)} had fewer than 20 sales in the year, too few for a figure of ${thinD === 1 ? "its" : "their"} own; any sales ${thinD === 1 ? "it" : "they"} had are counted in the figures for ${esc2(name)} as a whole.</p>`;
  const chgChart = changeChart2(core, name, (d) => hasReport.has(d.d) ? `<a href="${distUrl(d.d)}">${d.d}</a>` : `<span>${d.d}</span>`);
  postcodes += chgChart;
  const split = core.length > 14;
  postcodes += table(`House prices in ${name} by postcode`, distHead, core.map((d, i) => split && i >= 12 ? distRow(d).replace("<tr>", '<tr class="rp-x">') : distRow(d)).join(""), { id: "rp-pc" });
  if (split) postcodes += `<button type="button" class="rp-show" data-rp-show="rp-pc">Show all ${core.length} postcodes</button>`;
  if (around2.length) {
    postcodes += `<h3 id="around">Postcodes around ${esc2(name)}</h3>` + table(`House prices in postcodes around ${name}`, distHead, around2.map(distRow).join(""));
  }
  if (!chgChart.includes(SWING_NOTE) && core.concat(around2).some(bigSwing)) postcodes += `<p class="rp-note">${SWING_NOTE}</p>`;
  const streetHead = th("#") + th("Street") + th("Postcode") + th("Middle price", "rp-n") + th("Sales", "rp-n") + th("Lowest to highest", "rp-n rp-h");
  const streetRows = (a) => {
    const mx = Math.max(...a.map((s) => s.hi || 0));
    return a.map((s, i) => `<tr><td class="rp-k rp-r">${i + 1}</td><td class="rp-s">${svBtn(opt.mapKey, s)}${sName(s)}${newTag(s)}</td><td class="rp-k">${hasReport.has(s.d) ? `<a href="${distUrl(s.d)}">${s.d}</a>` : s.d}</td><td class="rp-n rp-p">${gbp2(s.med)}</td><td class="rp-n">${s.n}</td>${rangeCell(s, mx)}</tr>`).join("");
  };
  let streets = "";
  if (t.top && t.top.length) {
    streets += `<h2 id="top">Most expensive streets in ${esc2(name)}</h2>
<p>Streets with at least five sales in the last two years (${num2(t.streets_ranked)} streets), ranked by middle sold price.${t.top.some((s) => s.new) ? " \u201CNew homes\u201D marks a street where most of those sales were brand-new homes." : ""}</p>` + svNote(opt.mapKey, t.top) + table(`Most expensive streets in ${name}`, streetHead, streetRows(t.top));
  }
  if (t.low && t.low.length) {
    streets += `<h2 id="low">Most affordable streets in ${esc2(name)}</h2>
<p>The same ${num2(t.streets_ranked)} streets from the other end: the lowest middle sold prices over the last two years.</p>` + svNote(opt.mapKey, t.low) + table(`Most affordable streets in ${name}`, streetHead, streetRows(t.low));
  }
  const selling = `<h2 id="selling">What this means if you are selling in ${esc2(name)}</h2>
<p>Area-wide figures hide big gaps between streets, so price from what has sold near you in the last few months, not from the average. We send a free written valuation within 72 hours of our visit, built from the same sold prices you see here.</p>
<p>See how to get a <a href="${valUrl(t.slug)}">house valuation in ${esc2(name)}</a>, or read more about <a href="${agentsUrl(t.slug)}">${agentsWords(t.slug, `selling with our estate agents in ${esc2(name)}`, "how our estate agency works")}</a>. If speed matters more than the last few thousand pounds, <a href="${auctionUrl(t.slug)}">${auctionWords(t.slug, `selling at auction in ${esc2(name)}`, "selling at auction")}</a> may suit you better; our first auction is around mid 2027. Not sure which? <a href="/which-route">Answer five questions to see which route fits</a>.</p>`;
  const topType = t.types.filter((x) => x.n > 0).sort((a, b) => b.n - a.n)[0];
  const faq = [[
    `How much is the average home in ${name} worth right now?`,
    `The middle (median) price of homes sold in ${name} in the 12 months to ${month} was ${gbp2(t.med)}, from ${num2(t.n)} sales registered so far with HM Land Registry. That is the best guide to the average house price in ${name} today. We use the middle price because a few very expensive or very cheap sales do not pull it about. For your own home, get a free valuation.`
  ]];
  if (t.chg != null) faq.push([
    `Are house prices in ${name} going up or down?`,
    t.chg === 0 ? `The middle sold price is level with the 12 months before, at ${gbp2(t.med)}.` : `The middle sold price is ${t.chg > 0 ? "up" : "down"} ${pctAbs(t.chg)} on the 12 months before: ${gbp2(t.prev)} then, ${gbp2(t.med)} now.` + (risers.length >= 2 && risers[0].chg > 0 ? ` ${risers[0].d} (${risers[0].name}) rose fastest.` : "")
  ]);
  faq.push([`How much does ${TYPE_A[topType.t]} cost in ${name}?`, `${TYPE_PL[topType.t]} sold for a middle price of ${gbp2(topType.med)} in the 12 months to ${month}, from ${num2(topType.n)} sales. They are ${mostWord(t.types.filter((x) => x.n > 0), topType).replace(/ type$/, " type of home")} in ${name}.`]);
  if (t.top && t.top.length) faq.push([
    `Which is the most expensive street in ${name}?`,
    `Of streets with at least five sales in the last two years, ${t.top[0].s} (${t.top[0].d}) had the highest middle price, at ${gbp2(t.top[0].med)}.` + (t.top[0].new ? " Most of those sales were brand-new homes." : "")
  ]);
  if (core.length >= 2) faq.push([
    `Where are the cheapest houses in ${name}?`,
    `${cheap.d} (${cheap.name}) has the lowest middle price of ${where}'s postcodes, at ${gbp2(cheap.med)}.` + (t.low && t.low.length ? ` The most affordable street with at least five sales is ${t.low[0].s} (${t.low[0].d}), at ${gbp2(t.low[0].med)}.` : "")
  ]);
  faq.push(["How up to date are these figures?", `They include every sale registered with HM Land Registry up to ${month} and are rebuilt each month. Sales take a few weeks to a few months to reach the register, so the latest months rise as more are added.`]);
  const near = `<h2 id="nearby">Reports for nearby areas</h2><div class="rp-ch">` + t.near.map((n) => `<a href="${townUrl(n.slug)}">${esc2(n.name)} house prices</a>`).join("") + `<a href="${fastUrl(t.slug)}">Sell my house fast in ${esc2(name)}</a><a href="${feesHref(t.slug)}">Estate agent fees in ${esc2(name)}</a>${LIST_TOWNS.has(t.slug) ? `<a href="${listUrl(t.slug)}">List your house for sale in ${esc2(name)}</a>` : ""}${CASH_TOWNS.has(t.slug) ? `<a href="${cashUrl(t.slug)}">Cash house buyers in ${esc2(name)}</a>` : ""}<a href="/market-reports">All market reports</a></div>`;
  const h1 = `${name} house prices: sold price report`;
  const title0 = `${name} house prices: sold prices to ${month}`;
  const title = title0.length <= 60 ? title0 : `${name} house prices and sold prices`;
  const descLead = `Homes in ${name} sold for a middle price of ${gbp2(t.med)} in the year to ${month}${t.chg ? ", " + (t.chg > 0 ? "up " : "down ") + pctAbs(t.chg) : ""}.`;
  const descFull = descLead + " Sold prices by postcode, type of home and street, from HM Land Registry.";
  const desc = descFull.length <= 158 ? descFull : clip(descLead + " Sold prices by postcode, home type and street.", 158);
  const crumbs2 = [["Home", "/"], ["Market reports", "/market-reports"], [`${name} house prices`, path]];
  const nowSec = marketByPostcode(core.filter((d) => hasReport.has(d.d)), opt.live || {}, name, hasReport);
  const localSec = localByPostcode(core.filter((d) => hasReport.has(d.d)), opt.all || {}, name, hasReport);
  const others = index.towns.filter((x) => x.slug !== t.slug), nearSlug = ((t.near || [])[0] || {}).slug;
  const cmpSec = compareSec({ l: name, m: t.med, c: t.chg, n: t.n }, [
    ["Towns and counties", others.map((x) => ({ l: x.name, m: x.med, c: x.chg, n: x.n, u: townUrl(x.slug), sel: x.slug === nearSlug }))],
    [`${name} postcodes`, core.filter((d) => hasReport.has(d.d)).map((d) => ({ l: d.d, t: `${d.d} ${d.name}`, m: d.med, c: d.chg, n: d.n, u: distUrl(d.d) }))]
  ], month);
  const nextTown = others.find((x) => x.slug === nearSlug);
  const ldSec = localDataLinks(t, name);
  const toc = [["types", "Prices by type of home"], ["postcodes", "Prices by postcode"], ["trend", "How prices have moved"]];
  if (cmpSec) toc.push(["compare", "Compare with another area"]);
  if (nowSec) toc.push(["now", "The market right now"]);
  if (localSec) toc.push(["local", "Schools and crime"]);
  if (t.top && t.top.length) toc.push(["top", "Most expensive streets"]);
  if (t.low && t.low.length) toc.push(["low", "Most affordable streets"]);
  toc.push(["latest", "Latest sales"], ["selling", "If you are selling"], ["faq", "Questions people ask"]);
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    px: { key: pxKey(t.slug), kind: "rep", kick: "House price report" },
    lede: `Homes in ${esc2(name)} sold for a middle price of ${gbp2(t.med)} in the 12 months to ${month}${t.chg == null ? "" : ", " + pctWords(t.chg) + " the year before"}. This report is rebuilt every month from HM Land Registry's record of every sale in ${coreText}.`,
    meta: metaLine(t.built, t.latest),
    top: plainBox(t, name, index.towns, "towns and counties", coreLive(t, index, opt.live), month) + `<div class="rp-cta"><a class="btn" href="/instant-valuation">What is my home worth?</a><a class="btn rp-ghost" href="/price-guide">Check your own street</a></div>` + mapBox(opt.mapKey, `${name}, UK`, name),
    next: nextTown ? { area: [townUrl(nextTown.slug), "Nearby", `${nextTown.name} house prices`, nextTown.slug] } : void 0,
    body: typeSection(t, name) + netCalc(`${t.county ? "across" : "in"} ${esc2(name)}`, t.med) + postcodes + chartSection(t, name) + cmpSec + nowSec + streets + localSec + recentSection(t, names, name) + `<p>Want a figure for your own home? <a href="/instant-valuation">Get an instant online valuation</a> from these sales.</p>` + selling + (t.places && t.places.length ? `<p>Selling in one part of ${esc2(name)}? Read about our ${placeLinks(t.places)}.</p>` : "") + faqHtml(faq) + ldSec + near + sourceNote(t.built, t.county && t.slug === "staffordshire" ? "Stoke-on-Trent has its own report and is not counted here. " : ""),
    toc,
    cta: [`Selling in ${name}?`, "Start with a free valuation and our recommendation."]
  });
  return { path, title, desc, h1, built: t.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: t.built }) };
}
function districtPage(d, index, base = "https://assuredestates.co.uk", opt = {}) {
  const month = monthOf2(d.latest), D = d.d, path = distUrl(D);
  const town = index.towns.find((x) => x.slug === d.town);
  const inTown = d.core !== false;
  const withTown = !inTown || d.name.toLowerCase().includes(d.town_name.toLowerCase().split(" ")[0]) ? d.name : `${d.name}, ${d.town_name}`;
  const streets = d.streets || [];
  const ranked = streets.slice().sort((a, b) => b.med - a.med || a.s.localeCompare(b.s));
  const few = d.n < 100;
  let cmp = "";
  if (town && town.med && town.slug !== void 0) {
    const diff = Math.round((d.med / town.med - 1) * 100);
    const than = inTown ? `${esc2(town.name)} as a whole` : `nearby ${esc2(town.name)}`;
    cmp = Math.abs(diff) < 2 ? ` That is in line with ${than} (${gbp2(town.med)}).` : ` That is ${Math.abs(diff)}% ${diff > 0 ? "above" : "below"} the middle price for ${than} (${gbp2(town.med)}).`;
  }
  let streetSec = "";
  if (streets.length) {
    const SHOW = 25;
    const smx = Math.max(...streets.map((x) => x.hi || 0));
    const rows = streets.map((s, i) => `<tr${i >= SHOW ? ' class="rp-x"' : ""} data-k="${esc2(s.s.toLowerCase())}"><td class="rp-s">${svBtn(opt.mapKey, s)}${sName(s)}${newTag(s)}</td><td class="rp-n rp-p">${gbp2(s.med)}</td><td class="rp-n">${s.n}</td>${rangeCell(s, smx)}</tr>`).join("");
    streetSec = `<h2 id="streets">${D} sold prices street by street</h2>
<p>Every street in ${D} with at least three sales in the last two years (${num2(streets.length)} streets), in A to Z order.${streets.some((s) => s.new) ? " \u201CNew homes\u201D marks a street where most of those sales were brand-new homes." : ""}</p>` + (streets.length > 12 ? `<label class="rp-find"><span>Find your street</span><input type="search" data-rp-find="rp-streets" placeholder="Start typing a street name" autocomplete="off"></label>` : "") + svNote(opt.mapKey, streets) + table(`Sold prices in ${D} street by street`, th("Street") + th("Middle price", "rp-n") + th("Sales", "rp-n") + th("Lowest to highest", "rp-n rp-h"), rows, { id: "rp-streets", l2: "minmax(0,1fr) 7.4em 3.8em" }) + `<p id="rp-streets-none" hidden>No street with three or more sales matches that. <a href="/price-guide#${D}">See the latest sales in ${D}</a> instead.</p>` + (streets.length > SHOW ? `<button type="button" class="rp-show" data-rp-show="rp-streets">Show all ${streets.length} streets</button>` : "");
    if (ranked.length >= 12) {
      const li = (s) => `<li><span>${sName(s)}${newTag(s)}</span><b>${gbp2(s.med)}</b></li>`;
      streetSec += `<div class="rp-two"><div><h3 id="top">Most expensive streets in ${D}</h3><ol class="rp-rank">${ranked.slice(0, 5).map(li).join("")}</ol></div><div><h3 id="low">Most affordable streets in ${D}</h3><ol class="rp-rank">${ranked.slice(-5).reverse().map(li).join("")}</ol></div></div>`;
    }
  }
  const selling = `<h2 id="selling">What this means if you are selling in ${D}</h2>
<p>Two homes on the same street can sell tens of thousands of pounds apart, so price from what has sold near you in the last few months, not from the postcode average. We send a free written valuation within 72 hours of our visit, built from the same sold prices you see here.</p>
<p>See how to get a <a href="${valUrl(d.town)}">house valuation ${inTown ? "in" : "in and around"} ${esc2(d.town_name)}</a>. Read more about <a href="${agentsUrl(d.town)}">${agentsWords(d.town, `selling with our estate agents ${inTown ? "in" : "in and around"} ${esc2(d.town_name)}`, "how our estate agency works")}</a>, or <a href="/which-route">answer five questions to see whether estate agency or auction fits you</a>. For a home that needs work, a rented home or a probate sale, read about <a href="${auctionUrl(d.town)}">${auctionWords(d.town, `selling at auction ${inTown ? "in" : "in and around"} ${esc2(d.town_name)}`, "selling at auction")}</a>.</p>` + (d.places && d.places.length ? `<p>We also have a page for our ${placeLinks(d.places)}.</p>` : "");
  const topType = d.types.filter((x) => x.n > 0).sort((a, b) => b.n - a.n)[0];
  const faq = [[
    `What is the average house price in ${D}?`,
    `The middle (median) price of homes sold in ${D} (${d.name}) in the 12 months to ${month} was ${gbp2(d.med)}, from ${num2(d.n)} sales registered so far with HM Land Registry.`
  ]];
  if (d.chg != null) faq.push([
    `Are house prices in ${D} going up or down?`,
    (d.chg === 0 ? `The middle sold price is level with the 12 months before, at ${gbp2(d.med)}.` : `The middle sold price is ${d.chg > 0 ? "up" : "down"} ${pctAbs(d.chg)} on the 12 months before: ${gbp2(d.prev)} then, ${gbp2(d.med)} now.`) + (few ? ` With ${num2(d.n)} sales in the year, the figure moves with the mix of homes sold as well as with prices.` : "")
  ]);
  faq.push([`Which areas does ${D} cover?`, inTown ? `${D} covers ${d.name}. It is part of our ${d.town_name} house price report.` : `${D} covers ${d.name}. You will find it in our ${d.town_name} house price report, under the postcodes around ${d.town_name}.`]);
  faq.push([`How much does ${TYPE_A[topType.t]} cost in ${D}?`, `${TYPE_PL[topType.t]} sold for a middle price of ${gbp2(topType.med)} in the 12 months to ${month}, from ${num2(topType.n)} sales. They are ${mostWord(d.types.filter((x) => x.n > 0), topType).replace(/ type$/, " type of home")} in ${D}.`]);
  if (ranked.length >= 5) faq.push([
    `Which is the most expensive street in ${D}?`,
    `Of streets with at least three sales in the last two years, ${ranked[0].s} had the highest middle price, at ${gbp2(ranked[0].med)}.` + (ranked[0].new ? " Most of those sales were brand-new homes." : "")
  ]);
  const live = (opt.live || {})[D], nowSec = marketNow(live, D, void 0, d.med);
  if (nowSec) faq.push(...marketFaq(live, D));
  const local2 = localSection({ D, label: D, loc: (opt.loc || {})[D] });
  if (local2) faq.push(...local2.faq);
  faq.push(["How up to date are these figures?", `They include every sale registered with HM Land Registry up to ${month} and are rebuilt each month. Sales take a few weeks to a few months to reach the register, so the latest months rise as more are added.`]);
  const nearList = nearDistricts(D, index.districts, d.near || []);
  const near = `<h2 id="nearby">Nearby postcode reports</h2><div class="rp-ch">` + nearList.map((n) => `<a href="${distUrl(n.d)}">${n.d} <small>${esc2(n.name)}</small></a>`).join("") + `<a href="${townUrl(d.town)}">${esc2(d.town_name)} house prices</a><a href="/market-reports">All market reports</a></div>`;
  const h1 = `${D} house prices: ${d.name}`;
  let title = `${D} house prices: ${withTown}`;
  while (title.length > 60 && title.lastIndexOf(", ") > D.length) title = title.slice(0, title.lastIndexOf(", "));
  if ((title + " | Sold prices by street").length <= 60) title += " | Sold prices by street";
  const descEnd = ` sold for a middle price of ${gbp2(d.med)} in the year to ${month}${d.chg ? ", " + (d.chg > 0 ? "up " : "down ") + pctAbs(d.chg) : ""}.`;
  const descLead = `Homes in ${D} (${d.name})` + descEnd, descSt = ` Sold prices ${streets.length >= 10 ? `for ${streets.length} streets` : "street by street"}`;
  const desc = fit([descLead + descSt + ", from HM Land Registry.", descLead + descSt + ".", descLead, `Homes in ${D}` + descEnd + descSt + "."]);
  const crumbs2 = [["Home", "/"], ["Market reports", "/market-reports"], [d.town_name, townUrl(d.town)], [D, path]];
  const byD = Object.fromEntries(index.districts.map((x) => [x.d, x])), nearD = nearList.map((x) => x.d);
  const asOpt = (x) => x ? { l: x.d, t: `${x.d} ${x.name}`, m: x.med, c: x.chg, n: x.n, u: distUrl(x.d) } : null;
  const cmpSec = compareSec({ l: D, m: d.med, c: d.chg, n: d.n }, [
    [inTown ? "The whole town or county" : "The nearest town or county", town ? [{ l: town.name, m: town.med, c: town.chg, n: town.n, u: townUrl(town.slug), sel: true }] : []],
    ["Nearby postcodes", nearD.map((x) => asOpt(byD[x]))],
    [`Other postcodes in the ${d.town_name} report`, index.districts.filter((x) => x.town === d.town && x.d !== D && !nearD.includes(x.d)).map(asOpt)],
    ["Other towns and counties", index.towns.filter((x) => x.slug !== d.town).map((x) => ({ l: x.name, m: x.med, c: x.chg, n: x.n, u: townUrl(x.slug) }))]
  ], month);
  const toc = [["types", "Prices by type of home"], ["trend", "How prices have moved"]];
  if (cmpSec) toc.push(["compare", "Compare with another area"]);
  if (nowSec) toc.push(["now", "The market right now"]);
  if (streets.length) toc.push(["streets", "Street by street"]);
  if (local2) toc.push(["local", local2.title]);
  toc.push(["latest", "Latest sales"], ["selling", "If you are selling"], ["faq", "Questions people ask"], ["nearby", "Nearby postcodes"]);
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    px: { key: pxKey(d.town, D), kind: "rep", kick: "House price report" },
    lede: `Homes in ${D} (${esc2(withTown)}) sold for a middle price of ${gbp2(d.med)} in the 12 months to ${month}${d.chg == null ? "" : ", " + pctWords(d.chg) + " the year before"}.${cmp}`,
    meta: metaLine(d.built, d.latest),
    top: plainBox(d, D, index.districts, "postcodes", [live], month) + `<div class="rp-cta"><a class="btn" href="/instant-valuation">What is my home worth?</a><a class="btn rp-ghost" href="/price-guide#${D}">See the latest sales in ${D}</a></div>` + (few ? `<p class="rp-note">Only ${num2(d.n)} homes sold in ${D} in the year, so the figures here move with the mix of homes sold as well as with prices.</p>` : "") + mapBox(opt.mapKey, `${D}, ${inTown ? d.town_name + ", " : ""}UK`, D),
    next: { area: [townUrl(d.town), inTown ? "The whole area" : "Nearby", `${d.town_name} house prices`, d.town] },
    body: typeSection(d, D) + netCalc(`in ${D}`, d.med) + chartSection(d, D) + cmpSec + nowSec + streetSec + (local2 ? local2.html : "") + recentSection(d, {}, D) + `<p>Want a figure for your own home? <a href="/instant-valuation">Get an instant online valuation</a> from these sales.</p>` + selling + faqHtml(faq) + near + sourceNote(d.built),
    toc,
    cta: [`Selling in ${D}?`, "Start with a free valuation and our recommendation."]
  });
  return { path, title, desc, h1, built: d.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: d.built }) };
}
function nearDistricts(D, districts, fallback = []) {
  const c = CENTRES[D];
  if (!c) return fallback;
  const rows = districts.filter((x) => x.d !== D && CENTRES[x.d]).map((x) => ({ d: x.d, name: x.name, med: x.med, k: Math.hypot(CENTRES[x.d][0] - c[0], CENTRES[x.d][1] - c[1]) }));
  if (!rows.length) return fallback;
  rows.sort((a, b) => a.k - b.k || (a.d < b.d ? -1 : 1));
  return rows.filter((x, i) => i < 4 || i < 8 && x.k <= 193).map(({ d, name, med }) => ({ d, name, med }));
}
var ymOf = (ym) => MONTHS2[ym % 100 - 1] + " " + Math.floor(ym / 100);
var ymShort = (ym) => MONTHS2[ym % 100 - 1].slice(0, 3) + " " + Math.floor(ym / 100);
function streetPage(sd, slug, index, base = "https://assuredestates.co.uk", opt = {}) {
  const s = sd.streets[slug], D = sd.d, path = streetUrl(D.toLowerCase() + "/" + slug), month = monthOf2(sd.latest);
  const inTown = sd.core !== false, S = s.s;
  const town = index.towns.find((x) => x.slug === sd.town);
  const area2 = inTown && !sd.name.toLowerCase().includes(sd.town_name.toLowerCase().split(" ")[0]) ? `${sd.name}, ${sd.town_name}` : sd.name;
  const sales = s.sales, first = sales[sales.length - 1], last = sales[0];
  const diff = sd.med ? Math.round((s.med / sd.med - 1) * 100) : 0;
  const cmp = !sd.med ? "" : Math.abs(diff) < 2 ? `That is in line with ${D} as a whole, where the middle price in the latest 12 months was ${gbp2(sd.med)}.` : `That is ${Math.abs(diff)}% ${diff > 0 ? "above" : "below"} ${D} as a whole, where the middle price in the latest 12 months was ${gbp2(sd.med)}.`;
  const SHOW = 15;
  const salesSec = `<h2 id="sales">Homes sold on ${esc2(S)}</h2>
<p>Every sale on HM Land Registry's records since ${ymOf(first[0])} (${num2(sales.length)} sales), newest first. We show the month, the price and the type of home, and leave out house numbers.</p>` + table(
    `Homes sold on ${S}, ${D}`,
    th("Sold") + th("Price", "rp-n") + th("Type of home") + th("Tenure", "rp-h"),
    sales.map((r, i) => `<tr${i >= SHOW ? ' class="rp-x"' : ""}><td>${ymShort(r[0])}</td><td class="rp-n">${gbp2(r[1])}</td><td>${TYPE2[r[2]] || "Home"}${r[4] ? '<span class="rp-new">New home</span>' : ""}</td><td class="rp-h">${r[3] === "L" ? "Leasehold" : "Freehold"}</td></tr>`).join(""),
    { id: "rp-sales", l2: "6.4em 6.4em minmax(0,1fr)", l2t: true }
  ) + (sales.length > SHOW ? `<button type="button" class="rp-show" data-rp-show="rp-sales">Show all ${sales.length} sales</button>` : "");
  const types = s.types.filter((t) => t.n > 0), topType = types.slice().sort((a, b) => b.n - a.n)[0], tops = mostSold(types);
  const typeSec = `<h2 id="types">${esc2(S)} prices by type of home</h2>` + (types.length === 1 ? `<p>All ${num2(s.n)} homes sold on ${esc2(S)} in the two years to ${month} were ${TYPE_PL[topType.t].toLowerCase()}, at a middle price of ${gbp2(topType.med)}.</p>` : (tops.length > 1 ? `<p>${typesWord(tops)} were the joint most sold types on ${esc2(S)}, with ${num2(topType.n)} of the ${num2(s.n)} sales each in the two years to ${month}.</p>` : `<p>${TYPE_PL[topType.t]} were the most sold type on ${esc2(S)}: ${num2(topType.n)} of the ${num2(s.n)} sales in the two years to ${month}.</p>`) + typeChart2(types, S) + table(`Prices on ${S} by type of home`, th("Type") + th("Middle price", "rp-n") + th("Sales", "rp-n"), types.map((t) => `<tr><td>${TYPE2[t.t]}</td><td class="rp-n">${gbp2(t.med)}</td><td class="rp-n">${num2(t.n)}</td></tr>`).join("")) + (types.some((t) => t.n < 3) ? `<p class="rp-note">A type with only one or two sales shows what those homes fetched, not a reliable average.</p>` : ""));
  const ly = Math.floor(sd.latest / 1e4);
  const yrs = (s.years || []).filter((y) => y.n >= 3);
  const yearSec = yrs.length < 2 ? "" : `<h2 id="years">${esc2(S)} prices year by year</h2>
<p>The middle sold price in each calendar year with at least three sales. With only a handful of sales a year, the figure moves with which homes happened to sell as well as with prices.</p>` + (CHARTS_V2 ? streetYears : barChart)(`Middle sold price on ${S} by year`, yrs.map((y) => [y.y === ly ? `${y.y} so far` : String(y.y), y.med, gbp2(y.med), `${y.n} sales`]), "#257de0") + table(`Prices on ${S} by year`, th("Year") + th("Middle price", "rp-n") + th("Sales", "rp-n"), yrs.map((y) => `<tr><td>${y.y}${y.y === ly ? " so far" : ""}</td><td class="rp-n">${gbp2(y.med)}</td><td class="rp-n">${num2(y.n)}</td></tr>`).join(""));
  const cmpRows = [[S, s.med, gbp2(s.med), "two years"], [`${D} as a whole`, sd.med, gbp2(sd.med), "12 months"]];
  if (town && town.med) cmpRows.push([town.name, town.med, gbp2(town.med), "12 months"]);
  const cmpSec = !sd.med ? "" : `<h2 id="compare">${esc2(S)} compared with ${D}</h2>
<p>The middle price on ${esc2(S)} over two years was ${gbp2(s.med)}. ${cmp} The street figure covers two years so that it rests on enough sales; the wider figures cover the latest 12 months.</p>` + (CHARTS_V2 ? streetVsArea : barChart)(`Middle sold price: ${S} and the area around it`, cmpRows, "#6a4ce2") + `<p>See the full <a href="${distUrl(D)}">${D} house price report</a> for every street, the market right now, and schools, crime and flood risk. You can also check the <a href="${FLOOD_URL}" rel="noopener">long-term flood risk for any address</a> on GOV.UK.</p>`;
  const selling = `<h2 id="selling">If you are selling on ${esc2(S)}</h2>
<p>What your neighbours' homes sold for is the best starting point, but two homes on the same street can sell tens of thousands of pounds apart: size, condition, plot and parking all move the figure. We send a free written valuation within 72 hours of our visit, built from these sales and from what is for sale near you now.</p>
<p><a href="/instant-valuation">Get an instant online estimate</a>, see the ways to get a <a href="${valUrl(sd.town)}">house valuation ${inTown ? "in" : "in and around"} ${esc2(sd.town_name)}</a>, or read about <a href="${agentsUrl(sd.town)}">${agentsWords(sd.town, `selling with our estate agents ${inTown ? "in" : "in and around"} ${esc2(sd.town_name)}`, "how our estate agency works")}</a>.</p>`;
  const faq = [
    [
      `What is the average house price on ${S}, ${D}?`,
      `The middle (median) price of the ${num2(s.n)} homes sold on ${S} in the two years to ${month} was ${gbp2(s.med)}. The lowest sale was ${gbp2(s.lo)} and the highest was ${gbp2(s.hi)}.`
    ],
    [`How many homes have sold on ${S}?`, `${num2(s.n)} in the two years to ${month}, and ${num2(sales.length)} since ${ymOf(first[0])}, on HM Land Registry's records.`],
    [`What was the most recent sale on ${S}?`, `The latest on record was ${TYPE_A[last[2]] || "a home"} sold for ${gbp2(last[1])} in ${ymOf(last[0])}. Sales take a few weeks to a few months to reach the register.`],
    [`What kind of homes are on ${S}?`, types.length === 1 ? `Every home sold there in the last two years was ${TYPE_A[topType.t]}.` : (tops.length > 1 ? `Going by the last two years of sales, a mix: ${typesWord(tops).toLowerCase()} were joint most sold, ${num2(topType.n)} each of ${num2(s.n)} sales.` : `Going by the last two years of sales, ${topType.n * 2 > s.n ? "mostly" : "most often"} ${TYPE_PL[topType.t].toLowerCase()}: ${num2(topType.n)} of ${num2(s.n)} sales.`) + (s.new ? " Most of those sales were brand-new homes." : "")],
    [`What is my home on ${S} worth?`, `Sold prices on your own street are the best guide, but size, condition and plot change the figure from one home to the next. We send a free written valuation within 72 hours of our visit.`]
  ];
  const near = `<h2 id="other-streets">Other streets in ${D}</h2><div class="rp-ch">` + (s.near || []).map((n) => `<a href="${streetUrl(D.toLowerCase() + "/" + n.u)}">${esc2(n.s)} <small>${gbp2(n.med)}</small></a>`).join("") + `<a href="${distUrl(D)}">All ${D} streets</a><a href="${townUrl(sd.town)}">${esc2(sd.town_name)} house prices</a></div>` + (() => {
    const shown = /* @__PURE__ */ new Set([slug, ...(s.near || []).map((n) => n.u)]);
    const more = Object.keys(sd.streets).filter((u) => !shown.has(u)).sort((a, b) => sd.streets[a].s.localeCompare(sd.streets[b].s));
    return more.length ? `<details class="rp-more"><summary>Every other street in ${D} (${more.length})</summary><p>` + more.map((u) => `<a href="${streetUrl(D.toLowerCase() + "/" + u)}">${esc2(sd.streets[u].s)}</a>`).join(", ") + `</p></details>` : "";
  })();
  const h1 = `${S}, ${D}: sold house prices`;
  const long = `${S}, ${inTown ? sd.town_name + " " : ""}${D}: sold house prices`;
  const title = long.length <= 60 ? long : h1;
  const descEnd = ` sold in the two years to ${month}, at a middle price of ${gbp2(s.med)}.`;
  const descA = `${num2(s.n)} homes on ${S} in ${D} (${sd.name})` + descEnd, descB = `${num2(s.n)} homes on ${S} in ${D}` + descEnd;
  const desc = fit([descA + " Every sale by month, price and type, from HM Land Registry.", descA + " Every sale by month, price and type.", descA + " Every sale listed.", descA, descB + " Every sale by month, price and type.", descB]);
  const crumbs2 = [["Home", "/"], ["Market reports", "/market-reports"], [sd.town_name, townUrl(sd.town)], [D, distUrl(D)], [S, path]];
  const toc = [["sales", "Homes sold"], ["types", "Prices by type of home"]];
  if (yearSec) toc.push(["years", "Year by year"]);
  if (cmpSec) toc.push(["compare", `Compared with ${D}`]);
  toc.push(["selling", "If you are selling"], ["faq", "Questions people ask"], ["other-streets", `Other streets in ${D}`]);
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    lede: `Homes on ${esc2(S)} in ${D} (${esc2(area2)}) sold for a middle price of ${gbp2(s.med)} in the two years to ${month}, from ${num2(s.n)} sales.${s.new ? " Most of them were brand-new homes." : ""}`,
    meta: metaLine(sd.built, sd.latest),
    top: `<div class="rp-st"><div><b>${gbp2(s.med)}</b><span>middle price of homes sold on ${esc2(S)} in the two years to ${month}</span></div><div><b>${num2(s.n)}</b><span>sales registered in those two years</span></div><div><b>${gbpK2(s.lo)} to ${gbpK2(s.hi)}</b><span>lowest and highest sale in those two years</span></div></div><div class="rp-cta"><a class="btn" href="/instant-valuation">What is my home worth?</a><a class="btn rp-ghost" href="${distUrl(D)}">All ${D} house prices</a></div>` + mapBox(opt.mapKey, `${S}, ${s.pc || D}, UK`, S, s),
    body: salesSec + netCalc(`on ${esc2(S)}`, s.med) + typeSec + yearSec + cmpSec + selling + faqHtml(faq) + near + sourceNote(sd.built, "House numbers are left out. "),
    toc,
    cta: [`Selling on ${S}?`, "Start with a free valuation and our recommendation."]
  });
  return { path, title, desc, h1, built: sd.built, main, noindex: Number(s.n) < STREET_MIN, ld: ld(base, path, crumbs2, faq, { h1, desc, built: sd.built }) };
}
function investFragment(t, index, live = {}) {
  const hasReport = new Set(index.districts.map((d) => d.d));
  const all = t.dists.filter((d) => d.core && hasReport.has(d.d) && live[d.d] && live[d.d].y != null);
  if (all.length < Math.min(2, t.dists.filter((d) => d.core).length) || !all.length) return "";
  const TOP = 12, byYield = all.slice().sort((a, b) => live[b.d].y - live[a.d].y || dSort(a, b));
  const rows = all.length > TOP ? byYield.slice(0, TOP) : all.slice().sort(dSort);
  const best = byYield[0], latest = Math.max(...rows.map((d) => live[d.d].t)), dash = "\u2013", name = t.name;
  const tr = (d) => {
    const s = live[d.d];
    return `<tr><td><a href="${distUrl(d.d)}#now">${d.d}</a></td><td class="gi-h">${esc2(d.name)}</td><td class="gi-n">${s.ask != null ? gbp2(s.ask) : dash}</td><td class="gi-n">${s.rv && s.rt ? gbp2(s.rt) : dash}</td><td class="gi-n">${s.y.toFixed(1)}%</td></tr>`;
  };
  return `<section class="gi" id="invest" aria-labelledby="gi-t"><style>.gi{margin:40px 0 8px}.gi .gi-sc{overflow-x:auto;margin:14px 0 10px;border:1px solid var(--line,#E4DED1);background:#fff}.gi table{width:100%;border-collapse:collapse;font-size:15.5px}
.gi th{background:var(--blue,#12213F);color:#fff;text-align:left;font-size:13.5px;line-height:1.25;padding:10px 12px;vertical-align:bottom}.gi td{padding:10px 12px;border-top:1px solid #EEE9DD}.gi .gi-n{text-align:right;font-variant-numeric:tabular-nums}
.gi td a{font-weight:700;text-decoration:underline;text-underline-offset:2px}.gi .gi-asof{display:inline-block;padding:4px 12px;background:var(--sand,#ECE6D8);font-size:13.5px;font-weight:600}.gi .gi-note{font-size:14px;line-height:1.55;color:var(--muted,#5B5E66)}
@media(max-width:760px){.gi table{font-size:14px}.gi th,.gi td{padding:9px 7px}.gi .gi-h{display:none}}</style>
<h2 id="gi-t">Buying to let in ${esc2(name)}: rents and yields by postcode</h2>
<p><span class="gi-asof">As at ${asAt(latest)}</span></p>
<p>For investors weighing up an auction lot: the middle asking price, the middle asking rent and the typical gross yield in ${all.length > TOP ? `the ${TOP} ${esc2(name)} postcodes with the highest yields` : `each ${esc2(name)} postcode`}.</p>
<div class="gi-sc" role="region" tabindex="0" aria-label="Rents and yields in ${esc2(name)} by postcode"><table><thead><tr><th scope="col">Postcode</th><th scope="col" class="gi-h">Area</th><th scope="col" class="gi-n">Middle asking price</th><th scope="col" class="gi-n">Middle rent a month</th><th scope="col" class="gi-n">Gross yield</th></tr></thead><tbody>${rows.map(tr).join("")}</tbody></table></div>
<p>${best.d} (${esc2(best.name)}) has the highest typical gross yield, at ${live[best.d].y.toFixed(1)}%. Gross yield is a year's rent as a share of the price, before costs, empty months and tax. Test a lot with our <a href="/calculators/rental-yield-calculator">rental yield calculator</a> and add up the <a href="/calculators/auction-buying-costs">costs of buying at auction</a>. Sold prices street by street are in the <a href="${townUrl(t.slug)}">${esc2(name)} house price report</a>.</p>
<p class="gi-note">Asking prices and rents are gathered from the main property portals and refreshed about once a month. They are a guide, not advice. We sell property, and our lettings service is opening soon.</p></section>`;
}
function valuationPage(t, index, base = "https://assuredestates.co.uk", opt = {}) {
  const month = monthOf2(t.latest), name = t.name, path = valUrl(t.slug);
  const hasReport = new Set(index.districts.map((d) => d.d));
  const core = t.dists.filter((d) => d.core).sort(dSort);
  const byMed = core.slice().sort((a, b) => b.med - a.med), dear = byMed[0], cheap = byMed[byMed.length - 1];
  const inName = t.county ? `across ${name}` : `in ${name}`;
  const types = t.types.filter((x) => x.n > 0), byType = types.slice().sort((a, b) => b.med - a.med);
  const topType = types.slice().sort((a, b) => b.n - a.n)[0];
  const live = opt.live || {}, liveRows = core.filter((d) => hasReport.has(d.d) && live[d.d]);
  const sqf = liveRows.map((d) => live[d.d].sqf).filter((x) => x > 0).sort((a, b) => a - b);
  const fs = liveRows.reduce((a, d) => a + (live[d.d].fs || 0), 0), so = liveRows.reduce((a, d) => a + (live[d.d].so || 0), 0);
  const allLive = liveRows.length && liveRows.length === core.filter((d) => hasReport.has(d.d)).length;
  const ways = `<div class="rp-ways">
<div><em>About a minute</em><b>Instant online estimate</b><span>A price range from homes that sold within a quarter of a mile of yours. A starting point, with no visit needed.</span><a href="/instant-valuation">Get an instant estimate</a></div>
<div><em>At your home</em><b>Valuation visit</b><span>We see the things no data can: condition, layout, extensions, the street itself. This is the figure to rely on before you sell.</span><a href="/sell#form">Book a free visit</a></div>
<div><em>Within 72 hours of our visit</em><b>Written valuation</b><span>After the visit we check the sold prices near you and send you the figure in writing. Free, with no obligation.</span><a href="/sell#form">Request a written valuation</a></div>
</div>`;
  const worth = `<h2 id="worth">What homes ${esc2(inName)} sell for</h2>
<p>These are middle sold prices for the 12 months to ${month}, from ${num2(t.n)} sales registered with HM Land Registry. ${types.length > 1 ? `${TYPE_PL[byType[0].t]} sold for the most, at ${gbp2(byType[0].med)}, and ${TYPE_PL[byType[byType.length - 1].t].toLowerCase()} for the least, at ${gbp2(byType[byType.length - 1].med)}.` : ""}</p>` + typeChart2(types, name) + table(
    `What homes in ${name} sell for by type`,
    th("Type of home") + th("Middle sold price", "rp-n") + th("Change in a year", "rp-n") + th("Sales", "rp-n"),
    types.map((x) => `<tr><td>${TYPE2[x.t]}</td><td class="rp-n">${gbp2(x.med)}</td>${chgCell(x.chg)}<td class="rp-n">${num2(x.n)}</td></tr>`).join("")
  ) + `<p>The full <a href="${townUrl(t.slug)}">${esc2(name)} house price report</a> breaks this down by postcode and by street.</p>`;
  const pts = [];
  if (types.length > 1) pts.push(`<b>Type of home.</b> ${TYPE_PL[byType[0].t]} ${esc2(inName)} sell for a middle price of ${gbp2(byType[0].med)}, against ${gbp2(byType[byType.length - 1].med)} for ${TYPE_PL[byType[byType.length - 1].t].toLowerCase()}.`);
  if (core.length >= 2) pts.push(`<b>Postcode.</b> ${hasReport.has(dear.d) ? `<a href="${distUrl(dear.d)}">${dear.d}</a>` : dear.d} (${esc2(dear.name)}) has the highest middle price at ${gbp2(dear.med)} and ${hasReport.has(cheap.d) ? `<a href="${distUrl(cheap.d)}">${cheap.d}</a>` : cheap.d} (${esc2(cheap.name)}) the lowest at ${gbp2(cheap.med)}.`);
  if (t.top && t.top.length && t.low && t.low.length) pts.push(`<b>Street.</b> Of streets with at least five sales in two years, the middle price runs from ${gbp2(t.low[0].med)} on ${esc2(t.low[0].s)} to ${gbp2(t.top[0].med)} on ${esc2(t.top[0].s)}.`);
  pts.push(sqf.length >= 2 && sqf[0] !== sqf[sqf.length - 1] ? `<b>Size.</b> Homes here sell for about \xA3${num2(sqf[0])} to \xA3${num2(sqf[sqf.length - 1])} per square foot depending on the postcode, so floor area counts for more than the number of bedrooms.` : `<b>Size.</b> Floor area counts for more than the number of bedrooms. Two three-bedroom homes on the same street can differ by a third in size.`);
  pts.push(`<b>Condition and layout.</b> A new kitchen, a loft room, a damp wall or a short lease on a flat can move the figure by more than a year of price growth. This is why an online estimate is a range and a visit gives one figure.`);
  if (allLive && fs) pts.push(`<b>The market this month.</b> ${plural2(fs, "home is", "homes are")} for sale in these postcodes now${so ? ` and ${num2(so)} more are under offer` : ""}. The more choice buyers have, the more the asking price has to be right.`);
  const moves = `<h2 id="moves">What moves the value of a home ${esc2(inName)}</h2><ul class="rp-pts">${pts.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  const nowSec = marketByPostcode(core.filter((d) => hasReport.has(d.d)), live, name, hasReport);
  const which = `<h2 id="which">Online estimate or a visit?</h2>
<p>Start with the <a href="/instant-valuation">instant estimate</a> if you are only curious. It uses sold prices within a quarter of a mile of your home and gives a range. Where too few homes have sold that close, it says so instead of guessing.</p>
<p>Book a <a href="/sell#form">valuation visit</a> if you are thinking about selling in the next year, and always before you put the home on the market. A price set from data alone can miss by enough to leave a home sitting unsold.</p>
<p>We then send you a written valuation within 72 hours of our visit. We look at the sales near you and leave out the ones that are not like your home.</p>
<h3 id="formal">When you need a formal valuation instead</h3>
<p>An estate agent's valuation is a market appraisal: our view of what the home should be marketed for. A mortgage lender, a court, or HMRC where tax is due on an estate may ask for a report by a RICS registered valuer. We do not write those reports, and we will tell you if that is what you need. Valuing a home for an estate? Read about <a href="/probate-valuation">probate valuations</a>.</p>`;
  const selling = `<h2 id="selling">If you decide to sell</h2>
<p>Read how we work as <a href="${agentsUrl(t.slug)}">${agentsWords(t.slug, `estate agents ${esc2(inName)}`, "estate agents")}</a>, work out <a href="/calculators/cost-of-selling-a-house">what selling will cost you</a>, or <a href="/which-route">answer five questions to see whether estate agency or auction fits you</a>. Our first auction is around mid 2027. In a hurry? See the ways to <a href="${fastUrl(t.slug)}">sell your house fast ${esc2(inName)}</a>.</p>` + (t.places && t.places.length ? `<p>Area by area: our ${placeLinks(t.places)}.</p>` : "");
  const faq = [
    [
      `How much is my house worth ${inName}?`,
      `Homes ${inName} sold for a middle price of ${gbp2(t.med)} in the 12 months to ${month}. ${TYPE_PL[topType.t]}, ${mostWord(types, topType)}, went for a middle price of ${gbp2(topType.med)}. Your own home depends on its type, size, street and condition, so use the instant estimate for a range and book a visit for a figure in writing.`
    ],
    [`Is a house valuation ${inName} free?`, `Yes. Our online estimate, written valuation and valuation visit are all free, and there is no obligation to sell with us.`],
    ["How accurate is an online house valuation?", "It is a starting point. It uses sold prices near you, but it cannot see condition, extensions, the layout or which side of the street you are on. We give a range online and confirm a figure in writing after a visit."],
    ["How long does a written valuation take?", "We send it within 72 hours of our visit."]
  ];
  if (core.length >= 2) faq.push([`Which ${name} postcode has the highest house prices?`, `${dear.d} (${dear.name}) has the highest middle sold price, at ${gbp2(dear.med)}. ${cheap.d} (${cheap.name}) has the lowest, at ${gbp2(cheap.med)}.`]);
  const near = `<h2 id="nearby">Valuations in nearby areas</h2><div class="rp-ch">` + t.near.map((n) => `<a href="${valUrl(n.slug)}">House valuation in ${esc2(n.name)}</a>`).join("") + `<a href="${townUrl(t.slug)}">${esc2(name)} house prices</a></div>`;
  const h1 = `House valuation in ${name}`;
  const title0 = `House valuation in ${name}: free, from local sold prices`;
  const title = title0.length <= 60 ? title0 : `Free house valuation in ${name}`;
  const descLead = `What is your home ${inName} worth? Homes here sold for a middle price of ${gbp2(t.med)} in the year to ${month}.`;
  const descFull = descLead + " Free instant estimate or a valuation visit.";
  const desc = descFull.length <= 158 ? descFull : clip(descLead + " Free valuation, two ways.", 158);
  const crumbs2 = [["Home", "/"], ["Sell", "/sell"], [h1, path]];
  const how = `<h2 id="how">How a house valuation in ${esc2(name)} works</h2><ol><li><b>Book a visit.</b> Use the form on this page, call us or message us on WhatsApp. Give us the address and a time that suits you.</li><li><b>A RICS accredited valuer visits your home.</b> We look at its size, layout, condition and position, and at anything you have improved.</li><li><b>We back it with real data.</b> We compare your home with homes that have actually sold near you, so the figure rests on evidence and not on asking prices.</li><li><b>You get it in writing.</b> Within 72 hours of our visit we send a written valuation with the data behind it, to give you certainty. It is free, and you are under no obligation to sell.</li></ol><p><a href="#gf">Book a free valuation</a> or call <a href="tel:+441218150208">0121 815 0208</a>.</p>`;
  const toc = [["how", "How a valuation works"], ["worth", "What homes sell for"], ["moves", "What moves the value"]];
  if (nowSec) toc.push(["now", "The market right now"]);
  toc.push(["which", "Which valuation you need"], ["selling", "If you decide to sell"], ["faq", "Questions people ask"]);
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    px: { key: pxKey(t.slug), kind: "val", kick: "House valuation", btns: [["/instant-valuation", "Get an instant estimate"], ["/sell#form", "Book a written valuation"]] },
    lede: `Homes ${esc2(inName)} sold for a middle price of ${gbp2(t.med)} in the 12 months to ${month}${t.chg == null ? "" : ", " + pctWords(t.chg) + " the year before"}. What yours is worth depends on its type, size, street and condition. Start with a free instant estimate online, or book a free visit and we send your figure in writing. A RICS accredited valuer provides a valuation backed by real data, to give you certainty.`,
    meta: metaLine(t.built, t.latest),
    top: ways + mapBox(opt.mapKey, `${name}, UK`, name),
    body: how + worth + moves + nowSec + which + selling + faqHtml(faq) + near + sourceNote(t.built),
    toc,
    cta: [`What is your home ${inName} worth?`, "Start with a free valuation and our recommendation."]
  });
  return { path, title, desc, h1, built: t.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: t.built }) };
}
var TOWN_PHOTO = {
  birmingham: ["1719669753130-38c2245c014b", "Narrowboats in the canal basin near Brindleyplace, central Birmingham", "50% 50%"],
  cannock: ["1525892043143-384347a039f3", "A fallow deer on the heath at Cannock Chase", "50% 55%"],
  coventry: ["1597585444434-9d80cad08290", "The Gothic tower of Coventry Cathedral framed by green leaves", "50% 30%"],
  dudley: ["1615469309092-35a9530b2da0", "Canal basin and old works at the Black Country Living Museum in Dudley", "50% 50%"],
  "leamington-spa": ["1771153607888-b144a86a2d8f", "A church spire and red-brick houses above the river in Leamington Spa", "50% 45%"],
  lichfield: ["1775883513933-c497c933821d", "The three spires of Lichfield Cathedral above a park with spring flowers", "50% 28%"],
  nuneaton: ["1618255191442-b5e9c217c8a2", "Cyclists on the Coventry Canal towpath in Nuneaton", "50% 50%"],
  solihull: ["1697055783300-c9b593501aa7", "Solihull town centre from the air, with a church spire among autumn trees", "50% 55%"],
  stafford: ["1682627251313-647981b6c333", "Shugborough Hall and its formal garden, just outside Stafford", "50% 55%"],
  staffordshire: ["1629845964841-7e4287c36c71", "Green farmland and hills seen from Thor's Cave in the Staffordshire Moorlands", "50% 60%"],
  "stoke-on-trent": ["1584132214649-86e5d5f185c9", "Red-brick terraced houses on Tunstall Road, Burslem, Stoke-on-Trent", "50% 55%"],
  "sutton-coldfield": ["1642193928196-5d6f07892e53", "Morning haze over rooftops in Sutton Coldfield", "50% 55%"],
  walsall: ["1653478344992-f6766a5c985f", "Victorian red-brick buildings in Walsall", "50% 60%"],
  warwickshire: ["1698515497507-31ea92e47607", "The towers of Warwick Castle in Warwickshire", "50% 45%"],
  "west-bromwich": ["1608856773380-a66c3751934b", "Birds on a jetty on a misty morning at Sandwell Valley, West Bromwich", "50% 50%"],
  wolverhampton: ["1706608936557-58e29826a511", "A West Midlands Metro tram at Wolverhampton railway station", "50% 55%"],
  worcester: ["1709830807317-df535f9c7177", "Worcester Cathedral seen across the racecourse", "50% 55%"],
  worcestershire: ["1709830807317-df535f9c7177", "Worcester Cathedral seen across the racecourse", "50% 55%"],
  shrewsbury: ["1790412573638-887f2fb8491e", "Timber-framed shops on a street in Shrewsbury", "50% 58%"],
  shropshire: ["1790412573638-887f2fb8491e", "Timber-framed shops on a street in Shrewsbury", "50% 58%"]
};
var FEE_CSS = `<style id="rp-fee-css">
.rp-fc{padding:20px 20px 16px}
.rp-fc-r{margin:0 0 14px}.rp-fc-r:last-of-type{margin-bottom:6px}
.rp-fc-l{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 6px;font-size:15px;line-height:1.35;color:#1E2328}
.rp-fc-l span{min-width:0}.rp-fc-l small{display:block;font-size:13px;color:#56606A}
.rp-fc-l b{flex:none;font-variant-numeric:tabular-nums;font-weight:700;white-space:nowrap;text-align:right}
.rp-fc-t{display:flex;height:18px;background:#EEF1F4}
.rp-fc-t i{display:block;height:100%;background:#858E98}.rp-fc-t i+i{background:#C9D0D7}
.rp-fc-us .rp-fc-l span,.rp-fc-us .rp-fc-l b{font-weight:700;color:#2F4558}.rp-fc-us .rp-fc-l small{font-weight:400}.rp-fc-us .rp-fc-t i{background:#2F4558}
.rp-fc-r:hover .rp-fc-t i{filter:brightness(.9)}
.rp .rp-fc p.rp-vs{margin:-6px 0 16px;font-size:13.5px;line-height:1.5;color:#56606A}
#rp-fee-tb td.rp-s{overflow-wrap:break-word}
@media(max-width:600px){.rp-fc{padding:16px 14px 12px}.rp-fc-l{font-size:14.5px}.rp .rp-tb.rp-cards#rp-fee-tb td.rp-s{flex-basis:50%}.rp .rp-tb.rp-cards#rp-fee-tb td[data-l]:before{color:#6B7580}}
</style>`;
function feeChart2(name, M, rows) {
  if (CHARTS_V2) return feeChart(name, M, rows);
  const max = Math.max(...rows.map((r) => r.hi || r.lo), 1), w2 = (x) => Math.max(0.5, x / max * 100).toFixed(1) + "%";
  const amt = (r) => r.hi ? `${gbp2(r.lo)} to ${gbp2(r.hi)}` : gbp2(r.lo);
  const label = `What a seller pays on a ${gbp2(M)} home ${name}, including VAT: ` + rows.map((r) => `${r.l} ${amt(r)}`).join("; ");
  return `<figure class="rp-viz rp-fc" role="img" aria-label="${esc2(label)}"><figcaption>What a seller pays on a ${gbp2(M)} home</figcaption><p class="rp-vs">All figures include VAT. Where fees vary, the lighter part of the bar runs to the top of the usual range.</p>` + rows.map((r) => `<div class="rp-fc-r${r.us ? " rp-fc-us" : ""}" title="${esc2(r.l + ": " + amt(r))}"><div class="rp-fc-l"><span>${esc2(r.l)}<small>${esc2(r.s)}</small></span><b>${amt(r)}</b></div><span class="rp-fc-t"><i style="width:${w2(r.lo)}"></i>${r.hi ? `<i style="width:${w2(r.hi - r.lo)}"></i>` : ""}</span></div>`).join("") + `</figure>`;
}
var NET_CSS = `<style id="rp-net-css">
.rp .rp-net{margin:28px 0;padding:20px;background:#fff;border:1px solid #D8DDE2;border-top:3px solid #F47B20}
.rp .rp-net h2{margin:0 0 4px;font-size:25px;line-height:1.2}
.rp .rp-net>p{margin:0 0 14px;font-size:15.5px;line-height:1.5}
.rp-net-f{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.rp-net-f label{display:block;font-size:14px;font-weight:600;line-height:1.3}
.rp-net-f input{display:block;width:100%;box-sizing:border-box;min-height:46px;margin:6px 0 0;padding:8px 12px;border:1px solid #8A939C;border-radius:0;font:inherit;font-size:17px;background:#fff;color:#1E2328}
.rp-net-r{margin:14px 0;padding:14px 16px;background:#F4F6F7}
.rp-net-r span{display:block;font-size:15px}.rp-net-r b{display:block;font-size:32px;line-height:1.2;color:#1E2328}
.rp .rp-net .rp-note{margin:10px 0 0}
@media(max-width:600px){.rp-net-f{grid-template-columns:1fr}.rp .rp-net{padding:16px 14px}}
</style>`;
var NET_JS = `<script>(function(){var b=document.getElementById("rp-net");if(!b)return;var q=function(i){return document.getElementById(i)},v=function(i){return Math.max(0,parseFloat(q(i).value.replace(/[^0-9.]/g,""))||0)},g=function(n){return (n<0?"-":"")+"\xA3"+Math.abs(Math.round(n)).toLocaleString("en-GB")};function d(){var p=v("rp-net-p"),f=p*0.012,n=p-f-v("rp-net-s")-v("rp-net-m");q("rp-net-o").textContent=g(n);q("rp-net-e").textContent="Our fee would be "+g(f)+", paid only when your home sells."}b.addEventListener("input",d);d()})();<\/script>`;
function netCalc(where, med) {
  if (!(med > 0)) return "";
  const p = Math.round(med / 1e3) * 1e3, fee = p * 0.012;
  const box = (id, label, val) => `<label for="${id}">${label}<input id="${id}" type="text" inputmode="numeric" autocomplete="off" value="${num2(val)}"></label>`;
  return NET_CSS + `<section class="rp-net" id="rp-net" aria-labelledby="rp-net-h"><h2 id="rp-net-h">What would you walk away with?</h2>
<p>We have started with the middle price ${where}. Change it to the price you hope for.</p>
<div class="rp-net-f">${box("rp-net-p", "Sale price (\xA3)", p)}${box("rp-net-m", "Mortgage to pay off (\xA3)", 0)}${box("rp-net-s", "Solicitor, estimate (\xA3)", 1200)}</div>
<div class="rp-net-r" aria-live="polite"><span>You could walk away with about</span><b id="rp-net-o">${gbp2(Math.round(p - fee - 1200))}</b><span id="rp-net-e">Our fee would be ${gbp2(Math.round(fee))}, paid only when your home sells.</span></div>
<div class="rp-cta"><a class="btn" href="/sell#form" data-umami-event="Walk away calculator valuation">Get my free valuation</a><a class="btn rp-ghost" href="/calculators/cost-of-selling-a-house">Open the full calculator</a></div>
<p class="rp-note">A guide, not a quote, and before any capital gains tax, which does not usually apply to your own home.</p></section>` + NET_JS;
}
function feesPage(t, index, base = "https://assuredestates.co.uk", opt = {}) {
  const month = monthOf2(t.latest), name = t.name, path = feesUrl(t.slug);
  const inName = t.county ? `across ${name}` : `in ${name}`;
  const vat = (x) => Math.round(x * 1.2), ours = (p) => vat(p * 0.01), round10 = (x) => Math.round(x / 10) * 10;
  const M = t.med, types = t.types.filter((x) => x.n >= 10);
  const rows = [
    ["Assured Estates, sole agency", "1.2%, no sale no fee", gbp2(round10(ours(M))), "12-week agreement (\xA3360 only if you withdraw in the first 12 weeks). Photos, floor plan, EPC and online marketing included."],
    ["Typical high-street agent", "1.2% to 1.8% including VAT", `${gbp2(round10(vat(M * 0.01)))} to ${gbp2(round10(vat(M * 0.015)))}`, "Check the tie-in period and what costs extra."],
    ["Multi-agency", "2.4% to 3.6% including VAT", `${gbp2(round10(vat(M * 0.02)))} to ${gbp2(round10(vat(M * 0.03)))}`, "Two or more agents, a higher fee for the winner."],
    ["Fixed-fee online agent", "\xA3900 to \xA31,500 upfront", "\xA3900 to \xA31,500", "Usually paid whether or not you sell. Viewings are often extra."],
    ["Assured Estates auction", `${AUC_E}, then ${AUC_T} (traditional, minimum ${AUC_TM}), or the entry fee only (conditional)`, `${gbp2(aucT(M))} or ${gbp2(aucC(M))}`, "Traditional: binding on the day, completing about 28 days later. Conditional: the buyer exchanges within 28 days. First auction around mid 2027."]
  ];
  const bars2 = feeChart2(inName, M, [
    { l: "Assured Estates", s: "1.2% including VAT", lo: round10(ours(M)), us: true },
    { l: "Typical high-street agent", s: "1.2% to 1.8% including VAT", lo: round10(vat(M * 0.01)), hi: round10(vat(M * 0.015)) },
    { l: "Multi-agency", s: "2.4% to 3.6% including VAT", lo: round10(vat(M * 0.02)), hi: round10(vat(M * 0.03)) },
    { l: "Fixed-fee online agent", s: "\xA3900 to \xA31,500, usually paid upfront", lo: 900, hi: 1500 }
  ]);
  const cmp = `<h2 id="compare">What selling ${esc2(inName)} costs, option by option</h2>
<p>Worked out on a home at ${esc2(name)}'s middle sold price of ${gbp2(M)} (12 months to ${month}). Figures include VAT.</p>` + FEE_CSS + bars2 + table(
    `Estate agent fees ${inName} on a ${gbp2(M)} home`,
    th("Option") + th("Fee") + th("On a " + gbp2(M) + " home", "rp-n") + th("What to check", "rp-w"),
    rows.map((r) => `<tr><td class="rp-s">${r[0]}</td><td>${r[1]}</td><td class="rp-n rp-p">${r[2]}</td><td class="rp-w">${r[3]}</td></tr>`).join(""),
    { id: "rp-fee-tb" }
  ).replace('<table class="rp-tb"', '<table class="rp-tb rp-cards"');
  const byType = types.length ? `<h2 id="by-type">Our fee on a typical home ${esc2(inName)}</h2>
<p>Middle sold prices by type of home, and what our 1.2% would come to, paid only when the sale completes.</p>` + table(
    `Our fee by type of home ${inName}`,
    th("Type of home") + th("Middle price", "rp-n") + th("Our fee incl. VAT", "rp-n") + th("Sales", "rp-n"),
    types.map((x) => `<tr><td class="rp-s">${TYPE2[x.t]}</td><td class="rp-n">${gbp2(x.med)}</td><td class="rp-n rp-p">${gbp2(round10(ours(x.med)))}</td><td class="rp-n">${num2(x.n)}</td></tr>`).join("")
  ) : "";
  const hasReport = new Set(index.districts.map((d) => d.d));
  const areas = t.dists.filter((d) => d.core && d.n >= 10).sort(dSort);
  const hi = (p) => round10(vat(p * 0.015));
  let byArea = "";
  if (areas.length > 1) {
    const sorted = areas.slice().sort((a, b) => a.med - b.med), lo = sorted[0], top = sorted[sorted.length - 1];
    byArea = `<h2 id="by-area">Fees in each part of ${esc2(name)}</h2>
<p>Prices vary a lot across ${esc2(name)}, so the fee does too. In ${esc2(lo.name)} (${lo.d}) the middle home sold for ${gbp2(lo.med)}, so our fee would be ${gbp2(round10(ours(lo.med)))}. In ${esc2(top.name)} (${top.d}) it sold for ${gbp2(top.med)}, where our fee would be ${gbp2(round10(ours(top.med)))} against ${gbp2(hi(top.med))} at 1.8% including VAT.</p>` + table(
      `Estate agent fees by postcode ${inName}`,
      th("Postcode") + th("Area", "rp-h") + th("Middle price", "rp-n") + th("Our fee incl. VAT", "rp-n") + th("At 1.8% incl. VAT", "rp-n"),
      areas.map((d) => `<tr><td class="rp-k">${hasReport.has(d.d) ? `<a href="${distUrl(d.d)}">${d.d}</a>` : d.d}</td><td class="rp-h">${esc2(d.name)}</td><td class="rp-n">${gbp2(d.med)}</td><td class="rp-n rp-p">${gbp2(round10(ours(d.med)))}</td><td class="rp-n">${gbp2(hi(d.med))}</td></tr>`).join("")
    );
  }
  const rec = (t.recent || []).slice(0, 8);
  let recent = "";
  if (rec.length >= 3) {
    const sum = rec.reduce((a, r) => a + r.price, 0), save2 = round10(vat(sum * 0.015) - vat(sum * 0.01));
    const dt = (ymd2) => `${ymd2 % 100} ${MONTHS2[Math.floor(ymd2 / 100) % 100 - 1].slice(0, 3)}`;
    recent = `<h2 id="recent">Recent sales ${esc2(inName)} and the fee on each</h2>
<p>The latest ${rec.length} sales registered ${esc2(inName)}. On these ${rec.length} homes together, our 1.2% comes to ${gbp2(round10(ours(sum)))}, ${gbp2(save2)} less than the same sales at 1.8% including VAT.</p>` + table(
      `Recent sales ${inName} with the estate agent fee`,
      th("Date") + th("Street") + th("Type", "rp-h") + th("Price", "rp-n") + th("Our fee incl. VAT", "rp-n"),
      rec.map((r) => `<tr><td>${dt(r.date)}</td><td class="rp-s">${esc2(r.street)}, ${r.d}</td><td class="rp-h">${TYPE2[r.t] || ""}</td><td class="rp-n">${gbp2(r.price)}</td><td class="rp-n rp-p">${gbp2(round10(ours(r.price)))}</td></tr>`).join("")
    );
  }
  const tops = (t.top || []).slice(0, 5), lows = (t.low || []).slice(0, 5);
  let ends = "";
  if (tops.length >= 3 && lows.length >= 3) {
    const row = (x) => `<tr><td class="rp-s">${esc2(x.s)}, ${x.d}</td><td class="rp-n">${gbp2(x.med)}</td><td class="rp-n rp-p">${gbp2(round10(ours(x.med)))}</td><td class="rp-n">${num2(x.n)}</td></tr>`;
    const hd = th("Street") + th("Middle price", "rp-n") + th("Our fee incl. VAT", "rp-n") + th("Sales", "rp-n");
    ends = `<h2 id="streets">Streets at each end of the ${esc2(name)} market</h2>
<p>On ${esc2(tops[0].s)} the middle sale was ${gbp2(tops[0].med)}, a fee of ${gbp2(round10(ours(tops[0].med)))}. On ${esc2(lows[0].s)} it was ${gbp2(lows[0].med)}, a fee of ${gbp2(round10(ours(lows[0].med)))}. Whatever the price, the rate stays 1.2%.</p><h3>Highest-priced streets</h3>` + table(`Highest-priced streets ${inName} and our fee`, hd, tops.map(row).join("")) + `<h3>Lowest-priced streets</h3>` + table(`Lowest-priced streets ${inName} and our fee`, hd, lows.map(row).join(""));
  }
  const live = opt.live || {}, da = domAcross(coreLive(t, index, live));
  let mkt = "";
  if (t.prev) {
    const c = t.chg != null ? t.chg : Math.round((M / t.prev - 1) * 1e3) / 10, f0 = round10(ours(t.prev)), f1 = round10(ours(M));
    const move = M === t.prev ? `was unchanged over the year, at ${gbp2(M)}` : Math.abs(c) < 0.05 ? `was almost unchanged over the year, at ${gbp2(M)} against ${gbp2(t.prev)}` : `${c > 0 ? "rose" : "fell"} ${pctAbs(c)} over the year, from ${gbp2(t.prev)} to ${gbp2(M)}`;
    const fee = f0 === f1 ? `so our fee on a middle home is the same as a year ago: ${gbp2(f1)}` : `so our fee on a middle home went from ${gbp2(f0)} to ${gbp2(f1)}`;
    mkt = `<h2 id="market">The ${esc2(name)} market and your fee</h2>
<p>The middle sold price ${esc2(inName)} ${move}, across ${num2(t.n)} sales. A percentage fee moves with the price, ${fee}.${da ? ` About ${num2(da.fs)} homes are for sale now, and they have been listed for ${domWords(da)}.` : ""} See the <a href="${townUrl(t.slug)}">${esc2(name)} house price report</a> for every postcode and street.</p>`;
  }
  const incl = `<h2 id="included">What is in our 1.2%</h2><ul class="rp-pts">
<li><b>A free written valuation within 72 hours of our visit,</b> from sold prices on your road, drawn from ${num2(t.n)} ${esc2(name)} sales in the last year.</li>
<li><b>Professional photos, a floor plan and the EPC.</b></li>
<li><b>Online marketing.</b> We use the major property portals, including Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home.co.uk.</li>
<li><b>Viewings,</b> accompanied by us or shown by you, offer checks and chasing the sale through to completion.</li>
<li><b>No sale, no fee.</b> You pay our fee only when the sale completes.</li></ul>
<p>Our agreement runs for 12 weeks, then two weeks' notice. If you take your home off the market during those 12 weeks, there is a withdrawal fee of \xA3360. <a href="/fees">Every fee is published on our fees page.</a></p>`;
  const faq = [
    [`How much are estate agent fees ${inName}?`, `Most high-street agents charge 1.2% to 1.8% including VAT, often quoted as 1% to 1.5% before VAT is added. On a ${gbp2(M)} home, ${name}'s middle sold price, that is ${gbp2(round10(vat(M * 0.01)))} to ${gbp2(round10(vat(M * 0.015)))} including VAT. Our fee is 1.2% including VAT, ${gbp2(round10(ours(M)))} on the same home.`],
    [`Do I pay anything if my ${esc2(name)} home does not sell?`, `Not to us. Our fee is due only when the sale completes, so on an unsold ${gbp2(M)} home you owe us nothing. If you withdraw during the 12-week agreement there is a withdrawal fee of \xA3360.`],
    [`Is VAT added to estate agent fees ${inName}?`, `Yes, VAT at 20% is charged on estate agent fees, and many agents quote their fee before it. On a ${gbp2(M)} sale, a 1% fee is ${gbp2(round10(M * 0.01))} and VAT adds ${gbp2(round10(M * 2e-3))}. Our 1.2% already includes VAT: ${gbp2(round10(ours(M)))} on the same sale, with nothing added.`],
    [`Is an online estate agent cheaper ${inName}?`, `Sometimes. A \xA31,200 upfront fee is ${(1200 / M * 100).toFixed(2)}% of a ${gbp2(M)} home, against ${gbp2(round10(ours(M)))} for our 1.2%. The upfront fee is paid whether or not the home sells, and viewings can cost extra.`],
    [`What does selling at auction cost ${inName}?`, `Our auction fee for sellers is ${AUC_TEXT}: ${gbp2(aucT(M))} or ${gbp2(aucC(M))} on a ${gbp2(M)} home, including the entry fee and VAT. The entry fee covers marketing, photos and the floor plan. An EPC, if you need one, is \xA3115. Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells.`]
  ];
  const near = `<h2 id="nearby">More for sellers ${esc2(inName)}</h2><div class="rp-ch"><a href="${valUrl(t.slug)}">House valuation ${esc2(inName)}</a><a href="${townUrl(t.slug)}">${esc2(name)} house prices</a><a href="${fastUrl(t.slug)}">Sell my house fast ${esc2(inName)}</a><a href="${agentsUrl(t.slug)}">${agentsWords(t.slug, `Estate agents ${esc2(inName)}`, "Our estate agency")}</a><a href="/calculators">Cost of selling calculator</a>` + t.near.map((n) => `<a href="${feesHref(n.slug)}">Estate agent fees in ${esc2(n.name)}</a>`).join("") + `</div>`;
  const h1 = `Estate agent fees ${inName}`;
  const title0 = `Estate agent fees ${inName}: costs compared`;
  const title = title0.length <= 60 ? title0 : `Estate agent fees ${inName}`;
  const descLead = `What it costs to sell ${inName}: our 1.2% fee against high-street, online and multi-agency fees`;
  const desc = fit([`${descLead}, worked out on the local middle price of ${gbp2(M)}.`, `${descLead}, on the local middle price of ${gbp2(M)}.`, descLead + "."]);
  const crumbs2 = [["Home", "/"], ["Sell", "/sell"], [h1, path]];
  const ph = TOWN_PHOTO[t.slug];
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    px: { key: "fees", kind: "top", kick: "Estate agent fees" },
    lede: `Our fee is 1.2% including VAT, paid only when your home sells. On a home at ${esc2(name)}'s middle sold price of ${gbp2(M)}, that is ${gbp2(round10(ours(M)))}. Here is how it compares with the other ways to sell.`,
    meta: metaLine(t.built, t.latest),
    top: `<div class="rp-cta"><a class="btn" href="${valUrl(t.slug)}">Get a free valuation</a><a class="btn rp-ghost" href="/fees">See all our fees</a></div>`,
    body: cmp + netCalc(esc2(inName), M) + mkt + byType + byArea + recent + ends + incl + faqHtml(faq) + near + sourceNote(t.built),
    toc: [["compare", "Costs compared"], ...byType ? [["by-type", "Our fee by type of home"]] : [], ...byArea ? [["by-area", "Fees by postcode"]] : [], ...recent ? [["recent", "Recent sales"]] : [], ["included", "What is included"], ["faq", "Questions people ask"]],
    cta: [`Selling ${inName}?`, "Start with a free valuation and a fee you know in advance."]
  }).replace('class="px-hero px-k-rep"><!--px-photo:fees:top-->', () => ph ? 'class="px-hero px-k-rep">' + pxStatic(ph[0], esc2(ph[1]), ph[2]) : 'class="px-hero px-k-rep px-nop">');
  return { path, title, desc, h1, built: t.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: t.built }) };
}
function sellFastPage(t, index, base = "https://assuredestates.co.uk", opt = {}) {
  const month = monthOf2(t.latest), name = t.name, path = fastUrl(t.slug);
  const hasReport = new Set(index.districts.map((d) => d.d));
  const core = t.dists.filter((d) => d.core && hasReport.has(d.d)).sort(dSort);
  const inName = t.county ? `across ${name}` : `in ${name}`;
  const types = t.types.filter((x) => x.n > 0);
  const live = opt.live || {}, rows = core.filter((d) => live[d.d] && live[d.d].dom != null && live[d.d].fs > 0);
  const noDays = core.filter((d) => live[d.d] && live[d.d].fs > 0 && live[d.d].dom == null);
  const da = domAcross(coreLive(t, index, live));
  const fs = da ? da.fs : 0, so = da ? da.so : 0;
  const latest = rows.length ? Math.max(...rows.concat(noDays).map((d) => live[d.d].t)) : 0;
  const ways = `<div class="rp-ways">
<div><em>Fastest certain date</em><b>Auction</b><span>A traditional auction is binding when bidding ends and usually completes 28 days later; a conditional one gives the buyer 28 days to exchange. It suits homes that need work, probate sales and anything a mortgage lender may not like. Our first auction is around mid 2027.</span><a href="${auctionUrl(t.slug)}">${auctionWords(t.slug, `Auctions ${esc2(inName)}`, "Our auctions")}</a></div>
<div><em>Best price, sensible pace</em><b>Estate agency, priced right</b><span>Most buyers are found in the first few weeks. A price drawn from what has sold near you, with good photos, gets offers sooner than a hopeful one.</span><a href="${agentsUrl(t.slug)}">${agentsWords(t.slug, `Estate agents ${esc2(inName)}`, "Our estate agency")}</a></div>
<div><em>Quick, at a cost</em><b>A cash buyer</b><span>Companies that buy homes for cash can move in weeks, but they usually pay well below market value. We do not buy homes ourselves. We put yours in front of cash buyers and investors as well as buyers with a mortgage.</span><a href="/sell#form">Ask us what yours would fetch</a></div>
</div>`;
  let speed = "";
  if (rows.length && da) {
    const byDom = rows.slice().sort((a, b) => live[a.d].dom - live[b.d].dom || dSort(a, b)), fastest = byDom[0], TOP = 14;
    const quick = rows.length > 1 && live[fastest.d].dom < da.dom ? `, and the quickest postcode is ${fastest.d} at ${plural2(live[fastest.d].dom, "day", "days")}` : "";
    speed = `<h2 id="speed">How quickly homes are selling ${esc2(inName)}</h2>
<p><span class="rp-asof">As at ${asAt(latest)}</span></p>
<p>${da.n > 1 ? `Across ${da.n} postcodes there are ${plural2(fs, "home", "homes")} for sale${so ? ` and ${num2(so)} under offer` : ""}. ` : ""}The homes still for sale have been on the market for ${domWords(da)}${quick}.${noDays.length ? ` ${list(noDays.map((d) => d.d))} ${noDays.length === 1 ? "has" : "have"} no time-on-the-market figure yet, so ${noDays.length === 1 ? "it is" : "they are"} left out of the chart and the table.` : ""} Homes that sold quickly have already left this count, so a well-priced home can expect to do better.</p>` + (CHARTS_V2 ? fastBars : barChart)(
      `Middle time on the market for homes still for sale, in days`,
      byDom.slice(0, TOP).map((d) => [d.d, live[d.d].dom, plural2(live[d.d].dom, "day", "days"), d.name]),
      "#6a4ce2",
      "",
      rows.length > TOP ? `The ${TOP} quickest of the ${rows.length} postcodes, quickest first. The table lists them all.` : "Quickest first.",
      da,
      inName
    ) + table(
      `How quickly homes are selling in ${name} by postcode`,
      th("Postcode") + th("Area", "rp-h") + th("For sale", "rp-n") + th("Under offer", "rp-n") + th("Days on the market", "rp-n"),
      rows.map((d) => {
        const x = live[d.d];
        return `<tr><td class="rp-k"><a href="${distUrl(d.d)}#now">${d.d}</a></td><td class="rp-h">${esc2(d.name)}</td><td class="rp-n">${x.fs != null ? num2(x.fs) : "\u2013"}</td><td class="rp-n">${x.sp != null ? Math.round(x.sp) + "%" : "\u2013"}</td><td class="rp-n">${num2(x.dom)}</td></tr>`;
      }).join("")
    ) + `<p class="rp-note">Gathered from the main property portals and refreshed about once a month. "Under offer" is the share of listed homes that are sold subject to contract.</p>`;
  }
  const worth = `<h2 id="worth">What homes ${esc2(inName)} sell for</h2>
<p>A fast sale starts with the right price. These are middle sold prices for the 12 months to ${month}, from ${num2(t.n)} sales registered with HM Land Registry.</p>` + typeChart2(types, name) + `<p>See the <a href="${townUrl(t.slug)}">${esc2(name)} house price report</a> for every postcode and street, or get a <a href="${valUrl(t.slug)}">house valuation ${esc2(inName)}</a>.</p>`;
  const tips = `<h2 id="faster">What makes a sale faster</h2><ul class="rp-pts">
<li><b>Price from sold prices, not asking prices.</b> A home priced at what its neighbours sold for gets viewings in the first fortnight, when interest is highest.</li>
<li><b>Get the paperwork ready first.</b> Finding a buyer is usually the quick part. The legal work after an offer often takes three months or more, so instruct a solicitor and fill in the property forms before you accept one.</li>
<li><b>Know your buyer.</b> A buyer with nothing to sell, or with cash, is worth more than a slightly higher offer at the end of a long chain.</li>
<li><b>Fix what stops a mortgage.</b> A short lease, missing building sign-off or a structural worry slows or ends a sale. If it cannot be fixed, auction is often the quicker route.</li>
<li><b>Pick one clear route.</b> <a href="/which-route">Answer five questions</a> to see whether estate agency or auction fits your home and your deadline, or start with an <a href="/instant-valuation">instant online estimate</a>.</li></ul>`;
  const cash = `<h2 id="cash">Cash house buyers ${esc2(inName)}: what to know</h2>
<p>"We buy any house" companies offer speed and certainty, and that has a price: the offer is usually well below what the home would fetch on the open market or at auction, and some reduce it again after a survey. Ask for the offer in writing, ask who is paying the legal fees, and check the firm belongs to a redress scheme before you sign anything.</p>
<p>If a quick, certain sale matters more than the last few thousand pounds, compare a cash offer with an auction guide price first. We will give you both figures, with <a href="/fees">every fee published</a>.${CASH_TOWNS.has(t.slug) ? ` See <a href="${cashUrl(t.slug)}">what a cash offer would mean ${esc2(inName)}</a>, worked out on local sold prices.` : ""}</p>`;
  const faq = [
    [
      `How quickly can I sell my house ${inName}?`,
      (da ? `Homes for sale ${inName} today have been on the market for ${domWords(da)}. ` : "") + `On the open market, expect a few weeks to find a buyer and usually three months or more for the legal work. At auction the sale is binding on the day and usually completes 28 days later.`
    ],
    [`What is the fastest way to sell a house ${inName}?`, `A cash buyer or an auction. A cash buying company is quickest but usually pays well below market value. Auction gives a fixed date and competing bidders. Our first auction is around mid 2027.`],
    [`Can you buy my house for cash?`, `No. We are estate agents and auctioneers, so we do not buy homes ourselves. We market your home to cash buyers and investors as well as to buyers with a mortgage, and tell you plainly which route we would choose.`],
    [`Will I get less money if I sell fast?`, `Not always. A well-priced home often sells quickly for full value. The price falls when you need a fixed date within weeks, because fewer buyers can move that fast.`],
    [`How much is my house ${inName} worth?`, `Homes ${inName} sold for a middle price of ${gbp2(t.med)} in the 12 months to ${month}. Your own home depends on its type, size, street and condition. Our written valuation is free and arrives within 72 hours of our visit.`]
  ];
  const near = `<h2 id="nearby">Selling fast in nearby areas</h2><div class="rp-ch">` + t.near.map((n) => `<a href="${fastUrl(n.slug)}">Sell your house fast in ${esc2(n.name)}</a>`).join("") + `<a href="${townUrl(t.slug)}">${esc2(name)} house prices</a><a href="${feesHref(t.slug)}">Estate agent fees ${esc2(inName)}</a></div>`;
  const h1 = `Sell your house fast in ${name}`;
  const title0 = `Sell my house fast in ${name}: your options compared`;
  const title = title0.length <= 60 ? title0 : `Sell my house fast in ${name}`;
  const tail = da ? `Homes for sale here have been listed for ${domWords(da)}.` : `Homes here sold for a middle price of ${gbp2(t.med)}.`;
  const desc = [
    `Three real ways to sell a house fast ${inName}: auction, estate agency priced right, or a cash buyer. ${tail}`,
    `Sell a house fast ${inName}: auction, estate agency priced right, or a cash buyer. ${tail}`,
    `Sell a house fast ${inName}: auction, estate agency or a cash buyer. ${tail}`
  ].find((x) => x.length <= 158) || clip(`Sell a house fast ${inName}: auction, estate agency priced right, or a cash buyer.`, 158);
  const crumbs2 = [["Home", "/"], ["Sell", "/sell"], [h1, path]];
  const toc = [];
  if (speed) toc.push(["speed", "How quickly homes are selling"]);
  toc.push(["worth", "What homes sell for"], ["faster", "What makes a sale faster"], ["cash", "Cash house buyers"], ["faq", "Questions people ask"]);
  const main = fastFrame({
    index,
    crumbs: crumbs2,
    h1,
    worthBand: fastWorth(t, inName, month),
    lede: `There are three real ways to sell a house fast ${esc2(inName)}: auction, an estate agent who prices it right, or a cash buyer. Each trades speed against price differently, so here is what each one gives you, and how quickly homes are selling here now.`,
    meta: metaLine(t.built, t.latest),
    top: ways,
    body: speed + worth + netCalc(esc2(inName), t.med) + tips + cash + faqHtml(faq) + near + sourceNote(t.built),
    toc,
    cta: [`Need to sell ${inName} quickly?`, "Start with a free valuation and our recommendation on the fastest route."]
  });
  return { path, title, desc, h1, built: t.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: t.built }) };
}
var FAST_WORTH_CSS = `<style id="rp-worth-css">
.rp .rp-worth{margin:16px 0 24px;padding:18px 20px 20px;background:#fff;border:1px solid #D8DDE2;border-radius:0}
.rp .rp-worth h2{margin:0 0 4px;font-size:25px;line-height:1.2;color:#1E2328}
.rp .rp-worth>p{margin:0;font-size:15.5px;line-height:1.5;color:#56606A}
.rp-worth-b{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0 0}
.rp .rp-worth-b a{display:flex;flex-direction:column;justify-content:center;min-height:60px;padding:10px 16px;background:#2F4558;border:1px solid #2F4558;border-radius:0;color:#fff!important;text-decoration:none!important;line-height:1.25;box-sizing:border-box}
.rp .rp-worth-b a:hover{background:#1E2328;border-color:#1E2328}
.rp-worth-b b{font-size:15.5px;font-weight:700}
.rp-worth-b span{font-size:13px;font-weight:500;color:#D8DDE2;margin:3px 0 0}
.rp .rp-worth .gf-cw{margin:8px 0 0!important}
.rp .rp-worth .gf-cw a{min-height:44px;border-radius:0}
@media(max-width:600px){.rp .rp-worth{padding:16px 14px 14px;margin-top:12px}.rp .rp-worth h2{font-size:23px}.rp .rp-worth>p{font-size:15px}.rp .rp-worth-b a{padding:10px 12px}.rp-worth-b b{font-size:15px}}
@media(max-width:340px){.rp-worth-b{grid-template-columns:1fr}}
</style>`;
function fastWorth(t, inName, month) {
  return `${FAST_WORTH_CSS}<section class="rp-worth" aria-labelledby="rp-worth-h"><h2 id="rp-worth-h">What's my home worth?</h2>
<p>Homes ${esc2(inName)} sold for a middle price of ${gbp2(t.med)} in the 12 months to ${month}. Two free ways to find your own figure:</p>
<div class="rp-worth-b"><a href="/instant-valuation"><b>Instant online estimate</b><span>A price range from nearby sales</span></a><a href="/sell#form"><b>Free written valuation</b><span>Within 72 hours of our visit</span></a></div>
<p class="gf-cw"><a class="gf-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="gf-wa gf-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></p></section>
`;
}
var fastFrame = (o) => frame(o).replace(/<div class="meta">[\s\S]*?<\/div>\n/, (m) => m + (o.worthBand || ""));
var CASH_TOWNS = /* @__PURE__ */ new Set(["stoke-on-trent"]);
var LIST_TOWNS = /* @__PURE__ */ new Set(["stoke-on-trent", "staffordshire"]);
var cashUrl = (slug) => "/cash-house-buyers-" + slug;
var listUrl = (slug) => "/list-my-house-" + slug;
var CASH_CHECKED = "2026-12-21";
function cashPage(t, index, base = "https://assuredestates.co.uk", opt = {}) {
  const month = monthOf2(t.latest), name = t.name, path = cashUrl(t.slug), M = t.med;
  const inName = t.county ? `across ${name}` : `in ${name}`;
  const vat = (x) => Math.round(x * 1.2), r102 = (x) => Math.round(x / 10) * 10, r500 = (x) => Math.round(x / 500) * 500;
  const agency = (p) => r102(vat(p * 0.01)), auc = (p) => aucT(p);
  const lo = (p) => r500(p * 0.75), hi = (p) => r500(p * 0.85);
  const types = t.types.filter((x) => x.n >= 10);
  const top = `<div class="rp-ways">
<div><em>Weeks, at a discount</em><b>A cash buying company</b><span>On a ${gbp2(M)} home, an offer at 75% to 85% of market value is ${gbp2(lo(M))} to ${gbp2(hi(M))}: between ${gbp2(M - hi(M))} and ${gbp2(M - lo(M))} less than the home is worth. Some offers are cut again after a survey.</span><a href="#before">What to check first</a></div>
<div><em>A fixed date, open bidding</em><b>Auction</b><span>A traditional auction is binding when bidding ends and usually completes 28 days later. Our fee is a ${AUC_E}, then ${AUC_T} (minimum ${AUC_TM}): ${gbp2(auc(M))} in all, including VAT, on a ${gbp2(M)} sale, or just the ${aucG(AUC.entry)} entry fee with a conditional auction. You agree a reserve, so it cannot sell for less. Our first auction is around mid 2027.</span><a href="/sell-at-auction">How selling at auction works</a></div>
<div><em>Full market price</em><b>Estate agency</b><span>Our fee is 1.2%, no sale no fee (\xA3360 only if you withdraw in the first 12 weeks): ${gbp2(agency(M))} on a ${gbp2(M)} sale. A well-priced home often finds a buyer within weeks, then the legal work usually takes three months or more.</span><a href="${agentsUrl(t.slug)}">${agentsWords(t.slug, `Estate agents ${esc2(inName)}`, "Our estate agency")}</a></div>
</div>`;
  const gap = `<h2 id="gap">What a cash offer would mean ${esc2(inName)}</h2>
<p>Consumer groups put typical cash buyer offers at around 75% to 85% of market value. Here is what that range means for each type of home ${esc2(inName)}, using middle sold prices for the 12 months to ${month} from ${num2(t.n)} sales registered with HM Land Registry, set against our estate agency fee of 1.2%, which includes VAT.</p>` + table(
    `Cash offers against our fees ${inName}, by type of home`,
    th("Type of home") + th("Middle price", "rp-n") + th("Cash offer at 75% to 85%", "rp-n") + th("Our agency fee", "rp-n"),
    types.map((x) => `<tr><td class="rp-s">${TYPE2[x.t]}</td><td class="rp-n">${gbp2(x.med)}</td><td class="rp-n rp-p">${gbp2(lo(x.med))} to ${gbp2(hi(x.med))}</td><td class="rp-n">${gbp2(agency(x.med))}</td></tr>`).join(""),
    { id: "rp-cash-tb" }
  ).replace('<table class="rp-tb"', '<table class="rp-tb rp-cards"');
  const hasReport = new Set(index.districts.map((d) => d.d));
  const live = opt.live || {}, areas = t.dists.filter((d) => d.core && d.n >= 10).sort(dSort);
  const withDom = areas.filter((d) => live[d.d] && live[d.d].dom != null);
  const latest = withDom.length ? Math.max(...withDom.map((d) => live[d.d].t)) : 0;
  let wait = "";
  if (areas.length > 1) {
    const big = areas.slice().sort((a, b) => b.med - a.med)[0];
    wait = `<h2 id="by-area">The cost of a cash sale in each part of ${esc2(name)}</h2>
<p>The higher the price, the more a discount costs. In ${esc2(big.name)} (${big.d}), where the middle home sold for ${gbp2(big.med)}, a 20% discount would be ${gbp2(r500(big.med * 0.2))}.${withDom.length ? ` The last column shows how long homes still for sale have been listed, as at ${asAt(latest)}: the time a cash sale would save you.` : ""}</p>` + table(
      `Cash offers by postcode ${inName}`,
      th("Postcode") + th("Area", "rp-h") + th("Middle price", "rp-n") + th("A 20% discount", "rp-n") + (withDom.length ? th("Days listed now", "rp-n") : ""),
      areas.map((d) => `<tr><td class="rp-k">${hasReport.has(d.d) ? `<a href="${distUrl(d.d)}">${d.d}</a>` : d.d}</td><td class="rp-h">${esc2(d.name)}</td><td class="rp-n">${gbp2(d.med)}</td><td class="rp-n rp-p">${gbp2(r500(d.med * 0.2))}</td>${withDom.length ? `<td class="rp-n">${live[d.d] && live[d.d].dom != null ? num2(live[d.d].dom) : "\u2013"}</td>` : ""}</tr>`).join("")
    );
  }
  const before = `<h2 id="before">Before you accept a cash offer</h2><ul class="rp-pts">
<li><b>Get the offer in writing.</b> Ask how it was worked out and whether it can change after a survey. If it is cut late on, ask to see the survey report.</li>
<li><b>Ask about every fee.</b> Who pays the legal fees, and is there anything to pay if you pull out?</li>
<li><b>Check for a tie-in.</b> Some agreements stop you selling to anyone else for a period.</li>
<li><b>Check redress.</b> Cash buying companies are not regulated as a group. Ask whether the firm belongs to The Property Ombudsman or the National Association of Property Buyers, so you have somewhere to complain.</li>
<li><b>Compare two figures.</b> Set the offer against a free valuation of your home. We will give you a written figure within 72 hours of our visit, and our view on whether auction or estate agency would leave you better off.</li></ul>`;
  const when = `<h2 id="when">When a cash buyer can make sense</h2>
<p>If you must complete within a few weeks, for example to stop a repossession or to fund a move that cannot wait, certainty can matter more than price. A cash buyer may also take a home that no lender will, though auction often does that for less. If your deadline is months rather than weeks, a home priced from local sold prices usually leaves you far more money.</p>`;
  const faq = [
    [`Do you buy houses for cash?`, `No. We are estate agents and auctioneers, so we do not buy homes ourselves. We market your home to cash buyers and investors as well as to buyers with a mortgage.`],
    [`How much below market value do cash house buyers pay?`, `Consumer groups put typical offers at around 75% to 85% of market value. On a ${gbp2(M)} home ${inName}, that is ${gbp2(lo(M))} to ${gbp2(hi(M))}.`],
    [`Can a cash buyer lower their offer?`, `It happens, often after a survey and close to completion. The Property Ombudsman's code says an offer should not be reduced late on without a valid reason, so ask for the reason and the survey in writing.`],
    [`Is auction quicker than estate agency?`, `Usually. An auction sale is binding on the day and normally completes 28 days later. Our first auction is around mid 2027.`],
    [`How much is my house ${inName} worth?`, `Homes ${inName} sold for a middle price of ${gbp2(M)} in the 12 months to ${month}. Our written valuation is free and arrives within 72 hours of our visit.`]
  ];
  const near = `<h2 id="nearby">More for sellers ${esc2(inName)}</h2><div class="rp-ch"><a href="${fastUrl(t.slug)}">Sell my house fast in ${esc2(name)}</a><a href="${valUrl(t.slug)}">House valuation ${esc2(inName)}</a><a href="${feesHref(t.slug)}">Estate agent fees ${esc2(inName)}</a><a href="${townUrl(t.slug)}">${esc2(name)} house prices</a><a href="/guides/beware-of-quick-sale-companies">Quick sale companies: what to watch</a></div>`;
  const h1 = `Cash house buyers ${inName}: what you would get`;
  const title = `Cash House Buyers in ${name}: Offers Compared`;
  const descLead = `What a cash house buyer would pay ${inName}, worked out on real sold prices, set against auction and estate agency fees.`;
  const desc = fit([`${descLead} A middle home here sold for ${gbp2(M)}.`, descLead]);
  const crumbs2 = [["Home", "/"], ["Sell", "/sell"], [h1, path]];
  const toc = [["gap", "What a cash offer would mean"]];
  if (wait) toc.push(["by-area", "Each part of " + name]);
  toc.push(["before", "Before you accept"], ["when", "When it can make sense"], ["faq", "Questions people ask"]);
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    lede: `Companies that buy houses for cash can complete in weeks. The cost is price. Here is what a cash offer, an auction and an estate agent would leave you with on a typical home ${esc2(inName)}, worked out from real sold prices.`,
    meta: metaLine(t.built, t.latest),
    top,
    body: gap + wait + before + when + faqHtml(faq) + `<p class="rp-note">The 75% to 85% range is the typical figure HomeOwners Alliance gives for quick sale firms, checked ${asAt(Date.parse(CASH_CHECKED) / 1e3)}. Every offer differs, so treat it as a guide.</p>` + near + sourceNote(t.built),
    toc,
    cta: [`Weighing up a cash offer ${inName}?`, "Get a free written valuation to compare it with, within 72 hours of our visit."]
  });
  return { path, title, desc, h1, built: t.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: t.built }) };
}
function listPage(t, index, base = "https://assuredestates.co.uk", opt = {}) {
  const month = monthOf2(t.latest), name = t.name, path = listUrl(t.slug), M = t.med;
  const inName = t.county ? `across ${name}` : `in ${name}`;
  const vat = (x) => Math.round(x * 1.2), r102 = (x) => Math.round(x / 10) * 10;
  const types = t.types.filter((x) => x.n >= 10);
  const hasReport = new Set(index.districts.map((d) => d.d));
  const live = opt.live || {}, areas = t.dists.filter((d) => d.core && hasReport.has(d.d)).sort(dSort);
  const rows = areas.filter((d) => live[d.d] && live[d.d].fs != null);
  const fs = rows.reduce((a, d) => a + (live[d.d].fs || 0), 0), latest = rows.length ? Math.max(...rows.map((d) => live[d.d].t)) : 0;
  const steps = `<h2 id="steps">How your home gets listed</h2><ol class="rp-pts">
<li><b>A free valuation.</b> We visit or video call, look at what has sold near you and send a written figure within 72 hours.</li>
<li><b>Our terms, in writing.</b> 1.2%, no sale no fee, nothing to pay upfront. It is a 12-week sole agency agreement, then two weeks' notice. If you take your home off the market during the 12 weeks there is a \xA3360 withdrawal fee.</li>
<li><b>ID checks.</b> Money laundering rules mean we must confirm who you are and that the home is yours to sell before we market it.</li>
<li><b>EPC, photos and floor plan.</b> A home must have an Energy Performance Certificate before it is marketed. We arrange it, with professional photos and a floor plan, all included in the fee.</li>
<li><b>Live on the portals.</b> We use the major property portals, including Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home.co.uk. Your listing goes live as soon as the photos, floor plan and EPC are ready.</li></ol>`;
  const ready3 = `<h2 id="ready">What the listing must show</h2>
<p>Trading Standards guidance says a listing must give buyers the material facts up front: the price, the council tax band and the tenure, and for a leasehold the years left on the lease and the charges. We gather these with you before the listing goes live, so a buyer does not pull out over something that could have been said at the start.</p>`;
  let comp = "";
  if (rows.length) {
    comp = `<h2 id="competition">What your listing is up against ${esc2(inName)}</h2>
<p><span class="rp-asof">As at ${asAt(latest)}</span></p>
<p>${plural2(fs, "home is", "homes are")} listed for sale ${rows.length === 1 ? `in ${rows[0].d} (${esc2(rows[0].name)})` : `in ${rows.length} ${esc2(name)} postcodes`}. A buyer scrolling the portals compares yours with these, so price and photos decide which ones they book to view.</p>` + table(
      `Homes listed for sale ${inName} by postcode`,
      th("Postcode") + th("Area", "rp-h") + th("Listed for sale", "rp-n") + th("Share under offer", "rp-n") + th("Middle sold price", "rp-n"),
      rows.map((d) => {
        const x = live[d.d];
        return `<tr><td class="rp-k"><a href="${distUrl(d.d)}#now">${d.d}</a></td><td class="rp-h">${esc2(d.name)}</td><td class="rp-n">${num2(x.fs)}</td><td class="rp-n">${x.sp != null ? Math.round(x.sp) + "%" : "\u2013"}</td><td class="rp-n">${gbp2(d.med)}</td></tr>`;
      }).join("")
    ) + `<p class="rp-note">Listings gathered from the main property portals, refreshed about once a month. Sold prices are for the 12 months to ${month}.</p>`;
  }
  const price = `<h2 id="prices">Set the asking price from sold prices</h2>
<p>An asking price drawn from what has actually sold near you gets more viewings in the first fortnight, when interest is highest. These are middle sold prices ${esc2(inName)} for the 12 months to ${month}, from ${num2(t.n)} sales registered with HM Land Registry, and what our fee would be on each.</p>` + table(
    `Middle sold prices and our fee ${inName}`,
    th("Type of home") + th("Middle price", "rp-n") + th("Our fee incl. VAT", "rp-n") + th("Sales", "rp-n"),
    types.map((x) => `<tr><td class="rp-s">${TYPE2[x.t]}</td><td class="rp-n">${gbp2(x.med)}</td><td class="rp-n rp-p">${gbp2(r102(vat(x.med * 0.01)))}</td><td class="rp-n">${num2(x.n)}</td></tr>`).join("")
  ) + `<p>See every postcode and street in the <a href="${townUrl(t.slug)}">${esc2(name)} house price report</a>.</p>`;
  const faq = [
    [`Can I list my house on Rightmove myself?`, `No. Rightmove, Zoopla, OnTheMarket and PrimeLocation take listings from estate agents, so a private seller has to go through an agent of some kind.`],
    [`How much does it cost to list my house ${inName} with you?`, `Nothing upfront. Our fee is 1.2%, paid only when the sale completes: ${gbp2(r102(vat(M * 0.01)))} on a ${gbp2(M)} home, the middle sold price ${inName}.`],
    [`Do I need an EPC before I list?`, `Yes. A home must have an Energy Performance Certificate before it is marketed for sale. We arrange it as part of our fee.`],
    [`How long am I tied in?`, `Our agreement is 12 weeks of sole agency, then two weeks' notice. Taking your home off the market during the 12 weeks costs \xA3360.`],
    [`How quickly will my house be listed?`, `As soon as the photos, floor plan and EPC are ready. Book a valuation and we will give you a date.`]
  ];
  const others = [...LIST_TOWNS].filter((s) => s !== t.slug).map((s) => index.towns.find((x) => x.slug === s)).filter(Boolean);
  const near = `<h2 id="nearby">More for sellers ${esc2(inName)}</h2><div class="rp-ch">` + others.map((o) => `<a href="${listUrl(o.slug)}">List your house in ${esc2(o.name)}</a>`).join("") + `<a href="${valUrl(t.slug)}">House valuation ${esc2(inName)}</a><a href="${feesHref(t.slug)}">Estate agent fees ${esc2(inName)}</a><a href="${fastUrl(t.slug)}">Sell my house fast in ${esc2(name)}</a><a href="/how-we-market">How we market homes</a></div>`;
  const h1 = `List your house for sale ${inName}`;
  const title = `List My House for Sale in ${name}`;
  const descLead = `How to list your house for sale ${inName}: ${fs ? `the steps, what you need ready, and the ${num2(fs)} homes already listed` : "the steps and what you need ready"}.`;
  const desc = fit([descLead + " We use the major property portals.", descLead]);
  const crumbs2 = [["Home", "/"], ["Sell", "/sell"], [h1, path]];
  const toc = [["steps", "How your home gets listed"]];
  if (comp) toc.push(["competition", "What you're up against"]);
  toc.push(["prices", "Set the asking price"], ["ready", "What the listing must show"], ["faq", "Questions people ask"]);
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    lede: `The big property portals take listings from estate agents, so getting your home onto Rightmove and the rest starts with one. Here is how listing with us works, what you need ready, and what your home will be up against ${esc2(inName)} right now.`,
    meta: metaLine(t.built, t.latest),
    body: steps + comp + price + ready3 + faqHtml(faq) + near + sourceNote(t.built),
    toc,
    cta: [`Ready to list ${inName}?`, "Book a free valuation. Your written figure arrives within 72 hours of our visit."]
  });
  return { path, title, desc, h1, built: t.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: t.built }) };
}
var TOWN_NAME_OF = (index, slug) => ((index.places || []).find((x) => x.slug === slug) || index.towns.find((t) => t.slug === slug) || {}).name || "";
var BY_AREA_GUIDE = {
  "stoke-on-trent": ["stoke-on-trent", "Stoke-on-Trent"],
  "newcastle-under-lyme": ["newcastle-under-lyme", "Newcastle-under-Lyme"],
  stafford: ["stafford", "Stafford"],
  "burton-upon-trent": ["burton-and-cannock", "Burton and Cannock"],
  cannock: ["burton-and-cannock", "Burton and Cannock"],
  lichfield: ["lichfield-and-tamworth", "Lichfield and Tamworth"],
  tamworth: ["lichfield-and-tamworth", "Lichfield and Tamworth"],
  walsall: ["walsall", "Walsall"],
  wolverhampton: ["wolverhampton", "Wolverhampton"],
  shrewsbury: ["shrewsbury-and-telford", "Shrewsbury and Telford"],
  telford: ["shrewsbury-and-telford", "Shrewsbury and Telford"],
  dudley: ["dudley-and-sandwell", "Dudley and Sandwell"],
  "west-bromwich": ["dudley-and-sandwell", "Dudley and Sandwell"],
  birmingham: ["birmingham", "Birmingham"],
  solihull: ["solihull", "Solihull"],
  coventry: ["coventry", "Coventry"],
  nuneaton: ["nuneaton-and-rugby", "Nuneaton and Rugby"],
  rugby: ["nuneaton-and-rugby", "Nuneaton and Rugby"],
  "leamington-spa": ["warwick-and-leamington", "Warwick and Leamington Spa"],
  warwick: ["warwick-and-leamington", "Warwick and Leamington Spa"],
  kenilworth: ["warwick-and-leamington", "Warwick and Leamington Spa"],
  worcester: ["worcester", "Worcester"],
  kidderminster: ["kidderminster-bromsgrove-and-redditch", "Kidderminster, Bromsgrove and Redditch"],
  bromsgrove: ["kidderminster-bromsgrove-and-redditch", "Kidderminster, Bromsgrove and Redditch"],
  redditch: ["kidderminster-bromsgrove-and-redditch", "Kidderminster, Bromsgrove and Redditch"],
  "sutton-coldfield": ["sutton-coldfield", "Sutton Coldfield"],
  leek: ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  biddulph: ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  cheadle: ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  endon: ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  werrington: ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  knypersley: ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  cheddleton: ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  kingsley: ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  tean: ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  "blythe-bridge": ["staffordshire-moorlands", "the Staffordshire Moorlands"],
  shifnal: ["shropshire-market-towns", "Shropshire\u2019s market towns"],
  broseley: ["shropshire-market-towns", "Shropshire\u2019s market towns"],
  ironbridge: ["shropshire-market-towns", "Shropshire\u2019s market towns"],
  "much-wenlock": ["shropshire-market-towns", "Shropshire\u2019s market towns"],
  bridgnorth: ["shropshire-market-towns", "Shropshire\u2019s market towns"],
  ludlow: ["shropshire-market-towns", "Shropshire\u2019s market towns"],
  oswestry: ["shropshire-market-towns", "Shropshire\u2019s market towns"],
  "market-drayton": ["shropshire-market-towns", "Shropshire\u2019s market towns"],
  whitchurch: ["shropshire-market-towns", "Shropshire\u2019s market towns"]
};
function placePage(p, index, base = "https://assuredestates.co.uk", opt = {}) {
  const month = monthOf2(p.latest), name = p.name, path = placeUrl(p.slug), par = p.parent;
  const D = p.districts[0], hasReport = new Set(index.districts.map((d) => d.d));
  const county = !!p.county, multi = !county && p.districts.length > 1;
  const inName = county ? (p.h1 || "").replace(/^Estate agents in /, "") || name : name;
  const tlinks = (p.towns || []).filter((t) => t[0] !== p.slug);
  const types = p.types.filter((x) => x.n > 0), topType = types.slice().sort((a, b) => b.n - a.n)[0];
  const dearType = types.filter((x) => x.n >= 5 && x.t !== topType.t && x.med > topType.med).sort((a, b) => b.med - a.med)[0];
  const parWord = p.inside ? `${par.name} as a whole` : `nearby ${par.name}`;
  const diff = par.med ? Math.round((p.med / par.med - 1) * 100) : null;
  const cmp = diff == null || county ? "" : Math.abs(diff) < 2 ? ` That is in line with ${esc2(parWord)} (${gbp2(par.med)}).` : ` That is ${Math.abs(diff)}% ${diff > 0 ? "above" : "below"} the middle price for ${esc2(parWord)} (${gbp2(par.med)}).`;
  const few = p.n < 100;
  const sell = `<h2 id="sell">Sell your house in ${esc2(name)} with us</h2>
<p>We are an independent estate agent, owned and run by its founders. We sell homes in ${esc2(name)} on the open market, and this is what you can expect from us.</p>
<ul class="rp-pts">
<li><b>A free written valuation within 72 hours of our visit.</b> We compare your home with what has sold near it and give you the figure with the reasons behind it.</li>
<li><b>Our fee is 1.2% of the sale price, including VAT.</b> No sale, no fee. <a href="/fees">See our fees</a>.</li>
<li><b>One named person from valuation to completion,</b> with an update every Friday.</li>
<li><b>Call or WhatsApp, whichever suits you.</b> <a href="tel:+441218150208">Call 0121 815 0208</a> or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a>.</li>
</ul>
<p>We sell homes now, and our lettings service is opening soon. Read <a href="/our-promise">our 12 promises to sellers</a>${county ? tlinks.length ? `, or see our pages for ${list(tlinks.map((t) => `<a href="/estate-agents-${t[0]}">${esc2(t[1])}</a>`))}` : "" : `, or how we work as <a href="/estate-agents-${p.agents}">estate agents ${p.inside ? "across" : "in and around"} ${esc2(par.name)}</a>`}.</p>`;
  const about = `<h2 id="about">About ${esc2(name)}</h2>` + p.about.map((x) => `<p>${esc2(x)}</p>`).join("");
  const byArea = county ? null : BY_AREA_GUIDE[p.slug] || BY_AREA_GUIDE[par.slug] || null;
  const prices = `<h2 id="prices">House prices in ${esc2(name)}</h2>
<p>${esc2(p.covers)}</p>
<p>${types.length === 1 ? `All ${num2(p.n)} homes sold here in the 12 months to ${month} were ${TYPE_PL[topType.t].toLowerCase()}, at a middle price of ${gbp2(topType.med)}.` : mostSold(types).length > 1 ? `${typesWord(mostSold(types))} were the joint most sold types in the 12 months to ${month}, with ${num2(topType.n)} of the ${num2(p.n)} sales each (${Math.round(topType.n / p.n * 100)}%).${dearType ? ` ${TYPE_PL[dearType.t]} sold for the most, at ${gbp2(dearType.med)}.` : ""}` : `${TYPE_PL[topType.t]} were the most sold type in the 12 months to ${month}: ${num2(topType.n)} of ${num2(p.n)} sales (${Math.round(topType.n / p.n * 100)}%), at a middle price of ${gbp2(topType.med)}.${dearType ? ` ${TYPE_PL[dearType.t]} sold for the most, at ${gbp2(dearType.med)}.` : ""}`}</p>` + typeChart2(types, name) + table(
    `House prices in ${name} by type of home`,
    th("Type") + th("Middle price", "rp-n") + th("Change in a year", "rp-n") + th("Sales", "rp-n"),
    types.map((t) => `<tr><td>${TYPE2[t.t]}</td><td class="rp-n">${gbp2(t.med)}</td>${chgCell(t.chg)}<td class="rp-n">${num2(t.n)}</td></tr>`).join("")
  ) + (types.some((t) => t.chg == null) ? `<p class="rp-note">A dash means too few sales in one of the two years for a fair comparison.</p>` : "") + thinTypeNote(types) + (few ? `<p class="rp-note">Only ${num2(p.n)} homes sold here in the year, so these figures move with the mix of homes sold as well as with prices.</p>` : "") + (byArea ? `<p>See how ${esc2(name)} compares with nearby areas in our guide to <a href="/news/${byArea[0]}-house-prices-by-area">house prices by area in ${byArea[1]}</a>.</p>` : "");
  let streets = "";
  if (p.streets && p.streets.length >= 5) {
    const rep = (p.reports || []).filter((d) => hasReport.has(d));
    streets = `<h2 id="streets">Where homes sell in ${esc2(name)}</h2>
<p>The ${p.streets.length} streets with the most sales in the last two years.${p.streets.some((s) => s.new) ? " \u201CNew homes\u201D marks a street where most of those sales were brand-new homes." : ""}</p>` + svNote(opt.mapKey, p.streets) + table(
      `Streets in ${name} with the most sales`,
      th("Street") + th("Middle price", "rp-n") + th("Sales", "rp-n") + th("Lowest to highest", "rp-n rp-h"),
      p.streets.map((s, i, a) => `<tr><td class="rp-s">${svBtn(opt.mapKey, s)}${sName(s)}${newTag(s)}</td><td class="rp-n rp-p">${gbp2(s.med)}</td><td class="rp-n">${s.n}</td>${rangeCell(s, Math.max(...a.map((x) => x.hi || 0)))}</tr>`).join(""),
      { l2: "minmax(0,1fr) 7.4em 3.8em" }
    );
    if (p.top && p.top.length && p.low && p.low.length) {
      const li = (s) => `<li><span>${sName(s)}${newTag(s)}</span><b>${gbp2(s.med)}</b></li>`;
      streets += `<div class="rp-two"><div><h3 id="top">Most expensive streets in ${esc2(name)}</h3><ol class="rp-rank">${p.top.map(li).join("")}</ol></div><div><h3 id="low">Most affordable streets in ${esc2(name)}</h3><ol class="rp-rank">${p.low.map(li).join("")}</ol></div></div>
<p class="rp-note">Of the ${num2(p.streets_n)} streets with at least three sales in two years.</p>`;
    }
    if (county) streets += `<p>${index.towns.some((t) => t.slug === p.slug) ? `The <a href="${townUrl(p.slug)}">${esc2(name)} house price report</a> has every postcode in the county, each with its own report.` : `Each town has its own <a href="/market-reports">house price report</a>, with a report for every postcode.`} To see each sale on your own street, use the <a href="/price-guide">price guide</a>.</p>`;
    else if (rep.length) streets += `<p>${rep.map((d) => `The <a href="${distUrl(d)}">${d} house price report</a> lists every street${p.whole ? "" : ` in ${d}`}, in A to Z order.`).join(" ")} To see each sale on your own street, use the <a href="/price-guide">price guide</a>.</p>`;
  }
  const live = county ? null : (opt.live || {})[D];
  const nowSec = marketNow(live, D, multi ? `What is on the market today in ${D}, one of the postcode districts that make up ${esc2(name)}. The sold prices above are for all of ${esc2(name)}.` : p.whole ? `What is on the market today in ${D}, the postcode district for ${esc2(name)}.` : `These live figures are for the whole of ${D}, which is wider than ${esc2(name)}. The sold prices above are for ${esc2(name)} alone.`, p.whole ? p.med : void 0);
  const worth = `<h2 id="worth">Free house valuation in ${esc2(name)}</h2>
<p>What is your home in ${esc2(name)} worth? There are two free ways to find out. The <a href="/instant-valuation">instant online estimate</a> takes about a minute and uses sold prices within a quarter of a mile of your home. A <a href="/sell#form">valuation visit</a> gives the figure to rely on before you sell, because we see the condition, the layout and the street itself. Your written valuation follows within 72 hours of our visit.</p>
<p>More on each: ${p.val ? `<a href="${valUrl(p.val)}">house valuation ${county && p.val !== p.slug ? "in " + esc2(TOWN_NAME_OF(index, p.val)) : (county ? "across " : "in ") + esc2(inName)}</a>` : `<a href="${valUrl(par.slug)}">house valuation ${p.inside ? par.county ? "across" : "in" : "in and around"} ${esc2(par.name)}</a>`}. Valuing a home for an estate? Read about <a href="/probate-valuation">probate valuations</a>.</p>`;
  const auction = `<h2 id="auction">Selling at auction in ${esc2(name)}</h2>
<p>For a home that needs work, a tenanted property or a probate sale, an auction gives you a fixed date and a buyer who is committed when bidding ends. Our first online auction is around mid 2027. We value your home for both routes and tell you which suits it. Read about <a href="${auctionUrl(p.auction)}">${auctionWords(p.auction, p.auction === p.slug ? `selling at auction ${county ? "across" : "in"} ${esc2(inName)}` : `selling at auction ${p.inside ? "in" : "in and around"} ${esc2(TOWN_NAME_OF(index, p.auction) || par.name)}`, "selling at auction")}</a>, or <a href="/which-route">answer five questions to see which route fits</a>.</p>`;
  const faq = [
    [`Do you cover ${name}?`, county ? `Yes. We sell homes across ${inName}${tlinks.length ? `, including ${list(tlinks.slice(0, 6).map((t) => t[1]))}` : ""}. A valuation is free and there is no obligation to sell with us.` : `Yes. We sell homes in ${name} and ${p.inside ? `across the rest of ${par.name}` : `across the ${par.name} area`}. A valuation is free and there is no obligation to sell with us.`],
    [`How much are houses in ${name}?`, `Homes in ${name} sold for a middle price of ${gbp2(p.med)} in the 12 months to ${month}, from ${num2(p.n)} sales registered so far with HM Land Registry. ${TYPE_PL[topType.t]}, ${mostWord(types, topType)}, went for a middle price of ${gbp2(topType.med)}.`]
  ];
  if (p.chg != null) faq.push([
    `Are house prices in ${name} going up or down?`,
    (p.chg === 0 ? `The middle sold price is level with the 12 months before, at ${gbp2(p.med)}.` : `The middle sold price is ${p.chg > 0 ? "up" : "down"} ${pctAbs(p.chg)} on the 12 months before: ${gbp2(p.prev)} then, ${gbp2(p.med)} now.`) + (few ? ` With ${num2(p.n)} sales in the year, the figure moves with the mix of homes sold as well as with prices.` : "")
  ]);
  faq.push([`How do I sell my house in ${name}?`, `Book a free valuation visit, and your written valuation follows within 72 hours of our visit. If you go ahead, we take the photos and floor plan, put your home on the major property portals, including Rightmove and Zoopla, arrange viewings and handle the sale through to completion. Our fee is 1.2% including VAT, paid only when the sale completes.`]);
  faq.push([`How much is my house in ${name} worth?`, `Start with our instant online estimate, which uses sold prices within a quarter of a mile of your home and gives a range. For a figure, book a free visit, and we send a written valuation within 72 hours of our visit.`]);
  if (p.top && p.top.length) faq.push([
    `Which is the most expensive street in ${name}?`,
    `Of streets with at least three sales in the last two years, ${p.top[0].s} had the highest middle price, at ${gbp2(p.top[0].med)}.` + (p.top[0].new ? " Most of those sales were brand-new homes." : "")
  ]);
  if (nowSec) faq.push(...marketFaq(live, D).slice(0, 1));
  const local2 = county ? null : localSection({ D, label: multi ? D : name, loc: (opt.loc || {})[D], sectors: (p.sectors || {})[D] || "", flood: opt.flood, wider: !p.whole });
  if (local2) faq.push(...local2.faq);
  faq.push(
    [`Are you an independent estate agent?`, "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise."],
    ["Do you charge anything upfront?", "No. We work on a no sale, no fee basis, and every fee is published before you sign anything."]
  );
  const near = county ? `<h2 id="nearby">Towns in ${esc2(inName)}</h2><div class="rp-ch">` + tlinks.map((t) => `<a href="/estate-agents-${t[0]}">Estate agents in ${esc2(t[1])}</a>`).join("") + (index.towns.some((t) => t.slug === p.slug) ? `<a href="${townUrl(p.slug)}">${esc2(name)} house prices</a><a href="${fastUrl(p.slug)}">Sell my house fast in ${esc2(name)}</a>` : `<a href="/market-reports">House price reports</a>`) + (p.auction_page ? `<a href="${auctionUrl(p.slug)}">Property auctions in ${esc2(name)}</a>` : "") + `<a href="/areas">All the areas we cover</a></div>` : `<h2 id="nearby">Nearby areas</h2><div class="rp-ch">` + (p.near || []).map((n) => `<a href="${placeUrl(n.slug)}">Estate agents in ${esc2(n.name)}</a>`).join("") + (p.agents !== p.slug ? `<a href="/estate-agents-${p.agents}">Estate agents in ${esc2(TOWN_NAME_OF(index, p.agents) || par.name)}</a>` : "") + (p.auction_page ? `<a href="${auctionUrl(p.slug)}">Property auctions in ${esc2(name)}</a>` : "") + (index.towns.some((t) => t.slug === p.slug) ? `<a href="${townUrl(p.slug)}">${esc2(name)} house prices</a><a href="${fastUrl(p.slug)}">Sell my house fast in ${esc2(name)}</a>` : `<a href="${townUrl(par.slug)}">${esc2(par.name)} house prices</a><a href="${fastUrl(par.slug)}">Sell my house fast in ${esc2(par.name)}</a>`) + `</div>`;
  const h1 = p.h1 || `Estate agents in ${p.full}`;
  const title = [h1 + ": free house valuation", `Estate agents in ${name}: free house valuation`, h1 + " | Assured Estates", h1].find((x) => x.length <= 62) || h1;
  const descLead = `Selling a home in ${name}? Homes here sold for a middle price of ${gbp2(p.med)} in the year to ${month}.`;
  const descFull = descLead + " Free written valuation within 72 hours of our visit, no sale no fee.";
  const desc = descFull.length <= 158 ? descFull : clip(descLead + " Free valuation, no sale no fee.", 158);
  const crumbs2 = county || p.agents === p.slug ? [["Home", "/"], ["Areas we cover", "/areas"], [cap1(name), path]] : [["Home", "/"], ["Areas we cover", "/areas"], [TOWN_NAME_OF(index, p.agents) || par.name, `/estate-agents-${p.agents}`], [name, path]];
  const toc = [["sell", "Selling with us"], ["about", `About ${name}`], ["prices", "House prices"]];
  if (streets) toc.push(["streets", "Where homes sell"]);
  if (nowSec) toc.push(["now", "The market right now"]);
  if (local2) toc.push(["local", local2.title]);
  toc.push(["latest", "Latest sales"], ["worth", "Free house valuation"], ["faq", "Questions people ask"]);
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    px: { key: pxKey(par.slug, D), kind: "val", kick: "Estate agency", img: p.photo },
    lede: `We sell homes ${county ? "across" : "in"} ${esc2(inName)} on the open market for 1.2%, no sale no fee (\xA3360 only if you withdraw in the first 12 weeks), with a free written valuation within 72 hours of our visit. Homes here sold for a middle price of ${gbp2(p.med)} in the 12 months to ${month}${p.chg == null ? "" : ", " + pctWords(p.chg) + " the year before"}.${cmp}`,
    meta: metaLine(p.built, p.latest),
    top: tiles(p, month) + `<div class="rp-cta"><a class="btn" href="/sell#form">Book a free valuation</a><a class="btn rp-ghost" href="/instant-valuation">Get an instant estimate</a></div>` + (county ? "" : mapBox(opt.mapKey, `${p.full}, UK`, name)),
    body: sell + netCalc(`${county ? "across" : "in"} ${esc2(inName)}`, p.med) + about + prices + chartSection(p, name) + streets + nowSec + (local2 ? local2.html : "") + recentSection(p, {}, name) + worth + auction + faqHtml(faq) + near + sourceNote(p.built),
    toc,
    cta: [`Selling in ${name}?`, "Start with a free valuation and our recommendation."]
  });
  return { path, title, desc, h1, built: p.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: p.built }) };
}
var placeAuctionUrl = (slug) => "/property-auction-" + slug;
function auctionPlacePage(p, index, base = "https://assuredestates.co.uk", opt = {}) {
  const month = monthOf2(p.latest), name = p.name, path = placeAuctionUrl(p.slug), county = !!p.county;
  const inW = county ? `across ${esc2(name)}` : `in ${esc2(name)}`;
  const types = p.types.filter((x) => x.n > 0);
  const tf = types.filter((x) => x.t === "T" || x.t === "F").reduce((a, x) => a + x.n, 0), tfPct = p.n ? Math.round(tf / p.n * 100) : 0;
  const cheap = (p.low || []).slice(0, 3);
  const flats = types.find((x) => x.t === "F");
  const cta = `<div class="rp-cta"><a class="btn" href="/auctions/appraisal">Book a free appraisal</a><a class="btn rp-ghost" href="/sell-at-auction">How selling at auction works</a></div>`;
  const g = (u, t) => `<a href="/guides/${u}">${t}</a>`;
  const why = `<h2 id="why">Selling at auction ${inW}</h2>
<p>Our auctions are timed and online, so buyers bid from anywhere in England and Wales and you are not limited to people who can get to a saleroom. Buyers do their checks before they bid, so when the countdown ends you have a committed buyer and a fixed timetable. Our first auction is around mid 2027, and you can book a free appraisal now.</p>
<p>${tf ? `Terraced homes and flats made up ${tfPct}% of the ${num2(p.n)} sales ${inW} in the 12 months to ${month}. Smaller homes like these, and anything that needs work, are what auction investors look for most.` : ""}${cheap.length >= 3 ? ` The most affordable streets with regular sales were ${list(cheap.map((x) => `${esc2(x.s)} (${gbp2(x.med)})`))}, which is where cash buyers and landlords often look.` : ""}</p>`;
  const how = AUC_CSS + `<h2 id="how">How it works</h2>
<ul class="rp-pts">
<li><b>Free appraisal.</b> We give you a guide price for auction and a figure for the open market, so you can compare the two routes.</li>
<li><b>Catalogue and legal pack.</b> Your solicitor prepares the legal pack. We list the lot in our online catalogue, market it and show buyers round, usually for four to six weeks.</li>
<li><b>Timed online bidding.</b> Each lot has its own countdown. When it ends, the highest bid above your reserve wins.</li>
<li><b>Traditional or conditional.</b> In a traditional auction contracts exchange when bidding ends and the sale normally completes about 28 days later. In a conditional auction the buyer has 28 days to exchange, which lets buyers with a mortgage take part. ${g("traditional-vs-modern-method-auction", "Traditional or modern method")}.</li>
</ul>`;
  const fees = `<h2 id="cost">What it costs</h2>
<p>Our auction fee is ${AUC_TEXT}.</p>
<div class="rp-fee-w"><div class="rp-fee">
<div><em>Every lot</em><b>${aucG(AUC.entry)}</b><span>Entry fee, paid when your lot is listed. ${AUC_AGENCY}</span></div>
<div><em>Traditional auction</em><b>${AUC_T}</b><span>Of the sale price, minimum ${AUC_TM}, paid only when the property sells.</span></div>
<div><em>Conditional auction</em><b>${AUC_C}</b><span>No commission: you pay the entry fee only.</span></div>
</div></div>
<p>On a home at the ${esc2(name)} middle price of ${gbp2(p.med)}, a traditional auction would cost you ${gbp2(aucT(p.med))} in all, including VAT, and only if it sells. Your solicitor charges separately for handling the sale. ${g("auction-seller-fees-compared", "See how our seller fee compares")}.</p>`;
  const prices = `<h2 id="prices">Sold prices ${inW}</h2>
<p>${esc2(p.covers)}</p>` + typeChart2(types, name) + table(
    `House prices ${county ? "across" : "in"} ${name} by type of home`,
    th("Type") + th("Middle price", "rp-n") + th("Change in a year", "rp-n") + th("Sales", "rp-n"),
    types.map((t) => `<tr><td>${TYPE2[t.t]}</td><td class="rp-n">${gbp2(t.med)}</td>${chgCell(t.chg)}<td class="rp-n">${num2(t.n)}</td></tr>`).join("")
  ) + `<p>Buyers: check what similar homes sold for before you bid, with the <a href="/price-guide">price guide</a>${index.towns.some((t) => t.slug === p.slug) ? ` or the <a href="${townUrl(p.slug)}">${esc2(name)} house price report</a>` : ""}.</p>`;
  const suits = `<h2 id="auction-suits">Which properties suit auction</h2>
<ul class="rp-pts">
<li><b>Homes that need work.</b> Many lenders will not lend on a home without a working kitchen or bathroom, so cash buyers at auction are often the best market.</li>
<li><b>Tenanted homes.</b> Investors buy with the tenant in place. ${g("tenants-in-situ-or-vacant-possession", "Tenants in situ or vacant possession")}.</li>
<li><b>Inherited homes.</b> Executors get a fixed timetable and a committed buyer. Read about <a href="/probate-property-auction">probate property auctions</a>.</li>
<li><b>Land, plots and mixed-use.</b> Property that is hard to value can find its price in open bidding${county || p.slug === "shropshire" ? `, and we also sell <a href="/farms-and-land">farms, land and smallholdings</a>` : ""}.</li>
</ul>
<p>Not every home suits auction. A well-presented family home with mortgage buyers will often sell for more on the open market, through our <a href="${placeUrl(p.slug)}">estate agency ${inW}</a>. ${g("is-auction-right-for-my-property", "Is auction right for your property?")}</p>
<div class="rp-cta"><a class="btn rp-ghost" href="/calculators/auction-or-estate-agent">Calculate which route leaves you more</a></div>`;
  const others = Object.entries(AUCTION_NAMES).filter(([s2]) => s2 !== p.slug && (p.slug === "worcestershire" || p.parent.slug === "worcestershire" ? ["worcester", "kidderminster", "redditch", "bromsgrove", "worcestershire"].includes(s2) : ["shrewsbury", "telford", "shropshire"].includes(s2)));
  const near = `<h2 id="nearby">Auctions nearby</h2><div class="rp-ch">` + others.map(([s2, n]) => `<a href="${placeAuctionUrl(s2)}">Property auctions in ${esc2(n)}</a>`).join("") + `<a href="${placeUrl(p.slug)}">Estate agents ${inW}</a><a href="/auctions/buying-guide">Buying at auction</a><a href="/auctions">All our auctions</a></div>`;
  const faq = [
    [`Do you hold property auctions ${county ? "across" : "in"} ${name}?`, `Yes. Our auctions are timed and online, so you can sell a property ${county ? "anywhere in" : "in"} ${name} and buyers can bid from anywhere in England and Wales. Our first auction is around mid 2027, and appraisals are free now.`],
    [`How much does it cost to sell at auction ${county ? "in" : "in"} ${name}?`, `Our fee is ${AUC_TEXT}. On a ${gbp2(p.med)} sale, the ${name} middle price, a traditional auction costs ${gbp2(aucT(p.med))} in all, paid only if it sells.`],
    [`How long does an auction sale take?`, "Usually eight to ten weeks from instruction to completion: four to six weeks of marketing, exchange when bidding ends, then completion about 28 days later in a traditional auction."],
    [`What do homes sell for ${county ? "across" : "in"} ${name}?`, `Homes ${county ? "across" : "in"} ${name} sold for a middle price of ${gbp2(p.med)} in the 12 months to ${month}, from ${num2(p.n)} sales registered with HM Land Registry.`]
  ];
  if (flats && flats.n >= 10) faq.push([`Can I sell a flat at auction in ${name}?`, `Yes. Flats sold for a middle price of ${gbp2(flats.med)} ${county ? "across" : "in"} ${name} in the 12 months to ${month}. A leasehold flat needs the lease and service charge details in the legal pack, so buyers can bid with confidence.`]);
  const h1 = `Property auctions in ${name}`;
  const title = [h1 + ": sell at online auction", h1 + " | Assured Estates", h1].find((x) => x.length <= 62) || h1;
  const desc = clip(`Sell a property in ${name} at a timed online auction. Free appraisal, a fixed date and a committed buyer. Homes here sold for a middle price of ${gbp2(p.med)}.`, 158);
  const crumbs2 = [["Home", "/"], ["Auctions", "/auctions"], [cap1(name), path]];
  const toc = [["why", "Selling at auction"], ["how", "How it works"], ["cost", "What it costs"], ["prices", "Sold prices"], ["auction-suits", "Which properties suit auction"], ["latest", "Latest sales"], ["faq", "Questions people ask"]];
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    px: { key: pxKey(p.parent.slug, p.districts[0]), kind: "val", kick: "Property auctions &middot; timed online", img: p.photo },
    lede: `Sell a property ${inW} at a timed online auction, with a fixed date and a buyer who is committed when bidding ends. Our first auction is around mid 2027. Homes here sold for a middle price of ${gbp2(p.med)} in the 12 months to ${month}.`,
    meta: [`<b>Updated:</b> ${builtMonth(p.built)}`, `Sales to ${month}`, "First auction around mid 2027"],
    top: tiles(p, month) + cta,
    body: why + how + fees + prices + recentSection(p, {}, name) + suits + faqHtml(faq) + near + sourceNote(p.built),
    toc,
    cta: [`Selling ${inW}?`, "A free appraisal gives you a guide price for auction and a figure for the open market.", "/auctions/appraisal", "Book a free appraisal"]
  });
  return { path, title, desc, h1, built: p.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: p.built }) };
}
var PROBATE_CHECKED = "2026-12-20";
function probatePage(index, base = "https://assuredestates.co.uk") {
  const path = "/probate-valuation", built = PROBATE_CHECKED;
  const steps = `<div class="rp-ways">
<div><em>Step 1</em><b>Tell us about the property</b><span>Send your details with the form on this page. We will know it is about probate, and we call you for the date of death.</span><a href="/sell#form">Ask for a probate valuation</a></div>
<div><em>Step 2</em><b>We visit or video call</b><span>We look at the home as it is, at the property or by video call, and ask about anything that has changed since the date of death.</span><a href="tel:+441218150208">Call 0121 815 0208</a></div>
<div><em>Step 3</em><b>Your figure in writing</b><span>The open market value at the date of death, with the sold prices behind it. Free, with no obligation to sell through us.</span><a href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></div>
</div>`;
  const body = `<h2 id="what">What a probate valuation is</h2>
<p>When someone dies, the people dealing with the estate have to put a value on everything the person owned. For a house or flat, that value is what it would have sold for on the open market on the day the person died. It is not today's value and it is not a cautious guess.</p>
<p>The executors, or the administrators where there is no will, use the figure to report the value of the estate, to apply for the grant of probate and to work out whether any inheritance tax is due.</p>

<h2 id="which">An estate agent's valuation or a RICS valuation?</h2>
<p>Which one you need depends mostly on whether inheritance tax is likely to be due.</p>
<ul class="rp-pts">
<li><b>No inheritance tax is likely.</b> Where the estate is clearly below the tax thresholds, a written valuation from an estate agent is commonly used. Ours is free.</li>
<li><b>Tax is due, or the estate is close to a threshold.</b> HMRC can ask the Valuation Office Agency to check the figure, and if a higher value is agreed there may be more tax and interest to pay. A formal valuation by a RICS registered valuer is the safer choice here. We do not write those reports ourselves, and we can arrange one if you need it.</li>
<li><b>Not sure.</b> Ask the solicitor or probate practitioner dealing with the estate before you choose. The executors are responsible for the figure, so it has to be one they can stand behind.</li>
</ul>

<h2 id="tax">The thresholds in brief</h2>
<p>Most estates pay no inheritance tax. The tax is normally charged at 40% on the part of an estate above \xA3325,000. A further \xA3175,000 can be added when a home is left to children or grandchildren, and anything left to a husband, wife or civil partner is normally exempt. Any tax is due by the end of the sixth month after the person died, and interest is charged after that.</p>
<p class="rp-note">These are the thresholds for England and Wales in ${builtMonth(built)}. There are more rules than this, including for larger estates and unused allowances. This page is general information, not tax or legal advice.</p>

<h2 id="look">What we look at</h2>
<ul class="rp-pts">
<li><b>Sold prices near the home around the date of death.</b> We use sales of similar homes close by, from HM Land Registry, at that time and not today.</li>
<li><b>The condition at that date.</b> A home that needed a new kitchen, a new roof or a full refurbishment is valued as it stood.</li>
<li><b>Anything else a buyer would have weighed up.</b> A short lease on a flat, a sitting tenant, or room to extend or build all change the figure.</li>
</ul>

<h2 id="sold">If the property is then sold</h2>
<p><b>For more than the probate value.</b> Capital gains tax may be due on the increase since the date of death, so speak to the estate's accountant. The inheritance tax form also asks whether the property has been sold, or will be within 12 months of the death, and a sale price well above the probate figure can lead HMRC to question it.</p>
<p><b>For less than the probate value.</b> If the property is sold within four years of the death for less than the probate value, the executors may be able to claim relief so that inheritance tax is worked out on the lower sale price.</p>
<p>This is why a realistic figure matters more than a low one.</p>

<h2 id="selling">Selling a probate house, step by step</h2>
<p>You can put the property on the market and agree a sale before the grant arrives, but the sale cannot complete until it has been issued. GOV.UK says probate usually arrives within 12 weeks of applying, and longer if more information is needed, so the two jobs can run side by side.</p>
<ol><li><b>Make the house safe.</b> Tell the insurer it is empty, turn off or drain the water in winter, and redirect the post. Many policies change or stop once a home has been empty for 30 to 60 days.</li>
<li><b>Get the value at the date of death</b> for the probate application, and today's asking price for the sale. They can be different, and we give you both.</li>
<li><b>Apply for probate.</b> Choose the solicitor for the sale at the same time, so the papers are ready when a buyer is found.</li>
<li><b>Agree the plan with the family.</b> Everyone named as an executor on the grant needs to agree to the sale and sign.</li>
<li><b>Go on the market.</b> We say that the home is a probate sale and where the application has got to, so buyers know what to expect. You do not need to clear the house first.</li>
<li><b>Complete once the grant is issued.</b> The money goes to the estate, and the executors settle any debts before sharing it out.</li></ol>
${table("Open market or auction for a probate house", th("Question") + th("Open market") + th("Auction"), [["Who it suits", "A home in fair condition, where the best price matters most", "A home needing work, or a family that wants a fixed date"], ["When the buyer is committed", "At exchange of contracts, usually some months after the offer", "When bidding ends, in a traditional auction"], ["What you pay us", "1.2%, only when it sells", "See our fees page"], ["Available", "Now", "Our first online auction is around mid 2027"]].map((r) => `<tr><td class="rp-s">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join(""))}
<p>Our guides cover <a href="/guides/probate-sales-steps-for-executors">the steps for executors</a>, <a href="/guides/selling-before-probate-is-granted">selling before probate is granted</a> and <a href="/guides/selling-an-inherited-property">selling an inherited property</a>.</p>
${netCalc("across Staffordshire", (index.towns.find((t) => t.slug === "staffordshire") || {}).med)}
<p>We sell inherited homes on the open market and, for a fixed date and a committed buyer, at auction. Our first online auction is around mid 2027. Read about <a href="/probate-property-auction">probate property auctions</a>, or <a href="/which-route">answer five questions to see which route fits</a>.</p>`;
  const faq = [
    ["How much does a probate valuation cost?", "Ours is free, and there is no obligation to sell through us. A formal valuation by a RICS registered valuer is charged for by the valuer."],
    ["Is an estate agent's valuation accepted for probate?", "For an estate where no inheritance tax is due it is commonly used. Where tax is due, or the estate is close to a threshold, HMRC may check the figure with the Valuation Office Agency, so a valuation by a RICS registered valuer is the safer choice."],
    ["What date is the property valued at?", "The date of death, even if the valuation is carried out months later. We use sold prices from around that date and the condition of the home as it was then."],
    ["Can a property be sold before probate is granted?", "It can be put on the market and a sale agreed, but the sale cannot complete until the grant of probate has been issued."],
    ["How long does it take to sell a probate house?", "Finding a buyer can start straight away. The sale completes once probate has been granted, which GOV.UK says is usually within 12 weeks of applying, and the buyer's legal work is done. Many probate sales take several months from start to finish."],
    ["Do all the executors have to agree to sell?", "The executors named on the grant act together, so in practice all of them need to agree and sign. Ask the estate's solicitor what to do if one of them cannot act."],
    ["When does inheritance tax have to be paid?", "By the end of the sixth month after the person died. Interest is charged after that."],
    ["Which areas do you cover?", "Staffordshire and the Midlands, including Stoke-on-Trent, Birmingham, Wolverhampton, Solihull and Coventry."]
  ];
  const h1 = "Probate valuation and selling a probate house";
  const title = "Probate House Valuation and Sale: Free, in Writing";
  const desc = "A free written probate valuation for executors in Staffordshire and the Midlands, and help selling the house: the steps, the timing and what you would keep.";
  const crumbs2 = [["Home", "/"], ["Sell", "/sell"], ["Probate valuation", path]];
  const near = `<h2 id="nearby">More for executors</h2><div class="rp-ch"><a href="/probate-property-auction">Probate property auctions</a><a href="/guides/inheriting-with-siblings">Inheriting with siblings</a><a href="/guides/cost-of-holding-an-empty-property">The cost of an empty property</a><a href="/instant-valuation">Instant online estimate</a></div>`;
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    lede: "A probate valuation is the open market value of a property on the day its owner died. We give executors that figure in writing, free of charge, across Staffordshire and the Midlands, and we tell you when HMRC is likely to want a RICS valuer instead. If you then decide to sell, we handle the house sale from clearing to completion.",
    meta: [`<b>Updated:</b> ${builtMonth(built)}`, "England and Wales", "Free, no obligation"],
    top: steps,
    body: body + faqHtml(faq) + near + `<p class="rp-note">General information for England and Wales, not legal or tax advice. Inheritance tax thresholds are from GOV.UK and were checked in ${builtMonth(built)}.</p>`,
    toc: [["what", "What it is"], ["which", "Estate agent or RICS valuer"], ["tax", "The thresholds in brief"], ["look", "What we look at"], ["sold", "If the property is sold"], ["selling", "Selling a probate house"], ["faq", "Questions people ask"]],
    cta: ["Need a probate valuation?", "Free and in writing, with our view on the best way to sell."]
  });
  return { path, title, desc: clip(desc, 158), h1, built, main, ld: ld(base, path, crumbs2, faq, { h1, desc: clip(desc, 158), built }) };
}
var AUCTION_NAMES = {
  "birmingham": "Birmingham",
  "burton-upon-trent": "Burton upon Trent",
  "cannock": "Cannock",
  "coventry": "Coventry",
  "dudley": "Dudley",
  "leamington-spa": "Leamington Spa",
  "lichfield": "Lichfield",
  "newcastle-under-lyme": "Newcastle-under-Lyme",
  "nuneaton": "Nuneaton",
  "rugby": "Rugby",
  "solihull": "Solihull",
  "stafford": "Stafford",
  "staffordshire": "Staffordshire",
  "stoke-on-trent": "Stoke-on-Trent",
  "sutton-coldfield": "Sutton Coldfield",
  "tamworth": "Tamworth",
  "walsall": "Walsall",
  "warwickshire": "Warwickshire",
  "west-bromwich": "West Bromwich",
  "wolverhampton": "Wolverhampton",
  "worcester": "Worcester",
  "kidderminster": "Kidderminster",
  "redditch": "Redditch",
  "bromsgrove": "Bromsgrove",
  "worcestershire": "Worcestershire",
  "shrewsbury": "Shrewsbury",
  "telford": "Telford",
  "shropshire": "Shropshire"
};
var SELL_AUCTION_CHECKED = "2026-12-22";
var AUC_CSS = `<style id="rp-auc-css">
.rp .rp-auc-ph{margin:4px 0 16px;height:clamp(190px,27vw,360px);overflow:hidden;background:#E9ECEF}
.rp .rp-auc-ph img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 40%}
.rp-auc-cta{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 6px}
.rp .rp-auc-cta a.btn{flex:1 1 200px;display:flex;align-items:center;justify-content:center;min-height:46px;margin:0;padding:10px 16px;border-radius:0;text-align:center;text-decoration:none;box-sizing:border-box}
.rp .rp-auc-cta .gf-cw{flex:2 1 320px;margin:0!important}
.rp .rp-auc-cta .gf-cw a{border-radius:0}
.rp-tl-s{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.rp-tl-s li{position:relative;margin:0;padding:0}
.rp-tl-s li:not(:last-child)::after{content:"";position:absolute;top:17px;left:44px;right:-12px;height:2px;background:#C9D2DB}
.rp-tl-s i{display:flex;align-items:center;justify-content:center;width:34px;height:34px;margin:0 0 12px;background:#2F4558;color:#fff;font-style:normal;font-weight:700;font-size:15px}
.rp-tl em,.rp-fee em{display:block;font-style:normal;font-size:12px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#56606A}
.rp-tl-s b{display:block;font-size:17px;line-height:1.3;color:#1E2328;margin:3px 0 4px}
.rp-tl span{display:block;font-size:15px;line-height:1.5;color:#3A3D45}
.rp-body p.rp-tl-then{margin:22px 0 10px;font-size:15px;font-weight:600;color:#2F4558}
.rp-tl-f{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0}
.rp-tl-f>div{background:#F6F8FA;border:1px solid #DDE2E7;border-top:3px solid #2F4558;padding:16px 18px}
.rp-tl-f>div+div{border-top-color:#8FA5B7}
.rp-body .rp-tl-f h3{margin:0 0 12px;font-size:18px}
.rp-tl-f ol{list-style:none;margin:0;padding:0}
.rp-tl-f li{position:relative;margin:0;padding:0 0 14px 26px}
.rp-tl-f li:last-child{padding-bottom:0}
.rp-tl-f li::before{content:"";position:absolute;left:0;top:4px;width:12px;height:12px;background:#2F4558}
.rp-tl-f>div+div li::before{background:#8FA5B7}
.rp-tl-f li:not(:last-child)::after{content:"";position:absolute;left:5px;top:18px;bottom:2px;width:2px;background:#C9D2DB}
.rp-tl-f b{display:block;font-size:16px;line-height:1.3;color:#1E2328;margin:2px 0 2px}
.rp-fee{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0}
.rp-fee>div{display:flex;flex-direction:column;background:#fff;border:1px solid #D8DDE2;padding:18px 18px 16px}
.rp .rp-fee b{display:block;font-family:var(--serif,"Gilda Display",Georgia,serif)!important;font-weight:400;font-size:46px;line-height:1.05;letter-spacing:-.02em;color:#2F4558;margin:8px 0 8px}
.rp-fee span{display:block;font-size:14.5px;line-height:1.5;color:#3A3D45}
.rp-body p.rp-fee-n{font-size:14px;color:#56606A;margin:0 0 18px}
.rp-body h3.rp-fee-h{margin:24px 0 2px}
@media(max-width:760px){.rp .rp-auc-ph{margin-bottom:0}.rp-tl-s{grid-template-columns:1fr;gap:0}.rp-tl-s li{padding:0 0 18px 50px;min-height:34px}.rp-tl-s li:last-child{padding-bottom:0}.rp-tl-s i{position:absolute;left:0;top:0;margin:0}
.rp-tl-s li:not(:last-child)::after{top:40px;bottom:4px;left:16px;right:auto;width:2px;height:auto}.rp-tl-s b{margin-top:0}
.rp-tl-f{grid-template-columns:1fr}.rp-fee{grid-template-columns:1fr;gap:10px}.rp-fee>div{display:grid;grid-template-columns:auto 1fr;column-gap:16px;align-items:center;padding:14px 16px}
.rp-fee em{grid-column:1/-1}.rp .rp-fee b{font-size:40px;margin:4px 0 0;min-width:88px}.rp-fee span{font-size:14px}}
.rp-tl,.rp-fee-w{container-type:inline-size}.rp-tl{margin:22px 0 18px}.rp-fee-w{margin:18px 0 8px}
@container (max-width:540px){.rp-tl-s{grid-template-columns:1fr;gap:0}.rp-tl-s li{padding:0 0 18px 50px;min-height:34px}.rp-tl-s li:last-child{padding-bottom:0}.rp-tl-s i{position:absolute;left:0;top:0;margin:0}
.rp-tl-s li:not(:last-child)::after{top:40px;bottom:4px;left:16px;right:auto;width:2px;height:auto}.rp-tl-s b{margin-top:0}}
@container (max-width:640px){.rp-fee{grid-template-columns:1fr;gap:10px}.rp-fee>div{display:grid;grid-template-columns:auto 1fr;column-gap:16px;align-items:center;padding:14px 16px}
.rp-fee em{grid-column:1/-1}.rp .rp-fee b{font-size:40px;margin:4px 0 0;min-width:88px}.rp-fee span{font-size:14px}}
</style>`;
var AUC_PHOTO = "1562235366-71082ae38803";
var aucImg = (w2) => `https://images.unsplash.com/photo-${AUC_PHOTO}?auto=format&amp;fit=crop&amp;w=${w2}&amp;q=70`;
var aucPhoto = () => `<div class="rp-auc-ph"><img src="${aucImg(1400)}" srcset="${[640, 960, 1400, 2e3].map((w2) => aucImg(w2) + " " + w2 + "w").join(", ")}" sizes="(max-width:760px) 100vw, 1104px" alt="A row of red-brick terraced houses" width="1600" height="520" loading="eager" fetchpriority="high" onerror="this.parentNode.remove()"></div>`;
var aucFrame = (o) => frame(o).replace('<div class="layout">', () => AUC_CSS + aucPhoto() + '<div class="layout">');
function sellAuctionPage(index, base = "https://assuredestates.co.uk") {
  const path = "/sell-at-auction", built = SELL_AUCTION_CHECKED;
  const cta = `<div class="rp-auc-cta"><a class="btn" href="/auctions/appraisal">Book a free appraisal</a><p class="gf-cw"><a class="gf-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="gf-wa gf-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></p></div>`;
  const timeline = `<div class="rp-tl"><ol class="rp-tl-s">
<li><i aria-hidden="true">1</i><em>Free</em><b>Appraisal</b><span>We give you a guide price for auction and a figure for the open market, so you can compare.</span></li>
<li><i aria-hidden="true">2</i><em>Four to six weeks</em><b>Catalogue and legal pack</b><span>Your solicitor prepares the legal pack. We list the lot in our online catalogue and show buyers round.</span></li>
<li><i aria-hidden="true">3</i><em>Timed online</em><b>Online bidding</b><span>Each lot has its own countdown. When it ends, the highest bid above your reserve wins.</span></li>
</ol>
<p class="rp-tl-then">Then it depends on the type of auction:</p>
<div class="rp-tl-f">
<div><h3>Traditional auction</h3><ol><li><em>When bidding ends</em><b>Binding</b><span>Contracts exchange there and then, and the buyer pays a deposit.</span></li><li><em>About 28 days later</em><b>Completion</b><span>The sale completes.</span></li></ol></div>
<div><h3>Conditional auction</h3><ol><li><em>When bidding ends</em><b>Reserved for the buyer</b><span>The buyer pays a reservation fee.</span></li><li><em>Within 28 days</em><b>Exchange</b><span>The buyer exchanges contracts. The extra time lets buyers with a mortgage take part.</span></li></ol></div>
</div></div>`;
  const fees = `<div class="rp-fee-w"><div class="rp-fee">
<div><em>Every lot</em><b>${aucG(AUC.entry)}</b><span>Entry fee, paid when your lot is listed. ${AUC_AGENCY}</span></div>
<div><em>Traditional auction</em><b>${AUC_T}</b><span>Of the sale price, minimum ${AUC_TM}, paid only when the property sells.</span></div>
<div><em>Conditional auction</em><b>${AUC_C}</b><span>No commission: you pay the entry fee only. The buyer pays a reservation fee of 3.6% (minimum \xA36,000).</span></div>
</div></div><p class="rp-fee-n">All our fees include VAT.</p>
<h3 class="rp-fee-h">What you would pay</h3>` + table(
    "What a seller pays at auction, including VAT",
    th("Sale price") + th("Traditional", "rp-n") + th("Conditional", "rp-n"),
    [1e5, 15e4, 25e4].map((v) => `<tr><td>${gbp2(v)}</td><td class="rp-n rp-p">${gbp2(aucT(v))}</td><td class="rp-n rp-p">${gbp2(aucC(v))}</td></tr>`).join("")
  );
  const g = (u, t) => `<a href="/guides/${u}">${t}</a>`;
  const body = `<h2 id="how">How selling at auction works</h2>
<p>Our auctions are timed and online. Buyers do their checks before they bid, so when the countdown ends you have a committed buyer and a fixed timetable.</p>
${timeline}
<ul class="rp-pts">
<li><b>Guide price and reserve.</b> The guide shows buyers where bidding may start. The reserve is the lowest figure you will accept, agreed with you and kept private. ${g("guide-price-vs-reserve-price", "Guide price and reserve price explained")}.</li>
<li><b>The legal pack.</b> Title, searches and the special conditions of sale, ready before marketing starts so buyers can bid with confidence. Your solicitor prepares it, and the buyer repays its cost when the lot sells. ${g("what-is-in-an-auction-legal-pack", "What goes in an auction legal pack")}.</li>
<li><b>Two ways to run the sale.</b> A conditional auction is sometimes called the modern method. We recommend traditional or conditional for your property, and the choice is yours. ${g("traditional-vs-modern-method-auction", "Traditional or modern method")}.</li>
<li><b>Offers before and after.</b> Good offers can come in before the auction, and a lot that does not sell can still be sold straight afterwards. ${g("pre-auction-offers-and-unsold-lots", "Pre-auction offers and unsold lots")}.</li>
</ul>

<h2 id="cost">What it costs to sell at auction</h2>
<p>Our auction fee is ${AUC_TEXT}.</p>
${fees}
<p>The seller fee is only due when the property sells. The entry fee is paid when your lot is listed and covers marketing, photos and the floor plan. An EPC, if you need one, is \xA3115. Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells. Your solicitor charges separately for handling the sale. We publish every fee before you sign. ${g("auction-seller-fees-compared", "See how our seller fee compares with other auction houses")}, or ${g("auction-buyer-fees-compared", "what buyers pay")}.</p>

<h2 id="auction-suits">Which properties suit auction</h2>
<ul class="rp-pts">
<li><b>Homes that need work.</b> Many mortgage lenders will not lend on a property without a working kitchen or bathroom, so cash buyers and investors at auction are often the best market.</li>
<li><b>Tenanted homes.</b> Investors buy with the tenant in place. ${g("tenants-in-situ-or-vacant-possession", "Tenants in situ or vacant possession")}.</li>
<li><b>Inherited homes.</b> Executors get a fixed timetable and a committed buyer. Read about <a href="/probate-property-auction">probate property auctions</a> and ${g("selling-before-probate-is-granted", "selling before probate is granted")}.</li>
<li><b>Unusual property.</b> Land, plots, mixed-use and homes that are hard to value can find their price in open bidding.</li>
</ul>
<p>Not every home suits auction. A well-presented family home with mortgage buyers will often sell for more on the open market. ${g("is-auction-right-for-my-property", "Is auction right for your property?")}, or try the <a href="/calculators/auction-or-estate-agent">auction or estate agent calculator</a>.</p>

<h2 id="auction-guides">Our guides to selling at auction</h2>
<div class="rp-ch">${g("auction-basics", "Auction basics")}${g("tips-for-a-successful-auction-sale", "Tips for a successful sale")}${g("what-happens-on-auction-day", "What happens on auction day")}${g("property-auctions-stoke-on-trent", "Auctions in Stoke-on-Trent")}${g("selling-at-auction-solihull", "Selling at auction in Solihull")}</div>

<h2 id="auction-near">Selling at auction near you</h2>
<p>We sell across Staffordshire and the Midlands. Our first auction is around mid 2027.</p>
<div class="rp-ch">` + Object.entries(AUCTION_NAMES).map(([slug, name]) => `<a href="/property-auction-${slug}">${esc2(name)}</a>`).join("") + `</div>`;
  const faq = [
    ["How long does it take to sell a house at auction?", "Usually eight to ten weeks from instruction to money in the bank: four to six weeks of marketing, exchange when the auction ends, and completion normally 28 days later."],
    ["What does it cost to sell at auction with Assured Estates?", `Our fee is ${AUC_TEXT}. The seller fee is due only when the property sells. The entry fee covers marketing, photos and the floor plan. An EPC, if you need one, is \xA3115. Your solicitor prepares the legal pack, and the buyer repays its cost when the lot sells. ${AUC_AGENCY} Your solicitor charges separately for handling the sale.`],
    ["What is a reserve price?", "The lowest price you will accept, agreed with us before the auction and kept private. If bidding does not reach it, the property is not sold."],
    ["Can I sell before the auction?", "Yes. If a buyer makes a strong offer before the auction and you accept it, the sale can go ahead on auction terms."],
    ["When is your first auction?", "Our first auction is around mid 2027. You can book a free appraisal now."]
  ];
  const h1 = "Selling a property at auction";
  const title = "Selling a Property at Auction: How It Works and Costs";
  const desc = "How selling a house at auction works in Staffordshire and the Midlands: guide and reserve prices, the legal pack, our fee and which homes suit auction.";
  const crumbs2 = [["Home", "/"], ["Auctions", "/auctions"], ["Selling at auction", path]];
  const main = aucFrame({
    index,
    crumbs: crumbs2,
    h1,
    lede: "Auction gives you a fixed date and a buyer who is committed when the bidding ends. This page covers how it works, what it costs and which properties suit it, with links to each of our auction guides.",
    meta: [`<b>Updated:</b> ${builtMonth(built)}`, `${aucG(AUC.entry)} entry, then ${AUC.t}%, or 0% conditional`, "First auction around mid 2027"],
    top: cta,
    body: body + faqHtml(faq),
    toc: [["how", "How it works"], ["cost", "What it costs"], ["auction-suits", "Which properties suit auction"], ["auction-guides", "Our auction guides"], ["auction-near", "Near you"], ["faq", "Questions people ask"]],
    noGo: true,
    next: { cards: [
      ["/auctions/appraisal", "Free appraisal", "Get a guide price for auction and the open market", "1689867373120-355ce130d485"],
      ["/calculators/auction-or-estate-agent", "Calculator", "Auction or estate agent: which leaves you more?", "1632301819487-d4677ed93fe2"],
      ["/which-route", "Five questions", "Estate agency or auction: which suits you?", "1762523454393-517bd0d99729"]
    ] },
    cta: ["Thinking of selling at auction?", "A free appraisal gives you a guide price for auction and a figure for the open market.", "/auctions/appraisal", "Book a free appraisal"]
  });
  return { path, title, desc: clip(desc, 158), h1, built, main, ld: ld(base, path, crumbs2, faq, { h1, desc: clip(desc, 158), built }) };
}
var HUB_CSS = `<style id="rp-hub-css">
.rp-tw{padding:20px 20px 14px}
.rp .rp-tw p.rp-vs{margin:-6px 0 14px;font-size:13.5px;line-height:1.5;color:#56606A}
.rp-tw-r{display:grid;grid-template-columns:172px minmax(0,1fr) 72px;align-items:center;gap:12px;padding:4px 0;font-size:14.5px;line-height:1.25;color:#1E2328}
.rp-tw-r>span:first-child{font-weight:600}
.rp-tw-r>b{text-align:right;font-variant-numeric:tabular-nums;font-weight:600;white-space:nowrap}
.rp-tw .rp-ht{height:16px;background:#EEF1F4}.rp-tw .rp-ht i{background:#2F4558;border-radius:0}
.rp-ps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:16px 0 14px}
.rp-ps a{position:relative;display:block;aspect-ratio:4/3;overflow:hidden;background:#2F4558;color:#fff!important;text-decoration:none!important}
.rp-ps img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;transition:transform .25s}
.rp-ps a:hover img{transform:scale(1.04)}
.rp-ps a:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(22,26,30,0) 40%,rgba(22,26,30,.82))}
.rp-ps span{position:absolute;left:14px;right:12px;bottom:11px;z-index:1;font-size:13.5px;line-height:1.35;text-shadow:0 1px 3px rgba(0,0,0,.45)}
.rp-ps b{display:block;font-family:var(--serif,"Gilda Display",Georgia,serif)!important;font-weight:400;font-size:21px;line-height:1.15;margin:0 0 2px}
.rp-tc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:12px 0 10px}
.rp-tc{display:flex;flex-direction:column;padding:13px 15px 12px;background:#fff;border:1px solid #D8DDE2;color:#1E2328!important;text-decoration:none!important;transition:border-color .15s,background .15s}
.rp-tc:hover{border-color:#2F4558;background:#F6F8FA}
.rp-tc b{font-size:15.5px;font-weight:600;line-height:1.3}
.rp-tc em{font-style:normal;font-family:var(--serif,"Gilda Display",Georgia,serif)!important;font-size:25px;line-height:1.15;margin:6px 0 3px}
.rp-tc span{font-size:13.5px;line-height:1.4;color:#56606A}
.rp-tc i{font-style:normal;font-weight:700}
.rp-body h3.rp-tc-h{margin:22px 0 2px;font-size:17px}
@media(max-width:760px){.rp-tw{padding:16px 12px 10px}.rp-tw-r{grid-template-columns:112px minmax(0,1fr) auto;gap:8px;padding:6px 0;font-size:13.5px}.rp-ps{grid-template-columns:1fr 1fr}.rp-ps b{font-size:18px}.rp-ps span{left:11px;bottom:9px;font-size:12.5px}.rp-tc-g{grid-template-columns:1fr 1fr;gap:8px}.rp-tc{padding:11px 12px 10px}.rp-tc b{font-size:14.5px}.rp-tc em{font-size:22px}.rp-tc span{font-size:12.5px}}
@media(max-width:360px){.rp-ps b{font-size:15px}.rp-tc{padding:11px 10px 10px}.rp-tc b{font-size:13px}.rp-tw-r{grid-template-columns:106px minmax(0,1fr) auto;font-size:12.5px}}
</style>`;
var chgWords = (c) => c == null ? "" : c === 0 ? "No change in a year" : `<i class="${pctCls(c)}">${pctSigned(c)}</i> in a year`;
var tilePic = (ph) => {
  const u = (w2) => `https://images.unsplash.com/photo-${ph[0]}?w=${w2}&amp;q=70&amp;auto=format&amp;fit=crop`;
  return `<img src="${u(400)}" srcset="${u(400)} 400w, ${u(600)} 600w" sizes="(max-width:760px) 46vw, 230px" alt="${esc2(ph[1])}" width="400" height="300" loading="lazy" style="object-position:${ph[2]}" onerror="this.remove()">`;
};
function townChart2(towns, month) {
  if (CHARTS_V2) return townChart(towns, month);
  const rows = towns.filter((t) => !t.county && t.med).sort((a, b) => b.med - a.med || a.name.localeCompare(b.name));
  if (rows.length < 2) return "";
  const max = rows[0].med;
  return `<figure class="rp-viz rp-tw"><figcaption>Middle sold price by town</figcaption><p class="rp-vs">Homes sold in the 12 months to ${month}, highest first.</p>` + rows.map((t) => `<div class="rp-tw-r"><span>${esc2(t.name)}</span><span class="rp-ht"><i style="width:${Math.max(3, Math.round(t.med / max * 100))}%"></i></span><b>${gbp2(t.med)}</b></div>`).join("") + `</figure>`;
}
var townCard = (t) => `<a class="rp-tc" href="${townUrl(t.slug)}"><b>${esc2(t.name)}</b><em>${gbp2(t.med)}</em><span>${chgWords(t.chg)}${t.chg != null ? "<br>" : ""}${num2(t.n)} sales</span></a>`;
function hubPage(index, base = "https://assuredestates.co.uk") {
  const month = monthOf2(index.latest), path = "/market-reports";
  const towns = index.towns.slice().sort((a, b) => a.name.localeCompare(b.name));
  const ds = index.districts;
  const big = ds.filter((d) => d.n >= 100);
  const dear = ds.slice().sort((a, b) => b.med - a.med)[0], cheap = ds.slice().sort((a, b) => a.med - b.med)[0];
  const riser = big.filter((d) => d.chg != null).sort((a, b) => b.chg - a.chg)[0];
  const townName = Object.fromEntries(index.towns.map((t) => [t.slug, t.name]));
  const totalSales = ds.reduce((s, d) => s + d.n, 0);
  const tiles2 = towns.filter((t) => !t.county && TOWN_PHOTO[t.slug]).sort((a, b) => b.n - a.n).slice(0, 6);
  const photoStrip = tiles2.length === 6 ? `<div class="rp-ps">` + tiles2.map((t) => `<a href="${townUrl(t.slug)}">${tilePic(TOWN_PHOTO[t.slug])}<span><b>${esc2(t.name)}</b>${gbp2(t.med)}</span></a>`).join("") + `</div>` : "";
  const counties = towns.filter((t) => t.county);
  const groups = towns.map((t) => {
    const mine = ds.filter((d) => d.town === t.slug).sort(dSort);
    if (!mine.length) return "";
    return `<div class="rp-grp" data-g><h3 id="pc-${t.slug}"><a href="${townUrl(t.slug)}">${esc2(t.name)}</a></h3><div class="rp-ch">` + mine.map((d) => `<a href="${distUrl(d.d)}" data-k="${esc2((d.d + " " + d.name + " " + t.name).toLowerCase())}">${d.d} <small>${esc2(d.name)} \xB7 ${gbp2(d.med)}</small></a>`).join("") + `</div></div>`;
  }).join("");
  const h1 = "House price reports for Staffordshire and the Midlands";
  const title = "House price reports: Staffordshire and the Midlands";
  const desc = clip(`Free house price reports for ${towns.length} towns and counties and ${ds.length} postcodes across Staffordshire and the Midlands, rebuilt monthly from HM Land Registry sold prices.`, 158);
  const crumbs2 = [["Home", "/"], ["Market reports", path]];
  const faq = [
    ["Where do the figures come from?", "Every report is built from HM Land Registry's Price Paid Data, the official record of what each home in England and Wales sold for. We count standard sales of houses and flats at full market value."],
    ["How often are the reports updated?", "Once a month, a few days after HM Land Registry publishes its monthly update. Sales take a few weeks to a few months to reach the register, so the latest months rise as more are added."],
    ["Why do you show the middle price and not the average?", "The middle (median) price is the one in the middle when all sales are lined up. A handful of very expensive or very cheap sales can drag a simple average a long way, but they barely move the middle price, so it is a fairer picture of a typical home."],
    ["Can I see what homes on my own street sold for?", "Yes. Each postcode report lists every street with at least three sales in the last two years, and our free price guide shows the latest individual sales for a postcode."]
  ];
  const body = HUB_CSS + `<h2 id="prices">House prices by town</h2>
<p>What the middle home sold for in each town we cover, from HM Land Registry's record of every sale.</p>` + townChart2(towns, month) + `<h2 id="towns">Town and county reports</h2>
<p>The middle price of homes sold in the 12 months to ${month}, and how it compares with the 12 months before. Tap a place for its full report: prices by postcode, by type of home and by street.</p>` + photoStrip + `<div class="rp-tc-g">${towns.filter((t) => !t.county).map(townCard).join("")}</div>` + (counties.length ? `<h3 class="rp-tc-h">Counties</h3><div class="rp-tc-g">${counties.map(townCard).join("")}</div>` : "") + `<h2 id="all-postcodes">All postcode reports</h2>
<p>${ds.length} postcode reports, each with sold prices street by street. Across them, ${dear.d} (${esc2(dear.name)}, ${esc2(townName[dear.town])}) has the highest middle price at ${gbp2(dear.med)} and ${cheap.d} (${esc2(cheap.name)}, ${esc2(townName[cheap.town])}) the lowest at ${gbp2(cheap.med)}.` + (riser && riser.chg > 0 ? ` Of the busier postcodes, ${riser.d} (${esc2(riser.name)}) rose fastest, ${pctWords(riser.chg)} the year before.` : "") + `</p>
<p>Each postcode is listed under the town or county report it appears in. Some sit just outside the town itself, and that report lists them as postcodes around it.</p>
<label class="rp-find"><span>Find a postcode or place</span><input type="search" data-rp-find="rp-pcs" placeholder="For example ST4 or Kings Heath" autocomplete="off"></label>
<div id="rp-pcs">${groups}</div>
<p id="rp-pcs-none" hidden>No report matches that yet. <a href="/price-guide">Search sold prices for any postcode</a> instead.</p>
<h2 id="how">How we build these reports</h2>
<p>We take every sale HM Land Registry has recorded in our area since January 2024, ${num2(totalSales)} of them in the latest 12 months alone, and work out the middle price for each town, postcode and street. A postcode gets its own report when at least 20 homes sold there in the last 12 months, and a street is listed when it has at least three sales in two years.</p>
<p>The reports show what homes have sold for, which is the best starting point for pricing, but they cannot see condition, size or extensions. For a figure for your own home, <a href="/instant-valuation">get an instant online valuation</a> or <a href="/sell#form">ask for a free written valuation</a>.</p>` + faqHtml(faq) + sourceNote(index.built);
  const main = frame({
    index,
    crumbs: crumbs2,
    h1,
    lede: `What homes really sold for across Staffordshire and the Midlands, from HM Land Registry's record of every sale. ${towns.length} town and county reports and ${ds.length} postcode reports, free to read and rebuilt every month.`,
    meta: metaLine(index.built, index.latest),
    top: `<div class="rp-cta"><a class="btn" href="/instant-valuation">What is my home worth?</a><a class="btn rp-ghost" href="/price-guide">Check your own street</a></div>`,
    body,
    toc: [["prices", "House prices by town"], ["towns", "Town and county reports"], ["all-postcodes", "All postcode reports"], ["how", "How we build these reports"], ["faq", "Questions people ask"]],
    cta: ["Thinking of selling?", "Start with a free valuation and our recommendation."]
  });
  return { path, title, desc, h1, built: index.built, main, ld: ld(base, path, crumbs2, faq, { h1, desc, built: index.built }) };
}
function stopPage(ok) {
  const ask = ok === "ask", mail = '<a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>';
  const h1 = ask ? "Stop the follow-up email?" : ok ? "You will not get the follow-up email" : "That link did not work";
  const main = `<div class="wrap rp">${CSS2}<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/instant-valuation">Instant valuation</a></div>
<div class="layout"><article><h1>${h1}</h1>
<p class="lede">${ask ? "Press the button and we will take your email address off the list for the one-week follow-up." : ok ? "We have taken your email address off the list for the one-week follow-up, and we will not add it again. You do not need to do anything else." : `The unsubscribe link was incomplete, perhaps cut short by your email program. Reply to the email, or write to ${mail}, and we will stop it by hand.`}</p>
${ask ? '<form method="post" style="margin:18px 0"><button class="btn" type="submit" style="min-height:44px">Unsubscribe</button></form><p>If you would rather keep it, close this page and nothing changes.</p>' : ok ? `<p>If you ask us for another instant valuation in future, the copy you request will still be emailed to you. To have your details removed altogether, write to ${mail}.</p>` : ""}
${ask ? "" : '<div class="rp-cta"><a class="btn" href="/">Back to the home page</a><a class="btn rp-ghost" href="/privacy">Privacy notice</a></div>'}
</article></div></div>`;
  return { path: "", title: (ask ? "Unsubscribe" : ok ? "Unsubscribed" : "Unsubscribe link not recognised") + " | Assured Estates", desc: "", h1, main, noindex: true, status: ask || ok ? 200 : 400 };
}
function notFoundPage() {
  const main = `<div class="wrap rp">${CSS2}<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/market-reports">Market reports</a></div>
<div class="layout"><article><h1>We do not have a report for that place yet</h1>
<p class="lede">We publish house price reports for towns and postcodes across Staffordshire and the Midlands.</p>
<div class="rp-cta"><a class="btn" href="/market-reports">See all market reports</a><a class="btn rp-ghost" href="/price-guide">Search sold prices by postcode</a></div>
</article></div></div>`;
  return { path: "", title: "Report not found", desc: "", h1: "We do not have a report for that place yet", main, noindex: true, status: 404 };
}
var STREET_MIN = 10;
function sitemapXml(index, base = "https://assuredestates.co.uk", streets = {}, thin = {}) {
  const added = index.added || {}, at = (k) => added[k] && added[k] > index.built ? added[k] : index.built;
  const urls = [
    ["/market-reports", index.built],
    ...index.towns.map((t) => [townUrl(t.slug), at("t:" + t.slug)]),
    ...index.districts.map((d) => [distUrl(d.d), at("d:" + d.d)]),
    ...index.towns.map((t) => [valUrl(t.slug), at("t:" + t.slug)]),
    ...index.towns.map((t) => [fastUrl(t.slug), at("t:" + t.slug)]),
    ...index.towns.filter((t) => t.slug !== "solihull").map((t) => [feesUrl(t.slug), at("t:" + t.slug)]),
    ...(index.places || []).map((x) => [placeUrl(x.slug), at("p:" + x.slug)]),
    ...(index.places || []).filter((x) => x.ap).map((x) => [placeAuctionUrl(x.slug), at("p:" + x.slug)]),
    ["/probate-valuation", index.built],
    ["/sell-at-auction", "2026-12-21"],
    [TYPE_ROOT, "2026-12-26"],
    ...["bungalows", "period-and-listed-homes", "new-build-resales", "mixed-use-and-flats-above-shops", "short-lease-flats"].map((x) => [TYPE_ROOT + "/" + x, "2026-12-26"]),
    ["/how-we-write-our-guides", EDITORIAL_CHECKED],
    ["/site-map", index.built],
    ...index.towns.filter((t) => CASH_TOWNS.has(t.slug)).map((t) => [cashUrl(t.slug), at("t:" + t.slug) > "2026-12-21" ? at("t:" + t.slug) : "2026-12-21"]),
    ...index.towns.filter((t) => LIST_TOWNS.has(t.slug)).map((t) => [listUrl(t.slug), at("t:" + t.slug) > "2026-12-21" ? at("t:" + t.slug) : "2026-12-21"]),
    ...Object.keys(streets).flatMap((d) => streets[d].filter((u) => !(thin[d] || []).includes(u)).map((u) => [streetUrl(d.toLowerCase() + "/" + u), at("d:" + d)]))
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
` + urls.filter(([u]) => !Object.hasOwn(MERGED, u)).map(([u, m]) => `<url><loc>${base}${u}</loc><lastmod>${m}</lastmod></url>`).join("\n") + `
</urlset>
`;
}
function merge(shell2, page2, base = "https://assuredestates.co.uk") {
  const a = shell2.indexOf("<main"), z = shell2.indexOf("</main>");
  if (a < 0 || z < a) throw new Error("shell has no main");
  let head3 = shell2.slice(0, a), tail = shell2.slice(z + 7);
  head3 = head3.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc2(page2.title)}</title>`);
  head3 = head3.replace(/<meta[^>]+(?:name="description"|property="og:(?:title|description|url|type)"|name="robots")[^>]*>\s*/g, "");
  head3 = head3.replace(/<link[^>]+rel="canonical"[^>]*>\s*/g, "");
  const strip = (h) => h.replace(/<script[^>]+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/g, "");
  head3 = strip(head3);
  tail = strip(tail);
  const canon = base + page2.path;
  const add3 = (page2.noindex ? `<meta name="robots" content="noindex">
` : `<link rel="canonical" href="${esc2(canon)}">
<meta name="description" content="${esc2(page2.desc)}">
<meta property="og:title" content="${esc2(page2.title)}">
<meta property="og:description" content="${esc2(page2.desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc2(canon)}">
`) + (page2.ld ? `<script type="application/ld+json">${JSON.stringify(page2.ld).replace(/</g, "\\u003c")}<\/script>
` : "");
  if (!head3.includes("</head>")) throw new Error("shell has no head");
  head3 = head3.replace("</head>", () => add3 + "</head>");
  const card = formSmallPrint(formCard(shell2.slice(a, z)));
  const main = card ? page2.main.replace('<aside class="side">', '<aside class="side gf-side">').replace(/<div class="box" data-rp-form>[\s\S]*?<\/div>/, () => card) : page2.main;
  tail = tail.replace(/<template id="px-feed">[\s\S]*?<\/template>/, "");
  const skipTag = /<a\b[^>]*\bclass="po2-skip"[^>]*>/.exec(head3), skipTo = skipTag ? /\bhref="#([A-Za-z][\w-]*)"/.exec(skipTag[0]) : null;
  return head3 + `<main${skipTo ? ` tabindex="-1" id="${skipTo[1]}"` : ""}>${mergedLinks(pxFill(main, pxFeedOf(shell2)))}</main>` + tail;
}
var FORM_SMALL = 'We use these details to arrange your valuation and contact you about it. See our <a href="/privacy">privacy notice</a>.';
var FORM_SMALL_OTHER = 'We use these details to contact you about your enquiry. See our <a href="/privacy">privacy notice</a>.';
function formSmallPrint(card) {
  if (!card) return card;
  const seller = /data-v="seller"/.test(card) || !/data-v="/.test(card);
  return card.replace(/<small([^>]*)>([\s\S]*?)<\/small>/g, (m, attrs, inner) => /never\s+share/i.test(inner) ? `<small${attrs}>${seller ? FORM_SMALL : FORM_SMALL_OTHER}</small>` : m);
}
function formCard(mainHtml) {
  const s = mainHtml.indexOf('<div class="box gf-card"');
  if (s < 0) return "";
  const f = mainHtml.indexOf("</form>", s), e = f < 0 ? -1 : mainHtml.indexOf("</div>", f);
  if (e < 0 || e - s > 8e3) return "";
  const card = mainHtml.slice(s, e + 6);
  return card.includes('id="gf-form"') && !/<script|<style|<aside|<main/i.test(card) ? card : "";
}
var TYPE_ROOT = "/sell-by-property-type";
var tyUrl = (slug) => TYPE_ROOT + (slug ? "/" + slug : "");
var tyG = (u, t) => `<a href="/guides/${u}">${t}</a>`;
var TY_LIST = [
  ["bungalows", "Bungalows", "Who buys bungalows, how to price one and what to have ready."],
  ["period-and-listed-homes", "Period and listed homes", "Consents, surveys and selling an older home's character."],
  ["new-build-resales", "Homes bought new", "Selling a home a few years after you bought it from the builder."],
  ["mixed-use-and-flats-above-shops", "Mixed-use and flats above shops", "A shop or office with a home above or behind it."],
  ["short-lease-flats", "Short lease flats", "Selling a flat with fewer than about 80 years left on the lease."]
];
var tyRows = (tt, f, keep2) => tt.towns.filter((t) => !t.county && keep2(t)).sort((a, b) => b.n - a.n).slice(0, 12).map(f).join("");
function tyFrame(o, tt) {
  const month = monthOf2(tt.latest);
  return frame({
    index: { towns: [], districts: [] },
    crumbs: o.crumbs,
    h1: o.h1,
    noGo: true,
    px: { key: "mix", kind: "val", kick: "Estate agency &middot; selling guide", img: false },
    lede: o.lede,
    meta: [`<b>Updated:</b> ${builtMonth(tt.built)}`, `Sales to ${month}`, "Source: HM Land Registry"],
    top: `<div class="rp-cta"><a class="btn" href="/sell#form">Book a free valuation</a><a class="btn rp-ghost" href="/instant-valuation">Get an instant estimate</a></div>`,
    body: o.body + faqHtml(o.faq) + `<h2 id="more">Selling other kinds of property</h2><div class="rp-ch">` + TY_LIST.filter((x) => tyUrl(x[0]) !== o.path).map((x) => `<a href="${tyUrl(x[0])}">${esc2(x[1])}</a>`).join("") + `<a href="${TYPE_ROOT}">All property types</a><a href="/fees">Our fees</a></div>` + sourceNote(tt.built),
    toc: o.toc.concat([["faq", "Questions people ask"]]),
    cta: [o.cta || "Thinking of selling?", "Start with a free valuation and our recommendation."]
  });
}
var tyPage = (o, tt, base) => {
  const desc = clip(o.desc, 158), crumbs2 = o.crumbs;
  return { path: o.path, title: o.title, desc, h1: o.h1, built: tt.built, main: tyFrame(o, tt), ld: ld(base, o.path, crumbs2, o.faq, { h1: o.h1, desc, built: tt.built }) };
};
function typePage(slug, tt, base = "https://assuredestates.co.uk") {
  const month = monthOf2(tt.latest), crumbs2 = [["Home", "/"], ["Selling", "/sell"], ["By property type", TYPE_ROOT]];
  if (!slug) {
    const body = `<h2 id="types">Choose your kind of property</h2>
<p>Most homes sell the same way: a valuation, good photos and a floor plan, the major property portals, viewings and a sale handled through to completion. Some kinds of property need more: different buyers, extra paperwork or a different route to market. These pages cover those.</p>
<ul class="rp-pts">` + TY_LIST.map((x) => `<li><b><a href="${tyUrl(x[0])}">${esc2(x[1])}</a>.</b> ${esc2(x[2])}</li>`).join("") + `</ul>
<h2 id="also">Our other guides by kind of property</h2>
<ul class="rp-pts">
<li><b>Flats and HMOs.</b> ${tyG("selling-a-house-flat-or-hmo", "Selling a house, flat or HMO")} and ${tyG("leasehold-flats-extra-checks", "the extra checks on a leasehold flat")}.</li>
<li><b>Homes with tenants.</b> ${tyG("tenants-in-situ-or-vacant-possession", "Tenants in situ or vacant possession")}.</li>
<li><b>Homes that need work.</b> ${tyG("selling-a-property-that-needs-refurbishment", "Selling a property that needs refurbishment")} and ${tyG("selling-a-house-with-structural-problems", "selling a house with structural problems")}.</li>
<li><b>Inherited homes.</b> ${tyG("probate-sales-steps-for-executors", "Probate sales: steps for executors")}.</li>
<li><b>Land and development sites.</b> ${tyG("selling-land-without-planning", "Selling land without planning")}, ${tyG("selling-a-development-site-with-planning", "selling a site with planning")} and <a href="/farms-and-land">farms, land and smallholdings</a>.</li>
<li><b>Commercial property.</b> <a href="/commercial">Selling commercial property with us</a>.</li>
</ul>`;
    const faq = [
      ["Do you sell every kind of home?", "We sell houses, flats, bungalows, period homes, homes bought new, mixed-use property, land and commercial property across Staffordshire and the Midlands. Our lettings service is opening soon."],
      ["Is auction better for unusual property?", "Sometimes. Auction suits property that is hard to value or hard to mortgage, such as a home that needs work, a short lease flat or a mixed-use building. We value for both routes and tell you which suits it."],
      ["Does the fee change with the kind of property?", "Our fee for homes is 1.2% of the sale price including VAT, no sale no fee. Commercial property has its own published fee. See our fees page."]
    ];
    return tyPage({
      path: TYPE_ROOT,
      h1: "Selling by property type",
      title: "Selling by Property Type: Bungalows, Listed, New-Build",
      crumbs: crumbs2.slice(0, 2).concat([["By property type", TYPE_ROOT]]),
      desc: "How to sell a bungalow, a period or listed home, a home bought new, a mixed-use building or a short lease flat: buyers, paperwork and the best route.",
      lede: "Some property needs a different approach: other buyers, extra paperwork or a different route to market. Pick your kind of property for what to get ready and how we would sell it.",
      body,
      faq,
      toc: [["types", "Kinds of property"], ["also", "Our other guides"]]
    }, tt, base);
  }
  const me = TY_LIST.find((x) => x[0] === slug);
  if (!me) return null;
  const path = tyUrl(slug), cr = crumbs2.concat([[me[1], path]]);
  if (slug === "bungalows") {
    const body = `<h2 id="buyers">Who buys bungalows</h2>
<p>Bungalows are in short supply because few have been built for decades, and demand comes from several kinds of buyer at once:</p>
<ul class="rp-pts">
<li><b>Downsizers</b> who want everything on one level, a manageable garden and parking at the door.</li>
<li><b>People planning ahead</b> for mobility, who value level access, wide doorways and a ground-floor bathroom.</li>
<li><b>Families and builders</b> who see a large plot or a roof space with room to extend, subject to planning or permitted development rights.</li>
</ul>
<h2 id="price">How a bungalow is priced</h2>
<p>HM Land Registry records a bungalow as detached, semi-detached or terraced, not as a bungalow, so area averages do not single them out. We value a bungalow against other bungalows that have sold nearby, which we find street by street, then adjust for the plot, the condition and any room to extend. That is one reason a visit matters more than an online estimate for a bungalow.</p>
<p>For context, detached homes of every kind sold for these middle prices in the 12 months to ${month}:</p>` + table(
      "Middle price of detached homes by town",
      th("Town") + th("Detached middle price", "rp-n") + th("Detached sales", "rp-n"),
      tyRows(tt, (t) => `<tr><td><a href="/house-prices/${t.slug}">${esc2(t.name)}</a></td><td class="rp-n">${gbp2(t.det_med)}</td><td class="rp-n">${num2(t.det_n)}</td></tr>`, (t) => t.det_n >= 30)
    ) + `
<h2 id="ready">What to have ready</h2>
<ul class="rp-pts">
<li><b>Any extension or loft paperwork:</b> planning permission or a lawful development certificate, and building regulations sign-off.</li>
<li><b>Adaptations:</b> details and guarantees for a stairlift, wet room, ramps or a level-access shower. Some buyers will want them kept; others will want them removed, so say which can stay.</li>
<li><b>Boundaries and the plot:</b> a large garden is a selling point, so know where the boundaries are and whether any part is unregistered.</li>
</ul>
<h2 id="market">How we market a bungalow</h2>
<p>We lead with the things these buyers search for: single-storey living, the plot, parking and any room to extend. A floor plan matters even more than usual, because buyers want to see how every room connects. We put the home on the major property portals and accompany viewings, or you can show buyers round yourself.</p>`;
    const faq = [
      ["Do bungalows sell for more than houses?", "Not always. A bungalow usually has less floor space than a house on the same plot, but short supply and demand from downsizers often mean it sells for more per square foot. The plot and room to extend make a big difference."],
      ["Should I sell my bungalow at auction?", "Usually not, unless it needs a lot of work. A bungalow in reasonable condition tends to attract plenty of mortgage and cash buyers on the open market."],
      ["Can I find bungalow sold prices?", "Not from HM Land Registry alone, because it does not record bungalows as a separate type. We find bungalow sales by checking the homes behind the figures, and show you the ones we used in your written valuation."]
    ];
    return tyPage({
      path,
      h1: "Selling a bungalow",
      title: "Selling a Bungalow: Buyers, Pricing and What to Prepare",
      crumbs: cr,
      desc: "How to sell a bungalow in Staffordshire and the Midlands: who buys them, how they are priced against nearby sales and what paperwork to have ready.",
      lede: "Bungalows are in short supply and wanted by downsizers, people planning ahead and families who see room to extend. Here is how to price and sell one well.",
      body,
      faq,
      toc: [["buyers", "Who buys bungalows"], ["price", "How they are priced"], ["ready", "What to have ready"], ["market", "How we market one"]],
      cta: "Selling a bungalow?"
    }, tt, base);
  }
  if (slug === "period-and-listed-homes") {
    const body = `<h2 id="listed">Is your home listed?</h2>
<p>A listed building is on the National Heritage List for England. Listing covers the whole building, inside and out, and often outbuildings and boundary walls too. You can check any address free on <a href="https://historicengland.org.uk/listing/the-list/" rel="noopener">Historic England's list</a>. A home can also be in a conservation area, which limits some changes without the building itself being listed; your council's website shows the boundaries.</p>
<h2 id="consent">Consents buyers will ask for</h2>
<p>Most changes to a listed building, including many inside, need listed building consent from the council. Carrying out works without it is a criminal offence, and the liability can pass to the next owner, so a buyer's solicitor will ask for consents for any alterations. Gather them before you go on the market:</p>
<ul class="rp-pts">
<li>listed building consent and planning permission for extensions, new windows, removed walls or a new kitchen or bathroom that changed the fabric;</li>
<li>building regulations sign-off where it applied;</li>
<li>any guarantees for damp, timber or roof work, and what was used (lime mortar and breathable paints matter to buyers of older homes).</li>
</ul>
<p>If something was done without consent, talk to your solicitor early. It is usually better to know before a buyer's survey finds it.</p>
<h2 id="survey">Surveys and mortgages</h2>
<p>Buyers of older homes are usually advised to get a RICS Level 3 survey (a building survey), which takes longer and goes deeper than a standard report. Most lenders lend on listed homes, though some want extra detail, and specialist insurance can cost more. Being ready with the paperwork keeps those steps from slowing the sale.</p>
<h2 id="market">How we market a period home</h2>
<p>Character sells: original features, ceiling heights, fireplaces, windows and the history of the house. We photograph for those, write up what is genuinely special and say plainly what the listing means for a buyer. Buyers searching for period homes filter for them on the portals, so the listing has to name the age and features clearly.</p>`;
    const faq = [
      ["Does being listed lower the value?", "Not necessarily. Many buyers want a listed or period home and pay for the character. The limits on alterations and higher upkeep put some buyers off, so the right marketing matters more than the listing itself."],
      ["What if work was done without listed building consent?", "Tell your solicitor early. The council can require work to be put right, and the liability can pass to the next owner, so buyers will ask. Options include applying for consent for the work after the event; your solicitor and the council's conservation officer can advise."],
      ["Do I need a special survey to sell?", "No, the buyer arranges their survey. Buyers of older homes are usually advised to get a RICS Level 3 building survey, so expect detailed questions afterwards and have your paperwork ready."]
    ];
    return tyPage({
      path,
      h1: "Selling a period or listed home",
      title: "Selling a Listed or Period Home: Consents and Surveys",
      crumbs: cr,
      desc: "Selling a listed or period home: checking if it is listed, the consents buyers ask for, surveys and mortgages, and how to market an older home's character.",
      lede: "Older homes have buyers who want exactly what they offer, and solicitors who will ask about every alteration. Here is what to gather before you sell a period or listed home.",
      body,
      faq,
      toc: [["listed", "Is it listed?"], ["consent", "Consents buyers ask for"], ["survey", "Surveys and mortgages"], ["market", "How we market one"]],
      cta: "Selling an older home?"
    }, tt, base);
  }
  if (slug === "new-build-resales") {
    const rows = tyRows(tt, (t) => `<tr><td><a href="/house-prices/${t.slug}">${esc2(t.name)}</a></td><td class="rp-n">${gbp2(t.new_house_med)}</td><td class="rp-n">${gbp2(t.resale_house_med)}</td><td class="rp-n">${num2(t.new_n)}</td></tr>`, (t) => t.new_n >= 15 && t.new_house_med && t.resale_house_med);
    const body = `<h2 id="premium">The new-build premium</h2>
<p>A brand-new home usually costs more than a similar older one, because buyers pay for being first, for the warranty and for builders' incentives. When you sell a few years later, your home is compared with other second-hand homes and with the new ones still being built nearby, so the premium you paid may not all come back. We value against both.</p>` + (rows ? `<p>Middle prices of brand-new and second-hand houses (not flats) registered in the 12 months to ${month}, where at least 15 new houses were registered:</p>` + table("New and second-hand house prices by town", th("Town") + th("New houses", "rp-n") + th("Second-hand houses", "rp-n") + th("New sales", "rp-n"), rows) + `<p class="rp-note">New homes are often registered with HM Land Registry months after they are sold, and the mix of homes on new estates differs from older streets, so treat the gap as a guide, not a rule.</p>` : "") + `
<h2 id="ready">What to have ready</h2>
<ul class="rp-pts">
<li><b>The warranty.</b> Most new homes come with a ten-year structural warranty, such as NHBC Buildmark, and what is left of it passes to your buyer. Have the certificate and policy number to hand.</li>
<li><b>Estate charges.</b> Many new estates have a management company that charges for roads, play areas or green spaces that the council has not adopted. Buyers and their lenders will want the latest bill and the company's details.</li>
<li><b>Leasehold houses and ground rent.</b> If your house is leasehold, find your lease and any ground rent terms. Rising ground rents can put lenders off, so check early with your solicitor.</li>
<li><b>Snagging and the builder's paperwork.</b> Completion certificates, any outstanding snags and the building control sign-off.</li>
</ul>
<h2 id="compete">Competing with the builder</h2>
<p>If the builder is still selling on your estate, buyers will compare. Your advantages are real: no wait for completion, a finished garden, an established street and often a lower price than the show home. We make those points in the marketing and price so buyers can see the difference.</p>`;
    const faq = [
      ["Will I get back what I paid for my new-build?", "Not always in the first few years, because the price of a brand-new home includes a premium for being new. Prices in the area since you bought matter too. A valuation compares your home with second-hand and new homes nearby."],
      ["Does the new-build warranty pass to the buyer?", "Yes. Structural warranties such as NHBC Buildmark usually last ten years from completion and pass to each new owner for the time that is left."],
      ["What are estate charges?", "Fees paid to a management company for shared areas on an estate, such as roads or green spaces that the council has not adopted. Buyers will ask for the latest bill, so have it ready."]
    ];
    return tyPage({
      path,
      h1: "Selling a home you bought new",
      title: "Selling a New-Build Home: Premium, Warranty, Charges",
      crumbs: cr,
      desc: "Selling a home you bought from the builder: the new-build premium, passing on the warranty, estate charges, leasehold houses and competing with the show home.",
      lede: "Selling a few years after buying from the builder brings its own questions: the premium you paid, the warranty, estate charges and the show home down the road.",
      body,
      faq,
      toc: [["premium", "The new-build premium"], ["ready", "What to have ready"], ["compete", "Competing with the builder"]],
      cta: "Selling a home you bought new?"
    }, tt, base);
  }
  if (slug === "mixed-use-and-flats-above-shops") {
    const body = `<h2 id="what">What counts as mixed-use</h2>
<p>A mixed-use property has a commercial part and a home in the same building or on the same title: a shop with a flat above, a pub with living quarters, an office with a house behind it. They are common on high streets and parades across the Midlands, and they sell to a different set of buyers from either homes or shops alone.</p>
<h2 id="buyers">Who buys them</h2>
<ul class="rp-pts">
<li><b>Investors</b> who want two incomes from one building, often with the shop and the flat let separately.</li>
<li><b>Owner-occupiers</b> who want to run a business and live on site.</li>
<li><b>Developers</b> who see a chance to convert or add flats, subject to planning.</li>
</ul>
<p>Many buyers need a commercial mortgage rather than a home loan, and some buy with cash, which is one reason mixed-use property often does well at <a href="/sell-at-auction">auction</a>.</p>
<h2 id="ready">What to have ready</h2>
<ul class="rp-pts">
<li><b>Leases and tenancies</b> for the shop and the flat, with the rent, the term and any arrears.</li>
<li><b>Business rates and council tax:</b> the commercial part pays business rates and the flat pays council tax.</li>
<li><b>Planning and use class</b> for the commercial part, and any permissions for the flat.</li>
<li><b>Safety certificates</b> for the flat (gas, electrics, EPC) and an EPC for the commercial part.</li>
</ul>
<h2 id="tax">Stamp duty for the buyer</h2>
<p>In England, a buyer of a mixed-use property normally pays Stamp Duty Land Tax at the non-residential rates, which are lower than residential rates at most prices. That can make mixed-use property attractive to buyers; their solicitor will confirm what applies. See <a href="https://www.gov.uk/stamp-duty-land-tax/nonresidential-and-mixed-rates" rel="noopener">GOV.UK on non-residential and mixed rates</a>.</p>
<h2 id="route">Agency or auction</h2>
<p>We sell mixed-use property both ways. On the open market it goes on the commercial and residential portals; at auction it reaches investors and cash buyers with a fixed date. We value for both and recommend one. See how we sell <a href="/commercial">commercial property</a>.</p>`;
    const faq = [
      ["Can I get a normal mortgage on a flat above a shop?", "Some lenders will lend on a flat above a shop with a residential mortgage, but many will not, especially above a takeaway or pub. A whole mixed-use building usually needs a commercial mortgage. That narrows the buyers, which is why cash buyers and auction matter here."],
      ["What stamp duty does a buyer pay on mixed-use property?", "In England a mixed-use purchase is normally charged at the non-residential rates of Stamp Duty Land Tax. The buyer's solicitor confirms what applies."],
      ["Do you charge the commercial fee or the home fee?", "It depends on the property, and we tell you before you sign. Our fees are published on our fees page."]
    ];
    return tyPage({
      path,
      h1: "Selling a mixed-use property or a flat above a shop",
      title: "Selling Mixed-Use Property and Flats Above Shops",
      crumbs: cr,
      desc: "How to sell a shop with a flat above, a pub with living quarters or another mixed-use building: buyers, paperwork, stamp duty and auction or agency.",
      lede: "A shop with a flat above, a pub with living quarters or an office with a house behind it sells to investors and owner-occupiers, often with a commercial mortgage or cash.",
      body,
      faq,
      toc: [["what", "What counts as mixed-use"], ["buyers", "Who buys them"], ["ready", "What to have ready"], ["tax", "Stamp duty for the buyer"], ["route", "Agency or auction"]],
      cta: "Selling a mixed-use property?"
    }, tt, base);
  }
  if (slug === "short-lease-flats") {
    const rows = tyRows(tt, (t) => `<tr><td><a href="/house-prices/${t.slug}">${esc2(t.name)}</a></td><td class="rp-n">${gbp2(t.flat_med)}</td><td class="rp-n">${num2(t.flat_n)}</td><td class="rp-n">${Math.round(t.flat_lease_n / t.flat_n * 100)}%</td></tr>`, (t) => t.flat_n >= 40);
    const body = `<h2 id="why">Why the lease length matters</h2>
<p>A leasehold flat is owned for a fixed number of years. As the years left fall, the flat becomes harder to sell and worth less. Two points matter most:</p>
<ul class="rp-pts">
<li><b>Mortgage lenders</b> usually want a set number of years left on the lease when the loan ends, so many will not lend on a short lease. Fewer mortgage buyers means fewer buyers.</li>
<li><b>About 80 years</b> is a common turning point: below it, extending the lease has historically cost noticeably more.</li>
</ul>` + (rows ? `<p>Almost every flat sold in our area is leasehold. Flats sold in the 12 months to ${month}:</p>` + table("Flat prices and leasehold share by town", th("Town") + th("Middle price of flats", "rp-n") + th("Flats sold", "rp-n") + th("Leasehold", "rp-n"), rows) : "") + `
<h2 id="options">Your options</h2>
<ul class="rp-pts">
<li><b>Extend before you sell.</b> If you have owned the flat for at least two years, you can usually ask the freeholder for a lease extension. It costs money and takes time, but it widens the market to mortgage buyers.</li>
<li><b>Start the extension and pass it on.</b> Your solicitor can serve the formal notice and pass the benefit of it to your buyer when you sell, so the buyer finishes the extension.</li>
<li><b>Sell as it is.</b> To a cash buyer or investor, often at <a href="/sell-at-auction">auction</a>, priced for the short lease.</li>
</ul>
<p>The rules on lease extensions are changing under the Leasehold and Freehold Reform Act 2024 as its parts come into force, so check <a href="https://www.gov.uk/leasehold-property/extending-changing-or-ending-a-lease" rel="noopener">GOV.UK</a> or a specialist solicitor for what applies today, and see the free advice at <a href="https://www.lease-advice.org/" rel="noopener">The Leasehold Advisory Service</a>.</p>
<h2 id="ready">What to have ready</h2>
<ul class="rp-pts">
<li>the lease, with the start date and the number of years granted;</li>
<li>the latest service charge and ground rent bills, and any planned major works;</li>
<li>the managing agent's details, because the buyer's solicitor will need a leasehold information pack from them;</li>
<li>any building safety information for the block.</li>
</ul>
<p>More in our guide to ${tyG("leasehold-flats-extra-checks", "the extra checks on a leasehold flat")}.</p>`;
    const faq = [
      ["How many years left is a short lease?", "There is no fixed line, but below about 80 years extending gets dearer, and many lenders will not lend once the years left drop well below that. Check your lease for the start date and the term to work out the years left."],
      ["Can I sell a flat with a short lease?", "Yes. You can extend first, start the extension and pass it to the buyer, or sell as it is to a cash buyer, often at auction. We value for each route."],
      ["Who pays for a lease extension?", "The leaseholder who applies pays the premium to the freeholder and both sides' reasonable legal and valuation costs under the current rules. The Leasehold and Freehold Reform Act 2024 changes some of this as it comes into force, so check what applies today."]
    ];
    return tyPage({
      path,
      h1: "Selling a short lease flat",
      title: "Selling a Short Lease Flat: Extend First or Sell As It Is",
      crumbs: cr,
      desc: "Selling a flat with a short lease: why the years left matter, extending before you sell, passing the extension to the buyer, or selling as it is at auction.",
      lede: "A flat with fewer than about 80 years left on the lease is harder to mortgage and worth less. Here are your three options and what to have ready.",
      body,
      faq,
      toc: [["why", "Why the lease matters"], ["options", "Your options"], ["ready", "What to have ready"]],
      cta: "Selling a leasehold flat?"
    }, tt, base);
  }
  return null;
}
function siteMapPage(urls, index, base = "https://assuredestates.co.uk") {
  const names = new Map([...index.towns.map((t) => [t.slug, t.name]), ...(index.places || []).map((x) => [x.slug, x.name])]);
  const cap3 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const words = (slug) => names.get(slug) || slug.split("-").map((w2, i) => i && /^(on|upon|under|in|and|the|of|a|to|for|or|vs|at|with)$/.test(w2) ? w2 : cap3(w2)).join(" ");
  const sent = (slug) => cap3(slug.replace(/-/g, " ")).replace(/\b(uk|hmo|hmos|epc|aml|id|isa|sdlt|cgt)\b/gi, (m) => m.toUpperCase());
  const G = [["Main pages", []], ["Estate agents by area", []], ["Auctions", []], ["Auctions by area", []], ["Guides", []], ["House prices and valuations", []], ["Sell fast, fees and selling options by town", []], ["Lettings and landlords", []], ["Developers, commercial and land", []], ["News and research", []], ["Local data", []], ["Policies", []]];
  const put = (i, href, t) => G[i][1].push([href, t]);
  const POL = /* @__PURE__ */ new Set(["/privacy", "/cookies", "/terms", "/legal", "/terms-of-business", "/auction-terms", "/anti-harassment", "/complaints", "/vulnerable-customers", "/anti-money-laundering", "/acceptable-use", "/accessibility", "/bidder-code-of-conduct"]);
  const seen = /* @__PURE__ */ new Set();
  for (const u of urls) {
    if (seen.has(u) || u === "/site-map") continue;
    seen.add(u);
    let m;
    if (/^\/house-prices\/[a-z]{1,2}\d/.test(u)) continue;
    if (POL.has(u)) put(11, u, sent(u.slice(1)));
    else if (m = /^\/estate-agents-(.+)$/.exec(u)) put(1, u, "Estate agents in " + words(m[1]));
    else if (m = /^\/property-auction-(.+)$/.exec(u)) put(3, u, "Property auctions in " + words(m[1]));
    else if (/^\/(auctions|auction-|sell-at-auction|probate-property-auction|traditional-or-conditional)/.test(u)) put(2, u, u === "/auctions" ? "Auctions" : sent(u.slice(1).replace(/\//g, " ")));
    else if (m = /^\/guides\/(.+)$/.exec(u)) put(4, u, sent(m[1]));
    else if (u === "/guides" || u === "/guides/") put(4, "/guides/", "All guides");
    else if (m = /^\/house-prices\/(.+)$/.exec(u)) put(5, u, words(m[1]) + " house prices");
    else if (m = /^\/house-valuation-(.+)$/.exec(u)) put(5, u, "House valuation in " + words(m[1]));
    else if (/^\/(market-reports|price-guide|instant-valuation|probate-valuation|book-a-valuation|sold)/.test(u)) put(5, u, sent(u.slice(1).replace(/\//g, " ")));
    else if (m = /^\/(sell-my-house-fast|estate-agent-fees|cash-house-buyers|list-my-house)-(.+)$/.exec(u)) put(6, u, sent(m[1]) + " in " + words(m[2]));
    else if (/^\/lettings/.test(u) || u === "/landlords-and-investors") put(7, u, u === "/lettings" ? "Lettings" : sent(u.replace(/^\/lettings\/(guides\/)?/, "").replace(/^\//, "")));
    else if (/^\/(developers|off-plan|commercial|farms-and-land|how-we-market-commercial|properties\/commercial|consultancy)/.test(u)) put(8, u, sent(u.slice(1).replace(/\//g, " ")));
    else if (/^\/news/.test(u)) put(9, u, u === "/news" ? "News and research" : sent(u.slice(6) || "news"));
    else if (/^\/local-data/.test(u)) put(10, u, u === "/local-data" ? "Local area facts" : sent(u.slice(12)));
    else if (/^\/sell-by-property-type/.test(u)) put(4, u, u === TYPE_ROOT ? "Selling by property type" : "Selling: " + sent(u.slice(TYPE_ROOT.length + 1)).toLowerCase());
    else put(0, u, u === "/" ? "Home" : sent(u.slice(1).replace(/\//g, " ")));
  }
  const body = G.filter(([, a]) => a.length).map(([h, a], i) => {
    const id = "g" + i, big = a.length > 40;
    a.sort((x, y) => x[0] === "/" ? -1 : y[0] === "/" ? 1 : x[1].localeCompare(y[1]));
    const ul = `<ul class="rp-sm">${a.map(([href, t]) => `<li><a href="${esc2(href)}">${esc2(t)}</a></li>`).join("")}</ul>`;
    return big ? `<details class="rp-fold"><summary><h2 id="${id}">${esc2(h)} (${a.length})</h2></summary>${ul}</details>` : `<h2 id="${id}">${esc2(h)}</h2>${ul}`;
  }).join("") + `<p>Street and postcode house price reports are listed on the <a href="/market-reports">market reports</a> page.</p>
<style>.rp ul.rp-sm{columns:2 280px;column-gap:32px;margin:0 0 24px;padding:0 0 0 18px}.rp ul.rp-sm li{break-inside:avoid;margin:0 0 6px}</style>`;
  const path = "/site-map", h1 = "Site map", desc = "Every page on the Assured Estates website in one place: estate agency and auction pages by area, guides, house prices, lettings, news and policies.";
  const crumbs2 = [["Home", "/"], ["Site map", path]];
  const main = `<div class="wrap rp">${CSS2}${crumbsHtml(crumbs2)}<div class="layout"><article><h1>${h1}</h1><p class="lede">Every page on our website, grouped by what it covers.</p><div class="rp-body">${body}</div></article></div></div>`;
  return { path, title: "Site map | Assured Estates", desc, h1, built: index.built, main, ld: ld(base, path, crumbs2, null, { h1, desc, built: index.built }) };
}
var EDITORIAL_CHECKED = "2026-12-26";
function editorialPage(base = "https://assuredestates.co.uk") {
  const path = "/how-we-write-our-guides", h1 = "How we write and check our guides", built = EDITORIAL_CHECKED;
  const body = `<h2 id="who">Who writes them</h2>
<p>Our guides, area pages and house price reports are prepared by the Assured Estates team: an independent estate agency and online auction house for Staffordshire and the Midlands, owned and run by its founders. Between us we have over 50 years of experience in property, development and development finance, and we are backed by chartered surveyor expertise (MRICS). <a href="/about">Read about us</a>.</p>
<h2 id="sources">Where the facts come from</h2>
<p>We use official and primary sources, and link to them where it helps:</p>
<ul class="rp-pts">
<li><b>Sold prices:</b> HM Land Registry Price Paid Data, refreshed every month. Figures are middle prices (medians) of standard sales.</li>
<li><b>Rules, tax and the law:</b> GOV.UK and legislation.gov.uk, HMRC, the Leasehold Advisory Service and the Property Ombudsman's guidance.</li>
<li><b>Local facts:</b> the Office for National Statistics and Census, Ofsted and the Department for Education, police.uk, the Environment Agency, Ofcom and the Bank of England.</li>
<li><b>Market listings:</b> live asking prices and listings data from PropertyData, labelled as such.</li>
</ul>
<h2 id="dates">Dates and updates</h2>
<p>Every report shows when it was updated and the month its sales run to. Guides that depend on tax thresholds or rules carry the date they were checked, and we check them again when the rules change, for example at a Budget or when a new law comes into force.</p>
<h2 id="rules">What we will not do</h2>
<ul class="rp-pts">
<li>We do not publish figures we cannot source, or round them to make a point.</li>
<li>We do not claim sales we have not made, or use other agents' photos or descriptions.</li>
<li>We do not name or criticise other agents in our guides.</li>
<li>We say when something is our opinion, and when a page is general information rather than legal, tax or financial advice.</li>
</ul>
<h2 id="fix">Spotted a mistake?</h2>
<p>Tell us at <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a> or on <a href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp</a>. We check every report and correct the page if we got it wrong.</p>`;
  const desc = "How Assured Estates writes and checks its property guides and house price reports: who prepares them, the official sources we use, dates, and corrections.";
  const crumbs2 = [["Home", "/"], ["About us", "/about"], ["How we write our guides", path]];
  const main = `<div class="wrap rp">${CSS2}${crumbsHtml(crumbs2)}<div class="layout"><article><h1>${h1}</h1><p class="lede">Where our figures come from, how we keep pages up to date, and what to do if you spot a mistake.</p><div class="meta"><span><b>Updated:</b> ${builtMonth(built)}</span></div><div class="rp-body">${body}</div></article></div></div>`;
  const g = ld(base, path, crumbs2, null, { h1, desc, built });
  g["@graph"][1]["@type"] = "AboutPage";
  return { path, title: "How We Write and Check Our Guides | Assured Estates", desc, h1, built, main, ld: g };
}

// src/market.js
var API = "https://api.propertydata.co.uk/";
var DAY = 86400;
var FRESH_DAYS = 30;
var KEEP_DAYS = 58;
var COST = 5;
var mem = { snap: null, at: 0, busy: /* @__PURE__ */ new Set() };
var median = (a) => {
  if (!a.length) return null;
  const s = a.slice().sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};
var numOf = (v) => {
  const n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : null;
};
function listings(text) {
  const out = [];
  const re = /"price":(\d+)[^{}]*?"bedrooms":(null|\d+),"type":"([a-z_]*)","days_on_market":(null|\d+),"sstc":(\d)/g;
  let m;
  while (m = re.exec(text)) out.push({ p: +m[1], b: m[2] === "null" ? null : +m[2], dom: m[4] === "null" ? null : +m[4], sstc: m[5] === "1" });
  const want = +(/"points_analysed":(\d+)/.exec(text) || [])[1] || 0;
  if (out.length >= want * 0.9) return out;
  try {
    const raw = (JSON.parse(text).data || {}).raw_data || [];
    return raw.map((r) => ({ p: +r.price, b: r.bedrooms == null ? null : +r.bedrooms, dom: r.days_on_market == null ? null : +r.days_on_market, sstc: !!+r.sstc }));
  } catch (e) {
    return out;
  }
}
function lettings(text) {
  const out = [];
  const re = /"price":(\d+)[^{}]*?"bedrooms":(null|\d+)/g;
  let m;
  while (m = re.exec(text)) out.push({ w: +m[1], b: m[2] === "null" ? null : +m[2] });
  return out;
}
var perMonth = (w2) => Math.round(w2 * 52 / 12 / 5) * 5;
function rentFields(rentsText) {
  const o = { rv: 1 };
  if (!/"status":"success"/.test(rentsText || "")) return o;
  const ls = lettings(rentsText).filter((l) => l.w >= 40 && l.w <= 2500);
  if (ls.length < 10) return o;
  o.rt = perMonth(median(ls.map((l) => l.w)));
  o.rn = ls.length;
  o.rb = [1, 2, 3, 4].map((b) => {
    const g = ls.filter((l) => b === 4 ? l.b >= 4 : l.b === b);
    return g.length >= 5 ? [b, perMonth(median(g.map((l) => l.w))), g.length] : null;
  }).filter(Boolean);
  return o;
}
function summarise({ pricesText, demand, sqfHead, yields, rentsText }, nowSec) {
  const s = { t: nowSec };
  if (rentsText != null) Object.assign(s, rentFields(rentsText));
  const ls = listings(pricesText || "").filter((l) => l.p >= 2e4);
  if (ls.length >= 10) {
    s.ask = median(ls.map((l) => l.p));
    s.an = ls.length;
    const open = ls.filter((l) => !l.sstc && l.dom != null);
    if (open.length >= 10) s.dom = median(open.map((l) => l.dom));
    s.beds = [1, 2, 3, 4].map((b) => {
      const g = ls.filter((l) => b === 4 ? l.b >= 4 : l.b === b);
      return g.length >= 5 ? [b, median(g.map((l) => l.p)), g.length] : null;
    }).filter(Boolean);
  }
  if (demand && demand.status === "success") {
    const fs = numOf(demand.total_for_sale), so = numOf(demand.total_sstc);
    if (fs != null) s.fs = fs;
    if (so != null) s.so = so;
    const sp = numOf(demand.sstc_percentage);
    if (sp != null) s.sp = sp;
    const spm = numOf(demand.average_sales_per_month);
    if (spm != null) s.spm = spm;
    const moi = numOf(demand.months_of_inventory);
    if (moi != null) s.moi = moi;
    const dr = /^(Seller|Balanced|Buyer)/.exec(demand.demand_rating || "");
    if (dr) s.dr = { Seller: "S", Balanced: "E", Buyer: "B" }[dr[1]];
  }
  if (sqfHead && /"status":"success"/.test(sqfHead)) {
    const avg = /"average":(\d+)/.exec(sqfHead), rng = /"70pc_range":\[(\d+),(\d+)\]/.exec(sqfHead), n = /"points_analysed":(\d+)/.exec(sqfHead), age2 = /"max_age":(\d+)/.exec(sqfHead);
    if (avg && n && +n[1] >= 10) {
      s.sqf = +avg[1];
      s.sqn = +n[1];
      if (rng) {
        s.sql = +rng[1];
        s.sqh = +rng[2];
      }
      if (age2) s.sqm = +age2[1];
    }
  }
  const ll = yields && yields.status === "success" && yields.data && yields.data.long_let;
  if (ll) {
    const y = numOf(ll.gross_yield), n = numOf(ll.points_analysed);
    if (y != null && y > 0 && y < 25 && (n == null || n >= 10)) {
      s.y = y;
      if (n != null) s.yn = n;
    }
  }
  return s;
}
var usable = (s) => !!s && !s.err && (s.fs != null || s.ask != null || s.sqf != null);
var ageDays = (s, nowSec) => (nowSec - (s.t || 0)) / DAY;
var show = (s, nowSec) => usable(s) && ageDays(s, nowSec) < KEEP_DAYS ? s : null;
var needsRents = (s) => usable(s) && s.rv == null;
var due = (s, nowSec) => !s || ageDays(s, nowSec) >= (s.err ? 7 : FRESH_DAYS) || needsRents(s);
var ready = (env) => !!(env && env.PD && env.PROPERTYDATA_KEY);
async function snapshot(env) {
  if (!env || !env.PD) return null;
  if (mem.snap && Date.now() - mem.at < 12e4) return mem.snap;
  try {
    const v = await env.PD.get("all", "json");
    mem.snap = v && v.d ? v : { d: {} };
    mem.at = Date.now();
  } catch (e) {
    console.log("pd snapshot fail", String(e));
    if (!mem.snap) return null;
  }
  return mem.snap;
}
async function head2(res, max = 6e3) {
  if (!res.body) return (await res.text()).slice(0, max);
  const r = res.body.getReader(), dec = new TextDecoder();
  let s = "";
  while (s.length < max) {
    const { done, value } = await r.read();
    if (done) break;
    s += dec.decode(value, { stream: true });
  }
  try {
    await r.cancel();
  } catch (e) {
  }
  return s;
}
async function call(env, endpoint, D, signal) {
  const u = new URL((env.PD_API || API) + endpoint);
  u.searchParams.set("postcode", D);
  return fetch(u, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" }, signal });
}
var cap = (env, name, dflt) => {
  const n = parseInt(env[name], 10);
  return Number.isFinite(n) && n >= 0 ? n : dflt;
};
async function refresh(env, D, nowSec = Math.floor(Date.now() / 1e3)) {
  if (!ready(env) || !/^[A-Z]{1,2}\d{1,2}[A-Z]?$/.test(D) || mem.busy.has(D)) return null;
  mem.busy.add(D);
  try {
    const iso = new Date(nowSec * 1e3).toISOString(), kDay = "use:" + iso.slice(0, 10), kMon = "use:" + iso.slice(0, 7);
    const [gate, usedDay, usedMon] = await Promise.all([env.PD.get("gate"), env.PD.get(kDay), env.PD.get(kMon)]);
    const nDay = parseInt(usedDay, 10) || 0, nMon = parseInt(usedMon, 10) || 0;
    if (gate) return null;
    const old = (await snapshot(env) || { d: {} }).d[D];
    const topUp = needsRents(old) && ageDays(old, nowSec) < FRESH_DAYS;
    const cost = topUp ? 1 : COST;
    if (nDay + cost > cap(env, "PD_DAILY_CREDITS", 240) || nMon + cost > cap(env, "PD_MONTHLY_CREDITS", 1250)) {
      console.log("pd ceiling reached", nDay, nMon);
      return null;
    }
    await env.PD.put("gate", D, { expirationTtl: 60 });
    const signal = AbortSignal.timeout(8e3);
    const got = await Promise.allSettled(topUp ? [call(env, "rents", D, signal)] : [call(env, "prices", D, signal), call(env, "demand", D, signal), call(env, "sold-prices-per-sqf", D, signal), call(env, "yields", D, signal), call(env, "rents", D, signal)]);
    const res = got.map((g) => g.status === "fulfilled" ? g.value : null);
    const spent = res.filter((r) => r && (r.ok || r.status === 404)).length;
    if (spent) {
      await env.PD.put(kDay, String(nDay + spent), { expirationTtl: 3 * DAY });
      await env.PD.put(kMon, String(nMon + spent), { expirationTtl: 70 * DAY });
    }
    if (res.some((r) => r && (r.status === 429 || r.status === 403))) console.log("pd limited", res.map((r) => r ? r.status : 0).join(","));
    const text = async (r) => {
      try {
        return r && r.ok ? await r.text() : "";
      } catch (e) {
        return "";
      }
    };
    const json5 = async (r) => {
      try {
        return r && r.ok ? await r.json() : null;
      } catch (e) {
        return null;
      }
    };
    let s;
    if (topUp) {
      if (!res[0] || !(res[0].ok || res[0].status === 404)) return null;
      s = { ...old, ...rentFields(await text(res[0])) };
    } else {
      const [pricesText, demand, sqfHead, yields, rentsText] = await Promise.all([text(res[0]), json5(res[1]), res[2] && res[2].ok ? head2(res[2]).catch(() => "") : "", json5(res[3]), text(res[4])]);
      s = summarise({ pricesText, demand, sqfHead, yields, rentsText: res[4] && (res[4].ok || res[4].status === 404) ? rentsText : null }, nowSec);
    }
    if (!usable(s)) {
      if (!res.some((r) => r && r.status === 404)) return null;
      s = { t: nowSec, err: 1 };
    }
    await env.PD.put("a:" + D, "1", { metadata: s, expirationTtl: KEEP_DAYS * DAY });
    const all = { t: nowSec, d: {} };
    try {
      const l = await env.PD.list({ prefix: "a:" });
      for (const k of l.keys) if (k.metadata && k.metadata.t) all.d[k.name.slice(2)] = k.metadata;
    } catch (e) {
      Object.assign(all.d, mem.snap && mem.snap.d || {});
    }
    all.d[D] = s;
    await env.PD.put("all", JSON.stringify(all), { expirationTtl: KEEP_DAYS * DAY });
    mem.snap = all;
    mem.at = Date.now();
    return s;
  } catch (e) {
    console.log("pd refresh fail", D, String(e));
    return null;
  } finally {
    mem.busy.delete(D);
  }
}
async function forPage(env, districts, nowSec = Math.floor(Date.now() / 1e3)) {
  const snap = await snapshot(env);
  const d = snap && snap.d || {};
  const live = {};
  for (const D of districts) {
    const s = show(d[D], nowSec);
    if (s) live[D] = s;
  }
  const todo = ready(env) ? districts.filter((D) => due(d[D], nowSec)) : [];
  return { live, todo, missing: todo.filter((D) => !d[D]) };
}

// src/local.js
var API2 = "https://api.propertydata.co.uk/";
var GEO = "https://api.postcodes.io/postcodes/";
var DAY2 = 86400;
var L_FRESH = 50;
var L_KEEP = 58;
var FLOOD_MAX = 8;
var mem2 = /* @__PURE__ */ new Map();
var busy = /* @__PURE__ */ new Set();
var MEM_MS = 5 * 60 * 1e3;
var PHASE = { Primary: "P", Secondary: "S", Special: "X", Nursery: "N", "All-through": "A", "Middle deemed primary": "P", "Middle deemed secondary": "S", "16 plus": "6", PRU: "U" };
var RISKS = ["Very Low", "Low", "Medium", "High"];
var fullPc = (pc) => /^[A-Z]{1,2}\d{1,2}[A-Z]? \d[A-Z]{2}$/.test(pc);
function summariseLocal({ crime, schools }, nowSec) {
  const o = { t: nowSec };
  if (crime && crime.status === "success" && Number.isFinite(+crime.crimes_per_thousand) && +crime.population >= 500) {
    const top = Object.entries(crime.types || {}).filter(([, n]) => +n > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => [String(k).slice(0, 40), +n]);
    o.cr = { r: Math.round(+crime.crimes_per_thousand), n: +crime.crimes_last_12m || 0, pop: +crime.population, g: String(crime.crime_rating || "").replace(/\s*crime\s*$/i, "").toLowerCase().slice(0, 12), top };
  }
  const near = schools && schools.status === "success" && schools.data && schools.data.state && schools.data.state.nearest;
  if (Array.isArray(near)) {
    o.sc = near.filter((s) => s && s.name && PHASE[s.phase]).slice(0, 40).map((s) => {
      const urn = (/\/(\d{5,7})\/?$/.exec(String(s.url || "")) || [])[1] || "";
      return [String(s.name).slice(0, 70), PHASE[s.phase], String(s.postcode || "").toUpperCase().slice(0, 8), +s.num_pupils || 0, /^Has a sixth form/i.test(s.sixth_form || "") ? 1 : 0, urn];
    });
  }
  return o;
}
var localMeta = (o) => {
  const m = { t: o.t };
  if (o.cr) {
    m.r = o.cr.r;
    m.g = o.cr.g;
  }
  if (o.sc) {
    m.np = o.sc.filter((s) => s[1] === "P").length;
    m.ns = o.sc.filter((s) => s[1] === "S" || s[1] === "A").length;
  }
  return m;
};
var usableLocal = (o) => !!o && !o.err && !!(o.cr || o.sc && o.sc.length);
var age = (o, nowSec) => (nowSec - (o && o.t || 0)) / DAY2;
var showLocal = (o, nowSec) => o && !o.err && age(o, nowSec) < L_KEEP ? o : null;
var due2 = (o, nowSec) => !o || age(o, nowSec) >= (o.err ? 7 : L_FRESH);
var ready2 = (env) => !!(env && env.PD && env.PROPERTYDATA_KEY);
var cap2 = (env, name, dflt) => {
  const n = parseInt(env[name], 10);
  return Number.isFinite(n) && n >= 0 ? n : dflt;
};
async function kvJson(env, key) {
  const hit = mem2.get(key);
  if (hit && Date.now() - hit.at < MEM_MS) return hit.v;
  let v = null;
  try {
    v = await env.PD.get(key, "json");
  } catch (e) {
    console.log("local get fail", key, String(e));
    if (hit) return hit.v;
  }
  mem2.set(key, { at: Date.now(), v });
  return v;
}
var remember = (key, v) => mem2.set(key, { at: Date.now(), v });
async function allowed(env, cost, tag2, nowSec) {
  const iso = new Date(nowSec * 1e3).toISOString(), kDay = "use:" + iso.slice(0, 10), kMon = "use:" + iso.slice(0, 7);
  const [gate, usedDay, usedMon] = await Promise.all([env.PD.get("gate"), env.PD.get(kDay), env.PD.get(kMon)]);
  const nDay = parseInt(usedDay, 10) || 0, nMon = parseInt(usedMon, 10) || 0;
  if (gate) return null;
  if (nDay + cost > cap2(env, "PD_DAILY_CREDITS", 240) || nMon + cost > cap2(env, "PD_MONTHLY_CREDITS", 1250)) {
    console.log("pd ceiling reached", nDay, nMon);
    return null;
  }
  await env.PD.put("gate", tag2, { expirationTtl: 60 });
  return { kDay, kMon, nDay, nMon };
}
async function charge(env, c, res) {
  const spent = res.filter((r) => r && (r.ok || r.status === 404)).length;
  if (spent) {
    await env.PD.put(c.kDay, String(c.nDay + spent), { expirationTtl: 3 * DAY2 });
    await env.PD.put(c.kMon, String(c.nMon + spent), { expirationTtl: 70 * DAY2 });
  }
}
function call2(env, endpoint, postcode, signal) {
  const u = new URL((env.PD_API || API2) + endpoint);
  u.searchParams.set("postcode", postcode);
  return fetch(u, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" }, signal });
}
var json = async (r) => {
  try {
    return r && r.ok ? await r.json() : null;
  } catch (e) {
    return null;
  }
};
async function refreshLocal(env, D, nowSec = Math.floor(Date.now() / 1e3)) {
  if (!ready2(env) || !/^[A-Z]{1,2}\d{1,2}[A-Z]?$/.test(D) || busy.has("l:" + D)) return null;
  busy.add("l:" + D);
  try {
    const c = await allowed(env, 2, "l:" + D, nowSec);
    if (!c) return null;
    const signal = AbortSignal.timeout(8e3);
    const got = await Promise.allSettled([call2(env, "crime", D, signal), call2(env, "schools", D, signal)]);
    const res = got.map((g) => g.status === "fulfilled" ? g.value : null);
    await charge(env, c, res);
    const [crime, schools] = await Promise.all(res.map(json));
    let o = summariseLocal({ crime, schools }, nowSec);
    if (!usableLocal(o)) {
      if (!res.some((r) => r && r.status === 404)) return null;
      o = { t: nowSec, err: 1 };
    }
    const meta = o.err ? { t: nowSec, err: 1 } : localMeta(o);
    await env.PD.put("l:" + D, JSON.stringify(o), { metadata: meta, expirationTtl: L_KEEP * DAY2 });
    remember("l:" + D, o);
    const all = { t: nowSec, d: {} };
    try {
      const l = await env.PD.list({ prefix: "l:" });
      for (const k of l.keys) if (k.metadata && k.metadata.t && !k.metadata.err) all.d[k.name.slice(2)] = k.metadata;
    } catch (e) {
      Object.assign(all.d, ((mem2.get("lall") || {}).v || {}).d || {});
    }
    if (!o.err) all.d[D] = meta;
    await env.PD.put("lall", JSON.stringify(all), { expirationTtl: L_KEEP * DAY2 });
    remember("lall", all);
    return o;
  } catch (e) {
    console.log("local refresh fail", D, String(e));
    return null;
  } finally {
    busy.delete("l:" + D);
  }
}
async function refreshFlood(env, slug, streets, nowSec = Math.floor(Date.now() / 1e3)) {
  const list2 = (streets || []).filter((s) => s && s.s && fullPc(s.pc || "")).slice(0, FLOOD_MAX);
  if (!ready2(env) || !/^[a-z0-9-]{2,40}$/.test(slug) || !list2.length || busy.has("f:" + slug)) return null;
  busy.add("f:" + slug);
  try {
    const c = await allowed(env, list2.length, "f:" + slug, nowSec);
    if (!c) return null;
    const signal = AbortSignal.timeout(8e3);
    const got = await Promise.allSettled(list2.map((s) => call2(env, "flood-risk", s.pc, signal)));
    const res = got.map((g) => g.status === "fulfilled" ? g.value : null);
    await charge(env, c, res);
    const body = await Promise.all(res.map(json));
    const rows = [];
    body.forEach((b, i) => {
      const risk = b && b.status === "success" && RISKS.find((x) => x.toLowerCase() === String(b.flood_risk || "").toLowerCase());
      if (risk) rows.push([list2[i].s, list2[i].pc, risk]);
    });
    if (rows.length < Math.min(3, list2.length)) return null;
    const o = { t: nowSec, s: rows };
    await env.PD.put("f:" + slug, JSON.stringify(o), { expirationTtl: L_KEEP * DAY2 });
    remember("f:" + slug, o);
    return o;
  } catch (e) {
    console.log("flood refresh fail", slug, String(e));
    return null;
  } finally {
    busy.delete("f:" + slug);
  }
}
async function localFor(env, { districts = [], table: table2 = false, place = null } = {}, nowSec = Math.floor(Date.now() / 1e3)) {
  const out = { loc: {}, all: {}, flood: null, job: null };
  if (!env || !env.PD) return out;
  const can = ready2(env);
  if (table2) {
    const all = await kvJson(env, "lall");
    const d = all && all.d || {};
    for (const D of districts) {
      if (d[D] && age(d[D], nowSec) < L_KEEP) out.all[D] = d[D];
    }
    if (can) {
      const D = districts.find((x) => due2(d[x], nowSec));
      if (D) out.job = () => refreshLocal(env, D, nowSec);
    }
    return out;
  }
  for (const D of districts) {
    const o = await kvJson(env, "l:" + D);
    const s = showLocal(o, nowSec);
    if (s) out.loc[D] = s;
    if (can && !out.job && due2(o, nowSec)) out.job = () => refreshLocal(env, D, nowSec);
  }
  if (place && place.slug) {
    const f = await kvJson(env, "f:" + place.slug);
    if (f && age(f, nowSec) < L_KEEP) out.flood = f;
    if (can && !out.job && (!f || age(f, nowSec) >= L_FRESH)) out.job = () => refreshFlood(env, place.slug, place.streets, nowSec);
  }
  return out;
}
var tidyPc = (pc) => {
  pc = String(pc || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^(.+)(\d[A-Z]{2})$/, "$1 $2");
  return fullPc(pc) ? pc : "";
};
async function whereIs(env, pc) {
  pc = tidyPc(pc);
  if (!pc) return null;
  const key = "g:" + pc, hit = mem2.get(key);
  if (hit && Date.now() - hit.at < 6 * 3600 * 1e3) return hit.v;
  if (mem2.size > 4e3) mem2.clear();
  try {
    const r = await fetch((env && env.GEO_API ? env.GEO_API : GEO) + encodeURIComponent(pc.replace(" ", "")), { headers: { accept: "application/json" }, signal: AbortSignal.timeout(5e3), cf: { cacheTtl: 30 * DAY2, cacheEverything: true } });
    if (!r.ok) {
      if (r.status === 404) mem2.set(key, { at: Date.now(), v: null });
      return null;
    }
    const j = await r.json();
    const lat = j && j.result && +j.result.latitude, lng = j && j.result && +j.result.longitude;
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 49 || lat > 61 || lng < -9 || lng > 3) return null;
    const v = lat.toFixed(6) + "," + lng.toFixed(6);
    mem2.set(key, { at: Date.now(), v });
    return v;
  } catch (e) {
    console.log("geo fail", String(e));
    return null;
  }
}

// src/followup.js
var enc = new TextEncoder();
var DAY3 = 86400;
var FU_DELAY = 7 * DAY3;
var FU_KEEP = 14 * DAY3;
var FU_ONCE = 30 * DAY3;
var FU_SKEW = 300;
var FU_TRIES = 3;
var FU_BATCH = 3;
var b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
var hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
var dayOf = (secs) => new Date(secs * 1e3).toISOString().slice(0, 10).replace(/-/g, "");
async function sign(env, text) {
  const k = await crypto.subtle.importKey("raw", enc.encode("fu1:" + env.PROPERTYDATA_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", k, enc.encode(text)));
}
async function verify(env, text, sig) {
  if (!env.PROPERTYDATA_KEY || typeof sig !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(sig)) return false;
  const want = await sign(env, text);
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}
var hashOf = async (email) => hex(await crypto.subtle.digest("SHA-256", enc.encode("fu:" + String(email).trim().toLowerCase()))).slice(0, 40);
var EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i;
var PC = /^[A-Z]{1,2}[0-9][0-9A-Z]? [0-9][A-Z]{2}$/;
function clean(x) {
  if (!x || typeof x !== "object") return null;
  const e = String(x.e || "").trim(), pc = String(x.pc || ""), t = String(x.t || ""), b = String(x.b || "");
  const num3 = (v, lo, hi) => Number.isFinite(+v) && +v >= lo && +v <= hi;
  if (e.length > 120 || !EMAIL.test(e) || !PC.test(pc) || !/^[DSTF]$/.test(t) || !/^([1-4]|5\+)$/.test(b)) return null;
  if (!num3(x.lo, 1e3, 5e7) || !num3(x.hi, 1e3, 5e7) || +x.hi < +x.lo || !num3(x.n, 1, 500) || ![12, 24, 36].includes(+x.m)) return null;
  return { e, pc, t, b, lo: Math.round(+x.lo), hi: Math.round(+x.hi), n: Math.round(+x.n), m: +x.m };
}
var json2 = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
async function seal(env, item, now) {
  const ts = Math.floor(now / 1e3), text = JSON.stringify(item);
  return JSON.stringify({ ts, item: text, sig: await sign(env, ts + "|" + text) });
}
async function unseal(env, body, now) {
  if (!body || typeof body.item !== "string" || body.item.length > 1500 || !Number.isFinite(+body.ts)) return null;
  if (Math.abs(now / 1e3 - +body.ts) > FU_SKEW) return null;
  if (!await verify(env, +body.ts + "|" + body.item, body.sig)) return null;
  try {
    return JSON.parse(body.item);
  } catch (e) {
    return null;
  }
}
async function add(env, req, now = Date.now()) {
  if (!env.PD || !env.PROPERTYDATA_KEY) return json2({ error: "off" }, 503);
  if (req.method !== "POST" || +(req.headers.get("content-length") || 0) > 3e3) return json2({ error: "bad" }, 400);
  const item = clean(await unseal(env, await req.json().catch(() => null), now));
  if (!item) return json2({ error: "bad" }, 403);
  const h = await hashOf(item.e);
  if (await env.PD.get("fx:" + h)) return json2({ ok: true, booked: false, why: "stopped" });
  if (await env.PD.get("fe:" + h)) return json2({ ok: true, booked: false, why: "have" });
  const due3 = Math.floor(now / 1e3) + FU_DELAY, id = hex(crypto.getRandomValues(new Uint8Array(8)));
  const key = "fu:" + dayOf(due3) + ":" + id;
  await env.PD.put(key, JSON.stringify({ ...item, h, due: due3, tries: 0 }), { expirationTtl: FU_KEEP });
  await env.PD.put("fp:" + h, key, { expirationTtl: FU_KEEP });
  await env.PD.put("fe:" + h, "1", { expirationTtl: FU_ONCE });
  return json2({ ok: true, booked: true });
}
var stopUrl = async (env, base, h) => base + "/house-prices/fu/stop?h=" + h + "&s=" + await sign(env, "stop|" + h);
async function stopCheck(env, url) {
  const h = String(url.searchParams.get("h") || "");
  return !!env.PD && /^[0-9a-f]{40}$/.test(h) && await verify(env, "stop|" + h, url.searchParams.get("s"));
}
async function stopState(env, url) {
  if (!await stopCheck(env, url)) return false;
  return await env.PD.get("fx:" + url.searchParams.get("h")).catch(() => null) ? true : "ask";
}
async function stop(env, url) {
  const h = String(url.searchParams.get("h") || "");
  if (!await stopCheck(env, url)) return false;
  await env.PD.put("fx:" + h, "1");
  const key = await env.PD.get("fp:" + h);
  if (key && /^fu:\d{8}:[0-9a-f]{16}$/.test(key)) await env.PD.delete(key);
  await env.PD.delete("fp:" + h);
  return true;
}
async function run(env, base, send, now = Date.now()) {
  const out = { sent: 0, failed: 0 };
  if (!env.PD || !env.PROPERTYDATA_KEY) return out;
  const secs = Math.floor(now / 1e3), today = dayOf(secs);
  const keys = ((await env.PD.list({ prefix: "fu:", limit: 50 })).keys || []).map((k) => k.name).filter((k) => k.slice(3, 11) <= today).sort();
  for (const key of keys) {
    if (out.sent + out.failed >= FU_BATCH) break;
    const v = await env.PD.get(key, "json").catch(() => null);
    if (!v || !clean(v) || !v.h) {
      await env.PD.delete(key);
      continue;
    }
    if (v.due > secs) continue;
    if (await env.PD.get("fx:" + v.h)) {
      await env.PD.delete(key);
      await env.PD.delete("fp:" + v.h);
      continue;
    }
    if (await env.PD.get("fc:" + key)) continue;
    await env.PD.put("fc:" + key, "1", { expirationTtl: 600 });
    let ok = false;
    try {
      ok = await send(await seal(env, { ...clean(v), stop: await stopUrl(env, base, v.h) }, now));
    } catch (e) {
      ok = false;
    }
    if (ok || (v.tries || 0) + 1 >= FU_TRIES) {
      await env.PD.delete(key);
      await env.PD.delete("fp:" + v.h);
    } else await env.PD.put(key, JSON.stringify({ ...v, tries: (v.tries || 0) + 1 }), { expirationTtl: FU_KEEP });
    ok ? out.sent++ : out.failed++;
  }
  return out;
}

// src/monthly.js
var TYPE3 = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flats" };
var TYPE1 = { D: "detached", S: "semi-detached", T: "terraced", F: "flat" };
var MONTHS3 = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var gbp3 = (n) => "\xA3" + Math.round(n).toLocaleString("en-GB");
var esc3 = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var ymd = (n) => {
  const s = String(n);
  return { y: +s.slice(0, 4), m: +s.slice(4, 6), d: +s.slice(6, 8) };
};
var monthYear = (n) => {
  const t = ymd(n);
  return MONTHS3[t.m - 1] + " " + t.y;
};
var shortMonth = (n) => {
  const t = ymd(n);
  return MONTHS3[t.m - 1].slice(0, 3) + " " + t.y;
};
var change = (c) => c > 0 ? "up " + c.toFixed(1) + "%" : c < 0 ? "down " + Math.abs(c).toFixed(1) + "%" : "no change";
var Change = (c) => {
  const s = change(c);
  return s[0].toUpperCase() + s.slice(1);
};
var FEW = 100;
function tag(href, base, campaign) {
  if (!href.startsWith(base) && !href.startsWith("/")) return href;
  const u = href.startsWith("/") ? base + href : href;
  const [path, hash] = u.split("#");
  return path + (path.includes("?") ? "&" : "?") + "utm_source=monthly-email&utm_medium=email&utm_campaign=" + campaign + (hash ? "#" + hash : "");
}
function monthlyMail({ town, district, sub, news, month, base, home }) {
  const campaign = "prices-" + month.toLowerCase().replace(/\s+/g, "-");
  const L = (href) => esc3(tag(href, base, campaign));
  const place = town.name, D = district ? district.d : null;
  const upTo = monthYear(town.latest);
  const hello = sub.first ? "Hello " + sub.first + "," : "Hello,";
  const subject = home ? "Your home's value: " + month : place + " house prices: " + month;
  const lead = district ? "Homes in " + D + " sold for a middle price of " + gbp3(district.med) + " in the last year, " + change(district.chg) + "." : "Homes in " + place + " sold for a middle price of " + gbp3(town.med) + " in the last year, " + change(town.chg) + ".";
  const intro = "Here is your monthly house price update for " + (district ? D + " and " + place : place) + ", from the latest HM Land Registry figures. They cover homes sold up to the end of " + upTo + ".";
  const types = (town.types || []).filter((t) => TYPE3[t.t] && t.n > 0);
  const top = Math.max(1, ...types.map((t) => t.med));
  const seen = /* @__PURE__ */ new Set();
  const recent = ((district || town).recent || []).filter((r) => seen.has(r.street) ? false : seen.add(r.street)).slice(0, 4);
  const near = district ? (district.near || []).slice(0, 4) : (town.dists || []).filter((x) => x.core).slice(0, 4).map((x) => ({ d: x.d, name: x.name, med: x.med }));
  const report = base + "/house-prices/" + (D ? D.toLowerCase() : town.slug);
  const townReport = base + "/house-prices/" + town.slug;
  const vsTown = district && district.med !== town.med ? "That is " + gbp3(Math.abs(district.med - town.med)) + (district.med > town.med ? " more" : " less") + " than the middle price for " + place + " as a whole." : "";
  const fewNote = types.some((t) => t.n < FEW) ? "Types with fewer than " + FEW + " sales can swing a long way from one year to the next." : "";
  const foot = home ? "You are getting this because you asked us to track your home's value on our website (first asked on " + sub.since + "). We send one email a month." : "You are getting this because you ticked the box for monthly house price updates on our website on " + sub.since + ". We send one email a month.";
  const homeLine = home ? home.typical ? "Homes like yours (" + home.typeWord + "s in " + home.d + ") sold for " + gbp3(home.lo) + " to " + gbp3(home.hi) + " in the last 12 months." : "Your home, " + home.label + ", is likely worth " + gbp3(home.lo) + " to " + gbp3(home.hi) + " this month" + (home.gain != null && home.paidYm ? ", about " + gbp3(Math.abs(home.gain)) + (home.gain >= 0 ? " more" : " less") + " than the " + gbp3(home.paid) + " paid in " + Math.floor(home.paidYm / 100) : "") + "." : "";
  const legal = "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS.";
  const data2 = "Middle price means half of homes sold for more and half for less (the median), over the 12 months to the end of " + upTo + ", compared with the 12 months before. Contains HM Land Registry data \xA9 Crown copyright and database right " + ymd(town.latest).y + ", licensed under the Open Government Licence v3.0.";
  const text = [
    subject,
    "",
    hello,
    ""
  ].concat(home ? [homeLine, "See your home's page: " + tag(home.url, base, campaign), "A guide from HM Land Registry figures, not a valuation. For an exact price, book a free valuation: " + tag(base + "/book-a-valuation", base, campaign), ""] : []).concat([
    intro,
    "",
    place + ": middle price " + gbp3(town.med) + ", " + change(town.chg) + " on the year before, " + town.n.toLocaleString("en-GB") + " homes sold."
  ]).concat(district ? [D + " (" + district.name + "): middle price " + gbp3(district.med) + ", " + change(district.chg) + ", " + district.n.toLocaleString("en-GB") + " homes sold. " + vsTown] : []).concat(["", "By type of home in " + place + ":"], types.map((t) => "- " + TYPE3[t.t] + ": " + gbp3(t.med) + ", " + change(t.chg) + " (" + t.n.toLocaleString("en-GB") + " sales)")).concat(recent.length ? ["", "Recent sales in " + (D || place) + ":"].concat(recent.map((r) => "- " + r.street + ", " + r.d + ", " + TYPE1[r.t] + ", " + shortMonth(r.date) + ": " + gbp3(r.price))) : []).concat([
    "",
    "Every street in " + (D || place) + ": " + tag(report, base, campaign),
    "",
    "What is your home worth? Get an instant online valuation: " + tag(base + "/instant-valuation", base, campaign),
    "Or book a free valuation visit and we send a written valuation within 72 hours of our visit: " + tag(base + "/book-a-valuation", base, campaign),
    ""
  ]).concat(news && news.length ? ["New on our website:"].concat(news.map((n) => "- " + n.title + ": " + tag(n.href, base, campaign)), [""]) : []).concat([
    "Our first property auction is around mid 2027, and we are taking entries now: " + tag(base + "/auctions", base, campaign),
    "",
    "Call 0121 815 0208 or WhatsApp us on https://wa.me/441218150208, Monday to Saturday, 8am to 6pm.",
    "",
    foot,
    "Unsubscribe: " + sub.stop,
    "Change my area: " + sub.change,
    "",
    legal,
    "",
    data2
  ]).join("\n");
  const INK = "#1E2328", STEEL = "#2F4558", PAPER = "#F1F3F5", LINE = "#D8DDE2", MUTED = "#56606A", UP = "#1F6B3A", DOWN = "#9A3412";
  const font = "font-family:Inter,Arial,Helvetica,sans-serif;";
  const p = (t, st) => '<p style="margin:0 0 14px;' + font + "font-size:16px;line-height:1.55;color:" + INK + ";" + (st || "") + '">' + t + "</p>";
  const h2 = (t) => '<h2 style="margin:30px 0 12px;' + font + "font-size:19px;line-height:1.3;color:" + INK + '">' + t + "</h2>";
  const a = (href, t, st) => '<a href="' + L(href) + '" style="color:' + STEEL + ";text-decoration:underline;" + (st || "") + '">' + esc3(t) + "</a>";
  const arrow2 = (c) => '<span style="color:' + (c > 0 ? UP : c < 0 ? DOWN : MUTED) + ';font-weight:700">' + (c > 0 ? "&#9650; " : c < 0 ? "&#9660; " : "") + esc3(Change(c)) + "</span>";
  const move = (c) => '<span style="color:' + (c > 0 ? UP : c < 0 ? DOWN : MUTED) + '">' + (c > 0 ? "&#9650;&nbsp;" : c < 0 ? "&#9660;&nbsp;" : "") + Math.abs(c).toFixed(1) + "%</span>";
  const tile = (label, value, note) => '<td valign="top" width="50%" style="padding:16px 16px 14px;background:' + PAPER + ";border:1px solid " + LINE + ";" + font + '"><div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:' + MUTED + '">' + label + '</div><div style="font-size:24px;line-height:1.2;font-weight:700;color:' + INK + ';margin:6px 0 2px">' + value + '</div><div style="font-size:13px;line-height:1.4;color:' + MUTED + '">' + note + "</div></td>";
  const gap = '<td style="width:8px;font-size:0;line-height:0">&nbsp;</td>';
  const tiles2 = (cells) => '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;margin:0 0 10px"><tr>' + cells.join(gap) + "</tr></table>";
  const btn = (href, t, bg, fg, border) => '<a href="' + (href.startsWith("http") ? L(href) : esc3(href)) + '" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;background:' + bg + ";color:" + fg + ";border:2px solid " + (border || bg) + ";" + font + 'font-size:16px;font-weight:700;text-decoration:none">' + t + "</a>";
  const wa = '<a href="https://wa.me/441218150208" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;background:#25D366;color:#0B3D1F;border:2px solid #25D366;' + font + 'font-size:16px;font-weight:700;text-decoration:none">WhatsApp us</a>';
  const photo = town.photo ? '<tr><td style="padding:0"><img src="' + esc3(town.photo.url) + '" width="600" alt="' + esc3(town.photo.alt) + '" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>' : "";
  const typeRows = types.map((t) => {
    const w2 = Math.max(8, Math.round(t.med / top * 100));
    return '<tr><td style="padding:10px 12px 10px 0;border-top:1px solid ' + LINE + ";" + font + "font-size:15px;color:" + INK + ';white-space:nowrap;width:110px">' + TYPE3[t.t] + '</td><td style="padding:10px 0;border-top:1px solid ' + LINE + '"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="width:' + w2 + "%;background:" + STEEL + ';height:12px;font-size:0;line-height:0">&nbsp;</td><td style="font-size:0;line-height:0">&nbsp;</td></tr></table><div style="' + font + "font-size:12.5px;color:" + MUTED + ';margin-top:4px">' + t.n.toLocaleString("en-GB") + ' sales</div></td><td style="padding:10px 0 10px 12px;border-top:1px solid ' + LINE + ";" + font + 'font-size:15px;text-align:right;white-space:nowrap"><b>' + gbp3(t.med) + '</b><br><span style="font-size:13px">' + arrow2(t.chg) + "</span></td></tr>";
  }).join("");
  const recentRows = recent.map((r) => '<tr><td style="padding:10px 0;border-top:1px solid ' + LINE + ";" + font + "font-size:15px;line-height:1.4;color:" + INK + '">' + esc3(r.street) + ", " + esc3(r.d) + '<br><span style="font-size:13px;color:' + MUTED + '">' + esc3(TYPE1[r.t][0].toUpperCase() + TYPE1[r.t].slice(1)) + ", sold " + shortMonth(r.date) + '</span></td><td style="padding:10px 0;border-top:1px solid ' + LINE + ";" + font + "font-size:15px;font-weight:700;text-align:right;white-space:nowrap;color:" + INK + '">' + gbp3(r.price) + "</td></tr>").join("");
  const nearList = near.map((n) => '<tr><td style="padding:8px 0;border-top:1px solid ' + LINE + ";" + font + 'font-size:15px">' + a(base + "/house-prices/" + n.d.toLowerCase(), n.d + " " + n.name) + '</td><td style="padding:8px 0;border-top:1px solid ' + LINE + ";" + font + "font-size:15px;text-align:right;white-space:nowrap;color:" + INK + '">' + gbp3(n.med) + "</td></tr>").join("");
  const html = '<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>' + esc3(subject) + '</title></head><body style="margin:0;padding:0;background:' + PAPER + '"><div style="display:none;max-height:0;overflow:hidden;opacity:0;color:' + PAPER + '">' + esc3(lead) + '</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + PAPER + '"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ' + LINE + '"><tr><td style="padding:22px 24px 18px;border-bottom:1px solid ' + LINE + '"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="' + font + "color:" + INK + ';line-height:1"><a href="' + L(base + "/") + '" style="color:' + INK + ';text-decoration:none"><span style="display:block;font-size:19px;font-weight:700;letter-spacing:.2em">ASSURED</span><span style="display:block;font-size:13px;font-weight:400;letter-spacing:.42em;color:' + STEEL + ';margin-top:4px">ESTATES</span></a></td><td align="right" style="' + font + "font-size:13px;color:" + MUTED + '">House prices<br><b style="color:' + INK + '">' + esc3(month) + "</b></td></tr></table></td></tr>" + photo + '<tr><td style="padding:26px 24px 8px"><h1 style="margin:0 0 14px;' + font + "font-size:27px;line-height:1.2;color:" + INK + '">' + esc3(place) + " house prices: " + esc3(month) + "</h1>" + p(esc3(hello)) + (home ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;background:#FFF1E4;border:1px solid #F5C9A3"><tr><td style="padding:18px 18px 10px;' + font + '"><div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:' + MUTED + '">' + (home.typical ? "Homes like yours" : "Your home this month") + '</div><div style="font-size:15px;color:' + INK + ';margin:4px 0 2px">' + esc3(home.label) + '</div><div style="font-size:28px;line-height:1.2;font-weight:700;color:' + INK + ';margin:4px 0 6px">' + gbp3(home.lo) + " to " + gbp3(home.hi) + "</div>" + p(esc3(homeLine), "font-size:15px;margin:0 0 12px") + btn(home.url, "See your home's page", "#F47B20", "#ffffff") + btn(base + "/book-a-valuation", "Get an exact price", "#ffffff", INK, INK) + '<div style="font-size:12.5px;color:' + MUTED + ';margin:2px 0 8px">A guide from HM Land Registry figures, not a valuation.</div></td></tr></table>' : "") + p(esc3(intro)) + tiles2([tile("Middle price", gbp3(town.med), esc3(place) + ", last 12 months"), tile("On a year ago", move(town.chg), (town.chg > 0 ? "Up from " : town.chg < 0 ? "Down from " : "Also ") + gbp3(town.prev) + ", " + town.n.toLocaleString("en-GB") + " homes sold")]) + (district ? h2("Your postcode area: " + esc3(D) + ", " + esc3(district.name)) + tiles2([tile("Middle price", gbp3(district.med), esc3(D) + ", last 12 months"), tile("On a year ago", move(district.chg), (district.chg > 0 ? "Up from " : district.chg < 0 ? "Down from " : "Also ") + gbp3(district.prev) + ", " + district.n.toLocaleString("en-GB") + " homes sold")]) + p(esc3(vsTown) + " " + a(report, "See what every street in " + D + " sold for") + ".", "font-size:15px") : "") + h2("By type of home in " + esc3(place)) + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 8px">' + typeRows + "</table>" + (fewNote ? p(esc3(fewNote), "font-size:13px;color:" + MUTED) : "") + (recent.length ? h2("Recent sales in " + esc3(D || place)) + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 8px">' + recentRows + "</table>" : "") + (near.length ? h2("Nearby postcode areas") + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 8px">' + nearList + "</table>" + p(a(townReport, "The full " + place + " house price report"), "font-size:15px;margin-top:10px") : "") + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:30px 0 6px;background:' + INK + '"><tr><td style="padding:24px 22px 16px"><h2 style="margin:0 0 8px;' + font + 'font-size:21px;line-height:1.3;color:#ffffff">What is your home worth now?</h2><p style="margin:0 0 16px;' + font + 'font-size:15px;line-height:1.55;color:#D7DDE3">See an instant figure from the homes sold within a quarter of a mile of yours, or book a free visit and we send a written valuation within 72 hours of our visit. No obligation.</p>' + btn(base + "/instant-valuation", "Instant valuation", "#ffffff", INK) + btn(base + "/book-a-valuation", "Book a free visit", INK, "#ffffff", "#ffffff") + "</td></tr></table>" + (news && news.length ? h2("New on our website") + news.map((n) => p("&#8594; " + a(n.href, n.title), "margin:0 0 10px;font-size:15px")).join("") : "") + p("Our first property auction is around mid 2027, and we are taking entries now. " + a(base + "/auctions", "How our auctions work") + ".", "font-size:15px;margin-top:14px") + '<div style="margin:24px 0 8px;padding:18px 0 4px;border-top:1px solid ' + LINE + '">' + p("Questions about your home or the market? Monday to Saturday, 8am to 6pm.", "font-size:15px;margin:0 0 12px") + btn("tel:+441218150208", "Call 0121 815 0208", "#ffffff", INK, INK) + wa + '</div></td></tr><tr><td style="padding:18px 24px 24px;background:' + PAPER + ";border-top:1px solid " + LINE + '">' + p(esc3(foot) + " " + a(sub.stop, "Unsubscribe", "color:" + MUTED) + " &middot; " + a(sub.change, "Change my area", "color:" + MUTED), "font-size:13px;color:" + MUTED) + p(esc3(legal), "font-size:12px;color:" + MUTED) + p(esc3(data2), "font-size:12px;color:" + MUTED + ";margin:0") + "</td></tr></table></td></tr></table></body></html>";
  return { subject, preheader: lead, text, html };
}

// src/mlist.js
var enc2 = new TextEncoder();
var DAY4 = 86400;
var ML_PENDING = 3 * DAY4;
var ML_SENT_KEEP = 45 * DAY4;
var ML_BATCH = 10;
var ML_SKEW = 300;
var hex2 = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
var hashOf2 = async (email) => hex2(await crypto.subtle.digest("SHA-256", enc2.encode("ml:" + String(email).trim().toLowerCase()))).slice(0, 40);
var WORDING = {
  "news-v1": "Also email me occasional news, market updates and auction dates (optional)",
  "news-v2": "Also email me occasional news and market updates (optional)",
  "news-v3": "Also email me our monthly house price update for my area and occasional news (optional). Unsubscribe any time.",
  "account-v1": "Also send me occasional news and auction updates by email. You can stop these at any time.",
  "monthly-v1": "Email me a monthly update on house prices in my area (optional). One email a month, unsubscribe any time.",
  "signup-v1": "Get <town> house prices by email each month. One short email a month with the latest sold prices for <town> and your postcode, straight from HM Land Registry. Unsubscribe any time."
};
var SOURCES = ["enquiry", "sell", "instant", "probate", "register", "contact", "account", "signup"];
var EMAIL2 = /^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i;
var DIST = /^[A-Z]{1,2}[0-9][0-9A-Z]?$/;
var SLUG = /^[a-z0-9-]{2,40}$/;
function districtIn(text) {
  const parts = String(text || "").toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  if (parts.length && parts.length <= 2 && DIST.test(parts[0]) && (parts.length === 1 || /^[0-9][A-Z]{0,2}$/.test(parts[1]))) return parts[0];
  const dm = /^([A-Z]{1,2}[0-9][0-9A-Z]?)([0-9][A-Z]{2})$/.exec(parts.join(""));
  return dm ? dm[1] : "";
}
function clean2(x) {
  if (!x || typeof x !== "object") return null;
  const e = String(x.e || "").trim();
  if (e.length > 120 || !EMAIL2.test(e)) return null;
  const first = String(x.first || "").trim().split(/\s+/)[0].replace(/[^A-Za-z\u00C0-\u024F'-]/g, "").slice(0, 30);
  const d = districtIn(x.pc) || (DIST.test(String(x.d || "")) ? String(x.d) : "");
  const t = SLUG.test(String(x.t || "")) ? String(x.t) : "";
  const src = SOURCES.includes(x.src) ? x.src : null, w2 = WORDING[x.w] ? x.w : null;
  if (!src || !w2) return null;
  return { e, first: first ? first[0].toUpperCase() + first.slice(1).toLowerCase() : "", d, t, src, w: w2 };
}
var json3 = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
async function seal2(env, item, now) {
  const ts = Math.floor(now / 1e3), text = JSON.stringify(item);
  return JSON.stringify({ ts, item: text, sig: await sign(env, "ml|" + ts + "|" + text) });
}
async function unseal2(env, body, now, max = 2e3) {
  if (!body || typeof body.item !== "string" || body.item.length > max || !Number.isFinite(+body.ts)) return null;
  if (Math.abs(now / 1e3 - +body.ts) > ML_SKEW) return null;
  if (!await verify(env, "ml|" + +body.ts + "|" + body.item, body.sig)) return null;
  try {
    return JSON.parse(body.item);
  } catch (e) {
    return null;
  }
}
var link = async (env, base, what, h) => base + "/house-prices/ml/" + what + "?h=" + h + "&s=" + await sign(env, "ml" + what + "|" + h);
var linkOk = async (env, what, url) => {
  const h = String(url.searchParams.get("h") || "");
  return /^[0-9a-f]{40}$/.test(h) && await verify(env, "ml" + what + "|" + h, url.searchParams.get("s")) ? h : null;
};
async function add2(env, req, now = Date.now(), towns = []) {
  if (!env.PD || !env.PROPERTYDATA_KEY) return json3({ error: "off" }, 503);
  if (req.method !== "POST" || +(req.headers.get("content-length") || 0) > 3e3) return json3({ error: "bad" }, 400);
  const raw = await unseal2(env, await req.json().catch(() => null), now);
  const x = clean2(raw);
  if (!x || x.src === "signup") return json3({ error: "bad" }, 403);
  if (!x.d && !x.t && raw.areas) x.t = townIn(String(raw.areas).slice(0, 200), towns);
  const h = await hashOf2(x.e);
  if (await env.PD.get("mx:" + h)) return json3({ ok: true, added: false, why: "stopped" });
  await keep(env, h, x, now);
  return json3({ ok: true, added: true });
}
function townIn(text, towns) {
  const T = " " + text.toLowerCase().replace(/[^a-z]+/g, " ") + " ";
  let best = null, at = Infinity;
  for (const t of towns) {
    const names = [t.name.toLowerCase().replace(/[^a-z]+/g, " ")];
    if (/-on-|-under-|-upon-/.test(t.slug)) names.push(t.name.toLowerCase().split(/[^a-z]+/)[0]);
    for (const n of names) {
      const i = T.indexOf(" " + n + " ");
      if (i >= 0 && i < at) {
        at = i;
        best = t.slug;
      }
    }
  }
  return best || "";
}
async function keep(env, h, x, now) {
  const old = await env.PD.get("ml:" + h, "json").catch(() => null);
  const at = new Date(now).toISOString();
  const asked = (old && old.asked || []).concat([{ at, src: x.src, w: x.w }]).slice(-10);
  const rec = { e: x.e, first: x.first || old && old.first || "", d: x.d || old && old.d || "", t: x.t || old && old.t || "", since: old && old.since || at, asked };
  await env.PD.put("ml:" + h, JSON.stringify(rec));
  return rec;
}
async function signup(env, req, base, send, now = Date.now()) {
  if (!env.PD || !env.PROPERTYDATA_KEY) return json3({ error: "off" }, 503);
  if (req.method !== "POST" || +(req.headers.get("content-length") || 0) > 3e3) return json3({ error: "bad" }, 400);
  const x = clean2(await unseal2(env, await req.json().catch(() => null), now));
  if (!x || x.src !== "signup") return json3({ error: "bad" }, 403);
  const h = await hashOf2(x.e);
  const tracking = await env.PD.get("tp:" + h, "json").catch(() => null);
  if (!tracking && await env.PD.get("ml:" + h)) return json3({ ok: true, state: "already" });
  const waiting = await env.PD.get("mp:" + h, "json").catch(() => null);
  if (waiting && now - Date.parse(waiting.at) < DAY4 * 1e3 && !(tracking && !waiting.tk)) return json3({ ok: true, state: "sent" });
  await env.PD.put("mp:" + h, JSON.stringify({ ...x, ...tracking ? { tk: 1, first: x.first || tracking.first || "" } : {}, at: new Date(now).toISOString() }), { expirationTtl: ML_PENDING });
  const url = await link(env, base, "confirm", h);
  const ok = await send(x.e, tracking ? trackConfirmMail(tracking, url) : confirmMail(x, url, base)).catch(() => false);
  return ok ? json3({ ok: true, state: "sent" }) : json3({ error: "send" }, 502);
}
function trackConfirmMail(home, url) {
  const what = (home.home ? home.home + ", " : "") + home.pc;
  const subject = "Please confirm: track your home's value";
  const legal = "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS.";
  const text = [subject, "", "Someone, we hope you, asked us to email the value of " + what + " once a month from assuredestates.co.uk, with local house prices.", "", "Confirm here: " + url, "", "If it was not you, ignore this email and you will not hear from us again.", "", legal].join("\n");
  const esc6 = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const f = "font-family:Inter,Arial,Helvetica,sans-serif;";
  const html = '<div style="max-width:560px;margin:0 auto;padding:24px 20px;' + f + 'color:#23262B"><p style="margin:0 0 18px;font-size:17px;font-weight:700;letter-spacing:.2em">ASSURED<br><span style="font-size:12px;font-weight:400;letter-spacing:.42em;color:#F47B20">ESTATES</span></p><h1 style="margin:0 0 12px;font-size:23px;line-height:1.25">Confirm and we will track your home</h1><p style="margin:0 0 16px;font-size:16px;line-height:1.55">Someone, we hope you, asked us to email the value of <b>' + esc6(what) + '</b> once a month from assuredestates.co.uk, with local house prices.</p><p style="margin:0 0 18px"><a href="' + esc6(url) + '" style="display:inline-block;padding:13px 22px;background:#F47B20;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none;border-radius:999px">Confirm and start tracking</a></p><p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#56606A">If it was not you, ignore this email and you will not hear from us again.</p><p style="margin:0;font-size:12px;line-height:1.5;color:#56606A">' + legal + "</p></div>";
  return { subject, text, html };
}
function confirmMail(x, url, base) {
  const subject = "Please confirm your monthly house price email";
  const text = [
    "Please confirm your monthly house price email",
    "",
    "Someone, we hope you, asked for our monthly house price update to be sent to this address from assuredestates.co.uk.",
    "",
    "Confirm here: " + url,
    "",
    "If it was not you, ignore this email and you will not hear from us again.",
    "",
    "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS."
  ].join("\n");
  const esc6 = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const f = "font-family:Inter,Arial,Helvetica,sans-serif;";
  const html = '<div style="max-width:560px;margin:0 auto;padding:24px 20px;' + f + 'color:#1E2328"><p style="margin:0 0 18px;font-size:17px;font-weight:700;letter-spacing:.2em">ASSURED<br><span style="font-size:12px;font-weight:400;letter-spacing:.42em;color:#2F4558">ESTATES</span></p><h1 style="margin:0 0 12px;font-size:23px;line-height:1.25">Please confirm your monthly house price email</h1><p style="margin:0 0 16px;font-size:16px;line-height:1.55">Someone, we hope you, asked for our monthly house price update to be sent to this address from assuredestates.co.uk.</p><p style="margin:0 0 18px"><a href="' + esc6(url) + '" style="display:inline-block;padding:13px 22px;background:#1E2328;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none">Confirm my email</a></p><p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#56606A">If it was not you, ignore this email and you will not hear from us again.</p><p style="margin:0;font-size:12px;line-height:1.5;color:#56606A">Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS.</p></div>';
  return { subject, text, html };
}
async function confirm(env, req, url, now = Date.now()) {
  if (!env.PD) return { state: "bad" };
  const h = await linkOk(env, "confirm", url);
  if (!h) return { state: "bad" };
  const p = await env.PD.get("mp:" + h, "json").catch(() => null);
  if (!p || !p.tk) {
    if (await env.PD.get("ml:" + h)) return { state: "done" };
  }
  if (!p) return { state: "expired" };
  if (req.method !== "POST") return { state: "ask" };
  await env.PD.delete("mx:" + h);
  const rec = await keep(env, h, clean2(p), now);
  let tracker = null;
  if (p.tk) {
    const home = await env.PD.get("tp:" + h, "json").catch(() => null);
    if (home) {
      tracker = { ...home, since: new Date(now).toISOString() };
      await env.PD.put("tk:" + h, JSON.stringify(tracker));
      await env.PD.delete("tp:" + h);
    }
  }
  await env.PD.delete("mp:" + h);
  return { state: "done", tracker, h, e: rec.e, first: rec.first };
}
async function stopState2(env, url) {
  if (!env.PD) return false;
  const h = await linkOk(env, "stop", url);
  if (!h) return false;
  const off = async () => !!await env.PD.get("mx:" + h) && !await env.PD.get("ml:" + h) && !await env.PD.get("mp:" + h);
  return await off().catch(() => false) ? true : "ask";
}
async function stop2(env, url) {
  if (!env.PD) return false;
  const h = await linkOk(env, "stop", url);
  if (!h) return false;
  await env.PD.put("mx:" + h, "1");
  await env.PD.delete("ml:" + h);
  await env.PD.delete("mp:" + h);
  await env.PD.delete("tk:" + h);
  await env.PD.delete("tp:" + h);
  return true;
}
async function area(env, req, url, towns) {
  if (!env.PD) return { state: "bad" };
  const h = await linkOk(env, "area", url);
  if (!h) return { state: "bad" };
  const rec = await env.PD.get("ml:" + h, "json").catch(() => null);
  if (!rec) return { state: "gone" };
  if (req.method === "POST") {
    const f = await req.formData().catch(() => null);
    const t = String(f && f.get("t") || ""), pc = String(f && f.get("pc") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const dm = /^([A-Z]{1,2}[0-9][0-9A-Z]?)([0-9][A-Z]{2})?$/.exec(pc);
    if (t && !towns.some((x) => x.slug === t)) return { state: "ask", rec, bad: true };
    rec.t = t || rec.t;
    rec.d = pc ? dm ? dm[1] : rec.d : "";
    await env.PD.put("ml:" + h, JSON.stringify(rec));
    return { state: "saved", rec };
  }
  return { state: "ask", rec };
}
var ukParts = (ms) => Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "numeric", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
function nextTuesday10(ms) {
  for (let t = ms - ms % 36e5; t < ms + 9 * DAY4 * 1e3; t += 36e5) {
    const u = ukParts(t);
    if (u.weekday === "Tue" && +u.hour === 10 && t + 3599999 >= ms) return Math.max(t, ms);
  }
  return ms;
}
var sendFrom = (preview) => nextTuesday10(preview + 20 * 3600 * 1e3);
var MONTHS4 = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var monthName = (ms) => {
  const u = ukParts(ms);
  return MONTHS4[+u.month - 1] + " " + u.year;
};
async function run2(env, base, deps, now = Date.now()) {
  const out = { step: "none", sent: 0, failed: 0 };
  if (!env.PD || !env.PROPERTYDATA_KEY || !deps.index || !deps.index.latest) return out;
  const latest = String(deps.index.latest), key = "mm:" + latest;
  const from = env.ML_FROM || deps.from;
  if (from && latest < String(from)) return { ...out, step: "not-yet" };
  let st = await env.PD.get(key, "json").catch(() => null);
  if (!st) {
    const first = ((await env.PD.list({ prefix: "ml:", limit: 1 })).keys || [])[0];
    if (!first) return out;
    const sample = await env.PD.get(first.name, "json").catch(() => null);
    st = { latest, month: monthName(now), preview: now, approved: null, held: null, cursor: null, done: false, sent: 0, failed: 0 };
    const mail = await build(env, base, deps, sample, st.month, "preview");
    const total = await count(env);
    const intro = "PREVIEW for the office, not sent to anyone else. This month's house price email is ready for " + total + (total === 1 ? " person" : " people") + ". Below is the copy one of them would get.";
    const go = await link(env, base, "go", latest).then((u) => u.replace("?h=", "?m="));
    const hold = await link(env, base, "hold", latest).then((u) => u.replace("?h=", "?m="));
    const note = env.ML_AUTO === "1" ? "It goes out by itself from 10am UK time next Tuesday unless you press Hold: " + hold : "Nothing goes until you press Send: " + go + "  (Hold: " + hold + ")";
    const ok = mail && await deps.send(deps.office, {
      subject: "[Preview] " + mail.subject,
      text: intro + "\n" + note + "\n\n" + mail.text,
      html: '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto 16px;padding:14px 16px;background:#FFF4D6;border:1px solid #E2C46B;color:#1E2328;font-size:15px;line-height:1.5"><b>' + intro + "</b><br>" + (env.ML_AUTO === "1" ? 'It goes out by itself from 10am UK time next Tuesday unless you press Hold. <a href="' + hold + '">Hold this month</a>' : '<a href="' + go + '" style="display:inline-block;margin:8px 8px 0 0;padding:10px 16px;background:#1E2328;color:#fff;text-decoration:none;font-weight:bold">Send to everyone</a><a href="' + hold + '">Hold this month</a>') + "</div>" + mail.html
    }).catch(() => false);
    if (!ok) return { ...out, step: "preview-failed" };
    await env.PD.put(key, JSON.stringify(st));
    return { ...out, step: "preview" };
  }
  if (st.done || st.held) return { ...out, step: st.done ? "done" : "held" };
  if (!st.approved && env.ML_AUTO === "1" && now - st.preview > DAY4 * 1e3) st.approved = st.preview + DAY4 * 1e3;
  if (!st.approved) return { ...out, step: "waiting" };
  if (now < sendFrom(st.preview)) return { ...out, step: "approved" };
  const page2 = await env.PD.list({ prefix: "ml:", cursor: st.cursor || void 0, limit: 50 });
  for (const k of page2.keys || []) {
    if (out.sent + out.failed >= ML_BATCH) break;
    const h = k.name.slice(3), mark = "ms:" + latest + ":" + h;
    if (await env.PD.get(mark)) continue;
    const rec = await env.PD.get(k.name, "json").catch(() => null);
    if (!rec || await env.PD.get("mx:" + h)) continue;
    await env.PD.put(mark, "1", { expirationTtl: ML_SENT_KEEP });
    const mail = await build(env, base, deps, rec, st.month, h).catch(() => null);
    const ok = !!mail && await deps.send(rec.e, mail).catch(() => false);
    ok ? out.sent++ : out.failed++;
  }
  st.sent += out.sent;
  st.failed += out.failed;
  if (out.sent + out.failed < ML_BATCH) {
    if (page2.list_complete) st.done = true;
    else st.cursor = page2.cursor;
  }
  await env.PD.put(key, JSON.stringify(st));
  return { ...out, step: st.done ? "done" : "sending" };
}
async function count(env) {
  let n = 0, cursor;
  do {
    const r = await env.PD.list({ prefix: "ml:", cursor, limit: 1e3 });
    n += (r.keys || []).length;
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  return n;
}
async function build(env, base, deps, rec, month, h) {
  if (!rec) return null;
  let district = rec.d ? await deps.district(rec.d).catch(() => null) : null;
  const slug = district && district.town || rec.t || "stoke-on-trent";
  const town = await deps.town(slug).catch(() => null);
  if (!town) return null;
  if (district && district.town !== town.slug) district = null;
  const hh = h === "preview" ? "0".repeat(40) : h;
  const since = new Date(rec.since || Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
  let home = null;
  if (deps.home) home = await deps.home(h === "preview" ? null : h, rec).catch(() => null);
  return monthlyMail({
    town,
    district,
    base,
    month,
    home,
    news: await deps.news(slug).catch(() => []) || [],
    sub: { first: rec.first || "", since, stop: await link(env, base, "stop", hh), change: await link(env, base, "area", hh) }
  });
}
async function office(env, req, url, what, now = Date.now()) {
  const m = String(url.searchParams.get("m") || "");
  if (!env.PD || !/^\d{8}$/.test(m) || !await verify(env, "ml" + what + "|" + m, url.searchParams.get("s"))) return { state: "bad" };
  const st = await env.PD.get("mm:" + m, "json").catch(() => null);
  if (!st) return { state: "bad" };
  const total = await count(env);
  if (req.method !== "POST") return { state: "ask", st, total };
  if (what === "go") {
    st.approved = now;
    st.held = null;
  } else st.held = now;
  await env.PD.put("mm:" + m, JSON.stringify(st));
  return { state: what === "go" ? "approved" : "held", st, total, from: sendFrom(st.preview) };
}

// src/mlpages.js
var esc4 = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var crumbs = '<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/market-reports">Market reports</a></div>';
var page = (title, h1, body, status = 200) => ({
  path: "",
  title: title + " | Assured Estates",
  desc: "",
  h1,
  noindex: true,
  status,
  main: `<div class="wrap rp">${CSS2}${ML_CSS}${crumbs}<div class="layout"><article><h1>${esc4(h1)}</h1>${body}</article></div></div>`
});
var back = '<div class="rp-cta"><a class="btn" href="/market-reports">See all house price reports</a><a class="btn rp-ghost" href="/privacy">Privacy notice</a></div>';
var MAILTO = '<a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>';
var BAD = `The link was incomplete, perhaps cut short by your email program. Write to ${MAILTO} and we will sort it out by hand.`;
function confirmPage(r) {
  if (r.state === "ask") return page("Confirm your monthly email", "Confirm your monthly house price email", `<p class="lede">Press the button to start getting our monthly house price update. One email a month, and every one has an unsubscribe link.</p><form method="post" class="ml-one"><button class="btn" type="submit">Confirm my email</button></form>`);
  if (r.state === "done") return page("Confirmed", "You are signed up", `<p class="lede">Your first monthly house price update arrives after the next figures come out, early in the month. Every email has an unsubscribe link.</p>${back}`);
  if (r.state === "expired") return page("Link expired", "That link has expired", `<p class="lede">Confirm links last three days. Use the sign-up box on any house price report to get a new one.</p>${back}`, 410);
  return page("Link not recognised", "That link did not work", `<p class="lede">${BAD}</p>${back}`, 400);
}
function stopPage2(ok) {
  if (ok === "ask") return page("Unsubscribe", "Stop the monthly house price email?", `<p class="lede">Press the button and we will take your email address off the monthly house price list.</p><form method="post" class="ml-one"><button class="btn" type="submit">Unsubscribe</button></form><p>If you would rather keep getting it, close this page and nothing changes.</p>`);
  return ok ? page("Unsubscribed", "You will not get the monthly email again", `<p class="lede">We have taken your email address off the monthly house price list. You do not need to do anything else.</p><p>To have your other details removed too, write to ${MAILTO}.</p>${back}`) : page("Unsubscribe link not recognised", "That link did not work", `<p class="lede">${BAD}</p>${back}`, 400);
}
function areaPage(r, towns) {
  if (r.state === "gone") return page("Not on the list", "This address is not on the monthly list", `<p class="lede">It may have been unsubscribed already. Use the sign-up box on any house price report to join again.</p>${back}`, 410);
  if (r.state === "bad") return page("Link not recognised", "That link did not work", `<p class="lede">${BAD}</p>${back}`, 400);
  const rec = r.rec || {};
  const opts = towns.map((t) => `<option value="${esc4(t.slug)}"${t.slug === rec.t ? " selected" : ""}>${esc4(t.name)}</option>`).join("");
  const saved = r.state === "saved" ? `<p class="ml-ok">Saved. Your next email covers ${esc4((towns.find((t) => t.slug === rec.t) || {}).name || "your area")}${rec.d ? " and " + esc4(rec.d) : ""}.</p>` : "";
  return page("Change my area", "Change the area in your monthly email", `${saved}<form method="post" class="ml-area">
<label>Town or county<select name="t">${opts}</select></label>
<label>Your postcode <i>(optional, for your own postcode area)</i><input name="pc" value="${esc4(rec.d || "")}" maxlength="8" autocapitalize="characters" placeholder="ST4 1AA"></label>
${r.bad ? '<p class="ml-bad">Please pick a town from the list.</p>' : ""}<button class="btn" type="submit">Save</button></form>`);
}
function officePage(what, r, when) {
  if (r.state === "bad") return page("Link not recognised", "That link did not work", `<p class="lede">The link is incomplete or for another month.</p>`, 400);
  const n = r.total + (r.total === 1 ? " person" : " people");
  if (r.state === "ask") {
    if (r.st && r.st.done) return page("Already sent", "This month's email has gone", `<p class="lede">It went to ${r.st.sent} ${r.st.sent === 1 ? "person" : "people"}.</p>`);
    return what === "go" ? page("Send this month's email", "Send the " + r.st.month + " house price email?", `<p class="lede">It goes to ${n} on the list, from 10am UK time on Tuesday at the earliest.</p><form method="post" class="ml-one"><button class="btn" type="submit">Send to everyone</button></form>`) : page("Hold this month's email", "Hold the " + r.st.month + " house price email?", `<p class="lede">Nobody gets it this month. Next month's figures start a new preview as usual.</p><form method="post" class="ml-one"><button class="btn" type="submit">Hold this month</button></form>`);
  }
  return r.state === "approved" ? page("Approved", "Approved", `<p class="lede">The ${esc4(r.st.month)} email goes to ${n}, starting ${esc4(when)}.</p>`) : page("Held", "Held", `<p class="lede">The ${esc4(r.st.month)} email will not be sent.</p>`);
}
function signupBox(name, slug, d) {
  return `${ML_CSS}<div class="ml-box" data-ml-box><p class="ml-k">Free monthly email</p><h2 class="ml-h">Get ${esc4(name)} house prices by email each month</h2>
<p class="ml-p">One short email a month with the latest sold prices for ${esc4(name)} and your postcode, straight from HM Land Registry. Unsubscribe any time.</p>
<form class="ml-f" novalidate data-t="${esc4(slug)}"><label><b class="ml-l">Email</b><input type="email" name="email" autocomplete="email" autocapitalize="off" spellcheck="false" required></label>
<label><b class="ml-l">Your postcode <i>(optional)</i></b><input type="text" name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="8" value="${d ? esc4(d) + " " : ""}"></label>
<input class="ml-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="ml-ts"></div><button type="submit">Send me the monthly update</button></form>
<p class="ml-s" role="status">We email you once to confirm first. We use your email address only for this update. <a href="/privacy">Privacy notice</a>.</p></div>${ML_JS}`;
}
var ML_CSS = `<style id="ml-css">.ml-box{background:#1E2328;color:#fff;margin:36px 0;padding:28px 28px 22px}.rp .ml-box p.ml-k{margin:0 0 6px!important;font-size:12.5px!important;letter-spacing:.12em;text-transform:uppercase;color:#C9D3DC}
.rp .ml-box h2.ml-h{margin:0 0 10px!important;color:#fff!important;font-size:24px!important;line-height:1.25!important;border:0!important;padding:0!important}.rp .ml-box p.ml-p{margin:0 0 18px!important;color:#D7DDE3!important;font-size:16px;line-height:1.55;max-width:640px}
.ml-f{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}.ml-f label{display:flex;flex-direction:column;gap:6px;font-size:14.5px;color:#fff;flex:1 1 220px;min-width:0}
.ml-f .ml-l{display:block;font-weight:600}.ml-f .ml-l i{font-style:normal;font-weight:400;color:#C9D3DC}
.ml-f input{font:inherit;font-size:16px;border:0;border-radius:0;padding:13px 14px;background:#fff;color:#1E2328;min-height:50px;box-sizing:border-box;width:100%}
.ml-f input.ml-bad,.ml-f input.ml-bad:focus{box-shadow:0 0 0 3px #F2B8B5!important}.rp .ml-box .ml-s strong{display:block;margin:0 0 4px;font-size:15px;font-weight:700;color:#fff}.ml-f button{font:inherit;font-weight:700;font-size:16px;background:#fff;color:#1E2328;border:0;border-radius:0;padding:15px 22px;cursor:pointer;min-height:50px}
.ml-f button[disabled]{opacity:.6;cursor:wait}.ml-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}.ml-ts:empty{display:none}.ml-ts{flex:1 1 100%}
.rp .ml-box p.ml-s{margin:16px 0 0!important;font-size:13.5px!important;line-height:1.5;color:#C9D3DC!important}.rp .ml-box .ml-s a{color:#fff!important}.rp .ml-box p.ml-s.ml-done{font-size:16px!important;color:#fff!important;font-weight:600}
.ml-one{margin:18px 0}.ml-one .btn{min-height:44px}.ml-area{display:grid;gap:14px;max-width:420px;margin:18px 0}.ml-area label{display:grid;gap:6px;font-weight:600}.ml-area i{font-style:normal;font-weight:400;color:#56606A}
.ml-area select,.ml-area input{font:inherit;font-size:16px;padding:12px;border:1.5px solid #C6CDD4;border-radius:0}.ml-ok{background:#E8F5EC;color:#14532D;padding:12px 14px}.ml-bad{color:#B3261E}
@media(max-width:600px){.ml-box{padding:22px 18px 18px}.ml-f button{flex:1 1 100%}.rp .ml-box h2.ml-h{font-size:21px!important}}</style>`;
var ML_JS = `<script>(function(){var b=document.querySelector('[data-ml-box]');if(!b||b.dataset.on)return;b.dataset.on=1;var f=b.querySelector('form'),s=b.querySelector('.ml-s'),w=null,tok='',want=false,s0=s.innerHTML;
function ts(cb){if(window.turnstile)return cb();var n=0,x=document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');if(!x){x=document.createElement('script');x.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';x.async=true;x.onerror=function(){n=80;if(x.remove)x.remove();};document.head.appendChild(x);}var t=setInterval(function(){if(window.turnstile||++n>80){clearInterval(t);cb();}},100);}
function go(){want=false;var fd=new FormData(f);fd.append('t',f.dataset.t);fd.append('cf-turnstile-response',tok);var btn=f.querySelector('button');btn.disabled=true;
fetch('/register/monthly',{method:'POST',body:fd}).then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw 0;s.className='ml-s ml-done';s.textContent=j.state==='already'?'You are already on the list. Look out for the next email early next month.':'Nearly done: we have sent you an email. Press the button in it to confirm.';f.hidden=true;if(window.umami)umami.track('Monthly email sign-up');}).catch(function(){btn.disabled=false;s.textContent='That did not go through. Please try again, or call 0121 815 0208.';tok='';if(w!==null&&window.turnstile)turnstile.reset(w);});}
f.email.addEventListener('input',function(){var em=f.email;if(em.classList.contains('ml-bad')){em.classList.remove('ml-bad');em.removeAttribute('aria-invalid');s.innerHTML=s0;}});
f.addEventListener('submit',function(e){e.preventDefault();var em=f.email;em.classList.remove('ml-bad');em.removeAttribute('aria-invalid');if(!/^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$/i.test(em.value.trim())){want=false;em.classList.add('ml-bad');em.setAttribute('aria-invalid','true');s.className='ml-s';s.innerHTML='<strong>'+(em.value.trim()?'Please check the email address, for example name@example.com.':'Please enter your email address.')+'</strong> '+s0;em.focus();return;}
want=true;if(tok)return go();var btn=f.querySelector('button');btn.disabled=true;s.textContent='Checking, one moment...';
ts(function(){btn.disabled=false;if(!window.turnstile){want=false;s.textContent='The security check did not load. Please try again, or call 0121 815 0208.';return;}if(w===null)w=turnstile.render(b.querySelector('.ml-ts'),{sitekey:'0x4AAAAAAGbGdV-0Ls9gjPTq',appearance:'interaction-only',callback:function(t){tok=t;if(want)go();},'error-callback':function(){if(want){want=false;s.textContent='The security check did not work. Please try again, or call 0121 815 0208.';}}});else turnstile.execute(w);});});})();<\/script>`;

// src/track.js
var TYPES = { D: "detached house", S: "semi-detached house", T: "terraced house", F: "flat" };
var TYPES_PL = { D: "detached houses", S: "semi-detached houses", T: "terraced houses", F: "flats" };
var MONTHS5 = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var esc5 = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var gbp4 = (n) => "\xA3" + Math.round(n).toLocaleString("en-GB");
var round = (x) => x < 1e5 ? Math.round(x / 500) * 500 : Math.round(x / 1e3) * 1e3;
var DIST2 = /^[A-Z]{1,2}[0-9][0-9A-Z]?$/;
function splitPc(pcIn) {
  const p = String(pcIn || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/.exec(p);
  return m ? { d: m[1], pc: m[1] + " " + m[2] } : null;
}
function around(y, year, min) {
  let sum = 0, n = 0;
  for (const k of [year - 1, year, year + 1]) {
    const v = y && y[String(k)];
    if (v) {
      sum += v[0] * v[1];
      n += v[1];
    }
  }
  return n >= min ? sum / n : null;
}
function estimate(h, sale, t) {
  if (!h || !sale || !(sale.price > 1e4) || !/^\d{6}$/.test(String(sale.ym))) return null;
  const year = Math.floor(sale.ym / 100), latestYm = Math.floor(h.latest / 100);
  const monthsAgo = (Math.floor(latestYm / 100) - year) * 12 + latestYm % 100 - sale.ym % 100;
  if (monthsAgo < 0) return null;
  let key = TYPES[t] ? t : "A", now = h.r && h.r[key], then = key !== "A" ? around(h.y[key], year, 30) : null;
  if (!now || now[1] < 20 || !then) {
    key = "A";
    now = h.r && h.r.A;
    then = around(h.y.A, year, 30);
  }
  if (!now || !then) return null;
  const ratio = monthsAgo < 12 ? 1 : Math.min(4, Math.max(0.5, now[0] / then));
  const mid = sale.price * ratio, years = monthsAgo / 12;
  const spread = Math.min(0.15, 0.05 + 5e-3 * years);
  return { mid: round(mid), lo: round(mid * (1 - spread)), hi: round(mid * (1 + spread)), ratio: Math.round((ratio - 1) * 1e3) / 10, key, year, gain: round(mid - sale.price), years: Math.round(years * 10) / 10 };
}
function typical(h, t) {
  const v = h && h.now && (h.now[t] || h.now.A);
  if (!v || v[3] < 5) return null;
  return { mid: v[0], lo: v[1], hi: v[2], n: v[3], key: h.now[t] ? t : "A" };
}
function meter(h, chg, live) {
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
    parts.push({ k: "Competition", pt, max: 2, txt: "about " + Math.round(m * 10) / 10 + " months of homes for sale at the current pace of sales." });
  }
  const max = parts.reduce((s, p) => s + p.max, 0);
  if (max < 4) return null;
  const score = Math.round(parts.reduce((s, p) => s + p.pt, 0) / max * 10);
  const band = score >= 8 ? 3 : score >= 6 ? 2 : score >= 4 ? 1 : 0;
  let timing = null;
  if (h && h.m && h.m.reduce((s, x) => s + x, 0) >= 60) {
    const order = h.m.map((n, i) => [n, i]).sort((x, y) => y[0] - x[0]);
    const top = order.slice(0, 2).map((x) => x[1]).sort((x, y) => x - y);
    timing = { top, list: top.map((i) => (i + 8) % 12) };
  }
  return { score, band, word: ["Buyers' market", "Steady market", "Sellers' market", "Strong sellers' market"][band], parts, timing };
}
function liveOf(liveMap, ds) {
  const pick = (k) => {
    const v = ds.map((d) => liveMap && liveMap[d] && liveMap[d][k]).filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
    return v.length ? v[Math.floor(v.length / 2)] : null;
  };
  const o = { sp: pick("sp"), dom: pick("dom"), moi: pick("moi") };
  return o.sp == null && o.dom == null && o.moi == null ? null : o;
}
var arcPt = (v) => {
  const a = Math.PI * (1 - v / 10);
  return (140 + 110 * Math.cos(a)).toFixed(1) + " " + (140 - 110 * Math.sin(a)).toFixed(1);
};
var ARCS = [[0, 3.5, "#E6E0D6"], [3.5, 5.5, "#FBD9B8"], [5.5, 7.5, "#F8A866"], [7.5, 10, "#F47B20"]].map(([a, b, c]) => `<path d="M${arcPt(a)} A110 110 0 0 1 ${arcPt(b)}" stroke="${c}" stroke-width="24" fill="none"/>`).join("");
function meterHtml(m, place, id) {
  if (!m) return "";
  const ang = Math.PI * (1 - m.score / 10), x = 140 + 92 * Math.cos(ang), y = 140 - 92 * Math.sin(ang);
  const t = m.timing ? `<li><b>Timing:</b> over the last two years the busiest months for completed sales here were ${MONTHS5[m.timing.top[0]]} and ${MONTHS5[m.timing.top[1]]}. A sale often takes about four months from going on the market to completion, so homes listed around ${MONTHS5[m.timing.list[0]]} or ${MONTHS5[m.timing.list[1]]} tend to complete in those months.</li>` : "";
  return `${METER_CSS}<section class="tmm" id="${esc5(id || "good-time-to-sell")}" aria-labelledby="tmm-h"><h2 id="tmm-h">Is now a good time to sell in ${esc5(place)}?</h2>
<div class="tmm-in"><div class="tmm-g"><svg viewBox="0 0 280 156" role="img" aria-label="${esc5(m.word)}, ${m.score} out of 10">${ARCS}<line x1="140" y1="140" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#23262B" stroke-width="6" stroke-linecap="round"/><circle cx="140" cy="140" r="10" fill="#23262B"/></svg>
<b class="tmm-w">${esc5(m.word)}</b><span class="tmm-s">${m.score} out of 10 \xB7 updated monthly</span></div>
<div class="tmm-r"><ul>${m.parts.map((p) => `<li><b>${esc5(p.k)}:</b> ${esc5(p.txt)}</li>`).join("")}${t}</ul>
<div class="tmm-st">${["Buyers' market", "Steady", "Sellers' market", "Strong"].map((w2, i) => `<span${i === m.band ? ' class="on"' : ""}>${w2}</span>`).join("")}</div>
<p class="tmm-cta"><a class="tmm-btn" href="/track-my-home">What is my home worth?</a><a class="tmm-btn tmm-wa" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></p>
<p class="tmm-n">A guide worked out from HM Land Registry sales and homes currently on the market, not advice. Every home is different: a free valuation tells you what yours would sell for.</p></div></div></section>`;
}
var METER_CSS = `<style id="tmm-css">.tmm{margin:34px 0;padding:26px;background:#FBF7F2;border:1px solid #E6E0D6;border-radius:14px}.tmm h2{margin:0 0 16px!important;border:0!important;padding:0!important}
.tmm-in{display:grid;grid-template-columns:260px 1fr;gap:26px;align-items:center}.tmm-g{background:#fff;border:1px solid #E6E0D6;border-radius:12px;padding:16px 14px;text-align:center}.tmm-g svg{width:100%;max-width:240px;height:auto;display:block;margin:0 auto}
.tmm-w{display:block;font-family:Fraunces,Georgia,serif;font-size:24px;line-height:1.2;margin-top:6px;color:#23262B}.tmm-s{display:block;font-size:13.5px;color:#5B5E66;margin-top:4px}
.tmm-r ul{margin:0 0 14px;padding-left:20px}.tmm-r li{margin:0 0 8px;line-height:1.5}.tmm-st{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 16px}.tmm-st span{background:#fff;border-radius:8px;padding:9px 4px;font-size:13px;text-align:center;color:#5B5E66}.tmm-st span.on{background:#23262B;color:#fff;font-weight:700}
.tmm-cta{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 10px!important}a.tmm-btn{display:inline-block;background:#F47B20;color:#fff!important;text-decoration:none!important;font-weight:700;border-radius:999px;padding:13px 20px;min-height:44px;box-sizing:border-box}a.tmm-btn.tmm-wa{background:#25D366;color:#0B3D1F!important}
.tmm-n{font-size:13px!important;color:#5B5E66!important;margin:0!important}@media(max-width:760px){.tmm{padding:20px 16px}.tmm-in{grid-template-columns:1fr}.tmm-st{grid-template-columns:repeat(2,1fr)}}</style>`;
function streetFor(sd, homeLabel) {
  if (!sd || !sd.streets || !homeLabel) return null;
  const L = " " + String(homeLabel).toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
  let best = null;
  for (const [slug, s] of Object.entries(sd.streets)) {
    const n = " " + s.s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
    if (L.includes(n) && (!best || n.length > best.n)) best = { slug, s, n: n.length };
  }
  return best ? { slug: best.slug, name: best.s.s, sales: (best.s.sales || []).slice(0, 5).map((x) => ({ ym: x[0], price: x[1], t: x[2] })) } : null;
}
function apiResult({ pc, t, sale, home, h, d, sd, live }) {
  const est = sale ? estimate(h, sale, t) : null;
  const typ = typical(h, t);
  const st = streetFor(sd, home);
  const m = meter(h, d && d.chg, live);
  return {
    ok: true,
    pc,
    d: d.d,
    area: d.name,
    town: d.town_name,
    townSlug: d.town,
    home: home || "",
    est,
    typ,
    typeWord: TYPES[t] || "home",
    typePl: TYPES_PL[t] || "homes",
    sale: sale || null,
    street: st ? { name: st.name, url: "/house-prices/" + d.d.toLowerCase() + "/" + st.slug, sales: st.sales } : null,
    report: "/house-prices/" + d.d.toLowerCase(),
    meter: m ? { score: m.score, word: m.word, band: m.band } : null,
    upTo: d.latest
  };
}
var json4 = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
var EMAIL3 = /^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i;
function cleanHome(x) {
  if (!x || typeof x !== "object") return null;
  const e = String(x.e || "").trim();
  const pcs = splitPc(x.pc);
  if (e.length > 120 || !EMAIL3.test(e) || !pcs) return null;
  const t = TYPES[x.t] ? x.t : "";
  const p = Math.round(+x.p || 0), ym = Math.round(+x.ym || 0);
  const first = String(x.first || "").trim().split(/\s+/)[0].replace(/[^A-Za-z\u00C0-\u024F'-]/g, "").slice(0, 30);
  const home = String(x.home || "").replace(/[^A-Za-z0-9 ,.'\/-]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
  return { e, first: first ? first[0].toUpperCase() + first.slice(1).toLowerCase() : "", pc: pcs.pc, d: pcs.d, t, home, p: p > 1e4 && p < 2e7 ? p : 0, ym: ym >= 199501 && ym <= 210012 ? ym : 0 };
}
async function save(env, req, now = Date.now()) {
  if (!env.PD) return json4({ error: "off" }, 503);
  if (req.method !== "POST" || +(req.headers.get("content-length") || 0) > 2e3) return json4({ error: "bad" }, 400);
  const x = cleanHome(await req.json().catch(() => null));
  if (!x) return json4({ error: "bad" }, 400);
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (cache) {
    const ip = req.headers.get("cf-connecting-ip") || "x";
    const gate = new Request("https://gate.invalid/tk/" + encodeURIComponent(ip) + "/" + Math.floor(now / 6e4));
    const hit = await cache.match(gate), n = hit ? +await hit.text() : 0;
    if (n >= 5) return json4({ error: "slow" }, 429);
    await cache.put(gate, new Response(String(n + 1), { headers: { "cache-control": "max-age=70" } }));
  }
  const h = await hashOf2(x.e);
  const { e, ...rest } = x;
  await env.PD.put("tp:" + h, JSON.stringify({ ...rest, at: new Date(now).toISOString() }), { expirationTtl: 3 * 86400 });
  return json4({ ok: true });
}
function trackPage(base, opts = {}) {
  const me = opts.me || null;
  const title = me ? "Your home's value: " + me.home : "Track what your home is worth | Free monthly home value updates";
  const desc = "Find what you paid from HM Land Registry records, see what your home is likely worth now, and get a fresh figure by email every month. Free, for homes across Staffordshire and the Midlands.";
  const ld2 = me ? null : { "@context": "https://schema.org", "@type": "WebApplication", name: "Track my home", url: base + "/track-my-home", applicationCategory: "FinanceApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" }, provider: { "@type": "RealEstateAgent", name: "Assured Estates", url: base + "/", telephone: "+441218150208" } };
  const pre = me ? ` data-me="${esc5(JSON.stringify({ pc: me.pc, t: me.t, home: me.home, p: me.p, ym: me.ym }))}"` : "";
  const main = `${PAGE_CSS}<div class="tk" id="tk"${pre}>
<div class="tk-wrap"><nav class="tk-crumbs"><a href="/">Home</a><span>/</span><a href="/sell">Sell</a><span>/</span>Track my home</nav>
<h1>${me ? "Your home's value this month" : "Track what your home is worth"}</h1>
<p class="tk-lead">${me ? "The latest figure for your home, worked out again from this month's HM Land Registry sales." : "Type your postcode and house number. We find what was paid for it in HM Land Registry records, show what it is likely worth now, and can email you a fresh figure every month. Free, and you can stop any time."}</p>
<div class="tk-grid"><form class="tk-pane tk-form" novalidate>
<label><b>Postcode</b><input name="pc" autocomplete="postal-code" autocapitalize="characters" maxlength="8" required value="${me ? esc5(me.pc) : ""}" placeholder="e.g. ST4 7AB"></label>
<label><b>House number or name</b><input name="a" autocomplete="address-line1" maxlength="60" required value="${me ? esc5(me.home) : ""}" placeholder="e.g. 12 or Rose Cottage"></label>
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
  return { path: "/track-my-home", title, desc, main, ld: ld2, noindex: !!me };
}
var PAGE_CSS = `<style id="tk-css">.tk{color:#23262B;font-family:"DM Sans",system-ui,sans-serif}.tk-wrap{max-width:1180px;margin:0 auto;padding:30px 22px}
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
var PAGE_JS = `<script>(function(){var root=document.getElementById('tk');if(!root||root.dataset.on)return;root.dataset.on=1;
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
})();<\/script>`;
function homeForMail(rec, hd) {
  if (!rec) return null;
  const est = rec.p && rec.ym ? estimate(hd, { price: rec.p, ym: rec.ym }, rec.t) : null;
  const typ = est ? null : typical(hd, rec.t);
  if (!est && !typ) return null;
  return { label: (rec.home ? rec.home + ", " : "") + rec.pc, lo: (est || typ).lo, hi: (est || typ).hi, paid: rec.p || 0, paidYm: rec.ym || 0, gain: est ? est.gain : null, typical: !est, typeWord: TYPES[rec.t] || "home", d: rec.d };
}
var AREA_BAR_JS = `(function(){try{if(window.__aeBar)return;window.__aeBar=1;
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

// src/index.js
var DATA_DEFAULT = "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data/reports";
var DATA_TTL = 10 * 60 * 1e3;
var SHELL_TTL = 60 * 1e3;
var SHELL_EDGE = 600;
var SHELL_HEAVY_EDGE = 60;
var leanFrame = (h) => h.includes('rel="stylesheet" href="/_po2/');
var okFrame = (h) => h.includes("<main") && h.includes("</main>") && h.includes("</head>");
var mem3 = /* @__PURE__ */ new Map();
var PLAIN = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>x</title><link rel="stylesheet" href="/guides/guides.css?c=3"></head><body><header style="padding:18px 32px;font:800 22px Helvetica,Arial,sans-serif"><a href="/" style="color:#181A1F;text-decoration:none">Assured Estates</a></header><main></main><footer style="padding:30px 32px;color:#5B5E66;font:14px Helvetica,Arial,sans-serif">Assured Estates is a trading name of Assured Estates Group Limited.</footer></body></html>`;
var origin = (env, req) => env.SITE_ORIGIN || new URL(req.url).origin;
async function data(env, file) {
  const key = "d:" + file, hit = mem3.get(key);
  if (hit && Date.now() - hit.at < DATA_TTL) return hit.v;
  try {
    const b = Math.floor(Date.now() / DATA_TTL);
    const r = await fetch((env.DATA_URL || DATA_DEFAULT).replace(/\/$/, "") + "/" + file + "?b=" + b, { cf: { cacheTtl: 600, cacheEverything: true } });
    if (!r.ok) throw new Error("data " + file + " " + r.status);
    const v = await r.json();
    mem3.set(key, { at: Date.now(), v });
    return v;
  } catch (e) {
    console.log(String(e));
    if (hit) return hit.v;
    throw e;
  }
}
async function shell(env, req) {
  const acct = /(?:^|;\s*)ae_in=1(?:;|$)/.test(req.headers.get("cookie") || "") ? "1" : "0";
  const key = "s:" + acct, hit = mem3.get(key);
  if (hit && Date.now() - hit.at < SHELL_TTL) return hit.v;
  const edge = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const edgeKey = new Request(origin(env, req) + "/house-prices/__frame?a=" + acct + "&v=2&b=" + Math.floor(Date.now() / 6e5));
  if (edge) {
    try {
      const c = await edge.match(edgeKey), html = c ? await c.text() : "";
      if (okFrame(html)) {
        mem3.set(key, { at: Date.now(), v: html });
        return html;
      }
    } catch (e) {
      console.log("frame cache read", String(e));
    }
  }
  if (env.SITE) {
    try {
      const get = async () => {
        const r = await env.SITE.fetch(new Request(origin(env, req) + "/glossary", { headers: { "user-agent": "assured-reports", ...acct === "1" ? { cookie: "ae_in=1" } : {} } }));
        const h = r.ok ? await r.text() : "";
        return { status: r.status, html: okFrame(h) ? h : "" };
      };
      const first = await get();
      let html = first.html;
      if (html && !leanFrame(html)) {
        try {
          const again = await get();
          if (again.html && leanFrame(again.html)) html = again.html;
        } catch (e) {
          console.log("shell second try", String(e));
        }
      }
      if (html) {
        mem3.set(key, { at: Date.now(), v: html });
        if (edge) {
          try {
            await edge.put(edgeKey, new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": `public, max-age=${leanFrame(html) ? SHELL_EDGE : SHELL_HEAVY_EDGE}` } }));
          } catch (e) {
            console.log("frame cache write", String(e));
          }
        }
        return html;
      }
      console.log("shell: unexpected page", first.status);
    } catch (e) {
      console.log("shell fail", String(e));
    }
  }
  return hit ? hit.v : PLAIN;
}
var busy2 = () => new Response("This page is being updated. Please try again in a few minutes.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "120", "cache-control": "no-store", "x-robots-tag": "noindex" } });
var redirect = (to) => new Response(null, { status: 301, headers: { location: to, "cache-control": "public, max-age=3600" } });
async function respond(env, req, page2) {
  const html = merge(await shell(env, req), page2, origin(env, req));
  return new Response(html, { status: page2.status || 200, headers: {
    "content-type": "text/html; charset=utf-8",
    "cache-control": page2.noindex ? "no-store" : "public, max-age=300",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    ...page2.noindex ? { "x-robots-tag": "noindex" } : {}
  } });
}
async function market(env, ctx, req, districts, wait, st) {
  try {
    const now = Math.floor(Date.now() / 1e3);
    const m = await forPage(env, districts, now);
    if (req.method === "GET" && m.todo.length) {
      const D = m.missing[0] || m.todo[0];
      if (st) st.ran = true;
      if (wait && m.missing.includes(D)) {
        const s = show(await refresh(env, D, now), now);
        if (s) m.live[D] = s;
      } else if (ctx && ctx.waitUntil) ctx.waitUntil(refresh(env, D, now));
    }
    return m.live;
  } catch (e) {
    console.log("market fail", String(e));
    return {};
  }
}
async function local(env, ctx, req, spec, st) {
  try {
    const l = await localFor(env, spec, Math.floor(Date.now() / 1e3));
    if (l.job && req.method === "GET" && !(st && st.ran) && ctx && ctx.waitUntil) ctx.waitUntil(l.job());
    return l;
  } catch (e) {
    console.log("local fail", String(e));
    return { loc: {}, all: {}, flood: null };
  }
}
var FU_EVERY = 30 * 60;
var fuLast = 0;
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
  return run(env, base, send, now);
}
var ML_EVERY = 4 * 60;
var ML_OFFICE = "enquiries@assuredestates.co.uk";
var ML_FIRST = "20261031";
var mlLast = 0;
function withBox(env, page2, name, slug, d) {
  if (env.ML_BOX === "0" || !slug || !page2.main.includes('<h2 id="types">')) return page2;
  return { ...page2, main: page2.main.replace('<h2 id="types">', () => signupBox(name, slug, d) + '<h2 id="types">') };
}
function withMeter(page2, m, place) {
  if (!m || env_off(page2)) return page2;
  const html = meterHtml(m, place);
  const at = page2.main.indexOf('<div class="ml-box"') >= 0 ? page2.main.indexOf('<style id="ml-css">') : page2.main.indexOf('<h2 id="types">');
  if (at < 0) return page2;
  return { ...page2, main: page2.main.slice(0, at) + html + page2.main.slice(at) };
}
var env_off = (page2) => !page2 || !page2.main;
async function trackApi(env, ctx, req, url, index) {
  const pcs = splitPc(url.searchParams.get("pc"));
  if (!pcs) return jsonOut({ ok: false, error: "pc" }, 400, 0);
  const dist = index.districts.find((x) => x.d === pcs.d);
  if (!dist) return jsonOut({ ok: false, error: "area" }, 404, 3600);
  const t = TYPES[url.searchParams.get("t")] ? url.searchParams.get("t") : "";
  const price = Math.round(+url.searchParams.get("p") || 0), ym = Math.round(+url.searchParams.get("ym") || 0);
  const sale = price > 1e4 && price < 2e7 && ym >= 199501 && ym <= 210012 ? { price, ym, type: t } : null;
  const home = String(url.searchParams.get("home") || "").replace(/[^A-Za-z0-9 ,.'\/-]/g, "").slice(0, 80);
  const [h, d, sd] = await Promise.all([data(env, `hpi/${dist.d}.json`).catch(() => null), data(env, `district/${dist.d}.json`), data(env, `street/${dist.d}.json`).catch(() => null)]);
  if (!h) return jsonOut({ ok: false, error: "area" }, 404, 600);
  const m = await forPage(env, [dist.d], Math.floor(Date.now() / 1e3)).catch(() => ({ live: {} }));
  return jsonOut(apiResult({ pc: pcs.pc, t, sale, home, h, d, sd, live: (m.live || {})[dist.d] }), 200, 0);
}
function mlSend(env, base) {
  return async (to, mail) => {
    const body = await seal2(env, { to, subject: mail.subject, text: mail.text, html: mail.html }, Date.now());
    const r = await env.SITE.fetch(new Request(base + "/__ml/send", { method: "POST", headers: { "content-type": "application/json" }, body }));
    const j = await r.json().catch(() => null);
    return !!(j && j.ok);
  };
}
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
      const out = homeForMail(rec, hd);
      if (out) {
        const hh = key.slice(3);
        out.url = base + "/track-my-home/me?h=" + hh + "&s=" + await sign(env, "tkme|" + hh);
      }
      return out;
    },
    news: async (slug) => (await articles(slug)).map((a) => ({ title: a.title, href: a.href })).concat([{ title: "Estate agency or auction? The two-minute check", href: base + "/which-route" }]).slice(0, 3)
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
  return run2(env, base, deps, now);
}
async function monthlyRoute(env, req, url, p) {
  const base = origin(env, req);
  if (p === "/house-prices/ml/add") return add2(env, req, Date.now(), (await data(env, "index.json").catch(() => ({}))).towns || []);
  if (p === "/house-prices/ml/signup") return signup(env, req, base, mlSend(env, base));
  if (p === "/house-prices/ml/confirm") {
    const r = await confirm(env, req, url).catch(() => ({ state: "bad" }));
    if (r.tracker) {
      const me = base + "/track-my-home/me?h=" + r.h + "&s=" + await sign(env, "tkme|" + r.h);
      const hd = await data(env, `hpi/${r.tracker.d}.json`).catch(() => null);
      const fig = homeForMail(r.tracker, hd);
      const lines = [
        "New home tracker (confirmed): someone asked us to email their home's value every month.",
        "",
        "Name: " + (r.first || "(not given)"),
        "Email: " + r.e,
        "Home: " + (r.tracker.home ? r.tracker.home + ", " : "") + r.tracker.pc,
        "Type: " + (TYPES[r.tracker.t] || "not given"),
        r.tracker.p ? "Last sold: " + gbp4(r.tracker.p) + " in " + String(r.tracker.ym).slice(0, 4) + " (HM Land Registry)" : "Last sold: not found since 1995",
        fig ? "Our guide figure now: " + gbp4(fig.lo) + " to " + gbp4(fig.hi) : "",
        "",
        "Their page: " + me,
        "",
        "They asked for the monthly email only. A short personal note offering a free valuation is fine; please do not add them to anything else."
      ];
      const text = lines.filter((x, i) => x !== "" || i).join("\n");
      const esc22 = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
      await mlSend(env, base)(ML_OFFICE, {
        subject: "New home tracker: " + r.tracker.pc + (fig ? " (" + gbp4(fig.lo) + " to " + gbp4(fig.hi) + ")" : ""),
        text,
        html: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#23262B">' + lines.map((x) => esc22(x)).join("<br>") + "</div>"
      }).catch(() => false);
      return new Response(null, { status: 303, headers: { location: me, "cache-control": "no-store" } });
    }
    return respond(env, req, confirmPage(r));
  }
  if (p === "/house-prices/ml/stop") return respond(env, req, stopPage2(req.method === "POST" ? await stop2(env, url).catch(() => false) : await stopState2(env, url).catch(() => false)));
  if (p === "/house-prices/ml/area") {
    const towns = (await data(env, "index.json").catch(() => ({}))).towns || [];
    return respond(env, req, areaPage(await area(env, req, url, towns).catch(() => ({ state: "bad" })), towns));
  }
  if (p === "/house-prices/ml/go" || p === "/house-prices/ml/hold") {
    const what = p.endsWith("/go") ? "go" : "hold";
    const r = await office(env, req, url, what).catch(() => ({ state: "bad" }));
    const when = r.from ? new Date(r.from).toLocaleString("en-GB", { timeZone: "Europe/London", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }) : "";
    return respond(env, req, officePage(what, r, when));
  }
  return respond(env, req, notFoundPage());
}
async function siteUrls(env, req, index, base) {
  const locs = (xml) => [...String(xml).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => {
    try {
      return new URL(m[1]).pathname;
    } catch (e) {
      return "";
    }
  }).filter(Boolean);
  const viaSite = async (p) => {
    try {
      if (!env.SITE) return [];
      const r = await env.SITE.fetch(new Request(base + p, { headers: { accept: "application/xml" } }));
      return r.ok && /<urlset/.test(await r.clone().text()) ? locs(await r.text()) : [];
    } catch (e) {
      return [];
    }
  };
  const [main, news, ld2] = await Promise.all([viaSite("/sitemap.xml"), viaSite("/news/sitemap.xml"), viaSite("/local-data/sitemap.xml")]);
  let arts = [];
  if (!news.length) {
    try {
      const feed = (env.DATA_URL || DATA_DEFAULT).replace(/\/site-data\/reports\/?$/, "");
      const r = await fetch(feed + "/index.json", { cf: { cacheTtl: 600, cacheEverything: true } });
      if (r.ok) arts = ["/news", ...((await r.json()).articles || []).map((a) => "/news/" + a.slug)];
    } catch (e) {
    }
  }
  const own = locs(sitemapXml(index, base)).concat([TYPE_ROOT, ...["bungalows", "period-and-listed-homes", "new-build-resales", "mixed-use-and-flats-above-shops", "short-lease-flats"].map((x) => TYPE_ROOT + "/" + x), "/how-we-write-our-guides"]);
  return [.../* @__PURE__ */ new Set([...main, ...news, ...arts, ...ld2, ...own])];
}
var jsonOut = (o, status, age2) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": `public, max-age=${age2}`, "x-robots-tag": "noindex", "x-content-type-options": "nosniff" } });
var index_default = {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), raw = url.pathname;
    const agents = /^\/estate-agents-[a-z0-9-]+\/?$/i.test(raw);
    const aucPl = /^\/property-auction-[a-z0-9-]+\/?$/i.test(raw);
    const mine = raw === "/market-reports" || raw.startsWith("/market-reports/") || raw === "/house-prices" || raw.startsWith("/house-prices/") || /^\/house-valuation-[a-z0-9-]+\/?$/i.test(raw) || /^\/sell-my-house-fast-[a-z0-9-]+\/?$/i.test(raw) || /^\/estate-agent-fees-[a-z0-9-]+\/?$/i.test(raw) || /^\/(cash-house-buyers|list-my-house)-[a-z0-9-]+\/?$/i.test(raw) || agents || aucPl || /^\/sell-by-property-type(\/[a-z-]+)?\/?$/i.test(raw) || /^\/(site-map|how-we-write-our-guides)\/?$/i.test(raw) || /^\/probate-valuation\/?$/i.test(raw) || /^\/sell-at-auction\/?$/i.test(raw) || raw === "/track-my-home" || raw.startsWith("/track-my-home/");
    const pass = () => env.SITE ? env.SITE.fetch(req) : new Response("Not found", { status: 404 });
    if (!mine) return pass();
    const p = raw.replace(/\/+$/, "").toLowerCase();
    if (Object.hasOwn(MERGED, p) && (req.method === "GET" || req.method === "HEAD")) return redirect(MERGED[p] + url.search);
    if (p === "/house-prices/fu/add") return add(env, req);
    if (p.startsWith("/house-prices/ml/")) return monthlyRoute(env, req, url, p);
    if (p === "/track-my-home/save") return save(env, req);
    if (p === "/house-prices/fu/stop") return respond(env, req, stopPage(req.method === "POST" ? await stop(env, url).catch(() => false) : await stopState(env, url).catch(() => false)));
    if (req.method === "GET" && env.PD && env.SITE && env.PROPERTYDATA_KEY && ctx && ctx.waitUntil && Date.now() - fuLast > FU_EVERY * 1e3) {
      fuLast = Date.now();
      ctx.waitUntil(followUps(env, origin(env, req), fuLast).catch(() => null));
    }
    if (req.method === "GET" && env.PD && env.SITE && env.PROPERTYDATA_KEY && ctx && ctx.waitUntil && Date.now() - mlLast > ML_EVERY * 1e3) {
      mlLast = Date.now();
      ctx.waitUntil(monthlyRun(env, origin(env, req), mlLast).catch((e) => console.log("monthly run fail", String(e))));
    }
    if (agents || aucPl) {
      let known = false, blind = false;
      try {
        known = ((await data(env, "index.json")).places || []).some((x) => agents ? "/estate-agents-" + x.slug === p : x.ap && "/property-auction-" + x.slug === p);
      } catch (e) {
        blind = true;
        console.log("index fail", String(e));
      }
      if (!known) {
        const r = await pass();
        return blind && r.status === 404 ? busy2() : r;
      }
    }
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    if (p === "/house-prices") return redirect("/market-reports");
    if (p !== raw) return redirect(p + url.search);
    try {
      const base = origin(env, req);
      const index = await data(env, "index.json");
      if (p === "/probate-valuation") return respond(env, req, probatePage(index, base));
      if (p === "/track-my-home") return respond(env, req, trackPage(base));
      if (p === "/track-my-home/api") return trackApi(env, ctx, req, url, index);
      if (p === "/track-my-home/me") {
        const h = String(url.searchParams.get("h") || "");
        const rec = /^[0-9a-f]{40}$/.test(h) && env.PD && await verify(env, "tkme|" + h, url.searchParams.get("s")) ? await env.PD.get("tk:" + h, "json").catch(() => null) : null;
        return respond(env, req, rec ? trackPage(base, { me: rec }) : { ...trackPage(base), noindex: true });
      }
      if (p === "/house-prices/area-bar.js") return new Response(AREA_BAR_JS, { headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff" } });
      if (p === "/house-prices/api/area") {
        const D = String(url.searchParams.get("d") || "").toUpperCase();
        const dist = DIST2.test(D) && index.districts.find((x) => x.d === D);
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
        const st = {}, ds = pl.county ? [] : pl.districts.filter((d) => has.has(d)).slice(0, 1);
        const live = await market(env, ctx, req, ds, false, st);
        const l = await local(env, ctx, req, { districts: ds.slice(0, 1), place: pl.county ? null : { slug: pl.slug, streets: pl.streets } }, st);
        return respond(env, req, placePage(pl, index, base, { live, loc: l.loc, flood: l.flood, mapKey: env.GMAPS_KEY || "" }));
      }
      if (p === "/market-reports") return respond(env, req, hubPage(index, base));
      if (p === "/house-prices/sitemap.xml") return new Response(sitemapXml(index, base, await data(env, "street/index.json").catch(() => ({})), await data(env, "street/thin.json").catch(() => ({}))).replace("</urlset>", () => `<url><loc>${base}/track-my-home</loc></url>
</urlset>`), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
      const sf = /^\/sell-my-house-fast-([a-z0-9-]+)$/.exec(p);
      if (sf) {
        const town = index.towns.find((t2) => t2.slug === sf[1]);
        if (!town) return env.SITE ? env.SITE.fetch(req) : respond(env, req, notFoundPage());
        const t = await data(env, `town/${town.slug}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
        return respond(env, req, sellFastPage(t, index, base, { live }));
      }
      const cl = /^\/(cash-house-buyers|list-my-house)-([a-z0-9-]+)$/.exec(p);
      if (cl) {
        const set = cl[1] === "cash-house-buyers" ? CASH_TOWNS : LIST_TOWNS;
        const town = set.has(cl[2]) && index.towns.find((t2) => t2.slug === cl[2]);
        if (!town) return env.SITE ? env.SITE.fetch(req) : respond(env, req, notFoundPage());
        const t = await data(env, `town/${town.slug}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
        return respond(env, req, (cl[1] === "cash-house-buyers" ? cashPage : listPage)(t, index, base, { live }));
      }
      const ef = /^\/estate-agent-fees-([a-z0-9-]+)$/.exec(p);
      if (ef) {
        const town = index.towns.find((t2) => t2.slug === ef[1]);
        if (ef[1] === "solihull") return redirect("/guides/estate-agent-fees-solihull-compared");
        if (!town) return env.SITE ? env.SITE.fetch(req) : respond(env, req, notFoundPage());
        const t = await data(env, `town/${town.slug}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
        return respond(env, req, feesPage(t, index, base, { live }));
      }
      const v = /^\/house-valuation-([a-z0-9-]+)$/.exec(p);
      if (v) {
        const town = index.towns.find((t2) => t2.slug === v[1]);
        if (!town) return env.SITE ? env.SITE.fetch(req) : respond(env, req, notFoundPage());
        const t = await data(env, `town/${town.slug}.json`);
        const has = new Set(index.districts.map((d) => d.d));
        const live = await market(env, ctx, req, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), false);
        return respond(env, req, valuationPage(t, index, base, { live, mapKey: env.GMAPS_KEY || "" }));
      }
      const fr = /^\/house-prices\/frag\/invest\/([a-z0-9-]+)$/.exec(p);
      if (fr) {
        const town = index.towns.find((t) => t.slug === fr[1]);
        let html = "";
        if (town) {
          const t = await data(env, `town/${town.slug}.json`);
          const has = new Set(index.districts.map((d) => d.d));
          const m2 = await forPage(env, t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d), Math.floor(Date.now() / 1e3)).catch(() => ({ live: {} }));
          html = investFragment(t, index, m2.live || {});
        }
        return new Response(html || null, { status: html ? 200 : 204, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=600", "x-robots-tag": "noindex" } });
      }
      if (p === "/house-prices/sv") {
        const pc = tidyPc(url.searchParams.get("pc"));
        if (!env.GMAPS_KEY || !pc || !index.districts.some((d) => d.d === pc.split(" ")[0])) return jsonOut({ ll: null }, 404, 3600);
        const ll = await whereIs(env, pc);
        return ll ? jsonOut({ ll }, 200, 7 * 86400) : jsonOut({ ll: null }, 404, 3600);
      }
      const sm = /^\/house-prices\/([a-z]{1,2}[0-9]{1,2}[a-z]?)\/([a-z0-9-]+)$/.exec(p);
      if (sm) {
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
          const has = new Set(index.districts.map((d) => d.d));
          const st = {}, ds = t.dists.filter((d) => d.core && has.has(d.d)).map((d) => d.d);
          const live = await market(env, ctx, req, ds, false, st);
          const l = await local(env, ctx, req, { districts: ds, table: true }, st);
          const th2 = await data(env, `hpi/town/${town.slug}.json`).catch(() => null);
          const tm = th2 ? meter(th2, t.chg, liveOf(live, ds)) : null;
          return respond(env, req, withMeter(withBox(env, townPage(t, index, base, { live, all: l.all, mapKey }), t.name, t.slug, ""), tm, t.name));
        }
        const dist = index.districts.find((d) => d.d.toLowerCase() === m[1]);
        if (dist) {
          const d = await data(env, `district/${dist.d}.json`);
          const st = {};
          const live = await market(env, ctx, req, [dist.d], true, st);
          const l = await local(env, ctx, req, { districts: [dist.d] }, st);
          const dh = await data(env, `hpi/${dist.d}.json`).catch(() => null);
          const dm = dh ? meter(dh, d.chg, live && live[dist.d]) : null;
          return respond(env, req, withMeter(withBox(env, districtPage(d, index, base, { live, loc: l.loc, mapKey }), d.d, d.town || "", d.d), dm, d.d));
        }
      }
      return respond(env, req, notFoundPage());
    } catch (e) {
      console.log("report fail", p, String(e));
      return busy2();
    }
  }
};
export {
  index_default as default
};
