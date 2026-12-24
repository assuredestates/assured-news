/* /commercial: the picker, what the seller takes home, the two form steps and the phone bar.
   Sums: open market 2.4%, minimum 6,000; traditional auction 1.5%, minimum 2,100, plus the 350 entry fee. All with VAT in them. */
(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('gf-form');if(!P||!F)return;
function one(s,r){return (r||P).querySelector(s)}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function gbp(n){n=Math.round(n);return (n<0?'-£':'£')+Math.abs(n).toLocaleString('en-GB')}
function put(k,v){one('[data-rb="'+k+'"]').textContent=v}
/* the big figures: if text is made very large, they break after a comma, never inside a number */
function big(k,v){one('[data-rb="'+k+'"]').innerHTML=v.replace(/,/g,',<wbr>')}

/* what you would receive */
var price=400000,box=one('[data-rb-price]'),range=one('.sx-range input'),take=one('.sx-take'),said=D.getElementById('sx-said'),wait=0;
/* "£1.5m" and "250k" are read as people mean them; pence are dropped */
function digits(v){var t=String(v).replace(/[£,\s]/g,'').toLowerCase(),m=/^(\d*\.?\d+)(k|m)$/.exec(t);return m?Math.round(+m[1]*(m[2]==='k'?1e3:1e6)):Math.min(999999999,+t.replace(/\.\d*$/,'').replace(/\D/g,'')||0)}
/* the fee is rounded first, so fee and what is left always add up to the price */
function open_(p){return Math.round(Math.max(6000,p*0.024))}
function auct(p){return Math.round(Math.max(2100,p*0.015))+350}
/* below our minimum fee there is nothing to show: the hint stands there instead */
function sum(p){return p>6000}
function draw(typing){
var p=price,lo=+range.min,hi=+range.max,at=Math.min(hi,Math.max(lo,p||lo)),m=p<250000,n=p<140000,x=one('[data-rb="min"]'),y=one('[data-rb="min2"]');
put('fee',gbp(open_(p)));big('net',gbp(p-open_(p)));put('fee2',gbp(auct(p)));big('net2',gbp(p-auct(p)));
put('lab',m?'Our minimum fee':'Our fee, 2.4%');x.textContent=m?'£6,000 minimum, below £250,000':'Minimum fee £6,000';x.classList.toggle('sx-on',m);
put('lab2',n?'Minimum fee, and £350 entry':'Our fee, 1.5%, and £350 entry');y.textContent=n?'£2,100 minimum, below £140,000':'Minimum fee £2,100, plus entry';y.classList.toggle('sx-on',n);
take.classList.toggle('sx-none',!sum(p));take.classList.toggle('sx-long',p>=1e7);one('.sx-hint').hidden=sum(p);
if(!typing||!/[.km]\s*$/i.test(box.value)&&!/\.\d*$/.test(box.value)){var v=p?p.toLocaleString('en-GB'):'';if(box.value!==v)box.value=v}
if(D.activeElement!==range)range.value=at;
range.style.setProperty('--at','calc(17px + '+(at-lo)/(hi-lo)+' * (100% - 34px))');range.setAttribute('aria-valuetext',gbp(at));
}
/* both routes, said once to screen readers when the figure settles */
function tell(){clearTimeout(wait);wait=setTimeout(function(){said.textContent=sum(price)?'Open market, you receive '+gbp(price-open_(price))+(price<250000?', after our £6,000 minimum fee':'')+'. Traditional auction, you receive '+gbp(price-auct(price))+'.':''},900)}
on(box,'input',function(){price=digits(box.value);draw(1);tell()});
on(box,'blur',function(){price=digits(box.value);draw()});
on(range,'input',function(){price=+range.value;draw();tell()});
function kept(){price=digits(box.value);draw()}
kept();on(D,'DOMContentLoaded',kept);on(W,'pageshow',function(){kept();setTimeout(kept,60)});

/* what are you selling: one answer at a time. Nothing picked here is sent with the form. */
var T=[].slice.call(P.querySelectorAll('.sx-t input')),L=[].slice.call(P.querySelectorAll('[data-lv]')),told=D.getElementById('sx-told'),lv='let';
function show(speak){var t=T.filter(function(x){return x.checked})[0]||T[0],own=t.value==='hotel'||t.value==='land',k=own?t.value:lv,c;
[].forEach.call(P.querySelectorAll('.sx-p'),function(p){var y=p.getAttribute('data-p')===k;p.classList.toggle('sx-cur',y);if(y)c=p});
one('.sx-lv').hidden=own;L.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-lv')===lv))});
if(speak)told.textContent=t.parentNode.textContent.trim()+(own?'':lv==='let'?', with a tenant':', empty')+'. Route that suits: '+one('.sx-large',c).textContent+'.'}
T.forEach(function(t){on(t,'change',function(){show(1);
if(phone()&&one('.sx-ans').getBoundingClientRect().top>W.innerHeight*.6)W.scrollTo({top:one('.sx-ts').getBoundingClientRect().top+W.pageYOffset-84,behavior:calm()?'auto':'smooth'})})});
L.forEach(function(b){on(b,'click',function(){lv=b.getAttribute('data-lv');show(1)})});
show();on(W,'pageshow',function(){show()});

/* the form in two steps. Every field stays in the one form, so what the site's own script sends does not change. */
var A=F.elements.address,C=F.elements.postcode,m=one('.gf-msg',F),G=D.getElementById('gf'),two=false;
one('.sx-send',F).type='submit';
function phone(){return W.innerWidth<901}
function calm(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches}
function step(n,to){two=n===2;F.classList.toggle('sx-on2',two);one('.sx-count span',F).textContent=n;
one('.sx-for span',F).textContent=A.value.trim()+', '+C.value.trim().toUpperCase().replace(/\s+/g,'\u00a0');
if(to)to.focus({preventScroll:true});
var y=F.getBoundingClientRect().top;if(y<72||(phone()&&two))W.scrollTo(0,Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-96))}
function mark(e,bad){e.classList.toggle('gf-bad',bad);if(bad)e.setAttribute('aria-invalid','true');else e.removeAttribute('aria-invalid')}
function next(){var a=!A.value.trim(),v=C.value.trim(),c=!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v);
mark(A,a);mark(C,c);
if(a||c){m.textContent=v&&c&&!a?'Please enter the full postcode of the property, for example ST4 5AB.':'Please fill in the boxes marked in red.';(a?A:C).focus();return}
m.textContent='';step(2,F.elements.name)}
on(one('.sx-next',F),'click',next);
on(one('.sx-back',F),'click',function(){[].forEach.call(F.querySelectorAll('.gf-bad'),function(e){mark(e,false)});m.textContent='';step(1,A)});
on(F,'keydown',function(e){if(e.key==='Enter'&&!two&&!e.isComposing&&(e.target===A||e.target===C)){e.preventDefault();next()}});
on(F,'input',function(){setTimeout(function(){if(!one('.gf-bad',F)&&!F.__busy)m.textContent=''},0)});
/* a send from step one (only a script could do that) is the same as its own button */
on(F,'submit',function(e){if(!two){e.preventDefault();e.stopPropagation();next()}});
/* the site's script has marked its boxes by now: a mark in the hidden step brings that step back */
on(D,'submit',function(e){if(e.target===F)setTimeout(function(){var b=two&&one('.sx-s1 .gf-bad',F);if(b)step(1,b)},0)});
/* the thank-you note takes the form's place: keep it in view */
if(W.MutationObserver)new MutationObserver(function(){var d=one('.gf-done');if(d&&(d.getBoundingClientRect().top<72||d.getBoundingClientRect().bottom>W.innerHeight))W.scrollTo(0,Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-96))}).observe(G,{childList:true});
/* "Free appraisal" links: to the form, or to the thank-you note once it is sent. Runs before the site's own "Free valuation" jump. */
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('a[href="#gf"],a[href="/sell#form"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
var d=one('.gf-done');if(!d&&a.getAttribute('href')!=='#gf'&&a.closest('#gf'))return;
e.preventDefault();e.stopPropagation();
W.scrollTo({top:Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-96),behavior:calm()?'auto':'smooth'});
var i=d||(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches?F:F.elements[two?'name':'address']);if(i===F)F.tabIndex=-1;i.focus({preventScroll:true})},true);

/* the phone bar: from when the form has left the screen until the last ask; away while typing */
var B=D.getElementById('sx-bar'),E=D.getElementById('sx-end'),w=0;
function bar(){w=0;var a=D.activeElement,typing=a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!/^(button|checkbox|range|radio)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&G.getBoundingClientRect().bottom<0&&E.getBoundingClientRect().top>W.innerHeight&&!one('.gf-done'))}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
