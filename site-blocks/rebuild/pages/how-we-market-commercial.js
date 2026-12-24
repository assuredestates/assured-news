/* /how-we-market-commercial: the property picker, the example listing, the fee curve, the phone bar.
   Nothing picked here is sent with the form. The form itself is sent by the site's own script. Fee: 2.4%, minimum 6,000, VAT in it. */
(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('gf-form');if(!P||!F)return;
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function phone(){return W.innerWidth<901}
function calm(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches}

/* ---- what are you selling ---- */
var R=all('.mc-w input'),B=all('[data-pick]'),told=D.getElementById('mc-told'),rt=one('.mc-routes'),now='',ROUTE={land:'auc',let:'open'},wait=0;
function load(p){all('[data-srcset],[data-src]',p).forEach(function(e){['srcset','src'].forEach(function(a){var v=e.getAttribute('data-'+a);if(v){e.removeAttribute('data-'+a);e.setAttribute(a,v)}})})}
function pick(k,loud){if(k===now)return;now=k;
all('.mc-pic picture').forEach(function(p){var y=p.getAttribute('data-t')===k;if(y)load(p);p.classList.toggle('mc-on',y)});
all('[data-t]').forEach(function(e){if(e.tagName!=='PICTURE')e.classList.toggle('mc-cur',e.getAttribute('data-t')===k)});
R.forEach(function(r){r.checked=r.value===k});B.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-pick')===k))});
rt.setAttribute('data-route',ROUTE[k]||'both');
if(loud){clearTimeout(wait);wait=setTimeout(function(){told.textContent=one('.mc-plate .mc-cur').textContent.replace(/\s+/g,' ').replace('buyers','buyers: ').replace('then',', then')},400)}}
function kept(){var r=R.filter(function(x){return x.checked})[0];pick(r?r.value:'office')}
R.forEach(function(r){on(r,'change',function(){pick(r.value,1)})});
B.forEach(function(b){on(b,'click',function(){pick(b.getAttribute('data-pick'),1);
var s=b.parentNode;if(s.scrollWidth>s.clientWidth)s.scrollTo({left:b.offsetLeft-(s.clientWidth-b.offsetWidth)/2,behavior:calm()?'auto':'smooth'})})});
kept();on(W,'pageshow',kept);
/* the other four pictures once the page has settled, so a tap shows its picture at once */
function rest(){all('.mc-pic picture').forEach(load)}
if(D.readyState==='complete')setTimeout(rest,600);else on(W,'load',function(){setTimeout(rest,600)});

/* ---- the example listing ---- */
var L=one('.mc-list'),Y=one('.mc-yes'),dr=D.getElementById('mc-drone'),said=D.getElementById('mc-said'),live=false;
function state(){L.classList.toggle('mc-live',live);Y.classList.toggle('sx-next',!live);Y.textContent=live?'Back to the draft':'Yes, put it live';
all('.mc-out li span').forEach(function(s){s.textContent=live?'Live':'Waiting'});
all('.mc-steps li').forEach(function(l,i){l.classList.toggle('mc-done',i<(live?4:2));l.classList.toggle('mc-here',i===(live?4:2))})}
on(Y,'click',function(){live=!live;state();said.textContent=live?'Live on CoStar, NovaLoca and our own website.':'Back to a draft. Nothing is advertised.'});
function fly(){L.classList.toggle('mc-air',dr.checked)}
on(dr,'change',fly);fly();on(W,'pageshow',fly);state();

/* ---- the fee ---- */
var I=D.getElementById('mc-p'),ch=one('.mc-ch');
function gbp(n){return '£'+Math.round(n).toLocaleString('en-GB')}
function fee(){var p=+I.value,f=Math.max(6000,p*.024),x=(p-50000)/1950000;
one('[data-mc=fee]').textContent=gbp(f);one('[data-mc=price]').textContent=gbp(p);
one('[data-mc=why]').textContent=p<250000?'our smallest fee, up to £250,000':'2.4% of the sale price';
I.setAttribute('aria-valuetext',gbp(p)+', fee '+gbp(f));ch.style.setProperty('--x',x);ch.style.setProperty('--y',f/48000)}
on(I,'input',fee);fee();on(W,'pageshow',fee);

/* the timeline draws itself once, when it comes into view */
var N=one('.mc-gan');all('.mc-g2 i').forEach(function(e,i){e.style.setProperty('--n',i)});
if(W.IntersectionObserver&&!calm()&&N.getBoundingClientRect().top>W.innerHeight){N.classList.add('mc-wait');
var io=new IntersectionObserver(function(v){if(v[0].isIntersecting){N.classList.remove('mc-wait');io.disconnect()}},{rootMargin:'0px 0px -22% 0px'});io.observe(N)}

/* phones: three questions first, the rest on a tap */
var M=one('.mc-more');on(M,'click',function(){M.parentNode.classList.add('mc-all');all('.mc-ql summary')[3].focus({preventScroll:true})});

/* ---- the form: with scripts on its button sends ---- */
var G=D.getElementById('gf');one('.mc-send').type='submit';
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('#po2-main a[href="#gf"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
e.preventDefault();e.stopPropagation();W.scrollTo({top:Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-84),behavior:calm()?'auto':'smooth'});
var i=one('.gf-done')||(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches?G:F.elements.name);if(i===G)G.tabIndex=-1;i.focus({preventScroll:true})},true);
if(W.MutationObserver)new MutationObserver(function(){var d=one('.gf-done');if(d)W.scrollTo(0,Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-84))}).observe(G,{childList:true});

/* ---- the phone bar: from below the first screen until the form ---- */
var bar=D.getElementById('sx-bar'),H=one('.mc-say .sx-b'),q=0;bar.hidden=false;
function lift(){q=0;bar.classList.toggle('sx-up',H.getBoundingClientRect().bottom<60&&D.getElementById('sx-end').getBoundingClientRect().top>W.innerHeight)}
function ask(){if(!q)q=requestAnimationFrame(lift)}
on(W,'scroll',ask,{passive:true});on(W,'resize',ask);lift();
})();
