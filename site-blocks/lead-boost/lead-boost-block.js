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
