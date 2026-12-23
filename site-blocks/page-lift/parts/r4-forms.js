// ---- Page lift, part "r4-forms" (plR4f / PL_R4F_): round 4 form and tool behaviour fixes (23 Dec 2026) ----
// From the 23 Dec improvement search (finding ids in brackets). Each fix is a small script before </body> (one
// <script id="plr4f-js"> per page, holding only the pieces that page needs; on the five bundler pages the
// security-check piece is a second script, id="plr4f-js0", in the loading shell), one small <style id="plr4f-css">
// on the two kinds of page that need it, and one exact swap of the shared "Swipe to see more" script. Running the
// part twice changes nothing, a step that is unsure leaves the page as it was, and nothing here sends a form.
//  1. Swipe hint (speed-12, speed-v1), every page. The inline script that puts "Swipe to see more" above wide tables on
//     phones watched the whole page and measured every table again after every change to the page, and printed the
//     hint two or three times when another script had added a class to it. The script is swapped for one that reads
//     all tables first and writes afterwards, measures again only when a table is added, a table changes size, the
//     window is resized or the page finishes loading, and knows its own hint whatever classes it has been given.
//     The swap is exact (only the "how many hidden pixels" number may differ): if the script on the page is not the
//     one known here, it is left alone. The other Workers copy the page frame, so they get it with the frame.
//  2. Security check that cannot load (gaps-1), every page with the valuation form (#gf-form), the instant
//     valuation (#iv-2) and the form on /sell and /probate-property-auction (class lb-form). The form waited 10 to
//     12 seconds and then asked the visitor to complete a check that was not on
//     the screen. Now, when the check's script has failed to load, the visitor is told at once to call or WhatsApp
//     (both are links; the WhatsApp link opens the way the r4-menu part makes every WhatsApp link open); when the wait
//     ends with no check loaded, the same message replaces the old sentence. The old sentence stays for the case it
//     fits: the check is on the screen and waiting.
//  3. /which-route (a11y-8, forms-19, journeys-7): the answers are a named group ("Question 2 of 5" and the
//     question), so a screen reader reads the question when focus lands on the first answer; the keyboard goes to the
//     result heading when the result appears and to the first answer after "Start again" or "Back"; and "Our online
//     auctions start around mid 2027." moves from the small print under the buttons to just under the result
//     heading, in the same small style.
//  4. /commercial (journeys-v2): a link to /commercial#gf landed above the form, because the rents table is added
//     after the browser has jumped. The page now settles on the form until the visitor scrolls, taps or types.
//  5. /contact, /instruct, /register (forms-6, forms-18, forms-v2, forms-20, forms-17 and links-v1): before a send
//     the postcode must be a full UK postcode (the valuation form's own pattern and words) and is tidied to
//     "ST4 5AB"; /contact checks the phone as the valuation form does (/register and /instruct keep their own phone
//     check); a visit day that is a Sunday or outside the days the date box allows stops the send, with the reason
//     under the box; an error under a box that has been put right is cleared; /register follows #buyer, #seller and
//     #auction when only that part of the address changes.
//  6. /fees and /sell (forms-19): the fee box tells screen readers its new answer about a second after the last
//     change ("Total fee £3,300. You receive £271,700."), through one hidden status line.
//  7. Town pages (a11y-10): the hidden tick box behind "Show all postcodes" sits at the foot of the chart beside its
//     visible label, so the browser scrolls the label and its focus ring into view.
// UNDO: delete this file (nothing else refers to it).

// ---------- 1. swipe hint ----------
// The script as the site sends it today, cut at the number of hidden pixels that earn a hint (8, or 24 after r3-fixes).
const PL_R4F_HINT_A = "(function(){if(window.__aeIpf)return;window.__aeIpf=1;try{var m=window.matchMedia('(max-width:600px)'),t=0;function go(){t=0;var c=document.querySelectorAll('elevenlabs-convai'),b=document.querySelectorAll('table'),i,e,p,has,need;for(i=0;i<c.length;i++){e=c[i];if(m.matches){if(e.getAttribute('variant')!=='tiny')e.setAttribute('variant','tiny')}else if(e.getAttribute('variant')==='tiny')e.removeAttribute('variant')}for(i=0;i<b.length;i++){e=b[i];p=e.previousElementSibling;has=!!p&&p.className==='ae-swipe';need=m.matches&&e.scrollWidth>e.clientWidth+";
const PL_R4F_HINT_B = ";if(need&&!has){p=document.createElement('p');p.className='ae-swipe';p.setAttribute('aria-hidden','true');p.textContent='Swipe to see more \u2192';e.parentNode.insertBefore(p,e)}else if(!need&&has){p.parentNode.removeChild(p)}}}function q(){if(!t)t=setTimeout(go,150)}new MutationObserver(q).observe(document.documentElement,{childList:true,subtree:true});window.addEventListener('resize',q);window.addEventListener('load',q);q()}catch(e){}})();";
// The replacement. No double quote, backslash or closing tag in it, so the same text is right inside the JSON
// template of a bundler page. go() reads every table before it writes anything; q() asks for one go() 150ms later.
const PL_R4F_HINT_NEW_A = "(function(){if(window.__aeIpf)return;window.__aeIpf=1;try{var m=window.matchMedia('(max-width:600px)'),t=0,seen=typeof WeakSet==='function'?new WeakSet():null,ro=seen&&typeof ResizeObserver==='function'?new ResizeObserver(q):null;" +
  "function mine(p){return !!p&&!!p.classList&&p.classList.contains('ae-swipe')}" +
  "function go(){t=0;var c=document.querySelectorAll('elevenlabs-convai'),b=document.querySelectorAll('table'),i,e,p,has,w=[];" +
  "for(i=0;i<c.length;i++){e=c[i];if(m.matches){if(e.getAttribute('variant')!=='tiny')e.setAttribute('variant','tiny')}else if(e.getAttribute('variant')==='tiny')e.removeAttribute('variant')}" +
  "for(i=0;i<b.length;i++){e=b[i];w.push(m.matches&&e.scrollWidth>e.clientWidth+";
const PL_R4F_HINT_NEW_B = ");if(ro&&!seen.has(e)){seen.add(e);ro.observe(e)}}" +
  "for(i=0;i<b.length;i++){e=b[i];p=e.previousElementSibling;has=mine(p);while(has&&mine(p.previousElementSibling))p.parentNode.removeChild(p.previousElementSibling);" +
  "if(w[i]&&!has){p=document.createElement('p');p.className='ae-swipe';p.setAttribute('aria-hidden','true');p.textContent='Swipe to see more \u2192';e.parentNode.insertBefore(p,e)}else if(!w[i]&&has){p.parentNode.removeChild(p)}}}" +
  "function q(){if(!t)t=setTimeout(go,150)}" +
  "function hit(r){for(var i=0;i<r.length;i++){var g=r[i].target,k=g?g.nodeName:'',a=r[i].addedNodes,j,n;if(k==='TBODY'||k==='TR'||k==='TABLE'||k==='THEAD'){q();return}" +
  "for(j=0;j<a.length;j++){n=a[j];if(n.nodeType===1&&(n.nodeName==='TABLE'||n.nodeName==='ELEVENLABS-CONVAI'||(n.firstElementChild&&n.querySelector('table,elevenlabs-convai')))){q();return}}}}" +
  "new MutationObserver(hit).observe(document,{childList:true,subtree:true});window.addEventListener('resize',q);window.addEventListener('load',q);q()}catch(e){}})();";
// at: where the script first starts in the page (from indexOf). Every copy is swapped (a bundler page has two).
function plR4fHint(html, at) {
  let out = "", pos = 0, n = 0;
  while (at >= 0) {
    const s = at + PL_R4F_HINT_A.length;
    let e = s;
    while (e < s + 3 && html.charCodeAt(e) >= 48 && html.charCodeAt(e) <= 57) e++;
    if (e > s && html.startsWith(PL_R4F_HINT_B, e)) {
      out += html.slice(pos, at) + PL_R4F_HINT_NEW_A + html.slice(s, e) + PL_R4F_HINT_NEW_B;
      pos = e + PL_R4F_HINT_B.length;
      n++;
    } // else: not the script known here, left as it was
    at = html.indexOf(PL_R4F_HINT_A, s);
  }
  return n ? out + html.slice(pos) : html;
}

// ---------- 2. the security check could not load ----------
const PL_R4F_TS_JS = String.raw`(function(){var W=window,D=document;if(W.__plr4fTs)return;W.__plr4fTs=1;
var OLD='Please complete the security check above the button, then press it again.',bad=0;
function link(m,h,t){var a=D.createElement('a');a.href=h;a.textContent=t;m.appendChild(a)}
function put(m){var x=D.createDocumentFragment();x.appendChild(D.createTextNode('We could not run the security check in your browser. Call '));link(x,'tel:+441218150208','0121 815 0208');
x.appendChild(D.createTextNode(' or '));link(x,'https://wa.me/441218150208','WhatsApp us');x.appendChild(D.createTextNode(' and we will take your details.'));m.textContent='';m.appendChild(x);m.hidden=false;
try{var r=m.getBoundingClientRect();if(r.top<96||r.bottom>W.innerHeight-12)m.scrollIntoView({block:'center'})}catch(e){}}
function ours(f){return !!f&&(f.id==='gf-form'||f.id==='iv-2'||(!!f.classList&&f.classList.contains('lb-form')))}
function box(f){return f.id==='iv-2'?D.getElementById('iv-m2'):f.querySelector('.gf-msg,.lb-msg')}
function watch(m){if(m.__plr4f||!W.MutationObserver)return;m.__plr4f=1;new MutationObserver(function(){if(m.textContent===OLD&&!W.turnstile){bad=1;put(m)}}).observe(m,{childList:true,characterData:true,subtree:true})}
W.addEventListener('error',function(e){var s=e&&e.target;if(s&&s.tagName==='SCRIPT'&&String(s.src||'').indexOf('challenges.cloudflare.com/turnstile')>-1)bad=1},true);
W.addEventListener('submit',function(e){try{var f=e.target;if(!ours(f))return;var m=box(f);if(!m)return;
if(bad&&!W.turnstile){e.preventDefault();e.stopImmediatePropagation();put(m);return}
watch(m)}catch(x){}},true)})();`;

// ---------- 3. /which-route ----------
const PL_R4F_EQ_JS = String.raw`(function(){var D=document,b=D.getElementById('eq-body');if(!b||!window.MutationObserver||b.__plr4f)return;b.__plr4f=1;
var first=1,WHEN='Our online auctions start around mid 2027.';
function lost(){var a=D.activeElement;return !a||a===D.body||a===D.documentElement||!a.isConnected}
function foc(x){try{x.focus({preventScroll:true})}catch(e){try{x.focus()}catch(e2){}}}
var kb=0;D.addEventListener('keydown',function(){kb=1},true);D.addEventListener('pointerdown',function(){kb=0},true);
function show(x){try{if(!kb)return;var r=x.getBoundingClientRect(),e=D.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!e||!(e===x||x.contains(e)))x.scrollIntoView({block:'center'})}catch(e2){}}
function f(){try{var q=b.querySelector('.eq-q'),o=b.querySelector('.eq-opts'),r=b.querySelector('.eq-res'),h,s,n,w,x;
if(q&&o){if(!q.id)q.id='eq-qh';if(!o.getAttribute('role')){o.setAttribute('role','group');o.setAttribute('aria-labelledby','eq-step '+q.id)}
if(!first&&lost()){x=o.querySelector('button');if(x){foc(x);show(x)}}}
if(r){h=r.querySelector('h3');if(h&&!h.hasAttribute('tabindex')){h.setAttribute('tabindex','-1');
s=r.querySelector('p.eq-small');n=s&&s.firstChild;
if(n&&n.nodeType===3&&n.nodeValue.indexOf(WHEN)===0&&!r.querySelector('.plr4f-when')){w=D.createElement('p');w.className='eq-small plr4f-when';w.textContent=WHEN;h.parentNode.insertBefore(w,h.nextSibling);n.nodeValue=n.nodeValue.slice(WHEN.length).replace(/^\s+/,'')}
if(!first&&lost())foc(h)}}
first=0}catch(e){}}
new MutationObserver(f).observe(b,{childList:true});f()})();`;

// ---------- 4. /commercial#gf ----------
const PL_R4F_HASH_JS = String.raw`(function(){var W=window,D=document;if(W.__plr4fHash)return;W.__plr4fHash=1;var h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
if(!/^[A-Za-z][A-Za-z0-9_-]{0,60}$/.test(h))return;try{var nv=W.performance&&performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(nv&&nv.type&&nv.type!=='navigate')return}catch(e){}var moved=0,ro=null;
function stop(){moved=1;if(ro){try{ro.disconnect()}catch(e){}ro=null}}
['wheel','touchstart','keydown','mousedown'].forEach(function(t){W.addEventListener(t,stop,{passive:true,once:true})});
function go(){var e=D.getElementById(h);if(moved||!e)return;var m=(parseFloat(getComputedStyle(e).scrollMarginTop)||0)+(parseFloat(getComputedStyle(D.documentElement).scrollPaddingTop)||0),r=e.getBoundingClientRect().top;if(Math.abs(r-m)>24)e.scrollIntoView()}
setTimeout(go,350);setTimeout(go,1200);W.addEventListener('load',function(){go();setTimeout(go,600)});
try{if(W.ResizeObserver&&D.body){ro=new ResizeObserver(function(){setTimeout(go,60)});ro.observe(D.body)}}catch(e){}
setTimeout(stop,10000)})();`;

// ---------- 5. /contact, /instruct, /register ----------
const PL_R4F_FORM_JS = String.raw`(function(){var W=window,D=document;if(W.__plr4fFm)return;W.__plr4fFm=1;
var FORMS='form.rg-form,#bj-instruct,#aec-form',WRAP='.rg-f,.bj-ff,.aec-ff',MSG='.rg-err,em',EMAIL=/^[^@\s]+@[^@\s]+\.[^@\s]+$/,
PC=/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/,PCMSG='Please enter the full postcode of the property, for example ST4 5AB.';
function wrap(i){return i&&i.closest?i.closest(WRAP):null}
function note(w){return w?w.querySelector(MSG):null}
[].forEach.call(D.querySelectorAll(FORMS),function(f){[].forEach.call(f.querySelectorAll(MSG),function(m){m.__o=m.textContent})});
function mark(i,msg){var w=wrap(i),m=note(w);if(w)w.classList.add('bad');if(m&&msg)m.textContent=msg;i.setAttribute('aria-invalid','true')}
var day=D.getElementById('s-vday'),dw=wrap(day),dm=note(dw),SUN=dm?dm.textContent:'';
function days(){var n=60;try{var p=day.max.split('-'),t=new Date();n=Math.round((new Date(+p[0],p[1]-1,+p[2])-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5)||60}catch(e){}return n}
function dayBad(){if(!day||!day.value)return '';var p=day.value.split('-');if(p.length!==3)return '';
if((day.min&&day.value<day.min)||(day.max&&day.value>day.max))return 'out';return new Date(+p[0],p[1]-1,+p[2]).getDay()===0?'sun':''}
function dayShow(){var b=dayBad();if(dw)dw.classList.toggle('bad',!!b);if(dm){dm.textContent=b==='out'?'Please pick a day within the next '+days()+' days, Monday to Saturday.':SUN;dm.style.display=b?'block':''}
if(b)day.setAttribute('aria-invalid','true');else day.removeAttribute('aria-invalid');return b}
if(day&&dw)day.addEventListener('change',dayShow);
W.addEventListener('submit',function(e){try{var f=e.target;if(!f||!f.matches||!f.matches(FORMS))return;
if(f.id==='aec-form'){var c=f.querySelector('input[name=topic]:checked');if(c&&c.value==='else')return}
var stop=false,ph=f.querySelector('input[name=phone]'),pc=f.querySelector('input[name=postcode]'),n,x;
[].forEach.call(f.querySelectorAll('[required]'),function(i){if(i.disabled)return;var w=wrap(i),m=note(w),v=String(i.value||'').trim();if(!w)return;
if(m&&m.__o!=null)m.textContent=m.__o;w.classList.toggle('bad',!v||(i.type==='email'&&!EMAIL.test(v)));i.removeAttribute('aria-invalid')});
if(ph&&!ph.disabled&&ph.value.trim()){n=ph.value.replace(/\D/g,'').length;
if(f.id==='aec-form'){if(n<10){mark(ph,'Please check your phone number.');stop=true}}
else if(n<10||n>15){mark(ph,'Please enter a full phone number, including the area code.');stop=true}}
if(pc&&!pc.disabled&&pc.value.trim()){x=pc.value.trim();
if(PC.test(x)){x=x.toUpperCase().replace(/\s+/g,'');pc.value=x.slice(0,-3)+' '+x.slice(-3)}else{mark(pc,PCMSG);stop=true}}
if(day&&dw&&f.contains(day)&&dayShow())stop=true;
if(stop){e.preventDefault();e.stopImmediatePropagation();var first=f.querySelector('.bad input:not([disabled]),.bad select:not([disabled]),.bad textarea:not([disabled])');if(first)first.focus()}}catch(x){}},true);
W.addEventListener('hashchange',function(){try{var h=(location.hash||'').slice(1);if(['buyer','seller','auction'].indexOf(h)<0)return;var b=D.querySelector('.rg-tab[data-t='+h+']');if(!b)return;
if(b.getAttribute('aria-selected')!=='true')b.click();b.scrollIntoView({block:'center'})}catch(e){}})})();`;

// ---------- 6. /fees and /sell: the fee box says its new answer ----------
const PL_R4F_FEE_JS = String.raw`(function(){var W=window,D=document;if(W.__plr4fFee)return;W.__plr4fFee=1;
var SEL='input[aria-label="Price in pounds"],input[aria-label="Expected sale price in pounds"]',t=0;
function sec(){var i=D.querySelector(SEL);return i&&i.closest?i.closest('section'):null}
function live(s){var l=D.getElementById('plr4f-fee');if(l&&!s.contains(l)){l.parentNode.removeChild(l);l=null}
if(!l){l=D.createElement('p');l.id='plr4f-fee';l.setAttribute('role','status');l.setAttribute('aria-live','polite');l.style.cssText='position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0';s.appendChild(l)}return l}
function say(){try{var s=sec();if(!s)return;var l=live(s),was=l.textContent,x,a,b,o;x=String(s.innerText||'').replace(/\s+/g,' ');if(was)x=x.split(was).join(' ');
a=/Total fee\s*(-?\u00a3-?[\d,]+)/.exec(x);b=/You receive\s*(-?\u00a3-?[\d,]+)/.exec(x);o=b?((a?'Total fee '+a[1]+'. ':'')+'You receive '+b[1]+'.'):'';
if(o!==was)l.textContent=o}catch(e){}}
function later(e){try{var x=e.target,s=sec();if(!s||!x||!s.contains(x))return;if(e.type==='click'&&!(x.closest&&x.closest('button')))return;live(s);clearTimeout(t);t=setTimeout(say,900)}catch(e2){}}
D.addEventListener('input',later);D.addEventListener('click',later)})();`;

// ---------- CSS ----------
// /which-route: no focus ring on the result heading (focus is put there for screen readers; it is not a control: the
// same as the site does for #po2-main after the skip link), and
// the spacing of the "mid 2027" line under it. Town pages: the hidden "Show all postcodes" tick box goes to the foot
// of the chart, where its visible label is.
const PL_R4F_CSS_EQ = "html .eq .eq-res h3:focus,html .eq .eq-res h3:focus-visible{outline:none!important;box-shadow:none!important}.eq .eq-res p.eq-small.plr4f-when{margin:-6px 0 16px}";
const PL_R4F_CSS_TOWN = "figure.cltw:has(>input.cltw-tg){position:relative}figure.cltw>input.cltw-tg{top:auto!important;bottom:0!important;left:0!important}";

// Text for the JSON page template of bundler pages: quotes escaped, "</" written as "<\u002F".
function plR4fTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
// Where the bundler page's JSON template starts and ends ([-1, -1] on every other page).
function plR4fTplSpan(html) {
  const open = '<script type="__bundler/template">', a = html.indexOf(open);
  if (a < 0) return [-1, -1];
  const z = html.indexOf("</script>", a);
  return z < 0 ? [-1, -1] : [a + open.length, z];
}
// Puts a script before the end of the page. On a bundler page (span = its template) it goes at the end of the JSON
// template, whose scripts run once the real page has replaced the loading shell; on every other page before the
// last </body>.
function plR4fBody(html, add, span) {
  if (span[0] >= 0) {
    const b = html.lastIndexOf("<\\u002Fbody>", span[1]);
    if (b > span[0]) return html.slice(0, b) + plR4fTpl(add) + html.slice(b);
  }
  const b = html.lastIndexOf("</body>");
  return b < 0 ? html : html.slice(0, b) + add + html.slice(b);
}

// Speed: this runs on every page view, so the page is searched as little as possible. The swipe-hint script sits in
// the footer; everything this part adds to the body comes after it, so "already done" is looked for from there on,
// and the form is looked for in the body only. A bundler page is known by the loader named in its first lines.
PL_PARTS.push(function plR4fRun(path, html) {
  try {
    if (typeof html !== "string") return html;
    const head = html.indexOf("</head>");
    if (head < 0) return html;
    let out = html, at = html.indexOf(PL_R4F_HINT_A);
    if (at >= 0) { try { const o = plR4fHint(html, at); if (typeof o === "string" && o.length > html.length / 2) out = o; } catch (e) { out = html; } }
    else at = html.indexOf(PL_R4F_HINT_NEW_A);
    if (html.indexOf("plr4f-js", at < 0 ? 0 : at) >= 0) return out; // already done
    const p = typeof path === "string" && path.length > 1 ? path.replace(/\/+$/, "") : "/";
    const bundler = html.lastIndexOf("__bundler", 8192) >= 0;
    const js = [];
    let css = "";
    // The forms that wait for the security check: the valuation form (#gf-form), the instant valuation (#iv-2) and
    // the form on /sell and the probate auction page (given the class lb-form by its own script).
    const lb = bundler && (html.lastIndexOf("lb-form", 8192) >= 0 || ((p === "/sell" || p === "/probate-property-auction") && html.indexOf("lb-form", 8192) >= 0));
    const ts = lb || html.indexOf('id="gf-form"', head) >= 0 || (bundler && html.indexOf('id=\\"gf-form\\"', head) >= 0) || (p === "/instant-valuation" && html.indexOf('id="iv-2"', head) >= 0);
    if (ts && !bundler) js.push(PL_R4F_TS_JS);
    if (p === "/which-route" && html.indexOf('id="eq-body"', head) >= 0) { js.push(PL_R4F_EQ_JS); css += PL_R4F_CSS_EQ; }
    if (p === "/commercial") js.push(PL_R4F_HASH_JS);
    if (p === "/contact" || p === "/instruct" || p === "/register") js.push(PL_R4F_FORM_JS);
    if (p === "/fees" || p === "/sell") js.push(PL_R4F_FEE_JS);
    if (/^\/estate-agents-[a-z-]+$/.test(p)) css += PL_R4F_CSS_TOWN;
    if (ts && bundler) {
      // On a bundler page the security-check piece goes in the loading shell, not in the page template: it only
      // listens on the window (which outlives the swap of the page) and it has to be listening before the form's own
      // script, which starts inside the template.
      const b = out.lastIndexOf("</body>");
      if (b >= 0) out = out.slice(0, b) + '<script id="plr4f-js0">' + PL_R4F_TS_JS + "</script>" + out.slice(b);
      else js.unshift(PL_R4F_TS_JS);
    }
    if (js.length) {
      const o = plR4fBody(out, '<script id="plr4f-js">' + js.join("\n") + "</script>", bundler ? plR4fTplSpan(out) : [-1, -1]);
      if (o.length > out.length) out = o;
    }
    // the style goes at the end of the head (the head comes before everything changed above, so "head" still points at it)
    if (css && html.lastIndexOf("plr4f-css", head) < 0 && out.startsWith("</head>", head)) out = out.slice(0, head) + '<style id="plr4f-css">' + css + "</style>" + out.slice(head);
    return out;
  } catch (e) { return html; }
});
