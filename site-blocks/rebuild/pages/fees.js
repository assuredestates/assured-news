/* /fees. All sums include VAT; each fee is rounded first so the lines add up. */
(function(){
var D=document,W=window,P=D.getElementById('po2-main');if(!P)return;
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function id(x){return D.getElementById(x)}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function gbp(n){n=Math.round(n);return (n<0?'-£':'£')+Math.abs(n).toLocaleString('en-GB')}
function calm(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches}
function txt(e,v){if(e&&e.textContent!==v)e.textContent=v}
function trad(p){return Math.round(Math.max(2100,p*0.015))}

/* the bill */
var price=250000,who='home',kind={auction:'st',buy:'bo'},box=id('fe-price'),range=id('fe-range'),listed=id('fe-listed'),said=id('fe-said'),bill=one('.fe-ps'),wait=0;
/* "£1.5m" and "250k" are read as people mean them; pence are dropped */
function digits(v){var t=String(v).replace(/[£,\s]/g,'').toLowerCase(),m=/^(\d*\.?\d+)(k|m)$/.exec(t);return m?Math.min(999999999,Math.round(+m[1]*(m[2]==='k'?1e3:1e6))):Math.min(999999999,+t.replace(/\.\d*$/,'').replace(/\D/g,'')||0)}
function sums(k,p,l){var e=l?0:350,a;
if(k==='home'){a=Math.round(p*0.012);return {a:a,tot:a,sell:1}}
if(k==='commercial'){a=Math.round(Math.max(6000,p*0.024));return {a:a,tot:a,sell:1,la:p<250000?'Our minimum fee':'Our fee, 2.4%, minimum £6,000'}}
if(k==='st'){a=trad(p);return {e:e,a:a,tot:a+e,sell:1,la:p<140000?'Our minimum fee, on completion':'Our fee, 1.5%, on completion'}}
if(k==='sc')return {e:e,tot:e,sell:1};
if(k==='bo')return {tot:60};
if(k==='bt')return {tot:2635};
a=Math.round(Math.max(6000,p*0.036));return {a:a,tot:a+235,la:p*0.036<6000?'Reservation fee, our minimum':'Reservation fee, 3.6%'}}
function key(){return kind[who]||who}
function track(r,p){var lo=+r.min,hi=+r.max,at=Math.min(hi,Math.max(lo,p||lo));if(D.activeElement!==r||+r.value!==p)r.value=at;r.style.setProperty('--at','calc(17px + '+(at-lo)/(hi-lo)+' * (100% - 34px))');r.setAttribute('aria-valuetext',gbp(at))}
function draw(typing,fresh){
var k=key(),p=price,art=one('.fe-p[data-s="'+k+'"]'),s=sums(k,p,listed.checked),ok=s.sell?p>s.tot:p>0,big=who==='commercial'?2000000:1000000;
all('.fe-p').forEach(function(x){x.classList.toggle('fe-cur',x===art)});
all('.fe-seg').forEach(function(g){g.hidden=g.getAttribute('data-for')!==who;all('button',g).forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-k')===k))})});
one('.fe-listed').hidden=who!=='auction';one('.fe-hint').hidden=ok;bill.hidden=!ok;
var v={p:gbp(p),tot:gbp(s.tot),a:gbp(s.a||0),e:gbp(s.e||0),vat:gbp(s.tot/6),net:gbp(s.sell?p-s.tot:p+s.tot),la:s.la};
all('[data-v]',art).forEach(function(x){txt(x,v[x.getAttribute('data-v')])});
bill.classList.toggle('fe-long',v.tot.length>8);
if(+range.max!==big){range.max=big;range.step=big>1e6?10000:5000;txt(id('fe-max'),gbp(big))}
track(range,p);
if(!typing||!/[.km]\s*$/i.test(box.value)&&!/\.\d*$/.test(box.value)){var t=p?p.toLocaleString('en-GB'):'';if(box.value!==t)box.value=t}
box.parentNode.classList.toggle('fe-wide',box.value.length>10);
if(fresh&&!calm()){bill.classList.remove('fe-new');void bill.offsetWidth;bill.classList.add('fe-new')}
chart(p);
}
/* said once to screen readers when the figure settles */
function tell(){clearTimeout(wait);wait=setTimeout(function(){var a=one('.fe-cur');txt(said,bill.hidden?'':one('h3',a).textContent+' at '+gbp(price)+'. You pay us '+one('[data-v=tot]',a).textContent+'. '+one('.fe-net',a).textContent.replace('£',' £')+'.')},900)}
on(box,'input',function(){price=digits(box.value);draw(1);tell()});
on(box,'blur',function(){price=digits(box.value);draw()});
on(box,'keydown',function(e){if(e.key==='Enter')box.blur()});
on(range,'input',function(){price=+range.value;draw();tell()});
all('[name=fe-who]').forEach(function(r){on(r,'change',function(){who=r.value;draw(0,1);tell()})});
all('.fe-seg button').forEach(function(b){on(b,'click',function(){kind[who]=b.getAttribute('data-k');draw(0,1);tell()})});
on(listed,'change',function(){draw();tell()});

/* the chart */
var X0=50000,X1=500000,Y1=12600,plot=id('fe-plot'),cr=id('fe-crange'),drag=0;
function chart(p){var at=Math.min(X1,Math.max(X0,p||X0)),x=(at-X0)/(X1-X0)*100+'%',v=[Math.round(at*0.012),trad(at)+350,350,Math.round(Math.max(6000,at*0.024))];
one('[data-c=v]').style.left=x;txt(one('b[data-c=p]'),gbp(at));
v.forEach(function(n,i){var m=one('[data-c=m'+i+']');m.style.left=x;m.style.top=100-n/Y1*100+'%';txt(one('[data-c=r'+i+']'),gbp(n))});
track(cr,at);cr.setAttribute('aria-valuetext',gbp(at)+': estate agency '+gbp(v[0])+', traditional auction '+gbp(v[1])+', conditional auction £350, commercial '+gbp(v[3]));
all('[data-ex]').forEach(function(b){b.setAttribute('aria-pressed',String(+b.getAttribute('data-ex')===at))})}
function setp(p){price=p;draw()}
function point(e){var r=plot.getBoundingClientRect();if(r.width)setp(Math.min(X1,Math.max(X0,Math.round((X0+(e.clientX-r.left)/r.width*(X1-X0))/5000)*5000)))}
on(plot,'pointerdown',function(e){if(e.button)return;drag=1;try{plot.setPointerCapture(e.pointerId)}catch(x){}point(e)});
on(plot,'pointermove',function(e){if(drag)point(e)});
['pointerup','pointercancel'].forEach(function(n){on(plot,n,function(){drag=0})});
on(cr,'input',function(){setp(+cr.value)});
all('[data-ex]').forEach(function(b){on(b,'click',function(){setp(+b.getAttribute('data-ex'));var r=plot.getBoundingClientRect();
if(r.top<70)W.scrollTo({top:Math.max(0,r.top+W.pageYOffset-190),behavior:calm()?'auto':'smooth'})})});

/* published rates of 22 December 2026 */
var F=[[function(p){return trad(p)+350},function(p){return p*0.021},function(p){return p*0.03+300}],
[function(){return 2635},function(){return 2700},function(p){return Math.max(p*0.021,3000)}],
[function(p){return Math.max(p*0.036,6000)+235},function(p){return Math.max(p*0.045,6600)}]],C=id('fee-comparison');
function compare(p){var top=0,rows=all('.fe-r',C).map(function(li){var g=+li.getAttribute('data-g'),x=Math.round(F[g][+li.getAttribute('data-j')](p));top=Math.max(top,x);return {li:li,g:g,x:x,us:li.classList.contains('fe-us')}});
rows.forEach(function(r){txt(one('.fe-bar b',r.li),gbp(r.x));one('.fe-bar i',r.li).style.width=Math.max(2,r.x/(top/.72)*100).toFixed(1)+'%';
if(r.us)one('em',r.li).hidden=!rows.every(function(o){return o.g!==r.g||o.us||o.x>r.x})});
txt(one('.fe-us small',C),'£350 entry fee and 1.5% ('+(p*0.015>=2100?gbp(p*0.015):'£2,100 minimum')+').');
txt(one('[data-cp]',C),gbp(p));one('.fe-cn',C).hidden=p===150000;
all('[data-p]',C).forEach(function(b){b.setAttribute('aria-pressed',String(+b.getAttribute('data-p')===p))})}
all('[data-p]',C).forEach(function(b){on(b,'click',function(){compare(+b.getAttribute('data-p'))})});

/* the price board */
var cards=all('.fe-c'),every=one('.fe-allb');
function fold(c,open){c.classList.toggle('fe-open',open);var b=one('.fe-more',c);b.setAttribute('aria-expanded',String(open));txt(b.firstChild,open?'Hide the details':'See the details');
var n=cards.filter(function(x){return !x.classList.contains('fe-open')}).length;every.setAttribute('aria-expanded',String(!n));txt(every,n?'Open the full list':'Close the full list')}
cards.forEach(function(c){on(one('.fe-more',c),'click',function(){fold(c,!c.classList.contains('fe-open'))})});
on(every,'click',function(){var o=every.getAttribute('aria-expanded')!=='true';cards.forEach(function(c){fold(c,o)})});
function hash(){if(W.location.hash==='#commercial-fee')fold(id('commercial-fee'),true)}
hash();on(W,'hashchange',hash);

/* lines and bars draw themselves once, when they come into view */
if(W.IntersectionObserver&&!calm()){var figs=one('.fe-figs'),io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('fe-wait','fe-grow');io.unobserve(e.target)}})},{threshold:.25});
[[plot,'fe-wait'],[figs,'fe-grow']].forEach(function(x){if(x[0].getBoundingClientRect().top>W.innerHeight){x[0].classList.add(x[1]);io.observe(x[0])}})}

/* what the browser puts back when the visitor returns to this page */
function kept(){var r=all('[name=fe-who]').filter(function(x){return x.checked})[0];if(r)who=r.value;price=digits(box.value);draw()}
kept();on(D,'DOMContentLoaded',kept);on(W,'pageshow',function(){kept();setTimeout(kept,60)});

/* "Free valuation" links: to the form, or to the thank-you note once it is sent. Runs before the site's own jump. */
var G=id('gf');
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('a[href="#gf"],a[href="/sell#form"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
var f=id('gf-form'),d=one('.gf-done');
e.preventDefault();e.stopPropagation();
W.scrollTo({top:Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-84),behavior:calm()?'auto':'smooth'});
var i=d||(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches?f:f.elements.name);if(i===f||i===d)i.tabIndex=-1;i.focus({preventScroll:true})},true);
/* the thank-you note takes the form's place: keep it in view */
if(W.MutationObserver)new MutationObserver(function(){var d=one('.gf-done');if(d&&(d.getBoundingClientRect().top<72||d.getBoundingClientRect().bottom>W.innerHeight))W.scrollTo(0,Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-84))}).observe(G,{childList:true});

/* the phone bar: from when the bill has left the screen until the form; away while typing */
var B=id('sx-bar'),E=id('sx-end'),H=one('.fe-hero'),w=0;
function bar(){w=0;var a=D.activeElement,typing=a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!/^(button|checkbox|range|radio)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&H.getBoundingClientRect().bottom<0&&E.getBoundingClientRect().top>W.innerHeight)}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
