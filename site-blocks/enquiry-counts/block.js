// ==== Real enquiry counts (1 Jan 2027) ====
// EQC_ prefix. Outermost block. Umami used to record "Form sent" on every press of any form button (logins,
// postcode boxes, both steps of the instant valuation), before the form was checked or sent. This block:
//   1. renames every press to "Form button pressed" (with the form's name and the old event name as "kind"),
//   2. records "Enquiry sent" only when the server says an enquiry form really sent,
//   3. records "Enquiry failed" when the server or the network refuses it,
//   4. records "Form stopped" when a press sends nothing and the form shows a message (a missing box, the
//      security check), with the start of that message,
//   5. records "Sign-up sent" and "Account created" for the email sign-ups and new accounts.
// No names, emails, phone numbers or postcodes are recorded. To undo: set EQC_ON = false.
const EQC_ON = true;
const EQC_JS = String.raw`(function(){var W=window,D=document;if(W.__eqc)return;W.__eqc=1;
var q=[];function T(n,d){d=d||{};d.page=location.pathname;try{if(W.umami&&W.umami.track){W.umami.track(n,d);return}}catch(e){}if(q.length<20)q.push([n,d])}
var iv=setInterval(function(){if(W.umami&&W.umami.track){clearInterval(iv);var x;while((x=q.shift())){try{W.umami.track(x[0],x[1])}catch(e){}}}},700);setTimeout(function(){clearInterval(iv)},60000);
function clean(s){return String(s||"").replace(/\s+/g," ").replace(/[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}/g,"(postcode)").replace(/\S+@\S+/g,"(email)").replace(/\d{5,}/g,"(number)").trim().slice(0,70)}
var lastSend=0;
function what(path,m,b){if(m!=="POST")return null;
if(path==="/register/submit"){var t="";try{t=(b&&b.get)?String(b.get("form")||""):""}catch(e){}return["Enquiry",t==="seller"?"valuation":t==="buyer"?"buyer":t==="auction"?"auction":"contact"]}
if(path==="/properties/api/enquire"){var k="";try{k=JSON.parse(b).kind||""}catch(e){}return["Enquiry",k==="offer"?"offer":k==="viewing"?"viewing":"property question"]}
if(path==="/register/monthly")return["Sign-up","monthly prices"];
if(path==="/news/subscribe")return["Sign-up","news"];
if(path==="/properties/api/alert")return["Sign-up","property alert"];
if(path==="/account/api/signup")return["Account","account"];
return null}
var F=W.fetch;
if(F)W.fetch=function(u,o){var p=F.apply(this,arguments);try{var m=String((o&&o.method)||(u&&u.method)||"GET").toUpperCase(),s=String((u&&u.url)||u),path=s.replace(/^https?:\/\/[^\/]+/,"").split("?")[0],k=what(path,m,o&&o.body);
if(k){lastSend=Date.now();var good=k[0]==="Enquiry"?"Enquiry sent":k[0]==="Sign-up"?"Sign-up sent":"Account created",bad=k[0]==="Enquiry"?"Enquiry failed":k[0]==="Sign-up"?"Sign-up failed":"Account not created";
p.then(function(r){if(!r||!r.ok){T(bad,{form:k[1],why:"server "+(r?r.status:0)});return}
return r.clone().json().then(function(j){if(j&&(j.ok===false||j.error))T(bad,{form:k[1],why:clean(j.error||"not ok")});else T(good,{form:k[1]})},function(){T(good,{form:k[1]})})},function(){T(bad,{form:k[1],why:"no connection"})})}}catch(e){}return p};
var FORMS="#gf-form,form.lb-form,#iv-1,#iv-2,form.aec-fm,form.rg-form",MSG=".gf-msg,.lb-msg,#iv-m1,#iv-m2,.aec-fail,.rg-fail,.fh-m";
function shown(el){if(!el||el.hidden)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0&&!!String(el.textContent||"").trim()}
function nm(f){return(f.getAttribute("data-t")||f.id||f.className||"form")+""}
function check(f,t0){if(f.__eqcC&&t0-f.__eqcC<1000)return;f.__eqcC=t0;var name=nm(f);
setTimeout(function(){try{if(lastSend>=t0)return;var b=f.querySelector("button:not([type=button]),input[type=submit]");if(b&&b.disabled)return;
var ms=f.querySelectorAll(MSG),m=null,i;for(i=0;i<ms.length;i++)if(shown(ms[i])){m=ms[i];break}
if(!m){var bad=f.querySelector("[aria-invalid=true],input:invalid,select:invalid,textarea:invalid");if(bad)T("Form stopped",{form:name,why:"box not filled: "+clean(bad.name||bad.id||bad.getAttribute("aria-label")||bad.getAttribute("autocomplete")||bad.type||"")});return}
T("Form stopped",{form:name,why:clean(m.textContent)})}catch(x){}},1600)}
D.addEventListener("submit",function(e){var f=e.target;if(!f||!f.matches||!f.matches(FORMS))return;f.__eqcS=Date.now();check(f,f.__eqcS)},true);
D.addEventListener("click",function(e){var b=e.target&&e.target.closest?e.target.closest("button:not([type=button]),input[type=submit]"):null,f=b&&b.closest?b.closest("form"):null;if(!f||!f.matches(FORMS))return;var t0=Date.now();
setTimeout(function(){if(f.__eqcS&&f.__eqcS>=t0-5)return;T("Form button pressed",{form:nm(f),kind:"button"});check(f,t0)},80)},true)})();`;
const EQC_TAG = '<script id="eqc-js">' + EQC_JS + "</script>";
const EQC_SWAPS = [
  // every press is a press, whatever the form
  ['t(n,{page:p})},true)})()', 't("Form button pressed",{page:p,form:k||"none",kind:n})},true)})()'],
  // Form help renames the sold-price postcode box's press; keep that working under the new name
  ['if (n === "Form sent") arguments[0] = "Postcode searched"', 'if (n === "Form sent" || n === "Form button pressed") arguments[0] = "Postcode searched"'],
];
function eqcHtml(h) {
  if (h.indexOf('id="eqc-js"') > -1) return h;
  for (const [a, b] of EQC_SWAPS) { const i = h.indexOf(a); if (i > -1 && h.indexOf(a, i + 1) === -1) h = h.slice(0, i) + b + h.slice(i + a.length); }
  const at = h.lastIndexOf("</body>");
  return at > -1 ? h.slice(0, at) + EQC_TAG + h.slice(at) : h;
}
export default Object.assign({}, EQC_PREV, {
  async fetch(request, env, ctx) {
    const res = await EQC_PREV.fetch(request, env, ctx);
    try {
      if (!EQC_ON || request.method !== "GET") return res;
      if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
      const h = await res.text(), hd = new Headers(res.headers);
      hd.delete("content-length"); hd.delete("etag");
      return new Response(eqcHtml(h), { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return res; }
  },
});
// ---------- end of Real enquiry counts ----------
