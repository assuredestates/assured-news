// ===== Block "What you could keep" (WS_), 26 Dec 2026, thread "Copy what Purplebricks does well" (round 2) =====
// Thanby picked "All four" (card 26 Dec 17:48 UTC). This block is the main-site half:
//   - /fees: a "What you could keep" calculator, our 1.2% (including VAT) next to an EXAMPLE typical agent fee of 1.42%
//     including VAT, the UK average quoted by the HomeOwners Alliance (guide updated 18 Dec 2026), with the source
//     linked and dated (ASA: comparisons must be fair and verifiable). No rival is named. Visitors can type their own
//     quote's percentage. Works without JavaScript (the defaults are written in the page).
//   - /how-we-market "Once it is live": viewers' feedback form and the 28-day review.
//   - /sell "What's included": a 28-day review row after the "Empty rooms" row (VC block).
// The listings Worker does the rest (feedback emails, seller's viewing diary, 28-day reminder for staff).
// Undo: WS_ON = false. Next wrapper renames this block's line-start `export default`.
const WS_ON = true;
const WS_OUR = 1.2, WS_TYP = 1.42;
const WS_SRC = "https://hoa.org.uk/advice/guides-for-homeowners/i-am-selling/how-much-should-i-pay-the-estate-agent";
const wsGbp = (n) => "\u00a3" + Math.round(n).toLocaleString("en-GB");
const WS_CSS = `<style id="ws-css">
.ws-sec{background:#F6F4F1;border-top:1px solid #E2DDD6;border-bottom:1px solid #E2DDD6}
.ws-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:48px;align-items:start}
.ws-sec h2{margin:0 0 12px}.ws-sec .ws-lede{font-size:18px;line-height:1.55;margin:0 0 28px!important;max-width:560px}
.ws-f{display:grid;gap:16px;max-width:460px}.ws-f label{display:block;font-weight:600;font-size:15px;margin:0 0 6px}
.ws-in{display:flex;align-items:stretch;border:1px solid #B9B3AA;background:#fff}.ws-in span{display:flex;align-items:center;padding:0 12px;font-weight:600;color:#5C6067;background:#EFEBE5}
.ws-in input{flex:1;min-width:0;border:0;font:inherit;font-size:20px;padding:12px 14px;color:#23262B;background:#fff;border-radius:0}.ws-in input:focus{outline:2px solid #F47B20;outline-offset:-2px}
.ws-hint{font-size:14px;color:#5C6067;margin:6px 0 0}
.ws-card{background:#fff;border:1px solid #E2DDD6;padding:28px}
.ws-row{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid #E2DDD6;font-size:17px}.ws-row b{font-size:20px;white-space:nowrap}
.ws-row.us b{color:#23262B}.ws-tag{display:block;font-size:13px;color:#5C6067;margin-top:2px}
.ws-keep{margin:20px 0 6px;font-size:16px;color:#5C6067}.ws-keep b{display:block;font-family:Fraunces,Georgia,serif;font-weight:400;font-size:44px;line-height:1.1;color:#23262B;margin-top:4px}
.ws-note{font-size:14px;line-height:1.5;color:#5C6067;margin:16px 0 0}.ws-note a{color:#23262B}
.ws-cta{display:inline-block;margin-top:18px;background:#F47B20;color:#17191D;font-weight:700;text-decoration:none;padding:14px 22px;border-radius:0}
@media(max-width:900px){.ws-g{grid-template-columns:1fr;gap:28px}.ws-card{padding:22px}.ws-keep b{font-size:36px}}
</style>`;
function wsSection() {
  const p = 250000, us = p * WS_OUR / 100, them = p * WS_TYP / 100;
  return `<section class="sx-sec ws-sec" id="what-you-save" aria-labelledby="ws-h"><div class="sx-in"><div class="ws-g">
<div><h2 id="ws-h">What you could keep</h2><p class="ws-lede">Put in a price to compare our fee with an example of a typical agent's fee. Had a quote? Type its percentage in instead.</p>
<form class="ws-f" onsubmit="return false"><div><label for="ws-p">Sale price</label><div class="ws-in"><span>\u00a3</span><input id="ws-p" inputmode="numeric" autocomplete="off" value="250,000"></div></div>
<div><label for="ws-r">Other agent's fee, including VAT</label><div class="ws-in"><input id="ws-r" inputmode="decimal" autocomplete="off" value="${WS_TYP}"><span>%</span></div><p class="ws-hint">Starts at ${WS_TYP}%, the UK average. Check your quote includes VAT.</p></div></form></div>
<div class="ws-card" aria-live="polite"><div class="ws-row us"><span>Assured Estates<span class="ws-tag">${WS_OUR}% including VAT, paid on completion</span></span><b id="ws-us">${wsGbp(us)}</b></div>
<div class="ws-row"><span id="ws-tl">Example: a typical agent<span class="ws-tag">${WS_TYP}% including VAT</span></span><b id="ws-them">${wsGbp(them)}</b></div>
<p class="ws-keep" id="ws-kl">You could keep<b id="ws-keep">${wsGbp(them - us)}</b></p>
<p class="ws-note">Example only. ${WS_TYP}% including VAT is the UK average estate agent fee given by the <a href="${WS_SRC}" target="_blank" rel="noopener nofollow">HomeOwners Alliance</a> (guide updated 18 December 2026). Agents' fees vary a lot, from under 1% to over 3%. Nothing up front with us, and if your home doesn't sell, you pay nothing.</p>
<a class="ws-cta" href="#match">Had a lower quote? See our price match</a></div></div></div></section>
<script>(function(){var P=document.getElementById("ws-p"),R=document.getElementById("ws-r");if(!P||!R)return;
function g(n){return"\\u00a3"+Math.round(n).toLocaleString("en-GB")}
function run(){var p=parseFloat(String(P.value).replace(/[^0-9.]/g,""))||0,r=parseFloat(String(R.value).replace(/[^0-9.]/g,""));if(!(r>=0&&r<=10))r=${WS_TYP};
var us=p*${WS_OUR}/100,th=p*r/100,d=th-us;document.getElementById("ws-us").textContent=g(us);document.getElementById("ws-them").textContent=g(th);
document.getElementById("ws-tl").innerHTML=(r==${WS_TYP}?"Example: a typical agent":"The other agent")+'<span class="ws-tag">'+r+'% including VAT</span>';
var k=document.getElementById("ws-kl");k.firstChild.nodeValue=d>=0?"You could keep":"Their quote is lower by";document.getElementById("ws-keep").textContent=g(Math.abs(d));}
P.addEventListener("input",run);R.addEventListener("input",run);P.addEventListener("blur",function(){var p=parseFloat(String(P.value).replace(/[^0-9.]/g,""));if(p)P.value=Math.round(p).toLocaleString("en-GB")});})();</script>`;
}
function wsPage(h, path) {
  if (path === "/fees") {
    const a = '<section class="sx-sec fe-list" id="price-list">';
    if (h.indexOf('id="what-you-save"') < 0 && h.indexOf(a) > 0) h = h.replace(a, wsSection() + "\n" + a);
    if (h.indexOf('id="ws-css"') < 0 && h.indexOf("</head>") > 0) h = h.replace("</head>", WS_CSS + "</head>");
  } else if (path === "/how-we-market") {
    h = h.replace("<strong>Someone views.</strong> You hear what they thought. We show them round, or you do.", "<strong>Someone views.</strong> You show them round at times you choose, or we can. Every viewer gets a short feedback form, and you see their answers.");
    const a = "<li><b>Every Friday</b><span><strong>News or not.</strong> Viewings, feedback, enquiries and offers.</span></li>";
    if (h.indexOf("Every 4 weeks</b>") < 0) h = h.replace(a, a + "\n<li><b>Every 4 weeks</b><span><strong>Your 28-day review.</strong> Views, feedback and the price, gone through with you.</span></li>");
    h = h.replace('<span class="mk-nj">Your own progress page, no login: viewings, enquiries and offers. </span>', '<span class="mk-nj">Your own progress page, no login: viewings, feedback, offers, and the viewing times that suit you. </span>');
  } else if (path === "/sell") {
    const a = '<div><dt>Empty rooms</dt><dd>Free <a href="/virtual-staging">virtual staging</a>, up to three rooms.</dd></div>';
    if (h.indexOf("<dt>Price review</dt>") < 0) h = h.replace(a, a + "<div><dt>Price review</dt><dd>Every 4 weeks, with views and viewers' feedback.</dd></div>");
  }
  return h;
}
const WS_VW = [
  ["Accompanied by us, or shown by you.", "Shown by you, or by us if you can't."],
  ["Viewings (accompanied by us, or you show buyers round if you prefer)", "Viewings (you show buyers round, or we can if you can't)"],
  ["viewings accompanied by us or shown by you", "viewings shown by you, or by us if you can't"],
  ["We can accompany viewings for you, or you can show buyers round yourself.", "You show buyers round yourself, or we can do it for you."],
  ["You choose. We can accompany viewings for you, so you do not need to be there, or you can show buyers round yourself.", "Usually you do, as you know the home best. If you can't, we can show buyers round for you."],
  ["No, it is your choice. We can accompany viewings for you, or you can show buyers round yourself if you prefer.", "No. Most sellers do, as they know the home best, but if you can't, we can show buyers round for you."],
  ["<span>Accompanied viewings</span>", "<span>Viewings, by you or us</span>"],
  ["Viewings are accompanied by us or shown by you", "Viewings are shown by you, or by us if you can't"],
  ["the main property portals and accompanied viewings.", "the main property portals and viewings by you or us."],
  ["<li>Show buyers round, if you want us to</li>", "<li>Show buyers round, if you can't</li>"],
  ["<li>Show buyers round yourself, or leave it to us</li>", "<li>Show buyers round yourself, as you know the home best</li>"],
  ["We show you round, or the owner does,", "The owner usually shows you round, or we do,"],
  ["we show buyers round, or you can if you prefer.", "you show buyers round, or we can if you can't."],
];
// Thanby 26 Dec 2026: the seller (or whoever lives there) shows buyers round; we do it only when they can't.
const WS_VW_PATHS = new Set(["/sell", "/how-we-market", "/how-we-market-commercial", "/commercial", "/developers-and-land", "/estate-agency", "/faq", "/guides/choosing-an-estate-agent", "/guides/estate-agent-fees-solihull-compared", "/guides/how-to-sell-your-house-step-by-step", "/instruct", "/our-promise", "/services", "/buy", "/guides/selling-a-house-in-stoke-on-trent"]);
function wsViewings(h) { for (const [a, b] of WS_VW) if (h.indexOf(a) >= 0) h = h.split(a).join(b); return h; }
const WS_INNER = {
  async fetch(request, env, ctx) {
    const res = await WS_PREV.fetch(request, env, ctx);
    if (!WS_ON || request.method !== "GET" || res.status !== 200) return res;
    try {
      const path = new URL(request.url).pathname;
      const vw = WS_VW_PATHS.has(path);
      if ((!vw && !["/fees", "/how-we-market", "/sell"].includes(path)) || !(res.headers.get("content-type") || "").includes("text/html")) return res;
      let t = wsPage(await res.text(), path);
      if (vw) t = wsViewings(t);
      const hd = new Headers(res.headers);
      hd.delete("content-length"); hd.delete("etag");
      return new Response(t, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return res; }
  }
};
export default Object.assign({}, WS_PREV, WS_INNER);
