// Extra /lettings sections (25 Dec 2026, "make the lettings page the best page ever"):
// a trust strip, what each service includes, how it will work, rents across our area (ONS, from towns.json)
// and a ready-to-let checklist. build.mjs swaps each <!--LZ-...--> placeholder in lettings-main.html.
const gbp = (n) => "&pound;" + Math.round(n).toLocaleString("en-GB");

const CSS = `<style>
.lz{color:#23262B}.lz .lx-in{max-width:1376px;margin:0 auto;padding:0 48px;box-sizing:border-box}
main .lz h2{font-family:Fraunces,Georgia,serif;font-weight:500;font-size:44px;line-height:1.12;margin:0;color:#23262B;text-align:left}main .lz h2 span{color:#B4500B}
main .lz p{margin:0}.lz-sec{padding:104px 0}.lz-soft{background:#FBF7F2}
.lz-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:28px;margin:0 0 44px}main .lz .lz-hd p{font-size:17px;line-height:1.5;color:#565C64;max-width:460px}
.lz-trust{background:#fff;border-bottom:1px solid #ECE6DC}.lz-trust ul{list-style:none;margin:0 auto!important;padding:0 48px!important;max-width:1376px;box-sizing:border-box;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
main .lz-trust li{margin:0!important;padding:30px 28px!important;border-left:1px solid #ECE6DC;display:flex;gap:16px;align-items:flex-start}main .lz-trust li:before{content:none!important}main .lz-trust li:first-child{border-left:0;padding-left:0!important}
.lz-trust svg{flex:none;width:30px;height:30px;color:#F47B20;margin-top:2px}.lz-trust b{display:block;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:23px;line-height:1.15;color:#23262B;margin-bottom:5px}.lz-trust span{display:block;font-size:14.5px;line-height:1.45;color:#565C64}
.lz-tg{background:#fff;border:1px solid #E4DDD2}.lz-tr{display:grid;grid-template-columns:minmax(0,44fr) repeat(3,minmax(0,18.6fr));border-bottom:1px solid #EFE9E0}.lz-tr:last-child{border-bottom:0}
.lz-tr>span{padding:16px 22px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:16px;line-height:1.4;color:#23262B}.lz-tr>span:first-child{text-align:left;align-items:flex-start}
.lz-th>span{background:#23262B;color:#fff;font-family:Fraunces,Georgia,serif;font-size:20px;padding:22px}.lz-th>span:first-child{font-family:"DM Sans",sans-serif;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.7);justify-content:flex-end}
.lz-th small{display:block;font-family:"DM Sans",sans-serif;font-size:13.5px;color:#FFB27A;margin-top:4px;font-weight:600}.lz-th>span.lz-pick{background:#F47B20;color:#23262B}.lz-th>span.lz-pick small{color:#23262B}.lz-tr>span.lz-pick{background:#FFF8F1}.lz-th>span.lz-pick{background:#F47B20}
.lz-y{display:inline-flex;width:28px;height:28px;border-radius:50%;background:#23262B;color:#fff;align-items:center;justify-content:center;font-size:15px;font-weight:700}.lz-pick .lz-y{background:#F47B20;color:#23262B}
.lz-n{color:#B9B2A7;font-size:22px}.lz-tr small{display:block;font-size:13.5px;color:#565C64;margin-top:3px}.lz-tf>span{font-weight:700;background:#FBF7F2}.lz-tf>span.lz-pick{background:#FFF1E4}
main .lz .lz-foot{margin-top:18px;font-size:14.5px;color:#565C64}main .lz .lz-foot a{color:#23262B}
.lz-steps{list-style:none;margin:0!important;padding:0!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;counter-reset:lz;border-top:1px solid #E4DDD2}
main .lz-steps li{margin:0!important;padding:34px 34px 40px 0!important;border-bottom:1px solid #E4DDD2;counter-increment:lz;position:relative}main .lz-steps li:before{content:counter(lz,decimal-leading-zero)!important;display:block;font-family:Fraunces,Georgia,serif;font-size:46px;line-height:1;color:#F47B20;margin:0 0 18px;position:static!important;background:none!important;width:auto!important;height:auto!important}
main .lz-steps li+li{padding-left:34px!important;border-left:1px solid #E4DDD2}main .lz-steps li:nth-child(3n+1){padding-left:0!important;border-left:0}
main .lz .lz-steps h3{font-family:Fraunces,Georgia,serif!important;font-weight:500!important;font-size:25px;line-height:1.2;margin:0 0 10px;color:#23262B}main .lz-steps p{font-size:16px;line-height:1.6;color:#3A3F46}
.lz-rt{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:56px;align-items:start}
.lz-ctl{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.lz-ctl button{font:inherit;font-size:15px;font-weight:600;padding:10px 16px;border:1px solid #D9D2C6;background:#fff;color:#23262B;cursor:pointer;border-radius:0}.lz-ctl button[aria-pressed=true]{background:#23262B;border-color:#23262B;color:#fff}
.lz-ctl.lz-cty button{font-size:14px;padding:8px 13px;font-weight:500}.lz-ctl.lz-cty button[aria-pressed=true]{background:#FFF1E4;border-color:#F47B20;color:#B4500B;font-weight:700}
.lz-bars{margin:22px 0 0;padding:0;list-style:none}main .lz-bars li{margin:0!important;padding:0!important}main .lz-bars li:before{content:none!important}
.lz-bars a{display:grid;grid-template-columns:230px minmax(0,1fr) 86px 74px;gap:16px;align-items:center;padding:9px 0;border-bottom:1px solid #F0EBE3;color:#23262B;text-decoration:none!important}.lz-bars a:hover{background:#FFF8F1}
.lz-bars .lz-l b{display:block;font-size:15.5px;font-weight:700}.lz-bars .lz-l small{display:block;font-size:12.5px;color:#6A7078;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lz-bars .lz-b{height:16px;background:#F2ECE3;position:relative}.lz-bars .lz-b i{position:absolute;left:0;top:0;bottom:0;background:#F47B20;transition:width .45s ease}.lz-bars a:hover .lz-b i{background:#B4500B}
.lz-bars .lz-v{text-align:right;font-weight:700;font-size:16px}.lz-bars .lz-c{text-align:right;font-size:13px;font-weight:600;color:#2E7D4F}.lz-bars .lz-c.lz-dn{color:#A63A2A}
.lz-bars li[hidden]{display:none}
.lz-side{position:sticky;top:110px;display:grid;gap:14px}.lz-k{background:#23262B;color:#fff;padding:24px 26px}main .lz .lz-k p{font-size:14px;color:rgba(255,255,255,.75)}.lz-k b{display:block;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:38px;line-height:1.1;color:#fff;margin:6px 0 4px}.lz-k em{font-style:normal;color:#FFB27A;font-weight:600;font-size:15px}
.lz-k.lz-k2{background:#FFF1E4;color:#23262B}main .lz .lz-k.lz-k2 p{color:#565C64}.lz-k.lz-k2 b{color:#23262B}.lz-k.lz-k2 em{color:#B4500B}
main .lz .lz-side .lx-btn{width:100%}
.lz-rd{display:grid;grid-template-columns:400px minmax(0,1fr);gap:64px;align-items:start}.lz-rd-l{position:sticky;top:110px}main .lz .lz-rd-l>p{font-size:17px;line-height:1.55;color:#3A3F46;margin-top:18px}
.lz-ring{display:flex;align-items:center;gap:20px;margin:30px 0 26px}.lz-ring svg{width:108px;height:108px;flex:none;transform:rotate(-90deg)}.lz-ring circle{fill:none;stroke-width:9}.lz-ring .lz-r0{stroke:#ECE4D8}.lz-ring .lz-r1{stroke:#F47B20;stroke-linecap:round;transition:stroke-dashoffset .4s ease}
.lz-ring b{display:block;font-family:Fraunces,Georgia,serif;font-weight:500;font-size:40px;line-height:1;color:#23262B}main .lz .lz-ring p{font-size:15px;color:#565C64;margin-top:6px;max-width:220px}
.lz-grp{margin:0 0 26px}main .lz .lz-grp h3{font-size:13px!important;letter-spacing:.12em;text-transform:uppercase;color:#B4500B;margin:0 0 10px!important;font-family:"DM Sans",sans-serif!important;font-weight:700!important}
.lz-ck{list-style:none;margin:0!important;padding:0!important;display:grid;gap:8px}main .lz-ck li{margin:0!important;padding:0!important}main .lz-ck li:before{content:none!important}
.lz-ck label{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:14px;align-items:center;padding:15px 18px;background:#fff;border:1px solid #E4DDD2;cursor:pointer;transition:border-color .2s,background .2s}
.lz-ck input{appearance:none;-webkit-appearance:none;width:26px;height:26px;margin:0;border:2px solid #C9C0B3;background:#fff;display:grid;place-content:center;cursor:pointer;border-radius:0}.lz-ck input:checked{background:#F47B20;border-color:#F47B20}.lz-ck input:checked:after{content:"";width:11px;height:6px;border:solid #23262B;border-width:0 0 3px 3px;transform:rotate(-45deg) translate(1px,-1px)}
.lz-ck input:focus-visible{outline:3px solid #23262B;outline-offset:2px}.lz-ck li:has(:checked) label{border-color:#F47B20;background:#FFF8F1}.lz-ck li:has(:checked) .lz-t{text-decoration:line-through;text-decoration-color:rgba(35,38,43,.35)}
.lz-ck .lz-t{font-size:16px;line-height:1.45;color:#23262B}.lz-ck .lz-t small{display:block;font-size:13.5px;color:#6A7078;margin-top:2px}.lz-ck a{font-size:14px;font-weight:600;color:#23262B;white-space:nowrap;text-underline-offset:3px}
@media(max-width:1180px){.lz .lx-in,.lz-trust ul{padding:0 32px!important}.lz-rt{grid-template-columns:minmax(0,1fr) 290px;gap:36px}.lz-bars a{grid-template-columns:180px minmax(0,1fr) 76px 64px}.lz-rd{grid-template-columns:320px minmax(0,1fr);gap:40px}}
@media(max-width:900px){.lz .lx-in,.lz-trust ul{padding:0 20px!important}.lz-sec{padding:60px 0}main .lz h2{font-size:31px}.lz-hd{display:block;margin:0 0 26px}main .lz .lz-hd p{margin-top:10px}
.lz-trust ul{grid-template-columns:repeat(2,minmax(0,1fr))}main .lz-trust li{padding:20px 14px!important;flex-direction:column;gap:8px;border-left:0}main .lz-trust li:nth-child(even){border-left:1px solid #ECE6DC}main .lz-trust li:nth-child(odd){padding-left:0!important}main .lz-trust li:nth-child(n+3){border-top:1px solid #ECE6DC}.lz-trust b{font-size:19px}.lz-trust span{font-size:13.5px}.lz-trust svg{width:24px;height:24px}
.lz-tr{grid-template-columns:minmax(0,1.3fr) repeat(3,minmax(0,1fr))}.lz-tr>span{padding:12px 5px;font-size:13.5px}.lz-tr>span:first-child{padding-left:12px}.lz-th>span{font-size:13.5px;padding:14px 3px;line-height:1.2}.lz-th>span:first-child{font-size:10.5px;letter-spacing:.08em}.lz-th small{font-size:11px}.lz-tr small{font-size:11px;text-align:center}.lz-y{width:22px;height:22px;font-size:12px}
.lz-steps{grid-template-columns:minmax(0,1fr)}main .lz-steps li,main .lz-steps li+li{padding:26px 0 28px!important;border-left:0}main .lz-steps li:before{font-size:36px;margin-bottom:10px}main .lz-steps h3{font-size:22px}
.lz-rt{grid-template-columns:minmax(0,1fr)}.lz-side{position:static;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;order:-1}.lz-side .lx-btn{grid-column:1/-1}.lz-k{padding:14px 12px}.lz-k b{font-size:23px}main .lz .lz-k p{font-size:12.5px;line-height:1.3}.lz-k em{font-size:13px}
.lz-ctl{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-right:-20px;padding-right:20px;scrollbar-width:none}.lz-ctl::-webkit-scrollbar{display:none}.lz-ctl button{flex:none}
.lz-bars a{grid-template-columns:minmax(0,1fr) 66px 56px;grid-template-areas:"l v c" "b b b";gap:6px 10px;padding:12px 0}.lz-bars .lz-l{grid-area:l}.lz-bars .lz-b{grid-area:b;height:10px}.lz-bars .lz-v{grid-area:v}.lz-bars .lz-c{grid-area:c}
.lz-rd{grid-template-columns:minmax(0,1fr);gap:10px}.lz-rd-l{position:static}.lz-ring{margin:22px 0 10px}.lz-ring svg{width:84px;height:84px}.lz-ring b{font-size:32px}
.lz-ck label{grid-template-columns:26px minmax(0,1fr);padding:14px}.lz-ck a{grid-column:2;justify-self:start;margin-top:-4px}}
</style>`;

const IC = {
  key: '<path d="M15.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z"/><path d="M12 11v10m0-4h3m-3 2.5h2"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

export function trust(townCount) {
  const items = [["key", "Landlords ourselves", "We know the job from your side of the door."], ["time", "Over 30 years", "of experience in property, between us."], ["list", "Every fee published", "With VAT included, before you sign anything."], ["pin", `${townCount} towns`, "across five counties in Staffordshire and the Midlands."]];
  return CSS + `<section class="lx lz lz-trust" aria-label="Why landlords choose us"><ul>${items.map(([i, b, s]) => `<li>${svg(i)}<div><b>${b}</b><span>${s}</span></div></li>`).join("")}</ul></section>`;
}

export function included() {
  const Y = '<span class="lz-y" aria-label="Included">&#10003;</span>', N = '<span class="lz-n" aria-label="Not included">&ndash;</span>';
  const rows = [
    ["Free rental valuation", Y, Y, Y],
    ["Advertising on the major property portals", Y, Y, Y],
    ["Viewings with people interested", Y, Y, Y],
    ["Referencing, Right to Rent and identity checks", Y, Y, Y],
    ["Tenancy agreement and the written information the law requires", Y, Y, Y],
    ["Deposit registered with a government scheme", N, Y, Y],
    ["Rent collected and paid to you each month", N, Y, Y],
    ["Late rent chased", N, Y, Y],
    ["Repairs arranged with trusted contractors", N, N, `${Y}<small>12% on the invoice</small>`],
    ["One property visit during the tenancy, with a written report", N, N, Y],
    ["Day-to-day contact with your tenant", N, N, Y],
    ["Our fee, VAT included", "First month&rsquo;s rent", "12% of the rent", "16.8% of the rent"],
  ];
  const head = [["Finding a tenant", "Then over to you"], ["Rent collection", "We handle the money"], ["Full manage&shy;ment", "We handle everything"]];
  return `<section class="lx lz lz-sec lz-soft" id="included"><div class="lx-in"><div class="lz-hd"><h2>What each service <span>includes.</span></h2><p>Compare the three side by side. The inventory is &pound;150 with any service, and safety certificates are arranged at the prices in our fee list.</p></div>
<div class="lz-tg" role="table" aria-label="What each service includes"><div class="lz-tr lz-th" role="row"><span role="columnheader">What you get</span>${head.map(([a, b], i) => `<span role="columnheader"${i === 2 ? ' class="lz-pick"' : ""}>${a}<small>${b}</small></span>`).join("")}</div>${rows.map((r, j) => `<div class="lz-tr${j === rows.length - 1 ? " lz-tf" : ""}" role="row"><span role="rowheader">${r[0]}</span>${r.slice(1).map((c, i) => `<span role="cell"${i === 2 ? ' class="lz-pick"' : ""}>${c}</span>`).join("")}</div>`).join("")}</div>
<p class="lz-foot">Rent collection and full management have a minimum fee where the rent is &pound;700 a month or less, and each new tenancy has a set-up fee of the first month&rsquo;s rent. <a href="#fees">See every fee</a></p></div></section>`;
}

export function steps() {
  const s = [
    ["Find out the rent", "We look at your home and what similar homes nearby have let for, and tell you the rent to ask."],
    ["Get it ready to let", "We tell you which checks you need: gas safety, the electrical report, the energy rating, alarms and the landlord database. We can arrange them for you."],
    ["Advertise and show round", "We use the major property portals, including Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home.co.uk, and arrange viewings."],
    ["Check the tenant", "Referencing, income and affordability, and Right to Rent and identity checks for every adult who will live there."],
    ["Move in", "The written information, the tenancy agreement, the deposit protected, an inventory with photos, and the first month&rsquo;s rent."],
    ["Look after it", "With rent collection we collect the rent and chase it if it is late. With full management we also arrange repairs and visit the property."],
  ];
  return `<section class="lx lz lz-sec" id="how"><div class="lx-in"><div class="lz-hd"><h2>From empty to let, <span>step by step.</span></h2><p>This is how it will work when our lettings service opens. You will always know what happens next.</p></div><ol class="lz-steps">${s.map(([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`).join("")}</ol></div></section>`;
}

// Council areas from towns.json. Towns in one council area share its figures, so each area is one row.
const COUNTY = { "Stoke-on-Trent": "Staffordshire", "Stafford borough": "Staffordshire", "Newcastle-under-Lyme borough": "Staffordshire", "Lichfield district": "Staffordshire", "Tamworth borough": "Staffordshire", "East Staffordshire": "Staffordshire", "Cannock Chase": "Staffordshire", "Staffordshire Moorlands": "Staffordshire", Birmingham: "West Midlands", Wolverhampton: "West Midlands", "Walsall borough": "West Midlands", "Solihull borough": "West Midlands", Coventry: "West Midlands", "Dudley borough": "West Midlands", Sandwell: "West Midlands", "Warwick district": "Warwickshire", "Rugby borough": "Warwickshire", "Nuneaton and Bedworth": "Warwickshire", "Stratford-on-Avon district": "Warwickshire", Worcester: "Worcestershire", "Wyre Forest": "Worcestershire", Redditch: "Worcestershire", Bromsgrove: "Worcestershire", "Malvern Hills": "Worcestershire", Wychavon: "Worcestershire", Shropshire: "Shropshire", "Telford and Wrekin": "Shropshire" };
export function rents(towns) {
  const areas = [];
  for (const t of towns) {
    let a = areas.find((x) => x.area === t.area);
    if (!a) { if (!COUNTY[t.area]) throw new Error("extras: no county for " + t.area); a = { area: t.area, county: COUNTY[t.area], rent: t.rent, ch: t.ch, price: t.price, beds: t.beds, towns: [] }; areas.push(a); }
    a.towns.push(t);
  }
  for (const a of areas) a.ret = Math.round(a.rent * 12000 / a.price) / 10;
  areas.sort((x, y) => y.rent - x.rent);
  const top = areas[0], low = areas[areas.length - 1], best = [...areas].sort((x, y) => y.ret - x.ret)[0];
  const max = top.rent;
  const label = (a) => a.area.replace(/ (borough|district)$/, "");
  const rows = areas.map((a) => { const t = a.towns[0], up = !a.ch.startsWith("-"); return `<li data-c="${a.county}" data-v="${a.rent},${a.beds.join(",")},${a.ret}" data-ch="${a.ch}"><a href="/lettings/letting-agents-${t.slug}"><span class="lz-l"><b>${label(a)}</b>${a.towns.length === 1 && a.towns[0].name === label(a) ? "" : `<small>${a.towns.map((x) => x.name).join(", ")}</small>`}</span><span class="lz-b"><i style="width:${Math.round(100 * a.rent / max)}%"></i></span><span class="lz-v">${gbp(a.rent)}</span><span class="lz-c${up ? "" : " lz-dn"}">${up ? "+" : "&minus;"}${a.ch.replace("-", "")}</span></a></li>`; }).join("");
  const metrics = ["Average rent", "1 bedroom", "2 bedrooms", "3 bedrooms", "4 or more", "Yearly return"];
  const counties = ["All areas", "Staffordshire", "West Midlands", "Warwickshire", "Worcestershire", "Shropshire"];
  return `<section class="lx lz lz-sec" id="rents"><div class="lx-in"><div class="lz-hd"><h2>What homes rent for, <span>across our area.</span></h2><p>Average private rents in the ${areas.length} council areas we cover, from the Office for National Statistics, November 2026. Tap an area for its rents, rules and licences.</p></div>
<div class="lz-rt"><div><div class="lz-ctl" role="group" aria-label="Show">${metrics.map((m, i) => `<button type="button" data-m="${i}" aria-pressed="${i ? "false" : "true"}">${m}</button>`).join("")}</div><div class="lz-ctl lz-cty" role="group" aria-label="County">${counties.map((c, i) => `<button type="button" data-c="${i ? c : ""}" aria-pressed="${i ? "false" : "true"}">${c}</button>`).join("")}</div>
<ul class="lz-bars" aria-live="polite">${rows}</ul><p class="lz-foot">The yearly return is a year of the average rent against the average house price (October 2026), before costs. It is a guide to the area, not to one home. Change is the rise or fall in rent over the year.</p></div>
<aside class="lz-side"><div class="lz-k"><p>Highest average rent</p><b>${gbp(top.rent)}</b><em>${label(top)}</em></div><div class="lz-k lz-k2"><p>Highest yearly return</p><b>${best.ret.toFixed(1)}%</b><em>${label(best)}</em></div><div class="lz-k lz-k2"><p>Lowest average rent</p><b>${gbp(low.rent)}</b><em>${label(low)}</em></div><a class="lx-btn" href="/lettings/rental-valuation">What rent could your home get?</a></aside></div></div></section>
<script>(function(){var s=document.getElementById("rents");if(!s)return;var ul=s.querySelector(".lz-bars"),li=[].slice.call(ul.children),m=0,c="";function draw(){var vis=li.filter(function(x){return!c||x.dataset.c===c}),val=function(x){return+x.dataset.v.split(",")[m]},mx=Math.max.apply(null,vis.map(val));li.forEach(function(x){x.hidden=vis.indexOf(x)<0});vis.sort(function(a,b){return val(b)-val(a)}).forEach(function(x){ul.appendChild(x);var v=val(x);x.querySelector("i").style.width=Math.round(100*v/mx)+"%";x.querySelector(".lz-v").textContent=m===5?v.toFixed(1)+"%":"\\u00a3"+v.toLocaleString("en-GB");x.querySelector(".lz-c").style.visibility=m?"hidden":"visible"})}
s.querySelectorAll("[data-m]").forEach(function(b){b.addEventListener("click",function(){m=+b.dataset.m;s.querySelectorAll("[data-m]").forEach(function(x){x.setAttribute("aria-pressed",x===b)});draw()})});s.querySelectorAll(".lz-cty [data-c]").forEach(function(b){b.addEventListener("click",function(){c=b.dataset.c;s.querySelectorAll(".lz-cty [data-c]").forEach(function(x){x.setAttribute("aria-pressed",x===b)});draw()})})})()</script>`;
}

export function ready() {
  const G = (s) => "/lettings/guides/" + s;
  const groups = [
    ["Before you let", [["Permission from your mortgage lender", "Or the freeholder, if it is a flat with a lease.", G("renting-out-house-with-mortgage-consent-to-let")], ["Landlord insurance", "An ordinary home policy may not cover a tenant.", G("landlord-insurance-what-you-need")], ["A licence, if your council needs one", "Shared houses, and some streets and towns.", G("first-time-landlord-checklist")]]],
    ["Make it safe", [["Gas safety check by a Gas Safe engineer", "Every year.", G("landlord-safety-certificates-gas-electrical-alarms")], ["Electrical report (EICR)", "At least every five years.", G("landlord-safety-certificates-gas-electrical-alarms")], ["Smoke alarm on every floor, carbon monoxide alarms", "Tested on the day the tenancy starts.", G("landlord-safety-certificates-gas-electrical-alarms")], ["Energy certificate rated E or better", "It lasts ten years.", G("epc-rules-landlords-2030")]]],
    ["Register and sign", [["Registered on the landlord database", "In our region, by 14 March 2027.", G("landlord-database-register-rental-property")], ["Right to Rent checks for every adult", "Before the tenancy starts.", G("right-to-rent-checks-landlords")], ["The written information the law requires", "Given before you agree the tenancy.", G("tenancy-agreement-written-information-landlords")], ["Deposit of no more than five weeks&rsquo; rent", "Protected within 30 days.", G("tenancy-deposit-rules-landlords")], ["Rent income told to HMRC", "By 5 October after the tax year ends.", G("landlord-tax-allowable-expenses")]]],
  ];
  const n = groups.reduce((a, g) => a + g[1].length, 0), C = 2 * Math.PI * 44;
  let k = 0;
  return `<section class="lx lz lz-sec lz-soft" id="ready"><div class="lx-in"><div class="lz-rd"><div class="lz-rd-l"><h2>Ready to let? <span>Tick off the ${n} checks.</span></h2><p>Every landlord in England needs these in place. Tick each one you have, and we will keep your ticks on this device. Each check links to a free guide.</p>
<div class="lz-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="lz-r0" cx="50" cy="50" r="44"/><circle class="lz-r1" cx="50" cy="50" r="44" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}"/></svg><div><b><span class="lz-cnt">0</span> of ${n}</b><p class="lz-msg" aria-live="polite">Start with the first one.</p></div></div>
<a class="lx-btn" href="#interest">Want us to handle it? Register</a></div>
<div>${groups.map(([t, items]) => `<div class="lz-grp"><h3>${t}</h3><ul class="lz-ck">${items.map(([a, b, href]) => `<li><label><input type="checkbox" data-i="${k++}"><span class="lz-t">${a}<small>${b}</small></span><a href="${href}">Guide</a></label></li>`).join("")}</ul></div>`).join("")}</div></div></div></section>
<script>(function(){var s=document.getElementById("ready");if(!s)return;var x=[].slice.call(s.querySelectorAll(".lz-ck input")),r=s.querySelector(".lz-r1"),C=${C.toFixed(1)},K="lz-ready";try{(JSON.parse(localStorage.getItem(K))||[]).forEach(function(i){if(x[i])x[i].checked=true})}catch(e){}
function draw(){var on=x.filter(function(i){return i.checked}),n=on.length,t=x.length;s.querySelector(".lz-cnt").textContent=n;r.style.strokeDashoffset=C*(1-n/t);s.querySelector(".lz-msg").textContent=n===t?"All done. Your home is ready to let.":n===0?"Start with the first one.":(t-n)+" to go. Open a guide for any you are unsure of.";try{localStorage.setItem(K,JSON.stringify(on.map(function(i){return+i.dataset.i})))}catch(e){}}
x.forEach(function(i){i.addEventListener("change",draw)});s.querySelectorAll(".lz-ck a").forEach(function(a){a.addEventListener("click",function(e){e.stopPropagation()})});draw()})()</script>`;
}
