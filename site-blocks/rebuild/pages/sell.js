/* /sell: the take-home tool, the two form steps, the route check and the phone bar.
   Sums as before: open market 1.2%; traditional auction 1.5%, minimum 2,100, plus the 350 entry fee; VAT is a sixth of the fee. */
(function(){
var D=document,W=window,P=D.getElementById('po2-main');if(!P)return;
function one(s,r){return (r||P).querySelector(s)}
function q(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function gbp(n){return (Math.round(n)>=0?'£':'-£')+Math.abs(Math.round(n)).toLocaleString('en-GB')}
function put(k,v){one('[data-rb="'+k+'"]').textContent=v}

/* take-home */
var price=185000,box=one('[data-rb-price]'),range=one('.sx-range input'),take=one('.sx-take'),said=D.getElementById('sx-said'),wait=0;
function digits(v){return Number(String(v).replace(/[^\d]/g,''))||0}
function draw(){
var p=price,a=p*0.012,b=Math.max(2100,p*0.015)+350,lo=+range.min,hi=+range.max,at=Math.min(hi,Math.max(lo,p||lo)),v=/\d/.test(box.value)||p?p.toLocaleString('en-GB'):'';
put('fee',gbp(a));put('vat',gbp(a/6));put('net',gbp(p-a));put('fee2',gbp(b));put('vat2',gbp(b/6));put('net2',gbp(p-b));
take.classList.toggle('sx-none',!p);one('.sx-hint').hidden=!!p;
if(box.value!==v)box.value=v;
if(D.activeElement!==range)range.value=at;
range.style.setProperty('--at','calc(17px + '+(at-lo)/(hi-lo)+' * (100% - 34px))');range.setAttribute('aria-valuetext',gbp(at));
}
/* both routes, said once to screen readers when the figure settles */
function tell(){clearTimeout(wait);wait=setTimeout(function(){said.textContent=price?'Open market, you receive '+gbp(price-price*0.012)+'. Traditional auction, you receive '+gbp(price-Math.max(2100,price*0.015)-350)+'.':''},900)}
on(box,'input',function(){price=digits(box.value);draw();tell()});
on(range,'input',function(){price=+range.value;draw();tell()});
/* a figure the browser puts back in the box when the visitor returns to this page (it does so after this script has run) */
function kept(){price=digits(box.value);draw()}
kept();on(D,'DOMContentLoaded',kept);on(W,'pageshow',function(){kept();setTimeout(kept,60)});

/* the form in two steps. Every field stays in the one form, so what is sent does not change. */
var F=D.getElementById('form'),A=F.elements.address,C=F.elements.postcode,R=F.elements.route,m=one('.lb-msg',F),chip=one('.sx-chip',F),two=false;
function say(t){m.textContent=t;m.hidden=!t}
function phone(){return W.innerWidth<901}
function step(n,to){two=n===2;F.classList.toggle('sx-on2',two);one('.sx-count span',F).textContent=n;
one('.sx-for span',F).textContent=A.value.trim()+', '+C.value.trim().toUpperCase();
if(to)to.focus({preventScroll:true});
var y=F.getBoundingClientRect().top;if(y<72||(phone()&&two))W.scrollTo(0,Math.max(0,y+W.pageYOffset-96))}
function mark(e,bad){e.classList.toggle('lb-bad',bad);if(bad)e.setAttribute('aria-invalid','true');else e.removeAttribute('aria-invalid')}
function next(){var a=!A.value.trim(),v=C.value.trim(),c=!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v);
mark(A,a);mark(C,c);
if(a||c){say(v&&c&&!a?'Please enter the full postcode, for example ST4 5AB.':'Please fill in the boxes marked in red.');(a?A:C).focus();return}
say('');step(2,F.elements.name)}
say('');
on(one('.sx-next',F),'click',next);
on(one('.sx-back',F),'click',function(){q('.lb-bad',F).forEach(function(e){mark(e,false)});say('');step(1,A)});
[A,C].forEach(function(i){on(i,'keydown',function(e){if(e.key==='Enter'&&!two&&!e.isComposing){e.preventDefault();next()}})});
['address','postcode','name','phone','email'].forEach(function(n){var e=F.elements[n];on(e,'input',function(x){if(e===C&&x.isTrusted)W.__aeLbPcT=1;mark(e,false);if(!one('.lb-bad',F))say('')})});
/* sending from step one is the same as pressing its own button */
on(one('.sx-send',F),'click',function(e){if(!two){e.preventDefault();e.stopPropagation();next()}});
/* the sending script has marked its boxes by now: a mark in the hidden step brings that step back */
on(D,'submit',function(e){if(e.target!==F||!two)return;var b=one('.sx-s1 .lb-bad',F);if(b)step(1,b)});
/* a route picked in the check is shown at the top of the form */
function route(){var i=R.selectedIndex;chip.hidden=!i;one('b',chip).textContent=['','auction','open market','not sure yet'][i]||''}
on(R,'change',route);on(W,'pageshow',route);route();
/* "Free valuation" links on this page: to the form, or to the thank-you note once it is sent */
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('a[href="#form"],a[href="/sell#form"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey)return;
e.preventDefault();var d=D.querySelector('.lb-done'),x=d||F,mq=W.matchMedia,i=d||(mq&&mq('(pointer:coarse)').matches?F:F.elements[two?'name':'address']);
W.scrollTo({top:Math.max(0,x.getBoundingClientRect().top+W.pageYOffset-96),behavior:mq&&mq('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
if(i===F)F.tabIndex=-1;i.focus({preventScroll:true})});

/* which route suits me: questions, points and words of /which-route (three of its five questions) */
var PT=[[{g:2},{},{a:2,work:1}],[{g:1},{},{a:3,mort:1}],[{g:2},{},{a:2,fast:1}]],ans=[],kind='both',asks=q('[data-q]'),res=one('.sx-res');
function ask(i){asks.concat(res).forEach(function(e,k){e.hidden=k!==i});var t=asks.concat(res)[i],y=one('.sx-quiz').getBoundingClientRect().top;
if(y<72)W.scrollTo(0,Math.max(0,y+W.pageYOffset-(phone()?72:96)));one('h3',t).focus({preventScroll:true})}
function result(){var s={g:0,a:0};ans.forEach(function(n,i){var o=PT[i][n];for(var k in o)s[k]=(s[k]||0)+o[k]});
kind=s.a-s.g>=3?'au':s.g-s.a>=3?'ag':'both';
var w={ag:kind==='ag',time:kind==='ag'&&s.g>=4,mort:kind==='au'&&s.mort,fast:kind==='au'&&s.fast,work:kind==='au'&&s.work&&!(s.mort&&s.fast),both:kind==='both',mid:kind!=='ag'};
q('[data-w]',res).forEach(function(e){e.hidden=!w[e.getAttribute('data-w')]});q('[data-k]',res).forEach(function(e){e.hidden=e.getAttribute('data-k')!==kind});ask(3)}
asks.forEach(function(e,i){q('[data-a]',e).forEach(function(b){on(b,'click',function(){ans[i]=+b.getAttribute('data-a');q('[data-a]',e).forEach(function(x){x.classList.toggle('sx-was',x===b)});if(i<2)ask(i+1);else result()})});
var k=one('.sx-prev',e);if(k)on(k,'click',function(){ask(i-1)})});
on(one('[data-again]'),'click',function(){ans=[];q('.sx-was').forEach(function(x){x.classList.remove('sx-was')});ask(0)});
on(one('[data-use]'),'click',function(){R.selectedIndex=kind==='au'?1:kind==='ag'?2:3;route()});

/* the phone bar: from when the form has left the screen until the last ask; away while typing and over the route answers */
var B=D.getElementById('sx-bar'),E=D.getElementById('sx-end'),K=one('.sx-card'),Z=one('.sx-stage'),w=0;
function bar(){w=0;var a=D.activeElement,h=W.innerHeight,z=Z.getBoundingClientRect(),typing=a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!/^(button|checkbox|range)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&K.getBoundingClientRect().bottom<0&&E.getBoundingClientRect().top>h&&!(z.top<h-20&&z.bottom>h-90)&&!W.__aeLbDone)}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
