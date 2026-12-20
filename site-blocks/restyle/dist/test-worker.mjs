
const LIVE = "https://assuredestates.co.uk";
const __cache = new Map();
async function __live(path, init) {
  if (!init && __cache.has(path)) return __cache.get(path).clone();
  const r = await fetch(LIVE + path, Object.assign({ redirect: "manual" }, init || {}));
  if (!init && r.status === 200) { const b = await r.arrayBuffer(); const c = new Response(b, { status: 200, headers: r.headers }); __cache.set(path, c); return c.clone(); }
  return r;
}
const AE_MAIN = { fetch: (req) => { const u = new URL(req.url); return __live(u.pathname + u.search); } };
async function nxAfter(req, res) {
  const type = res.headers.get("content-type") || "";
  if (res.status !== 200 || !type.includes("text/html")) return res;
  const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("content-encoding");
  return new Response(await grAfter(await res.text(), new URL(req.url).pathname), { status: 200, headers: hd });
}
const RG_TS_SECRET = "test-secret";
const __realFetch = globalThis.fetch;
globalThis.__PD = { calls: [], fail: false };
// Made-up PropertyData replies, dated relative to today, so the tests keep working. Real replies are never kept in
// the repository (PropertyData's terms). Sales and asking prices further than 0.25 miles away are priced absurdly
// high: if one ever reaches the estimate, the tests fail.
function __pdFake(path, q) {
  const ago = (m) => { const d = new Date(); d.setUTCDate(15); d.setUTCMonth(d.getUTCMonth() - m); return d.toISOString().slice(0, 10); };
  const type = q.get("type") || "semi-detached_house", row = (i, price, dist, months, beds) => ({ date: ago(months), address: (i + 1) + " Example Road, Testtown", price, lat: 53.0, lng: -2.18, bedrooms: beds, type, tenure: "Freehold", class: "A", distance: dist.toFixed(2), url: "https://example.com/" + i });
  if (path === "/sold-prices") {
    const near = [[150000, 0.03, 1, 3], [158000, 0.06, 2, 3], [162000, 0.09, 4, 3], [171000, 0.12, 6, 3], [176000, 0.18, 8, 3], [185000, 0.25, 10, 3], [140000, 0.2, 5, null], [199000, 0.22, 9, 4], [149000, 0.1, 15, 3], [155000, 0.15, 20, 2], [166000, 0.21, 26, 3], [172000, 0.05, 31, 3]];
    const far = [[900000, 0.26, 2, 3], [910000, 0.3, 3, 3], [920000, 0.33, 5, 3], [930000, 0.36, 7, 3], [940000, 0.38, 9, 3], [950000, 0.4, 11, 3]];
    const raw = near.concat(far).map((r, i) => row(i, r[0], r[1], r[2], r[3])).sort((a, b) => a.distance - b.distance);
    return { status: "success", postcode: q.get("postcode"), data: { points_analysed: raw.length, radius: "0.40", raw_data: raw } };
  }
  if (path === "/prices") {
    const raw = [[170000, 0.04], [180000, 0.11], [195000, 0.24], [950000, 0.27], [975000, 0.35]].map((r, i) => ({ address: "Example Close, Testtown", price: r[0], bedrooms: +q.get("bedrooms") || 3, type, distance: r[1].toFixed(2), days_on_market: 20 + i, sstc: 0, portal: "example.com", url: "https://example.com/a" + i }));
    return { status: "success", postcode: q.get("postcode"), data: { points_analysed: raw.length, radius: "0.35", raw_data: raw } };
  }
  if (path === "/demand") return { status: "success", postcode: q.get("postcode"), total_for_sale: 40, total_sstc: 12, sstc_percentage: "30%", average_sales_per_month: 7, months_of_inventory: "5.7", days_on_market: 61, demand_rating: "Balanced market" };
  return null;
}
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input.url;
  if (url.startsWith("https://challenges.cloudflare.com/turnstile/v0/siteverify")) { const ok = !String(init && init.body).includes("response=BAD"); return new Response(JSON.stringify({ success: ok }), { headers: { "content-type": "application/json" } }); }
  if (url.startsWith("https://api.propertydata.co.uk/") && process.env.PD_LIVE !== "1") {
    const u = new URL(url); globalThis.__PD.calls.push(u.pathname + u.search);
    const fake = globalThis.__PD.fail ? null : __pdFake(u.pathname, u.searchParams);
    if (!fake) return new Response(JSON.stringify({ status: "error", code: "X99" }), { status: 400 });
    return new Response(JSON.stringify(fake), { headers: { "content-type": "application/json" } });
  }
  return __realFetch(input, init);
};

// ---------- Engage v1: keep visitors on the site (thread "Keep visitors on the website longer", 17 Dec 2026) ----------
// Sold prices from HM Land Registry (monthly files in assuredestates/assured-news site-data/sold), a working /price-guide,
// prices on the /estate-agents-* town pages, a new /which-route check, and two homepage bands. UNDO: delete this block,
// the engRoute line in nxRoute and the engAfter call in nxAfter.
const ENG_NAMES = {B1:"City centre and Jewellery Quarter",B2:"City centre",B3:"City centre",B4:"City centre",B5:"Digbeth and Highgate",B6:"Aston",B7:"Nechells",B8:"Saltley and Washwood Heath",B9:"Bordesley Green",B10:"Small Heath",B11:"Sparkhill and Tyseley",B12:"Balsall Heath",B13:"Moseley",B14:"Kings Heath",B15:"Edgbaston",B16:"Edgbaston and Ladywood",B17:"Harborne",B18:"Hockley and Winson Green",B19:"Lozells",B20:"Handsworth Wood",B21:"Handsworth",B23:"Erdington",B24:"Erdington and Tyburn",B25:"Yardley",B26:"Sheldon",B27:"Acocks Green",B28:"Hall Green",B29:"Selly Oak",B30:"Bournville and Stirchley",B31:"Northfield and Longbridge",B32:"Quinton and Bartley Green",B33:"Stechford and Kitts Green",B34:"Shard End",B35:"Castle Vale",B36:"Castle Bromwich",B37:"Chelmsley Wood and Marston Green",B38:"Kings Norton",B42:"Perry Barr",B43:"Great Barr",B44:"Kingstanding",B45:"Rubery and Frankley",B46:"Coleshill and Water Orton",B47:"Wythall and Hollywood",B62:"Halesowen",B63:"Halesowen",B64:"Cradley Heath",B65:"Rowley Regis",B66:"Smethwick",B67:"Smethwick",B68:"Oldbury",B69:"Oldbury and Tividale",B70:"West Bromwich",B71:"West Bromwich",B72:"Wylde Green",B73:"Boldmere",B74:"Four Oaks and Little Aston",B75:"Mere Green",B76:"Walmley",B77:"Wilnecote and Amington",B78:"Fazeley and Polesworth",B79:"Tamworth town",B90:"Shirley",B91:"Solihull town",B92:"Olton",B93:"Knowle and Dorridge",B94:"Hockley Heath",
CV1:"Coventry city centre",CV2:"Wyken and Walsgrave",CV3:"Cheylesmore and Binley",CV4:"Tile Hill and Canley",CV5:"Earlsdon and Allesley",CV6:"Foleshill and Radford",CV7:"Keresley and Meriden",CV8:"Kenilworth",CV9:"Atherstone",CV10:"Nuneaton west",CV11:"Nuneaton east",CV12:"Bedworth",CV21:"Rugby north",CV22:"Rugby south",CV23:"Villages around Rugby",CV31:"Leamington Spa and Whitnash",CV32:"Leamington Spa and Lillington",CV33:"Villages south of Leamington",CV34:"Warwick",CV35:"Villages around Warwick",CV37:"Stratford-upon-Avon",CV47:"Southam",
DY1:"Dudley",DY2:"Netherton",DY3:"Sedgley and Gornal",DY4:"Tipton",DY5:"Brierley Hill",DY6:"Kingswinford",DY7:"Kinver",DY8:"Stourbridge",DY9:"Lye and Pedmore",
ST1:"Hanley",ST2:"Bucknall and Abbey Hulton",ST3:"Longton",ST4:"Stoke and Trent Vale",ST5:"Newcastle-under-Lyme",ST6:"Burslem and Tunstall",ST7:"Kidsgrove and Talke",ST8:"Biddulph",ST9:"Werrington and Endon",ST10:"Cheadle",ST11:"Blythe Bridge",ST12:"Barlaston",ST13:"Leek",ST14:"Uttoxeter",ST15:"Stone",ST16:"Stafford north",ST17:"Stafford south",ST18:"Villages around Stafford",ST19:"Penkridge",ST20:"Gnosall",ST21:"Eccleshall",
WS1:"Walsall town",WS2:"Walsall west",WS3:"Bloxwich and Pelsall",WS4:"Rushall",WS5:"Walsall south",WS6:"Cheslyn Hay and Great Wyrley",WS7:"Burntwood and Chasetown",WS8:"Brownhills",WS9:"Aldridge",WS10:"Darlaston and Wednesbury",WS11:"Cannock",WS12:"Hednesford and Heath Hayes",WS13:"Lichfield north",WS14:"Lichfield south",WS15:"Rugeley",
WV1:"Wolverhampton city centre",WV2:"Blakenhall",WV3:"Compton and Finchfield",WV4:"Penn",WV5:"Wombourne",WV6:"Tettenhall",WV7:"Albrighton",WV8:"Codsall",WV9:"Pendeford",WV10:"Bushbury and Fallings Park",WV11:"Wednesfield",WV12:"Willenhall",WV13:"Willenhall",WV14:"Bilston and Coseley",
DE13:"Villages around Burton",DE14:"Burton town",DE15:"Stapenhill and Winshill"};
// Town page for each district (first match wins), so a result can link to its local page.
const ENG_TOWN_OF = [[/^B(9[0-4])$/, "solihull", "Solihull"], [/^B(7[2-6])$/, "sutton-coldfield", "Sutton Coldfield"], [/^B(7[7-9])$/, "tamworth", "Tamworth"], [/^B(6[2-9]|7[01])$/, "west-bromwich", "West Bromwich"], [/^B\d{1,2}$/, "birmingham", "Birmingham"],
  [/^CV([1-7])$/, "coventry", "Coventry"], [/^CV(1[0-2])$/, "nuneaton", "Nuneaton"], [/^CV(2[1-3])$/, "rugby", "Rugby"], [/^CV(3[1-4])$/, "leamington-spa", "Leamington Spa"], [/^CV/, "warwickshire", "Warwickshire"],
  [/^DY4$/, "west-bromwich", "West Bromwich"], [/^DY/, "dudley", "Dudley"], [/^ST5$|^ST7$/, "newcastle-under-lyme", "Newcastle-under-Lyme"], [/^ST([1-4]|6)$/, "stoke-on-trent", "Stoke-on-Trent"], [/^ST(1[5-9]|2[01])$/, "stafford", "Stafford"], [/^ST/, "staffordshire", "Staffordshire"],
  [/^WS(1[34]|7)$/, "lichfield", "Lichfield"], [/^WS(1[1-2]|15)$/, "cannock", "Cannock"], [/^WS10$/, "walsall", "Walsall"], [/^WS[1-9]$/, "walsall", "Walsall"], [/^WV(1[23])$/, "walsall", "Walsall"], [/^WV/, "wolverhampton", "Wolverhampton"], [/^DE1[3-5]$/, "burton-upon-trent", "Burton upon Trent"]];

// ---- Engage v1 (1): sold prices from HM Land Registry Price Paid Data, kept as one small file per postcode district
// (refreshed monthly from the official bulk files), because the Land Registry's live lookup refuses Cloudflare. ----
const ENG_TYPES = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat", O: "Other" };
const ENG_PC_RE = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/, ENG_D_RE = /^([A-Z]{1,2}\d[A-Z\d]?)$/;
function engTitle(s) { return String(s || "").toLowerCase().replace(/(^|[\s\-'(\/])([a-z])/g, (m, a, c) => a + c.toUpperCase()); }
function engMed(v) { if (!v.length) return 0; const p = v.slice().sort((a, b) => a - b), n = p.length; return n % 2 ? p[(n - 1) / 2] : Math.round((p[n / 2 - 1] + p[n / 2]) / 2); }
function engYmdBack(latest, months) { let y = Math.floor(latest / 10000), m = Math.floor(latest / 100) % 100 - months; while (m <= 0) { m += 12; y--; } return (y * 100 + m) * 100 + 99; }
function engStats(rows, from) {
  const a = rows.filter((r) => r[9] === "A" && "DSTF".includes(r[3]) && r[0] > from), types = {};
  for (const t of "DSTF") { const v = a.filter((r) => r[3] === t).map((r) => r[1]); types[t] = [engMed(v), v.length]; }
  return { n: a.length, med: engMed(a.map((r) => r[1])), types };
}
function engRow(r, d) {
  const no = [engTitle(r[7]), engTitle(r[6])].filter(Boolean).join(", ");
  return { date: String(r[0]).replace(/^(\d{4})(\d\d)(\d\d)$/, "$1-$2-$3"), price: r[1], addr: [no, engTitle(r[8])].filter(Boolean).join(/^\d/.test(r[6] || "") || !r[6] ? " " : ", "), pc: d + " " + r[2], type: ENG_TYPES[r[3]] || "", ten: r[4] === "L" ? "Leasehold" : "Freehold", nb: !!r[5] };
}
function engTownOf(d) { for (const [re, slug, label] of ENG_TOWN_OF) if (re.test(d)) return [slug, label]; return null; }
// q: what the visitor typed. load(district) -> {d, u, s:[rows]} or null.
async function engLookup(q, load) {
  const v = String(q || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  let d, inw = "", m = ENG_PC_RE.exec(v);
  if (m) { d = m[1]; inw = m[2]; } else if ((m = ENG_D_RE.exec(v))) d = m[1]; else return { error: "postcode" };
  if (!ENG_NAMES[d]) return { error: "area", district: d };
  const f = await load(d);
  if (!f || !f.s) return { error: "source" };
  const rows = f.s, latest = f.u || rows[0][0], from12 = engYmdBack(latest, 12), sectorKey = inw ? inw[0] : "";
  const out = { query: inw ? d + " " + inw : d, district: d, name: ENG_NAMES[d], upd: String(latest).slice(0, 6).replace(/^(\d{4})(\d\d)$/, "$1-$2"), town: engTownOf(d) };
  out.dist = engStats(rows, from12);
  const yrs = {}; for (const r of rows) if (r[9] === "A" && "DSTF".includes(r[3])) (yrs[Math.floor(r[0] / 10000)] = yrs[Math.floor(r[0] / 10000)] || []).push(r[1]);
  out.years = Object.keys(yrs).sort().map((y) => [+y, engMed(yrs[y]), yrs[y].length]);
  if (inw) {
    const exact = rows.filter((r) => r[2] === inw), streets = {};
    for (const r of exact) if (r[8]) streets[r[8]] = (streets[r[8]] || 0) + 1;
    const street = Object.keys(streets).sort((a, b) => streets[b] - streets[a])[0] || "";
    const sector = rows.filter((r) => r[2][0] === sectorKey);
    out.sector = d + " " + sectorKey;
    out.sec = engStats(sector, from12);
    out.exact = exact.slice(0, 20).map((r) => engRow(r, d));
    out.street = street ? { name: engTitle(street), rows: rows.filter((r) => r[8] === street && r[2] !== inw).slice(0, 15).map((r) => engRow(r, d)) } : null;
    out.near = sector.filter((r) => r[2] !== inw && r[8] !== street && r[1] >= 20000).slice(0, 15).map((r) => engRow(r, d));
  } else {
    out.near = rows.filter((r) => r[1] >= 20000).slice(0, 20).map((r) => engRow(r, d));
  }
  return out;
}

// ---- Engage v1 (2): the price guide box. Replaces the old box on /price-guide; the same box (with a smaller intro)
// sits on the homepage and on town pages. The postcode is never put in the address bar. ----
const ENG_CSS = `<style id="eng-css">
.eg-box{background:#fff;border:1px solid #DCD6CA;border-radius:10px;padding:24px;margin:18px 0 8px;box-shadow:0 1px 2px rgba(18,33,63,.05)}
.eg-form{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}.eg-form .f{flex:1 1 220px;min-width:0;display:flex;flex-direction:column;gap:6px}
.eg-form label{font-weight:600;font-size:15px;color:#181A1F}.eg-form input{font:inherit;font-size:18px;text-transform:uppercase;border:1.5px solid #C9C3B6;border-radius:6px;padding:12px 14px;width:100%;box-sizing:border-box;min-width:0;background:#fff}
.eg-form input:focus{outline:0;border-color:#1E3A6E;box-shadow:0 0 0 3px rgba(30,58,110,.18)}
.eg-form button{font:inherit;font-weight:700;font-size:16px;background:#12213F;color:#fff;border:0;border-radius:6px;padding:15px 24px;cursor:pointer}.eg-form button[disabled]{opacity:.6;cursor:wait}
.eg-box p.eg-msg{margin:12px 0 0;font-size:15px;color:#3A3D45}.eg-msg.bad{color:#B3261E;font-weight:600}
.eg-res[hidden]{display:none}.eg-res{margin:22px 0 0}
.eg-hd{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;border-bottom:1px solid #E7E2D8;padding:0 0 12px;margin:0 0 16px}
.eg-hd h3{margin:0;font-size:22px;line-height:1.25;color:#12213F}.eg-hd span{font-size:13.5px;color:#5B5E66}
.eg-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 18px}
.eg-tiles div{background:#12213F;color:#fff;border-radius:8px;padding:15px 16px;min-width:0}
.eg-tiles span{display:block;font-size:12.5px;letter-spacing:.03em;color:#E2C892;margin:0 0 5px;line-height:1.35}.eg-tiles b{font-size:25px;line-height:1.15;display:block;overflow-wrap:anywhere}
.eg-tiles small{display:block;font-size:12.5px;color:#C8CFDC;margin:4px 0 0}
.eg-box p.eg-sub{font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#5B5E66;margin:20px 0 10px}
.eg-bars{display:grid;gap:8px;margin:0 0 6px}.eg-bar{display:grid;grid-template-columns:118px minmax(0,1fr) 92px;gap:10px;align-items:center;font-size:15px}
.eg-bar i{display:block;height:12px;border-radius:2px;background:#C9A66B;min-width:4px}.eg-bar em{font-style:normal;text-align:right;font-weight:700;white-space:nowrap}
.eg-bar small{color:#5B5E66;font-size:12.5px;font-weight:400;display:block}
.eg-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:22px 0 0;border-bottom:2px solid #E7E2D8}
.eg-tabs button{font:inherit;font-size:15px;font-weight:600;background:none;border:0;border-bottom:3px solid transparent;margin:0 0 -2px;padding:9px 12px;color:#5B5E66;cursor:pointer}
.eg-tabs button[aria-selected=true]{color:#12213F;border-bottom-color:#12213F}
.eg-list{list-style:none!important;margin:0;padding:0;counter-reset:none}.eg-list li::before,.eg-list li::marker{content:none!important;display:none!important}.eg-list li{counter-increment:none!important;margin:0!important;padding-left:0!important}.eg-list li{display:grid;grid-template-columns:86px minmax(0,1fr) auto;gap:12px;padding:12px 0;border-bottom:1px solid #EEE9DF;align-items:start;font-size:15.5px}
.eg-list time{color:#5B5E66;font-size:14px}.eg-list b{white-space:nowrap}.eg-list small{display:block;color:#5B5E66;font-size:13.5px;margin:2px 0 0}
.eg-nb{display:inline-block;background:#E7EBF2;color:#12213F;font-size:11.5px;font-weight:700;border-radius:3px;padding:1px 6px;margin-left:6px;vertical-align:1px}
.eg-empty{color:#5B5E66;font-size:15px;padding:14px 0}
.eg-next{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:22px 0 0}
.eg-next a{display:block;border:1px solid #DCD6CA;border-radius:8px;padding:14px 16px;text-decoration:none!important;color:#181A1F!important;background:#fff}
.eg-next a b{display:block;color:#12213F;font-size:16px;margin:0 0 3px}.eg-next a span{font-size:14px;color:#5B5E66}
.eg-next a.p{background:#12213F;border-color:#12213F}.eg-next a.p b{color:#fff}.eg-next a.p span{color:#C8CFDC}
.eg-box p.eg-note,.eg-town p.eg-note{font-size:13px;color:#5B5E66;line-height:1.55;margin:16px 0 0}
@media (max-width:700px){.eg-box{padding:18px 14px}.eg-form button{width:100%}.eg-tiles{grid-template-columns:minmax(0,1fr);gap:8px}.eg-tiles div{padding:12px 14px}.eg-tiles b{font-size:22px}.eg-tabs{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch}.eg-tabs button{white-space:nowrap;padding:9px 10px}
.eg-bar{grid-template-columns:112px minmax(0,1fr) 82px;font-size:14px}.eg-list li{grid-template-columns:minmax(0,1fr) auto}.eg-list time{grid-column:1/-1;margin:0 0 -6px}.eg-next{grid-template-columns:minmax(0,1fr)}}
</style>`;
// id: unique per page; intro: optional line above the form.
function engBox(id, intro) {
  return `<div class="eg-box" data-eg="${id}">${intro || ""}<form class="eg-form" novalidate><div class="f"><label for="${id}-pc">Postcode</label><input id="${id}-pc" autocomplete="postal-code" maxlength="8" placeholder="ST4 4DT"></div><button type="submit">Show sold prices</button></form>
<p class="eg-msg" role="status" aria-live="polite">Enter a full postcode, or just the first half such as ST4.</p><div class="eg-res" hidden></div></div>`;
}
const ENG_JS = `<script>(function(){if(window.__eg)return;window.__eg=1;
var gbp=function(n){return '\\u00a3'+Math.round(n).toLocaleString('en-GB')},esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var mon=function(s){var p=s.split('-');return new Date(+p[0],p[1]-1,+p[2]).toLocaleDateString('en-GB',{month:'short',year:'numeric'})};
var T={D:'Detached',S:'Semi-detached',T:'Terraced',F:'Flat'};
function list(rows){if(!rows||!rows.length)return '<p class="eg-empty">No sales recorded here since January 2024.</p>';return '<ul class="eg-list">'+rows.map(function(r){return '<li><time>'+mon(r.date)+'</time><div>'+esc(r.addr||r.pc)+(r.nb?'<span class="eg-nb">New build</span>':'')+'<small>'+esc([r.type,r.ten,r.pc].filter(Boolean).join(' \\u00b7 '))+'</small></div><b>'+gbp(r.price)+'</b></li>'}).join('')+'</ul>'}
function bars(st){var mx=0;'DSTF'.split('').forEach(function(t){if(st.types[t][1]>=3)mx=Math.max(mx,st.types[t][0])});if(!mx)return '';
return '<div class="eg-bars">'+'DSTF'.split('').filter(function(t){return st.types[t][1]>=3}).map(function(t){var v=st.types[t];return '<div class="eg-bar"><span>'+T[t]+'<small>'+v[1]+' sold</small></span><i style="width:'+Math.max(4,Math.round(v[0]/mx*100))+'%"></i><em>'+gbp(v[0])+'</em></div>'}).join('')+'</div>'}
function render(box,d){var r=box.querySelector('.eg-res'),area=d.sector||d.district,st=d.sec&&d.sec.n>=10?d.sec:d.dist,stName=st===d.sec?d.sector:d.district,yr=d.years&&d.years.length>1?d.years:null;
var h='<div class="eg-hd"><h3>Sold prices around '+esc(d.query)+'</h3><span>'+esc(d.name)+' \\u00b7 HM Land Registry records to '+mon(d.upd+'-01')+'</span></div>';
h+='<div class="eg-tiles"><div><span>Middle price '+(st===d.sec?'near you ('+esc(stName)+')':'in '+esc(stName))+', last 12 months</span><b>'+(st.n?gbp(st.med):'\\u2013')+'</b><small>From '+st.n+' recorded sale'+(st.n===1?'':'s')+'</small></div>';
h+='<div><span>Middle price in '+esc(d.district)+' ('+esc(d.name)+')</span><b>'+(d.dist.n?gbp(d.dist.med):'\\u2013')+'</b><small>'+d.dist.n+' sales in the last 12 months</small></div>';
var y0=yr&&yr[0],y1=yr&&yr[yr.length-1];h+='<div><span>'+(yr?'Middle price in '+esc(d.district)+', '+y1[0]+' so far':'Homes sold in '+esc(d.district))+'</span><b>'+(yr?gbp(y1[1]):d.dist.n)+'</b><small>'+(yr?(y1[1]>y0[1]?'Up from ':y1[1]<y0[1]?'Down from ':'The same as ')+gbp(y0[1])+' in '+y0[0]:'Last 12 months')+'</small></div></div>';
var b=bars(st);if(b)h+='<p class="eg-sub">Middle price by type of home, '+esc(stName)+'</p>'+b;
var tabs=[];if(d.exact)tabs.push(['In '+d.query,d.exact]);if(d.street)tabs.push(['On '+d.street.name,d.street.rows]);tabs.push([d.exact?'Nearby in '+d.sector:'Latest in '+d.district,d.near]);
h+='<div class="eg-tabs" role="tablist">'+tabs.map(function(t,i){return '<button type="button" role="tab" aria-selected="'+(i===0)+'" data-i="'+i+'">'+esc(t[0])+' ('+t[1].length+')</button>'}).join('')+'</div>'+tabs.map(function(t,i){return '<div class="eg-pane" '+(i?'hidden':'')+'>'+list(t[1])+'</div>'}).join('');
h+='<div class="eg-next"><a class="p" href="/sell"><b>Get a figure for your home</b><span>Free written valuation within one working day</span></a>'+(d.town?'<a href="/estate-agents-'+d.town[0]+'"><b>The '+esc(d.town[1])+' market</b><span>Prices postcode by postcode</span></a>':'')+'<a href="/calculators"><b>What would you keep?</b><span>Selling costs and stamp duty calculators</span></a></div>';
h+='<p class="eg-note">These are recorded sale prices, not valuations. Condition, size and extensions move prices a long way within one street, and sales take a few weeks to a few months to appear. The middle price is the one in the middle when all sales are lined up, so a few very high or low sales do not pull it about. Contains HM Land Registry data \\u00a9 Crown copyright and database right 2026. This data is licensed under the Open Government Licence v3.0.</p>';
r.innerHTML=h;r.hidden=false;var tb=r.querySelectorAll('.eg-tabs button'),pn=r.querySelectorAll('.eg-pane');for(var i=0;i<tb.length;i++)tb[i].addEventListener('click',function(){var k=+this.getAttribute('data-i');for(var j=0;j<tb.length;j++){tb[j].setAttribute('aria-selected',j===k);pn[j].hidden=j!==k}});
try{if(window.umami)umami.track('Price check',{area:d.district})}catch(e){}}
function run(box,v){var m=box.querySelector('.eg-msg'),b=box.querySelector('button'),r=box.querySelector('.eg-res'),say=function(t,bad){m.textContent=t;m.className='eg-msg'+(bad?' bad':'')};
v=v.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^[A-Z]{1,2}\\d[A-Z\\d]?(\\d[A-Z]{2})?$/.test(v)){r.hidden=true;say('Please enter a postcode, for example ST4 4DT, or the first half, ST4.',true);return}
b.disabled=true;say('Looking up sold prices...');
fetch('/price-guide/data?postcode='+encodeURIComponent(v)).then(function(x){return x.json()}).then(function(d){b.disabled=false;
if(d.error){r.hidden=true;say(d.error==='area'?'We have sold prices for Staffordshire, the West Midlands and Warwickshire. '+d.district+' is outside the area we cover.':d.error==='postcode'?'Please enter a postcode, for example ST4 4DT, or the first half, ST4.':'We could not load the sold prices just now. Please try again in a minute.',true);return}
say('');m.className='eg-msg';render(box,d);if(box.getAttribute('data-scroll'))box.querySelector('.eg-res').scrollIntoView({behavior:'smooth',block:'start'})}).catch(function(){b.disabled=false;r.hidden=true;say('We could not load the sold prices just now. Please try again in a minute.',true)})}
var boxes=document.querySelectorAll('.eg-box');for(var i=0;i<boxes.length;i++)(function(box){box.querySelector('form').addEventListener('submit',function(e){e.preventDefault();var v=box.querySelector('input').value;
if(box.getAttribute('data-go')){try{sessionStorage.setItem('aePgPostcode',v)}catch(x){}location.href=box.getAttribute('data-go');return}run(box,v)})})(boxes[i]);
var main=document.querySelector('.eg-box[data-eg=pg]');if(main){var pre='';try{pre=sessionStorage.getItem('aePgPostcode')||'';sessionStorage.removeItem('aePgPostcode')}catch(x){}
if(!pre&&/^#[A-Za-z]{1,2}\\d[A-Za-z\\d]?$/.test(location.hash))pre=location.hash.slice(1);if(pre){main.querySelector('input').value=pre.toUpperCase();run(main,pre)}}
})();</script>`;

// ---- Engage v1 (3): "Estate agency or auction?" one-minute check on /which-route. Rough guide only. ----
const ENG_QUIZ_CSS = `<style id="eng-quiz-css">
.eq{background:#fff;border:1px solid #DCD6CA;border-radius:10px;padding:26px;margin:18px 0 10px}
.eq-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 14px;font-size:14px;color:#5B5E66}
.eq-prog{flex:1;height:6px;background:#E7E2D8;border-radius:3px;overflow:hidden;max-width:260px}.eq-prog i{display:block;height:100%;background:#12213F;width:0;transition:width .25s}
.eq .eq-body-h,.eq h3.eq-q{font-size:23px;line-height:1.3;margin:0 0 16px;color:#12213F}
.eq-opts{display:grid;gap:10px}.eq-opts button{font:inherit;text-align:left;font-size:16.5px;background:#fff;border:1.5px solid #CFC8B9;border-radius:8px;padding:15px 16px;cursor:pointer;color:#181A1F;display:flex;gap:12px;align-items:center}
.eq-opts button:hover,.eq-opts button:focus-visible{border-color:#12213F;background:#F4F6FA;outline:0}.eq-opts button small{display:block;color:#5B5E66;font-size:14px;margin:2px 0 0}
.eq-opts button span.k{flex:0 0 30px;height:30px;border-radius:50%;background:#E7EBF2;color:#12213F;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:14px}
.eq-back{font:inherit;background:none;border:0;color:#1E3A6E;font-weight:600;cursor:pointer;padding:0;margin:16px 0 0;font-size:15px}
.eq .eq-res h3{font-size:26px;line-height:1.25;margin:0 0 14px;color:#12213F}.eq-tag{display:inline-block;background:#C9A66B;color:#181A1F;font-weight:700;font-size:13px;letter-spacing:.04em;text-transform:uppercase;border-radius:3px;padding:4px 9px;margin:0 0 10px}
.eq .eq-res ul{margin:0 0 18px;padding:0 0 0 20px}.eq .eq-res li{margin:0 0 8px;line-height:1.5;font-size:16px}
.eq-read{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:8px 0 18px}.eq-read a{display:block;border:1px solid #DCD6CA;border-radius:8px;padding:13px 14px;text-decoration:none!important;color:#12213F!important;font-weight:700;font-size:15px;line-height:1.35;background:#FBFAF7}
.eq-read a span{display:block;font-weight:400;color:#5B5E66;font-size:13px;margin:4px 0 0}
.eq-cta{display:flex;gap:10px;flex-wrap:wrap}.eq-cta a{font-weight:700;text-decoration:none!important;border-radius:6px;padding:14px 20px;background:#12213F;color:#fff!important}.eq-cta a.s{background:#fff;color:#12213F!important;border:1.5px solid #12213F}
.eq p.eq-small{font-size:13.5px;color:#5B5E66;margin:16px 0 0;line-height:1.5}
@media (max-width:700px){.eq{padding:18px 14px}.eq h3{font-size:20px}.eq-read{grid-template-columns:minmax(0,1fr)}.eq-cta a{flex:1 1 100%;text-align:center}}
</style>`;
const ENG_QUIZ = `<div class="eq" id="eq" data-n="5"><div class="eq-top"><span id="eq-step">Question 1 of 5</span><div class="eq-prog"><i id="eq-bar"></i></div></div><div id="eq-body"></div></div>
<script>(function(){var Q=[
['What are you selling?',[['A house or flat','',{}],['Commercial or mixed use','Shop, office, flat over a shop',{com:1}],['Land or a building plot','With or without planning',{land:1,a:1}]]],
['What condition is it in?',[['Ready to move into','',{g:2}],['Needs some updating','Kitchen, bathroom, decorating',{}],['Needs major work or has a known problem','Structural movement, damp, fire or flood damage',{a:2,work:1}]]],
['Could a buyer get a normal mortgage on it?',[['Yes, I think so','',{g:1}],['Not sure','',{}],['Probably not','Short lease, no working kitchen or bathroom, unusual build',{a:3,mort:1}]]],
['How soon do you need it sold?',[['No rush, the best price matters most','',{g:2}],['In the next few months','',{}],['As soon as possible, on a fixed date','',{a:2,fast:1}]]],
['Does any of these apply?',[['None of these','',{}],['It is inherited or going through probate','',{prob:1}],['Tenants are living there','',{ten:1,a:1}],['A divorce or separation','',{div:1}]]]];
var G={prob:['/guides/probate-sales-steps-for-executors','Probate sales: steps for executors'],ten:['/guides/tenants-in-situ-or-vacant-possession','Tenants in place or empty?'],div:['/guides/selling-a-house-during-divorce','Selling a house during a divorce'],work:['/guides/selling-a-house-with-structural-problems','Selling a house with structural problems'],mort:['/guides/is-auction-right-for-my-property','Is auction right for my property?'],fast:['/guides/how-to-sell-a-property-fast','How to sell a property fast'],land:['/guides/selling-land-without-planning','Selling land without planning'],com:['/guides/commercial-property-costs-tax-and-checks','Commercial property: costs and checks'],
ag1:['/guides/how-to-sell-your-house-step-by-step','How to sell your house, step by step'],ag2:['/guides/preparing-your-home-for-viewings','Preparing your home for viewings'],au1:['/guides/how-a-property-auction-works-solihull','How a property auction works'],au2:['/guides/guide-price-vs-reserve-price','Guide price and reserve price']};
var el=function(i){return document.getElementById(i)},ans=[],box=el('eq-body');
function q(i){el('eq-step').textContent='Question '+(i+1)+' of '+Q.length;el('eq-bar').style.width=(i/Q.length*100)+'%';var h='<h3 class="eq-q">'+Q[i][0]+'</h3><div class="eq-opts">';
Q[i][1].forEach(function(o,k){h+='<button type="button" data-k="'+k+'"><span class="k">'+'ABCD'[k]+'</span><span>'+o[0]+(o[1]?'<small>'+o[1]+'</small>':'')+'</span></button>'});h+='</div>'+(i?'<button type="button" class="eq-back">\\u2190 Back</button>':'');box.innerHTML=h;
box.querySelectorAll('.eq-opts button').forEach(function(b){b.addEventListener('click',function(){ans[i]=Q[i][1][+b.getAttribute('data-k')][2];i+1<Q.length?q(i+1):res()})});var bk=box.querySelector('.eq-back');if(bk)bk.addEventListener('click',function(){q(i-1)});var f=box.querySelector('.eq-opts button');if(f&&i)f.focus({preventScroll:true})}
function res(){var s={},g=0,a=0;ans.forEach(function(o){for(var k in o){s[k]=(s[k]||0)+o[k]}});g=s.g||0;a=s.a||0;el('eq-step').textContent='Your result';el('eq-bar').style.width='100%';
var kind=a-g>=3?'au':g-a>=3?'ag':'both',why=[];
if(kind==='ag'){why.push('Homes in good order that a buyer can get a mortgage on usually fetch their best price on the open market.');if(s.g>=4)why.push('You have time on your side, so you can wait for the right buyer.')}
if(kind==='au'){if(s.mort)why.push('If a normal mortgage is unlikely, many open-market buyers drop out. Auction buyers usually pay with cash or bridging finance.');if(s.fast)why.push('An auction gives a fixed timetable: contracts exchange when the hammer falls and completion usually follows within 28 days.');if(s.work)why.push('Buyers at auction expect work and price it in, so there are fewer renegotiations after surveys.');if(s.ten)why.push('Investors at auction often want a home with tenants already in place.');if(s.land)why.push('Land and plots are often sold at auction because buyers compete on a set date.')}
if(kind==='both')why.push('Your answers point both ways. A valuation for both routes, side by side, is the quickest way to decide.');
if(s.prob)why.push('For probate sales, both routes work. Auction gives a firm date, which can help executors and beneficiaries plan.');if(s.div)why.push('In a separation, a clear timetable and one point of contact for both owners keeps things calm.');if(s.com)why.push('Commercial and mixed-use property sells through either route. Rent, leases and use class drive the price.');
var rd=[];['prob','ten','div','work','mort','fast','land','com'].forEach(function(k){if(s[k]&&rd.length<3)rd.push(G[k])});(kind==='au'?['au1','au2','mort']:['ag1','ag2','au1']).forEach(function(k){if(rd.length<3&&rd.indexOf(G[k])<0)rd.push(G[k])});
var T={ag:['Estate agency looks like your best route','Open market'],au:['Auction is worth a serious look','Auction'],both:['Both routes could work for you','Agency or auction']};
var h='<div class="eq-res"><span class="eq-tag">'+T[kind][1]+'</span><h3>'+T[kind][0]+'</h3><ul>'+why.map(function(w){return '<li>'+w+'</li>'}).join('')+'</ul>';
h+='<p class="eg-sub" style="font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#5B5E66;margin:0 0 8px">Worth reading next</p><div class="eq-read">'+rd.map(function(r){return '<a href="'+r[0]+'">'+r[1]+'<span>2 to 3 minute read</span></a>'}).join('')+'</div>';
h+='<div class="eq-cta"><a href="'+(kind==='au'?'/auctions/appraisal':'/sell')+'">'+(kind==='au'?'Book a free auction appraisal':'Book a free valuation')+'</a><a class="s" href="/calculators">Compare the costs of each route</a></div>';
h+='<p class="eq-small">'+(kind!=='ag'?'Our online auctions are launching soon. ':'')+'This is a rough guide from five answers, not advice. We value every home for both routes and tell you honestly which suits it, free and with no obligation.</p><button type="button" class="eq-back" id="eq-again">Start again</button></div>';
box.innerHTML=h;el('eq-again').addEventListener('click',function(){ans=[];q(0)});try{if(window.umami)umami.track('Route check',{result:kind})}catch(e){}}
q(0)})();</script>`;

// ---- Engage v1 (4): sections added to pages. All fail safe: if a pattern is not found the page is left alone. ----
const ENG_MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function engGbp(n) { return "\u00a3" + Math.round(n).toLocaleString("en-GB"); }
function engEsc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
function engMonth(ymd) { const y = Math.floor(ymd / 10000), m = Math.floor(ymd / 100) % 100; return ENG_MON[m - 1] + " " + y; }
const ENG_TOWN_CSS = `<style id="eng-town-css">
.eg-town h3{font-size:20px;margin:26px 0 8px;color:#12213F}.eg-town p.eg-i{margin:0 0 12px;color:#3A3D45;font-size:15.5px}
.eg-pt{width:100%;border-collapse:collapse;font-size:15.5px;background:#fff;border:1px solid #DCD6CA;border-radius:8px;overflow:hidden}
.eg-pt th{text-align:left;font-size:12.5px;text-transform:uppercase;letter-spacing:.05em;color:#5B5E66;padding:10px 12px;background:#F4F1EA;border-bottom:1px solid #DCD6CA}
.eg-pt td{padding:10px 12px;border-bottom:1px solid #EEE9DF}.eg-pt td:nth-child(3),.eg-pt th:nth-child(3),.eg-pt td:nth-child(4),.eg-pt th:nth-child(4){text-align:right;white-space:nowrap}
.eg-pt td:nth-child(3){font-weight:700}.eg-pt a{font-weight:700;color:#1E3A6E}.eg-pt tr.eg-more{display:none}.eg-pt.open tr.eg-more{display:table-row}
.eg-show{font:inherit;font-weight:700;color:#1E3A6E;background:none;border:0;padding:10px 0;cursor:pointer;font-size:15px}
.eg-town .eg-list{background:#fff;border:1px solid #DCD6CA;border-radius:8px;padding:0 14px}.eg-town .eg-list li:last-child{border-bottom:0}
@media (max-width:700px){.eg-pt{font-size:14.5px}.eg-pt th,.eg-pt td{padding:9px 8px}.eg-pt .eg-nm{display:block;font-size:13px;color:#5B5E66;font-weight:400}.eg-pt td.eg-ar,.eg-pt th.eg-ar{display:none}}
</style>`;
const ENG_TYPE_WORD = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" };
// t: one town from towns.json; label: "Birmingham"; meta: towns.json meta.
function engTownSection(t, label, meta) {
  if (!t || !t.dists || !t.dists.length) return "";
  const upto = engMonth(meta.latest), rows = t.dists.slice().sort((a, b) => b[3] - a[3]);
  let h = `<div class="eg-town"><h3>Postcode by postcode</h3><p class="eg-i">The middle price of homes sold in each postcode in the 12 months to ${upto}, from HM Land Registry. Tap a postcode to see every sale.</p>
<table class="eg-pt"><thead><tr><th>Postcode</th><th class="eg-ar">Area</th><th>Middle price</th><th>Sales</th></tr></thead><tbody>`;
  rows.forEach((r, i) => { h += `<tr${i >= 8 ? ' class="eg-more"' : ""}><td><a href="/price-guide#${r[0]}">${r[0]}</a><span class="eg-nm" hidden>${engEsc(ENG_NAMES[r[0]] || r[1])}</span></td><td class="eg-ar">${engEsc(ENG_NAMES[r[0]] || r[1])}</td><td>${engGbp(r[2])}</td><td>${r[3]}</td></tr>`; });
  h += `</tbody></table>${rows.length > 8 ? `<button type="button" class="eg-show" onclick="var t=this.previousElementSibling;t.classList.add('open');this.remove()">Show all ${rows.length} postcodes</button>` : ""}`;
  if (t.recent && t.recent.length) {
    h += `<h3>Recently sold in ${engEsc(label)}</h3><p class="eg-i">The latest sales on HM Land Registry's records.</p><ul class="eg-list">`;
    for (const r of t.recent) h += `<li><time>${engMonth(r[0]).replace(/^(\w{3})\w*/, "$1")}</time><div>${engEsc(r[2])}, ${engEsc(ENG_NAMES[r[3]] || r[4])}<small>${ENG_TYPE_WORD[r[5]] || ""} \u00b7 ${r[6] === "L" ? "Leasehold" : "Freehold"} \u00b7 ${r[3]}</small></div><b>${engGbp(r[1])}</b></li>`;
    h += `</ul>`;
  }
  h += `<h3>Check your own street</h3>` + engBox("tw").replace('data-eg="tw"', 'data-eg="tw" data-go="/price-guide"') + `<p class="eg-note">Contains HM Land Registry data \u00a9 Crown copyright and database right 2026. This data is licensed under the Open Government Licence v3.0.</p></div>`;
  return h;
}
const ENG_HOME_CSS = `<style id="eng-home-css">
.egh{max-width:1180px;margin:56px auto 0;padding:0 24px;box-sizing:border-box}
.egh-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:18px}
.egh-card{background:#fff;border:1px solid #DCD6CA;border-radius:10px;padding:26px;min-width:0}
.egh-card h2{font-size:28px;line-height:1.2;margin:0 0 8px;color:#12213F}.egh-card>p{margin:0 0 14px;color:#3A3D45;font-size:16px}
.egh-card .eg-box{border:0;box-shadow:none;padding:0;margin:0}
.egh-q{background:#12213F;border-color:#12213F;color:#fff;display:flex;flex-direction:column}.egh-q h2{color:#fff}.egh-q>p{color:#C8CFDC}
.egh-q ol{margin:0 0 18px;padding:0;list-style:none;display:grid;gap:8px}.egh-q li{display:flex;gap:10px;align-items:center;font-size:15px;color:#E6E9F0}.egh-q li span{flex:0 0 24px;height:24px;border-radius:50%;background:#C9A66B;color:#12213F;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:12.5px}
.egh-q a{margin-top:auto;align-self:flex-start;background:#C9A66B;color:#12213F!important;font-weight:700;text-decoration:none!important;border-radius:6px;padding:14px 20px}
.egh-eyebrow{font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#C9A66B;margin:0 0 8px}
.egh-chips{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0}.egh-chips a{font-size:13.5px;border:1px solid #DCD6CA;border-radius:4px;padding:5px 9px;color:#12213F!important;text-decoration:none!important;background:#FBFAF7}
.egh-news h2{font-size:30px;margin:0 0 4px;color:#181A1F}.egh-news>p{margin:0 0 16px;color:#5B5E66}
.egh-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.egh-row a{display:flex;flex-direction:column;background:#fff;border:1px solid #DCD6CA;border-radius:10px;padding:20px;text-decoration:none!important;color:#181A1F!important;min-width:0}
.egh-row a em{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#8A6A33}.egh-row a b{font-size:18.5px;line-height:1.3;color:#12213F;margin:8px 0}.egh-row a span{font-size:14.5px;color:#5B5E66;line-height:1.5}.egh-row a small{margin-top:auto;padding-top:12px;font-size:13px;color:#5B5E66}
.egh-all{display:inline-block;margin:14px 0 0;font-weight:700;color:#1E3A6E!important}
@media (max-width:900px){.egh-grid,.egh-row{grid-template-columns:minmax(0,1fr)}.egh{padding:0 16px;margin-top:40px}.egh-card{padding:20px 16px}.egh-card h2{font-size:24px}}
</style>`;
const ENG_HOME_BAND = `<section class="egh" id="sold-prices"><div class="egh-grid"><div class="egh-card"><p class="egh-eyebrow">Free, no sign-up</p><h2>What did homes near you sell for?</h2><p>Type in your postcode to see real sold prices on your street and nearby, straight from HM Land Registry.</p>${"%BOX%"}<div class="egh-chips"><a href="/price-guide#ST4">Stoke ST4</a><a href="/price-guide#B91">Solihull B91</a><a href="/price-guide#WV6">Tettenhall WV6</a><a href="/price-guide#CV32">Leamington CV32</a><a href="/price-guide#WS13">Lichfield WS13</a></div></div>
<div class="egh-card egh-q"><p class="egh-eyebrow">One-minute check</p><h2>Estate agency or auction?</h2><p>Five quick questions tell you which route usually suits a home like yours.</p><ol><li><span>1</span>What you're selling and its condition</li><li><span>2</span>Whether a buyer could get a mortgage</li><li><span>3</span>How soon you need to sell</li></ol><a href="/which-route">Start the check</a></div></div></section>`;
const ENG_HOME_NEWS = `<section class="egh egh-news" id="latest"><h2>Latest from Assured Estates</h2><p>Weekly property news and local guides for Staffordshire and the West Midlands.</p><div class="egh-row" id="egh-row"></div><a class="egh-all" href="/news">All news and guides \u2192</a></section>
<script>(function(){var r=document.getElementById('egh-row');if(!r)return;fetch('/news/feed.xml').then(function(x){return x.text()}).then(function(t){var d=new DOMParser().parseFromString(t,'text/xml'),it=[].slice.call(d.querySelectorAll('item'),0,3);if(!it.length){r.parentNode.style.display='none';return}
it.forEach(function(i){var g=function(n){var e=i.querySelector(n);return e?e.textContent:''},u=g('link').replace(/^https?:\\/\\/[^\\/]+/,''),dt=new Date(g('pubDate')),a=document.createElement('a');a.href=u;
var em=document.createElement('em');em.textContent=/\\/news\\/\\d{4}-/.test(u)?'Weekly property news':'Local guide';var b=document.createElement('b');b.textContent=g('title');var s=document.createElement('span');s.textContent=g('description').slice(0,150).replace(/\\s\\S*$/,'')+'\\u2026';var sm=document.createElement('small');sm.textContent=isNaN(dt)?'':dt.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
a.appendChild(em);a.appendChild(b);a.appendChild(s);a.appendChild(sm);r.appendChild(a)})}).catch(function(){r.parentNode.style.display='none'})})();</script>`;
function engHomeBand() { return ENG_HOME_BAND.replace("%BOX%", engBox("hm").replace('data-eg="hm"', 'data-eg="hm" data-go="/price-guide"')); }

// ---- Engage v1 (5): page changes. engPage(html, path, towns) returns the changed page (or the same text). ----
const ENG_PG_DESC = "Enter a postcode to see what homes on your street and nearby sold for, from HM Land Registry, with middle prices by type of home. No sign-up needed.";
const ENG_QUIZ_PAGE = { path: "/which-route", title: "Estate agency or auction? A one-minute check", h1: "Estate agency or auction?",
  lede: "Answer five quick questions and see which route usually suits a property like yours, with the guides worth reading next. Free, and we do not ask for your details.",
  desc: "Not sure whether to sell your home through an estate agent or at auction? Answer five quick questions for a rough guide, then book a free valuation for both routes." };
const ENG_TOWN_LABEL = { "stoke-on-trent": "Stoke-on-Trent", birmingham: "Birmingham", solihull: "Solihull", coventry: "Coventry", wolverhampton: "Wolverhampton", walsall: "Walsall", staffordshire: "Staffordshire", warwickshire: "Warwickshire", lichfield: "Lichfield", tamworth: "Tamworth", stafford: "Stafford", cannock: "Cannock", dudley: "Dudley", "west-bromwich": "West Bromwich", "sutton-coldfield": "Sutton Coldfield", nuneaton: "Nuneaton", rugby: "Rugby", "leamington-spa": "Leamington Spa", "burton-upon-trent": "Burton upon Trent", "newcastle-under-lyme": "Newcastle-under-Lyme" };
function engSwap(h, a, b) { const i = h.indexOf(a); return i < 0 ? h : h.slice(0, i) + b + h.slice(i + a.length); }
function engPage(html, path, towns) {
  let h = html;
  if (path === "/price-guide" || path === ENG_QUIZ_PAGE.path) {
    if (path === "/price-guide") {
      const s = h.indexOf('<style>\n.bj-pg{'), e = s < 0 ? -1 : h.indexOf("</script>", s);
      if (s < 0 || e < 0) return html;
      h = h.slice(0, s) + ENG_CSS + engBox("pg").replace('data-eg="pg"', 'data-eg="pg" data-scroll="1"') + ENG_JS + h.slice(e + 9);
      h = h.split("Free price guide: enter a postcode to see recent sold prices from HM Land Registry, with the lowest, middle and highest. No sign-up needed.").join("Free price guide. " + ENG_PG_DESC)
        .split("Free instant price guide. Enter a postcode to see recent sold prices from HM Land Registry, with the lowest, middle and highest price. No sign-up. Then book a free valuation of your own home.").join("Free price guide. " + ENG_PG_DESC);
      h = h.replace(/<p style="font-size:14px;color:#5B5E66">Contains HM Land Registry data[^<]*<\/p>/, "")
        .replace("Type in a postcode and see what homes there have actually sold for", "Type in a postcode, or just the first half, and see what homes on your street and nearby have actually sold for");
      return h;
    }
    // /which-route: same page frame, new content.
    const a = h.indexOf('<div class="bj-body">'), z = h.indexOf("</article>", a);
    if (a < 0 || z < 0) return html;
    h = h.slice(0, a) + '<div class="bj-body">' + ENG_QUIZ_CSS + ENG_QUIZ + `<h2 id="q2">How the check works</h2><p>Most homes sell for the best price on the open market through an estate agent. Auction suits property that buyers can't easily get a mortgage on, sellers who need a fixed date, and homes that need work. Your answers are weighed on those points. Nothing you choose is saved or sent to us.</p><h2 id="q3">Get a straight answer for your property</h2><p>We value every property for both routes, side by side, and tell you honestly which suits it. Read <a href="/guides/is-auction-right-for-my-property">is auction right for my property?</a> or try our <a href="/calculators">auction or estate agency calculator</a>.</p></div>\n` + h.slice(z);
    h = h.replace(/<h1>[^<]*<\/h1>/, "<h1>" + ENG_QUIZ_PAGE.h1 + "</h1>").replace(/<p class="lede">[^<]*<\/p>/, '<p class="lede">' + ENG_QUIZ_PAGE.lede + "</p>")
      .replace(/<div class="meta">[\s\S]*?<\/div>/, '<div class="meta"><span><b>1 minute</b></span><span>5 questions</span><span>No sign-up needed</span></div>')
      .replace(/<div class="crumbs">[\s\S]*?<\/div>/, '<div class="crumbs"><a href="/">Home</a><span>/</span>Estate agency or auction?</div>')
      .replace(/<div class="box toc">[\s\S]*?<\/div>/, '<div class="box toc"><h3 style="font-size:18px">On this page</h3><a href="#eq">The one-minute check</a><a href="#q2">How the check works</a><a href="#q3">Get a straight answer</a></div>')
      .split("https://assuredestates.co.uk/price-guide\"").join("https://assuredestates.co.uk" + ENG_QUIZ_PAGE.path + "\"")
      .split("Instant price guide: what homes in your postcode sold for").join(ENG_QUIZ_PAGE.title)
      .replace(/(<meta name="description" content=")[^"]*/, "$1" + ENG_QUIZ_PAGE.desc)
      .replace(/(<meta property="og:description" content=")[^"]*/, "$1" + ENG_QUIZ_PAGE.desc)
      .replace(/("@type":"WebPage","name":"[^"]*","description":")[^"]*/, "$1" + ENG_QUIZ_PAGE.desc)
      .replace(/<h2>Want a figure for your own home\?<\/h2><p>[^<]*<\/p>/, "<h2>Want a straight answer?</h2><p>A free valuation for both routes, side by side, with no obligation.</p>");
    return h;
  }
  const tm = /^\/estate-agents-([a-z-]+)$/.exec(path);
  if (tm && towns && towns.towns[tm[1]]) {
    const t = towns.towns[tm[1]], label = ENG_TOWN_LABEL[tm[1]], mk = /<h2 id="[st]4">/.exec(h), mark = mk && mk[0];
    if (!label || !mark || h.includes('id="eng-css"')) return html;
    const sec = engTownSection(t, label, towns.meta);
    if (!sec) return html;
    h = engSwap(h, mark, sec + mark);
    h = engSwap(h, "</head>", ENG_CSS + ENG_TOWN_CSS + "</head>");
    return engSwap(h, "</body>", ENG_JS + "</body>");
  }
  if (h.includes('id="eng-css"')) return html;
  if (path === "/") {
    const why = '<section class="aeh-wrap aeh-sec" id="why-us">', wa = '<section class="aeh-wrap aeh-sec">\n  <div class="aeh-wa">';
    if (h.indexOf(why) < 0) return html;
    h = engSwap(h, why, engHomeBand() + why);
    if (h.indexOf(wa) >= 0) h = engSwap(h, wa, ENG_HOME_NEWS + wa);
    h = engSwap(h, "</head>", ENG_CSS + ENG_HOME_CSS + ENG_QUIZ_CSS.replace(/<style id="eng-quiz-css">[\s\S]*<\/style>/, "") + "</head>");
    return engSwap(h, "</body>", ENG_JS + "</body>");
  }
  return html;
}

// ---- Engage v1 (6): wiring. engRoute(request) runs first in nxRoute; engAfter(html, path) runs last in nxAfter. ----
const ENG_SRC = "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data/sold/";
async function engGet(name) {
  try { const r = await fetch(ENG_SRC + name + ".json", { cf: { cacheTtl: 86400, cacheEverything: true } }); return r.ok ? await r.json() : null; } catch (e) { return null; }
}
function engLoad(d) { return engGet(d); }
async function engRoute(request) {
  if (request.method !== "GET") return null;
  const url = new URL(request.url), p = url.pathname;
  if (p === "/price-guide/data") {
    const o = await engLookup(url.searchParams.get("postcode"), engLoad);
    return new Response(JSON.stringify(o), { status: o.error ? (o.error === "source" ? 502 : 400) : 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": o.error ? "no-store" : "public, max-age=86400", "x-robots-tag": "noindex" } });
  }
  if (p === ENG_QUIZ_PAGE.path) {
    const src = new Request(url.origin + "/price-guide", { headers: request.headers });
    const res = await nxAfter(src, await AE_MAIN.fetch(src));
    if (!res || res.status !== 200) return null;
    const html = engPage(await res.text(), p, null);
    if (!html.includes('id="eq"')) return null;
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(html, { status: 200, headers: hd });
  }
  if (p === "/sitemap.xml") {
    const res = await nxAfter(request, await AE_MAIN.fetch(request));
    if (!res || res.status !== 200) return res;
    let x = await res.text();
    if (!x.includes("/which-route</loc>") && x.includes("</urlset>")) x = x.replace("</urlset>", "<url><loc>https://assuredestates.co.uk/which-route</loc><lastmod>2026-12-17</lastmod></url></urlset>");
    const hd = new Headers(res.headers); hd.delete("content-length");
    return new Response(x, { status: 200, headers: hd });
  }
  return null;
}
async function engAfter(html, path) {
  try {
    if (/^\/estate-agents-[a-z-]+$/.test(path)) { const t = await engGet("towns"); return t ? engPage(html, path, t) : html; }
    if (path === "/" || path === "/price-guide") return engPage(html, path, null);
  } catch (e) {}
  return html;
}

// ---------- end of Engage v1 ----------

// ---------- Lead boost v1 (thread "Improve website lead conversion", 17 Dec 2026) ----------
// The valuation forms on /sell and /probate-property-auction were design mock-ups: no field names and no handler,
// so pressing "Request my free valuation" just reloaded the page and the details were lost. This block:
//   1. makes both forms send to the existing /register/submit (form=seller, Turnstile checked there), so they land
//      in the Sellers tab of the Website registrations sheet and email enquiries@, like the /register seller form;
//   2. adds iPhone autofill hints, field checks and a "what happens next" panel after sending;
//   3. carries the homepage postcode boxes (Sell and Commercial tabs) into the /sell form;
//   4. points every link whose text mentions "valuation" and goes to /sell at the form itself (/sell#form);
//   5. adds /instant-valuation (part 2 below) and links to it from the menus, homepage, price guide, town pages and /sell.
// WIRING: in nxAfter the html line becomes `const html = lbAfter(await engAfter(nxHtml(await res.text(), path), path), path);`
// UNDO: delete this block and put that line back to `const html = await engAfter(nxHtml(await res.text(), path), path);`
const LB_SITEKEY = "0x4AAAAAAGbGdV-0Ls9gjPTq";
const LB_CSS = `<style id="lb-css">
.lb-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0!important}
form#form,form.lb-form{scroll-margin-top:100px}
.lb-form .lb-bad{border-color:#B3261E!important;box-shadow:0 0 0 3px rgba(179,38,30,.14)!important}
.lb-ts{margin-top:12px;max-width:100%;overflow:hidden}
.lb-msg[hidden],.lb-msg:empty,.lb-ts:empty{display:none!important}
.lb-msg{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#FBEDEB;color:#8C1D18;font-size:14px;line-height:1.45}
.lb-done{position:sticky;top:100px;background:#fff;border:1px solid #E4DFD4;border-radius:24px;padding:28px;box-shadow:0 16px 40px rgba(24,26,31,.08);color:#12213F;scroll-margin-top:100px;outline:none}
.lb-tick{width:48px;height:48px;border-radius:50%;background:#12213F;color:#E2C892;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700}
.lb-done h2{font-size:24px;line-height:1.2;font-weight:800;margin:14px 0 8px;color:#12213F}
.lb-done p{font-size:15px;line-height:1.5;color:#3A3F4A;margin:8px 0}
.lb-done ol{margin:6px 0 12px;padding-left:22px}
.lb-done li{font-size:15px;line-height:1.5;color:#3A3F4A;margin:0 0 8px}
.lb-done li b{color:#12213F}
.lb-acts{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 6px}
.lb-acts a{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 20px;border-radius:999px;font-weight:700;font-size:15px;text-decoration:none!important}
.lb-acts a.lb-wabtn{background:#25D366;color:#fff}
.lb-acts a.lb-call{border:1.5px solid #12213F;color:#12213F;background:#fff}
.lb-done p.lb-pg{font-size:14px;margin-top:14px}
.lb-done p.lb-pg a{color:#1E3A6E;text-decoration:underline}
@media (max-width:600px){.lb-done{padding:22px;border-radius:20px}.lb-acts a{flex:1 1 100%}}
</style>`;
const LB_JS = `<script>(function(){
var W=window,SK="${LB_SITEKEY}",P=location.pathname,Q=new URLSearchParams(location.search);
var SELL=P==="/sell",SRC=SELL?"the Sell page":"the probate auction page (free probate appraisal)";
var MAP={"Property address":["address","street-address","text"],"Postcode":["postcode","postal-code","text"],"Your name":["name","name","text"],"Phone":["phone","tel","tel"],"Email":["email","email","email"]};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function track(n){try{if(W.umami)W.umami.track(n,{page:P})}catch(e){}}
function getForm(){var fs=document.forms;for(var i=0;i<fs.length;i++)if(fs[i].querySelector('input[placeholder="Property address"]'))return fs[i];return null}
function val(f,n){var el=f.querySelector('[name="'+n+'"]');return el?String(el.value||"").trim():""}
function whenTs(g){if(W.turnstile&&W.turnstile.render)return g();(W.__aeLbQ=W.__aeLbQ||[]).push(g);if(W.__aeLbTsJs)return;W.__aeLbTsJs=1;
W.__aeLbTs=function(){var q=W.__aeLbQ||[];W.__aeLbQ=[];q.forEach(function(x){try{x()}catch(e){}})};
var s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs";s.async=true;document.head.appendChild(s)}
function renderTs(f,box){whenTs(function(){if(!box.isConnected||box.__w!=null)return;try{box.__w=W.turnstile.render(box,{sitekey:SK,size:"flexible",appearance:"interaction-only",
callback:function(t){f.__tok=t},"expired-callback":function(){f.__tok="";try{W.turnstile.reset(box.__w)}catch(e){}},"error-callback":function(){f.__tok=""}})}catch(e){}})}
function jump(f){var y=f.getBoundingClientRect().top+(W.pageYOffset||0)-96;W.scrollTo(0,Math.max(0,y));
if(W.matchMedia&&matchMedia("(pointer:coarse)").matches)return;var ins=f.querySelectorAll("input[required]");for(var i=0;i<ins.length;i++)if(!ins[i].value){try{ins[i].focus({preventScroll:true})}catch(e){}break}}
function clear(){if(this.name==="postcode")W.__aeLbPcT=1;this.classList.remove("lb-bad");this.removeAttribute("aria-invalid")}
function fix(){var f=getForm();if(!f)return;
if(W.__aeLbDone){if(f.style.display!=="none")f.style.display="none";if(!document.querySelector(".lb-done"))showDone(f);return}
f.setAttribute("novalidate","");f.classList.add("lb-form");
var ins=f.querySelectorAll("input");for(var i=0;i<ins.length;i++){var el=ins[i],m=MAP[el.getAttribute("placeholder")];if(!m||el.name===m[0])continue;
el.name=m[0];el.setAttribute("autocomplete",m[1]);el.type=m[2];el.required=true;el.setAttribute("aria-label",el.getAttribute("placeholder"));
if(m[0]==="postcode")el.setAttribute("autocapitalize","characters");if(m[0]==="email"){el.setAttribute("autocapitalize","off");el.setAttribute("spellcheck","false")}if(m[0]==="phone")el.setAttribute("inputmode","tel");
el.addEventListener("input",clear)}
var sels=f.querySelectorAll("select");if(SELL){if(sels[0]&&sels[0].name!=="route"){sels[0].name="route";sels[0].setAttribute("aria-label","Which route")}if(sels[1]&&sels[1].name!=="situation"){sels[1].name="situation";sels[1].setAttribute("aria-label","Your situation (optional)")}}
var btn=f.querySelector("button");if(btn&&btn.type!=="submit")btn.type="submit";
if(!f.querySelector(".lb-hp")){var hp=document.createElement("input");hp.name="website";hp.tabIndex=-1;hp.setAttribute("autocomplete","off");hp.className="lb-hp";hp.setAttribute("aria-hidden","true");f.appendChild(hp)}
var box=f.querySelector(".lb-ts");if(!box){box=document.createElement("div");box.className="lb-ts";var msg=document.createElement("p");msg.className="lb-msg";msg.setAttribute("role","alert");msg.hidden=true;
if(btn){btn.parentNode.insertBefore(box,btn);btn.parentNode.insertBefore(msg,btn)}else{f.appendChild(box);f.appendChild(msg)}}
renderTs(f,box);
if(SELL&&!document.querySelector(".lb-ivl")){var iv=document.createElement("p");iv.className="lb-ivl";iv.innerHTML='Want a rough figure right now? <a href="/instant-valuation">Get an instant online valuation</a>';f.appendChild(iv)}
var pi=f.querySelector('input[name="postcode"]');
if(!W.__aeLbPre&&pi){W.__aeLbPre=1;var pc=(Q.get("postcode")||"").trim();
try{pc=pc||sessionStorage.getItem("aeLbPc")||"";if(sessionStorage.getItem("aeLbCom"))W.__aeLbCom=1;sessionStorage.removeItem("aeLbPc");sessionStorage.removeItem("aeLbCom")}catch(x){}
if(Q.get("type")==="commercial")W.__aeLbCom=1;W.__aeLbPcV=pc.toUpperCase().slice(0,10);if(pc||location.hash==="#form")jumpSoon()}
if(pi&&W.__aeLbPcV&&!pi.value&&!W.__aeLbPcT)pi.value=W.__aeLbPcV;
if(W.__aeLbCom&&!W.__aeLbComSet&&sels[1]){for(var k=0;k<sels[1].options.length;k++)if(/commercial/i.test(sels[1].options[k].text)){sels[1].selectedIndex=k;W.__aeLbComSet=1;break}}}
// The bundler swaps the page in after DOMContentLoaded and the browser then resets the scroll, so try the jump a few
// times until the visitor touches, scrolls or types themselves.
function jumpSoon(){var stop=0,ev=["touchstart","pointerdown","wheel","keydown"],off=function(){stop=1;ev.forEach(function(e){W.removeEventListener(e,off,true)})};
ev.forEach(function(e){W.addEventListener(e,off,{capture:true,passive:true})});
[80,400,900,1600,2600].forEach(function(t){setTimeout(function(){fix();if(stop)return;var f=getForm();if(!f||W.__aeLbDone)return;var r=f.getBoundingClientRect().top;if(Math.abs(r-96)>24)jump(f)},t)});setTimeout(off,3000)}
function say(f,t){var m=f.querySelector(".lb-msg");if(m){m.textContent=t;m.hidden=!t}}
function waitTok(f,ms,cb){var t0=Date.now();(function chk(){var box=f.querySelector(".lb-ts"),tok=f.__tok;
if(!tok&&W.turnstile&&box&&box.__w!=null){try{tok=W.turnstile.getResponse(box.__w)}catch(e){}}
if(tok)return cb(tok);if(Date.now()-t0>ms)return cb("");setTimeout(chk,300)})()}
function showDone(f){var d=document.createElement("div");d.className="lb-done";d.setAttribute("role","status");d.tabIndex=-1;d.innerHTML=W.__aeLbDone;f.parentNode.insertBefore(d,f.nextSibling);return d}
function done(f){var first=val(f,"name").split(/\\s+/)[0]||"",pc=val(f,"postcode").toUpperCase();track("Valuation sent");
var steps=SELL?'<li><b>We call you within one working day</b> to book a time to visit. We are open Monday to Saturday, 8am to 6pm.</li><li><b>We visit the property</b> at a time that suits you.</li><li><b>Your written valuation</b> follows within one working day of the visit, for both routes, with our honest recommendation.</li>'
:'<li><b>We call you within one working day</b> to talk through the property and arrange a visit. We are open Monday to Saturday, 8am to 6pm.</li><li><b>Your free appraisal</b> follows, with a guide price, reserve and a timetable to auction.</li><li><b>If auction is not the right route</b> for the property, we will say so.</li>';
W.__aeLbDone='<div class="lb-tick" aria-hidden="true">&#10003;</div><h2>Thank you'+(first?", "+esc(first):"")+'. Your request is with us.</h2><p>Here is what happens next:</p><ol>'+steps+'</ol><p>No obligation, and nothing to pay upfront. Want to talk sooner?</p>'
+'<div class="lb-acts"><a class="lb-wabtn" href="https://wa.me/441218150208?text='+encodeURIComponent("Hi Assured Estates, I have just asked for a free valuation on your website.")+'" target="_blank" rel="noopener">WhatsApp us</a><a class="lb-call" href="tel:+441218150208">Call 0121 815 0208</a></div>'
+(/^[A-Z]{1,2}\\d[A-Z\\d]?\\s*\\d[A-Z]{2}$/.test(pc)?'<p class="lb-pg">While you wait: <a href="/price-guide" data-lb-pc="'+esc(pc)+'">see what homes near '+esc(pc)+' sold for</a></p>':"");
f.style.display="none";var d=showDone(f);try{d.focus({preventScroll:true})}catch(e){}var y=d.getBoundingClientRect().top+(W.pageYOffset||0)-96;W.scrollTo(0,Math.max(0,y))}
function send(f){if(f.__busy)return;var first=null,why="";
["address","postcode","name","phone","email"].forEach(function(n){var el=f.querySelector('[name="'+n+'"]');if(!el)return;var v=el.value.trim(),bad=!v;
if(!bad&&n==="email"&&!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v)){bad=true;why=why||"Please check your email address."}
if(!bad&&n==="phone"&&v.replace(/\\D/g,"").length<10){bad=true;why=why||"Please check your phone number."}
if(!bad&&n==="postcode"&&!/^[A-Za-z]{1,2}\\d[A-Za-z\\d]?\\s*\\d[A-Za-z]{2}$/.test(v)){bad=true;why=why||"Please enter the full postcode, for example ST4 5AB."}
el.classList.toggle("lb-bad",bad);if(bad){el.setAttribute("aria-invalid","true");first=first||el}else el.removeAttribute("aria-invalid")});
if(first){say(f,why||"Please fill in the boxes marked in red.");first.focus();return}
say(f,"");var btn=f.querySelector('button[type="submit"]')||f.querySelector("button"),label=btn?btn.textContent:"";f.__busy=1;if(btn){btn.disabled=true;btn.textContent="Sending..."}
var undo=function(t){f.__busy=0;if(btn){btn.disabled=false;btn.textContent=label}say(f,t)};
waitTok(f,10000,function(tok){if(!tok)return undo("Please complete the security check above the button, then press it again.");
var fd=new FormData();fd.append("form","seller");["name","phone","email","address","postcode"].forEach(function(n){fd.append(n,val(f,n))});
var r=val(f,"route");fd.append("route",/auction/i.test(r)?"Auction":/not sure/i.test(r)?"Not sure yet, advise me":SELL?"Open market":"Auction");
var s=val(f,"situation"),notes="Sent from "+SRC;if(s&&!/optional/i.test(s))notes+=" | Situation: "+s;if(W.__aeLbCom)notes+=" | Commercial property (homepage Commercial tab)";
fd.append("notes",notes);fd.append("website",val(f,"website"));fd.append("cf-turnstile-response",tok);
fetch("/register/submit",{method:"POST",body:fd}).then(function(x){return x.json()}).then(function(j){if(!j||!j.ok)throw new Error((j&&j.error)||"error");f.__busy=0;done(f)})
.catch(function(err){f.__tok="";var box=f.querySelector(".lb-ts");try{if(box&&box.__w!=null)W.turnstile.reset(box.__w)}catch(x){}
undo(String(err&&err.message).indexOf("check")>-1?"Please complete the security check and try again.":"Sorry, that did not send. Please try again, or call us on 0121 815 0208.")})})}
if(W.__aeLbOff)W.__aeLbOff();
function onSubmit(e){var f=e.target;if(!f||!f.classList||!f.classList.contains("lb-form")||W.__aeLbDone)return;e.preventDefault();send(f)}
function onClick(e){var a=e.target&&e.target.closest?e.target.closest("a[data-lb-pc]"):null;if(a){try{sessionStorage.setItem("aePgPostcode",a.getAttribute("data-lb-pc"))}catch(x){}}}
var q=0;function soon(){if(q)return;q=1;setTimeout(function(){q=0;fix()},30)}
W.addEventListener("submit",onSubmit,true);W.addEventListener("click",onClick,true);W.addEventListener("load",fix);
var mo=null;try{mo=new MutationObserver(soon);mo.observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
W.__aeLbOff=function(){W.removeEventListener("submit",onSubmit,true);W.removeEventListener("click",onClick,true);W.removeEventListener("load",fix);if(mo)mo.disconnect()};
fix();
})();</script>`;
// Links that mention "valuation" and go to /sell now open the form itself. Handles href="/sell", href=/sell and the
// bundler template form href=\"/sell\"; the link text is read up to its closing tag (plain </a> or template <\u002Fa>).
function lbValLinks(h) {
  return h.replace(/href=(\\"\/sell\\"|"\/sell"|\/sell(?=[\s>]))/g, (m, v, off) => {
    const tail = h.slice(off, off + 800), end = tail.search(/<\/a>|<\\u002Fa>/);
    if (end < 0) return m;
    const text = tail.slice(0, end).replace(/^[^>]*>/, "").replace(/<[^>]*>/g, " ");
    if (!/valuation|appraisal/i.test(text)) return m;
    return v.charAt(0) === "\\" ? 'href=\\"/sell#form\\"' : v.charAt(0) === '"' ? 'href="/sell#form"' : "href=/sell#form";
  });
}
const LB_HOME = [
  ['<form class="aeh-val" id="aeh-val" action="/sell" method="get">', '<form class="aeh-val" id="aeh-val" action="/sell#form" method="get">'],
  ['<input id="aeh-pc" ', '<input id="aeh-pc" name="postcode" autocapitalize="characters" '],
  ['<form class="aeh-val" id="aes-cf" action="/sell" method="get">', '<form class="aeh-val" id="aes-cf" action="/sell#form" method="get"><input type="hidden" name="type" value="commercial">'],
  ['<input id="aes-cpc" ', '<input id="aes-cpc" name="postcode" autocapitalize="characters" '],
  // The homepage scripts keep the postcode in sessionStorage "aePostcode" for an older /sell filler, which fills the
  // plain copy before the page rebuilds (so it was often lost). Also keep it under "aeLbPc" for this block, mark the
  // Commercial tab with "aeLbCom", and open /sell at the form.
  ['var v=(document.getElementById("aeh-pc").value||"").trim().toUpperCase();try{if(v)sessionStorage.setItem("aePostcode",v);}catch(x){}location.href="/sell";',
   'var v=(document.getElementById("aeh-pc").value||"").trim().toUpperCase();try{sessionStorage.removeItem("aeLbCom");if(v){sessionStorage.setItem("aePostcode",v);sessionStorage.setItem("aeLbPc",v);}}catch(x){}location.href="/sell#form";'],
  ['var v=(document.getElementById("aes-cpc").value||"").trim().toUpperCase();try{if(v)sessionStorage.setItem("aePostcode",v);}catch(x){}location.href="/sell";',
   'var v=(document.getElementById("aes-cpc").value||"").trim().toUpperCase();try{sessionStorage.setItem("aeLbCom","1");if(v){sessionStorage.setItem("aePostcode",v);sessionStorage.setItem("aeLbPc",v);}}catch(x){}location.href="/sell#form";'],
];
// Bundler pages (/sell, /probate-property-auction) are rebuilt from a JSON template on DOMContentLoaded, so the CSS and the
// script go into the template (quotes as \" and "</" as "<\u002F"); the plain copy only gets the CSS.
function lbTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function lbAfter(html, path) {
  try {
    if (typeof html !== "string" || html.indexOf("</body>") < 0 || html.includes('id="lb-css"') || html.includes('id=\\"lb-css\\"')) return html;
    let h = lbIvLinks(lbValLinks(html));
    if (path === "/") for (const [a, b] of LB_HOME) if (h.split(a).length === 2) h = h.replace(a, b);
    if (path === "/sell" || path === "/probate-property-auction") {
      const TH = "<\\u002Fhead>", TB = "<\\u002Fbody>";
      if (h.split(TH).length === 2 && h.split(TB).length === 2) {
        const th = h.indexOf(TH);
        h = h.slice(0, th) + lbTpl(LB_CSS) + h.slice(th);
        const tb = h.indexOf(TB);
        h = h.slice(0, tb) + lbTpl(LB_JS) + h.slice(tb);
        const hi = h.indexOf("</head>");
        if (hi > -1) h = h.slice(0, hi) + LB_CSS + h.slice(hi);
      } else {
        const hi = h.indexOf("</head>"), bi = h.lastIndexOf("</body>");
        if (hi > -1 && bi > hi) h = h.slice(0, hi) + LB_CSS + h.slice(hi, bi) + LB_JS + h.slice(bi);
      }
    }
    return h;
  } catch (e) { return html; }
}
// ---- Lead boost v1 (part 2): /instant-valuation, an instant price estimate from HM Land Registry sold prices that
// asks for the visitor's details before showing the figure (they go to /register/submit as a seller lead, notes start
// "Instant online valuation"). Built on the /price-guide page frame, like /which-route. Uses /price-guide/data.
// WIRING: nxRoute's first line gains `{ const lb = await lbRoute(request); if (lb) return lb; }` in front of the engRoute line.
const LB_IV = { path: "/instant-valuation", title: "Instant online valuation: free house price estimate", h1: "Instant online valuation",
  lede: "Find out roughly what your home is worth in about a minute, worked out from real sold prices near you. Then book a free valuation visit for a figure you can rely on.",
  desc: "Free instant online valuation for homes in Staffordshire, the West Midlands and Warwickshire. An estimate from HM Land Registry sold prices near you, then a free valuation visit." };
const LB_IV_CSS = `<style id="lb-iv-css">
.iv{background:#fff;border:1px solid #DCD6CA;border-radius:16px;padding:26px;margin:18px 0 10px;box-shadow:0 1px 2px rgba(18,33,63,.05);scroll-margin-top:96px}
.iv-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 16px;font-size:14px;color:#5B5E66}
.iv-prog{flex:1;height:6px;background:#E7E2D8;border-radius:3px;overflow:hidden;max-width:240px}.iv-prog i{display:block;height:100%;width:50%;background:#C9A66B;transition:width .3s}
.iv h3{font-size:21px!important;line-height:1.3;font-weight:800;margin:0 0 6px!important;color:#12213F}
.iv .iv-sub{font-size:15px!important;color:#5B5E66!important;margin:0 0 16px!important}
.iv-f{display:flex;flex-direction:column;gap:6px;margin:0 0 16px}
.iv-f label,.iv-f .iv-l{font-weight:600;font-size:15px;color:#181A1F}
.iv input[type=text],.iv input[type=tel],.iv input[type=email],.iv select{font:inherit;font-size:17px;border:1.5px solid #C9C3B6;border-radius:8px;padding:12px 14px;width:100%;box-sizing:border-box;background:#fff;color:#181A1F;min-height:50px}
.iv input:focus,.iv select:focus{outline:0;border-color:#1E3A6E;box-shadow:0 0 0 3px rgba(30,58,110,.15)}
.iv input.lb-bad,.iv select.lb-bad,.iv-opts.lb-bad{border-color:#B3261E!important;box-shadow:0 0 0 3px rgba(179,38,30,.14)!important}
.iv-pc{text-transform:uppercase;max-width:260px}
.iv-opts{display:flex;flex-wrap:wrap;gap:8px;border-radius:10px}
.iv-opts button{font:inherit;font-size:15px;font-weight:600;border:1.5px solid #C9C3B6;background:#fff;color:#181A1F;border-radius:999px;padding:10px 16px;min-height:44px;cursor:pointer}
.iv-opts button[aria-pressed=true]{background:#12213F;border-color:#12213F;color:#fff}
.iv-row{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
.iv-go{font:inherit;font-weight:700;font-size:17px;background:#C9A66B;color:#12213F;border:0;border-radius:10px;padding:15px 22px;min-height:52px;cursor:pointer;width:100%;max-width:360px}
.iv-go[disabled]{opacity:.7;cursor:wait}
.iv-back{font:inherit;font-size:15px;background:none;border:0;color:#1E3A6E;text-decoration:underline;cursor:pointer;padding:10px 0;margin-left:6px}
.iv .iv-small{font-size:13px!important;line-height:1.5;color:#5B5E66!important;margin:12px 0 0!important}
.iv .iv-small a{color:#1E3A6E}
.iv-msg{margin:0 0 14px;padding:10px 12px;border-radius:10px;background:#FBEDEB;color:#8C1D18;font-size:15px;line-height:1.45}
.iv-msg[hidden],.iv [hidden]{display:none!important}
.iv-teaser{background:#F3EFE6;border-radius:10px;padding:12px 14px;font-size:15px;line-height:1.5;color:#12213F;margin:0 0 16px}
.iv-res{background:#12213F;color:#fff;border-radius:14px;padding:24px;margin:0 0 16px}
.iv-res .iv-k{font-size:14px;color:#D5DCE8;margin:0 0 4px}
.iv-res .iv-big{font-size:38px;line-height:1.1;font-weight:800;letter-spacing:-.02em;color:#fff;margin:0}
.iv-res .iv-mid{font-size:17px;color:#E2C892;margin:8px 0 0;font-weight:600}
.iv-res .iv-basis{font-size:14px;line-height:1.5;color:#D5DCE8;margin:12px 0 0}
.iv-chip{display:inline-block;background:rgba(226,200,146,.18);color:#E2C892;border-radius:999px;padding:4px 10px;font-size:13px;font-weight:600;margin-top:12px}
.iv-list{list-style:none;margin:8px 0 16px;padding:0}
.iv-list li{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid #E7E2D8;font-size:15px;line-height:1.4}
.iv-list li span{color:#5B5E66}.iv-list li b{white-space:nowrap;color:#12213F}
.iv-book{border:1.5px solid #C9A66B;border-radius:14px;padding:20px;background:#FBF8F1}
.iv-book h4{font-size:19px;font-weight:800;margin:0 0 6px;color:#12213F}
.iv-book p{font-size:15px!important;margin:0 0 12px!important}
.iv-acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.iv-acts a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border-radius:999px;font-weight:700;font-size:15px;text-decoration:none!important}
.iv-acts a.iv-wabtn{background:#25D366;color:#fff!important}
.iv-acts a.iv-call{border:1.5px solid #12213F;color:#12213F!important;background:#fff}
.iv-ok{background:#E9F4EC;border-radius:10px;padding:12px 14px;color:#14532D;font-size:15px;line-height:1.5}
.lb-ivl{font-size:14px;margin:10px 0 0;color:#5B5E66}.lb-ivl a{color:#1E3A6E;text-decoration:underline;font-weight:600}
.aeh-under a.lb-ivh{color:#E2C892!important;text-decoration:underline}
@media (max-width:600px){.iv{padding:18px;border-radius:14px}.iv-row{grid-template-columns:1fr}.iv-res .iv-big{font-size:30px}.iv-go{max-width:none}.iv-pc{max-width:none}}
</style>`;
const LB_IV_HTML = `<div class="iv" id="iv" data-sk="${LB_SITEKEY}"><div class="iv-top"><span id="iv-step">Step 1 of 2: your home</span><div class="iv-prog"><i id="iv-bar"></i></div></div>
<form id="iv-1" novalidate><h3>Tell us about the property</h3><p class="iv-sub">Covers Staffordshire, the West Midlands and Warwickshire.</p>
<p class="iv-msg" id="iv-m1" role="alert" hidden></p>
<div class="iv-f"><label for="iv-pc">Postcode of the property</label><input type="text" id="iv-pc" class="iv-pc" name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="8" placeholder="ST4 4DT"></div>
<div class="iv-f"><span class="iv-l" id="iv-tl">Type of home</span><div class="iv-opts" id="iv-type" role="group" aria-labelledby="iv-tl"><button type="button" data-v="D" aria-pressed="false">Detached</button><button type="button" data-v="S" aria-pressed="false">Semi-detached</button><button type="button" data-v="T" aria-pressed="false">Terraced</button><button type="button" data-v="F" aria-pressed="false">Flat or maisonette</button></div></div>
<div class="iv-f"><span class="iv-l" id="iv-bl">Bedrooms</span><div class="iv-opts" id="iv-beds" role="group" aria-labelledby="iv-bl"><button type="button" data-v="1" aria-pressed="false">1</button><button type="button" data-v="2" aria-pressed="false">2</button><button type="button" data-v="3" aria-pressed="false">3</button><button type="button" data-v="4" aria-pressed="false">4</button><button type="button" data-v="5+" aria-pressed="false">5+</button></div></div>
<button class="iv-go" type="submit">Next</button></form>
<form id="iv-2" novalidate hidden><h3>Your estimate is ready</h3><p class="iv-teaser" id="iv-teaser"></p><p class="iv-sub">Tell us who it is for and we will show it straight away.</p>
<p class="iv-msg" id="iv-m2" role="alert" hidden></p>
<div class="iv-row"><div class="iv-f"><label for="iv-name">Your name</label><input type="text" id="iv-name" name="name" autocomplete="name"></div>
<div class="iv-f"><label for="iv-phone">Phone</label><input type="tel" id="iv-phone" name="phone" autocomplete="tel" inputmode="tel"></div></div>
<div class="iv-row"><div class="iv-f"><label for="iv-email">Email</label><input type="email" id="iv-email" name="email" autocomplete="email" autocapitalize="off" spellcheck="false"></div>
<div class="iv-f"><label for="iv-addr">House number or name, and street</label><input type="text" id="iv-addr" name="address" autocomplete="address-line1"></div></div>
<div class="iv-f"><label for="iv-when">When might you sell?</label><select id="iv-when" name="timescale"><option value="">Choose one</option><option>Within 3 months</option><option>In 3 to 6 months</option><option>In 6 to 12 months</option><option>Not sure yet, just curious</option></select></div>
<input class="lb-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="lb-ts" id="iv-ts"></div>
<button class="iv-go" type="submit" id="iv-send">Show my estimate</button><button class="iv-back" type="button" id="iv-back">Back</button>
<p class="iv-small">We use these details to show your estimate and to contact you about it, with no obligation. We never share them. <a href="/privacy">Privacy notice</a>.</p></form>
<div id="iv-3" hidden></div></div>`;
const LB_IV_JS = `<script>(function(){if(window.__aeIv)return;window.__aeIv=1;var W=window,$=function(i){return document.getElementById(i)},box=$("iv");if(!box)return;
var SK=box.getAttribute("data-sk"),st={type:"",beds:"",d:null,est:null,tok:"",w:null},TW={D:"Detached",S:"Semi-detached",T:"Terraced",F:"Flat"},TL={D:"detached",S:"semi-detached",T:"terraced",F:"flat"};
function track(n){try{if(W.umami)W.umami.track(n,{page:location.pathname})}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function gbp(n){return "\\u00a3"+Math.round(n).toLocaleString("en-GB")}
function rnd(n){var s=n<100000?1000:n<500000?5000:10000;return Math.round(n/s)*s}
function med(a){if(!a.length)return 0;var p=a.slice().sort(function(x,y){return x-y}),n=p.length;return n%2?p[(n-1)/2]:(p[n/2-1]+p[n/2])/2}
function q(a,f){var p=a.slice().sort(function(x,y){return x-y}),i=(p.length-1)*f,lo=Math.floor(i),hi=Math.ceil(i);return p[lo]+(p[hi]-p[lo])*(i-lo)}
function say(id,t){var m=$(id);m.textContent=t||"";m.hidden=!t}
function step(n){$("iv-step").textContent=n===1?"Step 1 of 2: your home":n===2?"Step 2 of 2: your details":"Your instant estimate";$("iv-bar").style.width=(n===1?50:n===2?85:100)+"%";
$("iv-1").hidden=n!==1;$("iv-2").hidden=n!==2;$("iv-3").hidden=n!==3;var y=box.getBoundingClientRect().top+(W.pageYOffset||0)-96;if(box.getBoundingClientRect().top<80)W.scrollTo(0,Math.max(0,y))}
function opts(id,key){var g=$(id);g.addEventListener("click",function(e){var b=e.target.closest?e.target.closest("button"):null;if(!b)return;st[key]=b.getAttribute("data-v");g.classList.remove("lb-bad");
var bs=g.querySelectorAll("button");for(var i=0;i<bs.length;i++)bs[i].setAttribute("aria-pressed",bs[i]===b?"true":"false")})}
opts("iv-type","type");opts("iv-beds","beds");
function whenTs(g){if(W.turnstile&&W.turnstile.render)return g();(W.__aeLbQ=W.__aeLbQ||[]).push(g);if(W.__aeLbTsJs)return;W.__aeLbTsJs=1;
W.__aeLbTs=function(){var a=W.__aeLbQ||[];W.__aeLbQ=[];a.forEach(function(x){try{x()}catch(e){}})};var s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs";s.async=true;document.head.appendChild(s)}
function ts(){whenTs(function(){if(st.w!=null)return;try{st.w=W.turnstile.render($("iv-ts"),{sitekey:SK,size:"flexible",appearance:"interaction-only",callback:function(t){st.tok=t},"expired-callback":function(){st.tok="";try{W.turnstile.reset(st.w)}catch(e){}},"error-callback":function(){st.tok=""}})}catch(e){}})}
function tok(ms,cb){var t0=Date.now();(function c(){var t=st.tok;if(!t&&W.turnstile&&st.w!=null){try{t=W.turnstile.getResponse(st.w)}catch(e){}}if(t)return cb(t);if(Date.now()-t0>ms)return cb("");setTimeout(c,300)})()}
function estimate(d,t){var idx={},yr=d.years||[],last=yr.length?yr[yr.length-1]:null;yr.forEach(function(y){idx[y[0]]=(last&&y[2]>=30&&last[2]>=30&&y[1])?last[1]/y[1]:1});
var seen={},comps=[];[].concat(d.exact||[],(d.street&&d.street.rows)||[],d.near||[]).forEach(function(r){if(r.type!==TW[t])return;var k=r.addr+r.date;if(seen[k])return;seen[k]=1;comps.push({p:r.price*(idx[+String(r.date).slice(0,4)]||1),r:r})});
var sec=d.sec&&d.sec.types&&d.sec.types[t],dist=d.dist&&d.dist.types&&d.dist.types[t],base=0,where="",n=0;
if(sec&&sec[1]>=5){base=sec[0];where=d.sector;n=sec[1]}else if(dist&&dist[1]>=5){base=dist[0];where=d.district;n=dist[1]}else if(comps.length>=4){base=med(comps.map(function(c){return c.p}));where=d.sector||d.district;n=comps.length}
if(!base)return null;var lo=base*.88,hi=base*1.12;if(comps.length>=5){var ps=comps.map(function(c){return c.p});lo=Math.min(q(ps,.25),base*.92);hi=Math.max(q(ps,.75),base*1.08);lo=Math.max(lo,base*.75);hi=Math.min(hi,base*1.25)}
var conf=n>=20&&comps.length>=5?"Plenty of local sales to go on":n>=8?"A fair number of local sales to go on":"Only a few local sales, so a visit matters more";
return{lo:rnd(lo),hi:rnd(hi),mid:rnd(base),n:n,where:where,conf:conf,comps:comps.map(function(c){return c.r}).sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0}).slice(0,5)}}
$("iv-1").addEventListener("submit",function(e){e.preventDefault();var pc=$("iv-pc").value.trim().toUpperCase(),bad=null;
if(!/^[A-Z]{1,2}\\d[A-Z\\d]?\\s*\\d[A-Z]{2}$/.test(pc)){$("iv-pc").classList.add("lb-bad");bad="Please enter the full postcode of the property, for example ST4 5AB."}else $("iv-pc").classList.remove("lb-bad");
if(!st.type){$("iv-type").classList.add("lb-bad");bad=bad||"Please choose the type of home."}if(!st.beds){$("iv-beds").classList.add("lb-bad");bad=bad||"Please choose the number of bedrooms."}
if(bad){say("iv-m1",bad);return}say("iv-m1","");var b=this.querySelector(".iv-go");b.disabled=true;b.textContent="Checking sales near you...";
fetch("/price-guide/data?postcode="+encodeURIComponent(pc)).then(function(r){return r.json()}).then(function(d){b.disabled=false;b.textContent="Next";
if(d.error==="area"){say("iv-m1","That postcode is outside the areas we cover (Staffordshire, the West Midlands and Warwickshire). Call us on 0121 815 0208 and we will point you in the right direction.");return}
if(d.error){say("iv-m1",d.error==="postcode"?"Please check the postcode.":"Sorry, the sold prices are not loading just now. Please try again in a minute.");return}
st.d=d;st.pc=pc;st.est=estimate(d,st.type);track("Instant estimate started");
$("iv-teaser").innerHTML=st.est?"We found <b>"+st.est.n+" sales</b> of "+TL[st.type]+" homes near "+esc(st.est.where)+" in the last 12 months to work from.":"There are not many recent sales of "+TL[st.type]+" homes near "+esc(d.sector||d.district)+", so the best figure will come from a free valuation visit. Leave your details and we will arrange one.";
$("iv-send").textContent=st.est?"Show my estimate":"Book my free valuation visit";step(2);ts();setTimeout(function(){try{$("iv-name").focus({preventScroll:true})}catch(x){}},50)})
.catch(function(){b.disabled=false;b.textContent="Next";say("iv-m1","Sorry, the sold prices are not loading just now. Please try again in a minute.")})});
$("iv-back").addEventListener("click",function(){step(1)});
["iv-name","iv-phone","iv-email","iv-addr","iv-when","iv-pc"].forEach(function(i){$(i).addEventListener("input",function(){this.classList.remove("lb-bad")});$(i).addEventListener("change",function(){this.classList.remove("lb-bad")})});
function post(notes,cb,fail){tok(10000,function(t){if(!t)return fail("Please complete the security check above the button, then press it again.");var f=$("iv-2"),fd=new FormData();fd.append("form","seller");
["name","phone","email"].forEach(function(n){fd.append(n,f.elements[n].value.trim())});fd.append("address",f.elements.address.value.trim());fd.append("postcode",st.pc);fd.append("type",TW[st.type]);fd.append("beds",st.beds);
fd.append("timescale",f.elements.timescale.value);fd.append("notes",notes);fd.append("website",f.elements.website.value);fd.append("cf-turnstile-response",t);st.tok="";
fetch("/register/submit",{method:"POST",body:fd}).then(function(r){return r.json()}).then(function(j){try{if(st.w!=null)W.turnstile.reset(st.w)}catch(x){}if(!j||!j.ok)throw new Error((j&&j.error)||"error");cb()})
.catch(function(err){try{if(st.w!=null)W.turnstile.reset(st.w)}catch(x){}fail(String(err&&err.message).indexOf("check")>-1?"Please complete the security check and try again.":"Sorry, that did not send. Please try again, or call us on 0121 815 0208.")})})}
function estText(){var e=st.est;return e?"estimate "+gbp(e.lo)+" to "+gbp(e.hi)+", typical about "+gbp(e.mid)+" ("+e.n+" "+TL[st.type]+" sales near "+e.where+" in 12 months)":"not enough local sales for an estimate"}
$("iv-2").addEventListener("submit",function(e){e.preventDefault();var f=this,first=null,why="";
[["iv-addr"],["iv-name"],["iv-phone"],["iv-email"],["iv-when"]].forEach(function(a){var el=$(a[0]),v=el.value.trim(),bad=!v;
if(!bad&&a[0]==="iv-email"&&!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v)){bad=true;why=why||"Please check your email address."}
if(!bad&&a[0]==="iv-phone"&&v.replace(/\\D/g,"").length<10){bad=true;why=why||"Please check your phone number."}
el.classList.toggle("lb-bad",bad);if(bad&&!first)first=el});
if(first){say("iv-m2",why||"Please fill in the boxes marked in red.");first.focus();return}say("iv-m2","");
var b=$("iv-send"),lab=b.textContent;b.disabled=true;b.textContent="Working it out...";
post((st.est?"Instant online valuation: ":"Instant online valuation (asked for a valuation visit): ")+estText()+" | Sent from the instant valuation page",function(){b.disabled=false;b.textContent=lab;track(st.est?"Instant estimate sent":"Valuation visit booked");show(!st.est)},function(t){b.disabled=false;b.textContent=lab;say("iv-m2",t)})});
function show(booked){var e=st.est,f=$("iv-2"),first=(f.elements.name.value.trim().split(/\\s+/)[0]||""),h="";
var acts='<div class="iv-acts"><a class="iv-wabtn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a><a class="iv-call" href="tel:+441218150208">Call 0121 815 0208</a></div>';
if(e){h+='<div class="iv-res"><p class="iv-k">Your instant estimate'+(first?", "+esc(first):"")+'</p><p class="iv-big">'+gbp(e.lo)+' to '+gbp(e.hi)+'</p><p class="iv-mid">Typical for similar homes nearby: about '+gbp(e.mid)+'</p>'
+'<p class="iv-basis">For a '+esc(st.beds)+' bedroom '+TL[st.type]+' home at '+esc(st.pc)+'. The middle price of '+e.n+' '+TL[st.type]+' homes sold near '+esc(e.where)+' in the last 12 months, with the range most similar homes nearby sold within. It cannot see inside your home, so size, condition and the exact street can move it either way.</p><span class="iv-chip">'+esc(e.conf)+'</span></div>';
if(e.comps.length){h+='<h3>Recent '+TL[st.type]+' sales near you</h3><ul class="iv-list">'+e.comps.map(function(r){var dt=new Date(r.date+"T12:00:00");return '<li><span>'+esc(r.addr)+', '+dt.toLocaleDateString("en-GB",{month:"short",year:"numeric"})+'</span><b>'+gbp(r.price)+'</b></li>'}).join("")+'</ul>'}
h+='<div class="iv-book" id="iv-book"><h4>Turn this into a figure you can rely on</h4><p>Book a free valuation visit. We look round, compare your home with the sales near it and send a written valuation within one working day of the visit. No obligation.</p><button class="iv-go" type="button" id="iv-visit">Book my free valuation visit</button><p class="iv-msg" id="iv-m3" role="alert" hidden></p>'+acts+'</div>'}
else{h+='<div class="iv-ok"><b>Thank you'+(first?", "+esc(first):"")+'.</b> We will call you within one working day to arrange your free valuation visit. We are open Monday to Saturday, 8am to 6pm.</div>'+acts}
h+='<p class="iv-small">Contains HM Land Registry data \\u00a9 Crown copyright and database right 2026. This data is licensed under the Open Government Licence v3.0.</p>';
$("iv-3").innerHTML=h;step(3);var v=$("iv-visit");if(v)v.addEventListener("click",function(){var b=this;b.disabled=true;b.textContent="Booking...";
post("Asked for a free valuation visit after the instant online valuation: "+estText()+" | Sent from the instant valuation page",function(){track("Valuation visit booked");$("iv-book").innerHTML='<div class="iv-ok"><b>Booked.</b> We will call you within one working day to arrange a time to visit. We are open Monday to Saturday, 8am to 6pm.</div>'+acts},
function(t){b.disabled=false;b.textContent="Book my free valuation visit";var m=$("iv-m3");m.textContent=t;m.hidden=false})})}
})();</script>`;
function lbIvPage(h) {
  const a = h.indexOf('<div class="bj-body">'), z = h.indexOf("</article>", a);
  if (a < 0 || z < 0) return null;
  h = h.slice(0, a) + '<div class="bj-body">' + (h.includes('id="lb-iv-css"') ? "" : LB_IV_CSS) + LB_IV_HTML + LB_IV_JS
    + '<h2 id="iv2">How the estimate works</h2><p>We take the homes of your type that sold near your postcode over the last 12 months, from HM Land Registry records, and show the middle price with the range most of the similar homes nearby sold within. Older sales are adjusted for how prices in the area have moved since.</p><p>It cannot see inside your home. Size, condition, the garden, parking and the exact street can move the price a long way, which is why we always value in person, for free.</p>'
    + '<h2 id="iv3">Get a figure you can rely on</h2><p>Book a <a href="/sell#form">free valuation</a>: we visit, then send a written valuation within one working day, for both estate agency and auction, with our honest recommendation. Want to see the raw figures first? Our <a href="/price-guide">price guide</a> lists what homes on your street and nearby sold for.</p></div>\n' + h.slice(z);
  const r = (re, s) => { h = h.replace(re, s); };
  r(/<h1>[^<]*<\/h1>/, "<h1>" + LB_IV.h1 + "</h1>");
  r(/<p class="lede">[^<]*<\/p>/, '<p class="lede">' + LB_IV.lede + "</p>");
  r(/<div class="meta">[\s\S]*?<\/div>/, '<div class="meta"><span><b>1 minute</b></span><span>Free</span><span>From HM Land Registry sold prices</span></div>');
  r(/<div class="crumbs">[\s\S]*?<\/div>/, '<div class="crumbs"><a href="/">Home</a><span>/</span>Instant online valuation</div>');
  r(/<div class="box toc">[\s\S]*?<\/div>/, '<div class="box toc"><h3 style="font-size:18px">On this page</h3><a href="#iv">Your instant estimate</a><a href="#iv2">How the estimate works</a><a href="#iv3">Get a figure you can rely on</a></div>');
  h = h.split('https://assuredestates.co.uk/price-guide"').join('https://assuredestates.co.uk' + LB_IV.path + '"')
    .split("Instant price guide: what homes in your postcode sold for").join(LB_IV.title);
  r(/(<meta name="description" content=")[^"]*/, "$1" + LB_IV.desc);
  r(/(<meta property="og:description" content=")[^"]*/, "$1" + LB_IV.desc);
  r(/("@type":"WebPage","name":"[^"]*","description":")[^"]*/, "$1" + LB_IV.desc);
  r(/<h2>Want a figure for your own home\?<\/h2><p>[^<]*<\/p>/, "<h2>Want a figure you can rely on?</h2><p>A free valuation visit, with a written figure within one working day of the visit.</p>");
  if (!h.includes('id="lb-css"')) { const hi = h.indexOf("</head>"); if (hi > -1) h = h.slice(0, hi) + LB_CSS + h.slice(hi); }
  return h.includes('id="iv"') ? h : null;
}
async function lbRoute(request) {
  if (request.method !== "GET") return null;
  const url = new URL(request.url), p = url.pathname;
  if (p === LB_IV.path) {
    const src = new Request(url.origin + "/price-guide", { headers: request.headers });
    const res = await nxAfter(src, await AE_MAIN.fetch(src));
    if (!res || res.status !== 200) return null;
    const html = lbIvPage(await res.text());
    if (!html) return null;
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(html, { status: 200, headers: hd });
  }
  if (p === "/sitemap.xml") {
    const res = (await engRoute(request)) || (await nxAfter(request, await AE_MAIN.fetch(request)));
    if (!res || res.status !== 200) return res;
    let x = await res.text();
    if (!x.includes(LB_IV.path + "</loc>") && x.includes("</urlset>")) x = x.replace("</urlset>", "<url><loc>https://assuredestates.co.uk" + LB_IV.path + "</loc><lastmod>2026-12-17</lastmod></url></urlset>");
    const hd = new Headers(res.headers); hd.delete("content-length");
    return new Response(x, { status: 200, headers: hd });
  }
  return null;
}
// Links to the instant valuation from the menus, the homepage hero, the price guide and the town pages.
const LB_IV_LINKS = [
  // [find, replace, expected plain count]: menus (mega menu + phone menu), on bundler pages also in the template.
  ["<a href=/sell>Sell your home</a>", "<a href=/sell>Sell your home</a><a href=/instant-valuation>Instant online valuation</a>", 2],
  ["<a href=/sell>Sell your home<\\u002Fa>", "<a href=/sell>Sell your home<\\u002Fa><a href=/instant-valuation>Instant online valuation<\\u002Fa>", 2],
  ['<span>Written valuation within one working day.</span>', '<span>Written valuation within one working day.</span><a class="lb-ivh" href="/instant-valuation">Or get an instant online estimate</a>', 1],
  ['<h3>Check your own street</h3>', '<p class="lb-ivl">Want a figure for your own home? <a href="/instant-valuation">Get an instant online valuation</a> from these sales.</p><h3>Check your own street</h3>', 1],
  ['<h2 id="p3">Get a figure for your own home</h2> <p>', '<h2 id="p3">Get a figure for your own home</h2> <p>Want a rough figure first? Our <a href="/instant-valuation">instant online valuation</a> turns these sales into an estimate for your type of home in a minute. ', 1],
];
function lbIvLinks(h) {
  for (const [a, b, n] of LB_IV_LINKS) { const c = h.split(a).length - 1; if (c === n) h = h.split(a).join(b); }
  if (h.includes('class="lb-ivh"') || h.includes('class="lb-ivl"') || h.includes("instant online valuation</a> turns")) {
    if (!h.includes('id="lb-iv-css"')) { const hi = h.indexOf("</head>"); if (hi > -1) h = h.slice(0, hi) + LB_IV_CSS + h.slice(hi); }
  }
  return h;
}
// ---------- end of Lead boost v1 ----------

// ---------- Growth v1 (20 Dec 2026): forms on every page, calculators on relevant pages, links between pages,
// searched-for wording, and an instant valuation that only uses sales within a quarter of a mile ----------
// thanby 20 Dec 2026: "we need backlinks on the website, calcualtors fixated to all pages where relevant (how aura
// capital does it)", "Go 0.25 miles for valuations max", "in every page the forms need to be on every page so they
// fill forms in within the page rather than being taken to another page".
// WIRING (three line edits, all inside the "Next improvements" block):
//   1. in nxRoute, as its first line:   { const gr = await grRoute(request); if (gr) return gr; }
//   2. in nxAfter, the html line wraps its value in grAfter(..., path)
//   3. in the default export's fetch, as its first line:   GR_ENV = env;
// UNDO: delete this block and revert those three edits.
let GR_ENV = null;
function grEsc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
// Text for the JSON page template of the bundler pages: quotes escaped, "</" written as "<\u002F".
function grTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function grCount(h, a) { return h.split(a).length - 1; }
function grFn(fn, arg) { return "<script>(" + fn.toString() + ")(" + JSON.stringify(arg === undefined ? null : arg) + ");</script>"; }
function grHead(h, css, id) {
  if (h.includes('id="' + id + '"')) return h;
  const i = h.indexOf("</head>");
  return i < 0 ? h : h.slice(0, i) + css + h.slice(i);
}
// Page-specific pieces are wrapped in <!--gr--> ... <!--/gr--> so a page built from another page's frame can drop them.
function grStrip(h) { return h.replace(/<!--gr-->[\s\S]*?<!--\/gr-->/g, ""); }
function grBody(h, tag) { const i = h.lastIndexOf("</body>"); return i < 0 ? h : h.slice(0, i) + tag + h.slice(i); }

// ---- Growth v1 (1): one enquiry form on every page. On pages with a side column it takes the place of the
// "Free valuation" box; everywhere else it sits in a band above the footer. Links and buttons that used to open
// /sell#form now scroll to the form on the same page. Sends to the existing /register/submit. ----
const GF_SKIP = ["/sell", "/contact", "/register", "/instant-valuation", "/probate-property-auction"];
const GF_CSS = `<style id="gf-css">
.gf-card{background:#fff;border:1px solid #E4DED1;border-radius:22px;padding:26px;scroll-margin-top:110px}
.gf-card>h3{font-size:24px;font-weight:800;line-height:1.2;margin:0 0 8px;color:#181A1F}
.gf-card>p{color:#5B5E66;font-size:15px;line-height:1.5;margin:0 0 16px}
.gf-card>small,.gf-form small{display:block;margin-top:12px;color:#5B5E66;font-size:13px;line-height:1.45}
.gf-card small a{text-decoration:underline;text-underline-offset:2px}
.gf-form{display:grid;gap:11px;margin:0}
.gf-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.gf-form label,.gf-form legend{display:grid;gap:5px;font-weight:600;font-size:14px;line-height:1.3;color:#181A1F;padding:0}
.gf-form input:not([type=radio]):not(.gf-hp),.gf-form select{font:inherit;font-size:16px;font-weight:400;border:1.5px solid #C9C3B6;border-radius:8px;padding:10px 12px;width:100%;box-sizing:border-box;min-width:0;background:#fff;color:#181A1F;height:44px}
.gf-form input:focus,.gf-form select:focus{outline:0;border-color:#1E3A6E;box-shadow:0 0 0 3px rgba(30,58,110,.18)}
.gf-form .gf-bad{border-color:#B3261E!important;background:#FFF6F5!important}
.gf-form input[name=postcode]{text-transform:uppercase}
.gf-form fieldset{border:0;margin:0;padding:0;min-width:0}
.gf-rad{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:15px;font-weight:400;margin-top:5px}
.gf-rad label{display:flex;gap:6px;align-items:center;font-weight:400;font-size:15px}
.gf-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0}
.gf-msg{margin:0;font-size:14.5px;font-weight:600;color:#B3261E}.gf-msg:empty,.gf-ts:empty,.gf-from:empty{display:none}
.gf-from{margin:0;font-size:14px;color:#181A1F;background:#F6F3EC;border-radius:8px;padding:9px 11px;line-height:1.4}
.gf-form button{font:inherit;font-weight:700;font-size:16px;border:0;cursor:pointer;width:100%;background:var(--coral,#C9A66B);color:#12213F;border-radius:10px;padding:14px;margin-top:2px}
.gf-form button:hover{filter:brightness(.97)}.gf-form button[disabled]{opacity:.6;cursor:wait}
.gf-done{background:#EEF6EF;border:1px solid #BFE0C5;border-radius:12px;padding:16px 18px;font-size:16px;line-height:1.5;color:#181A1F}
.gf-done b{display:block;font-size:18px;margin-bottom:4px}
.gf-flash{animation:gf-flash 1.4s ease-out 1}
@keyframes gf-flash{0%{box-shadow:0 0 0 5px rgba(201,166,107,.95)}100%{box-shadow:0 0 0 5px rgba(201,166,107,0)}}
@media (prefers-reduced-motion:reduce){.gf-flash{animation:none}}
aside.side.gf-side{position:static}
@media (min-width:901px) and (min-height:1040px){aside.side.gf-side{position:sticky}}
.gf-band{background:#ECE6D8;padding:56px 0;margin:0}
.gf-in{max-width:1200px;margin:0 auto;padding:0 48px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,440px);gap:56px;align-items:center;box-sizing:border-box}
.gf-copy h2{font-size:34px;line-height:1.15;margin:0 0 12px;color:#12213F;font-weight:800}
.gf-copy p{font-size:17px;line-height:1.55;color:#3A3D45;margin:0 0 16px}
.gf-copy ul{margin:0;padding:0;list-style:none;display:grid;gap:9px;font-size:16px;color:#181A1F}
.gf-copy li{padding-left:28px;position:relative}
.gf-copy li:before{content:"";position:absolute;left:2px;top:.4em;width:12px;height:6px;border-left:2.5px solid #12213F;border-bottom:2.5px solid #12213F;transform:rotate(-45deg)}
@media (max-width:900px){.gf-in{grid-template-columns:1fr;gap:22px;padding:0 20px}.gf-band{padding:36px 0}.gf-copy h2{font-size:26px}.gf-card{padding:22px 18px;border-radius:18px}}
@media (max-width:360px){.gf-two{grid-template-columns:1fr}}
</style>`;
const GF_TEXT = {
  seller: { h: "Free valuation", p: "A written valuation within one working day, from sold prices near you. No obligation.", b: "Request my free valuation",
    band: "Request a free valuation", bp: "Tell us where the property is and we will come back to you within one working day. It is free and there is no obligation.",
    li: ["A written valuation, for the open market and for auction", "An honest recommendation on which route suits your property", "Open Monday to Saturday, 8am to 6pm"] },
  appraisal: { h: "Free auction appraisal", p: "We tell you honestly whether auction or the open market suits your property, with a guide price. No obligation.", b: "Request my free appraisal",
    band: "Request a free auction appraisal", bp: "Tell us where the property is and we will come back to you within one working day with a guide price and our honest view on auction.",
    li: ["A guide price and a suggested reserve", "An honest view on auction or the open market", "Our auctions are launching soon"] },
  buyer: { h: "Register as a buyer", p: "Tell us what you are looking for and we will contact you about homes that fit, often before they are advertised.", b: "Register as a buyer",
    band: "Register as a buyer", bp: "Tell us what you are looking for and we will contact you about homes that fit.", li: [] },
  auction: { h: "Hear about our first auction", p: "Our auctions are launching soon. Leave your details and we will tell you when the first lots are listed.", b: "Keep me posted",
    band: "Hear about our first auction", bp: "Our auctions are launching soon. Leave your details and we will tell you when the first lots are listed.", li: [] },
};
function gfForm(v) {
  const t = GF_TEXT[v], two = (a, b) => '<div class="gf-two">' + a + b + "</div>";
  const name = '<label>Your name<input type="text" name="name" autocomplete="name"></label>';
  const phone = '<label>Phone<input type="tel" name="phone" autocomplete="tel" inputmode="tel"></label>';
  const email = '<label>Email<input type="email" name="email" autocomplete="email" autocapitalize="off" spellcheck="false"></label>';
  let mid;
  if (v === "buyer") mid = name + two(phone, '<label>Your position<select name="position"><option value="">Choose</option><option>First-time buyer</option><option>Cash buyer</option><option>Mortgage agreed in principle</option><option>Need to sell first: already on the market</option><option>Need to sell first: not yet on the market</option><option>Landlord or investor</option></select></label>')
    + email + '<label>Areas you are looking in<input type="text" name="areas" placeholder="e.g. Stoke-on-Trent, Lichfield"></label>';
  else if (v === "auction") mid = name + two(phone, email)
    + '<fieldset><legend>I am interested in</legend><div class="gf-rad"><label><input type="radio" name="interest" value="Buying" checked>Buying</label><label><input type="radio" name="interest" value="Selling">Selling</label><label><input type="radio" name="interest" value="Both">Both</label></div></fieldset>';
  else mid = name + two(phone, '<label>Postcode<input type="text" name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="8"></label>')
    + email + '<label>Property address<input type="text" name="address" autocomplete="address-line1" placeholder="House number and street"></label>';
  return '<form id="gf-form" class="gf-form" data-v="' + v + '" novalidate><p class="gf-from" id="gf-from"></p><p class="gf-msg" role="alert"></p>' + mid
    + '<input class="gf-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="gf-ts"></div>'
    + '<button type="submit">' + t.b + "</button>"
    + '<small>We use these details to contact you about your enquiry and never share them. <a href="/privacy">Privacy notice</a>.</small></form>';
}
const GF_ALT = '<small>Or call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a>.</small>';
function gfBox(v, side) {
  const t = GF_TEXT[v];
  return '<div class="' + (side ? "box " : "") + 'gf-card" id="gf"><h3>' + t.h + "</h3><p>" + t.p + "</p>" + gfForm(v) + GF_ALT + "</div>";
}
function gfBand(v) {
  const t = GF_TEXT[v];
  return '<section class="gf-band" aria-label="' + t.band + '"><div class="gf-in"><div class="gf-copy"><h2>' + t.band + "</h2><p>" + t.bp + "</p>"
    + (t.li.length ? "<ul>" + t.li.map((x) => "<li>" + x + "</li>").join("") + "</ul>" : "") + '</div><div class="gf-card" id="gf">' + gfForm(v) + GF_ALT + "</div></div></section>";
}
// Runs in the visitor's browser. Must never contain a closing script tag. Listeners sit on the document, because some
// pages rebuild themselves after loading.
function GF_SCRIPT(SK) {
  var W = window, D = document;
  if (W.__aeGf) return; W.__aeGf = 1;
  function F() { return D.getElementById("gf-form"); }
  function track(n) { try { if (W.umami) W.umami.track(n, { page: location.pathname }); } catch (e) {} }
  function whenTs(g) {
    if (W.turnstile && W.turnstile.render) return g();
    (W.__aeLbQ = W.__aeLbQ || []).push(g);
    if (W.__aeLbTsJs) return; W.__aeLbTsJs = 1;
    W.__aeLbTs = function () { var a = W.__aeLbQ || []; W.__aeLbQ = []; a.forEach(function (x) { try { x(); } catch (e) {} }); };
    var s = D.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs"; s.async = true; D.head.appendChild(s);
  }
  function renderTs(f) {
    var box = f.querySelector(".gf-ts"); if (!box || box.__w != null || box.__q) return; box.__q = 1;
    whenTs(function () {
      if (!box.isConnected || box.__w != null) return;
      try {
        box.__w = W.turnstile.render(box, { sitekey: SK, size: "flexible", appearance: "interaction-only",
          callback: function (t) { f.__tok = t; }, "expired-callback": function () { f.__tok = ""; try { W.turnstile.reset(box.__w); } catch (e) {} }, "error-callback": function () { f.__tok = ""; } });
      } catch (e) {}
    });
  }
  function waitTok(f, ms, cb) {
    var t0 = Date.now();
    (function chk() {
      var box = f.querySelector(".gf-ts"), tok = f.__tok;
      if (!tok && W.turnstile && box && box.__w != null) { try { tok = W.turnstile.getResponse(box.__w); } catch (e) {} }
      if (tok) return cb(tok);
      if (Date.now() - t0 > ms) return cb("");
      setTimeout(chk, 150);
    })();
  }
  function say(f, t) { var m = f.querySelector(".gf-msg"); if (m) m.textContent = t || ""; }
  function val(f, n) { var el = f.elements[n]; return el ? String(el.value || "").trim() : ""; }
  // Bring the form into view and put the cursor in its first empty box. note: what the visitor came from, shown
  // above the form and sent with the enquiry.
  function go(note, pc) {
    var f = F(); if (!f) return false;
    var card = D.getElementById("gf") || f;
    if (note != null) { f.__note = note; var fr = D.getElementById("gf-from"); if (fr) fr.textContent = note; }
    if (pc && f.elements.postcode && !f.elements.postcode.value) f.elements.postcode.value = pc;
    var calm = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { card.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); } catch (e) { card.scrollIntoView(); }
    card.classList.remove("gf-flash"); void card.offsetWidth; card.classList.add("gf-flash");
    renderTs(f);
    var first = null, els = f.querySelectorAll("input:not(.gf-hp):not([type=radio]),select");
    for (var i = 0; i !== els.length; i++) if (!els[i].value) { first = els[i]; break; }
    if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, calm ? 0 : 450);
    return true;
  }
  W.__aeGfGo = go;
  function done(f) {
    var first = val(f, "name").split(/\s+/)[0] || "", v = f.getAttribute("data-v"), d = D.createElement("div");
    d.className = "gf-done"; d.setAttribute("role", "status"); d.tabIndex = -1;
    var b = D.createElement("b"); b.textContent = "Thank you" + (first ? ", " + first : "") + "."; d.appendChild(b);
    d.appendChild(D.createTextNode(v === "buyer" ? "You are registered. We will contact you about homes that fit what you are looking for."
      : v === "auction" ? "We will tell you as soon as our first auction lots are listed."
      : "We will call you within one working day. We are open Monday to Saturday, 8am to 6pm."));
    f.parentNode.replaceChild(d, f);
    try { d.focus({ preventScroll: true }); } catch (e) {}
    track(v === "buyer" ? "Buyer registered" : v === "auction" ? "Auction interest sent" : "Valuation sent");
  }
  function send(f) {
    if (f.__busy) return;
    var v = f.getAttribute("data-v"), first = null, why = "", need = v === "buyer" ? ["name", "phone", "email", "position", "areas"] : v === "auction" ? ["name", "phone", "email"] : ["name", "phone", "postcode", "email", "address"];
    need.forEach(function (n) {
      var el = f.elements[n], x = val(f, n), bad = !x;
      if (!bad && n === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)) { bad = true; why = why || "Please check your email address."; }
      if (!bad && n === "phone" && x.replace(/\D/g, "").length < 10) { bad = true; why = why || "Please check your phone number."; }
      if (!bad && n === "postcode" && !/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(x)) { bad = true; why = why || "Please enter the full postcode of the property, for example ST4 5AB."; }
      el.classList.toggle("gf-bad", bad); if (bad) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
      if (bad && !first) first = el;
    });
    if (first) { say(f, why || "Please fill in the boxes marked in red."); first.focus(); return; }
    say(f, ""); f.__busy = 1;
    var btn = f.querySelector("button"), lab = btn.textContent; btn.disabled = true; btn.textContent = "Sending...";
    function fail(t) { f.__busy = 0; btn.disabled = false; btn.textContent = lab; say(f, t); }
    renderTs(f);
    waitTok(f, 12000, function (tok) {
      if (!tok) return fail("Please complete the security check above the button, then press it again.");
      var fd = new FormData(), form = v === "buyer" ? "buyer" : v === "auction" ? "auction" : "seller";
      fd.append("form", form);
      need.forEach(function (n) { fd.append(n, n === "postcode" ? val(f, n).toUpperCase() : val(f, n)); });
      if (v === "auction") { var r = f.querySelector('input[name="interest"]:checked'); fd.append("interest", r ? r.value : "Both"); }
      if (v === "appraisal") fd.append("route", "Auction");
      fd.append("notes", (f.__note ? f.__note + " | " : "") + (v === "appraisal" ? "Free auction appraisal request. " : "") + "Sent from the form on " + location.pathname);
      fd.append("website", val(f, "website")); fd.append("cf-turnstile-response", tok);
      f.__tok = "";
      fetch("/register/submit", { method: "POST", body: fd }).then(function (x) { return x.json(); }).then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || "error");
        f.__busy = 0; done(f);
      }).catch(function (err) {
        var box = f.querySelector(".gf-ts"); try { if (box && box.__w != null) W.turnstile.reset(box.__w); } catch (x) {}
        fail(String(err && err.message).indexOf("check") > -1 ? "Please complete the security check and try again." : "Sorry, that did not send. Please try again, or call us on 0121 815 0208.");
      });
    });
  }
  D.addEventListener("submit", function (e) { var f = e.target; if (f && f.id === "gf-form") { e.preventDefault(); send(f); } });
  D.addEventListener("focusin", function (e) { var f = F(); if (f && f.contains(e.target)) renderTs(f); });
  D.addEventListener("input", function (e) { var t = e.target; if (t && t.classList && t.classList.contains("gf-bad")) { t.classList.remove("gf-bad"); t.removeAttribute("aria-invalid"); } });
  // Valuation links and buttons scroll to the form on this page instead of opening another page.
  D.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null, f = F(); if (!a || !f) return;
    var h = a.getAttribute("href"), v = f.getAttribute("data-v");
    var mine = (v === "seller" || v === "appraisal") ? (h === "/sell#form" || (v === "appraisal" && h === "/auctions/appraisal")) : (v === "buyer" && (h === "/register" || h === "/register#buyer"));
    if (!mine) return;
    e.preventDefault(); go(null);
  });
  // The postcode typed into the homepage box, if any.
  try { var f0 = F(), pc0 = sessionStorage.getItem("aeLbPc") || ""; if (f0 && pc0 && f0.elements.postcode && !f0.elements.postcode.value) f0.elements.postcode.value = pc0; } catch (e) {}
}
// Which form a page gets. null = the page already has its own form. side: the page's side column, or "".
function gfVariant(path, side) {
  if (GF_SKIP.includes(path) || /^\/(auctions|properties|account|news)\//.test(path)) return null;
  if (path === "/auctions") return "auction";
  if (/^\/property-auction-/.test(path)) return "appraisal";
  if (path === "/buy" || /^<aside class="side">\s*<div class="box"><h3>Looking to buy\?<\/h3>/.test(side)) return "buyer";
  return "seller";
}
const GF_BOX_RE = {
  seller: /<div class="box"><h3>Free valuation<\/h3>[\s\S]*?<\/div>/,
  appraisal: /<div class="box"><h3>Free auction appraisal<\/h3>[\s\S]*?<\/div>/,
  buyer: /<div class="box"><h3>(?:Register as a buyer|Looking to buy\?)<\/h3>[\s\S]*?<\/div>/,
  auction: /<div class="box"><h3>Hear about our first auction<\/h3>[\s\S]*?<\/div>/,
};
function gfAfter(h, path) {
  if (h.includes('id="gf-form"') || h.includes('id=\\"gf-form\\"')) return h;
  const FOOT = '<footer id="ae-foot"', TFOOT = '<footer id=\\"ae-foot\\"';
  if (grCount(h, FOOT) !== 1) return h;
  const a = h.indexOf('<aside class="side">'), z = a < 0 ? -1 : h.indexOf("</aside>", a);
  const v = gfVariant(path, a > -1 && z > a ? h.slice(a, z) : "");
  if (!v) return h;
  const js = grFn(GF_SCRIPT, typeof LB_SITEKEY === "string" ? LB_SITEKEY : "");
  let placed = false;
  if (a > -1 && z > a) {
    const side = h.slice(a, z), m = GF_BOX_RE[v].exec(side);
    if (m && !/<div/.test(m[0].slice(5))) {
      h = h.slice(0, a) + '<aside class="side gf-side">' + (side.slice(0, m.index) + gfBox(v, true) + side.slice(m.index + m[0].length)).slice('<aside class="side">'.length) + h.slice(z);
      placed = true;
    }
  }
  if (!placed) {
    const band = gfBand(v);
    if (grCount(h, TFOOT) === 1) {
      // Bundler page: the visible page is rebuilt from the JSON template, so the band and its script go in there too.
      const t = h.indexOf(TFOOT); h = h.slice(0, t) + grTpl(band) + h.slice(t);
      const TB = "<\\u002Fbody>", TH = "<\\u002Fhead>";
      if (grCount(h, TB) === 1 && grCount(h, TH) === 1) {
        const tb = h.indexOf(TB); h = h.slice(0, tb) + grTpl(js) + h.slice(tb);
        const th = h.indexOf(TH); h = h.slice(0, th) + grTpl(GF_CSS) + h.slice(th);
      }
    }
    const f = h.lastIndexOf(FOOT); h = h.slice(0, f) + band + h.slice(f);
  }
  if (path === "/") {
    // The homepage postcode boxes used to open /sell#form. They now carry the postcode to the form on the homepage.
    const tail = 'if(v){sessionStorage.setItem("aePostcode",v);sessionStorage.setItem("aeLbPc",v);}}catch(x){}', old = 'location.href="/sell#form";';
    for (const [lead, note] of [['sessionStorage.removeItem("aeLbCom");', "null"], ['sessionStorage.setItem("aeLbCom","1");', '"Commercial property"']]) {
      const from = lead + tail + old;
      if (grCount(h, from) === 1) h = h.replace(from, () => lead + tail + "if(window.__aeGfGo&&window.__aeGfGo(" + note + ",v))return;" + old);
    }
  }
  return grBody(grHead(h, GF_CSS, "gf-css"), js);
}

// ---- Growth v1 (2): one calculator on every page where it helps, set up for that page (the way lenders put a
// loan calculator on each product page), with a next step that leads into the enquiry form on the same page; and a
// page of its own for each calculator. The fees are boxes the visitor can change; no fee of ours is stated here. ----
const GC_FEES = { agency: 1, auction: 1.5, auctionMin: 2000 };
const GC_CHECKED = "20 December 2026";
const GC_CSS = `<style id="gc-css">
.gc{background:#fff;border:1px solid #E4DED1;border-radius:22px;padding:26px 28px;margin:8px 0 34px;max-width:780px;box-sizing:border-box;scroll-margin-top:110px}
.gc-pill{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#E7EBF2;color:#1E3A6E;border-radius:999px;padding:5px 10px;margin:0 0 10px}
.gc h2.gc-h{font-size:26px;line-height:1.2;margin:0 0 6px;color:#12213F;font-weight:800}
.gc p.gc-p{font-size:15.5px;line-height:1.5;color:#5B5E66;margin:0 0 18px;max-width:none}
.gc-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px;align-items:start}
.gc-f{display:grid;gap:12px;min-width:0}.gc-r{min-width:0}
.gc-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:end}
.gc-f label{display:grid;gap:5px;font-weight:600;font-size:14px;line-height:1.3;color:#181A1F}
.gc-f label small{font-weight:400;font-size:12.5px;color:#5B5E66}
.gc-in{display:flex;align-items:center;border:1.5px solid #C9C3B6;border-radius:8px;background:#fff;height:44px;box-sizing:border-box;overflow:hidden}
.gc-in:focus-within{border-color:#1E3A6E;box-shadow:0 0 0 3px rgba(30,58,110,.18)}
.gc-in span{padding:0 0 0 12px;color:#5B5E66;font-weight:600;font-size:16px}.gc-in span.gc-u{padding:0 12px 0 0;font-weight:400;font-size:14px;white-space:nowrap}
.gc-in input{font:inherit;font-size:16px;font-weight:400;border:0;outline:0;background:transparent;width:100%;min-width:0;padding:0 10px;height:100%;color:#181A1F}
.gc-f select{font:inherit;font-size:16px;font-weight:400;border:1.5px solid #C9C3B6;border-radius:8px;padding:0 10px;width:100%;box-sizing:border-box;background:#fff;color:#181A1F;height:44px}
.gc-f label.gc-chk{display:flex;gap:8px;align-items:flex-start;font-weight:400;font-size:14.5px}.gc-chk input{margin-top:3px}
.gc-r{background:#F6F3EC;border-radius:16px;padding:20px}
.gc-big{margin:0;font-size:14.5px;font-weight:600;color:#5B5E66}
.gc-big b{display:block;font-size:34px;line-height:1.15;color:#12213F;font-weight:800;margin-top:2px}
.gc-vs{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}.gc-vs>div{background:#fff;border-radius:12px;padding:11px 14px;border:2px solid transparent;display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}
.gc-vs>div.win{border-color:#12213F}.gc-vs span{display:block;font-size:13.5px;line-height:1.3;font-weight:600;color:#5B5E66}.gc-vs b{font-size:22px;color:#12213F;font-weight:800;white-space:nowrap}
.gc-msg{margin:10px 0 0;font-size:14.5px;line-height:1.45;color:#181A1F}.gc-msg:empty{display:none}
ul.gc-rows{list-style:none;margin:14px 0 0;padding:0;font-size:14.5px;display:grid;gap:0}
ul.gc-rows li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid #E4DED1;margin:0;position:static}
ul.gc-rows li:before{content:none!important}
ul.gc-rows li.t{font-weight:700}ul.gc-rows li b{font-weight:600;white-space:nowrap}
.gc-next{display:grid;gap:8px;margin-top:16px}
.gc-go{font:inherit;font-weight:700;font-size:16px;border:0;cursor:pointer;width:100%;background:var(--coral,#C9A66B);color:#12213F;border-radius:10px;padding:13px;text-align:center;display:block;text-decoration:none;box-sizing:border-box}
.gc-go:hover{filter:brightness(.97)}.gc a.gc-go,.gc a.gc-go:hover{text-decoration:none!important}
.gc-more{font-size:14px;color:#5B5E66;margin:0}.gc-more a{font-weight:600}
.gc-small{font-size:12.5px;line-height:1.45;color:#5B5E66;margin:14px 0 0}
@media (max-width:760px){.gc{padding:20px 16px;border-radius:18px}.gc-body{grid-template-columns:minmax(0,1fr);gap:18px}.gc h2.gc-h{font-size:22px}.gc-big b{font-size:30px}}
@media (max-width:360px){.gc-two{grid-template-columns:1fr}}
</style>`;
function gcMoney(id, label, val, hint) { return '<label>' + label + (hint ? " <small>" + hint + "</small>" : "") + '<span class="gc-in"><span>&pound;</span><input type="text" inputmode="numeric" id="gc-' + id + '" value="' + val + '" data-m="1"></span></label>'; }
function gcNum(id, label, val, unit, hint) { return '<label>' + label + (hint ? " <small>" + hint + "</small>" : "") + '<span class="gc-in"><input type="text" inputmode="decimal" id="gc-' + id + '" value="' + val + '"><span class="gc-u">' + unit + "</span></span></label>"; }
const GC_BUYER = '<label>Who is buying?<select id="gc-t"><option value="home">Moving home (not a first-time buyer)</option><option value="ftb">First-time buyer</option><option value="add">Buy-to-let, second home or extra property</option></select></label>'
  + '<label class="gc-chk"><input type="checkbox" id="gc-nr"> <span>Buyer is not a UK resident (adds 2%)</span></label>';
function gcTwo(a, b) { return '<div class="gc-two">' + a + b + "</div>"; }
function gcFmt(n) { return Math.round(n).toLocaleString("en-GB"); }
// k: sell | route | sdlt | abuy | yield. o: { h, p, price, rent, more:[[href,text]...] }.
function gcHtml(k, o) {
  const price = gcFmt(o.price || { sell: 250000, route: 200000, sdlt: 250000, abuy: 150000, yield: 150000 }[k]);
  const feeA = gcNum("fa", "Estate agent's fee", GC_FEES.agency, "% + VAT", "Change it to the fee you have been quoted"), feeU = gcNum("fu", "Auction fee", GC_FEES.auction, "% + VAT");
  let f, r, go, note;
  if (k === "sell") {
    f = gcMoney("p", "Sale price", price) + gcTwo(feeA, gcMoney("l", "Solicitor", "1,200", "Estimate, incl. VAT")) + gcTwo(gcMoney("m", "Mortgage to pay off", "0"), gcMoney("o", "Other costs", "0", "Removals, EPC"));
    r = '<p class="gc-big">You could walk away with about<b id="gc-out">&pound;0</b></p><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Get my free valuation"; note = "Before any capital gains tax, which does not usually apply to your own home.";
  } else if (k === "route") {
    f = gcTwo(gcMoney("pm", "Open-market price", price), gcMoney("pa", "Auction price", price)) + gcTwo(feeA.replace(' <small>Change it to the fee you have been quoted</small>', ""), feeU)
      + gcMoney("h", "Monthly cost of keeping the property", "0", "Mortgage interest, council tax, insurance, bills")
      + gcTwo(gcNum("mm", "Months to complete, open market", "5", "months"), gcNum("ma", "Months to complete, auction", "2", "months"));
    r = '<div class="gc-vs"><div id="gc-bm"><span>Open market, you keep</span><b id="gc-om">&pound;0</b></div><div id="gc-ba"><span>Auction, you keep</span><b id="gc-oa">&pound;0</b></div></div><p class="gc-msg" id="gc-msg" style="font-weight:700"></p><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Get a free valuation for both routes"; note = "Auction prices can differ from open-market prices, so enter the price you expect for each. The auction fee has a minimum of &pound;" + gcFmt(GC_FEES.auctionMin) + " + VAT. Solicitor's costs are left out because they are similar for both.";
  } else if (k === "sdlt") {
    f = gcMoney("p", "Purchase price", price) + GC_BUYER;
    r = '<p class="gc-big">Stamp duty to pay<b id="gc-out">&pound;0</b></p><p class="gc-msg" id="gc-eff"></p><ul class="gc-rows" id="gc-rows"></ul><p class="gc-msg" id="gc-msg" style="font-size:13.5px;color:#5B5E66"></p>';
    go = "Register as a buyer"; note = "Residential property in England, at the rates in force since 1 April 2025. Checked " + GC_CHECKED + ".";
  } else if (k === "abuy") {
    f = gcMoney("p", "Winning bid", price) + gcTwo(gcNum("d", "Deposit", "10", "%"), gcNum("fu", "Buyer's fee", GC_FEES.auction, "% + VAT")) + GC_BUYER + gcTwo(gcMoney("l", "Solicitor", "1,500", "Estimate"), gcMoney("s", "Survey", "0", "Optional"));
    r = '<p class="gc-big">To pay on auction day<b id="gc-out">&pound;0</b></p><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Hear about our first auction"; note = "The buyer's fee has a minimum of &pound;" + gcFmt(GC_FEES.auctionMin) + " + VAT. Check each lot's legal pack for any extra costs set by the seller. Our auctions are launching soon.";
  } else {
    f = gcMoney("p", "Purchase price", price) + gcTwo(gcMoney("r", "Monthly rent", gcFmt(o.rent || 850)), gcNum("v", "Empty weeks a year", "2", "weeks")) + gcTwo(gcMoney("c", "Yearly running costs", "1,000", "Insurance, repairs"), gcMoney("l", "Solicitor and survey", "2,000"))
      + '<label class="gc-chk"><input type="checkbox" id="gc-sd" checked> <span>Include stamp duty at the additional property rate</span></label>';
    r = '<div class="gc-vs"><div><span>Gross yield</span><b id="gc-g">0%</b></div><div><span>Net yield</span><b id="gc-n">0%</b></div></div><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Tell us what you are looking for"; note = "Before mortgage costs and income tax. We sell property only; we do not offer lettings or management.";
  }
  const more = (o.more || []).map((m) => '<a href="' + m[0] + '">' + m[1] + "</a>").join(" &middot; ");
  return '<section class="gc" id="gc" data-k="' + k + '" aria-labelledby="gc-title"><span class="gc-pill">Calculator</span><h2 class="gc-h" id="gc-title">' + o.h + '</h2><p class="gc-p">' + o.p + "</p>"
    + '<div class="gc-body"><div class="gc-f">' + f + '</div><div class="gc-r" aria-live="polite">' + r
    + '<div class="gc-next"><a class="gc-go" id="gc-go" href="' + (o.href || "/sell#form") + '">' + (o.go || go) + "</a>" + (more ? '<p class="gc-more">' + more + "</p>" : "") + "</div></div></div>"
    + '<p class="gc-small">A guide, not advice or a quote. ' + note + "</p></section>";
}
// Runs in the visitor's browser. Must never contain a closing script tag.
function GC_SCRIPT(C) {
  var W = window, D = document;
  if (W.__aeGc) return; W.__aeGc = 1;
  var RATES = { standard: [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.10], [Infinity, 0.12]], ftb: [[300000, 0], [500000, 0.05]], ftbMax: 500000, additional: 0.05, additionalFrom: 40000, nonResident: 0.02 };
  function $(id) { return D.getElementById("gc-" + id); }
  function num(id) { var el = $(id); if (!el) return 0; var v = parseFloat(String(el.value).replace(/[^0-9.]/g, "")); return isFinite(v) && v > 0 ? v : 0; }
  function gbp(n) { var neg = n < 0; n = Math.round(Math.abs(n)); return (neg ? "-\u00a3" : "\u00a3") + n.toLocaleString("en-GB"); }
  function minus(n) { return Math.round(n) ? "-" + gbp(n) : gbp(0); }
  function pct(n) { return (isFinite(n) ? n : 0).toFixed(2) + "%"; }
  function set(id, t) { var el = $(id); if (el) el.textContent = t; }
  function rows(list) {
    var ul = $("rows"); if (!ul) return; ul.textContent = "";
    list.forEach(function (r) { var li = D.createElement("li"), s = D.createElement("span"), b = D.createElement("b"); if (r[2]) li.className = "t"; s.textContent = r[0]; b.textContent = r[1]; li.appendChild(s); li.appendChild(b); ul.appendChild(li); });
  }
  function sdlt(price, type, nonRes) {
    var useFtb = type === "ftb" && price <= RATES.ftbMax, bands = useFtb ? RATES.ftb : RATES.standard;
    var extra = (type === "add" && price >= RATES.additionalFrom ? RATES.additional : 0) + (nonRes ? RATES.nonResident : 0), tax = 0, lower = 0, parts = [];
    for (var i = 0; i !== bands.length && price > lower; i++) {
      var top = bands[i][0], slice = Math.min(price, top) - lower, rate = bands[i][1] + extra;
      if (slice > 0) { tax += slice * rate; parts.push([lower, Math.min(price, top), rate, slice * rate]); }
      lower = top;
    }
    return { tax: Math.floor(tax + 1e-6), parts: parts, ftbLost: type === "ftb" && !useFtb };
  }
  function band(p) { return (p[0] === 0 ? "Up to " + gbp(p[1]) : gbp(p[0] + 1) + " to " + gbp(p[1])) + " at " + +(p[2] * 100).toFixed(2) + "%"; }
  function aFee(p, rate) { return p ? Math.max(p * rate / 100, C.auctionMin) * 1.2 : 0; }
  var note = "";
  var run = {
    sell: function () {
      var p = num("p"), fa = Math.min(num("fa"), 100), fee = p * fa / 100, vat = fee * 0.2, l = num("l"), m = num("m"), o = num("o"), out = p - fee - vat - l - o - m;
      set("out", gbp(out));
      rows([["Sale price", gbp(p)], ["Estate agent's fee, " + +fa.toFixed(2) + "%", minus(fee)], ["VAT on the fee", minus(vat)], ["Solicitor", minus(l)], ["Other costs", minus(o)], ["Mortgage paid off", minus(m)], ["You walk away with", gbp(out), 1]]);
      note = "Selling costs calculator: sale price " + gbp(p) + ", walk away with about " + gbp(out);
    },
    route: function () {
      var pm = num("pm"), pa = num("pa"), fa = Math.min(num("fa"), 100), fu = Math.min(num("fu"), 100), h = num("h"), mm = num("mm"), ma = num("ma");
      var feeM = pm * fa / 100 * 1.2, feeA = aFee(pa, fu), keepM = pm - feeM - h * mm, keepA = pa - feeA - h * ma, d = keepM - keepA;
      set("om", gbp(keepM)); set("oa", gbp(keepA));
      $("bm").className = d > 0.5 ? "win" : ""; $("ba").className = d < -0.5 ? "win" : "";
      set("msg", Math.abs(d) < 0.5 ? "Both routes leave you about the same." : d > 0 ? "The open market leaves you about " + gbp(d) + " more." : "Auction leaves you about " + gbp(-d) + " more.");
      rows([["Estate agent's fee incl. VAT", minus(feeM)], ["Auction fee incl. VAT", minus(feeA)], ["Keeping the property, open market", minus(h * mm)], ["Keeping the property, auction", minus(h * ma)]]);
      note = "Auction or estate agency calculator: open market " + gbp(pm) + " (keeps " + gbp(keepM) + "), auction " + gbp(pa) + " (keeps " + gbp(keepA) + ")";
    },
    sdlt: function () {
      var p = num("p"), t = $("t").value, nr = $("nr").checked, r = sdlt(p, t, nr), m = [];
      set("out", gbp(r.tax)); set("eff", p ? "That is " + pct(r.tax / p * 100) + " of the price." : "");
      rows(r.parts.map(function (x) { return [band(x), gbp(x[3])]; }).concat([["Total stamp duty", gbp(r.tax), 1]]));
      if (r.ftbLost) m.push("First-time buyer relief only applies up to \u00a3500,000, so the standard rates are used.");
      if (t === "add") m.push("You may get the 5% surcharge back if you sell your previous main home within 3 years.");
      m.push("Stamp duty is due within 14 days of completion. Your solicitor usually pays it for you.");
      set("msg", m.join(" "));
      note = "Stamp duty calculator: purchase price " + gbp(p) + ", stamp duty " + gbp(r.tax);
    },
    abuy: function () {
      var p = num("p"), dp = Math.min(num("d"), 100), fu = Math.min(num("fu"), 100), l = num("l"), s = num("s"), dep = p * dp / 100, fee = aFee(p, fu), r = sdlt(p, $("t").value, $("nr").checked);
      set("out", gbp(dep + fee));
      rows([["Deposit, " + +dp.toFixed(2) + "% (auction day)", gbp(dep)], ["Buyer's fee incl. VAT (auction day)", gbp(fee)], ["Rest of the price, normally within 28 days", gbp(p - dep)], ["Stamp duty", gbp(r.tax)], ["Solicitor", gbp(l)], ["Survey", gbp(s)], ["Total cost of buying", gbp(p + fee + r.tax + l + s), 1]]);
      note = "Auction buying costs calculator: winning bid " + gbp(p) + ", total cost " + gbp(p + fee + r.tax + l + s);
    },
    yield: function () {
      var p = num("p"), rent = num("r") * 12, v = Math.min(num("v"), 52), c = num("c"), l = num("l"), sd = $("sd").checked ? sdlt(p, "add", false).tax : 0;
      var got = rent * (52 - v) / 52, net = got - c, cost = p + sd + l;
      set("g", p ? pct(rent / p * 100) : "0%"); set("n", cost ? pct(net / cost * 100) : "0%");
      rows([["A full year's rent", gbp(rent)], ["Lost to empty weeks", minus(rent - got)], ["Running costs", minus(c)], ["Net income a year", gbp(net), 1], ["Stamp duty", gbp(sd)], ["Total cost to buy", gbp(cost)]]);
      note = "Rental yield calculator: price " + gbp(p) + ", rent " + gbp(rent / 12) + " a month, gross yield " + (p ? pct(rent / p * 100) : "0%");
    }
  };
  function calc() { var box = D.getElementById("gc"); if (!box) return; var f = run[box.getAttribute("data-k")]; if (f) { try { f(); } catch (e) {} } }
  D.addEventListener("input", function (e) { if (e.target && e.target.id && e.target.id.indexOf("gc-") === 0) calc(); });
  D.addEventListener("change", function (e) { if (e.target && e.target.id && e.target.id.indexOf("gc-") === 0) calc(); });
  D.addEventListener("focusout", function (e) { var t = e.target; if (!t || !t.getAttribute || !t.getAttribute("data-m")) return; var v = parseFloat(String(t.value).replace(/[^0-9.]/g, "")); t.value = isFinite(v) && v > 0 ? Math.round(v).toLocaleString("en-GB") : "0"; });
  // The next step: carry the figures into the enquiry form on this page when the form suits; otherwise follow the link.
  D.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("#gc-go") : null; if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    try { if (W.umami) W.umami.track("Calculator next step", { page: location.pathname }); } catch (x) {}
    var f = D.getElementById("gf-form"), v = f ? f.getAttribute("data-v") : "", h = a.getAttribute("href");
    var hp = String(h).split("#")[0], fits = (h === "/sell#form" && (v === "seller" || v === "appraisal")) || (hp === "/buy" && v === "buyer") || (hp === "/auctions" && v === "auction");
    if (fits && W.__aeGfGo) { e.preventDefault(); e.stopPropagation(); calc(); W.__aeGfGo(note); }
  }, true);
  calc(); setTimeout(calc, 1500);
}
function gcJs() { return grFn(GC_SCRIPT, { auctionMin: GC_FEES.auctionMin }); }

// ---- Growth v1 (3): where each calculator goes, and the five single-calculator pages ----
const GR_TOWNS = { "stoke-on-trent": "Stoke-on-Trent", birmingham: "Birmingham", solihull: "Solihull", coventry: "Coventry", wolverhampton: "Wolverhampton", walsall: "Walsall",
  staffordshire: "Staffordshire", warwickshire: "Warwickshire", "newcastle-under-lyme": "Newcastle-under-Lyme", stafford: "Stafford", lichfield: "Lichfield", tamworth: "Tamworth",
  "burton-upon-trent": "Burton upon Trent", cannock: "Cannock", dudley: "Dudley", "west-bromwich": "West Bromwich", "sutton-coldfield": "Sutton Coldfield", nuneaton: "Nuneaton", rugby: "Rugby", "leamington-spa": "Leamington Spa" };
// The house price report pages (/market-reports, /house-prices/*) are a separate Worker. Links to them, and the
// local prices used to set up the calculators, only appear once this is true and the figures can be read.
const GR_REPORTS = true;
const GR_DATA = "https://raw.githubusercontent.com/assuredestates/assured-news/claude/project-thread-f1sg7v/site-data/reports/";
let GR_IDX = null, GR_IDX_AT = 0;
async function grIndex() {
  if (!GR_REPORTS) return null;
  const now = Date.now();
  if (GR_IDX_AT && now - GR_IDX_AT < 3600000) return GR_IDX;
  try {
    const r = await fetch(GR_DATA + "index.json", { cf: { cacheTtl: 3600, cacheEverything: true } });
    const j = r.ok ? await r.json() : null;
    GR_IDX = j && Array.isArray(j.towns) && Array.isArray(j.districts) ? j : null;
  } catch (e) { GR_IDX = null; }
  GR_IDX_AT = GR_IDX ? now : now - 3300000; // a failed read is tried again after five minutes
  return GR_IDX;
}
function grTown(idx, slug) { return idx ? idx.towns.find((t) => t.slug === slug) || null : null; }
const GC_GUIDES = {
  sdlt: ["how-to-buy-a-house-step-by-step", "first-time-buyer-guide", "stamp-duty-in-england", "buying-a-home-in-stoke-on-trent", "buying-a-rural-home-in-staffordshire", "conveyancing-for-buyers", "leasehold-flats-extra-checks", "choosing-the-right-survey"],
  abuy: ["how-to-buy-at-auction-step-by-step", "registering-to-bid", "auction-buyer-fees-compared", "what-is-in-an-auction-legal-pack", "special-conditions-and-hidden-costs", "legal-pack-checklist-for-buyers", "viewing-an-auction-property", "what-happens-on-auction-day", "after-the-hammer-falls", "bridging-loans-and-auction-finance", "funding-options-at-a-glance", "how-a-property-auction-works-solihull"],
  route: ["selling-at-auction-solihull", "is-auction-right-for-my-property", "auction-seller-fees-compared", "tips-for-a-successful-auction-sale", "traditional-vs-modern-method-auction", "guide-price-vs-reserve-price", "pre-auction-offers-and-unsold-lots", "how-to-sell-a-property-fast", "property-auctions-stoke-on-trent", "selling-a-house-with-structural-problems", "selling-a-property-that-needs-refurbishment", "probate-sales-steps-for-executors", "selling-an-inherited-property", "beware-of-quick-sale-companies", "cost-of-holding-an-empty-property", "tenants-in-situ-or-vacant-possession"],
  sell: ["how-to-sell-your-house-step-by-step", "choosing-an-estate-agent", "estate-agent-fees-solihull-compared", "handling-offers", "paperwork-before-marketing", "preparing-your-home-for-viewings", "should-i-renovate-before-selling", "selling-a-house-during-divorce", "divorce-options-for-the-family-home", "conveyancing-for-sellers", "conveyancing-costs-and-delays", "capital-gains-tax-when-you-sell", "selling-a-house-in-stoke-on-trent", "stoke-on-trent-house-prices", "selling-before-probate-is-granted", "inheriting-with-siblings", "landlords-selling-up-2026", "selling-a-rental-or-hmo-in-stoke-on-trent", "selling-an-hmo-birmingham", "selling-a-house-flat-or-hmo"],
  yield: ["residential-and-buy-to-let-mortgages", "refurbishment-and-development-finance", "buying-commercial-property-use-classes-and-leases", "commercial-property-costs-tax-and-checks"],
};
const GC_PAGE = { sell: "/calculators/cost-of-selling-a-house", route: "/calculators/auction-or-estate-agent", sdlt: "/calculators/stamp-duty-calculator", abuy: "/calculators/auction-buying-costs", yield: "/calculators/rental-yield-calculator" };
const GC_ALL = ['<a href="/calculators">All calculators</a>'];
// Which calculator a page gets, and how it is set up. null = none.
function gcPick(path, idx) {
  let m;
  const more = (k) => [[GC_PAGE[k], "Open this calculator on its own page"], ["/calculators", "All calculators"]];
  if ((m = /^\/estate-agents-([a-z-]+)$/.exec(path)) && GR_TOWNS[m[1]]) {
    const t = grTown(idx, m[1]), n = GR_TOWNS[m[1]];
    return { k: "sell", pos: "top", h: "What could you walk away with in " + n + "?", price: t && t.med,
      p: "Put in the price you hope for and the costs of selling." + (t && t.med ? " The sale price starts at the middle price of homes sold in " + n + " in the last 12 months." : ""), more: more("sell") };
  }
  if ((m = /^\/property-auction-([a-z-]+)$/.exec(path)) && GR_TOWNS[m[1]]) {
    const t = grTown(idx, m[1]), n = GR_TOWNS[m[1]];
    return { k: "route", pos: "top", h: "Auction or estate agency in " + n + ": which leaves you more?", price: t && t.med,
      p: "Enter the price you expect each way, and what the property costs you each month while it waits to sell.", more: more("route") };
  }
  if (path === "/estate-agency") return { k: "sell", pos: "top", h: "What could you walk away with?", p: "Put in the price you hope for and the costs of selling.", more: more("sell") };
  if (path === "/auctions") return { k: "route", pos: "top", h: "Auction or estate agency: which leaves you more?", p: "Enter the price you expect each way, and what the property costs you each month while it waits to sell.", more: more("route") };
  if (path === "/landlords-and-investors") return { k: "route", pos: "end", h: "Auction or estate agency: which leaves you more?", p: "Enter the price you expect each way, and what the property costs you each month while it waits to sell.", more: more("route") };
  if (path === "/buy") return { k: "sdlt", pos: "top", h: "How much stamp duty will you pay?", p: "Stamp Duty Land Tax on a home in England.", href: "/buy#gf", more: more("sdlt") };
  if ((m = /^\/guides\/([a-z0-9-]+)$/.exec(path))) {
    for (const k of Object.keys(GC_GUIDES)) if (GC_GUIDES[k].includes(m[1])) {
      const o = { sell: { h: "Work out what you would walk away with", p: "Put in the price you hope for and the costs of selling." },
        route: { h: "Auction or estate agency: which leaves you more?", p: "Enter the price you expect each way, and what the property costs you each month while it waits to sell." },
        sdlt: { h: "Work out your stamp duty", p: "Stamp Duty Land Tax on a home in England.", href: "/buy#gf" },
        abuy: { h: "Work out the full cost of buying at auction", p: "What you pay on auction day and in total if you win a lot.", href: "/auctions#gf" },
        yield: { h: "Work out the rental yield", p: "The yield before mortgage costs and income tax.", href: "/buy#gf" } }[k];
      return Object.assign({ k, pos: "end", more: more(k) }, o);
    }
  }
  return null;
}
async function gcAfter(h, path, idx) {
  if (h.includes('id="gc"')) return h;
  const o = gcPick(path, idx);
  if (!o) return h;
  const html = "<!--gr-->" + gcHtml(o.k, o) + "<!--/gr-->";
  const PROSE = '<div class="prose">', BODY = '<div class="bj-body">', REL = '<section class="related">', ART = "</article>";
  let at = -1;
  if (o.pos === "top") at = grCount(h, PROSE) === 1 ? h.indexOf(PROSE) : grCount(h, BODY) === 1 ? h.indexOf(BODY) : -1;
  if (o.pos === "end") at = grCount(h, REL) === 1 ? h.indexOf(REL) : grCount(h, ART) === 1 ? h.indexOf(ART) : -1;
  if (at < 0) return h;
  h = h.slice(0, at) + html + h.slice(at);
  return grBody(grHead(h, GC_CSS, "gc-css"), gcJs());
}

// The five pages. Each is built from the price guide page's frame, like /which-route and /instant-valuation.
const GC_PAGES = {
  "stamp-duty-calculator": { k: "sdlt", crumb: "Stamp duty calculator", h1: "Stamp duty calculator",
    title: "Stamp duty calculator for England: 2026 rates | Assured Estates",
    desc: "Work out Stamp Duty Land Tax on a home in England at the current rates, for home movers, first-time buyers and second homes. Free, no sign-up.",
    lede: "Work out the Stamp Duty Land Tax on a home in England at the rates in force now, whether you are moving home, buying for the first time or buying an extra property.",
    calc: { h: "How much stamp duty will you pay?", p: "Enter the price and who is buying. The answer updates as you type.", href: "/buy#gf" },
    body: `<h2 id="c2">Stamp duty rates in England</h2><p>These are the residential rates in force since 1 April 2025. You pay each rate only on the part of the price inside that band.</p>
<table><thead><tr><th>Part of the price</th><th>Moving home</th><th>Extra property</th></tr></thead><tbody><tr><td>Up to &pound;125,000</td><td>0%</td><td>5%</td></tr><tr><td>&pound;125,001 to &pound;250,000</td><td>2%</td><td>7%</td></tr><tr><td>&pound;250,001 to &pound;925,000</td><td>5%</td><td>10%</td></tr><tr><td>&pound;925,001 to &pound;1.5 million</td><td>10%</td><td>15%</td></tr><tr><td>Above &pound;1.5 million</td><td>12%</td><td>17%</td></tr></tbody></table>
<p>First-time buyers pay nothing on the first &pound;300,000 and 5% from &pound;300,001 to &pound;500,000. Above &pound;500,000 there is no first-time buyer relief and the standard rates apply. Buyers who are not UK residents pay 2% more on every band.</p>
<h2 id="c3">Worked example</h2><p>On a &pound;250,000 home, someone moving home pays nothing on the first &pound;125,000 and 2% on the next &pound;125,000, which is &pound;2,500. A first-time buyer pays nothing. Someone buying it as a second home or buy-to-let pays &pound;15,000.</p>`,
    faq: [["When do I pay stamp duty?", "Within 14 days of completion. Your solicitor normally sends the return and pays it for you from the money you give them for completion."],
      ["Do first-time buyers pay stamp duty?", "Not on the first &pound;300,000, as long as the price is &pound;500,000 or less and everyone buying has never owned a home anywhere in the world. From &pound;300,001 to &pound;500,000 the rate is 5%."],
      ["Do you pay stamp duty on a property bought at auction?", "Yes. Stamp duty is the same however you buy. At auction it is worked out on the winning bid and is due within 14 days of completion, which is normally 28 days after the auction."],
      ["Does this cover Scotland and Wales?", "No. Scotland has Land and Buildings Transaction Tax and Wales has Land Transaction Tax, each with its own rates."]],
    rel: [["/guides/stamp-duty-in-england", "Stamp duty in England: the guide"], ["/guides/first-time-buyer-guide", "First-time buyer guide"], ["/guides/how-to-buy-a-house-step-by-step", "How to buy a house, step by step"], ["/buy", "Register as a buyer"]] },
  "cost-of-selling-a-house": { k: "sell", crumb: "Cost of selling a house", h1: "Cost of selling a house calculator",
    title: "Cost of selling a house calculator: what you walk away with",
    desc: "Work out what it costs to sell a house and what you would walk away with after the estate agent, solicitor and mortgage. Free, no sign-up.",
    lede: "Put in the price you hope for, the fee you have been quoted and what is left on the mortgage, and see what you would walk away with.",
    calc: { h: "What would you walk away with?", p: "Change any figure and the answer updates as you type." },
    body: `<h2 id="c2">What it costs to sell a house</h2><p>Most sellers pay for four things.</p><ul><li><b>The estate agent.</b> Usually a percentage of the sale price plus VAT, paid on completion. Ask whether there is a tie-in, a withdrawal fee or anything to pay upfront.</li><li><b>The solicitor or conveyancer.</b> The calculator starts at &pound;1,200 including VAT, which is our estimate for a straightforward sale. A leasehold flat usually costs more, so ask for a quote.</li><li><b>An energy performance certificate</b>, if the home does not have one from the last ten years.</li><li><b>Removals</b>, and paying off the mortgage, including any early repayment charge.</li></ul>
<h2 id="c3">Worked example</h2><p>On a &pound;250,000 sale with an estate agent's fee of 1% + VAT (&pound;3,000), a solicitor at &pound;1,200 and no mortgage, you would walk away with about &pound;245,800.</p>`,
    faq: [["How much does it cost to sell a house?", "For most homes it is the estate agent's fee plus VAT, the solicitor, an energy performance certificate if you need one, and removals. Put your own quotes into the calculator above to see the total, before paying off any mortgage."],
      ["When do I pay the estate agent?", "Normally on completion, out of the sale money, through your solicitor. Check your agreement for anything charged upfront or if you withdraw."],
      ["Is there tax to pay when I sell my home?", "Not usually. Your main home is normally free of capital gains tax. A second home, a rental or an inherited property can be different, so ask a tax adviser."]],
    rel: [["/guides/how-to-sell-your-house-step-by-step", "How to sell your house, step by step"], ["/guides/conveyancing-for-sellers", "Conveyancing for sellers"], ["/fees", "Our fees"], ["/instant-valuation", "Instant online valuation"]] },
  "auction-or-estate-agent": { k: "route", crumb: "Auction or estate agent", h1: "Auction or estate agent calculator",
    title: "Auction or estate agent calculator: which leaves you more?",
    desc: "Compare what you would keep selling a house at auction or through an estate agent, including fees and the cost of waiting. Free, no sign-up.",
    lede: "Compare what you would keep selling at auction or on the open market, once the fees and the cost of waiting are taken off.",
    calc: { h: "Which route leaves you more?", p: "Enter the price you expect each way. Change any figure and the answer updates as you type." },
    body: `<h2 id="c2">How to compare the two</h2><p>The open market usually aims for the higher price but takes longer and a buyer can pull out until contracts are exchanged. At auction, contracts are exchanged when the hammer falls and completion is normally 28 days later, so the sale is quicker and certain, but the price can be lower.</p><p>Every month you keep the property costs money: mortgage interest, council tax, insurance and bills. For an empty or inherited home, that cost is often what decides it.</p>
<h2 id="c3">Worked example</h2><p>A &pound;200,000 home that costs &pound;600 a month to keep. On the open market with an estate agent's fee of 1% + VAT, completing in five months, you keep about &pound;194,600. At auction with a fee of 1.5% + VAT, completing in two months, you keep about &pound;195,200. If the auction price were &pound;10,000 lower, the open market would be ahead.</p>`,
    faq: [["Is it better to sell at auction or through an estate agent?", "It depends on the property and how quickly you need the money. Auction suits homes that need work, tenanted or probate properties and anything hard to mortgage. A home in good order usually does better on the open market."],
      ["How quickly does an auction sale complete?", "Normally 28 days after the auction, because contracts are exchanged the moment the hammer falls."],
      ["Can I try both?", "Yes. We value for both routes at the same visit and tell you which we would choose. Our auctions are launching soon."]],
    rel: [["/which-route", "Which route suits your property? A two-minute check"], ["/guides/is-auction-right-for-my-property", "Is auction right for my property?"], ["/guides/auction-seller-fees-compared", "Auction seller fees compared"], ["/auctions", "Our auctions"]] },
  "auction-buying-costs": { k: "abuy", crumb: "Auction buying costs", h1: "Auction buying costs calculator",
    title: "Auction buying costs calculator: fees, deposit and stamp duty",
    desc: "Work out what you pay on auction day and the full cost of buying a property at auction: deposit, buyer's fee, stamp duty and solicitor.",
    lede: "See what you would pay on auction day and in total if your bid wins: the deposit, the buyer's fee, stamp duty and your solicitor.",
    calc: { h: "What does it cost to buy at auction?", p: "Enter your winning bid. Change any figure and the answer updates as you type.", href: "/auctions#gf" },
    body: `<h2 id="c2">What you pay, and when</h2><ul><li><b>On auction day:</b> the deposit, usually 10% of your bid, and the auction house's buyer's fee.</li><li><b>Within about 28 days:</b> the rest of the price, on completion.</li><li><b>Within 14 days of completion:</b> stamp duty, usually paid by your solicitor.</li><li><b>Along the way:</b> your solicitor, a survey if you want one, and anything the seller has added in the special conditions, such as their search fees.</li></ul>
<h2 id="c3">Worked example</h2><p>A winning bid of &pound;150,000 with a 10% deposit and a buyer's fee of 1.5% + VAT. On the day you pay &pound;15,000 deposit and &pound;2,700 in fees. With &pound;500 stamp duty for a home mover and &pound;1,500 for a solicitor, the total cost of buying is about &pound;154,700.</p>`,
    faq: [["What fees do buyers pay at auction?", "A buyer's fee to the auction house, sometimes called a buyer's premium or administration fee, on top of the winning bid. It varies a lot between auction houses, so check before you bid."],
      ["Do you pay stamp duty on auction property?", "Yes, at the same rates as any other purchase, worked out on the winning bid."],
      ["What happens if I cannot complete?", "You lose your deposit and the seller can claim their losses from you. Have your money and your solicitor ready before you bid."]],
    rel: [["/guides/how-to-buy-at-auction-step-by-step", "How to buy at auction, step by step"], ["/guides/auction-buyer-fees-compared", "Auction buyer fees compared"], ["/guides/legal-pack-checklist-for-buyers", "Legal pack checklist for buyers"], ["/auctions", "Our auctions"]] },
  "rental-yield-calculator": { k: "yield", crumb: "Rental yield calculator", h1: "Rental yield calculator",
    title: "Rental yield calculator: gross and net yield on a buy-to-let",
    desc: "Work out the gross and net rental yield on a buy-to-let, including empty weeks, running costs and stamp duty. Free, no sign-up.",
    lede: "Work out the gross and net yield on a rental property, with empty weeks, running costs and stamp duty taken into account.",
    calc: { h: "What yield would it give you?", p: "Enter the price and the rent. Change any figure and the answer updates as you type.", href: "/buy#gf" },
    body: `<h2 id="c2">Gross and net yield</h2><p><b>Gross yield</b> is a full year's rent divided by the purchase price. It is the quick figure used to compare properties.</p><p><b>Net yield</b> takes off the weeks the property is empty and the yearly running costs, and divides by everything it cost you to buy: the price, stamp duty, and your solicitor and survey. It is the more honest figure.</p>
<h2 id="c3">Worked example</h2><p>A &pound;150,000 property let at &pound;850 a month brings in &pound;10,200 a year, a gross yield of 6.8%. Allow two empty weeks and &pound;1,000 of running costs, and add &pound;8,000 stamp duty and &pound;2,000 of buying costs, and the net yield is about 5.5%.</p>`,
    faq: [["What is a good rental yield?", "It depends on the area and the type of property. Yields are usually higher where prices are lower, and a higher yield often comes with more management and more risk. Compare like with like, and look at the net figure."],
      ["Does this include mortgage costs?", "No. It shows the yield before mortgage interest and income tax, so you can compare properties on the same footing."],
      ["Do you let or manage property?", "No. We sell property only. We help landlords and investors buy and sell, including at auction."]],
    rel: [["/landlords-and-investors", "Landlords and investors"], ["/guides/residential-and-buy-to-let-mortgages", "Residential and buy-to-let mortgages"], ["/guides/tenants-in-situ-or-vacant-possession", "Tenants in place or vacant possession?"], ["/buy", "Register as a buyer"]] },
};
function gcPageHtml(frame, slug) {
  const pg = GC_PAGES[slug], path = "/calculators/" + slug;
  frame = grStrip(frame);
  const a = frame.indexOf('<div class="bj-body">'), z = frame.indexOf("</article>", a);
  if (a < 0 || z < 0) return null;
  const others = Object.keys(GC_PAGES).filter((s) => s !== slug).map((s) => '<a href="/calculators/' + s + '">' + GC_PAGES[s].h1 + "</a>");
  const faq = '<h2 id="c4">Questions people ask</h2>' + pg.faq.map((q) => "<h3>" + q[0] + "</h3><p>" + q[1] + "</p>").join("");
  const rel = '<h2 id="c5">Related pages</h2><ul>' + pg.rel.map((r) => '<li><a href="' + r[0] + '">' + r[1] + "</a></li>").join("") + "</ul><p>More calculators: " + others.join(", ") + ', or <a href="/calculators">see them all on one page</a>.</p>';
  const note = '<p style="font-size:14px;color:#5B5E66">These results are a guide, not advice or a quote. They use the figures you enter and the rules as we understand them on ' + GC_CHECKED + '. Stamp duty rates come from <a href="https://www.gov.uk/stamp-duty-land-tax/residential-property-rates" target="_blank" rel="noopener">GOV.UK</a>. Please check with your solicitor or a tax adviser before you rely on any figure.</p>';
  let h = frame.slice(0, a) + '<div class="bj-body">' + gcHtml(pg.k, Object.assign({ more: [["/calculators", "All calculators"]] }, pg.calc)) + pg.body + faq + rel + note + "</div>\n" + frame.slice(z);
  const r = (re, s) => { h = h.replace(re, () => s); };
  r(/<h1>[^<]*<\/h1>/, "<h1>" + pg.h1 + "</h1>");
  r(/<p class="lede">[^<]*<\/p>/, '<p class="lede">' + pg.lede + "</p>");
  r(/<div class="meta">[\s\S]*?<\/div>/, '<div class="meta"><span><b>Free</b></span><span>No sign-up needed</span><span>Rates checked ' + GC_CHECKED + "</span></div>");
  r(/<div class="crumbs">[\s\S]*?<\/div>/, '<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/calculators">Calculators</a><span>/</span>' + pg.crumb + "</div>");
  r(/<div class="box toc">[\s\S]*?<\/div>/, '<div class="box toc"><h3 style="font-size:18px">On this page</h3><a href="#gc">The calculator</a><a href="#c2">' + (/<h2 id="c2">([^<]*)</.exec(pg.body) || [0, "How it works"])[1] + '</a><a href="#c3">Worked example</a><a href="#c4">Questions people ask</a><a href="#c5">Related pages</a></div>');
  h = h.split('https://assuredestates.co.uk/price-guide"').join("https://assuredestates.co.uk" + path + '"').split("Instant price guide: what homes in your postcode sold for").join(pg.title);
  r(/(<meta name="description" content=")[^"]*/, '<meta name="description" content="' + pg.desc);
  r(/(<meta property="og:description" content=")[^"]*/, '<meta property="og:description" content="' + pg.desc);
  r(/("@type":"WebPage","name":"[^"]*","description":")[^"]*/, '"@type":"WebPage","name":"' + pg.title + '","description":"' + pg.desc);
  r(/<h2>Want a figure for your own home\?<\/h2><p>[^<]*<\/p>/, "<h2>Want a figure for your own home?</h2><p>A free valuation from sold prices near you, with no obligation.</p>");
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pg.faq.map((q) => ({ "@type": "Question", name: q[0].replace(/&pound;/g, "£"), acceptedAnswer: { "@type": "Answer", text: q[1].replace(/&pound;/g, "£") } })) };
  h = grHead(h, '<script type="application/ld+json" id="gc-ld">' + JSON.stringify(ld).split("</").join("<\\/") + "</script>", "gc-ld");
  h = grBody(grHead(h, GC_CSS, "gc-css"), gcJs());
  return h.includes('id="gc"') && h.includes("<h1>" + pg.h1 + "</h1>") ? h : null;
}

// ---- Growth v1 (4): links between our own pages. A "related pages" block at the end of each article, a sentence
// linking town and auction pages to their house price report, and a band of grouped links above the footer on
// every page. ----
const GL_CSS = `<style id="gl-css">
.gl{border-top:1px solid #E4DED1;margin:36px 0 0;padding:24px 0 0;max-width:780px}
.gl>h2{font-size:24px;line-height:1.2;margin:0 0 16px;color:#12213F}
.gl-g{margin:0 0 18px}.gl-g h3{font-size:14px;margin:0 0 9px;color:#5B5E66;font-weight:700}
.gl-chips{display:flex;flex-wrap:wrap;gap:8px}
.gl-chips a{display:inline-block;background:#fff;border:1px solid #DCD6CA;border-radius:999px;padding:8px 14px;font-size:14.5px;line-height:1.3;font-weight:600;color:#12213F;text-decoration:none!important}
.gl-chips a:hover{border-color:#12213F}
.gl-band{background:#F6F3EC;border-top:1px solid #E4DED1;padding:40px 0 34px;margin:0}
.gl-bin{max-width:1200px;margin:0 auto;padding:0 48px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px;box-sizing:border-box}
.gl-band h2{font-size:15px;line-height:1.3;font-weight:800;color:#12213F;margin:0 0 11px}
.gl-band ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.gl-band li{margin:0;padding:0}.gl-band li:before{content:none!important}
.gl-band a{font-size:14.5px;line-height:1.35;color:#3A3D45;text-decoration:none}.gl-band a:hover{text-decoration:underline;color:#12213F}
@media (max-width:900px){.gl-bin{grid-template-columns:repeat(2,minmax(0,1fr));padding:0 20px;gap:26px 16px}.gl-band{padding:30px 0 24px}.gl-band a{display:inline-block;padding:3px 0}}
</style>`;
const GL_TOP = ["stoke-on-trent", "birmingham", "wolverhampton", "coventry", "solihull", "walsall", "stafford", "staffordshire"];
function glChips(list) { return '<div class="gl-chips">' + list.map((l) => '<a href="' + l[0] + '">' + l[1] + "</a>").join("") + "</div>"; }
function glGroup(title, list) { return list.length ? '<div class="gl-g"><h3>' + title + "</h3>" + glChips(list) + "</div>" : ""; }
function glKind(slug) { for (const k of Object.keys(GC_GUIDES)) if (GC_GUIDES[k].includes(slug)) return k; return ""; }
// The groups of related links for a page. idx: the report figures, or null while the reports are not live.
function glGroups(path, idx) {
  const rep = !!idx, out = [];
  const tools = { sell: [["/instant-valuation", "Instant online valuation"], [GC_PAGE.sell, "Cost of selling a house calculator"], ["/price-guide", "Sold prices in your postcode"], ["/which-route", "Estate agency or auction? A one-minute check"]],
    route: [["/which-route", "Estate agency or auction? A one-minute check"], [GC_PAGE.route, "Auction or estate agent calculator"], ["/instant-valuation", "Instant online valuation"], ["/auctions", "Our auctions"]],
    sdlt: [[GC_PAGE.sdlt, "Stamp duty calculator"], ["/buy", "Register as a buyer"], ["/price-guide", "Sold prices in your postcode"]],
    abuy: [[GC_PAGE.abuy, "Auction buying costs calculator"], [GC_PAGE.sdlt, "Stamp duty calculator"], ["/auctions", "Our auctions"]],
    yield: [[GC_PAGE.yield, "Rental yield calculator"], ["/landlords-and-investors", "Landlords and investors"], [GC_PAGE.abuy, "Auction buying costs calculator"]],
    "": [["/instant-valuation", "Instant online valuation"], ["/calculators", "Property calculators"], ["/price-guide", "Sold prices in your postcode"], ["/areas", "Areas we cover"]] };
  const local = (slug) => { const n = GR_TOWNS[slug]; return [["/estate-agents-" + slug, "Estate agents in " + n], ["/property-auction-" + slug, "Sell at auction in " + n]].concat(rep && grTown(idx, slug) ? [["/house-prices/" + slug, n + " house prices"]] : []); };
  const pcs = (slug) => rep ? idx.districts.filter((d) => d.town === slug).slice(0, 14).map((d) => ["/house-prices/" + d.d.toLowerCase(), d.d + " " + d.name]) : [];
  let m;
  if ((m = /^\/(estate-agents|property-auction)-([a-z-]+)$/.exec(path)) && GR_TOWNS[m[2]]) {
    const s = m[2], n = GR_TOWNS[s], ea = m[1] === "estate-agents";
    out.push(["More for " + n, local(s).filter((l) => l[0] !== path).concat(ea ? tools.sell.slice(0, 3) : tools.route.slice(0, 2))]);
    out.push(["House prices by postcode in " + n, pcs(s)]);
    out.push([ea ? "Estate agents in other areas" : "Auctions in other areas", Object.keys(GR_TOWNS).filter((x) => x !== s).map((x) => ["/" + m[1] + "-" + x, GR_TOWNS[x]])]);
    return out;
  }
  if ((m = /^\/guides\/([a-z0-9-]+)$/.exec(path))) {
    const k = glKind(m[1]);
    out.push(["Tools", tools[k]]);
    const place = /stoke-on-trent/.test(m[1]) ? "stoke-on-trent" : /solihull/.test(m[1]) ? "solihull" : /birmingham/.test(m[1]) ? "birmingham" : /staffordshire/.test(m[1]) ? "staffordshire" : "";
    if (place) out.push([GR_TOWNS[place], local(place)]);
    else if (rep) out.push(["House prices", [["/market-reports", "House price reports by town and postcode"]].concat(GL_TOP.slice(0, 4).map((s) => ["/house-prices/" + s, GR_TOWNS[s] + " house prices"]))]);
    return out;
  }
  const core = { "/estate-agency": "sell", "/auctions": "route", "/buy": "sdlt", "/landlords-and-investors": "yield", "/price-guide": "sell", "/our-promise": "sell", "/about": "", "/faq": "", "/developers-and-land": "route", "/instruct": "sell" };
  if (path in core) {
    out.push(["Tools", tools[core[path]].filter((l) => l[0] !== path)]);
    if (rep) out.push(["House prices", [["/market-reports", "House price reports by town and postcode"]].concat(GL_TOP.slice(0, 5).map((s) => ["/house-prices/" + s, GR_TOWNS[s] + " house prices"]))]);
    out.push(["Areas", GL_TOP.slice(0, 6).map((s) => ["/estate-agents-" + s, "Estate agents in " + GR_TOWNS[s]]).concat([["/areas", "All areas"]])]);
    return out;
  }
  return out;
}
function glBand(idx) {
  const col = (t, list) => "<div><h2>" + t + "</h2><ul>" + list.map((l) => '<li><a href="' + l[0] + '">' + l[1] + "</a></li>").join("") + "</ul></div>";
  const prices = (idx ? [["/market-reports", "House price reports"]].concat(GL_TOP.map((s) => ["/house-prices/" + s, GR_TOWNS[s] + " house prices"])) : []).concat([["/price-guide", "Sold prices by postcode"]]);
  return '<nav class="gl-band" aria-label="More on this site"><div class="gl-bin">'
    + col("Selling", [["/sell#form", "Free valuation"], ["/instant-valuation", "Instant online valuation"], ["/which-route", "Estate agency or auction?"], ["/estate-agency", "Estate agency"], ["/auctions", "Auctions"], ["/probate-property-auction", "Probate property"], ["/landlords-and-investors", "Landlords and investors"], ["/our-promise", "Our 12 promises"]])
    + col("House prices", prices)
    + col("Calculators", [[GC_PAGE.sdlt, "Stamp duty calculator"], [GC_PAGE.sell, "Cost of selling a house"], [GC_PAGE.route, "Auction or estate agent?"], [GC_PAGE.abuy, "Auction buying costs"], [GC_PAGE.yield, "Rental yield calculator"], ["/calculators", "All calculators"]])
    + col("Areas", GL_TOP.map((s) => ["/estate-agents-" + s, "Estate agents in " + GR_TOWNS[s]]).concat([["/areas", "All areas we cover"]]))
    + "</div></nav>";
}
function glAfter(h, path, idx) {
  if (h.includes('class="gl-band"') || h.includes('class=\\"gl-band\\"')) return h;
  const FOOT = '<footer id="ae-foot"', TFOOT = '<footer id=\\"ae-foot\\"', ART = "</article>";
  if (grCount(h, FOOT) !== 1) return h;
  let m;
  // A sentence from the price section of a town or auction page to its full report.
  if (idx && (m = /^\/(estate-agents|property-auction)-([a-z-]+)$/.exec(path)) && grTown(idx, m[2])) {
    const n = GR_TOWNS[m[2]], link = '<!--gr--><p>See the full <a href="/house-prices/' + m[2] + '">' + n + " house price report</a>, with prices by postcode and by street, from HM Land Registry sold prices.</p><!--/gr-->";
    const re = m[1] === "estate-agents" ? /<h2 id="s3">Local prices<\/h2>/g : /<h2 id="u3">[^<]* house prices<\/h2>/g, hits = h.match(re);
    if (hits && hits.length === 1) h = h.replace(re, (x) => x + link);
  }
  const groups = glGroups(path, idx).filter((g) => g[1] && g[1].length);
  if (groups.length && grCount(h, ART) === 1) {
    const at = h.indexOf(ART);
    h = h.slice(0, at) + '<!--gr--><section class="gl" aria-labelledby="gr-rel"><h2 id="gr-rel">Related pages</h2>' + groups.map((g) => glGroup(g[0], g[1])).join("") + "</section><!--/gr-->" + h.slice(at);
  }
  const band = glBand(idx);
  if (grCount(h, TFOOT) === 1) {
    const t = h.indexOf(TFOOT); h = h.slice(0, t) + grTpl(band) + h.slice(t);
    const TH = "<\\u002Fhead>"; if (grCount(h, TH) === 1 && !h.includes('id=\\"gl-css\\"')) { const th = h.indexOf(TH); h = h.slice(0, th) + grTpl(GL_CSS) + h.slice(th); }
  }
  const f = h.lastIndexOf(FOOT); h = h.slice(0, f) + band + h.slice(f);
  return grHead(h, GL_CSS, "gl-css");
}

// ---- Growth v1 (5): the wording people actually type into Google (Search Console, 5 to 18 December 2026), worked
// into the twelve pages Google already shows for those searches, as short questions and answers. ----
const GQ_CSS = `<style id="gq-css">
.gq{margin:36px 0 0;max-width:720px}
.gq>h2{font-size:26px;line-height:1.2;margin:0 0 6px;color:#12213F}
.gq h3{font-size:18.5px;line-height:1.3;margin:20px 0 6px;color:#181A1F}
.gq p{font-size:16.5px;line-height:1.6;margin:0 0 8px;color:#3A3D45}
.gq p a{text-decoration:underline;text-underline-offset:2px}
.gq-band{background:#fff;border-top:1px solid #E4DED1;padding:48px 0;margin:0;max-width:none}
.gq-band .gq-in{max-width:860px;margin:0 auto;padding:0 24px;box-sizing:border-box}
</style>`;
const GQ_AUCTION = "Contracts are exchanged when the hammer falls and completion is normally 28 days later. Our auctions are launching soon.";
const GQ = {
  "/estate-agents-stoke-on-trent": [
    ["How do I sell my house in Stoke-on-Trent?", 'Start with a free valuation. We visit, compare your home with recent sales nearby and send you a written figure within one working day. If you go ahead, we take the photographs, write the listing, advertise your home and handle viewings, offers and the sale through to completion.'],
    ["Are you an independent estate agent in Stoke-on-Trent?", "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise, and we cover all six towns of Stoke-on-Trent and the rest of Staffordshire."],
    ["Should I sell to a cash house buyer in Stoke-on-Trent?", 'Companies that advertise as cash house buyers usually pay well below market value in return for speed. If you need a quick and certain sale, auction can give you a fixed date with buyers competing on price. Our guide to <a href="/guides/beware-of-quick-sale-companies">quick sale companies</a> explains what to check first.'],
    ["How do I list my house for sale with you?", "Ask for a free valuation with the form on this page, or call 0121 815 0208. Once you are happy with the price and our terms, we prepare the photographs and the description and list your house when you have approved them."]],
  "/property-auction-stoke-on-trent": [
    ["How do I auction my house in Stoke-on-Trent?", "Ask for a free auction appraisal. We agree a guide price and a reserve with you, your solicitor prepares the legal pack, and the property is marketed before the auction. " + GQ_AUCTION],
    ["Can I auction my flat?", "Yes. Flats sell at auction, and it often suits flats that are hard to mortgage, such as those with a short lease. The legal pack needs the lease and the management information, so tell your solicitor early."],
    ["Can I sell my home at auction if I still live in it?", "Yes. You can sell your own home at auction as long as you can move out by completion, which is normally 28 days after the auction."],
    ["What happens to an unsold auction property in Stoke-on-Trent?", 'If the bidding does not reach the reserve, the property is unsold. Buyers often make offers straight afterwards, and it can go into a later auction. See our guide to <a href="/guides/pre-auction-offers-and-unsold-lots">pre-auction offers and unsold lots</a>.']],
  "/guides/auction-seller-fees-compared": [
    ["What percentage do auction houses take?", "Typical auctioneer fees for sellers are a commission, charged as a percentage of the sale price plus VAT and often with a minimum. Many auction houses add an entry or marketing fee on top. The table above sets the usual charges side by side."],
    ["Who pays auction fees, the buyer or the seller?", "Both can. The seller normally pays a commission. Many auction houses also charge the buyer a fee on top of the winning bid, and with the modern method of auction the buyer's reservation fee often takes the place of the seller's commission. Check the auction's terms before you sell or bid."],
    ["Are auction commission rates in the UK negotiable?", "Often, particularly for several lots or a higher-value property. Ask for every fee in writing before you sign, including any entry fee, the minimum commission and what you pay if the lot does not sell."]],
  "/property-auction-staffordshire": [
    ["How do I sell my property at auction in Staffordshire?", "Ask for a free auction appraisal. We agree a guide price and a reserve with you, your solicitor prepares the legal pack, and the property is marketed before the auction. " + GQ_AUCTION],
    ["Can I auction my flat in Staffordshire?", "Yes. Flats sell at auction, and it often suits flats that are hard to mortgage, such as those with a short lease. The legal pack needs the lease and the management information, so tell your solicitor early."]],
  "/probate-property-auction": [
    ["What is a probate sale?", "A probate sale is the sale of a property that belonged to someone who has died, carried out by the executors or administrators of their estate."],
    ["Can you sell a house before probate is granted?", 'You can put it on the market and accept an offer, but you normally cannot complete the sale until the grant of probate has been issued, because the buyer\'s solicitor will ask to see it. Our guide to <a href="/guides/selling-before-probate-is-granted">selling before probate is granted</a> explains the steps.'],
    ["Is auction a good way to handle a probate property sale?", "It often is. The property is sold as it stands, the date is fixed and every executor can see that the price was set by open bidding. " + GQ_AUCTION]],
  "/estate-agents-staffordshire": [
    ["Are you an independent estate agent in Staffordshire?", "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise."],
    ["Do you cover North Staffordshire?", 'Yes. We cover Stoke-on-Trent, Newcastle-under-Lyme, Kidsgrove, Leek and Cheadle, as well as Stafford, Stone, Lichfield, Cannock, Tamworth and Burton upon Trent. See the <a href="/areas">areas we cover</a>.'],
    ["How do I sell my property in Staffordshire?", "Start with a free valuation. We visit, compare your property with recent sales nearby and send you a written figure within one working day, for the open market and for auction, with our honest view on which suits it."]],
  "/estate-agents-wolverhampton": [
    ["Are you an independent estate agent in Wolverhampton?", "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise."],
    ["Do you cover Wednesfield?", "Yes. We sell homes across Wolverhampton and the areas around it, including Wednesfield, Tettenhall, Penn, Bushbury and Bilston."],
    ["How do I choose an estate agent in Wolverhampton?", 'Ask each agent for the sold prices behind their valuation, every fee in writing, how long you are tied in and who you will deal with. Our guide to <a href="/guides/choosing-an-estate-agent">choosing an estate agent</a> has the full list of questions.']],
  "/estate-agents-warwickshire": [
    ["Do you cover Warwick?", "Yes. We sell homes in Warwick and across Warwickshire, including Leamington Spa, Kenilworth, Stratford-upon-Avon, Rugby and Nuneaton."],
    ["How do I choose between Warwickshire estate agents?", 'Ask each agent for the sold prices behind their valuation, every fee in writing, how long you are tied in and who you will deal with. Our guide to <a href="/guides/choosing-an-estate-agent">choosing an estate agent</a> has the full list of questions.']],
  "/guides/first-time-buyer-guide": [
    ["What is a first-time buyer?", "For stamp duty, a first-time buyer is someone who has never owned a home, or a share in one, anywhere in the world, and who is buying a home to live in."],
    ["Who counts as a first-time buyer if two people buy together?", "Everyone buying must be a first-time buyer. If one of you has owned a home before, including one you inherited, you do not get first-time buyer relief on that purchase."]],
  "/guides/auction-buyer-fees-compared": [
    ["Do you pay stamp duty on auction property?", 'Yes. Stamp duty is charged at the same rates however you buy, worked out on the winning bid and due within 14 days of completion. Our <a href="/calculators/auction-buying-costs">auction buying costs calculator</a> adds it up for you.'],
    ["What fees do you pay when buying at auction?", "A buyer's fee to the auction house on top of your winning bid, which some call a buyer's premium or an administration fee, then your solicitor, stamp duty and anything the seller has added in the special conditions. Read the legal pack before you bid."],
    ["When do I pay the auction buyer fee?", "On auction day, together with the deposit, which is usually 10% of your winning bid."]],
  "/price-guide": [
    ["How do I find out what a house sold for?", "Type its postcode into the box above. The price guide lists the sales HM Land Registry has recorded at that postcode over the last two to three years, with the address, the date and the price paid."],
    ["Is this house price checker free?", "Yes. You can check house prices as often as you like without signing up or giving us your details."],
    ["Can I see a house's sale history by address?", "Enter the postcode and look for the address in the list. Each sale from the last two to three years is shown on its own line, so a home that has sold more than once in that time appears more than once."]],
  "/sell": [
    ["How do I sell my house with Assured Estates?", "Fill in the form on this page. We visit, compare your home with recent sales nearby and send you a written valuation within one working day, for the open market and for auction. If you go ahead, we handle the photographs, the listing, viewings, offers and the sale through to completion."],
    ["How can I sell my house fast in Birmingham or Solihull?", 'A realistic price from the first day and having your paperwork ready do the most to speed up a sale. If speed matters more than the last pound, auction gives you a fixed date. Our guide on <a href="/guides/how-to-sell-a-property-fast">how to sell a property fast</a> goes through the options.'],
    ["What should I know about selling a house in Staffordshire in 2026?", 'Prices and demand vary a lot from town to town and even street to street, so look at recent sold prices for your own postcode before you settle on a price. Our <a href="/price-guide">price guide</a> shows them for free.']],
};
function gqHtml(path, band) {
  const list = GQ[path];
  const strip = (s) => s.replace(/<[^>]+>/g, "");
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: strip(q[1]) } })) };
  const qa = list.map((q) => "<h3>" + q[0] + "</h3><p>" + q[1] + "</p>").join("");
  return { open: '<section class="gq' + (band ? " gq-band" : "") + '" id="gr-qa" aria-labelledby="gr-qa-h">' + (band ? '<div class="gq-in">' : "") + '<h2 id="gr-qa-h">Questions people ask</h2>' + qa,
    ld: '<script type="application/ld+json">' + JSON.stringify(ld).split("</").join("<\\/") + "</script>", close: (band ? "</div>" : "") + "</section>" };
}
function gqAfter(h, path) {
  if (!GQ[path] || h.includes('id="gr-qa"') || h.includes('id=\\"gr-qa\\"')) return h;
  const REL = '<section class="related">', ART = "</article>", FOOT = '<footer id="ae-foot"', TFOOT = '<footer id=\\"ae-foot\\"';
  // Only one FAQ list per page may be marked up for search engines.
  const hasFaq = /"@type":\s*"FAQPage"/.test(h) || /\\"@type\\":\s*\\"FAQPage\\"/.test(h);
  if (grCount(h, TFOOT) === 1 && grCount(h, FOOT) === 1) {
    // Bundler page: a band above the footer, in the page and in its template.
    const q = gqHtml(path, true), sec = q.open + q.close;
    const t = h.indexOf(TFOOT); h = h.slice(0, t) + grTpl(sec) + h.slice(t);
    const TH = "<\\u002Fhead>"; if (grCount(h, TH) === 1) { const th = h.indexOf(TH); h = h.slice(0, th) + grTpl(GQ_CSS) + h.slice(th); }
    const f = h.lastIndexOf(FOOT); h = h.slice(0, f) + sec + h.slice(f);
    if (!hasFaq) h = grHead(h, q.ld.replace("<script ", '<script id="gr-qa-ld" '), "gr-qa-ld");
    return grHead(h, GQ_CSS, "gq-css");
  }
  const at = grCount(h, REL) === 1 ? h.indexOf(REL) : grCount(h, ART) === 1 ? h.indexOf(ART) : -1;
  if (at < 0) return h;
  const q = gqHtml(path, false);
  h = h.slice(0, at) + "<!--gr-->" + q.open + (hasFaq ? "" : q.ld) + q.close + "<!--/gr-->" + h.slice(at);
  return grHead(h, GQ_CSS, "gq-css");
}

// ---- Growth v1 (6): the instant valuation only uses sales within a quarter of a mile (thanby 20 Dec 2026: "Go 0.25
// miles for valuations max"). If there are too few it looks further back in time, never further away, and if there are
// still too few it gives no figure and offers a visit. Nearby sales, homes for sale nearby and the local market come
// from PropertyData (thanby's paid API plan); the key is the Worker secret PROPERTYDATA_KEY, never written in code.
// PropertyData's terms allow showing figures to visitors and keeping them for up to 60 days, not republishing them
// as a dataset, so nothing from it is saved outside Cloudflare's cache. Each lookup is only made after the visitor
// passes the same security check as the enquiry forms, so robots cannot use up the monthly allowance. ----
const GV_MILES = 0.25, GV_MIN = 3;
const GV_PD = "https://api.propertydata.co.uk/";
const GV_TYPES = { D: "detached_house", S: "semi-detached_house", T: "terraced_house", F: "flat" };
function gvMed(v) { const p = v.slice().sort((a, b) => a - b), n = p.length; return !n ? 0 : n % 2 ? p[(n - 1) / 2] : (p[n / 2 - 1] + p[n / 2]) / 2; }
function gvQ(v, f) { const p = v.slice().sort((a, b) => a - b), i = (p.length - 1) * f, lo = Math.floor(i), hi = Math.ceil(i); return p[lo] + (p[hi] - p[lo]) * (i - lo); }
function gvRnd(n) { const s = n < 100000 ? 1000 : n < 500000 ? 5000 : 10000; return Math.round(n / s) * s; }
function gvMonthsAgo(date, now) { const d = new Date(date + "T12:00:00Z"); return (now.getUTCFullYear() - d.getUTCFullYear()) * 12 + now.getUTCMonth() - d.getUTCMonth() + (now.getUTCDate() < d.getUTCDate() ? -1 : 0); }
// One PropertyData lookup, kept in Cloudflare's cache for `days` (never longer than their 60-day limit).
async function gvPd(endpoint, params, days) {
  const key = GR_ENV && GR_ENV.PROPERTYDATA_KEY;
  if (!key) return null;
  const qs = new URLSearchParams(params).toString();
  const ck = new Request("https://assuredestates.co.uk/__gr/pd/" + endpoint + "?" + qs);
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (cache) { try { const hit = await cache.match(ck); if (hit) return await hit.json(); } catch (e) {} }
  let j = null;
  try {
    const r = await fetch(GV_PD + endpoint + "?" + qs, { headers: { "X-API-Key": key, accept: "application/json" } });
    j = await r.json();
  } catch (e) { return null; }
  if (!j || j.status !== "success") return null;
  if (cache) { try { await cache.put(ck, new Response(JSON.stringify(j), { headers: { "content-type": "application/json", "cache-control": "public, max-age=" + Math.min(days, 59) * 86400 } })); } catch (e) {} }
  return j;
}
function gvAddr(a) { return String(a || "").replace(/,\s*[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\s*$/i, "").replace(/^(\d+[A-Za-z]?),\s*/, "$1 ").trim(); }
// The figure itself. sales: [{date:"yyyy-mm-dd", price, addr, dist (miles, or null when at the same postcode), beds}],
// already limited to the right type of home and to GV_MILES. idx: {year: factor} to bring older prices up to date.
function gvFigure(sales, beds, idx, now) {
  const all = sales.filter((s) => s.price >= 20000 && s.date).map((s) => Object.assign({ m: gvMonthsAgo(s.date, now) }, s));
  let months = 0, set = [];
  for (const w of [12, 24, 36]) { set = all.filter((s) => s.m < w); months = w; if (set.length >= 5) break; }
  if (set.length < GV_MIN) return null;
  const want = beds === "5+" ? 5 : parseInt(beds, 10) || 0;
  const same = want ? set.filter((s) => s.beds != null && (want === 5 ? s.beds >= 5 : s.beds === want)) : [];
  const use = same.length >= 4 ? same : set, adj = use.map((s) => s.price * (idx[+s.date.slice(0, 4)] || 1));
  const mid = gvMed(adj);
  let lo = mid * 0.9, hi = mid * 1.1;
  if (adj.length >= 5) { lo = Math.max(Math.min(gvQ(adj, 0.25), mid * 0.92), mid * 0.75); hi = Math.min(Math.max(gvQ(adj, 0.75), mid * 1.08), mid * 1.25); }
  return { lo: gvRnd(lo), hi: gvRnd(hi), mid: gvRnd(mid), n: use.length, months, beds: same.length >= 4,
    conf: use.length >= 10 ? "Plenty of nearby sales to go on" : use.length >= 5 ? "A fair number of nearby sales to go on" : "Only a few nearby sales, so a visit matters more",
    comps: use.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 6).map((s) => ({ addr: s.addr, date: s.date, price: s.price, dist: s.dist, beds: s.beds })) };
}
async function gvEstimate(pcRaw, type, beds, now) {
  const v = String(pcRaw || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), m = ENG_PC_RE.exec(v);
  if (!m || !GV_TYPES[type]) return { error: "postcode" };
  if (!ENG_NAMES[m[1]]) return { error: "area" };
  const pc = m[1] + " " + m[2], sector = m[1] + " " + m[2][0], out = { ok: true, pc, miles: GV_MILES, src: "", est: null, asking: null, market: null };
  // How prices in the postcode district have moved, year by year, from our own Land Registry figures.
  let lr = null; const idx = {};
  try { lr = await engLookup(pc, engLoad); } catch (e) {}
  if (lr && !lr.error && lr.years && lr.years.length) { const last = lr.years[lr.years.length - 1]; for (const y of lr.years) idx[y[0]] = y[2] >= 30 && last[2] >= 30 && y[1] ? last[1] / y[1] : 1; }
  const want = beds === "5+" ? 5 : parseInt(beds, 10) || 0;
  const [sold, prices, demand] = await Promise.all([
    gvPd("sold-prices", { postcode: pc, type: GV_TYPES[type], max_age: 36, points: 100 }, 30),
    want && want < 5 ? gvPd("prices", { postcode: pc, type: GV_TYPES[type], bedrooms: want }, 7) : null,
    gvPd("demand", { postcode: sector }, 30),
  ]);
  if (sold && sold.data && Array.isArray(sold.data.raw_data)) {
    out.src = "pd";
    const near = sold.data.raw_data.filter((r) => parseFloat(r.distance) <= GV_MILES).map((r) => ({ date: r.date, price: +r.price, addr: gvAddr(r.address), dist: parseFloat(r.distance), beds: r.bedrooms == null ? null : +r.bedrooms }));
    out.est = gvFigure(near, beds, idx, now);
  } else if (lr && !lr.error) {
    // PropertyData could not be reached: fall back to Land Registry sales at this exact postcode, which is always
    // inside the quarter-mile limit.
    out.src = "lr";
    const want2 = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" }[type];
    out.est = gvFigure((lr.exact || []).filter((r) => r.type === want2).map((r) => ({ date: r.date, price: r.price, addr: r.addr, dist: null, beds: null })), "", idx, now);
  }
  if (prices && prices.data && Array.isArray(prices.data.raw_data)) {
    const near = prices.data.raw_data.filter((r) => parseFloat(r.distance) <= GV_MILES && +r.price > 0).map((r) => +r.price);
    if (near.length >= 2) out.asking = { n: near.length, lo: Math.min(...near), hi: Math.max(...near), mid: gvRnd(gvMed(near)), beds: want };
  }
  if (demand && demand.total_for_sale != null) out.market = { area: sector, forSale: +demand.total_for_sale, sstc: +demand.total_sstc || 0, perMonth: +demand.average_sales_per_month || 0, rating: String(demand.demand_rating || "") };
  return out;
}
async function gvRoute(request, url) {
  const reply = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  try {
    const tok = request.headers.get("x-ts") || "";
    if (!tok || typeof RG_TS_SECRET !== "string") return reply({ error: "check" }, 400);
    const tv = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST",
      body: new URLSearchParams({ secret: RG_TS_SECRET, response: tok, remoteip: request.headers.get("CF-Connecting-IP") || "" }) });
    const tj = await tv.json();
    if (!tj.success) return reply({ error: "check" }, 400);
    const o = await gvEstimate(url.searchParams.get("postcode"), url.searchParams.get("type"), url.searchParams.get("beds"), new Date());
    return reply(o, o.error ? 400 : 200);
  } catch (e) { return reply({ error: "server" }, 500); }
}

const GV_CSS = `<style id="gv-css">
.iv-list li span small{display:block;font-size:13px;color:#5B5E66}
.iv-facts{display:grid;gap:10px;margin:0 0 16px}
.iv-fact{background:#F3EFE6;border-radius:10px;padding:12px 14px;font-size:15px;line-height:1.5;color:#12213F}
.iv-fact b{display:block;font-size:13px;letter-spacing:.02em;color:#5B5E66;font-weight:700;margin-bottom:2px}
</style>`;
// Runs in the visitor's browser, in place of the page's first script (it sets the same flag, so that one stands down).
function GV_SCRIPT() {
  if (window.__aeIv) return; window.__aeIv = 1;
  var W = window, D = document, $ = function (i) { return D.getElementById(i); }, box = $("iv"); if (!box) return;
  var SK = box.getAttribute("data-sk"), st = { type: "", beds: "", pc: "", res: null, key: "", tok: "", w: null }, TW = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" }, TL = { D: "detached", S: "semi-detached", T: "terraced", F: "flat" };
  function track(n) { try { if (W.umami) W.umami.track(n, { page: location.pathname }); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function gbp(n) { return "\u00a3" + Math.round(n).toLocaleString("en-GB"); }
  function say(id, t) { var m = $(id); m.textContent = t || ""; m.hidden = !t; }
  function step(n) {
    $("iv-step").textContent = n === 1 ? "Step 1 of 2: your home" : n === 2 ? "Step 2 of 2: your details" : "Your instant estimate"; $("iv-bar").style.width = (n === 1 ? 50 : n === 2 ? 85 : 100) + "%";
    $("iv-1").hidden = n !== 1; $("iv-2").hidden = n !== 2; $("iv-3").hidden = n !== 3;
    var y = box.getBoundingClientRect().top + (W.pageYOffset || 0) - 96; if (box.getBoundingClientRect().top < 80) W.scrollTo(0, Math.max(0, y));
  }
  function opts(id, key) {
    var g = $(id);
    g.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null; if (!b) return; st[key] = b.getAttribute("data-v"); g.classList.remove("lb-bad");
      var bs = g.querySelectorAll("button"); for (var i = 0; i !== bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i] === b ? "true" : "false");
    });
  }
  opts("iv-type", "type"); opts("iv-beds", "beds");
  function whenTs(g) {
    if (W.turnstile && W.turnstile.render) return g();
    (W.__aeLbQ = W.__aeLbQ || []).push(g); if (W.__aeLbTsJs) return; W.__aeLbTsJs = 1;
    W.__aeLbTs = function () { var a = W.__aeLbQ || []; W.__aeLbQ = []; a.forEach(function (x) { try { x(); } catch (e) {} }); };
    var s = D.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs"; s.async = true; D.head.appendChild(s);
  }
  function ts() {
    whenTs(function () {
      if (st.w != null) return;
      try { st.w = W.turnstile.render($("iv-ts"), { sitekey: SK, size: "flexible", appearance: "interaction-only", callback: function (t) { st.tok = t; }, "expired-callback": function () { st.tok = ""; try { W.turnstile.reset(st.w); } catch (e) {} }, "error-callback": function () { st.tok = ""; } }); } catch (e) {}
    });
  }
  // A fresh pass of the security check. Each pass can be used once, so it is cleared as it is handed over.
  function tok(ms, cb) {
    var t0 = Date.now();
    (function c() {
      var t = st.tok; if (!t && W.turnstile && st.w != null) { try { t = W.turnstile.getResponse(st.w); } catch (e) {} }
      if (t) { st.tok = ""; return cb(t); }
      if (Date.now() - t0 > ms) return cb("");
      setTimeout(c, 300);
    })();
  }
  function again() { st.tok = ""; try { if (st.w != null) W.turnstile.reset(st.w); } catch (e) {} }
  $("iv-1").addEventListener("submit", function (e) {
    e.preventDefault(); var pc = $("iv-pc").value.trim().toUpperCase(), bad = null;
    if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(pc)) { $("iv-pc").classList.add("lb-bad"); bad = "Please enter the full postcode of the property, for example ST4 5AB."; } else $("iv-pc").classList.remove("lb-bad");
    if (!st.type) { $("iv-type").classList.add("lb-bad"); bad = bad || "Please choose the type of home."; }
    if (!st.beds) { $("iv-beds").classList.add("lb-bad"); bad = bad || "Please choose the number of bedrooms."; }
    if (bad) { say("iv-m1", bad); return; } say("iv-m1", "");
    var b = this.querySelector(".iv-go"); b.disabled = true; b.textContent = "Checking your postcode...";
    fetch("/price-guide/data?postcode=" + encodeURIComponent(pc)).then(function (r) { return r.json(); }).then(function (d) {
      b.disabled = false; b.textContent = "Next";
      if (d.error === "area") { say("iv-m1", "That postcode is outside the areas we cover (Staffordshire, the West Midlands and Warwickshire). Call us on 0121 815 0208 and we will point you in the right direction."); return; }
      if (d.error) { say("iv-m1", d.error === "postcode" ? "Please check the postcode." : "Sorry, the sold prices are not loading just now. Please try again in a minute."); return; }
      st.pc = pc; track("Instant estimate started");
      $("iv-teaser").innerHTML = "We work your estimate out from <b>" + TL[st.type] + " homes sold within a quarter of a mile</b> of " + esc(pc) + ", and nothing further away.";
      $("iv-send").textContent = "Show my estimate"; step(2); ts(); setTimeout(function () { try { $("iv-name").focus({ preventScroll: true }); } catch (x) {} }, 50);
    }).catch(function () { b.disabled = false; b.textContent = "Next"; say("iv-m1", "Sorry, the sold prices are not loading just now. Please try again in a minute."); });
  });
  $("iv-back").addEventListener("click", function () { step(1); });
  ["iv-name", "iv-phone", "iv-email", "iv-addr", "iv-when", "iv-pc"].forEach(function (i) { $(i).addEventListener("input", function () { this.classList.remove("lb-bad"); }); $(i).addEventListener("change", function () { this.classList.remove("lb-bad"); }); });
  function when(m) { return m === 12 ? "the last 12 months" : m === 24 ? "the last two years" : "the last three years"; }
  function estText() {
    var r = st.res, e = r && r.est;
    return e ? "estimate " + gbp(e.lo) + " to " + gbp(e.hi) + ", typical about " + gbp(e.mid) + " (" + e.n + " " + TL[st.type] + " sales within a quarter of a mile in " + when(e.months) + ")" : "not enough sales within a quarter of a mile for an instant figure";
  }
  // The figure, asked for once per property. A failure is not shown as an error: the enquiry still goes through and
  // we value by hand.
  function figure(cb) {
    var key = st.pc + "|" + st.type + "|" + st.beds; if (st.res && st.key === key) return cb();
    tok(10000, function (t) {
      if (!t) return cb("check");
      fetch("/instant-valuation/estimate?postcode=" + encodeURIComponent(st.pc) + "&type=" + st.type + "&beds=" + encodeURIComponent(st.beds), { headers: { "x-ts": t } })
        .then(function (r) { return r.json(); }).then(function (j) { st.res = j && j.ok ? j : { est: null }; st.key = key; again(); cb(); })
        .catch(function () { st.res = { est: null }; st.key = key; again(); cb(); });
    });
  }
  function post(notes, cb, fail) {
    tok(12000, function (t) {
      if (!t) return fail("Please complete the security check above the button, then press it again.");
      var f = $("iv-2"), fd = new FormData(); fd.append("form", "seller");
      ["name", "phone", "email"].forEach(function (n) { fd.append(n, f.elements[n].value.trim()); }); fd.append("address", f.elements.address.value.trim()); fd.append("postcode", st.pc); fd.append("type", TW[st.type]); fd.append("beds", st.beds);
      fd.append("timescale", f.elements.timescale.value); fd.append("notes", notes); fd.append("website", f.elements.website.value); fd.append("cf-turnstile-response", t);
      fetch("/register/submit", { method: "POST", body: fd }).then(function (r) { return r.json(); }).then(function (j) { again(); if (!j || !j.ok) throw new Error((j && j.error) || "error"); cb(); })
        .catch(function (err) { again(); fail(String(err && err.message).indexOf("check") > -1 ? "Please complete the security check and try again." : "Sorry, that did not send. Please try again, or call us on 0121 815 0208."); });
    });
  }
  $("iv-2").addEventListener("submit", function (e) {
    e.preventDefault(); var first = null, why = "";
    ["iv-addr", "iv-name", "iv-phone", "iv-email", "iv-when"].forEach(function (id) {
      var el = $(id), v = el.value.trim(), bad = !v;
      if (!bad && id === "iv-email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { bad = true; why = why || "Please check your email address."; }
      if (!bad && id === "iv-phone" && v.replace(/\D/g, "").length < 10) { bad = true; why = why || "Please check your phone number."; }
      el.classList.toggle("lb-bad", bad); if (bad && !first) first = el;
    });
    if (first) { say("iv-m2", why || "Please fill in the boxes marked in red."); first.focus(); return; } say("iv-m2", "");
    var b = $("iv-send"), lab = b.textContent; b.disabled = true; b.textContent = "Working it out...";
    function stop(t) { b.disabled = false; b.textContent = lab; say("iv-m2", t); }
    ts();
    figure(function (err) {
      if (err) return stop("Please complete the security check above the button, then press it again.");
      var has = !!(st.res && st.res.est);
      post((has ? "Instant online valuation: " : "Instant online valuation (asked for a valuation visit): ") + estText() + " | Sent from the instant valuation page", function () { b.disabled = false; b.textContent = lab; track(has ? "Instant estimate sent" : "Valuation visit booked"); show(); }, stop);
    });
  });
  function show() {
    var r = st.res || {}, e = r.est, f = $("iv-2"), first = (f.elements.name.value.trim().split(/\s+/)[0] || ""), h = "";
    var acts = '<div class="iv-acts"><a class="iv-wabtn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a><a class="iv-call" href="tel:+441218150208">Call 0121 815 0208</a></div>';
    if (e) {
      h += '<div class="iv-res"><p class="iv-k">Your instant estimate' + (first ? ", " + esc(first) : "") + '</p><p class="iv-big">' + gbp(e.lo) + " to " + gbp(e.hi) + '</p><p class="iv-mid">Typical for similar homes nearby: about ' + gbp(e.mid) + "</p>"
        + '<p class="iv-basis">For a ' + esc(st.beds) + " bedroom " + TL[st.type] + " home at " + esc(st.pc) + ". The middle price of " + e.n + " " + (e.beds ? esc(st.beds) + " bedroom " : "") + TL[st.type] + " homes sold within a quarter of a mile in " + when(e.months) + ", with the range most of them sold within. It cannot see inside your home, so size, condition and the exact street can move it either way.</p><span class=\"iv-chip\">" + esc(e.conf) + "</span></div>";
      if (e.comps && e.comps.length) {
        h += "<h3>Recent " + TL[st.type] + " sales within a quarter of a mile</h3><ul class=\"iv-list\">" + e.comps.map(function (c) {
          var dt = new Date(c.date + "T12:00:00"), bits = [dt.toLocaleDateString("en-GB", { month: "short", year: "numeric" })];
          if (c.beds) bits.push(c.beds + " bed"); bits.push(c.dist == null ? "same postcode" : c.dist < 0.01 ? "same street" : c.dist.toFixed(2) + " miles away");
          return "<li><span>" + esc(c.addr) + "<small>" + esc(bits.join(" \u00b7 ")) + "</small></span><b>" + gbp(c.price) + "</b></li>";
        }).join("") + "</ul>";
      }
      var facts = "";
      if (r.asking) facts += '<div class="iv-fact"><b>For sale near you now</b>' + r.asking.n + " " + TL[st.type] + " homes with " + r.asking.beds + (r.asking.beds === 1 ? " bedroom" : " bedrooms") + " are for sale within a quarter of a mile, asking " + gbp(r.asking.lo) + (r.asking.hi > r.asking.lo ? " to " + gbp(r.asking.hi) + (r.asking.n > 2 ? ", typically about " + gbp(r.asking.mid) : "") : "") + ". Asking prices are usually higher than the price finally agreed.</div>";
      if (r.market && r.market.forSale) facts += '<div class="iv-fact"><b>The market in ' + esc(r.market.area) + "</b>" + r.market.forSale + " homes for sale" + (r.market.sstc ? ", " + r.market.sstc + " of them already sold subject to contract" : "") + (r.market.perMonth ? ". About " + r.market.perMonth + " sales a month" : "") + "." + (r.market.rating ? " Right now it is a " + esc(r.market.rating.toLowerCase()) + "." : "") + "</div>";
      if (facts) h += '<div class="iv-facts">' + facts + "</div>";
      h += '<div class="iv-book" id="iv-book"><h4>Turn this into a figure you can rely on</h4><p>Book a free valuation visit. We look round, compare your home with the sales near it and send a written valuation within one working day of the visit. No obligation.</p><button class="iv-go" type="button" id="iv-visit">Book my free valuation visit</button><p class="iv-msg" id="iv-m3" role="alert" hidden></p>' + acts + "</div>";
    } else {
      h += '<div class="iv-ok"><b>Thank you' + (first ? ", " + esc(first) : "") + ".</b> There are not enough recent sales of " + TL[st.type] + " homes within a quarter of a mile of " + esc(st.pc) + " for a fair instant figure, and we do not stretch further away to make one up. We will work your valuation out by hand and call you within one working day. We are open Monday to Saturday, 8am to 6pm.</div>" + acts;
    }
    h += '<p class="iv-small">' + (r.src === "pd" ? "Sold prices from HM Land Registry and market figures supplied by PropertyData. " : "") + "Contains HM Land Registry data \u00a9 Crown copyright and database right 2026. This data is licensed under the Open Government Licence v3.0.</p>";
    $("iv-3").innerHTML = h; step(3);
    var v = $("iv-visit");
    if (v) v.addEventListener("click", function () {
      var b = this; b.disabled = true; b.textContent = "Booking...";
      post("Asked for a free valuation visit after the instant online valuation: " + estText() + " | Sent from the instant valuation page", function () { track("Valuation visit booked"); $("iv-book").innerHTML = '<div class="iv-ok"><b>Booked.</b> We will call you within one working day to arrange a time to visit. We are open Monday to Saturday, 8am to 6pm.</div>' + acts; },
        function (t) { b.disabled = false; b.textContent = "Book my free valuation visit"; var m = $("iv-m3"); m.textContent = t; m.hidden = false; });
    });
  }
}
// The instant valuation page as the earlier block builds it, with the new script put in front of the old one.
function gvPage(h) {
  const OLD = "<script>(function(){if(window.__aeIv)return;window.__aeIv=1;";
  if (grCount(h, OLD) !== 1 || h.includes('id="gv-css"')) return null;
  const at = h.indexOf(OLD);
  h = h.slice(0, at) + "<script>(" + GV_SCRIPT.toString() + ")();</script>" + h.slice(at);
  const swap = (a, b) => { if (grCount(h, a) === 1) h = h.replace(a, () => b); };
  swap("<p>We take the homes of your type that sold near your postcode over the last 12 months, from HM Land Registry records, and show the middle price with the range most of the similar homes nearby sold within. Older sales are adjusted for how prices in the area have moved since.</p>",
    "<p>We take the homes of your type that sold within a quarter of a mile of your postcode in the last 12 months, and show the middle price with the range most of them sold within. If there are too few, we look further back in time, up to three years, and never further away. Older sales are adjusted for how prices in the area have moved since. If there are still too few, we do not give an instant figure and value your home by hand instead.</p>");
  swap("<span>From HM Land Registry sold prices</span>", "<span>From sales within a quarter of a mile</span>");
  return grHead(h, GV_CSS, "gv-css");
}

// ---- Growth v1: the two entry points wired into the Worker ----
function grPath(p) { p = String(p || "/").replace(/\.html$/, ""); return p.length > 1 ? p.replace(/\/$/, "") : p; }
async function grFrame(request) {
  const url = new URL(request.url), src = new Request(url.origin + "/price-guide", { headers: request.headers });
  const res = await nxAfter(src, await AE_MAIN.fetch(src));
  return res && res.status === 200 ? res : null;
}
function grReply(res, body, type) {
  const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
  if (type) hd.set("content-type", type);
  return new Response(body, { status: 200, headers: hd });
}
async function grRoute(request) {
  const url = new URL(request.url), p = grPath(url.pathname);
  if (request.method !== "GET") return null;
  let m;
  if (p === "/instant-valuation/estimate") return gvRoute(request, url);
  if (p === "/instant-valuation") {
    const res = await lbRoute(request);
    if (!res || res.status !== 200) return res;
    const html = await res.text();
    return grReply(res, gvPage(html) || html);
  }
  if ((m = /^\/calculators\/([a-z-]+)$/.exec(p)) && GC_PAGES[m[1]]) {
    if (url.pathname !== p) return Response.redirect(url.origin + p, 301);
    const res = await grFrame(request);
    if (!res) return null;
    const html = gcPageHtml(await res.text(), m[1]);
    return html ? grReply(res, html) : null;
  }
  if (p === "/sitemap.xml") {
    const res = await lbRoute(request);
    if (!res || res.status !== 200) return res;
    let x = await res.text();
    const add = Object.keys(GC_PAGES).map((s) => "/calculators/" + s).filter((u) => !x.includes(u + "</loc>"))
      .map((u) => "<url><loc>https://assuredestates.co.uk" + u + "</loc><lastmod>2026-12-20</lastmod></url>").join("");
    if (add && x.includes("</urlset>")) x = x.replace("</urlset>", add + "</urlset>");
    return grReply(res, x);
  }
  return null;
}
async function grAfter(html, path) {
  try {
    if (typeof html !== "string" || html.indexOf("</body>") < 0) return html;
    const p = grPath(path);
    let h = html, idx = null;
    try { idx = await grIndex(); } catch (e) {}
    try { h = gqAfter(h, p); } catch (e) {}
    try { h = await gcAfter(h, p, idx); } catch (e) {}
    try { h = gfAfter(h, p); } catch (e) {}
    try { h = glAfter(h, p, idx); } catch (e) {}
    return h;
  } catch (e) { return html; }
}
// ---------- end of Growth v1 ----------

const RS_INNER = {
  async fetch(request, env) {
    GR_ENV = env || {};
    const early = (await grRoute(request)) || (await lbRoute(request)) || (await engRoute(request)); if (early) return early;
    const u = new URL(request.url);
    if (request.method !== "GET") return new Response("blocked in tests", { status: 599 });
    return nxAfter(request, await __live(u.pathname + u.search));
  },
};

// ---------- Restyle v1 (20 December 2026) ----------
// The new look for the whole site: graphite and steel blue, serif headings, square corners, a new header with the
// stacked name, a new homepage for the three services, and pages for sold homes. It wraps the finished Worker, so
// every page the Worker sends passes through it last.
// OFF SWITCH: set RS_ON to false and the site goes back to the old look. Nothing else needs undoing.
const RS_ON = true;
let RS_ENV = {};
const RS_MEDIA = "file:///home/user/assured-news/site-media/sold/";
const RS_SOLD_DATA = "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data/sold/";
const RS_SV = true;
// Tab icon in the new look (20 Dec 2026): the icon addresses are answered here; RS_ICON_ON false gives the old files back.
const RS_ICON_ON = true;
const RS_ICONS = {"/favicon.ico": ["image/x-icon", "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"], "/favicon.svg": ["image/svg+xml", "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTEuNSIgZmlsbD0iIzFFMjMyOCIvPjxnIGZpbGw9IiNmZmYiPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDguNDIgMTkuOTIpIHNjYWxlKDAuMDM0NSkiIGQ9Ik0tOSA3MDAgMzAzIDBINDYzTDc3NiA3MDBINjA2TDM1MCA4Mkg0MTRMMTU3IDcwMFpNMTQ3IDU1MCAxOTAgNDI3SDU1MEw1OTQgNTUwWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDM1LjQwIC0xOS4yMCkgc2NhbGUoMC4wMzQ1KSIgZD0iTTExNCAxODM0LjBWMTEzNC4wSDU5NFYxMTk4LjBIMTg4VjE3NzAuMEg2MDlWMTgzNC4wWk0xODAgMTUxMC4wVjE0NDcuMEg1NTBWMTUxMC4wWiIvPjwvZz48L3N2Zz4="], "/favicon-96.png": ["image/png", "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"], "/apple-touch-icon.png": ["image/png", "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"], "/icon-192.png": ["image/png", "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"], "/icon-512.png": ["image/png", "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"], "/site.webmanifest": ["application/manifest+json", "eyJuYW1lIjoiQXNzdXJlZCBFc3RhdGVzIiwic2hvcnRfbmFtZSI6IkFzc3VyZWQgRXN0YXRlcyIsImljb25zIjpbeyJzcmMiOiIvaWNvbi0xOTIucG5nP3Y9YWUxIiwic2l6ZXMiOiIxOTJ4MTkyIiwidHlwZSI6ImltYWdlL3BuZyJ9LHsic3JjIjoiL2ljb24tNTEyLnBuZz92PWFlMSIsInNpemVzIjoiNTEyeDUxMiIsInR5cGUiOiJpbWFnZS9wbmcifV0sInRoZW1lX2NvbG9yIjoiIzFFMjMyOCIsImJhY2tncm91bmRfY29sb3IiOiIjRkZGRkZGIiwiZGlzcGxheSI6ImJyb3dzZXIifQ=="]};
function rsIco(h) { return RS_ICON_ON ? h.split("?v=sky2").join("?v=ae1") : h; }
function rsIcon(p) {
  const ic = RS_ICONS[p]; if (!ic) return null;
  const bin = atob(ic[1]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Response(u, { status: 200, headers: { "content-type": ic[0], "cache-control": "public, max-age=86400", "x-content-type-options": "nosniff" } });
}
const RS_CSS = ":root{--ink:#1E2328;--paper:#fff;--mute:#56606A;--line:#D8DDE2;--soft:#F1F3F5;--band:#2F4558;--on-band:#fff;--wm:#2F4558;--btn:#2F4558;--btn-ink:#fff;--pop:#2F4558;--panel:#1E2328;--door:#fff;--door-ink:#1E2328;--auc:#1E2328;--auc-ink:#fff;--serif:\"Gilda Display\",Georgia,\"Times New Roman\",serif;--sans:Inter,\"Helvetica Neue\",Arial,sans-serif;--pad:clamp(20px,4.2vw,64px)}.hx-home *,.hx-hdr *,.hx-panel *{box-sizing:border-box}html.rs .hx-home{background:var(--paper);color:var(--ink);font:400 17px/1.6 var(--sans);-webkit-font-smoothing:antialiased;overflow-x:clip}.hx-home img{display:block;max-width:100%}.hx-home a,.hx-hdr a,.hx-panel a{color:inherit}.hx-home :is(h1,h2,h3,p,figure,ol,ul,dl,dd),.hx-panel :is(ol,ul,p){margin:0;padding:0;max-width:none}.hx-home :is(ol,ul),.hx-panel :is(ol,ul){list-style:none}.hx-home h2{font:400 clamp(32px,3.5vw,50px)/1.14 var(--serif);letter-spacing:-.012em}.hx-home h3{font:600 clamp(21px,1.9vw,28px)/1.2 var(--sans);letter-spacing:-.012em}.hx-home svg,.hx-hdr svg{display:block}html.rs .hx-hdr{position:fixed;z-index:60;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:26px var(--pad);color:#fff;transition:background .25s,color .25s,padding .25s}html.rs .hx-hdr.hx-solid{background:rgba(255,255,255,.97);color:var(--ink);padding-top:14px;padding-bottom:14px;box-shadow:0 1px 0 var(--line)}html.rs .hx-name{font:600 18px/1 var(--sans);letter-spacing:.24em;text-transform:uppercase;text-decoration:none;white-space:nowrap}html.rs .hx-tools{display:flex;align-items:center;gap:22px}html.rs .hx-wa{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#25D366;color:#fff}html.rs .hx-wa svg{width:22px;height:22px}html.rs .hx-val{font:500 15px/1 var(--sans);text-decoration:none;border-bottom:1px solid currentColor;padding-bottom:4px}html.rs .hx-div{width:1px;height:26px;background:currentColor;opacity:.5}html.rs .hx-menu{display:flex;align-items:center;gap:14px;background:none;border:0;color:inherit;font:400 15px/1 var(--sans);cursor:pointer;padding:0}html.rs .hx-burger{display:grid;place-content:center;gap:6px;width:58px;height:58px;border:1px solid currentColor;border-radius:50%}html.rs .hx-burger i{display:block;width:22px;height:1px;background:currentColor}html.rs.hx-open .hx-burger i:first-child{transform:translateY(3.5px) rotate(45deg)}html.rs.hx-open .hx-burger i:last-child{transform:translateY(-3.5px) rotate(-45deg)}html.rs.hx-open .hx-hdr{color:#fff;background:none;box-shadow:none}html.rs .hx-panel{position:fixed;z-index:50;top:0;right:0;bottom:0;width:min(580px,100%);background:var(--panel);color:#fff;padding:130px clamp(28px,5vw,76px) 40px;overflow:auto}html.rs .hx-panel[hidden]{display:none}html.rs .hx-nav>li{border-bottom:1px solid rgba(255,255,255,.14)}html.rs .hx-nav summary,html.rs .hx-nav-a{display:flex;align-items:baseline;gap:16px;padding:22px 0;font:600 clamp(26px,2.5vw,36px)/1.1 var(--sans);letter-spacing:-.02em;cursor:pointer;list-style:none;text-decoration:none;color:#fff}html.rs .hx-nav summary::-webkit-details-marker{display:none}html.rs .hx-nav small{font:400 11px/1 var(--sans);letter-spacing:.06em;opacity:.55;transform:translateY(-14px)}html.rs .hx-nav summary b{margin-left:auto;position:relative;width:14px;height:14px;align-self:center}html.rs .hx-nav summary b::before,html.rs .hx-nav summary b::after{content:\"\";position:absolute;left:0;right:0;top:6.5px;height:1px;background:#fff}html.rs .hx-nav summary b::after{transform:rotate(90deg)}html.rs .hx-nav details[open] summary b::after{display:none}html.rs .hx-nav details>div{display:grid;grid-template-columns:1fr 1fr;gap:10px 24px;padding:0 0 26px 30px}html.rs .hx-nav details>div a{font:400 16px/1.4 var(--sans);color:rgba(255,255,255,.8);text-decoration:none}html.rs .hx-panel-foot{display:flex;flex-wrap:wrap;gap:12px 28px;margin-top:34px;font-size:15px}html.rs .hx-panel-foot a{color:rgba(255,255,255,.8)}html.rs .hx-hero{position:relative;min-height:max(100vh,640px);color:#fff;display:flex;align-items:center;overflow:hidden;background:#222}html.rs .hx-hero-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}html.rs .hx-hero::after{content:\"\";position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,14,18,.62) 0%,rgba(14,14,18,.42) 30%,rgba(14,14,18,.5) 62%,rgba(14,14,18,.66) 100%)}html.rs .hx-hero-in{position:relative;z-index:2;width:100%;padding:90px var(--pad) 0}html.rs .hx-h1{font:400 clamp(44px,6.5vw,98px)/.96 var(--serif);letter-spacing:-.022em}html.rs .hx-h1 span{display:block}html.rs .hx-h1 span+span{padding-left:1.5em}html.rs .hx-tag{max-width:340px;margin:36px 0 0 clamp(0px,52vw,56%);font:400 18px/1.45 var(--sans);text-shadow:0 1px 14px rgba(0,0,0,.35)}html.rs .hx-card{position:absolute;z-index:3;right:var(--pad);bottom:44px;width:min(370px,calc(100% - 2*var(--pad)));padding:20px 22px 18px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}html.rs .hx-card-tabs{display:flex;gap:20px;border-bottom:1px solid rgba(255,255,255,.32);margin-bottom:16px}html.rs .hx-card-tabs button{background:none;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;padding:0 0 11px;color:rgba(255,255,255,.76);font:500 14px/1 var(--sans);cursor:pointer}html.rs .hx-card-tabs button[aria-selected=true]{color:#fff;border-bottom-color:#fff}html.rs .hx-card label{display:block;font:600 19px/1.2 var(--sans);letter-spacing:-.01em;margin-bottom:12px}html.rs .hx-field{display:flex;background:#fff}html.rs .hx-field input{flex:1;min-width:0;border:0;padding:15px 16px;font:400 16px/1.2 var(--sans);color:#1A1818;background:none;outline:0}html.rs .hx-field button{flex:none;width:68px;border:0;background:var(--btn);color:var(--btn-ink);display:grid;place-items:center;cursor:pointer}html.rs .hx-field svg,html.rs .hx-bar svg,html.rs .hx-btn svg,html.rs .hx-sec-head svg,html.rs .hx-circle svg{width:40px;height:12px}html.rs .hx-card p{margin-top:12px;font:300 13px/1.45 var(--sans);color:rgba(255,255,255,.9)}html.rs .hx-vline{width:1px;height:150px;margin:0 auto;background:var(--line);position:relative;z-index:4;margin-top:-52px}html.rs .hx-vline-gap{margin-top:120px}html.rs .hx-vline-on{background:rgba(255,255,255,.3);margin-top:0}html.rs .hx-statement{text-align:center;padding:64px var(--pad) 88px}html.rs .hx-statement h2{max-width:17em;margin:0 auto}html.rs .hx-statement p{max-width:34em;margin:22px auto 0;color:var(--mute)}html.rs .hx-media{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:center;gap:clamp(30px,9vw,150px);padding:0 var(--pad);position:relative;z-index:2}html.rs .hx-media-ph{overflow:hidden}html.rs .hx-media-ph img{width:100%;height:100%;object-fit:cover}html.rs .hx-ph-a{aspect-ratio:5/4}html.rs .hx-ph-b{aspect-ratio:1/1;max-width:560px;justify-self:end;width:100%}html.rs .hx-media-tx{max-width:480px}html.rs .hx-media-tx p+p{margin-top:16px}html.rs .hx-media-r{grid-template-columns:minmax(0,6fr) minmax(0,5fr);margin-top:-70px}html.rs .hx-media-r .hx-media-tx{justify-self:start;align-self:end;padding-bottom:20px}html.rs .hx-links{display:flex;flex-wrap:wrap;gap:8px 28px;margin-top:26px!important}html.rs .hx-links a{font-weight:600;font-size:15px;text-decoration:none;border-bottom:1px solid var(--ink);padding-bottom:3px}html.rs .hx-wordmark{font:400 clamp(110px,25vw,400px)/.8 var(--serif);letter-spacing:-.035em;color:var(--wm);white-space:nowrap;margin:-40px 0 0;padding-left:clamp(40px,12vw,190px);position:relative;z-index:1;overflow:hidden;height:.82em}html.rs .hx-serv{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:24px;padding:96px var(--pad) 0;position:relative}html.rs .hx-serv-head{grid-column:7/12;grid-row:1;padding-bottom:70px}html.rs .hx-serv-head p{max-width:330px;margin-top:22px;color:var(--mute)}html.rs .hx-serv-c{text-decoration:none;display:block;position:relative;z-index:2}html.rs .hx-serv-c figure{overflow:hidden;background:var(--soft)}html.rs .hx-serv-c img{width:100%;height:100%;object-fit:cover;transition:transform .6s}html.rs .hx-serv-c:hover img{transform:scale(1.03)}html.rs .hx-serv-c h3{margin-top:22px}html.rs .hx-serv-c span{display:block;margin-top:6px;font-size:15px;color:var(--mute)}html.rs .hx-s1{grid-column:1/6;grid-row:1/3;margin-top:150px}html.rs .hx-s1 figure{aspect-ratio:4/5}html.rs .hx-s2{grid-column:7/12;grid-row:2}html.rs .hx-s2 figure{aspect-ratio:1/1}html.rs .hx-s3{grid-column:1/6;grid-row:3/5;margin-top:110px}html.rs .hx-s3 figure{aspect-ratio:1/1}html.rs .hx-s4{grid-column:7/12;grid-row:3;margin-top:130px}html.rs .hx-s4 figure{aspect-ratio:4/5}html.rs .hx-serv-side{position:absolute;z-index:1;left:50%;top:330px;transform:translateX(-52%);writing-mode:vertical-rl;font:400 clamp(110px,13vw,200px)/1 var(--serif);letter-spacing:-.03em;color:#ECEAE5;white-space:nowrap;pointer-events:none}html.rs .hx-circle{grid-column:4/8;grid-row:5;justify-self:center;width:clamp(210px,21vw,300px);aspect-ratio:1/1;border-radius:50%;background:var(--btn);color:var(--btn-ink);display:grid;place-items:center;text-decoration:none;margin:70px 0 -120px;position:relative;z-index:5;font:400 clamp(24px,2.3vw,34px)/1.12 var(--serif)}html.rs .hx-circle span{display:block;width:58%}html.rs .hx-circle svg{display:inline-block;margin-left:6px;width:44px}html.rs .hx-full{position:relative;z-index:1}html.rs .hx-full img{width:100%;height:min(86vh,820px);object-fit:cover}html.rs .hx-band{background:var(--band);color:var(--on-band);padding:0 var(--pad) 76px;text-align:center}html.rs .hx-band h2{padding:44px 0 86px}html.rs .hx-band-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);text-align:left}html.rs .hx-band-col{padding:26px clamp(24px,6vw,96px) 40px 0;display:flex;flex-direction:column}html.rs .hx-band-col+.hx-band-col{border-left:1px solid rgba(255,255,255,.3);padding:26px 0 40px clamp(24px,6vw,96px)}html.rs .hx-band-col h3{margin:12px 0 12px}html.rs .hx-band-col p{max-width:420px;color:rgba(255,255,255,.86);font-weight:300}html.rs .hx-eyebrow{font:500 12px/1.3 var(--sans)!important;letter-spacing:.16em;text-transform:uppercase;color:inherit;opacity:.8}html.rs .hx-bar{display:flex;align-items:center;justify-content:space-between;background:#fff;color:#1A1818;margin-top:auto;min-height:74px;text-decoration:none;font:600 clamp(20px,1.9vw,27px)/1.1 var(--sans);letter-spacing:-.012em}html.rs .hx-band-col .hx-bar{margin-top:34px}html.rs a.hx-bar{padding:0 26px}html.rs .hx-bar input{flex:1;min-width:0;width:100%;border:0;outline:0;background:none;padding:0 26px;height:74px;font:600 clamp(18px,1.6vw,23px)/1 var(--sans);letter-spacing:-.01em;color:#1A1818}html.rs .hx-bar input::placeholder{color:#1A1818;opacity:.55;font-weight:500}html.rs .hx-bar button{border:0;background:none;padding:0 26px;height:74px;cursor:pointer;color:#1A1818}html.rs .hx-band-foot{margin-top:54px;font:300 15px/1.5 var(--sans);color:rgba(255,255,255,.86)}html.rs .hx-steps{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(30px,7vw,120px);padding:120px var(--pad) 150px;align-items:start}html.rs .hx-steps ol{margin-top:44px;border-top:1px solid var(--line)}html.rs .hx-steps li{display:flex;gap:clamp(18px,3vw,44px);padding:28px 0;border-bottom:1px solid var(--line)}html.rs .hx-steps li small{font:400 34px/1 var(--serif);color:var(--pop);min-width:52px}html.rs .hx-steps li p{margin-top:6px;color:var(--mute)}html.rs .hx-steps-r{background:var(--soft);padding:34px;margin-top:104px}html.rs .hx-msg{background:#fff;margin-top:18px;padding:22px 24px;border:1px solid var(--line)}html.rs .hx-msg div{display:flex;justify-content:space-between;font-size:13px;color:var(--mute);margin-bottom:10px}html.rs .hx-msg b{color:var(--ink)}html.rs .hx-msg p{font-size:16px}html.rs .hx-fees{padding-bottom:120px}html.rs .hx-btn{display:inline-flex;align-items:center;gap:22px;min-height:60px;padding:0 26px;border:1px solid var(--ink);text-decoration:none;font:600 17px/1 var(--sans);margin-top:34px;background:transparent;color:var(--ink)}html.rs .hx-btn-wa{background:#25D366;border-color:#25D366;color:#fff}html.rs .hx-sec-head{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;margin-bottom:38px}html.rs .hx-sec-head a{display:inline-flex;align-items:center;gap:14px;font:600 15px/1 var(--sans);text-decoration:none;padding-bottom:8px}html.rs .hx-areas,html.rs .hx-news{padding:0 var(--pad) 120px}html.rs .hx-areas-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:44px 20px}html.rs .hx-areas-grid a{text-decoration:none}html.rs .hx-areas-grid figure{aspect-ratio:4/3;overflow:hidden;background:var(--soft)}html.rs .hx-areas-grid img{width:100%;height:100%;object-fit:cover;transition:transform .6s}html.rs .hx-areas-grid a:hover img{transform:scale(1.03)}html.rs .hx-areas-grid small,html.rs .hx-news-grid small{display:block;margin-top:18px;font:500 11px/1.3 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--mute)}html.rs .hx-areas-grid h3{margin-top:8px;font-size:clamp(19px,1.6vw,23px)}html.rs .hx-tricky{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,8fr);gap:40px;padding:0 var(--pad) 120px}html.rs .hx-tricky>div p{margin-top:16px;color:var(--mute)}html.rs .hx-tricky ul{display:grid;grid-template-columns:1fr 1fr;column-gap:40px;border-top:1px solid var(--line)}html.rs .hx-tricky li{border-bottom:1px solid var(--line)}html.rs .hx-tricky li a{display:flex;justify-content:space-between;align-items:center;padding:20px 0;text-decoration:none;font:600 19px/1.2 var(--sans);letter-spacing:-.01em}html.rs .hx-tricky li a::after{content:\"\";flex:none;width:40px;height:12px;background:currentColor;-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 12'%3E%3Cpath d='M0 6h38M33 1l5 5-5 5' fill='none' stroke='%23000' stroke-width='1'/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 12'%3E%3Cpath d='M0 6h38M33 1l5 5-5 5' fill='none' stroke='%23000' stroke-width='1'/%3E%3C/svg%3E\") center/contain no-repeat}html.rs .hx-news{border-top:1px solid var(--line);padding-top:90px}html.rs .hx-news-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:34px}html.rs .hx-news-grid a{text-decoration:none;border-top:1px solid var(--ink);padding-top:4px;display:block}html.rs .hx-news-grid h3{margin-top:12px;font-size:clamp(20px,1.7vw,24px);line-height:1.25}html.rs .hx-news-grid p{margin-top:12px;color:var(--mute);font-size:15.5px}html.rs .hx-news-grid time{display:block;margin-top:16px;font-size:13px;color:var(--mute)}html.rs .hx-wa-band{background:var(--soft);text-align:center;padding:96px var(--pad)}html.rs .hx-wa-band p{margin-top:14px;color:var(--mute)}html.rs .hx-wa-band div{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}@media (max-width:860px){html.rs .hx-home{font-size:16px}html.rs .hx-hdr{padding:18px var(--pad)}html.rs .hx-name{font-size:14.5px;letter-spacing:.2em}html.rs .hx-val,html.rs .hx-div{display:none}html.rs .hx-tools{gap:14px}html.rs .hx-wa{width:36px;height:36px}html.rs .hx-menu{gap:10px;font-size:14px}html.rs .hx-burger{width:44px;height:44px;gap:5px}html.rs .hx-burger i{width:18px}html.rs.hx-open .hx-burger i:first-child{transform:translateY(3px) rotate(45deg)}html.rs.hx-open .hx-burger i:last-child{transform:translateY(-3px) rotate(-45deg)}html.rs .hx-panel{padding-top:104px}html.rs .hx-nav details>div{grid-template-columns:1fr;padding-left:28px}html.rs .hx-hero{align-items:flex-start;min-height:max(100svh,700px)}html.rs .hx-hero-in{padding-top:clamp(190px,34svh,290px);text-align:center}html.rs .hx-h1{font-size:clamp(32px,9.7vw,54px);line-height:1.02}html.rs .hx-h1 span+span{padding-left:0}html.rs .hx-tag{margin:20px auto 0;font-size:16px;max-width:300px}html.rs .hx-card{left:var(--pad);right:var(--pad);bottom:22px;width:auto}html.rs .hx-vline{height:110px;margin-top:-10px}html.rs .hx-vline-gap{margin-top:70px}html.rs .hx-statement{padding:44px var(--pad) 56px}html.rs .hx-media,html.rs .hx-media-r{grid-template-columns:1fr;gap:28px;margin-top:0}html.rs .hx-media-r .hx-media-ph{order:-1;justify-self:stretch;max-width:none;width:72%;margin-left:auto}html.rs .hx-ph-a{width:78%}html.rs .hx-wordmark{margin:22px 0 -18px;padding-left:5vw;font-size:27vw}html.rs .hx-serv{display:block;padding-top:60px}html.rs .hx-serv-head{padding-bottom:36px}html.rs .hx-serv-c{margin:0 0 44px!important}html.rs .hx-serv-c figure{aspect-ratio:4/3!important}html.rs .hx-s2,html.rs .hx-s4{margin-left:16%!important}html.rs .hx-s1,html.rs .hx-s3{margin-right:16%!important}html.rs .hx-serv-side{display:none}html.rs .hx-circle{margin:10px auto -90px;width:210px}html.rs .hx-full img{height:66vh}html.rs .hx-band{padding-bottom:54px}html.rs .hx-band h2{padding:34px 0 40px}html.rs .hx-band-grid{grid-template-columns:minmax(0,1fr)}html.rs .hx-band-col,html.rs .hx-band-col+.hx-band-col{padding:30px 0;border-left:0}html.rs .hx-band-col+.hx-band-col{border-top:1px solid rgba(255,255,255,.3)}html.rs .hx-bar,html.rs .hx-bar input,html.rs .hx-bar button{min-height:64px;height:64px}html.rs .hx-band-foot{margin-top:26px}html.rs .hx-steps{grid-template-columns:1fr;padding:72px var(--pad) 90px}html.rs .hx-steps-r{margin-top:0;padding:24px}html.rs .hx-fees{padding-bottom:80px}html.rs .hx-areas,html.rs .hx-news{padding-bottom:76px}html.rs .hx-areas-grid{grid-template-columns:1fr 1fr;gap:30px 14px}html.rs .hx-tricky{grid-template-columns:1fr;gap:26px;padding-bottom:76px}html.rs .hx-tricky ul{grid-template-columns:1fr}html.rs .hx-news{padding-top:60px}html.rs .hx-news-grid{grid-template-columns:1fr;gap:30px}html.rs .hx-wa-band{padding:64px var(--pad)}html.rs .hx-btn{width:100%;justify-content:space-between}html.rs .hx-wa-band .hx-btn-wa{justify-content:center}}@media (max-width:380px){html.rs .hx-name{font-size:12.5px;letter-spacing:.16em}html.rs .hx-menu-t{display:none}html.rs .hx-tools{gap:10px}}html.rs .hx-words{display:flex;gap:28px;margin:0 auto 0 56px;font:500 15px/1 var(--sans)}html.rs .hx-words a{text-decoration:none;padding:8px 0;border-bottom:1px solid transparent}html.rs .hx-words a:hover{border-bottom-color:currentColor}html.rs .hx-hero{align-items:center}html.rs .hx-tag{margin-left:clamp(0px,52vw,56%)}html.rs .hx-doors{position:absolute;z-index:3;left:var(--pad);right:var(--pad);bottom:40px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}html.rs .hx-door{display:block;padding:20px 22px;background:var(--door);color:var(--door-ink);text-decoration:none;transition:transform .2s}html.rs .hx-door:hover{transform:translateY(-3px)}html.rs .hx-door small{display:block;font:500 11px/1.3 var(--sans);letter-spacing:.14em;text-transform:uppercase;opacity:.75}html.rs .hx-door b{display:block;font:600 clamp(20px,1.9vw,27px)/1.15 var(--sans);letter-spacing:-.015em;margin-top:6px}html.rs .hx-door span{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;font:400 14px/1.3 var(--sans);opacity:.85}html.rs .hx-door span svg{width:40px;height:12px;flex:none}html.rs .hx-door-auc{background:var(--auc);color:var(--auc-ink)}html.rs .hx-hero-in{padding-bottom:150px}html.rs .hx-three{padding-bottom:60px}html.rs .hx-svc{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);align-items:center;gap:clamp(30px,6vw,100px);padding:0 var(--pad) 110px}html.rs .hx-svc figure{aspect-ratio:4/3;overflow:hidden}html.rs .hx-svc img{width:100%;height:100%;object-fit:cover}html.rs .hx-svc-r figure{order:2}html.rs .hx-svc h2{margin:10px 0 16px}html.rs .hx-svc-tx>p:not(.hx-eyebrow){color:var(--mute)}html.rs .hx-svc .hx-eyebrow{color:var(--pop)!important;opacity:1}html.rs .hx-svc ul{margin-top:22px;border-top:1px solid var(--line)}html.rs .hx-svc li{padding:12px 0;border-bottom:1px solid var(--line);font-size:16px}html.rs .hx-svc-auc{background:var(--auc);color:var(--auc-ink);padding-top:110px;grid-template-columns:minmax(0,5fr) minmax(0,7fr)}html.rs .hx-svc-auc figure{order:2}html.rs .hx-svc-auc .hx-svc-tx>p:not(.hx-eyebrow){color:inherit;opacity:.85}html.rs .hx-svc-auc .hx-eyebrow{color:inherit!important;opacity:.8}html.rs .hx-svc-auc ul,html.rs .hx-svc-auc li{border-color:rgba(255,255,255,.28)}html.rs .hx-svc-auc .hx-btn{border-color:currentColor;color:inherit}html.rs .hx-circle-wrap{display:flex;justify-content:center;margin-top:-90px;position:relative;z-index:5}html.rs .hx-circle-wrap .hx-circle{margin:0 0 -120px}html.rs .hx-circle-wrap + .hx-full{margin-top:0}@media (max-width:1260px){html.rs .hx-words{display:none}}@media (max-width:860px){html.rs .hx-hero{min-height:auto;display:block}html.rs .hx-hero-in{padding:150px var(--pad) 34px}html.rs .hx-doors{position:relative;left:auto;right:auto;bottom:auto;grid-template-columns:1fr;gap:8px;padding:0 var(--pad) 26px;z-index:3}html.rs .hx-door{padding:16px 18px}html.rs .hx-door b{font-size:21px}html.rs .hx-svc,html.rs .hx-svc-auc{grid-template-columns:1fr;padding-bottom:70px;gap:26px}html.rs .hx-svc-auc{padding-top:60px}html.rs .hx-svc-r figure,html.rs .hx-svc-auc figure{order:0}html.rs .hx-circle-wrap{margin-top:-30px}}@media (max-width:860px){html.rs .hx-tag{margin:20px auto 0!important;max-width:320px}}html.rs .hx-name .hx-wm{display:block;height:40px;width:auto}@media (max-width:860px){html.rs .hx-name .hx-wm{height:32px}}html.rs .hx-sold,html.rs .hx-ours{padding:96px 6vw;border-top:1px solid var(--line,#D8DDE2)}html.rs .hx-sold-head{max-width:760px;margin:0 auto 40px;text-align:center}html.rs .hx-sold-head h2{font-family:\"Gilda Display\",serif;font-weight:400;font-size:clamp(34px,4vw,54px);margin:6px 0 12px;letter-spacing:-.01em}html.rs .hx-sold-head p{color:var(--mute,#56606A);margin:0}html.rs .hx-sold-tabs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:26px}html.rs .hx-sold-tabs button{font:500 14px Inter,sans-serif;border:1px solid var(--line,#D8DDE2);background:#fff;color:var(--ink);padding:9px 16px;border-radius:2px;cursor:pointer}html.rs .hx-sold-tabs button.on{background:var(--btn);color:#fff;border-color:var(--btn)}html.rs .hx-sold-grid,html.rs .hx-ours-grid{list-style:none;margin:0 auto;padding:0;max-width:1240px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:var(--line,#D8DDE2);border:1px solid var(--line,#D8DDE2)}html.rs .hx-sold-card,html.rs .hx-ours-card{background:#fff;padding:28px 26px}html.rs .hx-sold-price{font-family:\"Gilda Display\",serif;font-size:34px;margin:0 0 8px;color:var(--ink)}html.rs .hx-sold-st{font-weight:600;margin:0 0 4px}html.rs .hx-sold-meta,html.rs .hx-sold-date{color:var(--mute,#56606A);font-size:14px;margin:0 0 4px}html.rs .hx-sold-date{margin-top:14px;font-size:13px;text-transform:uppercase;letter-spacing:.08em}html.rs .hx-sold-foot{max-width:1240px;margin:22px auto 0;text-align:center;font-size:13px;color:var(--mute,#56606A)}html.rs .hx-sold-foot a{color:var(--ink);font-weight:600}html.rs .hx-ours-grid{grid-template-columns:minmax(0,420px);justify-content:center;background:none;border:0}html.rs .hx-ours-card{border:1px solid var(--line,#D8DDE2);padding:0 0 24px}html.rs .hx-ours-card p{padding:0 24px}html.rs .hx-ours-img{position:relative;aspect-ratio:4/3;background:var(--soft,#F1F3F5);margin-bottom:22px}html.rs .hx-ours-tag{position:absolute;left:0;top:18px;background:var(--btn);color:#fff;font:600 13px Inter;letter-spacing:.1em;text-transform:uppercase;padding:7px 14px}html.rs .hx-ours-ex{position:absolute;inset:0;display:grid;place-items:center;color:var(--mute);font-size:14px}html.rs .hx-ours-g{color:var(--btn);font-weight:600;font-size:14px;margin-top:12px}@media(max-width:900px){html.rs .hx-sold-grid{grid-template-columns:minmax(0,1fr)}html.rs .hx-sold,html.rs .hx-ours{padding:64px 20px}html.rs .hx-sold-price{font-size:28px}}html.rs .hx-ours-4{grid-template-columns:repeat(4,minmax(0,1fr))!important}@media(max-width:900px){html.rs .hx-ours-4{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:560px){html.rs .hx-ours-4{grid-template-columns:1fr!important}}html.rs{scroll-padding-top:96px}html.rs body{background:#fff!important;color:#1E2328}html.rs-in body{padding-top:78px!important}html.rs header.site,html.rs .ae-page header{display:none!important}html.rs body :is(h1,h2):not(#x):not(#y),html.rs body :is(h1,h2):not(#x):not(#y) *,html.rs body :is(.hx-wordmark,.hx-circle,.hx-circle span,.hx-sold-price,.hx-steps li small,.cs-facts dd):not(#x):not(#y){font-family:var(--serif)!important;font-weight:400!important}html.rs body :is(h1,h2):not(#x):not(#y){letter-spacing:-.012em!important}html.rs-in body h1:not(#x):not(#y){letter-spacing:-.02em!important;line-height:1.06!important}html.rs .hx-hdr,html.rs .hx-hdr *,html.rs .hx-panel,html.rs .hx-panel *{font-family:var(--sans)!important}html.rs .hx-hdr.hx-inner{background:rgba(255,255,255,.97);color:var(--ink);box-shadow:0 1px 0 var(--line)}html.rs .hx-hdr .hx-name{color:inherit;display:block;line-height:0}html.rs .hx-hdr .hx-wa{color:#fff!important}html.rs .hx-hdr .hx-val,html.rs .hx-hdr .hx-words a{color:inherit!important;text-decoration:none!important}html.rs .hx-hdr .hx-val{border-bottom:1px solid currentColor}html.rs .hx-menu{font-family:var(--sans)}.hx-panel a{text-decoration:none}html.rs .hx-panel-foot a{text-decoration:underline!important;text-underline-offset:4px}html.rs.hx-open body{overflow:hidden}html.rs .hx-burger{border-radius:50%!important}@media (max-width:860px){html.rs-in body{padding-top:68px!important}html.rs{scroll-padding-top:80px}}.hx-home a{text-decoration:none}html.rs .hx-home .hx-links a,html.rs .hx-home .hx-sold-foot a,html.rs .hx-home .hx-band-foot a{text-decoration:underline;text-underline-offset:4px;border-bottom:0}html.rs .hx-home .hx-band-foot a{color:#fff!important}html.rs .hx-home .hx-btn{color:var(--ink)!important}html.rs .hx-home .hx-btn.hx-btn-wa{color:#fff!important}html.rs .hx-home .hx-svc-auc .hx-btn{color:#fff!important}html.rs .hx-home .hx-door{color:var(--door-ink)!important}html.rs .hx-home .hx-door.hx-door-auc{color:var(--auc-ink)!important}html.rs .hx-home .hx-circle{color:var(--btn-ink)!important}html.rs .hx-home .hx-bar,html.rs .hx-home .hx-bar *{color:#1E2328!important}html.rs .hx-home .hx-h1{color:#fff;max-width:none}html.rs .hx-home .hx-ours-card a{display:block;color:inherit!important}html.rs .hx-home .hx-ours-img{overflow:hidden}html.rs .hx-home .hx-ours-img img{width:100%;height:100%;object-fit:cover;transition:transform .6s}html.rs .hx-home .hx-ours-card a:hover img{transform:scale(1.03)}html.rs .hx-ours-3{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:20px!important;max-width:1240px}html.rs .hx-ours-more{text-align:center}html.rs .hx-sold-card[hidden]{display:none}html.rs .hx-sold-tabs button{font-family:var(--sans)}@media(max-width:900px){html.rs .hx-ours-3{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:600px){html.rs .hx-ours-3{grid-template-columns:minmax(0,1fr)!important}}html.rs .hx-home .egh-news{max-width:none!important;margin:0!important;padding:90px var(--pad) 110px!important;border-top:1px solid var(--line);background:#fff!important}html.rs .cs{padding-bottom:0}html.rs .cs-crumbs{padding:26px var(--pad) 0;font-size:13px;color:var(--mute);display:flex;gap:8px;flex-wrap:wrap}html.rs .cs-crumbs a{color:var(--mute)!important;text-decoration:underline!important;text-underline-offset:3px}html.rs .cs-top{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(28px,5vw,80px);align-items:center;padding:34px var(--pad) 70px}html.rs .cs h1{font-size:clamp(36px,4.4vw,62px)!important;margin:14px 0 18px!important}html.rs .cs .hx-eyebrow{color:var(--pop);opacity:1}html.rs .cs-lede{font-size:19px;line-height:1.5;color:var(--mute);max-width:34em}html.rs .cs-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;margin:30px 0 0;border-top:1px solid var(--line)}html.rs .cs-facts div{padding:16px 0;border-bottom:1px solid var(--line)}html.rs .cs-facts dt{font:500 12px/1.3 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--mute)}html.rs .cs-facts dd{margin:6px 0 0;font-size:26px;line-height:1.15}html.rs .cs-hero{position:relative;aspect-ratio:4/3;overflow:hidden;background:var(--soft)}html.rs .cs-hero img{width:100%;height:100%;object-fit:cover}html.rs .cs-cols{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:clamp(28px,6vw,100px);padding:0 var(--pad) 90px;align-items:start}html.rs .cs-cols p{margin-top:16px;max-width:38em}html.rs .cs-cta{background:var(--soft);padding:34px}html.rs .cs-cta h2{font-size:clamp(26px,2.4vw,34px)!important}html.rs .cs-cta .hx-btn{width:100%;justify-content:space-between;margin-top:22px}html.rs .cs-cta .cs-btn{background:var(--btn);border-color:var(--btn);color:#fff!important}html.rs .cs-cta .hx-btn-wa{justify-content:center;margin-top:10px}html.rs .cs-galwrap,html.rs .cs-plan,html.rs .cs-map{padding:0 var(--pad) 90px}html.rs .cs-galwrap h2,html.rs .cs-plan h2,html.rs .cs-map h2{margin-bottom:26px}html.rs .cs-gal{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}html.rs .cs-gal figure{aspect-ratio:4/3;overflow:hidden;background:var(--soft)}html.rs .cs-gal figure.cs-wide{grid-column:1/-1;aspect-ratio:21/9}html.rs .cs-gal a{display:block;width:100%;height:100%}html.rs .cs-gal img{width:100%;height:100%;object-fit:cover;transition:transform .6s}html.rs .cs-gal a:hover img{transform:scale(1.03)}html.rs .cs-plan figure{border:1px solid var(--line);padding:clamp(14px,3vw,40px);max-width:980px}html.rs .cs-plan img{width:100%;height:auto}html.rs .cs-plan p,html.rs .cs-map-note{margin-top:12px;font-size:14px;color:var(--mute)}html.rs .cs-map h2{margin-bottom:8px}html.rs .cs-map-note{margin:0 0 22px}html.rs .cs-more{padding-top:80px}html.rs .cs-index{padding:34px var(--pad) 50px;max-width:900px}html.rs .cs-list{border-top:0;padding-top:0}html.rs .rs-map{border:1px solid var(--line,#D8DDE2);background:var(--soft,#F1F3F5);padding:28px;max-width:1100px}html.rs .rs-map-btns{display:flex;flex-wrap:wrap;gap:12px}html.rs .rs-map .hx-btn{margin-top:0;background:#fff;cursor:pointer;font-family:var(--sans)}html.rs .rs-map .hx-btn[aria-pressed=true]{background:var(--btn);border-color:var(--btn);color:#fff!important}html.rs .rs-map-small{margin:14px 0 0!important;font-size:13px;color:var(--mute,#56606A)}html.rs .rs-map iframe{display:block;width:100%;height:min(62vh,520px);border:0;margin-top:20px;background:#fff}html.rs .rs-mapband{padding:60px 0;border-top:1px solid var(--line,#D8DDE2)}html.rs .rs-mapband-in{max-width:1200px;margin:0 auto;padding:0 48px}html.rs .rs-mapband h2{margin:0 0 22px!important}html.rs .rs-mapband .hx-btn{display:inline-flex;align-items:center;gap:22px;min-height:56px;padding:0 24px;border:1px solid #1E2328;color:#1E2328;font:600 16px/1 var(--sans)}html.rs .rs-mapband .hx-btn svg{width:40px;height:12px}@media (max-width:860px){html.rs .cs-top,html.rs .cs-cols{grid-template-columns:minmax(0,1fr);padding-bottom:56px}html.rs .cs-hero{order:-1}html.rs .cs-gal{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}html.rs .cs-gal figure.cs-wide{aspect-ratio:4/3}html.rs .cs-galwrap,html.rs .cs-plan,html.rs .cs-map{padding-bottom:60px}html.rs .cs-facts dd{font-size:22px}html.rs .rs-map{padding:18px}html.rs .rs-map .hx-btn{width:100%}html.rs .rs-mapband-in{padding:0 20px}}html.rs .hx-wa::before,html.rs .hx-btn-wa::before,html.rs .hx-panel a::before{content:none!important;display:none!important}html.rs #ae-foot .aef-logo .hx-wm{display:block;height:44px;width:auto;color:#fff}html.rs-in main :is(img,video,picture,figure,iframe){border-radius:0!important}html.rs .hx-home .hx-sold-head .hx-eyebrow{color:var(--mute);opacity:1}html.rs .hx-calc{padding:clamp(48px,7vw,96px) 5vw;background:#F3F4F6}html.rs .hx-calc-in{max-width:980px;margin:0 auto}html.rs .hx-calc .gc{max-width:none;margin:0;padding:clamp(22px,3.4vw,44px);border:1px solid var(--line,#D9DDE2)}html.rs .hx-calc .gc h2.gc-h{font-family:\"Gilda Display\",Georgia,serif;font-weight:400;font-size:clamp(28px,3.2vw,40px);letter-spacing:-.01em;margin:10px 0 8px}html.rs .hx-calc .gc .gc-p{margin:0 0 22px}html.rs .hx-calc .gc label{display:block;margin:0 0 14px}html.rs .hx-calc .gc ul.gc-rows{margin:14px 0;padding:0;list-style:none}html.rs .hx-calc .gc p{margin:0 0 12px}html.rs .hx-calc .gc a.gc-go{color:#fff!important;background:#2F4558!important}html.rs .hx-calc .gc .gc-two{align-items:end}html.rs .hx-calcb{display:none;align-items:center;gap:8px;font:500 15px/1 var(--sans);text-decoration:none!important;color:inherit!important;border:1px solid currentColor;padding:0 14px;height:40px}html.rs .hx-calcb svg{width:20px;height:20px;flex:none}@media (max-width:1260px){html.rs .hx-calcb{display:inline-flex}}@media (max-width:860px){html.rs .hx-calcb{height:36px;padding:0 10px;font-size:13px;gap:6px}html.rs .hx-calcb svg{width:18px;height:18px}}@media (max-width:420px){html.rs .hx-calcb{width:36px;padding:0;justify-content:center;border-radius:50%}html.rs .hx-calcb span{display:none}}html.rs a.hx-in{color:inherit!important;text-decoration:underline!important;text-decoration-thickness:1px!important;text-underline-offset:3px}html.rs a.hx-in:hover{text-decoration-thickness:2px!important}";
const RS_HDR = "<header class=\"hx-hdr\" id=\"hx-hdr\"><a class=\"hx-name\" href=\"/\" aria-label=\"Assured Estates, home\"><svg class=\"hx-wm\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-20 -20 6302 1874\" role=\"img\" aria-label=\"Assured Estates\" xmlns:c2pa=\"http://c2pa.org/manifest\"><title>Assured Estates</title><g fill=\"currentColor\"><path d=\"M-9 700 303 0H463L776 700H606L350 82H414L157 700ZM147 550 190 427H550L594 550ZM1279.0 712Q1195.0 712 1118.0 689.5Q1041.0 667 994.0 631L1049.0 509Q1094.0 541 1155.5 561.5Q1217.0 582 1280.0 582Q1328.0 582 1357.5 572.5Q1387.0 563 1401.0 546.0Q1415.0 529 1415.0 507Q1415.0 479 1393.0 462.5Q1371.0 446 1335.0 435.5Q1299.0 425 1255.5 415.5Q1212.0 406 1168.5 392.0Q1125.0 378 1089.0 356.0Q1053.0 334 1030.5 298.0Q1008.0 262 1008.0 206Q1008.0 146 1040.5 96.5Q1073.0 47 1138.5 17.5Q1204.0 -12 1303.0 -12Q1369.0 -12 1433.0 3.5Q1497.0 19 1546.0 50L1496.0 173Q1447.0 145 1398.0 131.5Q1349.0 118 1302.0 118Q1255.0 118 1225.0 129.0Q1195.0 140 1182.0 157.5Q1169.0 175 1169.0 198Q1169.0 225 1191.0 241.5Q1213.0 258 1249.0 268.0Q1285.0 278 1328.5 288.0Q1372.0 298 1415.5 311.0Q1459.0 324 1495.0 346.0Q1531.0 368 1553.5 404.0Q1576.0 440 1576.0 495Q1576.0 554 1543.0 603.0Q1510.0 652 1444.5 682.0Q1379.0 712 1279.0 712ZM2117.0 712Q2033.0 712 1956.0 689.5Q1879.0 667 1832.0 631L1887.0 509Q1932.0 541 1993.5 561.5Q2055.0 582 2118.0 582Q2166.0 582 2195.5 572.5Q2225.0 563 2239.0 546.0Q2253.0 529 2253.0 507Q2253.0 479 2231.0 462.5Q2209.0 446 2173.0 435.5Q2137.0 425 2093.5 415.5Q2050.0 406 2006.5 392.0Q1963.0 378 1927.0 356.0Q1891.0 334 1868.5 298.0Q1846.0 262 1846.0 206Q1846.0 146 1878.5 96.5Q1911.0 47 1976.5 17.5Q2042.0 -12 2141.0 -12Q2207.0 -12 2271.0 3.5Q2335.0 19 2384.0 50L2334.0 173Q2285.0 145 2236.0 131.5Q2187.0 118 2140.0 118Q2093.0 118 2063.0 129.0Q2033.0 140 2020.0 157.5Q2007.0 175 2007.0 198Q2007.0 225 2029.0 241.5Q2051.0 258 2087.0 268.0Q2123.0 278 2166.5 288.0Q2210.0 298 2253.5 311.0Q2297.0 324 2333.0 346.0Q2369.0 368 2391.5 404.0Q2414.0 440 2414.0 495Q2414.0 554 2381.0 603.0Q2348.0 652 2282.5 682.0Q2217.0 712 2117.0 712ZM3036.0 712Q2887.0 712 2803.0 629.0Q2719.0 546 2719.0 392V0H2881.0V386Q2881.0 486 2922.0 530.0Q2963.0 574 3037.0 574Q3111.0 574 3152.0 530.0Q3193.0 486 3193.0 386V0H3353.0V392Q3353.0 546 3269.0 629.0Q3185.0 712 3036.0 712ZM3713.0 700V0H4012.0Q4158.0 0 4239.0 67.5Q4320.0 135 4320.0 254Q4320.0 332 4283.0 388.5Q4246.0 445 4178.0 475.0Q4110.0 505 4016.0 505H3803.0L3875.0 434V700ZM4158.0 700 3983.0 446H4156.0L4333.0 700ZM3875.0 452 3803.0 376H4007.0Q4082.0 376 4119.0 343.5Q4156.0 311 4156.0 254Q4156.0 196 4119.0 164.0Q4082.0 132 4007.0 132H3803.0L3875.0 55ZM4648.0 700V0H5177.0V130H4809.0V570H5190.0V700ZM4797.0 408V282H5134.0V408ZM5519.0 700V0H5837.0Q5951.0 0 6038.0 43.5Q6125.0 87 6174.0 165.0Q6223.0 243 6223.0 350Q6223.0 456 6174.0 534.5Q6125.0 613 6038.0 656.5Q5951.0 700 5837.0 700ZM5681.0 567H5829.0Q5899.0 567 5950.5 540.5Q6002.0 514 6030.5 465.0Q6059.0 416 6059.0 350Q6059.0 283 6030.5 234.5Q6002.0 186 5950.5 159.5Q5899.0 133 5829.0 133H5681.0Z\"/><path d=\"M114 1834.0V1134.0H594V1198.0H188V1770.0H609V1834.0ZM180 1510.0V1447.0H550V1510.0ZM1294.1666666666667 1840.0Q1216.1666666666667 1840.0 1144.6666666666667 1814.5Q1073.1666666666667 1789.0 1034.1666666666667 1749.0L1063.1666666666667 1692.0Q1100.1666666666667 1728.0 1162.6666666666667 1752.5Q1225.1666666666667 1777.0 1294.1666666666667 1777.0Q1360.1666666666667 1777.0 1401.6666666666667 1760.5Q1443.1666666666667 1744.0 1462.6666666666667 1716.0Q1482.1666666666667 1688.0 1482.1666666666667 1654.0Q1482.1666666666667 1613.0 1458.6666666666667 1588.0Q1435.1666666666667 1563.0 1397.1666666666667 1548.5Q1359.1666666666667 1534.0 1313.1666666666667 1523.0Q1267.1666666666667 1512.0 1221.1666666666667 1499.5Q1175.1666666666667 1487.0 1136.6666666666667 1466.0Q1098.1666666666667 1445.0 1074.6666666666667 1410.5Q1051.1666666666667 1376.0 1051.1666666666667 1320.0Q1051.1666666666667 1268.0 1078.6666666666667 1224.5Q1106.1666666666667 1181.0 1163.1666666666667 1154.5Q1220.1666666666667 1128.0 1309.1666666666667 1128.0Q1368.1666666666667 1128.0 1426.1666666666667 1144.5Q1484.1666666666667 1161.0 1526.1666666666667 1190.0L1501.1666666666667 1249.0Q1456.1666666666667 1219.0 1405.6666666666667 1205.0Q1355.1666666666667 1191.0 1308.1666666666667 1191.0Q1245.1666666666667 1191.0 1204.1666666666667 1208.0Q1163.1666666666667 1225.0 1143.6666666666667 1253.5Q1124.1666666666667 1282.0 1124.1666666666667 1318.0Q1124.1666666666667 1359.0 1147.6666666666667 1384.0Q1171.1666666666667 1409.0 1209.6666666666667 1423.0Q1248.1666666666667 1437.0 1294.1666666666667 1448.0Q1340.1666666666667 1459.0 1385.6666666666667 1472.0Q1431.1666666666667 1485.0 1469.6666666666667 1505.5Q1508.1666666666667 1526.0 1531.6666666666667 1560.0Q1555.1666666666667 1594.0 1555.1666666666667 1649.0Q1555.1666666666667 1700.0 1527.1666666666667 1743.5Q1499.1666666666667 1787.0 1441.6666666666667 1813.5Q1384.1666666666667 1840.0 1294.1666666666667 1840.0ZM2160.3333333333335 1834.0V1198.0H1914.3333333333335V1134.0H2480.3333333333335V1198.0H2234.3333333333335V1834.0ZM2769.5 1834.0 3089.5 1134.0H3162.5L3482.5 1834.0H3404.5L3110.5 1177.0H3140.5L2846.5 1834.0ZM2895.5 1647.0 2917.5 1587.0H3324.5L3346.5 1647.0ZM4017.666666666667 1834.0V1198.0H3771.666666666667V1134.0H4337.666666666667V1198.0H4091.666666666667V1834.0ZM4773.833333333334 1834.0V1134.0H5253.833333333334V1198.0H4847.833333333334V1770.0H5268.833333333334V1834.0ZM4839.833333333334 1510.0V1447.0H5209.833333333334V1510.0ZM5954.000000000001 1840.0Q5876.000000000001 1840.0 5804.500000000001 1814.5Q5733.000000000001 1789.0 5694.000000000001 1749.0L5723.000000000001 1692.0Q5760.000000000001 1728.0 5822.500000000001 1752.5Q5885.000000000001 1777.0 5954.000000000001 1777.0Q6020.000000000001 1777.0 6061.500000000001 1760.5Q6103.000000000001 1744.0 6122.500000000001 1716.0Q6142.000000000001 1688.0 6142.000000000001 1654.0Q6142.000000000001 1613.0 6118.500000000001 1588.0Q6095.000000000001 1563.0 6057.000000000001 1548.5Q6019.000000000001 1534.0 5973.000000000001 1523.0Q5927.000000000001 1512.0 5881.000000000001 1499.5Q5835.000000000001 1487.0 5796.500000000001 1466.0Q5758.000000000001 1445.0 5734.500000000001 1410.5Q5711.000000000001 1376.0 5711.000000000001 1320.0Q5711.000000000001 1268.0 5738.500000000001 1224.5Q5766.000000000001 1181.0 5823.000000000001 1154.5Q5880.000000000001 1128.0 5969.000000000001 1128.0Q6028.000000000001 1128.0 6086.000000000001 1144.5Q6144.000000000001 1161.0 6186.000000000001 1190.0L6161.000000000001 1249.0Q6116.000000000001 1219.0 6065.500000000001 1205.0Q6015.000000000001 1191.0 5968.000000000001 1191.0Q5905.000000000001 1191.0 5864.000000000001 1208.0Q5823.000000000001 1225.0 5803.500000000001 1253.5Q5784.000000000001 1282.0 5784.000000000001 1318.0Q5784.000000000001 1359.0 5807.500000000001 1384.0Q5831.000000000001 1409.0 5869.500000000001 1423.0Q5908.000000000001 1437.0 5954.000000000001 1448.0Q6000.000000000001 1459.0 6045.500000000001 1472.0Q6091.000000000001 1485.0 6129.500000000001 1505.5Q6168.000000000001 1526.0 6191.500000000001 1560.0Q6215.000000000001 1594.0 6215.000000000001 1649.0Q6215.000000000001 1700.0 6187.000000000001 1743.5Q6159.000000000001 1787.0 6101.500000000001 1813.5Q6044.000000000001 1840.0 5954.000000000001 1840.0Z\"/></g><metadata><c2pa:manifest>AAAWgmp1bWIAAAAeanVtZGMycGEAEQAQgAAAqgA4m3EDYzJwYQAAABZcanVtYgAAAEdqdW1kYzJtYQARABCAAACqADibcQN1cm46YzJwYTplN2NkY2I0NC0zZjFlLTRiNmItOTkxOS1jOTYwMzZlYWVjNjcAAAADl2p1bWIAAAApanVtZGMyYXMAEQAQgAAAqgA4m3EDYzJwYS5hc3NlcnRpb25zAAAAALxqdW1iAAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaDOy92iv6fsfQvEudIGRXjwAAABwY2JvcqNpZGM6Zm9ybWF0bWltYWdlL3N2Zyt4bWxqaW5zdGFuY2VJRHgseG1wOmlpZDplMzkzMzk3MS05YzQzLTRiN2QtYTkzZC1mYzQwOTE4ZjJlZmRscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNoTKLdBzRtbfWlKvCDYyoabQAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFgg3bI5+r6CcTefcBrQuzNcIUnN4+zvf6SEaXZ7qJSb3oekZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaPDOKURTM22Q62issv1Yt1gAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIBB0By6jEI0MBfJN1lz+jqUR7vuoi8P6NdVAKiN92x2eZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GRv2Zmxlbmd0aBkeBAAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOmU3Y2RjYjQ0LTNmMWUtNGI2Yi05OTE5LWM5NjAzNmVhZWM2Ny9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOmFkNzE1OTA3LTM2ZDktNDE0NC05YjczLTI5NTY2ZGQyNTU4MXJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCDdsjn6voJxN59wGtC7M1whSc3j7O9/pIRpdnuolJveh6JjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFggc0GWVPvS4HiOL5jKC9+PruZMVVheSofkCM4QSQHK/oCiY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggMzVp8t9kKGwpyO2Ot1pH5JH9jKlWXD7wr58uHvlvS4B0Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQIFcspytiL804AK3FyttTAcIhnZIDLPCxBqINTpxlZOgWkX6kNSLaZNQoLZfP/DnPw2EpgaPAP2eQIGq0dsOSM8=</c2pa:manifest></metadata></svg></a><nav class=\"hx-words\" aria-label=\"Main\"><a href=\"/estate-agency\">Residential</a><a href=\"/guides/commercial-land-and-property-types\">Commercial</a><a href=\"/auctions\">Auctions</a><a href=\"/calculators\">Calculators</a><a href=\"/guides/\">Resources</a><a href=\"/news\">News</a><a href=\"/contact\">Contact</a></nav><div class=\"hx-tools\"><a class=\"hx-wa\" href=\"https://wa.me/441218150208\" aria-label=\"WhatsApp us\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.700-1.700-.8s-.4-.1-.6.1-.700.8-.8 1-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.900 2.900 0 0 0-.9 2.200 5 5 0 0 0 1.100 2.700 11.600 11.600 0 0 0 4.400 3.900c1.600.7 2.300.8 3.100.6a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .2-1.200c-.1-.1-.3-.2-.5-.300Z\"/></svg></a><a class=\"hx-calcb\" href=\"/calculators\" aria-label=\"Calculators\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\"><rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"1.5\"/><path d=\"M8.5 7.500h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 15.500h.01M12 15.500h.01M15.500 15.500h.01M8.500 18.500h.01M12 18.500h.01M15.500 18.500h.01\"/></svg><span>Calculators</span></a><a class=\"hx-val\" href=\"/sell#form\">Free valuation</a><span class=\"hx-div\" aria-hidden=\"true\"></span><button class=\"hx-menu\" type=\"button\" aria-expanded=\"false\" aria-controls=\"hx-panel\"><span class=\"hx-menu-t\">Menu</span><span class=\"hx-burger\" aria-hidden=\"true\"><i></i><i></i></span></button></div></header><div class=\"hx-panel\" id=\"hx-panel\" hidden><nav aria-label=\"Main menu\"><ol class=\"hx-nav\"><li><details><summary><small>01</small>Estate agency<b aria-hidden=\"true\"></b></summary><div><a href=\"/estate-agency\">How it works</a><a href=\"/sell\">Sell your home</a><a href=\"/instant-valuation\">Instant online valuation</a><a href=\"/buy\">Buy a property</a><a href=\"/fees\">Our fees</a><a href=\"/our-promise\">Our promise</a><a href=\"/landlords-and-investors\">Landlords and investors</a><a href=\"/areas\">Areas we cover</a></div></details></li><li><details><summary><small>02</small>Auctions<b aria-hidden=\"true\"></b></summary><div><a href=\"/auctions\">Our auction house</a><a href=\"/auctions/appraisal\">Free auction valuation</a><a href=\"/account/create?for=auctions\">Register for auctions</a><a href=\"/probate-property-auction\">Probate and inherited property</a></div></details></li><li><details><summary><small>03</small>Calculators<b aria-hidden=\"true\"></b></summary><div><a href=\"/calculators/cost-of-selling-a-house\">Cost of selling a house</a><a href=\"/calculators/stamp-duty-calculator\">Stamp duty</a><a href=\"/calculators/auction-or-estate-agent\">Auction or estate agent?</a><a href=\"/calculators/auction-buying-costs\">Auction buying costs</a><a href=\"/calculators/rental-yield-calculator\">Rental yield</a><a href=\"/calculators\">All calculators</a></div></details></li><li><details><summary><small>04</small>News<b aria-hidden=\"true\"></b></summary><div><a href=\"/news\">Property news</a><a href=\"/news/guides\">Local property guides</a><a href=\"/news#email\">News by email</a></div></details></li><li><details><summary><small>05</small>Resources<b aria-hidden=\"true\"></b></summary><div><a href=\"/guides/\">Guides</a><a href=\"/price-guide\">Price guide</a><a href=\"/faq\">FAQs</a><a href=\"/about\">Who we are</a></div></details></li><li><a class=\"hx-nav-a\" href=\"/contact\"><small>06</small>Contact us</a></li></ol><div class=\"hx-panel-foot\"><a href=\"/account\">Log in</a><a href=\"tel:+441218150208\">0121 815 0208</a><a href=\"https://wa.me/441218150208\">WhatsApp us</a></div></nav></div>";
const RS_HOME = "<div class=\"hx-hero\">\n<img class=\"hx-hero-bg\" src=\"https://images.unsplash.com/photo-1773665230660-161c58f76c5f?w=2000&q=76&auto=format&fit=crop\" alt=\"\">\n<div class=\"hx-hero-in\">\n<h1 class=\"hx-h1\"><span>Your property,</span> <span>sold properly.</span></h1>\n<p class=\"hx-tag\">Estate agency and property auctions across Staffordshire and the West Midlands. Clear fees, honest advice, no surprises.</p>\n</div>\n<div class=\"hx-doors\">\n<a class=\"hx-door\" href=\"/sell#form\"><small>Estate agency</small><b>Residential sales</b><span>Free valuation in one working day <svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></span></a>\n<a class=\"hx-door\" href=\"/sell?type=commercial#form\"><small>Estate agency</small><b>Commercial sales</b><span>Shops, offices, industrial and land <svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></span></a>\n<a class=\"hx-door hx-door-auc\" href=\"/auctions\"><small>Auction house &middot; launching soon</small><b>Property auctions</b><span>Sell on a fixed date <svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></span></a>\n</div>\n</div>\n<div class=\"hx-vline\" aria-hidden=\"true\"></div>\n<section class=\"hx-statement\">\n<h2>Run by landlords who&rsquo;ve been in your shoes</h2>\n</section>\n<section class=\"hx-media\">\n<figure class=\"hx-media-ph hx-ph-a\"><img src=\"https://images.unsplash.com/photo-1732721176814-c0bc82db3971?w=1200&q=76&auto=format&fit=crop\" alt=\"A red-brick house with a black front door\" loading=\"lazy\"></figure>\n<div class=\"hx-media-tx\">\n<p>We&rsquo;ve bought, sold and built property ourselves for a combined 20 years, so we run Assured Estates the way we always wanted an agent to work for us.</p>\n<p>That starts with a <a class=\"hx-in\" href=\"/sell\">realistic valuation in writing</a> within one working day, with the reasons behind it, and <a class=\"hx-in\" href=\"/fees\">every fee published</a> before you sign anything.</p>\n</div>\n</section>\n<div class=\"hx-wordmark\" aria-hidden=\"true\">Assured</div>\n<section class=\"hx-media hx-media-r\">\n<div class=\"hx-media-tx\">\n<p>You hear from us <a class=\"hx-in\" href=\"/our-promise\">every Friday</a> until completion, so you&rsquo;re never left chasing. One named person looks after your sale from start to finish.</p>\n<p>And if a question can&rsquo;t wait, message us on WhatsApp and a real person replies.</p>\n<p class=\"hx-links\"><a href=\"/about\">Read our story</a><a href=\"/our-promise\">Our 12 promises</a></p>\n</div>\n<figure class=\"hx-media-ph hx-ph-b\"><img src=\"https://images.unsplash.com/photo-1771354959667-96360bf59eab?w=1200&q=76&auto=format&fit=crop\" alt=\"A bright hallway with the front door open\" loading=\"lazy\"></figure>\n</section>\n<div class=\"hx-vline hx-vline-gap\" aria-hidden=\"true\"></div>\n<section class=\"hx-statement hx-three\"><h2>Three ways to sell, one team</h2><p>Whether it&rsquo;s your home, <a class=\"hx-in\" href=\"/properties/commercial\">a shop or an investment</a>, we&rsquo;ll tell you honestly <a class=\"hx-in\" href=\"/which-route\">which route</a> gets the best result.</p></section><section class=\"hx-svc \"><figure><img src=\"https://images.unsplash.com/photo-1774156720905-11b4f15b284d?w=1400&q=76&auto=format&fit=crop\" alt=\"\" loading=\"lazy\"></figure><div class=\"hx-svc-tx\"><p class=\"hx-eyebrow\">Estate agency</p><h2>Residential sales</h2><p><a class=\"hx-in\" href=\"/estate-agency\">Houses, flats and bungalows</a> sold on the open market, with one named person from valuation to completion.</p><ul><li>Written valuation within one working day</li><li>An update every Friday</li><li>No sale, no fee, no tie-in</li></ul><a class=\"hx-btn\" href=\"/sell#form\"><span>Book a free valuation</span><svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></a></div></section><section class=\"hx-svc hx-svc-r\"><figure><img src=\"https://images.unsplash.com/photo-1692630241967-8e0e62be8a93?w=1400&q=76&auto=format&fit=crop\" alt=\"\" loading=\"lazy\"></figure><div class=\"hx-svc-tx\"><p class=\"hx-eyebrow\">Estate agency</p><h2>Commercial sales</h2><p><a class=\"hx-in\" href=\"/properties/commercial\">Shops, offices, industrial units, mixed use and land</a>, marketed to <a class=\"hx-in\" href=\"/landlords-and-investors\">investors</a> and owner-occupiers.</p><ul><li>Valuation from local evidence</li><li>Investor and owner-occupier buyers</li><li>Sole agency, nothing upfront</li></ul><a class=\"hx-btn\" href=\"/sell?type=commercial#form\"><span>Value a commercial property</span><svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></a></div></section><section class=\"hx-svc hx-svc-auc\"><figure><img src=\"https://images.unsplash.com/photo-1654588833369-5174f4640cd2?w=1400&q=76&auto=format&fit=crop\" alt=\"\" loading=\"lazy\"></figure><div class=\"hx-svc-tx\"><p class=\"hx-eyebrow\">Auction house &middot; launching soon</p><h2>Property auctions</h2><p><a class=\"hx-in\" href=\"/auctions\">Online auctions</a> for homes, commercial lots and land. A fixed date, and a buyer committed on the fall of the gavel.</p><ul><li>Free auction appraisal</li><li>Legal pack and marketing included</li><li>Timed online sales</li></ul><a class=\"hx-btn\" href=\"/auctions/appraisal\"><span>Get a free auction appraisal</span><svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></a></div></section><div class=\"hx-circle-wrap\"><a class=\"hx-circle\" href=\"/contact\"><span>Not sure which route? <svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></span></a></div>\n<figure class=\"hx-full\"><img src=\"https://images.unsplash.com/photo-1689867373120-355ce130d485?w=2000&q=76&auto=format&fit=crop\" alt=\"A Victorian terraced street in spring\" loading=\"lazy\"></figure>\n<section class=\"hx-band\">\n<div class=\"hx-vline hx-vline-on\" aria-hidden=\"true\"></div>\n<h2>Start with the numbers</h2>\n<div class=\"hx-band-grid\">\n<div class=\"hx-band-col\">\n<p class=\"hx-eyebrow\">Free, no sign-up</p>\n<h3>What did homes near you sell for?</h3>\n<p><a class=\"hx-in\" href=\"/price-guide\">Real sold prices</a> on your street and nearby, straight from <a class=\"hx-in\" href=\"/market-reports\">HM Land Registry</a>.</p>\n<form class=\"hx-bar\" action=\"/price-guide\" method=\"get\"><input name=\"pc\" placeholder=\"Enter a postcode\" aria-label=\"Postcode\"><button type=\"submit\" aria-label=\"Show sold prices\"><svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></button></form>\n</div>\n<div class=\"hx-band-col\">\n<p class=\"hx-eyebrow\">One-minute check</p>\n<h3>Estate agency or auction?</h3>\n<p>Five quick questions tell you which route usually suits a home like yours.</p>\n<a class=\"hx-bar\" href=\"/which-route\"><span>Start the check</span><svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></a>\n</div>\n</div>\n<p class=\"hx-band-foot\">Selling or buying? <a href=\"/calculators\">Our calculators</a> show <a class=\"hx-in\" href=\"/calculators/stamp-duty-calculator\">stamp duty</a>, <a class=\"hx-in\" href=\"/calculators/cost-of-selling-a-house\">selling costs</a> and what you&rsquo;d keep.</p>\n</section>\n<!--RS_CALC--><!--RS_OURS--><!--RS_NEARBY--><section class=\"hx-steps\">\n<div class=\"hx-steps-l\">\n<h2>Selling with us, in three steps</h2>\n<ol>\n<li><small>01</small><div><h3>Free valuation</h3><p>We visit, then send your <a class=\"hx-in\" href=\"/sell\">written valuation</a> within one working day.</p></div></li>\n<li><small>02</small><div><h3>On the market</h3><p>Photos, floor plan, online listing and accompanied viewings, all included.</p></div></li>\n<li><small>03</small><div><h3>Sold, with an update every Friday</h3><p>One named person keeps you posted until completion.</p></div></li>\n</ol>\n</div>\n<div class=\"hx-steps-r\">\n<p class=\"hx-eyebrow\">What a Friday update looks like</p>\n<div class=\"hx-msg\"><div><b>Assured Estates</b><span>Friday, 4:02pm</span></div><p>Your listing went live on Tuesday. Two viewings are booked for next week and your floor plan is attached. We will call you on Monday after the first viewing.</p></div>\n</div>\n</section>\n<div class=\"hx-vline\" aria-hidden=\"true\"></div>\n<section class=\"hx-statement hx-fees\">\n<h2>Our fees, out in the open</h2>\n<p>Every fee is published before you sign anything. <a class=\"hx-in\" href=\"/fees\">No sale, no fee</a>, and nothing to pay upfront.</p>\n<a class=\"hx-btn\" href=\"/fees\"><span>See all our fees</span><svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></a>\n</section>\n<section class=\"hx-areas\">\n<div class=\"hx-sec-head\"><h2>Where we sell</h2><a href=\"/areas\">All the areas we cover <svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></a></div>\n<div class=\"hx-areas-grid\">\n<a href=\"/estate-agents-stoke-on-trent\"><figure><img src=\"https://images.unsplash.com/photo-1584132214649-86e5d5f185c9?w=900&q=72&auto=format&fit=crop\" alt=\"\" loading=\"lazy\" style=\"object-position:50% 55%\"></figure><small>Hanley, Burslem, Longton</small><h3>Stoke-on-Trent</h3></a>\n<a href=\"/estate-agents-birmingham\"><figure><img src=\"https://images.unsplash.com/photo-1719669753130-38c2245c014b?w=900&q=72&auto=format&fit=crop\" alt=\"\" loading=\"lazy\"></figure><small>Harborne, Erdington, Sutton Coldfield</small><h3>Birmingham</h3></a>\n<a href=\"/estate-agents-solihull\"><figure><img src=\"https://images.unsplash.com/photo-1697055783300-c9b593501aa7?w=900&q=72&auto=format&fit=crop\" alt=\"\" loading=\"lazy\" style=\"object-position:50% 55%\"></figure><small>Shirley, Knowle, Dorridge</small><h3>Solihull</h3></a>\n<a href=\"/estate-agents-coventry\"><figure><img src=\"https://images.unsplash.com/photo-1597585444434-9d80cad08290?w=900&q=72&auto=format&fit=crop\" alt=\"\" loading=\"lazy\" style=\"object-position:50% 30%\"></figure><small>Earlsdon, Tile Hill, Allesley</small><h3>Coventry</h3></a>\n<a href=\"/estate-agents-wolverhampton\"><figure><img src=\"https://images.unsplash.com/photo-1706608936557-58e29826a511?w=900&q=72&auto=format&fit=crop\" alt=\"\" loading=\"lazy\" style=\"object-position:50% 55%\"></figure><small>Tettenhall, Penn, Wednesfield</small><h3>Wolverhampton</h3></a>\n<a href=\"/estate-agents-walsall\"><figure><img src=\"https://images.unsplash.com/photo-1653478344992-f6766a5c985f?w=900&q=72&auto=format&fit=crop\" alt=\"\" loading=\"lazy\" style=\"object-position:50% 60%\"></figure><small>Aldridge, Bloxwich, Willenhall</small><h3>Walsall</h3></a>\n<a href=\"/estate-agents-staffordshire\"><figure><img src=\"https://images.unsplash.com/photo-1629845964841-7e4287c36c71?w=900&q=72&auto=format&fit=crop\" alt=\"\" loading=\"lazy\" style=\"object-position:50% 60%\"></figure><small>Stafford, Lichfield, Tamworth</small><h3>Staffordshire</h3></a>\n<a href=\"/estate-agents-warwickshire\"><figure><img src=\"https://images.unsplash.com/photo-1698515497507-31ea92e47607?w=900&q=72&auto=format&fit=crop\" alt=\"\" loading=\"lazy\" style=\"object-position:50% 45%\"></figure><small>Warwick, Rugby, Nuneaton</small><h3>Warwickshire</h3></a>\n</div>\n</section>\n<section class=\"hx-tricky\">\n<div><h2>A tricky sale?</h2><p>Plain answers for the harder situations.</p></div>\n<ul>\n<li><a href=\"/probate-property-auction\">Inherited home</a></li>\n<li><a href=\"/guides/selling-a-house-during-divorce\">Divorce</a></li>\n<li><a href=\"/guides/how-to-sell-a-property-fast\">Need to sell fast</a></li>\n<li><a href=\"/guides/selling-a-house-with-structural-problems\">Structural problems</a></li>\n<li><a href=\"/guides/selling-a-house-flat-or-hmo\">Short lease or HMO</a></li>\n<li><a href=\"/guides/tenants-in-situ-or-vacant-possession\">Tenants in place</a></li>\n<li><a href=\"/guides/landlords-selling-up-2026\">Landlord selling up</a></li>\n<li><a href=\"/guides/selling-land-without-planning\">Land</a></li>\n</ul>\n</section>\n<!--RS_NEWS-->\n<section class=\"hx-wa-band\">\n<h2>Got a question? WhatsApp us.</h2>\n<p>A real person replies. No phone call needed.</p>\n<div><a class=\"hx-btn hx-btn-wa\" href=\"https://wa.me/441218150208\"><span>WhatsApp 0121 815 0208</span></a><a class=\"hx-btn\" href=\"/sell#form\"><span>Free valuation</span><svg viewBox=\"0 0 40 12\" aria-hidden=\"true\"><path d=\"M0 6h38M33 1l5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1\"/></svg></a></div>\n</section>";
const RS_JS = "(function(){\nif(window.__rs)return;window.__rs=1;\nvar d=document,de=d.documentElement;\nfunction panel(){return d.getElementById('hx-panel')}\nfunction set(open){var p=panel(),b=d.querySelector('.hx-menu');if(!p)return;p.hidden=!open;if(b)b.setAttribute('aria-expanded',open?'true':'false');de.classList.toggle('hx-open',open);}\nd.addEventListener('click',function(e){\nvar t=e.target;if(!t||!t.closest)return;\nif(t.closest('.hx-menu')){var p=panel();set(!!(p&&p.hidden));return;}\nvar pn=panel();if(pn&&!pn.hidden&&!t.closest('#hx-panel'))set(false);\nvar tab=t.closest('.hx-sold-tabs button');\nif(tab){var sec=tab.closest('.hx-sold'),town=tab.getAttribute('data-town')||'';\n[].forEach.call(sec.querySelectorAll('.hx-sold-tabs button'),function(b){var on=b===tab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});\n[].forEach.call(sec.querySelectorAll('.hx-sold-card'),function(c){c.hidden=(c.getAttribute('data-town')||'')!==town;});return;}\nvar mb=t.closest('[data-rs-map]');\nif(mb){var box=mb.closest('.rs-map'),kind=mb.getAttribute('data-rs-map'),src=box.getAttribute(kind==='sv'?'data-sv':'data-map');if(!src)return;\nvar f=box.querySelector('iframe');if(!f){f=d.createElement('iframe');f.setAttribute('loading','lazy');f.setAttribute('allowfullscreen','');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');box.appendChild(f);}\nf.title=kind==='sv'?'Street View':'Map';f.src=src;box.classList.add('rs-map-on');\n[].forEach.call(box.querySelectorAll('[data-rs-map]'),function(b){b.setAttribute('aria-pressed',b===mb?'true':'false');});}\n});\nd.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});\nfunction sc(){var h=d.getElementById('hx-hdr');if(h&&!h.classList.contains('hx-inner'))h.classList.toggle('hx-solid',window.scrollY>Math.max(200,window.innerHeight-90));}\nwindow.addEventListener('scroll',sc,{passive:true});sc();\n})();";
const RS_SOLD = [{"slug":"market-street-longton-3-bed","street":"Market Street","town":"Longton","price":95000,"kind":"3 bed flat","noun":"flat","ours":true,"note":"Sold to a private investor","lede":"A spacious three-bedroom flat in the heart of Longton, sold by Assured Estates for &pound;95,000 to a private investor.","facts":[["Bedrooms","3"],["Type","Flat"],["Sold by","Assured Estates"]],"about":["A spacious three-bedroom flat in the heart of Longton, finished throughout with fresh d&eacute;cor and new carpets.","There is a modern fitted kitchen with a built-in oven, ceramic hob and wood-effect flooring, a shower room, and three good-sized bedrooms. Two of the bedrooms have roof windows that bring in plenty of light. Electric panel heating runs throughout.","Longton&rsquo;s shops, the station and the A50 are all close by."],"alt":["The fitted kitchen","The landing","The shower room","Bedroom one","Bedroom one from the door","Bedroom two","Bedroom two with its roof window","Bedroom three"],"where":"Market Street, Longton, Stoke-on-Trent","zoom":16},{"slug":"market-street-longton-1-bed","street":"Market Street","town":"Longton","price":80000,"kind":"1 bed flat","noun":"flat","ours":true,"note":"Guide price achieved","lede":"A bright one-bedroom flat close to Longton town centre, sold by Assured Estates for &pound;80,000, the full guide price.","facts":[["Bedrooms","1"],["Type","Flat"],["Result","Guide price achieved"]],"about":["A bright one-bedroom flat close to Longton town centre, with a generous living space and a large bay window overlooking the street.","There is a modern fitted kitchen with a built-in oven and ceramic hob, a shower room, and new carpets and neutral d&eacute;cor throughout. Heating is by electric panel heaters.","It sold at the full guide price."],"alt":["The living room and its bay window","The living room","The living room from the window","The living room towards the kitchen","The fitted kitchen","The shower room"],"where":"Market Street, Longton, Stoke-on-Trent","zoom":16},{"slug":"shenstone-valley-road-halesowen","street":"Shenstone Valley Road","town":"Halesowen","price":315000,"kind":"3 bed semi-detached house","noun":"home","ours":false,"note":"Redeveloped by our founders","wideLast":true,"lede":"A fully refurbished three-bedroom semi-detached house in Halesowen, sold for &pound;315,000.","facts":[["Bedrooms","3"],["Floor area","978 sq ft"],["EPC rating","C"]],"about":["A three-bedroom semi-detached house, refurbished from top to bottom and sold chain-free.","Downstairs there is an entrance hall, a WC, a living room, and an open-plan kitchen, dining and family room across the back of the house. Upstairs are three good-sized bedrooms and the family bathroom.","Outside there is a large frontage and an enclosed, easy-to-keep rear garden. Leasowes High School is a short walk away, and Rowley Regis and Old Hill stations are both within a mile and a half."],"alt":["The front of the house","The kitchen and family room","The kitchen","The living room","The downstairs WC","The landing","The front bedroom","The rear bedroom","Bedroom three","The bathroom","The rear garden"],"where":"Shenstone Valley Road, Halesowen B62 9TF","ll":"52.460979,-2.024809","zoom":16},{"slug":"pitcairn-road-smethwick","street":"Pitcairn Road","town":"Smethwick","price":385000,"kind":"3 bed semi-detached house","noun":"home","ours":false,"note":"Redeveloped by our founders","plan":true,"wideLast":true,"lede":"A fully refurbished and extended three-bedroom semi-detached house in Smethwick, sold for &pound;385,000.","facts":[["Bedrooms","3"],["Type","Semi-detached"],["Tenure","Freehold"]],"about":["A three-bedroom semi-detached house, refurbished throughout and extended at the back.","The front reception room has a wide bay window. Behind it, a large open-plan kitchen and dining room runs the full width of the house, with an island, two roof windows and bi-fold doors on to the garden. There is also a downstairs WC and plenty of storage.","Upstairs are three bedrooms and the family bathroom. Outside there is a block-paved driveway at the front, and a patio and lawn at the back."],"alt":["The front of the house and driveway","The living room and its bay window","The hallway and stairs","The open-plan kitchen and dining room","The kitchen from the dining area","The family area and bi-fold doors","The kitchen island","The downstairs WC","Bedroom one","Bedroom two","Bedroom three","The bathroom","The rear garden and patio"],"where":"Pitcairn Road, Smethwick B67 5NE","ll":"52.4779,-1.986905","zoom":16},{"slug":"regent-drive-tividale","street":"Regent Drive","town":"Tividale","price":360000,"kind":"4 bed semi-detached house","noun":"home","ours":false,"note":"Redeveloped by our founders","plan":true,"lede":"A refurbished and extended four-bedroom semi-detached house in Tividale, sold for &pound;360,000.","facts":[["Bedrooms","4"],["Bathrooms","2"],["Tenure","Freehold"]],"about":["A four-bedroom semi-detached house, extended over two floors and refurbished throughout.","Downstairs there is a living room with a bay window, an open-plan kitchen and dining room, a utility room and a WC. Upstairs are four bedrooms, one with its own shower room, and the family bathroom.","Outside there is a block-paved driveway and a garage at the front, and a long lawned garden with a patio at the back."],"alt":["The front of the house","The back of the house from the garden","The back of the house","The rear garden","The patio and garden","The garden from the patio","The landing","The front bedroom and its bay window","A bedroom","A bedroom with its own shower room","A bedroom","A bedroom","The shower room","The shower","The shower room","The bathroom"],"where":"Regent Drive, Tividale, Oldbury B69 1TH","ll":"52.510701,-2.054866","zoom":16},{"slug":"century-way-halesowen","street":"Century Way","town":"Halesowen","price":285000,"kind":"4 bed town house","noun":"home","ours":true,"note":"Three floors, garage and garden","plan":true,"lede":"A four-bedroom town house over three floors in Halesowen, sold by Assured Estates for &pound;285,000.","facts":[["Bedrooms","4"],["Bathrooms","2"],["Floors","3"],["Tenure","Freehold"],["EPC rating","C"],["Sold by","Assured Estates"]],"about":["A modern four-bedroom town house arranged over three floors, with a garage and a driveway at the side.","On the ground floor there is an entrance hall, a WC, a fitted kitchen and a living room that opens onto the garden. The first floor has two bedrooms and the family bathroom. On the top floor are two more bedrooms, one with its own shower room, and a storage room.","Outside there is an enclosed garden at the back, with fenced boundaries."],"alt":["The living room","The kitchen","The kitchen","The ground floor WC","The hall and stairs","A first floor room used as a lounge","A first floor room used as a lounge","The landing","A bedroom","A bedroom","A bedroom with fitted wardrobes","A bedroom","The bathroom","The shower room","The view from an upstairs window","The back of the house","The rear garden"],"where":"Century Way, Halesowen B63 2TQ","zoom":16},{"slug":"downing-street-halesowen","street":"Downing Street","town":"Halesowen","price":285000,"kind":"3 bed house","noun":"home","ours":true,"note":"Sun room, kitchen with island and garden","plan":true,"lede":"A three-bedroom house in Halesowen, sold by Assured Estates for &pound;285,000.","facts":[["Bedrooms","3"],["Bathrooms","1"],["Reception rooms","2"],["Sold by","Assured Estates"]],"about":["A three-bedroom house with a bay-fronted living room, a separate dining room and a sun room at the back.","The kitchen has a central island and leads to a ground floor WC. Upstairs there are three bedrooms and the family bathroom.","Outside there is a garden at the front and an enclosed garden at the back."],"alt":["The front of the house","The front garden","The kitchen","The kitchen","The kitchen","The kitchen","The kitchen","The ground floor WC","The bathroom","The rear garden","The back of the house"],"where":"Downing Street, Halesowen B63 3TA","zoom":16},{"slug":"drayton-road-longton","street":"Drayton Road","town":"Longton","price":120000,"kind":"Semi-detached bungalow","noun":"home","ours":true,"note":"Driveway, carport, garage and landscaped garden","lede":"A semi-detached bungalow in Longton, Stoke-on-Trent, sold by Assured Estates for &pound;120,000.","facts":[["Type","Semi-detached bungalow"],["Parking","Driveway and garage"],["Sold by","Assured Estates"]],"about":["A semi-detached bungalow set back behind a planted front garden, with a long driveway, a carport and a garage.","Inside there is a living room with a bay window and a feature fireplace, a fitted kitchen and carpeted bedrooms.","At the back is a paved patio with a pergola, leading to a landscaped garden with gravel paths and mature planting."],"alt":["The front of the bungalow","The living room","The kitchen","A bedroom","A bedroom","The patio","The rear garden"],"where":"Drayton Road, Longton, Stoke-on-Trent ST3 1BA","zoom":16},{"slug":"cradley-park-road-netherton","street":"Cradley Park Road","town":"Netherton, Dudley","price":220000,"kind":"Terraced house","noun":"home","ours":false,"note":"Landscaped garden and garden room","lede":"A well-kept terraced house with a landscaped garden in Netherton, Dudley, sold for &pound;220,000.","facts":[["Type","Terraced house"],["Tenure","Freehold"]],"about":["A well-presented terraced house set back behind a lawned front garden.","Inside there is a bright living room with a feature fireplace, a cloakroom and a modern bathroom with a bath and a fitted vanity unit.","The back garden is a real feature: planted borders, a lawn with stepping stones, a garden room and a covered seating area."],"alt":["The front of the house and its garden","The living room","The cloakroom","The bathroom","The back of the house and garden","The covered seating area in the garden"],"where":"Cradley Park Road, Netherton, Dudley DY2 9SP","zoom":16},{"slug":"foley-street-fenton","street":"Foley Street","town":"Fenton","price":85000,"kind":"2 bed terraced house","noun":"home","ours":true,"note":"Living room with fireplace and a fitted kitchen","lede":"A two-bedroom terraced house in Fenton, Stoke-on-Trent, sold by Assured Estates for &pound;85,000.","facts":[["Type","Terraced house"],["Bedrooms","2"],["Sold by","Assured Estates"]],"about":["A traditional two-bedroom terraced house with a brick front and decorative banding, on a residential street in Fenton.","Downstairs, a bright living room with wood-effect flooring and a feature fireplace opens to a fitted kitchen with a gas hob, a built-in oven and a tiled floor.","Upstairs are two bedrooms and a tiled bathroom with a white suite. The house has central heating and was sold empty, ready for its next owner."],"alt":["The front of the house","The living room","The kitchen","A bedroom","A bedroom","The bathroom"],"where":"Foley Street, Fenton, Stoke-on-Trent ST4 3DX","zoom":16},{"slug":"mount-pleasant-redditch-hotel","street":"Mount Pleasant","town":"Redditch","price":985000,"kind":"Hotel business &middot; 12 rooms","noun":"hotel","ours":true,"note":"Commercial sale","lede":"A 12-room hotel business on Mount Pleasant in Redditch, sold by Assured Estates for &pound;985,000.","facts":[["Type","Hotel business"],["Letting rooms","12"],["Sold by","Assured Estates"]],"about":["A hotel business with 12 letting rooms on Mount Pleasant, close to Redditch town centre.","The rooms are a mix of singles, doubles and family rooms. Each is fitted out to the same standard, with a desk, wardrobe, wall-mounted television and its own tiled shower room.","The building has a smart double-fronted entrance with two further shopfronts alongside the hotel entrance."],"alt":["The front of the hotel, with the signs blurred","A double room","A double room with a view over the town","A family room with a double and a single bed","A single room","A single room with a desk","A desk, television and wardrobe in one of the rooms","A desk and wardrobe in one of the rooms","A wall-mounted television in one of the rooms","The corridor to the rooms","An en-suite shower","An en-suite shower","An en-suite basin and WC","An en-suite basin"],"where":"Mount Pleasant, Redditch","zoom":15},{"slug":"restaurant-stoke-on-trent","street":"Restaurant","town":"Stoke-on-Trent","price":750000,"kind":"Restaurant &middot; double shopfront","noun":"restaurant","ours":true,"note":"Commercial sale","lede":"A large, fully fitted restaurant with a double shopfront in Stoke-on-Trent, sold by Assured Estates for &pound;750,000.","facts":[["Type","Restaurant"],["Frontage","Double shopfront"],["Sold by","Assured Estates"]],"about":["A large, fully fitted restaurant in Stoke-on-Trent, set behind a double shopfront.","Inside there is a big open dining room, a bar and reception counter, and a waiting lounge with sofas.","Behind the dining room is a full commercial kitchen in stainless steel, with extraction, refrigeration and separate prep and wash-up areas."],"alt":["The main dining room","The double shopfront, with the signs blurred","The dining room from the centre","Tables along the back wall of the dining room","Tables by the front windows","The dining room looking towards the bar","The dining room and bar area","Window tables at the front","The bar and reception counter","The waiting lounge with sofas","Drinks fridges by the lounge","The commercial kitchen","The kitchen prep and storage area"],"where":"Stoke-on-Trent","zoom":12,"nomap":true},{"slug":"takeaway-unit-basford","street":"Basford","town":"Stoke-on-Trent","price":80000,"kind":"Takeaway unit &middot; 3 rooms above","noun":"property","ours":true,"note":"Commercial sale","lede":"A takeaway unit in Basford, Stoke-on-Trent, with three newly developed rooms upstairs, sold by Assured Estates for &pound;80,000.","facts":[["Type","Takeaway unit"],["Upstairs","3 newly developed rooms"],["Sold by","Assured Estates"]],"about":["A ground-floor takeaway unit in Basford with its own shopfront, a tiled serving area and a fitted counter, ready for a new operator.","Upstairs, three newly developed rooms and a bathroom have been finished with fresh d&eacute;cor, new flooring and double glazing, giving the building a second source of income.","To the rear there is a private paved yard with an outbuilding. A mixed-use building like this suits an owner-operator or an investor alike."],"alt":["The shopfront, with the signs blurred","The serving counter and shop floor","One of the upstairs rooms","The upstairs bathroom","The rear yard and outbuilding"],"where":"Basford, Stoke-on-Trent","zoom":14,"nomap":true},{"slug":"commercial-building-cradley-heath","street":"Cradley Heath","town":"West Midlands","price":350000,"kind":"Commercial building &middot; two floors","noun":"property","ours":true,"note":"Commercial sale","lede":"A two-storey commercial building in Cradley Heath, sold by Assured Estates for &pound;350,000.","facts":[["Type","Commercial building"],["Plans","Restaurant, caf&eacute; and 12-bedroom hotel"],["Sold by","Assured Estates"]],"about":["A detached two-storey commercial building in Cradley Heath with a wide glazed frontage, a covered entrance and parking alongside.","It was sold as a commercial property and is now being split: a restaurant and caf&eacute; on the ground floor, with a 12-bedroom hotel on the floor above.","A building with trading space below and rooms above gives a buyer more than one source of income from a single purchase."],"alt":["The front of the building, with the signs covered"],"where":"Cradley Heath, West Midlands","zoom":14,"nomap":true}];
const RS_WM = (/<svg class="hx-wm"[\s\S]*?<\/svg>/.exec(RS_HDR) || [""])[0];
const RS_FONTS = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Gilda+Display&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">';

// ---- colours ----
const RS_HEX = {
  "12213F": "1E2328", "0B1730": "14181C", "181A1F": "1E2328", "1B2E55": "2F4558", "1E3A6E": "2F4558", "2C406A": "2F4558", "1747B0": "2F4558",
  "C9A66B": "8FA5B7", "E2C892": "C9D3DC", "806127": "2F4558", "94712F": "2F4558", "8A6A2F": "2F4558", "7A5C24": "2F4558", "8A6A33": "2F4558", "B08D4A": "8FA5B7",
  "F6F3EC": "FFFFFF", "FBF8F1": "F7F8F9", "F3F1EA": "F1F3F5", "F1E8D8": "EEF1F4", "ECE6D8": "EEF1F4", "E7EBF2": "EEF1F4", "EEE9DD": "EEF1F4", "EEE9DF": "EEF1F4", "F3EFE6": "F1F3F5", "EAE6DD": "E6E9EC",
  "DDD7CB": "D8DDE2", "E4DED1": "D8DDE2", "CFC8B8": "C6CDD4", "E4DFD4": "D8DDE2", "CBC4B6": "C6CDD4", "DCD6CA": "D8DDE2", "C9C3B6": "C6CDD4", "CFC8BA": "C6CDD4", "CFC8B9": "C6CDD4",
  "E5DFD3": "D8DDE2", "D8D4CC": "D8DDE2", "E7E2D8": "E1E5E9", "E3DED3": "D8DDE2", "DFDACF": "D8DDE2", "C9C6BE": "C6CDD4", "C3CADA": "C9D3DC", "D5DCE8": "D8DDE2", "C8CFDC": "C9D3DC",
  "5B5E66": "56606A", "5B5F68": "56606A", "55585F": "56606A", "5F626A": "56606A",
};
const RS_RGB = { "18,33,63": "30,35,40", "24,26,31": "30,35,40", "201,166,107": "143,165,183", "176,141,74": "143,165,183", "226,200,146": "201,211,220", "30,58,110": "47,69,88", "246,243,236": "255,255,255", "10,30,80": "30,35,40" };
// A gold button with navy words becomes a steel blue button with white words.
function rsButton(b) {
  const gold = /background(?:-color)?\s*:\s*(?:#C9A66B|var\(--coral[^)]*\))/i.test(b), hover = /background(?:-color)?\s*:\s*#(?:E2C892|B08D4A|D4B47C|D9B878|B8955A)/i.test(b);
  if (!gold && !hover) return b;
  return b.replace(/(background(?:-color)?\s*:\s*)var\(--coral[^)]*\)/gi, "$1#2F4558").replace(/#C9A66B/gi, "#2F4558").replace(/(background(?:-color)?\s*:\s*)#(?:E2C892|B08D4A|D4B47C|D9B878|B8955A)/gi, "$1#3D566C")
    .replace(/(^|[;{\s"'\\])color\s*:\s*(?:#12213F|#181A1F|#1E3A6E|#0B1730|var\(--blue[^)]*\)|var\(--ink[^)]*\))/gi, "$1color:#fff");
}
function rsColours(t) {
  t = t.replace(/\{[^{}]*\}/g, rsButton).replace(/style=\\?"[^"]*?"/g, rsButton);
  t = t.replace(/#([0-9a-fA-F]{6})\b/g, (m, h) => { const v = RS_HEX[h.toUpperCase()]; return v ? "#" + v : m; });
  t = t.replace(/(rgba?\(\s*)(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g, (m, a, r, g, b) => { const v = RS_RGB[r + "," + g + "," + b]; return v ? a + v : m; });
  // square corners; circles (50%) stay round
  t = t.replace(/border-radius(\s*:\s*)([^;}"'\\<]+)/g, (m, c, v) => (/50%/.test(v) || /^0(\s|!|$)/.test(v.trim()) ? m : "border-radius" + c + "0" + (/!\s*important/.test(v) ? "!important" : "")));
  // type
  t = t.replace(/(["'])Schibsted Grotesk\1/g, "Inter").replace(/(?<!@font-face\{)font-family:Montserrat/g, "font-family:Inter");
  t = t.replace(/family=Schibsted\+Grotesk:wght@400;500;600;700;800&(?:amp;)?family=Spline\+Sans\+Mono:wght@500/g, "family=Gilda+Display&family=Inter:wght@300;400;500;600;700&family=Spline+Sans+Mono:wght@500");
  return t;
}
function rsEsc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function rsPath(p) { p = String(p || "/").replace(/\.html$/, ""); return p.length > 1 ? p.replace(/\/$/, "") : p; }
// Text for the inside of a bundled page's template (a JSON string).
function rsJson(s) { return JSON.stringify(s).slice(1, -1).replace(/<\//g, "<\\u002F").replace(/<!/g, "<\\u0021"); }

// ---- the "1% + VAT" headline wording (titles, descriptions, main headings; the fees pages are left alone) ----
const RS_FEE_KEEP = /^\/(fees|faq|terms|seller-terms|auction-terms|instruct|guides\/estate-agent-fees|guides\/.*fees)/;
function rsFeeLine(s) {
  return s
    .replace(/Sell on the Open Market for 1% \+ VAT/g, "Sell on the Open Market, Every Fee Published")
    .replace(/: sell for 1% \+ VAT/g, ": clear fees, no sale no fee")
    .replace(/, plus estate agency at 1% \+ VAT/g, ", plus estate agency")
    .replace(/ \| 1% \+ VAT/g, " | Clear, published fees")
    .replace(/, for 1% \+ VAT/g, "")
    .replace(/ for 1% \+ VAT, no sale no fee/g, " with every fee published, no sale no fee")
    .replace(/ for 1% \+ VAT with no sale no fee/g, " with every fee published and no sale no fee")
    .replace(/ for 1% \+ VAT\b/g, " with every fee published")
    .replace(/Estate agency 1% \+ VAT, no sale no fee/g, "Estate agency with every fee published, no sale no fee")
    .replace(/\. 1% \+ VAT, no sale no fee/g, ". Every fee published, no sale no fee")
    .replace(/, and our 1% \+ VAT, no sale no fee service/g, ", and our no sale, no fee service")
    .replace(/, with our 1% \+ VAT agency fee and 1\.5% \+ VAT auction fee compared/g, ", with agency and auction fees compared")
    .replace(/estate agency at 1% and auction at 1\.5%/g, "estate agency and auction")
    .replace(/ launching soon at 1\.5% \+ VAT/g, " launching soon");
}
function rsFees(html, p) {
  if (RS_FEE_KEEP.test(p)) return html;
  return html
    .replace(/<title>[^<]*<\/title>/g, rsFeeLine)
    .replace(/<meta (?:name|property)="(?:description|og:title|og:description|twitter:title|twitter:description)" content="[^"]*"/g, rsFeeLine)
    .replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/g, (m) => (m.length < 600 ? rsFeeLine(m) : m))
    // the same three places inside a bundled page's template
    .replace(/<title>[^<]*<\\u002Ftitle>/g, rsFeeLine)
    .replace(/<meta (?:name|property)=\\"(?:description|og:title|og:description|twitter:title|twitter:description)\\" content=\\"(?:[^"\\]|\\[^"])*\\"/g, rsFeeLine)
    .replace(/<h1\b[^>]*>[\s\S]*?<\\u002Fh1>/g, (m) => (m.length < 900 ? rsFeeLine(m) : m));
}

// ---- recently sold nearby (HM Land Registry figures already kept for the price guide) ----
const RS_TOWNS = [["ST1", "Hanley"], ["ST3", "Longton"], ["ST4", "Stoke"], ["ST6", "Burslem"], ["ST5", "Newcastle"]];
const RS_TYPE = { D: "Detached house", S: "Semi-detached house", T: "Terraced house", F: "Flat" };
let RS_NEAR = { at: 0, html: "" };
function rsTitle(s) { return String(s || "").toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase()); }
function rsDate(n) { const s = String(n), M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; return +s.slice(6, 8) + " " + M[+s.slice(4, 6) - 1] + " " + s.slice(0, 4); }
async function rsNearby() {
  if (RS_NEAR.html && Date.now() - RS_NEAR.at < 6 * 3600 * 1000) return RS_NEAR.html;
  try {
    const sets = await Promise.all(RS_TOWNS.map(async ([d, town]) => {
      const r = await fetch(RS_SOLD_DATA + d + ".json", { cf: { cacheTtl: 21600, cacheEverything: true } });
      if (!r.ok) return [];
      const j = await r.json();
      return (j.s || []).filter((x) => x[9] === "A" && RS_TYPE[x[3]] && x[8]).slice(0, 6).map((x) => ({ d: x[0], p: x[1], t: RS_TYPE[x[3]], ten: x[4] === "F" ? "Freehold" : "Leasehold", st: rsTitle(x[8]), town, dist: d }));
    }));
    const all = [].concat(...sets);
    if (all.length < 6) return RS_NEAR.html;
    const card = (x, show) => '<li class="hx-sold-card" data-town="' + x.town + '"' + (show ? "" : " hidden") + '><p class="hx-sold-price">&pound;' + Number(x.p).toLocaleString("en-GB") + '</p><p class="hx-sold-st">' + rsEsc(x.st) + ", " + x.town + '</p><p class="hx-sold-meta">' + x.t + " &middot; " + x.ten + " &middot; " + x.dist + '</p><p class="hx-sold-date">Sold ' + rsDate(x.d) + "</p></li>";
    const top = all.slice().sort((a, b) => b.d - a.d).slice(0, 6);
    const year = String(top[0].d).slice(0, 4);
    const html = '<section class="hx-sold" id="recently-sold-nearby"><div class="hx-sold-head"><p class="hx-eyebrow">Local market</p><h2>Recently sold nearby</h2><p>The latest completed sales near you, straight from HM Land Registry. Updated every month.</p><div class="hx-sold-tabs"><button type="button" class="on" data-town="" aria-pressed="true">All towns</button>' +
      RS_TOWNS.map(([d, t]) => '<button type="button" data-town="' + t + '" aria-pressed="false">' + t + "</button>").join("") + '</div></div><ul class="hx-sold-grid">' +
      top.map((x) => card(Object.assign({}, x, { town: x.town }), true).replace('data-town="' + x.town + '"', 'data-town=""')).join("") + all.map((x) => card(x, false)).join("") +
      '</ul><p class="hx-sold-foot"><a href="/price-guide">See every sale on your street</a> &middot; Contains HM Land Registry data &copy; Crown copyright and database right ' + year + ". This data is licensed under the Open Government Licence v3.0.</p></section>";
    RS_NEAR = { at: Date.now(), html };
    return html;
  } catch (e) { return RS_NEAR.html; }
}

// ---- sold homes ----
function rsImg(slug, n, small) { return "/sold-media/" + slug + "/" + String(n).padStart(2, "0") + (small ? "-s" : "") + ".jpg"; }
function rsSoldCard(h) {
  return '<li class="hx-ours-card"><a href="/sold/' + h.slug + '"><div class="hx-ours-img"><img src="' + rsImg(h.slug, 1, true) + '" alt="' + rsEsc(h.alt[0]) + '" loading="lazy" width="800" height="600"><span class="hx-ours-tag">Sold</span></div><p class="hx-sold-price">&pound;' + h.price.toLocaleString("en-GB") + '</p><p class="hx-sold-st">' + h.street + ", " + h.town + '</p><p class="hx-sold-meta">' + h.kind + (h.ours ? " &middot; Sold by Assured Estates" : "") + '</p><p class="hx-ours-g">' + h.note + "</p></a></li>";
}
function rsSoldGrid(list) { return '<ul class="hx-ours-grid hx-ours-3">' + list.map(rsSoldCard).join("") + "</ul>"; }
function rsOurs() {
  return '<section class="hx-ours" id="recently-sold"><div class="hx-sold-head"><p class="hx-eyebrow">Sold</p><h2>Recently sold</h2><p>Homes and commercial property we have sold, and projects our founders have delivered.</p></div>' + rsSoldGrid(RS_SOLD) + '<p class="hx-ours-more"><a class="hx-btn" href="/sold"><span>See all sold homes</span>' + RS_ARROW + "</a></p></section>";
}
const RS_ARROW = '<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M0 6h38M33 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1"/></svg>';
function rsMapBox(h) {
  if (h.nomap || !RS_ENV || !RS_ENV.GOOGLE_MAPS_KEY) return "";
  const k = encodeURIComponent(RS_ENV.GOOGLE_MAPS_KEY), q = encodeURIComponent(h.where);
  const map = "https://www.google.com/maps/embed/v1/place?key=" + k + "&q=" + q + "&zoom=" + (h.zoom || 15);
  // Street View on sold pages: switch RS_SV (thanby 20 Dec 2026 chose to keep it on; its caption can show a nearby house number).
  const sv = RS_SV && h.ll ? "https://www.google.com/maps/embed/v1/streetview?key=" + k + "&location=" + h.ll + (h.heading != null ? "&heading=" + h.heading : "") + "&fov=80" : "";
  return '<section class="cs-map" aria-label="Map"><h2>Where it is</h2><p class="cs-map-note">' + rsEsc(h.street + ", " + h.town) + ". The map shows the street, not the exact " + (h.noun === "hotel" ? "building" : "house") + ".</p>" +
    '<div class="rs-map" data-map="' + rsEsc(map) + '"' + (sv ? ' data-sv="' + rsEsc(sv) + '"' : "") + '><div class="rs-map-btns"><button type="button" class="hx-btn" data-rs-map="map"><span>Show map</span>' + RS_ARROW + "</button>" + (sv ? '<button type="button" class="hx-btn" data-rs-map="sv"><span>Show Street View</span>' + RS_ARROW + "</button>" : "") + '</div><p class="rs-map-small">The map comes from Google and loads only when you ask for it.</p></div></section>';
}
function rsSoldPage(h) {
  const facts = [["Sold for", "&pound;" + h.price.toLocaleString("en-GB")]].concat(h.facts);
  const gal = h.alt.map((a, i) => '<figure' + (i === h.alt.length - 1 && h.wideLast ? ' class="cs-wide"' : "") + '><a href="' + rsImg(h.slug, i + 1) + '"><img src="' + rsImg(h.slug, i + 1, true) + '" alt="' + rsEsc(a) + '" loading="lazy"></a></figure>').join("");
  const others = RS_SOLD.filter((x) => x.slug !== h.slug).slice(0, 3);
  return '<main class="hx-home hx-pg cs">' +
    '<nav class="cs-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/sold">Sold</a><span>/</span>' + h.street + "</nav>" +
    '<section class="cs-top"><div class="cs-top-tx"><p class="hx-eyebrow">' + (h.ours ? "Sold by Assured Estates" : "Sold &middot; " + h.note) + "</p><h1>" + h.street + ", " + h.town + '</h1><p class="cs-lede">' + h.lede + '</p><dl class="cs-facts">' + facts.map((f) => "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "</dd></div>").join("") + "</dl></div>" +
    '<figure class="cs-hero"><img src="' + rsImg(h.slug, 1) + '" alt="' + rsEsc(h.alt[0]) + '" width="1600" height="1200"><span class="hx-ours-tag">Sold</span></figure></section>' +
    '<section class="cs-cols"><div><h2>About this ' + h.noun + "</h2>" + h.about.map((p) => "<p>" + p + "</p>").join("") + "</div>" +
    '<aside class="cs-cta"><h2>Thinking of selling nearby?</h2><p>We will tell you what your property is worth, in writing, within one working day. It is free and there is no obligation.</p><a class="hx-btn cs-btn" href="/sell#form"><span>Book a free valuation</span>' + RS_ARROW + '</a><a class="hx-btn hx-btn-wa" href="https://wa.me/441218150208"><span>WhatsApp us</span></a></aside></section>' +
    '<section class="cs-galwrap"><h2>Photos</h2><div class="cs-gal">' + gal + "</div></section>" +
    (h.plan ? '<section class="cs-plan"><h2>Floorplan</h2><figure><img src="/sold-media/' + h.slug + '/floorplan.png" alt="Floorplan of ' + rsEsc(h.street) + '" loading="lazy"></figure><p>For guidance only. Not to scale.</p></section>' : "") +
    rsMapBox(h) +
    '<section class="hx-ours cs-more"><div class="hx-sold-head"><h2>More sold property</h2></div>' + rsSoldGrid(others) + "</section></main>";
}
function rsSoldIndex() {
  return '<main class="hx-home hx-pg cs"><nav class="cs-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span>Sold</nav><section class="cs-index"><p class="hx-eyebrow">Sold</p><h1>Recently sold</h1><p class="cs-lede">Homes and commercial property we have sold, and projects our founders have delivered.</p></section>' +
    '<section class="hx-ours cs-list">' + rsSoldGrid(RS_SOLD) + '</section><section class="hx-statement hx-fees"><h2>Want yours on this page?</h2><p>A written valuation within one working day, with the reasons behind it. No sale, no fee.</p><a class="hx-btn" href="/sell#form"><span>Book a free valuation</span>' + RS_ARROW + "</a></section></main>";
}
// A sold page borrows the frame (header, footer, styles) of an ordinary page of the site.
async function rsFrame(request, inner, env, ctx) {
  const url = new URL(request.url), src = new Request(url.origin + "/glossary", { headers: request.headers });
  const res = await inner.fetch(src, env, ctx);
  if (!res || res.status !== 200) return null;
  return res;
}
function rsMeta(html, title, desc, path) {
  const canon = "https://assuredestates.co.uk" + path;
  let h = html.replace(/<title>[^<]*<\/title>/, "<title>" + rsEsc(title) + "</title>");
  h = h.replace(/(<meta name="description" content=")[^"]*"/, "$1" + rsEsc(desc) + '"');
  h = h.replace(/(<link rel="canonical" href=")[^"]*"/, "$1" + canon + '"');
  h = h.replace(/(<meta property="og:title" content=")[^"]*"/, "$1" + rsEsc(title) + '"').replace(/(<meta property="og:description" content=")[^"]*"/, "$1" + rsEsc(desc) + '"').replace(/(<meta property="og:url" content=")[^"]*"/, "$1" + canon + '"');
  h = h.replace(/(<meta name="twitter:title" content=")[^"]*"/, "$1" + rsEsc(title) + '"').replace(/(<meta name="twitter:description" content=")[^"]*"/, "$1" + rsEsc(desc) + '"');
  h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
  return h;
}
async function rsSoldRoute(request, p, inner, env, ctx) {
  let m, main, title, desc;
  if (p === "/sold") { main = rsSoldIndex(); title = "Recently sold homes and commercial property | Assured Estates"; desc = "Homes sold by Assured Estates and projects delivered by our founders across Staffordshire and the West Midlands, with photos and sold prices."; }
  else if ((m = /^\/sold\/([a-z0-9-]+)$/.exec(p))) {
    const h = RS_SOLD.find((x) => x.slug === m[1]);
    if (!h) return null;
    main = rsSoldPage(h); title = h.street + ", " + h.town + ": sold for £" + h.price.toLocaleString("en-GB") + " | Assured Estates"; desc = h.lede.replace(/&pound;/g, "£").replace(/&rsquo;/g, "’");
  } else return null;
  const frame = await rsFrame(request, inner, env, ctx);
  if (!frame) return null;
  let html = await frame.text();
  const a = html.indexOf("<main"), b = html.indexOf("</main>");
  if (a < 0 || b < 0) return null;
  // everything the frame page carried between its header and footer goes; the sold page takes its place
  html = html.slice(0, a) + main + html.slice(b + 7);
  html = rsMeta(html, title, desc, p);
  html = rsIco(rsAuc(await rsHtml(html, p, true)));
  const hd = new Headers(frame.headers); hd.delete("content-length"); hd.delete("etag"); hd.delete("content-encoding");
  hd.set("content-type", "text/html; charset=utf-8"); hd.set("cache-control", "public, max-age=300");
  return new Response(html, { status: 200, headers: hd });
}
async function rsMedia(request, p, ctx) {
  const m = /^\/sold-media\/([a-z0-9-]+)\/([a-z0-9-]+\.(jpg|png))$/.exec(p);
  if (!m || (m[1] !== "auction-examples" && !RS_SOLD.some((x) => x.slug === m[1]))) return new Response("Not found", { status: 404 });
  const key = new Request(new URL(request.url).origin + p + "?v=cdb8642bac9ce7d7a92ed998f7dde5b0ba152ce7");
  let cache = null;
  try { cache = caches.default; const hit = await cache.match(key); if (hit) return hit; } catch (e) {}
  const r = await __rsLocal(RS_MEDIA + m[1] + "/" + m[2]);
  if (!r.ok) return new Response("Not found", { status: 404 });
  const out = new Response(r.body, { status: 200, headers: { "content-type": m[3] === "png" ? "image/png" : "image/jpeg", "cache-control": "public, max-age=2592000, immutable", "x-content-type-options": "nosniff" } });
  try { if (cache) { const put = cache.put(key, out.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(put); } } catch (e) {}
  return out;
}

// ---- maps on town and contact pages (only when the Google Maps key is set on the Worker) ----
const RS_TOWN_MAP = /^\/(?:estate-agents|property-auction)-([a-z-]+)$/;
function rsPlaceMap(html, p) {
  if (!RS_ENV || !RS_ENV.GOOGLE_MAPS_KEY || html.indexOf("rs-map") >= 0) return html;
  let q = "", head = "", zoom = 12;
  const m = RS_TOWN_MAP.exec(p);
  if (m) { const name = rsTitle(m[1].replace(/-/g, " ")).replace(/ Upon /g, " upon ").replace(/ Under /g, "-under-").replace(/ On /g, "-on-"); q = name + ", UK"; head = "Map of " + name; if (/shire$/.test(m[1])) zoom = 9; }
  else if (p === "/contact" || p === "/areas") { q = "Staffordshire and West Midlands, UK"; head = "The area we cover"; zoom = 8; }
  if (!q) return html;
  const src = "https://www.google.com/maps/embed/v1/place?key=" + encodeURIComponent(RS_ENV.GOOGLE_MAPS_KEY) + "&q=" + encodeURIComponent(q) + "&zoom=" + zoom;
  const box = '<section class="rs-mapband" aria-label="Map"><div class="rs-mapband-in"><h2>' + head + '</h2><div class="rs-map" data-map="' + rsEsc(src) + '"><div class="rs-map-btns"><button type="button" class="hx-btn" data-rs-map="map"><span>Show map</span>' + RS_ARROW + '</button></div><p class="rs-map-small">The map comes from Google and loads only when you ask for it.</p></div></div></section>';
  const i = html.indexOf("</main>");
  return i < 0 ? html : html.slice(0, i) + box + html.slice(i);
}

// ---- the page ----
// Homepage calculator: the Growth block's "what could you walk away with" calculator, in the new look.
// Fee box keeps the Growth default of 1% (thanby 20 Dec 2026: keep 1% + VAT on the site for now).
function rsCalc() {
  try {
    if (typeof gcHtml !== "function" || typeof gcJs !== "function" || typeof GC_CSS !== "string" || typeof grHead !== "function" || typeof grBody !== "function") return "";
    let c = gcHtml("sell", { h: "What could you walk away with?", p: "Put in the price you hope for and the costs of selling. Every figure can be changed.", more: [["/calculators/stamp-duty-calculator", "Stamp duty calculator"], ["/calculators", "All calculators"]] });
    return '<section class="hx-calc"><div class="hx-calc-in">' + c + "</div></section>";
  } catch (e) { return ""; }
}
// ---- auction date wording ----
// Swaps "launching soon" for the first auction date on every page. OFF until the auction pages are released: set RS_AUC to true.
const RS_AUC = true;
const RS_AUC_WHEN = "late June 2027";
function rsAuc(h) {
  if (!RS_AUC || !/launching soon|>Soon</i.test(h)) return h;
  const W = RS_AUC_WHEN;
  return h
    .replace(/Warwickshire\. Launching soon\./g, "Warwickshire. First auction: " + W + ".")
    .replace(/>Soon</g, ">June 2027<")
    .replace(/Property Auctions in the West Midlands: Launching Soon/g, "Property Auctions in the West Midlands: First Auction June 2027")
    .replace(/, and no dates are fixed yet\. Book a free valuation now and we will tell you as soon as the first date is set\./g, ". Book a free valuation now to enter your property.")
    .replace(/(Auction house &middot; |Auction house · )launching soon/g, "$1first sale June 2027")
    .replace(/(At auction|Auction) \(launching soon\)/g, "$1 (first sale June 2027)")
    .replace(/(Property auctions|Auctions): launching soon/g, "$1: first sale " + W)
    .replace(/\b(is|are) launching soon/g, (m, v) => (v === "is" ? "starts in " : "start in ") + W)
    .replace(/(\. |, |>|")((?:Online |online |Property |property )*)auctions launching soon/g, (m, pre, adj) => pre + (pre === ", " ? "first auction " : "First auction ") + W)
    .replace(/Launching soon\. A binding/g, "First auction " + W + ". A binding")
    .replace(/>\s*Launching soon\s*</g, ">Now taking entries<")
    .replace(/Launching soon/g, "First auction " + W)
    .replace(/launching soon/g, "starting " + W);
}
// ---- end auction date wording ----
// ---- /auctions overview page (approved mock-up, 20 December 2026) ----
const RS_AUP = true;
const RS_AUP_CSS = `figure.ae-hero-img{display:none!important}
.aup-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;border:1px solid #D8DDE2;padding:8px;margin:10px 0 18px;background:#fff}
.aup-bar b{background:#1E2328;color:#fff;font:600 12px/1 Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:11px 12px;margin-right:8px}
html.rs body .aup-bar a:not(#x){font:600 14.5px/1 Inter,sans-serif;color:#1E2328;text-decoration:none;padding:10px 12px}
html.rs body .aup-bar a.on:not(#x){background:#1E2328;color:#fff}
.aup-bar .sp{flex:1}
.aup-hero{position:relative;color:#fff;padding:56px 48px 0;background-color:#14181C;background-repeat:no-repeat;background-size:100% 100%,auto 100%;background-position:0 0,right top;margin:0 0 22px;background-image:linear-gradient(90deg,rgba(20,24,28,1) 0%,rgba(20,24,28,1) 34%,rgba(20,24,28,.55) 52%,rgba(20,24,28,0) 68%),url(/sold-media/pitcairn-road-smethwick/01.jpg)}
.aup-hero .aup-pill{display:inline-block;background:#fff;color:#1E2328;font:600 11.5px/1 Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:8px 10px}
html.rs body .aup-hero h1:not(#x):not(#y){color:#fff;font-size:54px;line-height:1.05;margin:18px 0 14px;max-width:520px}
html.rs body .aup-hero p.aup-lede:not(#x){color:#E6EAEE;font-size:18px;line-height:1.5;max-width:480px;margin:0 0 26px}
.aup-btns{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:44px;max-width:520px}
html.rs body .aup-btns a:not(#x){display:inline-flex;align-items:center;justify-content:center;font:600 16px/1 Inter,sans-serif;padding:17px 24px;text-decoration:none;border:1px solid #fff}
html.rs body .aup-btns a.p:not(#x){background:#fff;color:#1E2328}
html.rs body .aup-btns a.s:not(#x){background:#2F4558;border-color:#2F4558;color:#fff}
html.rs body .aup-btns a.g:not(#x){background:transparent;color:#fff}
.aup-dates{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:#14181C;margin:0 -48px;border-top:1px solid rgba(255,255,255,.18)}
.aup-dates div{padding:18px 24px 20px 48px;border-right:1px solid rgba(255,255,255,.14)}
.aup-dates div:last-child{border-right:0}
.aup-dates small{display:block;font:600 11.5px/1 Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#C9D3DC;margin-bottom:8px}
.aup-dates b{display:block;font-family:"Gilda Display",Georgia,serif!important;font-weight:400!important;font-size:22px;line-height:1.2;color:#fff}
.aup-dates span{display:block;font-size:14px;color:#C9D3DC;margin-top:4px}
.aup-how{margin:34px 0 10px}
html.rs body .aup-how h2:not(#x):not(#y){font-size:34px;margin:0 0 6px}
.aup-how>p{color:#56606A;font-size:17px;margin:0 0 20px;max-width:720px}
.aup-ex{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.aup-ex figure{margin:0;border:1px solid #D8DDE2;background:#fff;display:flex;flex-direction:column}
.aup-ex .im{position:relative;height:300px;overflow:hidden;background:#F1F3F5;border-bottom:1px solid #D8DDE2}
.aup-ex .im img{width:100%;display:block}
.aup-ex figure>i{display:block;background:#1E2328;color:#fff;font:600 10.5px/1 Inter,sans-serif;font-style:normal;letter-spacing:.1em;text-transform:uppercase;padding:8px 12px}
.aup-rel{border:1px solid #D8DDE2;margin:18px 0}
.aup-rel>summary{cursor:pointer;font:600 17px/1 Inter,sans-serif;color:#1E2328;padding:18px 16px}
.aup-rel>section{padding:0 16px 8px}
.aup-ex figcaption{padding:14px 16px 18px}
.aup-ex figcaption small{font:600 11.5px/1 Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#2F4558}
.aup-ex figcaption b{display:block;font:600 17px/1.25 Inter,sans-serif;color:#1E2328;margin:8px 0 6px}
.aup-ex figcaption span{font-size:14.5px;line-height:1.45;color:#56606A}
.aup-how .aup-foot{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-top:18px;font-size:14px;color:#56606A}
html.rs body .aup-how .aup-foot a:not(#x){font:600 15px/1 Inter,sans-serif;color:#1E2328;border:1px solid #1E2328;padding:13px 18px;text-decoration:none}
@media (max-width:900px){
.aup-hero{padding:190px 20px 0;margin-left:-4px;margin-right:-4px;background-size:100% 100%,100% auto;background-position:0 0,top center;background-image:linear-gradient(180deg,rgba(20,24,28,.05) 0,rgba(20,24,28,.2) 110px,rgba(20,24,28,1) 215px,rgba(20,24,28,1) 100%),url(/sold-media/pitcairn-road-smethwick/01-s.jpg)}
html.rs body .aup-hero h1:not(#x):not(#y){font-size:38px}
html.rs body .aup-hero p.aup-lede:not(#x){font-size:17px}
html.rs body .aup-btns a:not(#x){flex:1 1 100%}
.aup-btns{margin-bottom:28px}
.aup-dates{grid-template-columns:minmax(0,1fr);margin:0 -20px}
.aup-dates div{padding:14px 20px;border-right:0;border-bottom:1px solid rgba(255,255,255,.14)}
.aup-ex{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;padding-bottom:8px;-webkit-overflow-scrolling:touch}
.aup-ex figure{flex:0 0 74%;scroll-snap-align:start}
.aup-ex .im{height:250px}
.aup-ex figcaption{padding:12px}
.aup-ex figcaption b{font-size:15.5px}
.aup-ex figcaption span{font-size:13.5px}
html.rs body .aup-how h2:not(#x):not(#y){font-size:28px}
html.rs body .aup-bar a:not(#x){padding:10px 9px;font-size:14px}
.aup-bar .sp{display:none}
.ae-hero>.ae-acts{display:none!important}
}`;
// On a phone the sign-up form moves up to sit straight after the example screens, and the related pages fold away.
const RS_AUP_JS = `(function(){function go(){try{if(!window.matchMedia("(max-width:900px)").matches||document.querySelector(".aup-rel"))return;var how=document.getElementById("see-how"),f=document.getElementById("gf");if(how&&f){f.style.margin="18px 0 26px";how.parentNode.insertBefore(f,how.nextSibling)}var rel=document.querySelector("section.gl");if(rel){var d=document.createElement("details");d.className="aup-rel";var s=document.createElement("summary");s.textContent="Related pages and guides";d.appendChild(s);rel.parentNode.insertBefore(d,rel);d.appendChild(rel);var h=rel.querySelector("h2");if(h)h.parentNode.removeChild(h)}}catch(e){}}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})();`;
function rsAucPage(h) {
  if (!RS_AUP || h.indexOf('<div class="ae-hero">') < 0 || h.indexOf("aup-hero") >= 0) return h;
  const a = h.indexOf('<div class="ae-hero">'), b = h.indexOf('<div class="grid ae-acts">', a);
  if (b < 0 || b - a > 3000) return h;
  const bar = '<div class="aup-bar"><b>Auctions</b><a class="on" href="/auctions">Overview</a><a href="/auctions/lots">All lots</a><a href="/auctions/residential">Residential</a><a href="/auctions/commercial">Commercial</a><a href="/auctions/results">Results</a><span class="sp"></span><a href="/account/login">Log in</a></div>';
  const top = '<div class="aup-hero"><span class="aup-pill">Entries now open</span><h1>First auction: ' + RS_AUC_WHEN + '</h1>' +
    '<p class="aup-lede">Online property auctions for Staffordshire, the West Midlands and Warwickshire. Enter a property now, or register to bid and be first to see the catalogue.</p>' +
    '<div class="aup-btns"><a class="p" href="/auctions/appraisal">Enter a property</a><a class="s" href="/account/create?for=auctions">Register to bid</a><a class="g" href="/auctions/lots">View the catalogue</a></div>' +
    '<div class="aup-dates"><div><small>Now</small><b>Entries open</b><span>Free appraisal within one working day</span></div>' +
    '<div><small>4 to 6 weeks before</small><b>Catalogue published</b><span>Viewings and legal packs for every lot</span></div>' +
    '<div><small>Late June 2027</small><b>Auction day</b><span>Online bidding. Exact date to be announced</span></div></div></div>';
  h = h.slice(0, a) + bar + '<div class="ae-hero">\n' + top + "\n" + h.slice(b);
  h = h.replace('<p class="aua-now">Now is the time to act.</p>', "");
  // "We offer": five points
  h = h.replace(/(<ul class="aua-list">)([\s\S]*?)(<\/ul>)/, (m, o, body, c) => {
    const li = body.match(/<li>[\s\S]*?<\/li>/g) || [];
    return li.length === 10 ? o + [0, 1, 4, 6, 7].map((k) => li[k]).join("") + c : m;
  });
  const items = [
    ["Step 1", "Every lot has its own page", "Photos, guide price, legal pack and every cost, before you bid."],
    ["Step 2", "Set your highest bid", "We bid for you only as far as needed. You see what is due before you confirm."],
    ["Step 3", "Follow the bidding live", "Every bid appears as it happens, with a clear message when the bid is with you."],
    ["Step 4", "Sold, and the result is published", "Contracts are exchanged when the lot sells. We publish every result."]];
  const how = '<section class="aup-how" id="see-how"><h2>See how an auction works</h2><p>Four screens from our online auction room, shown with example lots so you know what to expect before the first sale.</p><div class="aup-ex">' +
    items.map((t, k) => '<figure><i>Example screen</i><div class="im"><img src="/sold-media/auction-examples/ex' + (k + 1) + '.jpg" alt="Example screen: ' + t[1].toLowerCase() + '" loading="lazy"></div><figcaption><small>' + t[0] + "</small><b>" + t[1] + "</b><span>" + t[2] + "</span></figcaption></figure>").join("") +
    '</div><div class="aup-foot"><a href="/lot-14-32-lode-lane-solihull">See a full example lot</a><span>The lots and figures shown are examples, not real sales.</span></div></section>';
  const w = h.indexOf('id="why-auction"'), we = w < 0 ? -1 : h.indexOf("</section>", w);
  if (we >= 0) h = h.slice(0, we + 10) + how + h.slice(we + 10);
  h = h.replace("</head>", '<style id="aup-css">' + RS_AUP_CSS + "</style></head>");
  h = h.replace("</body>", "<script>" + RS_AUP_JS + "</script></body>");
  return h;
}
// ---- end /auctions overview page ----

async function rsHtml(html, path, mapped) {
  if (typeof html !== "string" || html.indexOf("</head>") < 0 || html.indexOf("<body") < 0) return html;
  if (html.indexOf('id="rs-css"') >= 0) return html;
  const p = rsPath(path);
  let h = html, home = false;
  if (p === "/") {
    const a = h.indexOf("<main"), b = h.indexOf("</main>");
    if (a >= 0 && b > a) {
      const old = h.slice(a, b);
      const news = /<section class="egh egh-news" id="latest">[\s\S]*?<\/section>\s*<script>[\s\S]*?<\/script>/.exec(old);
      const calc = rsCalc();
      let main = RS_HOME.replace("<!--RS_CALC-->", calc).replace("<!--RS_OURS-->", rsOurs()).replace("<!--RS_NEARBY-->", await rsNearby()).replace("<!--RS_NEWS-->", news ? news[0] : "");
      h = h.slice(0, a) + '<main class="hx-home">' + main + h.slice(b);
      home = true;
      if (calc) h = grBody(grHead(h, GC_CSS, "gc-css"), gcJs());
    }
  }
  h = rsFees(h, p);
  if (home) {
    h = h.replace(/<title>[^<]*<\/title>/, "<title>Assured Estates: estate agents and property auctions for Staffordshire and the West Midlands</title>");
    h = h.replace(/(<meta name="description" content=")[^"]*"/, '$1Estate agents for homes and commercial property, and a property auction house, across Staffordshire and the West Midlands. Every fee published, no sale no fee."');
  }
  h = rsPlaceMap(h, p);
  // footer: the name without the icon
  if (RS_WM) h = h.replace(/<svg class="aef-mark"[\s\S]*?<\/svg>/, RS_WM).replace(/<svg class=\\"aef-mark\\"[\s\S]*?<\\u002Fsvg>/, () => rsJson(RS_WM));
  h = rsColours(h);
  const cls = "rs" + (home ? " rs-home" : " rs-in");
  h = h.replace(/<html\b([^>]*)>/, (m, a) => (/class="/.test(a) ? "<html" + a.replace(/class="/, 'class="' + cls + " ") + ">" : "<html" + a + ' class="' + cls + '">'));
  const head = RS_FONTS + '<style id="rs-css">' + RS_CSS + "</style>";
  const hdr = RS_HDR.replace('class="hx-hdr"', 'class="hx-hdr' + (home ? "" : " hx-solid hx-inner") + '"');
  const js = "<script>" + RS_JS + "</script>";
  const i = h.indexOf("</head>");
  h = h.slice(0, i) + head + h.slice(i);
  h = h.replace(/<body\b[^>]*>/, (m) => m + hdr);
  const j = h.lastIndexOf("</body>");
  h = j < 0 ? h + js : h.slice(0, j) + js + h.slice(j);
  // bundled pages rebuild themselves from a template kept in a script: the same goes into the template
  const t = h.indexOf('<script type="__bundler/template">');
  if (t >= 0) {
    const th = h.indexOf("<\\u002Fhead>", t);
    if (th >= 0) {
      h = h.slice(0, th) + rsJson(head) + h.slice(th);
      const tb = h.indexOf("<body", th);
      if (tb >= 0) { const te = h.indexOf(">", tb) + 1; h = h.slice(0, te) + rsJson(hdr + js) + h.slice(te); }
      h = h.replace(/(<script type="__bundler\/template">"<!DOCTYPE html>\\n<html\b)/, '$1 class=\\"' + cls + '\\"');
    }
  }
  return h;
}
async function rsFetch(request, env, ctx, inner) {
  if (!RS_ON) return inner.fetch(request, env, ctx);
  RS_ENV = env || {};
  const url = new URL(request.url), p = rsPath(url.pathname);
  if (request.method === "GET" || request.method === "HEAD") {
    try {
      if (RS_ICON_ON && RS_ICONS[url.pathname]) return rsIcon(url.pathname);
      if (p.indexOf("/sold-media/") === 0) return await rsMedia(request, p, ctx);
      if (p === "/sold" || p.indexOf("/sold/") === 0) {
        if (url.pathname !== p) return Response.redirect(url.origin + p, 301);
        const r = await rsSoldRoute(request, p, inner, env, ctx);
        if (r) return r;
      }
    } catch (e) {}
  }
  const res = await inner.fetch(request, env, ctx);
  if (request.method !== "GET" || !res) return res;
  const type = res.headers.get("content-type") || "";
  const isHtml = type.includes("text/html"), isCss = type.includes("text/css"), isMap = p === "/sitemap.xml" && res.status === 200;
  if (!(isHtml && (res.status === 200 || res.status === 404)) && !(isCss && res.status === 200) && !isMap) return res;
  const spare = res.clone();
  try {
    const text = await res.text();
    let out;
    if (isMap) {
      const add = ["/sold", "/properties", "/properties/commercial", "/auctions/lots", "/auctions/residential", "/auctions/commercial", "/auctions/results", "/auctions/appraisal"].concat(RS_SOLD.map((h) => "/sold/" + h.slug)).filter((u) => !text.includes(u + "</loc>")).map((u) => "<url><loc>https://assuredestates.co.uk" + u + "</loc><lastmod>2026-12-20</lastmod></url>").join("");
      out = add && text.includes("</urlset>") ? text.replace("</urlset>", add + "</urlset>") : text;
    } else { out = isCss ? rsColours(text) : rsIco(rsAuc(await rsHtml(text, url.pathname))); if (isHtml && p === "/auctions" && res.status === 200) out = rsAucPage(out); }
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); hd.delete("content-encoding");
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return spare; }
}
// ---------- end of Restyle v1 ----------

import __fs from 'node:fs';
async function __rsLocal(u){ try { return new Response(__fs.readFileSync(u.slice(7))); } catch (e) { return new Response('', { status: 404 }); } }
export { rsHtml, rsColours, rsFeeLine, RS_SOLD };
export default Object.assign({}, RS_INNER, { fetch(request, env, ctx) { return rsFetch(request, env, ctx, RS_INNER); } });
