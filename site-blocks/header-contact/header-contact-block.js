// ---------- Header v4 + new Contact us page (17 Dec 2026) ----------
// Thread "Tidy header menus and contact page". thanby 17 Dec 2026 08:36 UK: "get rid of the phone number and just put
// phone as a telephone logo and add a news section. also with the auctions in the header, can we add some sub pages?",
// then "go"; 08:39 UK: change the Contact menu to a "Contact us" button that goes to a contact page laid out like a
// reference site they sent (layout ideas only: none of its wording, images or branding are used).
// What it does, on the finished page (both the plain HTML and the JSON template copy on bundler pages):
// - Header bar (1200px and wider): Estate agency, Auctions (now a menu with 8 sub-pages), News (new menu: weekly news,
//   local guides, news by email), Resources (Property news moved out to News), then a "Contact us" button where the
//   Contact menu was, the phone as a round telephone icon only (number kept for screen readers and as a hover title),
//   log in, WhatsApp us, Free valuation.
// - Phone menu (below 1200px): same groups as accordions plus a "Contact us" link; call, WhatsApp and email buttons stay.
// - /contact: new page body (hero with buttons and four facts, how it works + every way to reach us beside an enquiry
//   form, questions, closing band). The form sends to the existing /register/submit as a seller, buyer or auction entry
//   (same Google Sheet tabs and email to enquiries@), so nothing new is needed behind it. "Something else" shows the
//   WhatsApp and email buttons instead, because the sheet has no general enquiries tab.
// WIRING: this block sits before the "Next improvements" block. nxHtml() calls hdr4 (with h and path) on the line
// after its atpLinks call. nxAfter() also lets 404 pages through to nxHtml, so the "page not found" page gets the same
// header. UNDO: delete this block and that call line (and put nxAfter's status test back to 200 only if wanted).

const H4_NAV_OLD_START = "<details class=ae-ct name=aenav><summary>Estate agency</summary>";
const H4_NAV_OLD_END = "<a class=ae-hw href=https://wa.me/441218150208 target=_blank rel=noopener>WhatsApp us</a>";
const H4_MM_OLD_START = "<details class=ae-mm-g name=aemm><summary>Estate agency</summary>";
const H4_MM_OLD_END = "<a class=ae-mm-em href=mailto:enquiries@assuredestates.co.uk>enquiries@assuredestates.co.uk</a></div>";

// Menus. Big menus (feature card + columns of links, opening on hover with a mouse, on tap or click otherwise) for
// Estate agency, Auctions and Resources; a small list for News. The same lists feed the phone menu.
// Each link is [address, name]; a feature card is [heading, one or two sentences, address, link text].
const H4_MENUS = [
  { name: "Estate agency",
    feature: ["Free valuation", "A written valuation within one working day, from sold prices near you. No obligation.", "/sell", "Book a free valuation"],
    cols: [
      ["Selling", [["/estate-agency", "How it works"], ["/sell", "Sell your home"], ["/instruct", "Instruct us online"], ["/fees", "Our fees"], ["/our-promise", "Our promise"]]],
      ["Buying", [["/buy", "Buy a property"], ["/register#buyer", "Register as a buyer"], ["/price-guide", "Price guide"], ["/guides/how-to-buy-a-house-step-by-step", "How to buy a house"], ["/guides/first-time-buyer-guide", "First-time buyer guide"]]],
      ["Landlords and commercial", [["/landlords-and-investors", "Landlords and investors"], ["/developers-and-land", "Developers and land"], ["/guides/commercial-land-and-property-types", "Commercial property"], ["/areas", "Areas we cover"]]],
    ] },
  { name: "Auctions",
    feature: ["Our auction house", "Online property auctions for Staffordshire, the West Midlands and Warwickshire. Launching soon.", "/auctions", "About our auctions"],
    cols: [
      ["Auctions", [["/auctions", "Our auction house"], ["/lot-14-32-lode-lane-solihull", "Example lot"], ["/auctions#a2", "Auction fees"], ["/auctions#a-near", "Auctions near you"], ["/auction-terms", "Auction terms"]]],
      ["Selling at auction", [["/auctions/appraisal", "Free auction valuation"], ["/guides/is-auction-right-for-my-property", "Is auction right for me?"], ["/probate-property-auction", "Probate and inherited property"], ["/guides/tips-for-a-successful-auction-sale", "Tips for a successful sale"], ["/guides/auction-seller-fees-compared", "Seller fees compared"]]],
      ["Buying at auction", [["/account/create?for=auctions", "Register for auctions"], ["/guides/how-to-buy-at-auction-step-by-step", "How to buy at auction"], ["/guides/registering-to-bid", "Registering to bid"], ["/guides/legal-pack-checklist-for-buyers", "Legal pack checklist"], ["/guides/bridging-loans-and-auction-finance", "Auction finance"]]],
    ] },
  { name: "News",
    list: [["/news", "Property news", "Our weekly round-up of UK property news"], ["/news/guides", "Local property guides", "Selling and valuing in your area"], ["/news#email", "News by email", "The weekly round-up in your inbox"]] },
  { name: "Resources",
    feature: ["Calculators", "Stamp duty, selling costs, auction or open market, mortgages and more.", "/calculators", "Try our calculators"],
    cols: [
      ["Guides", [["/guides/selling", "Selling guides"], ["/guides/buying", "Buying guides"], ["/guides/auction-basics", "Auction guides"], ["/guides/selling-situations", "Selling situations"], ["/guides/finance-and-tax", "Finance and tax"], ["/guides/", "All guides"]]],
      ["Tools", [["/calculators", "Calculators"], ["/price-guide", "Price guide"], ["/faq", "FAQs"], ["/glossary", "Glossary"]]],
      ["About us", [["/about", "Who we are"], ["/our-promise", "Our promise"], ["/areas", "Areas we cover"], ["/contact", "Contact us"]]],
    ] },
];

// Header CSS. Selectors carry one more :not() than header v3's (which use two), so these win wherever they meet.
const H4_B = "html:root body header:has(>div:first-child>nav>details.ae-ct)";
const H4_P = H4_B + ">div:first-child>nav:not(#ae-z):not(#ae-y):not(#ae-h4)";
const H4_CSS = "<style id=ae-h4-css>" +
  "@media (min-width:1200px){" +
  // phone: round icon only
  H4_P + ">a.ae-ph{box-sizing:border-box!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;width:44px!important;height:44px!important;margin:0 0 0 8px!important;padding:0!important;gap:0!important;border:1.5px solid #CFC8B8!important;border-radius:50%!important;font-size:0!important;line-height:0!important}" +
  // Contact us button
  H4_P + ">a.ae-cu{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 auto!important;box-sizing:border-box!important;height:46px!important;margin:0 0 0 auto!important;padding:0 16px!important;border:1.5px solid #12213F!important;border-radius:999px!important;background:#fff!important;color:#12213F!important;font-size:15px!important;font-weight:700!important;line-height:1!important;text-decoration:none!important;white-space:nowrap!important}" +
  H4_P + ">a.ae-cu:hover{background:#12213F!important;color:#fff!important}" +
  // big menus: the panel spans the whole white bar, under it
  H4_P + ">details.ae-mg{position:static!important}" +
  H4_P + ">details.ae-mg>.ae-ct-m{inset:calc(100% + 10px) 0 auto 0!important;min-width:0!important;padding:0!important;border-radius:20px!important;overflow:hidden!important}" +
  H4_P + " .ae-mg-in{display:grid!important;grid-template-columns:minmax(0,1.15fr) repeat(3,minmax(0,1fr))!important;gap:36px!important;padding:30px 36px 32px!important;white-space:normal!important;text-align:left!important}" +
  H4_P + " .ae-mg-f{display:flex!important;flex-direction:column!important;align-items:flex-start!important;padding:24px!important;border-radius:16px!important;background:#12213F!important;color:#fff!important}" +
  H4_P + " .ae-mg-f>b{display:block!important;margin:0 0 8px!important;color:#fff!important;font-size:20px!important;font-weight:800!important;line-height:1.2!important}" +
  H4_P + " .ae-mg-f>p{margin:0 0 18px!important;color:rgba(255,255,255,.82)!important;font-size:14.5px!important;font-weight:400!important;line-height:1.5!important}" +
  H4_P + " .ae-mg-f>a{display:inline-block!important;margin-top:auto!important;padding:0!important;background:none!important;white-space:normal!important;color:#C9A66B!important;font-size:15px!important;font-weight:700!important;text-decoration:none!important}" +
  H4_P + " .ae-mg-f>a:hover{color:#fff!important}" +
  H4_P + " .ae-mg-c>b{display:block!important;margin:4px 0 12px!important;padding:0 0 10px!important;border-bottom:2px solid #C9A66B!important;color:#12213F!important;font-size:17px!important;font-weight:800!important;line-height:1.25!important}" +
  H4_P + " .ae-mg-c>a{display:block!important;margin:0!important;padding:7px 0!important;white-space:normal!important;border-radius:0!important;color:#3A3D45!important;font-size:15px!important;font-weight:500!important;line-height:1.35!important;text-decoration:none!important;background:none!important;border:0!important}" +
  H4_P + " .ae-mg-c>a:hover{color:#12213F!important;text-decoration:underline!important;text-underline-offset:4px!important}" +
  H4_P + ">.ae-ct:not(.ae-mg)>.ae-ct-m{min-width:300px!important}" +
  H4_P + ">.ae-ct>summary{padding:12px 10px!important}" +
  H4_P + ">a.ae-hw{padding:0 14px!important}" +
  "}" +
  "@media (min-width:1200px) and (max-width:1339px){" +
  H4_P + ">.ae-ct>summary{padding:12px 8px!important}" +
  H4_P + ">a.ae-cu{padding:0 14px!important}" +
  H4_P + ">a.ae-ph{margin-left:6px!important}" +
  H4_P + " .ae-mg-in{gap:26px!important;padding:26px 28px!important}" +
  "}" +
  // computers: WhatsApp is a round green button with the logo, so Free valuation leads (asked 17 Dec; the words stay for screen readers)
  "@media (min-width:1200px){" +
  H4_P + ">a.ae-hw{width:46px!important;padding:0!important;gap:0!important;justify-content:center!important;border-radius:50%!important;font-size:0!important}" +
  "}" +
  // phone menu: small headings inside the open groups
  H4_B + " .ae-mm-g>div>b.ae-mm-h{display:block!important;margin:10px 0 2px!important;padding:0 12px!important;color:#94712F!important;font-size:11.5px!important;font-weight:700!important;letter-spacing:.1em!important;text-transform:uppercase!important}" +
  H4_B + " .ae-mm-g>div>b.ae-mm-h:first-child{margin-top:2px!important}" +
  // guide pages: space between the "min read" line and a box straight under it (asked 17 Dec)
  "article>.meta+.prose>.example:first-child{margin-top:28px!important}" +
  "</style>" +
  // Open the big menus on hover where there is a mouse; a click on an open one keeps it open.
  "<script>(function(){if(window.__aeH4)return;window.__aeH4=1;var mq=window.matchMedia(\"(hover:hover) and (pointer:fine) and (min-width:1200px)\"),t;" +
  "function shut(k){document.querySelectorAll(\"details.ae-ct[open]\").forEach(function(x){if(x!==k)x.open=false;});}" +
  "document.addEventListener(\"mouseover\",function(e){if(!mq.matches)return;var d=e.target&&e.target.closest?e.target.closest(\"header details.ae-ct\"):null;clearTimeout(t);" +
  "if(d){if(!d.open){shut(d);d.open=true;d.setAttribute(\"data-hov\",String(Date.now()));}}else if(document.querySelector(\"header details.ae-ct[open][data-hov]\")){t=setTimeout(function(){document.querySelectorAll(\"header details.ae-ct[open][data-hov]\").forEach(function(x){x.open=false;x.removeAttribute(\"data-hov\");});},300);}});" +
  "document.addEventListener(\"click\",function(e){if(!mq.matches)return;var s=e.target&&e.target.closest?e.target.closest(\"header details.ae-ct>summary\"):null;if(s&&s.parentNode.open&&s.parentNode.hasAttribute(\"data-hov\")){e.preventDefault();s.parentNode.removeAttribute(\"data-hov\");}},true);" +
  "})();</script>";

function h4Desk() {
  let s = "";
  for (const m of H4_MENUS) {
    if (m.list) {
      s += "<details class=ae-ct name=aenav><summary>" + m.name + "</summary><div class=ae-ct-m>";
      for (const [href, label, line] of m.list) s += "<a href=" + href + ">" + label + "<small>" + line + "</small></a>";
      s += "</div></details>";
      continue;
    }
    const [fh, fp, fa, fl] = m.feature;
    s += "<details class=\"ae-ct ae-mg\" name=aenav><summary>" + m.name + "</summary><div class=ae-ct-m><div class=ae-mg-in>" +
      "<div class=ae-mg-f><b>" + fh + "</b><p>" + fp + "</p><a href=" + fa + ">" + fl + " &rarr;</a></div>";
    for (const [head, links] of m.cols) {
      s += "<div class=ae-mg-c><b>" + head + "</b>";
      for (const [href, label] of links) s += "<a href=" + href + ">" + label + "</a>";
      s += "</div>";
    }
    s += "</div></div></details>";
  }
  // no phone icon in the bar (asked 17 Dec: header looked crowded); the number stays on /contact, in the footer and in the phone menu
  return s + "<a class=ae-cu href=/contact>Contact us</a>" +
    H4_NAV_OLD_END + H4_CSS;
}
function h4Phone() {
  let s = "";
  for (const m of H4_MENUS) {
    s += "<details class=ae-mm-g name=aemm><summary>" + m.name + "</summary><div>";
    if (m.list) for (const [href, label] of m.list) s += "<a href=" + href + ">" + label + "</a>";
    else for (const [head, links] of m.cols) {
      s += "<b class=ae-mm-h>" + head + "</b>";
      for (const [href, label] of links) s += "<a href=" + href + ">" + label + "</a>";
    }
    s += "</div></details>";
  }
  return s + "<a href=/contact>Contact us</a>" +
    "<div class=ae-mm-c><a class=ae-mm-call href=tel:+441218150208>Call 0121 815 0208</a>" +
    "<a class=ae-mm-wa href=https://wa.me/441218150208 target=_blank rel=noopener>WhatsApp us</a>" + H4_MM_OLD_END;
}
const H4_NAV_NEW = h4Desk();
const H4_MM_NEW = h4Phone();

// Template (JSON) form of a piece of HTML, as on the bundler pages: quotes as \" and "</" as "<\u002F".
function h4Esc(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
// Replace every start..end range (the Auctions link inside it differs a little from page to page) with `to`.
function h4Ranges(h, a, b, to) {
  let out = "", i = 0, n = 0;
  for (;;) {
    const s = h.indexOf(a, i);
    if (s < 0) break;
    const e = h.indexOf(b, s);
    if (e < 0 || e - s > 6000) break;
    out += h.slice(i, s) + to;
    i = e + b.length; n++;
  }
  return n ? out + h.slice(i) : h;
}

// ---- /contact page body ----
const H4_SITEKEY = typeof RG_SITEKEY === "string" ? RG_SITEKEY : (typeof BJ_INSTRUCT_SITEKEY === "string" ? BJ_INSTRUCT_SITEKEY : "");
const H4_ICON_PHONE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
const H4_ICON_CLOCK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const H4_ARROW = '<span aria-hidden="true" class="aec-ar">&rarr;</span>';

const H4_CONTACT_CSS = `<style id="aec-css">
.aec{--n:#12213F;--g:#C9A66B;--gd:#94712F;--c:#F6F3EC;--t:#181A1F;--m:#5B5E66;--l:#E4DED1;color:var(--t);font-size:16px;line-height:1.55}
.aec *{box-sizing:border-box}
.aec-w{max-width:1200px;margin:0 auto;padding:0 32px}
.aec a{color:inherit}
.aec-hero{text-align:center;padding:64px 0 8px}
.aec-eb{display:inline-block;margin:0 0 18px;font-size:12.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--gd)}
.aec h1{margin:0 auto;max-width:900px;font-size:58px;line-height:1.06;letter-spacing:-.025em;font-weight:800;color:var(--n)}
.aec h1 span{display:block;color:var(--gd)}
.aec-sub{max-width:640px;margin:22px auto 0;font-size:18px;color:#3A3D45}
.aec-sub b{color:var(--n)}
.aec-cta{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:30px 0 0}
.aec .aec-b{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 24px;border-radius:12px;font-size:16px;font-weight:700;line-height:1.2;text-decoration:none;border:1.5px solid var(--n);cursor:pointer;font-family:inherit}
.aec .aec-b1{background:var(--n);color:#fff}
.aec .aec-b1:hover{background:#0B1630}
.aec .aec-b2{background:#fff;color:var(--n)}
.aec .aec-b2:hover{background:var(--c)}
.aec .aec-b3{background:var(--g);border-color:var(--g);color:var(--t)}
.aec-ar{font-size:18px;line-height:1}
.aec-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;max-width:1000px;margin:46px auto 0;padding:26px 0 0;border-top:1px solid var(--l);list-style:none}
.aec-facts li{padding:0 12px}
.aec-facts b{display:block;font-size:22px;font-weight:800;color:var(--n);letter-spacing:-.01em}
.aec-facts span{display:block;margin-top:2px;font-size:13.5px;color:var(--m)}
.aec-two{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:56px;align-items:start;padding:72px 0 24px}
.aec-left{position:sticky;top:120px}
.aec h2{margin:0;font-size:40px;line-height:1.1;letter-spacing:-.02em;font-weight:800;color:var(--n)}
.aec h2 span{display:block;color:var(--gd)}
.aec-lead{margin:18px 0 0;font-size:17px;color:#3A3D45;max-width:460px}
.aec-steps{list-style:none;margin:28px 0 0;padding:0;display:grid;gap:18px;max-width:470px}
.aec-steps li{display:grid;grid-template-columns:34px 1fr;gap:6px;font-size:15.5px;color:#3A3D45}
.aec-steps li>i{font-style:normal;font-size:13px;font-weight:700;color:var(--gd);padding-top:2px}
.aec-steps b{color:var(--t)}
.aec-ways{list-style:none;margin:34px 0 0;padding:0;max-width:470px;border-top:1px solid var(--l)}
.aec-ways li{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:15px 0;border-bottom:1px solid var(--l)}
.aec-ways li>span{font-size:14px;color:var(--m)}
.aec-ways li>a,.aec-ways li>b{font-size:16.5px;font-weight:700;color:var(--n);text-decoration:none;text-align:right;overflow-wrap:anywhere}
.aec-ways li>a:hover{text-decoration:underline;text-underline-offset:3px}
.aec-note{margin:16px 0 0;font-size:14px;color:var(--m);max-width:470px}
.aec-card{background:#fff;border:1px solid var(--l);border-radius:24px;padding:34px;box-shadow:0 18px 40px -30px rgba(18,33,63,.35);scroll-margin-top:120px}
.aec-chip{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:var(--c);border:1px solid var(--l);font-size:13.5px;font-weight:600;color:var(--n)}
.aec-card h2{font-size:32px;margin:16px 0 0}
.aec-card>p{margin:8px 0 0;color:var(--m);font-size:15px}
.aec-fm{margin:6px 0 0}
.aec-fm fieldset{border:0;margin:0;padding:0;min-width:0}
.aec-fm legend,.aec-lg{display:flex;align-items:center;gap:12px;width:100%;margin:28px 0 14px;padding:0;float:left;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--m)}
.aec-fm legend::after,.aec-lg::after{content:"";flex:1;height:1px;background:var(--l)}
.aec-fm legend+*,.aec-lg+*{clear:both}
.aec-fm fieldset:first-child legend{margin-top:22px}
.aec-topics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.aec-topics label{position:relative;display:flex;align-items:center;gap:10px;min-height:54px;padding:12px 16px;border:1.5px solid #CFC8B9;border-radius:14px;background:#fff;font-weight:600;font-size:15.5px;cursor:pointer}
.aec-topics input{position:absolute;opacity:0;width:1px;height:1px}
.aec-topics label::before{content:"";flex:none;width:18px;height:18px;border-radius:50%;border:2px solid #B9B1A0;background:#fff}
.aec-topics label:has(input:checked){border-color:var(--n);background:#F3F5FA;box-shadow:0 0 0 1px var(--n) inset}
.aec-topics label:has(input:checked)::before{border-color:var(--n);background:radial-gradient(circle,var(--n) 0 4px,#fff 5px)}
.aec-topics label:has(input:focus-visible){outline:3px solid rgba(30,58,110,.35);outline-offset:2px}
.aec-fr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.aec-ff{display:flex;flex-direction:column;gap:7px;min-width:0}
.aec-ff.full{grid-column:1/-1}
.aec-ff label{font-weight:700;font-size:15px;color:var(--t)}
.aec-ff label i{font-style:normal;font-weight:400;color:var(--m);font-size:13.5px}
.aec-ff input,.aec-ff select,.aec-ff textarea{width:100%;min-width:0;min-height:52px;padding:12px 14px;font:inherit;font-size:16px;color:var(--t);background:#fff;border:1.5px solid #CFC8B9;border-radius:12px}
.aec-ff select{appearance:none;-webkit-appearance:none;padding-right:44px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2312213F' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") right 16px center/18px no-repeat}
.aec-ff textarea{min-height:110px;resize:vertical}
.aec-ff input:focus,.aec-ff select:focus,.aec-ff textarea:focus{outline:0;border-color:#1E3A6E;box-shadow:0 0 0 3px rgba(30,58,110,.18)}
.aec-ff em{display:none;font-style:normal;color:#B3261E;font-size:13px}
.aec-ff.bad em{display:block}
.aec-ff.bad input,.aec-ff.bad select{border-color:#B3261E}
.aec-else{margin:22px 0 0;padding:22px;border-radius:16px;background:var(--c);border:1px solid var(--l)}
.aec-else p{margin:0 0 14px;font-size:15.5px;color:#3A3D45}
.aec-else div{display:flex;flex-wrap:wrap;gap:10px}
.aec-priv{margin:24px 0 18px;padding:16px 18px;border-radius:14px;background:var(--c);font-size:14px;line-height:1.55;color:#3A3D45}
.aec-priv a{text-decoration:underline;text-underline-offset:3px;font-weight:600;color:var(--n)}
.aec-priv label{display:flex;gap:10px;align-items:flex-start;margin-top:10px;font-size:15px;color:var(--t);cursor:pointer}
.aec-priv input{flex:none;width:18px;height:18px;margin:2px 0 0;accent-color:var(--n)}
.aec-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.aec-ts{margin:0 0 18px;max-width:340px}
.aec-fail{margin:0 0 14px;color:#B3261E;font-weight:600}
.aec .aec-send{width:100%;min-height:56px;font-size:17px}
.aec .aec-send[disabled]{opacity:.6;cursor:wait}
.aec-done{text-align:center;padding:26px 6px}
.aec-done h3{margin:0 0 10px;font-size:26px;color:var(--n)}
.aec-done p{margin:0 auto 10px;max-width:460px;color:#3A3D45}
.aec [hidden]{display:none!important}
.aec-faq{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:56px;padding:64px 0 24px;align-items:start}
.aec-faq .aec-lead a{font-weight:700;color:var(--n)}
.aec-qs{border-top:1px solid var(--l)}
.aec-qs details{border-bottom:1px solid var(--l)}
.aec-qs summary{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:22px 4px;list-style:none;cursor:pointer;font-size:18px;font-weight:700;color:var(--n)}
.aec-qs summary::-webkit-details-marker{display:none}
.aec-qs summary::after{content:"+";flex:none;font-size:26px;font-weight:400;line-height:1;color:var(--n);transition:transform .2s}
.aec-qs details[open] summary::after{transform:rotate(45deg)}
.aec-qs details p{margin:-6px 0 22px;padding:0 40px 0 4px;color:#3A3D45}
.aec-qs details a{font-weight:600;color:var(--n)}
.aec-band{margin:56px 0 72px;padding:52px 40px;border-radius:28px;background:var(--n);color:#fff;text-align:center;position:relative;overflow:hidden}
.aec-band::before{content:"";position:absolute;left:50%;top:0;width:120px;height:3px;margin-left:-60px;background:var(--g)}
.aec-band h2{color:#fff;font-size:38px}
.aec-band h2 span{color:var(--g)}
.aec-band p{margin:14px auto 0;max-width:560px;color:rgba(255,255,255,.82);font-size:17px}
.aec-band .aec-cta{margin-top:26px}
.aec-band .aec-b2{background:transparent;color:#fff;border-color:rgba(255,255,255,.6)}
.aec-band .aec-b2:hover{background:rgba(255,255,255,.08)}
@media (max-width:1000px){.aec-two,.aec-faq{grid-template-columns:minmax(0,1fr);gap:36px}.aec-left{position:static}.aec-steps,.aec-ways,.aec-note,.aec-lead{max-width:none}}
@media (max-width:700px){.aec-w{padding:0 16px}.aec-hero{padding:36px 0 0}.aec h1{font-size:38px}.aec-sub{font-size:16.5px}.aec-cta{flex-direction:column;align-items:stretch}.aec .aec-b{width:100%}
.aec-facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 0;margin-top:34px}.aec-two{padding-top:48px}.aec h2{font-size:31px}.aec-card{padding:24px 18px;border-radius:20px}.aec-card h2{font-size:27px}
.aec-fr,.aec-topics{grid-template-columns:minmax(0,1fr)}.aec-faq{padding-top:40px}.aec-qs summary{font-size:16.5px;padding:18px 2px}.aec-qs details p{padding-right:8px}.aec-band{margin:40px 0 48px;padding:40px 20px;border-radius:22px}.aec-band h2{font-size:30px}}
@media (max-width:360px){.aec h1{font-size:33px}.aec-facts b{font-size:19px}}
</style>`;

const H4_CONTACT_MAIN = `<main class="aec" id="main">${H4_CONTACT_CSS}
<section class="aec-hero"><div class="aec-w">
<p class="aec-eb">Contact us</p>
<h1>Selling, buying or bidding? <span>Let's talk.</span></h1>
<p class="aec-sub"><b>Open Monday to Saturday, 8am to 6pm.</b> Send us a message at any hour, call us, or WhatsApp us on the same number, and a member of our team will get back to you.</p>
<div class="aec-cta">
<a class="aec-b aec-b1" href="#enquiry">Send us a message ${H4_ARROW}</a>
<a class="aec-b aec-b2" href="tel:+441218150208">${H4_ICON_PHONE}Call 0121 815 0208</a>
<a class="aec-b aec-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a>
</div>
<ul class="aec-facts">
<li><b>1 working day</b><span>to reply to every message</span></li>
<li><b>8am to 6pm</b><span>Monday to Saturday</span></li>
<li><b>1% + VAT</b><span>estate agency fee, no sale no fee</span></li>
<li><b>Free</b><span>valuations, with no obligation</span></li>
</ul>
</div></section>

<section class="aec-w aec-two">
<div class="aec-left">
<p class="aec-eb">How it works</p>
<h2>Two minutes to send. <span>One working day to hear back.</span></h2>
<p class="aec-lead">Tell us what you need and a member of our team will reply in plain English, with no hard sell.</p>
<ol class="aec-steps">
<li><i>01</i><span><b>Tell us what you need.</b> Selling, buying or our auctions: choose one and add a few details.</span></li>
<li><i>02</i><span><b>We get back to you.</b> By phone, WhatsApp or email, whichever you prefer, within one working day.</span></li>
<li><i>03</i><span><b>We take it from there.</b> A free valuation visit, a property search set up for you, or straight answers about selling or buying at auction.</span></li>
</ol>
<ul class="aec-ways">
<li><span>Call us</span><a href="tel:+441218150208">0121 815 0208</a></li>
<li><span>WhatsApp</span><a href="https://wa.me/441218150208" target="_blank" rel="noopener">Message us</a></li>
<li><span>Email</span><a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a></li>
<li><span>Opening hours</span><b>Mon to Sat, 8am to 6pm</b></li>
<li><span>Where we work</span><a href="/areas">Staffordshire, the West Midlands and Warwickshire</a></li>
</ul>
<p class="aec-note">We do not have a high-street shop. We come to you for valuations and viewings. Calls are recorded.</p>
</div>

<div class="aec-card" id="enquiry">
<span class="aec-chip">${H4_ICON_CLOCK}Takes about two minutes</span>
<h2>Your enquiry</h2>
<p>Fields marked optional can be left blank. Sending this does not commit you to anything.</p>
<form class="aec-fm" id="aec-form" data-t="seller" novalidate>
<fieldset><legend>What can we help with?</legend>
<div class="aec-topics">
<label><input type="radio" name="topic" value="seller" checked>Selling a property</label>
<label><input type="radio" name="topic" value="buyer">Buying a property</label>
<label><input type="radio" name="topic" value="auction">Our auctions</label>
<label><input type="radio" name="topic" value="else">Something else</label>
</div></fieldset>
<div class="aec-else" data-g="else" hidden>
<p>For anything else, the quickest way is a WhatsApp message or an email. We reply within one working day.</p>
<div><a class="aec-b aec-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a><a class="aec-b aec-b2" href="mailto:enquiries@assuredestates.co.uk">Email us</a><a class="aec-b aec-b2" href="tel:+441218150208">${H4_ICON_PHONE}Call us</a></div>
</div>
<div data-g="main">
<fieldset><legend>About you</legend><div class="aec-fr">
<div class="aec-ff full"><label for="aec-name">Your full name</label><input id="aec-name" name="name" required autocomplete="name" maxlength="120"><em>Please tell us your name.</em></div>
<div class="aec-ff"><label for="aec-phone">Phone</label><input id="aec-phone" name="phone" type="tel" required autocomplete="tel" maxlength="40"><em>Please give a phone number.</em></div>
<div class="aec-ff"><label for="aec-email">Email</label><input id="aec-email" name="email" type="email" required autocomplete="email" maxlength="120"><em>Please check the email address.</em></div>
</div></fieldset>
<fieldset data-g="seller"><legend>The property</legend><div class="aec-fr">
<div class="aec-ff full"><label for="aec-addr">Address</label><input id="aec-addr" name="address" required autocomplete="street-address" maxlength="200"><em>Please give the address.</em></div>
<div class="aec-ff"><label for="aec-pc">Postcode</label><input id="aec-pc" name="postcode" required autocomplete="postal-code" maxlength="12"><em>Please give the postcode.</em></div>
<div class="aec-ff"><label for="aec-stype">Type of property</label><select id="aec-stype" name="type"><option>Detached house</option><option>Semi-detached house</option><option>Terraced house</option><option>Bungalow</option><option>Flat or maisonette</option><option>Commercial or mixed use</option><option>Land or a development site</option><option>Something else</option></select></div>
<div class="aec-ff full"><label for="aec-when">When would you like to sell?</label><select id="aec-when" name="timescale"><option>As soon as possible</option><option>Within a month</option><option>In one to three months</option><option>Later, I am planning ahead</option><option>I just want a valuation for now</option></select></div>
</div></fieldset>
<fieldset data-g="buyer" hidden><legend>What you are looking for</legend><div class="aec-fr">
<div class="aec-ff full"><label for="aec-areas">Where are you looking?</label><input id="aec-areas" name="areas" required maxlength="200" placeholder="Towns or postcodes"><em>Please tell us where you are looking.</em></div>
<div class="aec-ff"><label for="aec-pos">Your position</label><select id="aec-pos" name="position" required><option>First-time buyer</option><option>I need to sell first</option><option>My sale is agreed</option><option>Cash buyer</option><option>Investor or landlord</option><option>Something else</option></select></div>
<div class="aec-ff"><label for="aec-budget">Budget <i>(optional)</i></label><input id="aec-budget" name="budget" inputmode="numeric" maxlength="40" placeholder="&pound;"></div>
<div class="aec-ff full"><label for="aec-btype">Type of property <i>(optional)</i></label><select id="aec-btype" name="type"><option value="">Any</option><option>House</option><option>Bungalow</option><option>Flat or maisonette</option><option>Commercial or mixed use</option><option>Land or a development site</option></select></div>
</div></fieldset>
<fieldset data-g="auction" hidden><legend>Our auctions</legend><div class="aec-fr">
<div class="aec-ff full"><label for="aec-int">I would like to</label><select id="aec-int" name="interest"><option>Sell a property at auction</option><option>Buy at auction</option><option>Both sell and buy</option><option>Find out more first</option></select></div>
<div class="aec-ff full"><label for="aec-prop">Property to sell <i>(optional)</i></label><input id="aec-prop" name="property" maxlength="200" placeholder="Address and postcode"></div>
<div class="aec-ff full"><label for="aec-aar">Areas and budget, if buying <i>(optional)</i></label><input id="aec-aar" name="areas" maxlength="200"></div>
</div></fieldset>
<div class="aec-lg">Your message</div>
<div class="aec-ff full"><label for="aec-msg">Anything else we should know? <i>(optional)</i></label><textarea id="aec-msg" data-notes maxlength="1500" placeholder="Best time to call, questions, anything that would help"></textarea></div>
<div class="aec-priv">We use what you tell us to answer your enquiry. See our <a href="/privacy">privacy notice</a>.
<label><input type="checkbox" name="marketing" value="yes">Also email me occasional news and market updates (optional)</label></div>
<div class="aec-hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div class="cf-turnstile aec-ts" data-sitekey="${H4_SITEKEY}" data-size="flexible"></div>
<p class="aec-fail" hidden></p>
<button class="aec-b aec-b1 aec-send" type="submit">Send my enquiry ${H4_ARROW}</button>
</div>
</form>
<div class="aec-done" id="aec-done" hidden tabindex="-1"><h3>Thank you, we have your message</h3><p>A member of our team will get back to you within one working day.</p><p>Need us sooner? Call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a>.</p></div>
</div>
</section>

<section class="aec-w aec-faq">
<div>
<p class="aec-eb">Questions</p>
<h2>Good to know.</h2>
<p class="aec-lead">Rather talk it through? Call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a>.</p>
</div>
<div class="aec-qs">
<details><summary>How quickly will you reply?</summary><p>Within one working day. Messages that arrive on a Sunday or after 6pm are answered the next day we are open.</p></details>
<details><summary>Do you have an office I can visit?</summary><p>We do not have a high-street shop. We come to you for valuations and viewings across Staffordshire, the West Midlands and Warwickshire, and you can reach us by phone, WhatsApp or email.</p></details>
<details><summary>Is the valuation really free?</summary><p>Yes. A free valuation comes with no obligation to sell with us. If you do, our fee is 1% + VAT on completion, and nothing if the property does not sell. Every figure is on our <a href="/fees">fees page</a>.</p></details>
<details><summary>When do your auctions start?</summary><p>Our online property auctions are launching soon. <a href="/account/create?for=auctions">Register for auctions</a> and we will let you know when the first sale is open, or ask for a <a href="/auctions/appraisal">free auction valuation</a> now.</p></details>
<details><summary>Are calls recorded?</summary><p>Yes, calls to our number are recorded. Our <a href="/privacy">privacy notice</a> explains how we look after your information.</p></details>
<details><summary>How do I make a complaint?</summary><p>Tell us by email first and we will try to put it right. Our <a href="/complaints">complaints procedure</a> sets out every step.</p></details>
</div>
</section>

<section class="aec-w"><div class="aec-band">
<h2>Ready when you are. <span>Let's get started.</span></h2>
<p>Start with a free, no-obligation valuation, or send us a message and we will take it from there.</p>
<div class="aec-cta"><a class="aec-b aec-b3" href="/sell">Book a free valuation ${H4_ARROW}</a><a class="aec-b aec-b2" href="#enquiry">Send us a message</a></div>
</div></section>
<script>(function(){var f=document.getElementById("aec-form"),done=document.getElementById("aec-done");if(!f)return;
function topic(){var c=f.querySelector("input[name=topic]:checked");return c?c.value:"seller";}
function show(){var t=topic();f.setAttribute("data-t",t==="else"?"":t);
f.querySelectorAll("[data-g]").forEach(function(g){var k=g.getAttribute("data-g"),on=k===t||(k==="main"&&t!=="else");g.hidden=!on;
if(k!=="main"&&k!=="else")g.querySelectorAll("input,select,textarea").forEach(function(i){i.disabled=!on;});});}
f.addEventListener("change",function(e){if(e.target&&e.target.name==="topic")show();});show();
f.addEventListener("submit",function(e){e.preventDefault();var t=topic();if(t==="else")return;var ok=true,first=null;
f.querySelectorAll("[required]").forEach(function(i){if(i.disabled)return;var w=i.closest(".aec-ff"),v=i.value.trim(),bad=!v||(i.type==="email"&&!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v));w.classList.toggle("bad",bad);if(bad){ok=false;first=first||i;}});
if(!ok){first.focus();return;}
var btn=f.querySelector(".aec-send"),fail=f.querySelector(".aec-fail"),fd=new FormData(f),n=f.querySelector("[data-notes]").value.trim();
fd.delete("topic");fd.append("notes","Sent from the Contact us page"+(n?" | "+n:""));fd.append("form",t);fail.hidden=true;btn.disabled=true;
fetch("/register/submit",{method:"POST",body:fd}).then(function(r){return r.json();}).then(function(j){if(!j.ok)throw new Error(j.error||"error");
f.hidden=true;f.reset();done.hidden=false;done.focus();done.scrollIntoView({block:"center"});
}).catch(function(err){fail.textContent=String(err.message).indexOf("check")>-1?"Please complete the security check and try again.":"Sorry, something went wrong. Please try again, or call 0121 815 0208.";fail.hidden=false;
}).finally(function(){btn.disabled=false;if(window.turnstile)try{window.turnstile.reset(f.querySelector(".cf-turnstile"));}catch(x){}});});})();</script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
</main>`;

function hdr4(h, path) {
  try {
    if (!h.includes(H4_NAV_OLD_START) && !h.includes(H4_MM_OLD_START)) return h;
    // Header: plain HTML, then the JSON template copy (bundler pages).
    h = h4Ranges(h, H4_NAV_OLD_START, H4_NAV_OLD_END, H4_NAV_NEW);
    h = h4Ranges(h, H4_MM_OLD_START, H4_MM_OLD_END, H4_MM_NEW);
    h = h4Ranges(h, h4Esc(H4_NAV_OLD_START), h4Esc(H4_NAV_OLD_END), h4Esc(H4_NAV_NEW));
    h = h4Ranges(h, h4Esc(H4_MM_OLD_START), h4Esc(H4_MM_OLD_END), h4Esc(H4_MM_NEW));
    // New Contact us page body.
    if (path === "/contact") {
      const a = h.indexOf("<main"), b = h.indexOf("</main>");
      if (a > -1 && b > a && h.indexOf("<main", a + 5) < 0) h = h.slice(0, a) + H4_CONTACT_MAIN + h.slice(b + 7);
    }
    return h;
  } catch (e) { return h; }
}
// ---------- end of header v4 + contact page ----------
