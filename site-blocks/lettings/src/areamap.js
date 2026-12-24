// ---- area map: our own drawn map of the five counties, in place of the empty "Show map" Google box ----
// Data: areamap.json (county boundaries simplified from ONS / Ordnance Survey open data, town positions).
// LT_MAP_LINKS lists the towns that have a page of each kind (every town has a lettings page): s = /estate-agents-<town>, l = /lettings/letting-agents-<town>.
const LT_MAP = __MAP__;
const LT_MAP_LINKS = __MAPLINKS__;
const LT_BAND_RE = /<section class="rs-mapband"[^>]*>(?:(?!<\/section>)[\s\S])*?<h2>([^<]*)<\/h2>(?:(?!<\/section>)[\s\S])*<\/section>/;
const ltSlug = (n) => n.toLowerCase().replace(/ /g, "-");
const LT_MAP_CSS = `<style>
.acm.acm{background:#23262B;color:#fff;padding:96px 0;margin:0;width:auto;max-width:none;border:0}
.acm-in{max-width:1280px;margin:0 auto;padding:0 40px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:72px;align-items:center;box-sizing:border-box}
.acm.acm h2{font-family:Fraunces,Georgia,serif!important;font-weight:400;font-size:44px;line-height:1.12;letter-spacing:-.01em;color:#fff!important;margin:0 0 14px;padding:0;border:0}
.acm.acm p{font-size:17px;line-height:1.6;color:#D9D4CB!important;margin:0 0 26px;max-width:46ch}
.acm-c{border-top:1px solid #4A4F57}.acm-c>div{border-bottom:1px solid #4A4F57}
.acm.acm .acm-b{all:unset;box-sizing:border-box;display:flex;justify-content:space-between;align-items:center;width:100%;min-height:56px;padding:0 4px;cursor:pointer;font:600 18px/1.3 "DM Sans",Arial,sans-serif;color:#fff}
.acm.acm .acm-b:hover,.acm.acm .acm-b[aria-expanded=true]{color:#F47B20}
.acm.acm .acm-b:focus-visible{outline:2px solid #F47B20;outline-offset:2px}
.acm-b i{position:relative;width:14px;height:14px;flex:none}.acm-b i:before,.acm-b i:after{content:"";position:absolute;background:currentColor;left:0;top:6px;width:14px;height:2px}
.acm-b i:after{transform:rotate(90deg)}.acm-b[aria-expanded=true] i:after{display:none}
.acm-t{display:flex;flex-wrap:wrap;gap:8px;padding:2px 4px 22px}.acm-t[hidden]{display:none!important}
.acm.acm .acm-t a,.acm-t span{display:inline-flex;align-items:center;min-height:40px;box-sizing:border-box;padding:0 14px;font:500 15px/1.2 "DM Sans",Arial,sans-serif;color:#fff;border:1px solid #6A7079;text-decoration:none}
.acm.acm .acm-t a:hover,.acm.acm .acm-t a:focus-visible{background:#F47B20;border-color:#F47B20;color:#23262B}
.acm-t span{border-color:transparent;padding:0 6px;color:#D9D4CB}
.acm.acm .acm-t .here{background:#fff;border-color:#fff;color:#23262B}
.acm svg.acm-m{display:block;width:100%;height:auto;max-width:620px;margin:0 auto;overflow:visible}
.acm-m path{fill:#3B4048;stroke:#23262B;stroke-width:2.5;stroke-linejoin:round;cursor:pointer;transition:fill .2s}
.acm-m path:hover{fill:#565C66}.acm-m path.on{fill:#F47B20}
.acm-m g{pointer-events:none}.acm-m circle{fill:#A9AEB6}.acm-m text{font:600 15.5px "DM Sans",Arial,sans-serif;fill:#fff;paint-order:stroke;stroke:#23262B;stroke-width:4px;stroke-linejoin:round}
.acm-m g:not(.on):not(.here) text{display:none}.acm-m g.on circle{fill:#23262B}.acm-m g:not(.on):not(.here) circle{display:none}
.acm-m g.cn text,.acm-m g.cn:not(.on):not(.here) text{display:block;font-size:17px;fill:#E9E6E0;stroke:none}.acm-m g.cn.on text{display:none!important}
.acm-m g.here circle{r:9px;fill:#fff;stroke:#23262B;stroke-width:4px}.acm-m g.here text{font-size:20px;font-weight:700}
.acm.acm .acm-s{font-size:12px;color:#A9AEB6!important;margin:18px 0 0;text-align:center;max-width:none}
@media(max-width:900px){.acm.acm{padding:64px 0}.acm-in{grid-template-columns:minmax(0,1fr);gap:28px;padding:0 20px}.acm.acm h2{font-size:31px}.acm-r{order:-1}.acm-h2{order:-2}.acm-l{display:contents}
.acm-m text{font-size:23px}.acm-m g.on:not(.m):not(.here):not(.cn) :is(text,circle){display:none}.acm-m g.cn:not(.on):not(.here) text{font-size:22px}.acm-m g.here text{font-size:26px}.acm-m circle{r:4.5px}.acm-c{margin-top:-6px}.acm.acm p{margin-bottom:0}}
@media(prefers-reduced-motion:reduce){.acm-m path{transition:none}}
</style>`;
const LT_MAP_JS = `<script>(function(){document.querySelectorAll(".acm").forEach(function(a){if(a.__m)return;a.__m=1;var B=a.querySelectorAll(".acm-b");
function pick(n,shut){B.forEach(function(b,i){var on=i===n&&!(shut&&b.getAttribute("aria-expanded")==="true");b.setAttribute("aria-expanded",on);a.querySelectorAll(".acm-t")[i].hidden=!on;a.querySelectorAll('.acm-m [data-c="'+i+'"]').forEach(function(e){e.classList.toggle("on",on)})})}
B.forEach(function(b,i){b.addEventListener("click",function(){pick(i,true)})});
a.querySelectorAll(".acm-m path").forEach(function(p){p.addEventListener("click",function(){pick(+p.getAttribute("data-c"))})})})})();</script>`;
function ltAreaMap(kind, place) {
  const T = LT_MAP.towns, here = T.findIndex((t) => t[0] === place);
  const county = LT_MAP.counties.indexOf(place), open = here >= 0 ? T[here][1] : Math.max(0, county);
  const link = (n) => LT_MAP_LINKS[kind].includes(ltSlug(n)) ? (kind === "l" ? "/lettings/letting-agents-" : "/estate-agents-") + ltSlug(n) : "";
  const lab = (t, me) => {
    const a = t[4][0] || (me ? "e" : ""); if (!a) return "";
    const g = me ? 15 : 9, at = a === "e" ? [t[2] + g, t[3] + 5, "start"] : a === "w" ? [t[2] - g, t[3] + 5, "end"] : a === "n" ? [t[2], t[3] - g - 2, "middle"] : [t[2], t[3] + g + 13, "middle"];
    return `<text x="${at[0].toFixed(1)}" y="${at[1].toFixed(1)}" text-anchor="${at[2]}">${t[0]}</text>`;
  };
  const order = T.map((t, i) => i).sort((a, b) => (a === here) - (b === here));
  const svg = `<svg class="acm-m" viewBox="0 0 ${LT_MAP.w} ${LT_MAP.h}" role="img" aria-label="Map of Staffordshire, the West Midlands, Warwickshire, Worcestershire and Shropshire">`
    + LT_MAP.paths.map((d, i) => `<path data-c="${i}"${i === open ? ' class="on"' : ""} d="${d}"/>`).join("")
    + LT_MAP.mid.map((m, i) => `<g data-c="${i}" class="cn${i === open ? " on" : ""}"><text x="${m[0]}" y="${m[1] + 5}" text-anchor="middle">${LT_MAP.counties[i]}</text></g>`).join("")
    + order.map((i) => { const t = T[i], me = i === here, c = [t[1] === open ? "on" : "", t[4].includes("m") ? "m" : "", me ? "here" : ""].filter(Boolean).join(" ");
      return `<g data-c="${t[1]}"${c ? ` class="${c}"` : ""}><circle cx="${t[2]}" cy="${t[3]}" r="3.5"/>${lab(t, me)}</g>`; }).join("") + `</svg>`;
  const list = LT_MAP.counties.map((c, i) => `<div><button type="button" class="acm-b" aria-expanded="${i === open}">${c}<i></i></button><div class="acm-t"${i === open ? "" : " hidden"}>`
    + T.filter((t) => t[1] === i).map((t) => { const u = link(t[0]); return t[0] === place ? `<span class="here">${t[0]}</span>` : u ? `<a href="${u}">${t[0]}</a>` : `<span>${t[0]}</span>`; }).join("") + `</div></div>`).join("");
  const head = here >= 0 || county >= 0 ? `${place} and the areas we cover` : "The areas we cover";
  // The outer tag stays as it was: other blocks (For developers) cut the /contact page at this exact tag.
  return `<section class="rs-mapband" aria-label="Map" style="padding:0!important;margin:0!important;max-width:none!important;width:auto!important;border:0!important;background:none!important">` + LT_MAP_CSS + `<div class="acm" id="areas"><div class="acm-in"><div class="acm-l"><div class="acm-h2"><h2>${head}</h2><p>Five counties across Staffordshire and the Midlands. Tap one to see its towns.</p></div><div class="acm-c">${list}</div></div><div class="acm-r">${svg}<p class="acm-s">Boundaries from ONS and Ordnance Survey open data. Crown copyright and database right.</p></div></div></div>` + LT_MAP_JS + `</section>`;
}
// Swaps the Google box for the drawn map. The five-county box and every "Map of <town>" box use it.
function ltBand(html) {
  return html.replace(LT_BAND_RE, (all, t) => {
    if (/^The area we cover$/.test(t)) return ltAreaMap("s", "");
    const p = t.replace(/^Map of /, "");
    return p !== t && (LT_MAP.counties.includes(p) || LT_MAP.towns.some((x) => x[0] === p)) ? ltAreaMap("s", p) : all;
  });
}
const LT_BAND_PATH = /^\/(contact|areas|off-plan-register|(estate-agents|property-auction)-[a-z-]+)$/;
