/* /auctions: the take-home tool, the picker, the example bid and the phone bar. Sums as before: estate agency 1.2%; traditional auction 1.5%, minimum
   2,100, plus the 350 entry fee; less the monthly cost of keeping the property for the months each route takes. */
(function(){
var D=document,W=window,P=D.getElementById('po2-main');if(!P)return;
function one(s,r){return (r||P).querySelector(s)}
function q(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function gbp(n){n=Math.round(n);return (n<0?'-£':'£')+Math.abs(n).toLocaleString('en-GB')}
function put(k,v){one('[data-ax="'+k+'"]').textContent=v}
/* a very large text size may break a sum in two: only after its comma */
function money(k,n){one('[data-ax="'+k+'"]').innerHTML=gbp(n).replace(/,/g,',<wbr>')}
var price=200000,set={x:1,h:0,m:5},MA=2,box=D.getElementById('ax-price'),range=one('.sx-range input'),take=one('.sx-take'),said=D.getElementById('ax-said'),wait=0;
function digits(v){v=String(v).toLowerCase().replace(/[£,\s]/g,'');var m=/^(\d*\.?\d*)([km]?)/.exec(v)||[0,0,''];return Math.min(999999999,Math.round((+m[1]||0)*(m[2]==='k'?1e3:m[2]==='m'?1e6:1)))}
function draw(){
var a=price*0.012,s=Math.round(price*set.x),b=Math.max(2100,s*0.015)+350,k=set.h*set.m,k2=set.h*MA,n=price-a-k,n2=s-b-k2,none=n2<=0||n<=0,lo=+range.min,hi=+range.max,at=Math.min(hi,Math.max(lo,price||lo)),d=Math.round(n-n2);
put('fee','-'+gbp(a));put('fee2','-'+gbp(b));money('net',n);money('net2',n2);put('mo',set.m);put('keep','-'+gbp(k));put('keep2','-'+gbp(k2));
q('.ax-keep').forEach(function(e){e.hidden=!set.h});
var t=d===0?'Both routes leave you about the same.':(d>0?'Our estate agency':'Our auction')+' leaves you about '+gbp(Math.abs(d))+' more.';
put('msg',t);take.classList.toggle('sx-none',none);one('.sx-hint').hidden=!none;
if(D.activeElement!==range)range.value=at;
range.style.setProperty('--at','calc(17px + '+(at-lo)/(hi-lo)+' * (100% - 34px))');range.setAttribute('aria-valuetext',gbp(at));
clearTimeout(wait);wait=setTimeout(function(){said.textContent=none?'':'Auction, you keep '+gbp(n2)+'. Estate agency, you keep '+gbp(n)+'. '+t},900);
}
function tidy(){box.value=price?price.toLocaleString('en-GB'):''}
on(box,'input',function(){price=digits(box.value);if(/^[£\d,\s]*$/.test(box.value))tidy();draw()});
on(box,'blur',tidy);
on(range,'input',function(){price=+range.value;tidy();draw()});
q('.ax-ch').forEach(function(g){q('button',g).forEach(function(b){on(b,'click',function(){set[g.getAttribute('data-set')]=+b.getAttribute('data-v');q('button',g).forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw()})})});
function kept(){price=digits(box.value);tidy();draw()}
kept();on(W,'pageshow',function(){kept();setTimeout(kept,60)});
/* what are you selling */
var T=q('.sx-ts input'),told=D.getElementById('sx-told');
function show(speak){var t=T.filter(function(x){return x.checked})[0]||T[0];
q('.sx-p').forEach(function(p){var y=p.getAttribute('data-p')===t.value;p.classList.toggle('sx-cur',y);
if(y&&speak)told.textContent=t.parentNode.textContent.trim()+'. Type of sale that may suit: '+one('.sx-large',p).textContent+'.'})}
T.forEach(function(t){on(t,'change',function(){show(1);
/* on a phone the answer may be below the screen: bring it up */
var a=one('.sx-ans').getBoundingClientRect(),calm=W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches;
if(W.innerWidth<901&&a.top>W.innerHeight*.6)W.scrollBy({top:one('.sx-ts').getBoundingClientRect().top-84,behavior:calm?'auto':'smooth'})})});
show();on(W,'pageshow',function(){show()});
/* the example bid: the next bidder always stops at 181,000, bids rise by 1,000. The line runs from 170,000 to 205,000. */
function bid(k){return one('[data-bid="'+k+'"]')}
function at(n){return (n-170000)/350+'%'}
q('[data-m]').forEach(function(b){on(b,'click',function(){
var m=+b.getAttribute('data-m'),win=m>181000,r=bid('mark');
q('[data-m]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
bid('big').textContent=win?'You buy at £182,000':'You are outbid';bid('why').textContent=win?'Not your '+gbp(m)+' maximum.':'Another bidder went above '+gbp(m)+'.';
bid('max').textContent=gbp(m);bid('fill').style.width=at(win?182000:181000);r.style.left=at(m);r.classList.toggle('ax-rt',m>185000)})});
/* the phone bar: from when the first buttons have left the screen until the last ask; away over the form and while typing */
var B=D.getElementById('sx-bar'),E=D.getElementById('sx-end'),H=one('.ax-two'),F=one('.ax-post'),w=0;
function bar(){w=0;D.documentElement.classList.toggle('ax-top',H.getBoundingClientRect().bottom>0);var a=D.activeElement,h=W.innerHeight,f=F.getBoundingClientRect(),typing=a&&a.tagName==='INPUT'&&!/^(button|checkbox|radio|range)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&H.getBoundingClientRect().bottom<0&&E.getBoundingClientRect().top>h&&!(f.top<h-90&&f.bottom>90))}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
