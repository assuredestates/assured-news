// ---- Batch three (1): day and time choice for the valuation visit on the /register seller form. ----
// Opening hours: Monday to Saturday, 8am to 6pm. It is a preference, not a booked appointment: we confirm by phone.
// The two answers are added to the notes when the form is sent, so the existing /register/submit needs no change.
const BJ_SLOT_AT = '<div class="rg-f"><label for="s-call">Best time to call</label>';
const BJ_SLOT_FIELDS = `<div class="rg-f"><label for="s-vday">Preferred day for the valuation visit <i>(optional)</i></label><input id="s-vday" type="date" data-bj-slot="day"><span class="rg-err">We are closed on Sundays. Please pick Monday to Saturday.</span></div>
<div class="rg-f"><label for="s-vtime">Preferred time <i>(optional)</i></label><select id="s-vtime" data-bj-slot="time"><option value="">No preference</option><option>8am to 10am</option><option>10am to 12pm</option><option>12pm to 2pm</option><option>2pm to 4pm</option><option>4pm to 6pm</option></select></div>
<p class="rg-f full" style="margin:-4px 0 0;font-size:14px;color:#5B5E66">We visit Monday to Saturday, 8am to 6pm, and confirm the appointment with you by phone or WhatsApp.</p>
`;
const BJ_SLOT_SCRIPT = `<script>(function(){var d=document.getElementById('s-vday'),t=document.getElementById('s-vtime');if(!d||!t)return;
var n=new Date();n.setDate(n.getDate()+1);var iso=function(x){return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2)};d.min=iso(n);var m=new Date();m.setDate(m.getDate()+60);d.max=iso(m);
var bad=function(){var p=d.value.split('-');return p.length===3&&new Date(+p[0],p[1]-1,+p[2]).getDay()===0};
d.addEventListener('change',function(){d.parentNode.classList.toggle('bad',bad());var e=d.parentNode.querySelector('.rg-err');if(e)e.style.display=bad()?'block':''});
var f=d.form;if(!f)return;f.addEventListener('submit',function(){var ta=f.querySelector('textarea[name="notes"]');if(!ta)return;
ta.value=ta.value.replace(/\\s*\\[Preferred visit: [^\\]]*\\]/,'');if(bad())d.value='';if(!d.value&&!t.value)return;
var p=d.value.split('-'),day=d.value?new Date(+p[0],p[1]-1,+p[2]).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}):'any day';
ta.value=(ta.value+' [Preferred visit: '+day+', '+(t.value||'any time')+']').trim()},true)})();</script>`;
function bjSlots(html) {
  if (html.includes('data-bj-slot') || html.split(BJ_SLOT_AT).length !== 2) return html;
  return html.replace(BJ_SLOT_AT, () => BJ_SLOT_FIELDS + BJ_SLOT_AT).replace("</body>", () => BJ_SLOT_SCRIPT + "</body>");
}

// ---- Batch three (2): instant price guide. /price-guide asks for a postcode; /price-guide/data returns what homes
// in that postcode sold for, from HM Land Registry Price Paid Data (Open Government Licence). Not a valuation. ----
const BJ_PG_API = "https://landregistry.data.gov.uk/data/ppi/transaction-record.json";
const BJ_PG_RE = /^([A-Z]{1,2}\d[A-Z\d]?) ?(\d[A-Z]{2})$/;
function bjPgPostcode(s) { const m = BJ_PG_RE.exec(String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "")); return m ? m[1] + " " + m[2] : ""; }
// The API wraps some values ({_value}, [{_value}], {prefLabel}); this unwraps whatever shape arrives.
function bjPgVal(v) { for (let i = 0; i < 4 && v && typeof v === "object"; i++) v = Array.isArray(v) ? v[0] : (v._value !== undefined ? v._value : (v.prefLabel !== undefined ? v.prefLabel : (v.label !== undefined ? v.label : null))); return v == null ? "" : v; }
function bjPgTitle(s) { return String(s || "").toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()); }
// Dates arrive as "Thu, 16 May 2024" (or ISO). Read as plain calendar dates, with no time zone involved.
const BJ_PG_MON = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12" };
function bjPgDate(v) { const t = String(bjPgVal(v)); let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t); if (m) return m[1] + "-" + m[2] + "-" + m[3];
  m = /(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})/.exec(t); const mo = m && BJ_PG_MON[m[2].toLowerCase()]; return mo ? m[3] + "-" + mo + "-" + ("0" + m[1]).slice(-2) : ""; }
function bjPgSummarise(items, postcode, now) {
  const cut = new Date(now - 10 * 365.25 * 864e5).toISOString().slice(0, 10);
  const rows = [];
  for (const it of items || []) {
    const a = it.propertyAddress || {}, price = Number(bjPgVal(it.pricePaid)), date = bjPgDate(it.transactionDate);
    if (!(price > 0) || !date || date < cut) continue;
    const paon = String(bjPgVal(a.paon)), no = [bjPgVal(a.saon), paon].filter(Boolean).join(", ");
    rows.push({ price, date, address: bjPgTitle([no, bjPgVal(a.street)].filter(Boolean).join(/^\d/.test(paon) || !paon ? " " : ", ")), type: String(bjPgVal(it.propertyType)).toLowerCase().replace(/-/g, " "), tenure: String(bjPgVal(it.estateType)).toLowerCase() });
  }
  rows.sort((x, y) => (x.date < y.date ? 1 : -1));
  const five = new Date(now - 5 * 365.25 * 864e5).toISOString().slice(0, 10);
  const recent = rows.filter((r) => r.date >= five), base = recent.length >= 3 ? recent : rows;
  const p = base.map((r) => r.price).sort((x, y) => x - y);
  const mid = p.length ? (p.length % 2 ? p[(p.length - 1) / 2] : Math.round((p[p.length / 2 - 1] + p[p.length / 2]) / 2)) : 0;
  return { postcode, count: rows.length, years: base === recent ? 5 : 10, used: base.length, low: p[0] || 0, high: p[p.length - 1] || 0, middle: mid, sales: rows.slice(0, 12) };
}
async function bjPriceData(request) {
  const json = (o, status, age) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": age ? "public, max-age=" + age : "no-store", "x-robots-tag": "noindex" } });
  const postcode = bjPgPostcode(new URL(request.url).searchParams.get("postcode"));
  if (!postcode) return json({ error: "postcode" }, 400);
  try {
    const r = await fetch(BJ_PG_API + "?propertyAddress.postcode=" + encodeURIComponent(postcode) + "&_pageSize=200&_sort=-transactionDate", { headers: { accept: "application/json" }, cf: { cacheTtl: 86400, cacheEverything: true } });
    if (!r.ok) return json({ error: "source" }, 502);
    const d = await r.json();
    return json(bjPgSummarise(d && d.result && d.result.items, postcode, Date.now()), 200, 86400);
  } catch (e) { return json({ error: "source" }, 502); }
}
const BJ_PG_FORM = `<style>
.bj-pg{background:#fff;border:1px solid #E4DED1;border-radius:22px;padding:26px;margin:20px 0 10px}
.bj-pg form{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap}.bj-pg .f{flex:1 1 220px;min-width:0;display:flex;flex-direction:column;gap:6px}
.bj-pg label{font-weight:600;font-size:15px}.bj-pg input{font:inherit;font-size:18px;text-transform:uppercase;border:1.5px solid #CFC8B9;border-radius:10px;padding:12px 14px;width:100%;box-sizing:border-box;min-width:0}
.bj-pg input:focus{outline:0;border-color:#1E3A6E;box-shadow:0 0 0 3px rgba(30,58,110,.18)}
.bj-pg button{font:inherit;font-weight:700;font-size:17px;background:#C9A66B;color:#181A1F;border:0;border-radius:12px;padding:14px 24px;cursor:pointer}.bj-pg button[disabled]{opacity:.6;cursor:wait}
.bj-pg .msg{margin:14px 0 0;font-size:16px;color:#3A3D45}.bj-pg .msg.bad{color:#B3261E;font-weight:600}
.bj-pgr{margin:22px 0 0}.bj-pgr[hidden]{display:none}
.bj-pgs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:0 0 18px}.bj-pgs div{background:#12213F;color:#fff;border-radius:16px;padding:16px;min-width:0}
.bj-pgs span{display:block;font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:#E2C892;margin:0 0 4px}.bj-pgs b{font-size:24px;line-height:1.2;overflow-wrap:anywhere}
.bj-pgt{width:100%;border-collapse:collapse;font-size:15.5px}.bj-pgt th{text-align:left;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:#5B5E66;padding:8px 8px 8px 0;border-bottom:2px solid #E3DED3}
.bj-pgt td{padding:10px 8px 10px 0;border-bottom:1px solid #EEE9DF;vertical-align:top}.bj-pgt td:last-child,.bj-pgt th:last-child{text-align:right;padding-right:0;white-space:nowrap;font-weight:700}
.bj-pgt small{display:block;color:#5B5E66;font-size:13.5px}
.bj-pgn{font-size:14.5px;color:#3A3D45;line-height:1.55;margin:14px 0 0}
.bj-pgc{display:flex;gap:12px;flex-wrap:wrap;margin:18px 0 0}.bj-pg .bj-pgc a{font-weight:700;text-decoration:none!important;border-radius:12px;padding:13px 20px;background:#12213F;color:#fff!important}
@media (max-width:700px){.bj-pg{padding:20px 16px;border-radius:18px}.bj-pg button{width:100%}.bj-pgs{grid-template-columns:minmax(0,1fr)}.bj-pgs b{font-size:22px}}
</style>
<div class="bj-pg"><form id="bj-pgf" novalidate><div class="f"><label for="bj-pgp">Postcode</label><input id="bj-pgp" name="postcode" autocomplete="postal-code" maxlength="8" placeholder="ST4 5AB" required></div><button type="submit">Show sold prices</button></form>
<p class="msg" id="bj-pgm" role="status" aria-live="polite">Enter the full postcode, for example ST4 5AB.</p>
<div class="bj-pgr" id="bj-pgr" hidden><div class="bj-pgs"><div><span>Lowest</span><b id="bj-pg-lo"></b></div><div><span>Middle price</span><b id="bj-pg-mid"></b></div><div><span>Highest</span><b id="bj-pg-hi"></b></div></div>
<table class="bj-pgt"><thead><tr><th>Sold</th><th>Property</th><th>Price</th></tr></thead><tbody id="bj-pgb"></tbody></table>
<p class="bj-pgn" id="bj-pgn"></p>
<div class="bj-pgc"><a href="/sell">Book a free valuation of your home</a></div></div></div>
<script>(function(){var f=document.getElementById('bj-pgf');if(!f)return;var $=function(i){return document.getElementById(i)},m=$('bj-pgm'),r=$('bj-pgr'),b=f.querySelector('button');
var gbp=function(n){return '\\u00a3'+Math.round(n).toLocaleString('en-GB')},say=function(t,bad){m.textContent=t;m.className='msg'+(bad?' bad':'')};
var dt=function(s){var p=s.split('-');return new Date(+p[0],p[1]-1,+p[2]).toLocaleDateString('en-GB',{month:'short',year:'numeric'})};
f.addEventListener('submit',function(e){e.preventDefault();var v=$('bj-pgp').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
if(!/^[A-Z]{1,2}\\d[A-Z\\d]?\\d[A-Z]{2}$/.test(v)){r.hidden=true;say('Please enter a full UK postcode, for example ST4 5AB.',true);return}
b.disabled=true;say('Looking up sold prices...');
fetch('/price-guide/data?postcode='+encodeURIComponent(v)).then(function(x){return x.json()}).then(function(d){b.disabled=false;
if(d.error){r.hidden=true;say(d.error==='postcode'?'Please enter a full UK postcode, for example ST4 5AB.':'We could not reach the sold price records just now. Please try again in a minute.',true);return}
if(!d.count){r.hidden=true;say('No sales are recorded in '+d.postcode+' in the last ten years. Try a neighbouring postcode, or ask us for a free valuation.');return}
$('bj-pg-lo').textContent=gbp(d.low);$('bj-pg-mid').textContent=gbp(d.middle);$('bj-pg-hi').textContent=gbp(d.high);
var tb=$('bj-pgb');tb.textContent='';d.sales.forEach(function(s){var tr=document.createElement('tr'),c=function(t,sm){var td=document.createElement('td');td.textContent=t;if(sm){var x=document.createElement('small');x.textContent=sm;td.appendChild(x)}tr.appendChild(td)};
c(dt(s.date));c(s.address||d.postcode,[s.type,s.tenure].filter(Boolean).join(', '));c(gbp(s.price));tb.appendChild(tr)});
$('bj-pgn').textContent='The three figures come from the '+d.used+' sale'+(d.used===1?'':'s')+' recorded in '+d.postcode+' in the last '+(d.years===5?'five':'ten')+' years. They are what other homes sold for at the time, not a valuation of yours.';
say(d.count+' sale'+(d.count===1?'':'s')+' recorded in '+d.postcode+' in the last ten years.');r.hidden=false}).catch(function(){b.disabled=false;r.hidden=true;say('We could not reach the sold price records just now. Please try again in a minute.',true)})})})();</script>`;
const BJ_PRICE_PAGE = { path: "/price-guide", title: "Instant price guide: what homes in your postcode sold for", h1: "Instant price guide", crumb: "Instant price guide",
  lede: "Type in a postcode and see what homes there have actually sold for, straight from HM Land Registry. It is free and we do not ask for your details.",
  desc: "Free instant price guide. Enter a postcode to see recent sold prices from HM Land Registry, with the lowest, middle and highest price. No sign-up. Then book a free valuation of your own home.",
  meta: ["<b>Free</b>", "No sign-up needed"],
  body: BJ2_CSS + `<h2 id="p1">Sold prices in your postcode</h2>
${BJ_PG_FORM}
<h2 id="p2">How to read the figures</h2>
<p>These are recorded sale prices, so they are facts and not estimates. They are still only a guide to your own home, for three reasons.</p>
<ul class="bj-ul">
<li><b>Every home is different.</b> Condition, size, an extension, a garden or parking can move the price a long way within one street.</li>
<li><b>Prices move.</b> A sale from four years ago was agreed in a different market.</li>
<li><b>Records arrive late.</b> A sale usually appears a few weeks to a few months after completion, so the newest sales may be missing.</li>
</ul>
<h2 id="p3">Get a figure for your own home</h2>
<p>For a price you can rely on, <a href="/sell">book a free valuation</a>. We look at the property, compare it with the sales around it and give you a written figure, with no obligation. If you are ready to sell, you can <a href="/instruct">instruct us online</a>.</p>
<p style="font-size:14px;color:#5B5E66">Contains HM Land Registry data © Crown copyright and database right 2026. This data is licensed under the Open Government Licence v3.0. It covers England and Wales.</p>`,
  toc: [["p1", "Sold prices in your postcode"], ["p2", "How to read the figures"], ["p3", "Get a figure for your own home"]],
  side: [BJ_SIDE_VAL, BJ_SIDE_TALK],
  cta: ["Want a figure for your own home?", "A free valuation from sold prices near you, with no obligation.", "Book a free valuation", "/sell"] };
const BJ3_PAGES = [BJ_PRICE_PAGE]; BJ_PAGES.push(...BJ3_PAGES);
