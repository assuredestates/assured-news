/* a postcode typed on another page (as on the old page) */
(function(){if(window.__aePc)return;window.__aePc=1;var v;try{v=sessionStorage.getItem("aePostcode");}catch(e){}if(!v)return;var n=0,t=setInterval(function(){var i=document.querySelector("input[placeholder=Postcode]");if(i&&!i.value){var d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");d.set.call(i,v);i.dispatchEvent(new Event("input",{bubbles:true}));try{sessionStorage.removeItem("aePostcode");}catch(e){}clearInterval(t);}if(++n>60)clearInterval(t);},250);})();
/* the valuation form (as on the old page, unchanged) */
(function(){
var W=window,SK="0x4AAAAAAGbGdV-0Ls9gjPTq",P=location.pathname,Q=new URLSearchParams(location.search);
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
function done(f){var first=val(f,"name").split(/\s+/)[0]||"",pc=val(f,"postcode").toUpperCase();track("Valuation sent");
var steps=SELL?'<li><b>We call you within one working day</b> to book a time to visit. We are open Monday to Saturday, 8am to 6pm.</li><li><b>We visit the property</b> at a time that suits you.</li><li><b>Your written valuation</b> follows within 72 hours of the visit, for both routes, with our recommendation.</li>'
:'<li><b>We call you within one working day</b> to talk through the property and arrange a visit. We are open Monday to Saturday, 8am to 6pm.</li><li><b>Your free appraisal</b> follows, with a guide price, reserve and a timetable to auction.</li><li><b>If auction is not the right route</b> for the property, we will say so.</li>';
W.__aeLbDone='<div class="lb-tick" aria-hidden="true">&#10003;</div><h2>Thank you'+(first?", "+esc(first):"")+'. Your request is with us.</h2><p>Here is what happens next:</p><ol>'+steps+'</ol><p>No obligation, and nothing to pay upfront. Want to talk sooner?</p>'
+'<div class="lb-acts"><a class="lb-wabtn" href="https://wa.me/441218150208?text='+encodeURIComponent("Hi Assured Estates, I have just asked for a free valuation on your website.")+'" target="_blank" rel="noopener">WhatsApp us</a><a class="lb-call" href="tel:+441218150208">Call 0121 815 0208</a></div>'
+(/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(pc)?'<p class="lb-pg">While you wait: <a href="/price-guide" data-lb-pc="'+esc(pc)+'">see what homes near '+esc(pc)+' sold for</a></p>':"");
f.style.display="none";var d=showDone(f);try{d.focus({preventScroll:true})}catch(e){}var y=d.getBoundingClientRect().top+(W.pageYOffset||0)-96;W.scrollTo(0,Math.max(0,y))}
function send(f){if(f.__busy)return;var first=null,why="";
["address","postcode","name","phone","email"].forEach(function(n){var el=f.querySelector('[name="'+n+'"]');if(!el)return;var v=el.value.trim(),bad=!v;
if(!bad&&n==="email"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){bad=true;why=why||"Please check your email address."}
if(!bad&&n==="phone"&&v.replace(/\D/g,"").length<10){bad=true;why=why||"Please check your phone number."}
if(!bad&&n==="postcode"&&!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v)){bad=true;why=why||"Please enter the full postcode, for example ST4 5AB."}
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
})();
