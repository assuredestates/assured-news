// ---- Page lift, part "r3-fixes" (plR3 / PL_R3_): round 3 layout and behaviour bug fixes (23 Dec 2026) ----
// From the 23 Dec readthrough (rt-rows.json; items named <area>#<i>). Each fix is a small string change on the HTML
// the earlier blocks send, plus one <style id="plr3-css"> in the head. Every step is idempotent (markers "plr3"),
// never throws (each step returns its input on doubt) and only touches the pages named beside it.
//  1. core#11   Calculators (gc): the "Who is buying?" drop-down (and the non-resident tick box where the page also has
//               Yes/No buttons) repeated the buttons above it, and the drop-down text was cut off. The repeats are
//               hidden (the buttons still drive them) and the small print under the calculator gets its own small style
//               back (a page rule made it 17px and flush against the inputs). The auction buying calculator's
//               read-only "Buyer fee" box (cut off beside "Deposit") goes under it.
//  2. guides1#5 The two commercial guides used the residential buy-to-let yield calculator, which charged residential
//               higher-rate stamp duty (£8,000 on a £150,000 unit instead of £0). There it becomes a commercial
//               variant: yearly rent, stamp duty at non-residential rates (0% to £150,000, 2% to £250,000, 5% above),
//               worked out by a small inline script (#plr3-cy); the shared calculator script no longer runs its sums.
//               Its button goes to the commercial enquiry form (/commercial#gf), not the home-buyer form.
//  3. core#6    /fees hid its commercial fee card. A fourth fee tile "Commercial property 2.4%" (minimum £6,000) now
//               sits under the 1.2% tile in the same style (both copies of this bundler page). /commercial shows the
//               fee in its "Private treaty sale" card and /how-we-market-commercial links to it (it said "on the
//               questions page"). Links to /fees#commercial-fee land on the tile (script #plr3-hash, see plR3Hash).
//  4. core#12   /which-route: "Commercial or mixed use" and "Land or a building plot" now get their own four questions
//               (let or empty, lease, condition, timing / planning, access, services, timing) and a result that points
//               to /commercial or /developers-and-land and their guides, instead of the house questions and house advice.
//  5. core#13   /price-guide (the town pages' postcode box sends people there): a part postcode such as "ST3 1" is looked up
//               as ST3, with a line saying so. A code typed without the space is looked up as typed; only when it is not a
//               real district and the shorter one has prices ("ST31") does the message offer "Did you mean ST3 1?" with
//               a button (B60, DY10, WV16 and the other real districts outside our area still say so). When only a
//               postcode district is shown, the second tile repeated the first one's figure: it is dropped and the first
//               tile names the area. This works while /price-guide serves the script inline (see the note at step 5).
//  6. guides2#5 Icon lists (px-tiles, built in the browser by a shared script): bold text inside a sentence stays
//               inline, a body that follows a lifted "Label:" starts with a capital, and a list item that starts with
//               bold words but carries on as one sentence ("A valid EPC before the home is marketed.") stays one item.
//  7. Tables on phones (guides1#17, #18, guides2#24, auction-town#10, #11): plain tables of 2 to 4 short columns are
//               tightened to fit a 390px screen (no sideways scroll, no false "Swipe to see more"); wide tables (5
//               columns, 3 to 4 columns of long text such as the /auctions fees table, or words too long to fit the
//               phone screen side by side) become one card per row on
//               phones, with each value labelled; the "rents and yields" table on the 19 auction town pages fits too.
//               The swipe hint now needs more than 24px of hidden table (was 8px).
//  8. guides2#25 Guide hub search (7 hubs): "No guides match that" with a link to all guides when nothing matches, in a
//               live region that is always on the page, so screen readers announce it.
//  9. auction-town#17 /property-auction-<place>: "On this page" follows the page order, "How it works" points at the
//               section that exists (#px-how, it pointed at a missing #u5), and the calculator and the rents and yields
//               sections are listed.
// 10. 404 pages: other#7 no town map band ("Map of Nowhere"); other#18 phone numbers in text never break across lines
//               (site-wide, links in text only); other#6 the 404 template's header gets the menu button label "Menu"
//               and the auction menu links of the other pages, plus their skip link and footer legal links (checked
//               against /about on 23 Dec: header and footer links now match). The footer social icons are left alone:
//               another thread owns them.
// UNDO: delete this file (nothing else refers to it).
const PL_R3_NOT = ":not(#plr3a):not(#plr3b):not(#plr3c)";
const PL_R3_X = "html body" + PL_R3_NOT;

function plR3Tpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function plR3Attr(s) { return String(s).replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function plR3Text(h) { return String(h).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(); }
function plR3Gbp(n) { const neg = n < 0; n = Math.round(Math.abs(n)); return (neg ? "-£" : "£") + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

// Runs fn(text, inTemplate) on page markup: everything outside <script> and <style>, plus the inside of a bundler
// page's JSON template (inTemplate = true). Other scripts and styles are passed through unchanged.
function plR3Each(html, fn) {
  const re = /<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi;
  let out = "", last = 0, m;
  while ((m = re.exec(html))) {
    out += fn(html.slice(last, m.index), false);
    const blk = m[0];
    if (blk.startsWith('<script type="__bundler/template">')) {
      const a = blk.indexOf(">") + 1, z = blk.length - 9;
      out += blk.slice(0, a) + fn(blk.slice(a, z), true) + blk.slice(z);
    } else out += blk;
    last = re.lastIndex;
  }
  return out + fn(html.slice(last), false);
}
// Replaces every plain inline <script> (no attributes) whose code contains `mark` with fn(code). Other scripts, and
// everything inside a bundler page's JSON template, are left alone.
function plR3Script(html, mark, fn) {
  if (html.indexOf(mark) < 0) return html;
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (blk) => {
    if (!blk.startsWith("<script>") || blk.indexOf(mark) < 0) return blk;
    const code = blk.slice(8, -9), o = fn(code);
    return typeof o === "string" && o.length > code.length / 2 ? "<script>" + o + "</script>" : blk;
  });
}
// All-or-nothing list of exact replacements: returns null when one of them is missing.
function plR3Swap(s, pairs) {
  for (const [from, to] of pairs) {
    const i = s.indexOf(from);
    if (i < 0) return null;
    s = s.slice(0, i) + to + s.slice(i + from.length);
  }
  return s;
}

// ---------- CSS (one <style id="plr3-css"> on every page) ----------
const PL_R3_CSS =
  // 1. calculators: hidden repeats, small print style back (the guide pages' ".bj-body p" made it 17px, no top margin)
  PL_R3_X + " .gc .plr3-dup{display:none!important}" +
  PL_R3_X + " .gc .gc-two.plr3-one{grid-template-columns:minmax(0,1fr)!important}" +
  PL_R3_X + " .gc p.gc-small{font-size:12.5px!important;line-height:1.45!important;color:#56606A!important;margin:16px 0 0!important}" +
  // 6. icon lists: inline bold stays inline; a lifted label's body starts with a capital
  PL_R3_X + " .px-tiles li>span b," + PL_R3_X + " .px-tiles li>span strong{display:inline!important;font-size:inherit!important;margin:0!important;color:#1E2328!important;font-weight:600!important;line-height:inherit!important}" +
  PL_R3_X + " .px-tiles li>b+span::first-letter{text-transform:uppercase}" +
  ".plr3-s{display:none!important}" +
  // 10. phone numbers in running text never split ("0121 815" / "0208")
  PL_R3_X + " main :is(p,li,td,dd) a[href^=\"tel:\"]:not([class*=btn]){white-space:nowrap}" +
  // 7. tables on phones
  "@media (max-width:700px){" +
    PL_R3_X + " table.plr3-fit{font-size:13.5px!important}" +
    PL_R3_X + " table.plr3-fit th," + PL_R3_X + " table.plr3-fit td{min-width:0!important;padding:10px 8px!important;overflow-wrap:break-word}" +
    PL_R3_X + " table.plr3-fit th:first-child," + PL_R3_X + " table.plr3-fit td:first-child{padding-left:12px!important}" +
    PL_R3_X + " table.plr3-fit th:last-child," + PL_R3_X + " table.plr3-fit td:last-child{padding-right:12px!important}" +
    PL_R3_X + " table.plr3-fit thead th," + PL_R3_X + " table.plr3-fit tr.plr3-hd>th{letter-spacing:.03em!important;font-size:11.5px!important}" +
    PL_R3_X + " table.plr3-fit.plr3-c4{font-size:13px!important}" +
    PL_R3_X + " table.plr3-fit.plr3-c4 th," + PL_R3_X + " table.plr3-fit.plr3-c4 td{padding:10px 6px!important}" +
    PL_R3_X + " table.plr3-fit.plr3-c4 th:first-child," + PL_R3_X + " table.plr3-fit.plr3-c4 td:first-child{padding-left:10px!important}" +
    PL_R3_X + " table.plr3-fit.plr3-c4 th:last-child," + PL_R3_X + " table.plr3-fit.plr3-c4 td:last-child{padding-right:10px!important}" +
    PL_R3_X + " .gi table th," + PL_R3_X + " .gi table td{min-width:0!important;padding:9px 7px!important}" +
    PL_R3_X + " .gi table th{letter-spacing:.02em!important;font-size:11.5px!important}" +
    PL_R3_X + " .gi table th:first-child," + PL_R3_X + " .gi table td:first-child{padding-left:10px!important}" +
  "}" +
  "@media (max-width:600px){" +
    PL_R3_X + " table.plr3-cards{display:block!important;width:auto!important;border:0!important;border-radius:0!important;background:none!important;overflow:visible!important;box-shadow:none!important;font-size:14.5px!important}" +
    PL_R3_X + " table.plr3-cards>thead," + PL_R3_X + " table.plr3-cards tr.plr3-hd{display:none!important}" +
    PL_R3_X + " table.plr3-cards>tbody{display:block!important}" +
    PL_R3_X + " table.plr3-cards tr{display:block!important;border:1px solid #DDE2E7!important;border-radius:0!important;background:#fff!important;margin:0 0 12px!important}" +
    PL_R3_X + " table.plr3-cards td{display:block!important;min-width:0!important;width:auto!important;padding:11px 14px!important;border:0!important;border-top:1px solid #EEF1F4!important;border-radius:0!important;background:#fff!important;text-align:left!important;line-height:1.5!important}" +
    PL_R3_X + " table.plr3-cards td:first-child{border-top:0!important;background:#F6F8FA!important;font-weight:700!important;color:#1E2328!important}" +
    PL_R3_X + " table.plr3-cards td[data-l]::before{content:attr(data-l);display:block;margin:0 0 3px;font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#56606A}" +
    PL_R3_X + " table.plr3-cards td.plr3-key{font-weight:700!important;color:#1E2328!important}" +
  "}" +
  // 8. guide hubs: nothing matches
  PL_R3_X + " p.plr3-none{margin:4px 0 28px!important;padding:16px 18px!important;border:1px solid #DDE2E7;background:#F6F8FA;color:#1E2328!important;font-size:16px!important;line-height:1.5!important;max-width:none}" +
  PL_R3_X + " p.plr3-none a{color:#1E2328!important;text-decoration:underline!important;text-underline-offset:3px}" +
  // 5. price guide: two tiles when only a district is shown (one column on phones, as before)
  "@media (min-width:701px){" + PL_R3_X + " .eg-tiles.plr3-t2{grid-template-columns:repeat(2,minmax(0,1fr))!important}}" +
  PL_R3_X + " .eg-msg button.plr3-alt{display:block;margin:10px 0 0;font:inherit;font-size:15px;font-weight:700;line-height:1.3;background:#fff;color:#1E2328!important;border:1px solid #1E2328;border-radius:0;padding:12px 16px;cursor:pointer;text-align:left;width:auto}" +
  PL_R3_X + " .eg-msg button.plr3-alt:hover{background:#F6F8FA}" +
  // 3. /commercial: the fee line in the "Private treaty sale" card
  PL_R3_X + " .px-route p.plr3-cfee{margin:0 0 16px!important;padding:12px 14px!important;background:#F6F8FA;border-left:3px solid #2F4558;color:#1E2328!important;font-size:15px!important;line-height:1.5!important}" +
  PL_R3_X + " .px-route p.plr3-cfee b{font-weight:700}" +
  PL_R3_X + " .px-route p.plr3-cfee a{color:#1E2328!important;text-decoration:underline!important;text-underline-offset:3px;white-space:nowrap}";
// 404 pages only: the skip link's style (the 404 template does not load the stylesheet that has it)
const PL_R3_CSS404 = ".po2-skip{position:fixed;left:12px;top:-80px;z-index:2147483000;background:#1E2328;color:#fff!important;padding:14px 20px;font:600 15px/1 \"DM Sans\",Inter,system-ui,sans-serif;text-decoration:none!important;border-radius:0}.po2-skip:focus{top:12px}";

// ---------- 1. calculators: hide the repeated controls ----------
function plR3Calc(html) {
  if (html.indexOf('<select id="gc-t">') < 0 || html.indexOf('data-gc-for="t"') < 0 || html.indexOf("plr3-dup") >= 0) return html;
  let out = html.replace('<label>Who is buying?<select id="gc-t">', '<label class="plr3-dup">Who is buying?<select id="gc-t">');
  if (out.indexOf('data-gc-for="nr"') >= 0) out = out.replace('<label class="gc-chk"><input type="checkbox" id="gc-nr">', '<label class="gc-chk plr3-dup"><input type="checkbox" id="gc-nr">');
  // a "Change the exact figures" panel left with nothing visible in it is hidden too
  out = out.replace(/<details class="gc-fine"><summary>([^<]*)<\/summary><div>([\s\S]*?)<\/div><\/details>/, (all, sum, inner) => {
    const left = inner.replace(/<label class="(?:gc-chk )?plr3-dup">[\s\S]*?<\/label>/g, "").trim();
    return left === "" ? '<details class="gc-fine plr3-dup"><summary>' + sum + "</summary><div>" + inner + "</div></details>" : all;
  });
  return out;
}
// The auction buying calculator's read-only "Buyer fee" box ("£2,400 + £235 admin") was cut off beside "Deposit":
// that pair of boxes goes one under the other.
function plR3FeeRow(html) {
  const k = html.indexOf('<input type="text" id="gc-fu" value="');
  if (k < 0 || html.indexOf("plr3-one") >= 0) return html;
  const two = '<div class="gc-two">', s = html.lastIndexOf(two, k);
  if (s < 0 || k - s > 600 || html.slice(s, k).indexOf("</div>") >= 0) return html;
  return html.slice(0, s) + '<div class="gc-two plr3-one">' + html.slice(s + two.length);
}

// ---------- 2. commercial guides: commercial yield calculator ----------
const PL_R3_CY_PATHS = ["/guides/commercial-property-costs-tax-and-checks", "/guides/buying-commercial-property-use-classes-and-leases"];
const PL_R3_CY_DEF = { p: 150000, r: 10500, v: 2, c: 1000, l: 2000 };
function plR3CySdlt(p) { const b = [[150000, 0], [250000, 0.02], [Infinity, 0.05]]; let t = 0, lo = 0; for (let i = 0; i < b.length && p > lo; i++) { const s = Math.min(p, b[i][0]) - lo; if (s > 0) t += s * b[i][1]; lo = b[i][0]; } return Math.floor(t + 1e-6); }
function plR3CyRows(d) {
  const sd = plR3CySdlt(d.p), got = d.r * (52 - d.v) / 52, net = got - d.c, cost = d.p + sd + d.l;
  const minus = (n) => (Math.round(n) ? "-" + plR3Gbp(n) : plR3Gbp(0));
  const rows = [["A full year's rent", plR3Gbp(d.r)], ["Lost to empty weeks", minus(d.r - got)], ["Running costs", minus(d.c)], ["Net income a year", plR3Gbp(net), 1], ["Stamp duty, non-residential rates", plR3Gbp(sd)], ["Total cost to buy", plR3Gbp(cost)]];
  return { g: d.p ? (d.r / d.p * 100).toFixed(2) + "%" : "0%", n: d.p && cost ? (net / cost * 100).toFixed(2) + "%" : "0%", rows: rows.map((r) => "<li" + (r[2] ? ' class="t"' : "") + "><span>" + r[0] + "</span><b>" + r[1] + "</b></li>").join("") };
}
const PL_R3_CY_JS = '<script id="plr3-cy">(function(){if(window.__plr3cy)return;window.__plr3cy=1;var D=document;' +
  'function $(i){return D.getElementById("gc-"+i)}' +
  'function num(i){var e=$(i);if(!e)return 0;var v=parseFloat(String(e.value).replace(/[^0-9.]/g,""));return isFinite(v)&&v>0?v:0}' +
  'function gbp(n){var neg=n<0;n=Math.round(Math.abs(n));return (neg?"-\\u00a3":"\\u00a3")+String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,",")}' +
  'function minus(n){return Math.round(n)?"-"+gbp(n):gbp(0)}' +
  'function pct(n){return (isFinite(n)?n:0).toFixed(2)+"%"}' +
  'function sdlt(p){var b=[[150000,0],[250000,0.02],[Infinity,0.05]],t=0,lo=0;for(var i=0;i<b.length&&p>lo;i++){var s=Math.min(p,b[i][0])-lo;if(s>0)t+=s*b[i][1];lo=b[i][0]}return Math.floor(t+1e-6)}' +
  'function set(i,t){var e=$(i);if(e)e.textContent=t}' +
  'function calc(){var g=D.getElementById("gc");if(!g||g.getAttribute("data-k")!=="cyield")return;' +
  'var p=num("p"),rent=num("r"),v=Math.min(num("v"),52),c=num("c"),l=num("l"),sd=$("sd")&&$("sd").checked?sdlt(p):0,got=rent*(52-v)/52,net=got-c,cost=p+sd+l;' +
  'set("g",p?pct(rent/p*100):"0%");set("n",p&&cost?pct(net/cost*100):"0%");' +
  'var ul=$("rows");if(!ul)return;ul.textContent="";' +
  '[["A full year\'s rent",gbp(rent)],["Lost to empty weeks",minus(rent-got)],["Running costs",minus(c)],["Net income a year",gbp(net),1],["Stamp duty, non-residential rates",gbp(sd)],["Total cost to buy",gbp(cost)]].forEach(function(r){var li=D.createElement("li"),s=D.createElement("span"),b=D.createElement("b");if(r[2])li.className="t";s.textContent=r[0];b.textContent=r[1];li.appendChild(s);li.appendChild(b);ul.appendChild(li)})}' +
  'function later(){setTimeout(calc,0)}' +
  '["input","change","click","focusout"].forEach(function(t){D.addEventListener(t,later)});' +
  'if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",calc);else calc();setTimeout(calc,1600)})();</script>';
function plR3CYield(path, html) {
  if (PL_R3_CY_PATHS.indexOf(path) < 0 || html.indexOf("plr3-cy") >= 0) return html;
  const s = html.indexOf('<section class="gc" id="gc" data-k="yield"');
  if (s < 0) return html;
  const e = html.indexOf("</section>", s);
  if (e < 0) return html;
  const d = PL_R3_CY_DEF, f = plR3CyRows(d);
  const sec = plR3Swap(html.slice(s, e + 10), [
    ['data-k="yield"', 'data-k="cyield"'],
    ['<h2 class="gc-h" id="gc-title">Investing with us: the rental yield</h2>', '<h2 class="gc-h" id="gc-title">Commercial property: the rental yield</h2>'],
    ['<p class="gc-p">Slide to the price and the rent. Before mortgage costs and income tax.</p>', '<p class="gc-p">Slide to the price and the yearly rent. Stamp duty is at the non-residential rates. Before mortgage costs and tax.</p>'],
    ['<span>Monthly rent <b data-gc-show="r" data-gc-money="1"></b></span><input type="range" data-gc-for="r" min="300" max="3000" step="25" value="850">', '<span>Yearly rent <b data-gc-show="r" data-gc-money="1">' + plR3Gbp(d.r) + '</b></span><input type="range" data-gc-for="r" min="2000" max="60000" step="500" value="' + d.r + '">'],
    ['<label>Monthly rent<span class="gc-in"><span>&pound;</span><input type="text" inputmode="numeric" id="gc-r" value="850" data-m="1">', '<label>Yearly rent<span class="gc-in"><span>&pound;</span><input type="text" inputmode="numeric" id="gc-r" value="' + plR3Gbp(d.r).slice(1) + '" data-m="1">'],
    ["<span>Include stamp duty at the additional property rate</span>", "<span>Include stamp duty at non-residential rates</span>"],
    ['<b id="gc-g">0%</b>', '<b id="gc-g">' + f.g + "</b>"],
    ['<b id="gc-n">0%</b>', '<b id="gc-n">' + f.n + "</b>"],
    ['<ul class="gc-rows" id="gc-rows"></ul>', '<ul class="gc-rows" id="gc-rows">' + f.rows + "</ul>"],
  ]);
  if (!sec) return html;
  // the "on its own page" link opens the residential calculator, so it goes; the small print names the rates; the
  // button went to the home-buyer form (/buy#gf): it goes to the commercial enquiry form instead
  let s2 = sec.replace('<a href="/calculators/rental-yield-calculator">Open this calculator on its own page</a> &middot; ', "");
  s2 = s2.replace('<a class="gc-go" id="gc-go" href="/buy#gf">Tell us what you are looking for</a>', '<a class="gc-go" id="gc-go" href="/commercial#gf">Ask about commercial property</a>');
  s2 = s2.replace('<p class="gc-small">A guide, not advice or a quote. Before mortgage costs and income tax.', '<p class="gc-small">A guide, not advice or a quote. Stamp duty on commercial property in England: 0% up to £150,000, 2% from £150,001 to £250,000 and 5% above. Before mortgage costs and tax.');
  return html.slice(0, s) + s2 + PL_R3_CY_JS + html.slice(e + 10);
}

// ---------- 3. commercial fee: /fees tile, /commercial card line, /how-we-market-commercial link ----------
const PL_R3_COM_TILE = '<div class="plr3-com" id="commercial-fee" style="background:#fff;border:1px solid #D8DDE2;border-radius:0;padding:28px;grid-column:span 2;display:grid;grid-template-columns:auto 1fr;gap:24px;align-items:center">' +
  '<div style="font-family:DM Sans,Helvetica,Arial,sans-serif;font-weight:700;font-size:48px;line-height:1">2.4%</div>' +
  '<div><p style="font-weight:700;font-size:15px">Commercial property, with our estate agency</p>' +
  '<p style="font-size:14px;color:#56606A;margin-top:4px;line-height:1.5">of the sale price, including VAT, paid by the seller on completion. <b style="color:#1E2328">Minimum £6,000.</b> No sale, no fee. A 26-week sole agency agreement, then a four-week notice period. Example: a £400,000 sale costs £9,600.</p></div></div>';
function plR3Fees(path, html) {
  if (path !== "/fees" || html.indexOf("plr3-com") >= 0) return html;
  const anchor = '<div style="background:#fff;border:1px solid #D8DDE2;border-radius:0;padding:28px"><p style="font-weight:700;font-size:15px">Auction sellers';
  return plR3Each(html, (t, tpl) => {
    const enc = tpl ? plR3Tpl : String, a = enc(anchor), i = t.indexOf(a);
    if (i < 0) return t;
    const g = t.lastIndexOf("amf-feegrid", i);
    if (g < 0 || i - g > 5000) return t;
    return t.slice(0, i) + enc(PL_R3_COM_TILE) + t.slice(i);
  });
}
// /fees is a bundler page: once loaded it swaps in the copy of the page from its JSON template, and the browser's jump to
// "#commercial-fee" (or "#fee-comparison") is lost, so a link from /commercial landed at the top (on a phone the tile is
// a screen and a half down). A small script in the template copy only (it runs after the swap) scrolls to the target,
// below the fixed header, unless the reader has already scrolled or the target is already in place.
const PL_R3_HASH_JS = '<script id="plr3-hash">(function(){if(window.__plr3hash)return;window.__plr3hash=1;var D=document,h="";' +
  'try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}if(!/^[A-Za-z][A-Za-z0-9_-]{0,60}$/.test(h))return;var moved=0;' +
  'function stop(){moved=1}["wheel","touchstart","keydown"].forEach(function(t){addEventListener(t,stop,{passive:true,once:true})});' +
  'function go(){var e=D.getElementById(h);if(moved||!e)return;var hd=D.querySelector("header"),cs=hd&&getComputedStyle(hd),' +
  'top=(cs&&(cs.position==="fixed"||cs.position==="sticky")?hd.getBoundingClientRect().height:0)+16,r=e.getBoundingClientRect().top;' +
  'if(Math.abs(r-top)>24)scrollTo(0,Math.max(0,r+pageYOffset-top))}' +
  'go();setTimeout(go,350);setTimeout(go,1200);addEventListener("load",go)})();</script>';
function plR3Hash(path, html) {
  if (path !== "/fees" || html.indexOf("plr3-hash") >= 0) return html;
  let done = false;
  const out = plR3Each(html, (t, tpl) => {
    if (!tpl || done) return t;
    const b = t.lastIndexOf("<\\u002Fbody>");
    if (b < 0) return t;
    done = true;
    return t.slice(0, b) + plR3Tpl(PL_R3_HASH_JS) + t.slice(b);
  });
  return done ? out : html;
}
function plR3ComPages(path, html) {
  if (path === "/commercial" && html.indexOf("plr3-cfee") < 0) {
    return html.replace("<h3>Private treaty sale</h3>", () => '<h3>Private treaty sale</h3><p class="plr3-cfee">Our fee: <b>2.4% including VAT, minimum £6,000</b>, paid on completion. <a href="/fees#commercial-fee">See our fees</a></p>');
  }
  if (path === "/how-we-market-commercial") {
    return html.replace('Our commercial fee is on the <a href="/faq">questions page</a>.', () => 'Our commercial fee is 2.4% including VAT, with a minimum of £6,000, paid on completion. Every fee is on our <a href="/fees#commercial-fee">fees page</a>.');
  }
  return html;
}

// ---------- 4. /which-route: commercial and land branches ----------
const PL_R3_EQ_DEFS = "/*plr3-eq*/var plr3Q0=Q.slice(1)," +
  "plr3T=['How soon do you need it sold?',[['No rush, the best price matters most','',{g:2}],['In the next few months','',{}],['As soon as possible, on a fixed date','',{a:2,fast:1}]]]," +
  "plr3QC=[['Is it empty or let?',[['Empty, or it will be when sold','',{vac:1,a:1}],['Let to a tenant','One or more tenants paying rent',{let:1,g:1}],['Partly let','For example a shop that is let, with an empty flat above',{let:1}]]]," +
  "['If it is let, how long is left on the lease?',[['Five years or more','',{g:2}],['Less than five years, or the tenant is leaving','',{a:1,short:1}],['It is not let','',{}]]]," +
  "['What condition is it in?',[['In good order, ready to use','',{g:2}],['Needs some updating','',{}],['Needs major work or has a known problem','Structural problems, fire or flood damage, no working services',{a:2,work:1}]]],plr3T]," +
  "plr3QL=[['Does it have planning permission?',[['Yes, outline or full planning','',{g:2,plan:1}],['Applied for, or pre-application advice','',{}],['No planning','Garden land, a paddock or farmland',{a:1,noplan:1}]]]," +
  "['Can it be reached from a public road?',[['Yes, directly','',{g:1}],['Through a shared drive or a right of way','',{}],['No clear access, or not sure','',{a:2}]]]," +
  "['Are mains services close by?',[['Yes, at or near the boundary','Water, power and drainage',{g:1}],['Some of them, or not sure','',{}],['No, they would need bringing in','',{a:1}]]],plr3T];" +
  "function plr3Br(o){Q=[Q[0]].concat(o&&o.com?plr3QC:o&&o.land?plr3QL:plr3Q0)}" +
  "function plr3Res(){var s={},g=0,a=0;ans.forEach(function(o){for(var k in o){s[k]=(s[k]||0)+o[k]}});g=s.g||0;a=s.a||0;el('eq-step').textContent='Your result';el('eq-bar').style.width='100%';" +
  "var com=!!s.com,kind=a-g>=3?'au':g-a>=3?'ag':'both',why=[],rd,cta;" +
  "if(com){if(kind==='ag')why.push('Let investments and commercial property with a clear market price usually suit a private treaty sale on the open market, advertised on CoStar and NovaLoca to occupiers, investors and developers.');" +
  "if(kind==='au')why.push('Vacant units, short leases and property that needs work often suit auction, where buyers compete on a fixed date.');" +
  "why.push('Commercial and mixed-use property sells through either route. Rent, leases and use class drive the price.');" +
  "rd=[['/guides/commercial-property-costs-tax-and-checks','Commercial property: costs and checks','2 to 3 minute read'],['/guides/commercial-land-and-property-types','Commercial and land guides','Every guide on commercial property and land'],['/how-we-market-commercial','How we market commercial property','Our service']];" +
  "cta=['/commercial#gf','Ask for a free commercial appraisal','/fees#commercial-fee','See our commercial fee']}" +
  "else{if(kind==='ag')why.push('Most plots and small sites suit the open market: we market the site at a guide price and talk to buyers one by one, which leaves time for offers that depend on planning.');" +
  "if(kind==='au')why.push('Land that is hard to value or to mortgage often suits auction, where buyers compete on a set date.');" +
  "why.push('Planning, access and services move the price of land more than the size of the plot.');" +
  "rd=[['/guides/selling-land-without-planning','Selling land without planning','2 to 3 minute read'],['/guides/selling-a-development-site-with-planning','Selling a site with planning','2 to 3 minute read'],['/developers-and-land','Developers and land','How we sell sites']];" +
  "cta=['/developers-and-land#gf','Ask for a free land appraisal','/guides/commercial-land-and-property-types','Commercial and land guides']}" +
  "if(kind==='au'&&s.fast)why.push('A traditional auction gives a fixed timetable: contracts are exchanged when bidding ends and completion usually follows within 28 days.');" +
  "if(kind==='both')why.push('Your answers point both ways. A valuation for both routes, side by side, is the quickest way to decide.');" +
  "var T={ag:['Estate agency looks like your best route','Open market'],au:['Auction is worth a serious look','Auction'],both:['Both routes could work for you','Agency or auction']};" +
  "var h='<div class=\"eq-res\"><span class=\"eq-tag\">'+T[kind][1]+'</span><h3>'+T[kind][0]+'</h3><ul>'+why.map(function(w){return '<li>'+w+'</li>'}).join('')+'</ul>';" +
  "h+='<p class=\"eg-sub\" style=\"font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#56606A;margin:0 0 8px\">Worth reading next</p><div class=\"eq-read\">'+rd.map(function(r){return '<a href=\"'+r[0]+'\">'+r[1]+'<span>'+r[2]+'</span></a>'}).join('')+'</div>';" +
  "h+='<div class=\"eq-cta\"><a href=\"'+cta[0]+'\">'+cta[1]+'</a><a class=\"s\" href=\"'+cta[2]+'\">'+cta[3]+'</a></div>';" +
  "h+='<p class=\"eq-small\">'+(kind!=='ag'?'Our online auctions start around mid 2027. ':'')+'This is a rough guide from five answers, not advice. We look at the property first, then recommend one route in writing, free and with no obligation.</p><button type=\"button\" class=\"eq-back\" id=\"eq-again\">Start again</button></div>';" +
  "box.innerHTML=h;el('eq-again').addEventListener('click',function(){ans=[];q(0)});try{if(window.umami)umami.track('Route check',{result:kind,type:com?'commercial':'land'})}catch(e){}}";
function plR3Route(path, html) {
  if (path !== "/which-route") return html;
  return plR3Script(html, "var Q=[", (code) => {
    if (code.indexOf("/*plr3-eq*/") >= 0) return code;
    const o = plR3Swap(code, [
      ["var el=function(i){return document.getElementById(i)},ans=[],box=el('eq-body');", PL_R3_EQ_DEFS + "var el=function(i){return document.getElementById(i)},ans=[],box=el('eq-body');"],
      ["ans[i]=Q[i][1][+b.getAttribute('data-k')][2];", "ans[i]=Q[i][1][+b.getAttribute('data-k')][2];if(!i)plr3Br(ans[0]);"],
      ["function res(){var s={},g=0,a=0;", "function res(){if(ans[0]&&(ans[0].com||ans[0].land))return plr3Res();var s={},g=0,a=0;"],
    ]);
    return o || code;
  });
}

// ---------- 5. price guide box: part postcodes and the repeated tile ----------
// The price guide script is the same on every page that has the box. Today /price-guide (the only page that looks prices
// up; the town pages' boxes send people there) serves it inline, so this part can change it. The /_po2 optimiser can also
// serve it as the linked bundle /_po2/b1qqdfdc.<hash>.js (it does on the home page and on repeat loads of town pages),
// which Page lift cannot change: if /price-guide ever gets the bundle, this fix stops working. PL_R3_PG_A and PL_R3_PG_B
// are written as Facts fix rules for that reason (no new quote, backslash or tag; each one stops matching once it has run),
// so the same list can go into FF_RULES and then fixes both the inline copy and the bundle. The "/*plr3-pg*/" marker
// makes this part skip a script that Facts fix has already changed.
// No guessing for codes typed without a space: "ST31" or "B60" is looked up as typed. Only when that answer is "outside
// our area", the code is not a real district (B60 Bromsgrove, DY10 Kidderminster, WV16 Bridgnorth and the other real
// districts next to ours are listed, checked against the data service on 23 Dec 2026) and the shorter district has prices
// (ST3) does the message add "Did you mean ST3 1?" with a button; nothing loads until it is pressed.
const PL_R3_PG_REAL = " B40 B48 B49 B50 B60 B61 B80 B95 B96 B97 B98 B99 ST55 WV15 WV16 WV98 WV99 DY10 DY11 DY12 DY13 DY14 CV13 CV36 SY14 SY15 SY16 SY17 SY18 SY19 SY20 SY21 SY22 SY23 SY24 SY25 ";
const PL_R3_PG_ALT = "/*plr3-pg*/function plr3Alt(box,v){var m=box.querySelector('.eg-msg'),k=/^([A-Z]{1,2}[0-9])([0-9])$/.exec(v),said=m?m.textContent:'';" +
  "if(!m||!k||'" + PL_R3_PG_REAL + "'.indexOf(' '+v+' ')>=0)return;" +
  "fetch('/price-guide/data?postcode='+encodeURIComponent(k[1])).then(function(x){return x.json()}).then(function(d){if(!d||d.error||m.textContent!==said)return;" +
  "var alt=k[1]+' '+k[2],btn=document.createElement('button');m.textContent='There is no '+v+' postcode district in our area. Did you mean '+alt+'?';" +
  "btn.type='button';btn.className='plr3-alt';btn.textContent='Show sold prices for '+k[1]+(d.name?' ('+d.name+')':'');" +
  "btn.addEventListener('click',function(){var i=box.querySelector('input');if(i)i.value=alt;run(box,alt)});m.appendChild(btn)}).catch(function(){})}";
// [pattern, replacement] in Facts fix form ($1, $2 = the captured text). A: the look-up, B: the tiles.
const PL_R3_PG_A = [
  [/(window\.__eg=1;)(?!\/\*plr3-pg\*\/)/, "$1" + PL_R3_PG_ALT],
  [/v=v\.toUpperCase\(\)\.replace\(\/\[\^A-Z0-9\]\/g,''\);/, "var plr3In=String(v).toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim(),plr3P=/^([A-Z]{1,2}[0-9][A-Z0-9]?) [0-9][A-Z]?$/.exec(plr3In),plr3Was=plr3P?plr3In:'';v=plr3P?plr3P[1]:plr3In.split(' ').join('');"],
  [/say\(''\);m\.className='eg-msg';render\(box,d\);/, "say(plr3Was?'Showing sold prices for all of '+v+(d.name?' ('+d.name+')':'')+'. For prices near you, enter your full postcode.':'');m.className='eg-msg';render(box,d);"],
  [/(Please try again in a minute\.',true\);)(return\})/, "$1if(d.error==='area')plr3Alt(box,v);$2"],
];
const PL_R3_PG_B = [
  [/(h\+='<div class=")eg-tiles("><div><span>Middle price ')/, "$1eg-tiles'+(st===d.sec?'':' plr3-t2')+'$2"],
  [/('in '\+esc\(stName\))(\)\+', last 12 months<\/span>)/, "$1+' ('+esc(d.name)+')'$2"],
  [/(?<!if\(st===d\.sec\))(h\+='<div><span>Middle price in '\+esc\(d\.district\)\+' \('\+esc\(d\.name\)\+'\)<\/span>)/, "if(st===d.sec)$1"],
];
// Applies a rule list all-or-nothing (null when one pattern is missing).
function plR3Rules(s, list) {
  for (const [re, to] of list) {
    if (!re.test(s)) return null;
    s = s.replace(re, to);
  }
  return s;
}
function plR3Price(html) {
  return plR3Script(html, "window.__eg=1;", (code) => {
    if (code.indexOf("/*plr3-pg*/") >= 0) return code;
    let c = code;
    const look = plR3Rules(c, PL_R3_PG_A);
    if (look) c = look;
    const tiles = plR3Rules(c, PL_R3_PG_B);
    if (tiles) c = tiles;
    if (c === code) return code;
    return c.indexOf("/*plr3-pg*/") >= 0 ? c : "/*plr3-pg*/" + c;
  });
}

// ---------- 6. icon lists on guides: keep a sentence that starts in bold together ----------
function plR3Bold(path, html) {
  if (path.indexOf("/guides/") !== 0 || html.indexOf("<li><b>") < 0) return html;
  return plR3Each(html, (t, tpl) => {
    if (tpl || t.indexOf("<li><b>") < 0) return t;
    // <li><b>Words</b> carrying on in lower case (no "." ":" "!" "?" ending the bold words): one sentence, so the icon
    // list keeps it as one body (an empty first element stops it lifting the bold words into a title)
    return t.replace(/<li>(\s*)<b>([^<]{1,160})<\/b>(?=\s*[a-z(,;])/g, (all, sp, b) => (/[.:!?]\s*$/.test(b) ? all : "<li>" + sp + '<span class="plr3-s"></span><b>' + b + "</b>"));
  });
}

// ---------- 7. tables on phones ----------
function plR3Table(attrs, body) {
  if (/\bclass=/.test(attrs) || body.indexOf("<table") >= 0 || /\b(?:colspan|rowspan)=/.test(body)) return null;
  const rows = body.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/g);
  if (!rows || rows.length < 2) return null;
  const cellsOf = (r) => { const c = []; r.replace(/<(t[hd])\b([^>]*)>([\s\S]*?)<\/t[hd]>/g, (all, tag, at, inner) => { c.push({ tag, at, inner }); return all; }); return c; };
  const head = cellsOf(rows[0]);
  if (head.length < 2 || head.some((c) => c.tag !== "th")) return null;
  const n = head.length;
  // the longest cell, and a rough width the table needs on a phone: the longest word of each column (13px text, about
  // 7.3px a letter, 7.8px in the bold first column, 8.4px in the capitals of the header) plus the cell padding
  const wordOf = (h) => plR3Text(h).split(/[\s\u2010-\u2014-]+/).reduce((m, w) => Math.max(m, w.length), 0);
  const longest = head.map((c) => wordOf(c.inner) * 8.4);
  let maxLen = 0;
  for (let i = 1; i < rows.length; i++) {
    const c = cellsOf(rows[i]);
    if (c.length !== n) return null;
    c.forEach((x, col) => { maxLen = Math.max(maxLen, plR3Text(x.inner).length); longest[col] = Math.max(longest[col], wordOf(x.inner) * (col ? 7.3 : 7.8)); });
  }
  const need = longest.reduce((a, b) => a + b, 0) + n * (n >= 4 ? 12 : 16) + 8;
  // cards: 5 or more columns, 3 or more columns of long text, or words too long to fit the 344px text column at 390
  const cards = n >= 5 || (n >= 3 && (maxLen > 140 || need > 340));
  const labels = head.map((c) => plR3Attr(plR3Text(c.inner)));
  let k = 0;
  const out = body.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/g, (r) => {
    const idx = k++;
    if (idx === 0) {
      if (/^<tr\b[^>]*class=/.test(r)) return r;
      return r.replace(/^<tr\b/, '<tr class="plr3-hd"');
    }
    if (!cards) return r;
    let j = 0;
    return r.replace(/<td\b([^>]*)>/g, (all, at) => {
      const col = j++;
      if (col === 0 || !labels[col] || /data-l=/.test(at)) return all;
      const key = /^(fee|cost\b)/i.test(labels[col]) ? ' class="plr3-key"' : "";
      return "<td" + (key && !/class=/.test(at) ? key : "") + ' data-l="' + labels[col] + '"' + at + ">";
    });
  });
  return { cls: cards ? "plr3-cards" : "plr3-fit" + (n >= 4 ? " plr3-c4" : ""), body: out };
}
function plR3Tables(html) {
  if (html.indexOf("<table") < 0 || html.indexOf("plr3-fit") >= 0 || html.indexOf("plr3-cards") >= 0) return html;
  return plR3Each(html, (t, tpl) => {
    if (tpl || t.indexOf("<table") < 0) return t;
    return t.replace(/<table\b([^>]*)>([\s\S]*?)<\/table>/g, (all, attrs, body, off) => {
      // tables that have their own phone layout (rents and yields, local data, news) are left to it
      if (/class="(?:gi-sc|tp-scroll|nw-tw)"/.test(t.slice(Math.max(0, off - 300), off))) return all;
      const r = plR3Table(attrs, body);
      return r ? '<table class="' + r.cls + '"' + attrs + ">" + r.body + "</table>" : all;
    });
  });
}
// The "Swipe to see more" hint (inline script #ae-ipf) showed for 8px of hidden table: now only for more than 24px.
function plR3Hint(html) {
  const from = "need=m.matches&&e.scrollWidth>e.clientWidth+8;";
  return html.indexOf(from) < 0 ? html : html.split(from).join("need=m.matches&&e.scrollWidth>e.clientWidth+24;");
}

// ---------- 8. guide hubs: "No guides match" ----------
// The message sits in a live region that is always on the page (empty until nothing matches), so screen readers
// announce it when the text arrives (a region that appears at the same moment as its text is often not read out).
const PL_R3_HUB_JS = '<script id="plr3-hub">(function(){if(window.__plr3hub)return;window.__plr3hub=1;var D=document,live=D.querySelector(".plr3-live");if(!live)return;' +
  'function show(on){if(!on){if(live.firstChild)live.textContent="";return}if(live.firstChild)return;' +
  'var p=D.createElement("p"),a=D.createElement("a");p.className="plr3-none";a.href="/guides/";a.textContent="see all our guides";' +
  'p.appendChild(D.createTextNode("No guides match that. Try another word, or "));p.appendChild(a);p.appendChild(D.createTextNode("."));live.appendChild(p)}' +
  '[].forEach.call(D.querySelectorAll("input[data-filter]"),function(inp){inp.addEventListener("input",function(){setTimeout(function(){' +
  'var q=inp.value.trim(),any=[].some.call(D.querySelectorAll(".card[data-t]"),function(c){return !c.classList.contains("hidden")});show(!!q&&!any)},0)})})})();</script>';
function plR3Hub(html) {
  if (html.indexOf("<input data-filter") < 0 || html.indexOf("plr3-live") >= 0) return html;
  const out = html.replace(/(<div class="search"><input data-filter[^>]*><\/div>)/, (all) => all + '<div class="plr3-live" role="status" aria-live="polite"></div>');
  if (out === html) return html;
  const b = out.lastIndexOf("</body>");
  return b < 0 ? out + PL_R3_HUB_JS : out.slice(0, b) + PL_R3_HUB_JS + out.slice(b);
}

// ---------- 9. /property-auction-<place>: "On this page" in page order ----------
function plR3Toc(path, html) {
  if (path.indexOf("/property-auction-") !== 0 || html.indexOf("plr3-toc") >= 0) return html;
  const open = '<div class="box toc"><h3 style="font-size:18px">On this page</h3>';
  const s = html.indexOf(open);
  if (s < 0 || html.indexOf(open, s + 1) >= 0) return html;
  const e = html.indexOf("</div>", s + open.length);
  if (e < 0) return html;
  const inner = html.slice(s + open.length, e), re = /<a href="#([A-Za-z0-9_-]+)">([^<]*)<\/a>/g, items = [];
  let m;
  while ((m = re.exec(inner))) items.push({ id: m[1], text: m[2] });
  if (items.length < 3 || inner.replace(re, "").trim() !== "") return html;
  const pos = (id) => html.indexOf(' id="' + id + '"');
  for (const it of items) if (pos(it.id) < 0 && /^How it works$/i.test(it.text.trim()) && pos("px-how") >= 0) it.id = "px-how";
  const has = (id) => items.some((x) => x.id === id);
  if (pos("gc") >= 0 && !has("gc") && html.indexOf('id="gc" data-k="route"') >= 0) items.push({ id: "gc", text: "Agency or auction: which leaves you more?" });
  const gi = /<h2 id="gi-t">(Buying to let in [^<:]{1,60}):/.exec(html);
  if (gi && pos("invest") >= 0 && !has("invest")) items.push({ id: "invest", text: gi[1] });
  items.forEach((it, k) => { it.p = pos(it.id); it.k = k; });
  items.sort((a, b) => (a.p < 0 ? 1e12 + a.k : a.p) - (b.p < 0 ? 1e12 + b.k : b.p));
  return html.slice(0, s) + open.replace('class="box toc"', 'class="box toc plr3-toc"') + items.map((it) => '<a href="#' + it.id + '">' + it.text + "</a>").join("") + html.slice(e);
}

// ---------- 10. 404 pages ----------
function plR3Is404(html) { return html.indexOf("<title>Page not found | Assured Estates</title>") >= 0; }
function plR3404(html) {
  if (!plR3Is404(html)) return html;
  let out = html;
  // other#7: no town map band on a mistyped town address
  out = out.replace(/<section class="rs-mapband"[^>]*>[\s\S]*?<\/section>/g, "");
  // other#6: the same header and footer links as every other page (social icons left alone)
  const swaps = [
    ['<button class="hx-menu" type="button" aria-expanded="false"', '<button class="hx-menu" type="button" aria-label="Menu" aria-expanded="false"'],
    ["<a href=/auctions#a-near>Auctions near you</a><a href=/auction-terms>Auction terms</a>", "<a href=/auctions#a-near>Auctions near you</a><a href=/auction-guides>Auction guide hub</a><a href=/auction-terms>Auction terms</a>"],
    ["<a href=/auctions/appraisal>Free auction valuation</a><a href=/guides/is-auction-right-for-my-property>", "<a href=/auctions/appraisal>Free auction valuation</a><a href=/auctions/selling-guide>How selling at auction works</a><a href=/guides/is-auction-right-for-my-property>"],
    ["<a href=/guides/how-to-buy-at-auction-step-by-step>How to buy at auction</a><a href=/guides/registering-to-bid>Registering to bid</a><a href=/guides/legal-pack-checklist-for-buyers>", "<a href=/auctions/buying-guide>How to buy at auction</a><a href=/guides/registering-to-bid>Registering to bid</a><a href=/bidder-code-of-conduct>Bidder code of conduct</a><a href=/auction-help>Auction help centre</a><a href=/guides/legal-pack-checklist-for-buyers>"],
    ["<a href=/guides/auction-basics>Auction guides</a>", "<a href=/auction-guides>Auction guides</a>"],
    ['<a href="/auction-terms">Auction terms</a><a href="/privacy">Privacy</a>', '<a href="/auction-terms">Auction terms</a><a href="/bidder-code-of-conduct">Bidder code of conduct</a><a href="/acceptable-use">Acceptable use</a><a href="/privacy">Privacy</a>'],
  ];
  for (const [a, b] of swaps) if (out.indexOf(a) >= 0) out = out.split(a).join(b);
  // the skip link that every other page has
  if (out.indexOf("po2-skip") < 0 && out.indexOf('id="po2-main"') < 0) {
    const bi = out.indexOf("<body>"), mi = bi < 0 ? -1 : out.indexOf("<main>", bi);
    if (bi >= 0 && mi >= 0) out = out.slice(0, bi) + '<body><a class="po2-skip" href="#po2-main">Skip to content</a>' + out.slice(bi + 6, mi) + '<main tabindex="-1" id="po2-main">' + out.slice(mi + 6);
  }
  return out;
}

PL_PARTS.push(function plR3Run(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf("</head>") < 0) return html;
    if (html.indexOf('id="plr3-css"') >= 0) return html; // already done
    let out = html;
    const step = (fn) => { try { const o = fn(out); if (typeof o === "string" && o.length > out.length / 2) out = o; } catch (e) { /* this step leaves the page as it was */ } };
    const p = typeof path === "string" ? path : "";
    step((h) => plR3404(h));
    step((h) => plR3Calc(h));
    step((h) => plR3FeeRow(h));
    step((h) => plR3CYield(p, h));
    step((h) => plR3Fees(p, h));
    step((h) => plR3Hash(p, h));
    step((h) => plR3ComPages(p, h));
    step((h) => plR3Route(p, h));
    step((h) => plR3Price(h));
    step((h) => plR3Bold(p, h));
    step((h) => plR3Tables(h));
    step((h) => plR3Hint(h));
    step((h) => plR3Hub(h));
    step((h) => plR3Toc(p, h));
    const css = '<style id="plr3-css">' + PL_R3_CSS + (plR3Is404(out) ? PL_R3_CSS404 : "") + "</style>";
    // bundler pages carry a second copy of the page (head included) in their JSON template: the style goes in both
    let headDone = false, tplDone = false;
    const done = plR3Each(out, (t, tpl) => {
      if (tpl && !tplDone) {
        const h = t.indexOf("<\\u002Fhead>");
        if (h >= 0) { tplDone = true; return t.slice(0, h) + plR3Tpl(css) + t.slice(h); }
      } else if (!tpl && !headDone) {
        const h = t.indexOf("</head>");
        if (h >= 0) { headDone = true; return t.slice(0, h) + css + t.slice(h); }
      }
      return t;
    });
    return headDone ? done : html;
  } catch (e) { return html; }
});
