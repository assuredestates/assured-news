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
DE13:"Villages around Burton",DE14:"Burton town",DE15:"Stapenhill and Winshill",
// Added 23 Dec 2026: the 57 districts in Shropshire, Worcestershire and south Warwickshire that have a /house-prices/ report
// (names as in site-data/reports/index.json).
B49:"Alcester",B50:"Bidford-on-Avon",B60:"Bromsgrove and Lickey End",B61:"Bromsgrove north and Catshill",B80:"Studley",B95:"Henley-in-Arden",B96:"Astwood Bank and Feckenham",B97:"Redditch west and Webheath",B98:"Redditch east and Church Hill",CV36:"Shipston-on-Stour",
DY10:"Kidderminster east and Cookley",DY11:"Kidderminster west and Hartlebury",DY12:"Bewdley",DY13:"Stourport-on-Severn",DY14:"Cleobury Mortimer and Far Forest",
SY1:"Shrewsbury town centre and north",SY2:"Shrewsbury east and Monkmoor",SY3:"Shrewsbury south and west, and Bayston Hill",SY4:"Wem, Baschurch and Shawbury",SY5:"Pontesbury and Minsterley",SY6:"Church Stretton",SY7:"Craven Arms and Clun",SY8:"Ludlow",SY10:"Oswestry south and Morda",SY11:"Oswestry, Gobowen and St Martin's",SY12:"Ellesmere",SY13:"Whitchurch and Prees",
TF1:"Wellington and Hadley",TF2:"Donnington, St Georges and Priorslee",TF3:"Telford town centre and Stirchley",TF4:"Dawley and Lawley",TF5:"Admaston and Shawbirch",TF6:"High Ercall and Allscott",TF7:"Madeley and Sutton Hill, Telford",TF8:"Ironbridge and Coalbrookdale",TF9:"Market Drayton",TF10:"Newport",TF11:"Shifnal",TF12:"Broseley",TF13:"Much Wenlock",
WR1:"Worcester city centre",WR2:"Worcester west, Rushwick and Powick",WR3:"Worcester north and Fernhill Heath",WR4:"Worcester east and Warndon",WR5:"Worcester south, Kempsey and Whittington",WR6:"Martley and the Teme Valley",WR7:"Inkberrow and Crowle",WR8:"Upton upon Severn",WR9:"Droitwich Spa",WR10:"Pershore",WR11:"Evesham",WR12:"Broadway",WR13:"Colwall, Welland and outer Malvern",WR14:"Great Malvern",WR15:"Tenbury Wells",
WV15:"Bridgnorth east and Alveley",WV16:"Bridgnorth west and Highley"};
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
// The 57 districts added on 23 Dec 2026 have no /estate-agents- town page: each links to the /house-prices/ report of
// its town or county instead (the same town as in site-data/reports/index.json), and never falls into a rule above.
const ENG_REPORT_OF = [[/^B6[01]$/, "bromsgrove", "Bromsgrove"], [/^B9[78]$/, "redditch", "Redditch"], [/^DY1[01]$/, "kidderminster", "Kidderminster"], [/^(B49|B50|B80|B95|CV36)$/, "warwickshire", "Warwickshire"],
  [/^WR[1-5]$/, "worcester", "Worcester"], [/^(B96|DY1[23]|WR([6-9]|1[0-5]))$/, "worcestershire", "Worcestershire"], [/^SY[1-3]$/, "shrewsbury", "Shrewsbury"], [/^TF([1-5]|7)$/, "telford", "Telford"],
  [/^(DY14|SY([4-8]|1[0-3])|TF([689]|1[0-3])|WV1[56])$/, "shropshire", "Shropshire"]];
function engReportOf(d) { for (const [re, slug, label] of ENG_REPORT_OF) if (re.test(d)) return [slug, label]; return null; }
function engTownOf(d) { if (engReportOf(d)) return null; for (const [re, slug, label] of ENG_TOWN_OF) if (re.test(d)) return [slug, label]; return null; }
// q: what the visitor typed. load(district) -> {d, u, s:[rows]} or null.
async function engLookup(q, load) {
  const v = String(q || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  let d, inw = "", m = ENG_PC_RE.exec(v);
  if (m) { d = m[1]; inw = m[2]; } else if ((m = ENG_D_RE.exec(v))) d = m[1]; else return { error: "postcode" };
  if (!ENG_NAMES[d]) return { error: "area", district: d };
  const f = await load(d);
  if (!f || !f.s) return { error: "source" };
  const rows = f.s, latest = f.u || rows[0][0], from12 = engYmdBack(latest, 12), sectorKey = inw ? inw[0] : "";
  const out = { query: inw ? d + " " + inw : d, district: d, name: ENG_NAMES[d], upd: String(latest).slice(0, 6).replace(/^(\d{4})(\d\d)$/, "$1-$2"), town: engTownOf(d) }, rep = engReportOf(d);
  if (rep) out.rep = rep;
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
h+='<div class="eg-next"><a class="p" href="/sell"><b>Get a figure for your home</b><span>Free written valuation within one working day</span></a>'+(d.town||d.rep?'<a href="'+(d.town?'/estate-agents-'+d.town[0]:'/house-prices/'+d.rep[0])+'"><b>The '+esc((d.town||d.rep)[1])+' market</b><span>Prices postcode by postcode</span></a>':'')+'<a href="/calculators"><b>What would you keep?</b><span>Selling costs and stamp duty calculators</span></a></div>';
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
    const s = h.indexOf('<style>\n.bj-pg{'), e = s < 0 ? -1 : h.indexOf("</script>", s);
    if (s < 0 || e < 0) return html;
    if (path === "/price-guide") {
      h = h.slice(0, s) + ENG_CSS + engBox("pg").replace('data-eg="pg"', 'data-eg="pg" data-scroll="1"') + ENG_JS + h.slice(e + 9);
      h = h.split("enter a postcode to see recent sold prices from HM Land Registry, with the lowest, middle and highest. No sign-up needed.").join(ENG_PG_DESC)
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
