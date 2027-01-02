// ---------- Why sell with us + refer a friend (2 January 2027) ----------
// Thanby 2 Jan 2027: cover the five points another local agent shows on its homepage.
//  * Homepage: "Why sell with us", five panels that open, after "Selling with us, in three steps".
//  * /refer-a-friend: how the reward works, a form for the friend, the rules. Built on the /glossary frame.
//  * Sitemap entry. Also fixes missing side margins on phones on three live pages (RF_EDGE).
// OFF SWITCHES: RF_ON (everything), RF_REFER (the reward: page, panel and links).
// The reward amount lives only in RF_AMT. Never add carbon or "green" claims here: the sustainability page is off at Thanby's request.
const RF_ON = true;
const RF_REFER = true;
const RF_AMT = "&pound;50";
const RF_B = "https://assuredestates.co.uk", RF_PAGE = "/refer-a-friend";
const RF_SK = "0x4AAAAAAGbGdV-0Ls9gjPTq";
const rfImg = (id, w, h) => "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + w + "&h=" + h + "&q=70";

const RF_HOME_CSS = `<style id="rf-home">
.rf-why{background:#FBF7F2;padding:88px 0}
.rf-in{max-width:1180px;margin:0 auto;padding:0 30px;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:56px;align-items:stretch}
.rf-why h2{margin:0 0 26px;font-family:Fraunces,Georgia,serif;font-weight:400;font-size:clamp(34px,4vw,52px);line-height:1.08;color:#23262B}
.rf-why details{border-top:1px solid #DDD5CA}
.rf-why details:last-of-type{border-bottom:1px solid #DDD5CA}
.rf-why summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:18px;padding:20px 0;font-family:Fraunces,Georgia,serif;font-size:25px;line-height:1.2;color:#23262B}
.rf-why summary::-webkit-details-marker{display:none}
.rf-why summary:focus-visible{outline:3px solid #F47B20;outline-offset:3px}
.rf-why summary i{flex:none;position:relative;width:20px;height:20px}
.rf-why summary i:before,.rf-why summary i:after{content:"";position:absolute;left:0;top:9px;width:20px;height:2px;background:#F47B20}
.rf-why summary i:after{transform:rotate(90deg);transition:transform .2s}
.rf-why details[open] summary i:after{transform:none}
.rf-why details p{margin:0 0 14px;max-width:54ch;font-size:17px;line-height:1.6;color:#4A4F57}
.rf-why details p:last-child{margin:0 0 24px}
.rf-why details a{color:#B4500B;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.rf-pic{margin:0;min-height:480px;position:relative;overflow:hidden;background:#EDE6DC}
.rf-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
@media (max-width:900px){.rf-why{padding:60px 0}.rf-in{grid-template-columns:1fr;gap:30px;padding:0 20px}.rf-pic{min-height:0;aspect-ratio:4/3;order:-1}.rf-why summary{font-size:22px;padding:18px 0}}
@media (prefers-reduced-motion:reduce){.rf-why summary i:after{transition:none}}
</style>`;
function rfHome() {
  const P = [
    ["Marketing that does your home justice", "Professional photographs, a measured floor plan and a description written for your home. Empty rooms can be furnished digitally for free. You approve every photo and word before it goes on Rightmove, Zoopla and the other portals.", "/how-we-market", "See how we market your home"],
    RF_REFER ? ["Refer a friend, and you both get " + RF_AMT, "Recommend us to someone who is selling. When their sale completes, we send each of you a " + RF_AMT + " M&amp;S gift card. You don&rsquo;t need to have sold with us yourself.", RF_PAGE, "How it works"] : null,
    ["Giving back locally", "We donate regularly to St Basils in Birmingham and Brighter Futures in Stoke-on-Trent. Both help people who are homeless or at risk of losing their home.", "#ae-give", "The organisations we support"],
    ["We know these streets", "All three of us were born and raised in these areas, so we know them. We cover Staffordshire, the West Midlands and Warwickshire, and we&rsquo;ve sold homes in places like Longton, Tividale, Smethwick and Halesowen, so we know what buyers here look for and what work adds value.", "/sold", "See the homes"],
    ["Less paper, fewer car journeys", "We can value your home by video call. Your adverts, Friday updates and progress page are all online, so you can follow your sale from your phone.", "/valuation", "Book a video valuation"],
  ].filter(Boolean);
  return RF_HOME_CSS + '<section class="rf-why" id="why-us" aria-labelledby="rf-h"><div class="rf-in"><div><h2 id="rf-h">Why sell with us</h2>'
    + P.map((p, i) => '<details name="rf-why"' + (i ? "" : " open") + "><summary>" + p[0] + '<i aria-hidden="true"></i></summary><p>' + p[1] + '</p><p><a href="' + p[2] + '">' + p[3] + "</a></p></details>").join("")
    + '</div><figure class="rf-pic"><img src="' + rfImg("1595751100377-9954f1f99bad", 1000, 1100) + '" alt="A sloping street of red-brick houses with bay windows" loading="lazy" width="1000" height="1100"></figure></div></section>';
}

const RF_CSS = `<style id="rf-css">
.rf{padding-top:8px;padding-bottom:56px}
.rf .rf-lede{font-size:20px;line-height:1.5;max-width:720px;margin:0 0 26px;color:#4A4F57}
.rf-acts{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 44px}
.rf-acts .btn{text-align:center}
.rf-sec{border-top:1px solid #E2DDD6;padding:44px 0 0;margin:0 0 48px}
.rf-sec h2{margin:0 0 12px}
.rf-sec p{line-height:1.6}
.rf-steps{list-style:none;margin:22px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.rf-steps li{border-top:3px solid #F47B20;padding:16px 0 0;line-height:1.55}
.rf-steps b{display:block;font-family:Fraunces,Georgia,serif;font-weight:400;font-size:24px;line-height:1.2;margin:0 0 6px}
.rf-two{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:48px;align-items:start}
.rf-note{border:1px solid #E2DDD6;background:#FBF8F4;padding:24px 26px;line-height:1.6}
.rf-note h3{margin:0 0 8px}
.rf-note ul{margin:10px 0 0;padding-left:20px}
.rf-note li{margin:0 0 8px}
.rf-fm{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px;margin:20px 0 0}
.rf-fm label{display:block;font-size:14.5px;font-weight:700;margin:0 0 6px}
.rf-fm .rf-full,.rf-fm>:not(div):not(input){grid-column:1/-1}
.rf-fm input{box-sizing:border-box;width:100%;font:inherit;font-size:16px;padding:12px;border:1px solid #8F887D;border-radius:0;background:#fff;color:#23262B}
.rf-fm input:focus{outline:3px solid #F47B20;outline-offset:1px}
.rf-fm .rf-bad{border-color:#B3261E;background:#FFF7F6}
.rf-fm .rf-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.rf-fm button{border:0;font:inherit;font-weight:700;font-size:17px;padding:15px 26px;cursor:pointer;justify-self:start}
.rf-fm button:disabled{opacity:.6;cursor:wait}
.rf-msg{color:#B3261E;font-weight:700;margin:0}
.rf-msg:empty,.rf-ts:empty{display:none}
.rf-small{font-size:14px;color:#5A5F66;margin:0}
.rf-done{border:1px solid #E2DDD6;background:#FBF8F4;padding:24px;margin:20px 0 0;font-size:17px;line-height:1.55}
.rf-done b{display:block;font-family:Fraunces,Georgia,serif;font-weight:400;font-size:26px;margin:0 0 6px}
@media (max-width:980px){.rf-two{grid-template-columns:1fr;gap:28px}}
@media (max-width:640px){.rf .rf-lede{font-size:18px}.rf-steps{grid-template-columns:1fr}.rf-acts .btn{flex:1 1 100%}.rf-fm{grid-template-columns:1fr}.rf-fm button{justify-self:stretch}.rf-note{padding:20px 18px}}
</style>`;
const RF_SHARE = "https://wa.me/?text=" + encodeURIComponent("If you're thinking of selling, have a look at Assured Estates. Give them my name and we both get a \u00a350 M&S gift card when your sale completes: " + RF_B + RF_PAGE);
const rfMain = () => `<main tabindex="-1" id="po2-main">${RF_CSS}<div class="wrap rf">
<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/sell">Sell</a><span>/</span>Refer a friend</div>
<h1>Refer a friend, and you both get ${RF_AMT}</h1>
<p class="rf-lede">Know someone who is selling? Recommend us. When their sale completes, we send each of you a ${RF_AMT} M&amp;S gift card. Anyone can refer, whether or not you have sold with us.</p>
<div class="rf-acts"><a class="btn sx-wa" href="${RF_SHARE}">Send to a friend on WhatsApp</a><a class="btn" href="#friend">I was recommended</a></div>
<section class="rf-sec" aria-labelledby="rf-1"><h2 id="rf-1">How it works</h2><ol class="rf-steps">
<li><b>Recommend us</b>Send your friend this page and tell us you have, by WhatsApp or on 0121 815 0208.</li>
<li><b>They give your name</b>Your friend tells us who recommended them before they sign with us.</li>
<li><b>Their sale completes</b>We send both of you a ${RF_AMT} M&amp;S gift card within 14 days.</li></ol></section>
<section class="rf-sec" id="friend" aria-labelledby="rf-2"><div class="rf-two"><div><h2 id="rf-2">Were you recommended?</h2>
<p>Tell us who sent you and where your property is. We will call you within one working day to arrange a free valuation.</p>
<form class="rf-fm" data-rf-form="friend" novalidate aria-label="Tell us who recommended you">
<div><label for="rf-name">Your name</label><input id="rf-name" name="name" autocomplete="name" maxlength="120" required></div>
<div><label for="rf-by">Who recommended us?</label><input id="rf-by" name="by" autocomplete="off" maxlength="120" required></div>
<div><label for="rf-phone">Phone</label><input id="rf-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" required></div>
<div><label for="rf-email">Email</label><input id="rf-email" name="email" type="email" autocomplete="email" maxlength="120" required></div>
<div><label for="rf-addr">Property address</label><input id="rf-addr" name="address" autocomplete="street-address" maxlength="160" required></div>
<div><label for="rf-pc">Postcode</label><input id="rf-pc" name="postcode" autocomplete="postal-code" maxlength="10" required></div>
<input class="rf-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="rf-full rf-ts"></div><p class="rf-msg rf-full" role="alert"></p>
<button type="submit" class="btn rf-full">Request my free valuation</button>
<p class="rf-small rf-full">We use these details to arrange your valuation and to send the M&amp;S gift cards. See our <a href="/privacy">privacy notice</a>.</p>
</form></div>
<div class="rf-note"><h3>The rules</h3><ul>
<li>It covers homes, commercial property and land sold through our estate agency. Auction sales are not included.</li>
<li>We need the name of the person who recommended you before you sign our agreement. We can&rsquo;t add it afterwards.</li>
<li>One reward for each completed sale: one M&amp;S gift card for the person who referred, one for the seller.</li>
<li>Nothing is due if the sale does not complete.</li>
<li>You can&rsquo;t refer yourself or a property you own or part own.</li>
<li>The reward does not change our fee, which is on <a href="/fees">our fees page</a>.</li>
<li>If we change or end the offer, referrals we have already confirmed still count.</li></ul></div></div></section>
</div></main>` + RF_SCRIPT;
const RF_SCRIPT = `<script>(function(){var D=document,W=window;
function ts(box){if(box.__w!=null||box.__q)return;box.__q=1;function go(){try{box.__w=W.turnstile.render(box,{sitekey:"${RF_SK}",size:"flexible",appearance:"interaction-only",callback:function(t){box.__t=t},"expired-callback":function(){box.__t=""},"error-callback":function(){box.__t=""}})}catch(e){}}
if(W.turnstile&&W.turnstile.render)return go();(W.__aeLbQ=W.__aeLbQ||[]).push(go);if(W.__aeLbTsJs)return;W.__aeLbTsJs=1;W.__aeLbTs=function(){var a=W.__aeLbQ||[];W.__aeLbQ=[];a.forEach(function(x){try{x()}catch(e){}})};var s=D.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs";s.async=true;D.head.appendChild(s)}
[].forEach.call(D.querySelectorAll("form[data-rf-form]"),function(f){if(f.__rf)return;f.__rf=1;var kind=f.getAttribute("data-rf-form"),box=f.querySelector(".rf-ts");
function v(n){var e=f.elements[n];return e?String(e.value||"").trim():""}
function say(t){f.querySelector(".rf-msg").textContent=t||""}
f.addEventListener("focusin",function(){ts(box)});
f.addEventListener("input",function(e){e.target.classList.remove("rf-bad");e.target.removeAttribute("aria-invalid")});
f.addEventListener("submit",function(e){e.preventDefault();if(f.__busy)return;var first=null,why="";
[].forEach.call(f.querySelectorAll("[required]"),function(el){var n=el.name,x=v(n),bad=!x;
if(!bad&&n==="email"&&!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(x)){bad=true;why=why||"Please check your email address."}
if(!bad&&n==="phone"&&x.replace(/\\D/g,"").length<10){bad=true;why=why||"Please enter a full phone number, including the area code."}
if(!bad&&n==="postcode"&&!/^[A-Za-z]{1,2}\\d[A-Za-z\\d]?\\s*\\d[A-Za-z]{2}$/.test(x)){bad=true;why=why||"Please enter the full postcode, for example ST4 5AB."}
el.classList.toggle("rf-bad",bad);if(bad){el.setAttribute("aria-invalid","true");if(!first)first=el}else el.removeAttribute("aria-invalid")});
if(first){say(why||"Please fill in the boxes marked in red.");first.focus();return}
say("");f.__busy=1;var b=f.querySelector("button"),lab=b.textContent;b.disabled=true;b.textContent="Sending...";ts(box);
function fail(t){f.__busy=0;b.disabled=false;b.textContent=lab;say(t)}
var t0=Date.now();(function wait(){var k=box.__t;if(!k&&W.turnstile&&box.__w!=null){try{k=W.turnstile.getResponse(box.__w)}catch(x){}}
if(!k){if(Date.now()-t0>12000)return fail("Please complete the security check above the button, then press it again.");return setTimeout(wait,150)}
var fd=new FormData(),msg,ev;["name","phone","email"].forEach(function(n){fd.append(n,v(n))});
fd.append("form","seller");fd.append("address",v("address"));fd.append("postcode",v("postcode").toUpperCase());fd.append("type","House");
fd.append("notes","REFERRED BY A FRIEND. | Recommended by: "+v("by")+" | M&S gift cards are due to both when this sale completes. | Sent from "+location.pathname);
msg="We have noted who recommended you. We will call you within one working day to arrange your valuation.";ev="Referral enquiry";
fd.append("website",v("website"));fd.append("cf-turnstile-response",k);box.__t="";
fetch("/register/submit",{method:"POST",body:fd}).then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw new Error((j&&j.error)||"error");
var fn=v("name").split(/\\s+/)[0]||"",dn=D.createElement("div");dn.className="rf-done";dn.setAttribute("role","status");dn.tabIndex=-1;var bb=D.createElement("b");bb.textContent="Thank you"+(fn?", "+fn:"")+".";dn.appendChild(bb);
dn.appendChild(D.createTextNode(msg));f.parentNode.replaceChild(dn,f);try{dn.focus()}catch(x){}
try{if(W.umami)W.umami.track(ev,{page:location.pathname})}catch(x){}
}).catch(function(err){try{if(box.__w!=null)W.turnstile.reset(box.__w)}catch(x){}fail(String(err&&err.message).indexOf("check")>-1?"Please complete the security check and try again.":"Sorry, that did not send. Please try again, or call us on 0121 815 0208.")})})()});});
D.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-ti-go]");if(!a)return;var id=(a.getAttribute("href")||"").slice(1),s=D.getElementById(id);if(!s)return;e.preventDefault();try{s.scrollIntoView({behavior:"smooth",block:"start"})}catch(x){s.scrollIntoView()}
var f=s.querySelector("form[data-rf-form]");if(f){ts(f.querySelector(".rf-ts"));setTimeout(function(){try{f.elements.name.focus({preventScroll:true})}catch(x){}},500)}history.replaceState(null,"","#"+id)});
})();</script>`;

function rfPage(h) {
  const s = h.indexOf("<main"), e = h.indexOf("</main>"); if (s < 0 || e < 0) return null;
  const title = "Refer a friend: you both get " + RF_AMT.replace("&pound;", "\u00a3") + " | Assured Estates", desc = "Recommend Assured Estates to someone selling in Staffordshire or the Midlands. When their sale completes, you each get a " + RF_AMT.replace("&pound;", "\u00a3") + " M&amp;S gift card.", url = RF_B + RF_PAGE;
  h = h.slice(0, s) + rfMain() + h.slice(e + 7);
  const set = (re, v) => { h = h.replace(re, (m, a, b) => a + v + b); };
  set(/(<title>)[^<]*(<\/title>)/, title); set(/(<meta name="description" content=")[^"]*(">)/, desc);
  set(/(<meta property="og:title" content=")[^"]*(">)/, title.replace(/ \|.*/, "")); set(/(<meta property="og:description" content=")[^"]*(">)/, desc);
  set(/(<meta property="og:url" content=")[^"]*(">)/, url); set(/(<link rel="canonical" href=")[^"]*(">)/, url);
  h = h.replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"DefinedTermSet"[\s\S]*?<\/script>/, "");
  h = h.replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"BreadcrumbList"[\s\S]*?<\/script>/, () => '<script type="application/ld+json">' + JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ["Sell", "/sell"], ["Refer a friend", RF_PAGE]].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: RF_B + c[1] })) }) + "</script>");
  return h.replace(/ aria-current="page"(?=[^>]*href="\/glossary")/g, "").replace(/(href="\/glossary"[^>]*?) aria-current="page"/g, "$1");
}
// These three live pages have text touching the screen edge on phones (their padding rule wipes the side margin).
const RF_EDGE = ["/sale-ready", "/early-access", "/part-exchange-and-assisted-move"];
function rfEdit(h, path) {
  if (RF_EDGE.includes(path)) return h.replace(".ti{padding:8px 0 56px}", ".ti{padding-top:8px;padding-bottom:56px}");
  if (path === "/") { const m = '<section class="hx-areas">', i = h.indexOf(m); return i < 0 || h.includes('id="why-us"') ? h : h.slice(0, i) + rfHome() + h.slice(i); }
  if (path === "/sitemap.xml" && RF_REFER && !h.includes(RF_B + RF_PAGE + "<")) { const i = h.lastIndexOf("</urlset>"); return i < 0 ? h : h.slice(0, i) + "<url><loc>" + RF_B + RF_PAGE + "</loc><lastmod>2027-01-02</lastmod></url>\n" + h.slice(i); }
  return h;
}
export default Object.assign({}, RF_PREV, {
  async fetch(request, env, ctx) {
    if (!RF_ON || (request.method !== "GET" && request.method !== "HEAD")) return RF_PREV.fetch(request, env, ctx);
    const u = new URL(request.url), path = u.pathname.replace(/(.)\/+$/, "$1"), page = RF_REFER && path === RF_PAGE;
    if (page && u.pathname !== RF_PAGE) return Response.redirect(RF_B + RF_PAGE + u.search, 301);
    const res = await RF_PREV.fetch(page ? new Request(u.origin + "/glossary", { method: "GET", headers: request.headers }) : request, env, ctx);
    try {
      if (!page && ((path !== "/" && path !== "/sitemap.xml" && !RF_EDGE.includes(path)) || request.method !== "GET")) return res;
      if (res.status !== 200) return res;
      const h = await res.clone().text(), out = page ? rfPage(h) : rfEdit(h, path);
      if (!out || out === h) return page ? RF_PREV.fetch(request, env, ctx) : res;
      const hd = new Headers(res.headers); ["content-length", "etag", "last-modified"].forEach((k) => hd.delete(k));
      return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: hd });
    } catch (e) { return res; }
  },
});
// ---------- end of Why sell with us + refer a friend ----------
