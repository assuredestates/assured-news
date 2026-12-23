/* /fees: the fee calculator. Same sums and words as the old page's component. */
(function(){
var D=document,P=D.getElementById('po2-main'),S={price:150000,route:'agency'};if(!P)return;
function q(s){return [].slice.call(P.querySelectorAll(s))}
function gbp(n){return (Math.round(n)>=0?'£':'-£')+Math.abs(Math.round(n)).toLocaleString('en-GB')}
var T={
agency:{route:'on the open market',fee:'Fee, 1.2%',buyer:'Buyer fee on the open market'},
auction:{route:'at auction',fee:'Traditional: 1.5% (minimum £2,100) and £350 entry fee',buyer:'Traditional: buyer fee and £235 admin fee'}};
function put(k,v){q('[data-rb="'+k+'"]').forEach(function(e){if(e.textContent!==v)e.textContent=v})}
function draw(){
var p=S.price,auc=S.route==='auction',fee=auc?Math.max(2100,p*0.015)+350:p*0.012,b=auc?2400+235:0,t=T[S.route];
put('route',t.route);put('feeLabel',t.fee);put('buyerLabel',t.buyer);
put('price',gbp(p));put('fee',gbp(fee));put('vat',gbp(fee/6));put('net',gbp(p-fee));
put('bFee',gbp(b));put('bVat',gbp(b/6));put('allIn',gbp(p+b));
q('[data-rb-tab]').forEach(function(e){var on=e.getAttribute('data-rb-tab')===S.route;e.style.background=on?'#FFFFFF':'transparent';e.style.color=on?'#1E2328':'#FFFFFF'});
q('[data-rb-min]').forEach(function(e){e.hidden=!(auc&&p*0.015<2100)});
var i=P.querySelector('[data-rb-price]'),v=p.toLocaleString('en-GB');if(i&&i.value!==v)i.value=v;
}
function num(i){return Number(String(i.value).replace(/[^\d]/g,''))||0}
q('[data-rb-tab]').forEach(function(b){b.addEventListener('click',function(){S.route=b.getAttribute('data-rb-tab');draw()})});
q('[data-rb-set]').forEach(function(b){b.addEventListener('click',function(){S.price=+b.getAttribute('data-rb-set');draw()})});
q('[data-rb-price]').forEach(function(i){i.addEventListener('input',function(){S.price=num(i);draw()});
/* a figure the browser puts back in the box when the visitor returns to this page (it does so after this script has run) */
function kept(){var v=num(i);if(v!==S.price){S.price=v;draw()}}
kept();D.addEventListener('DOMContentLoaded',kept);window.addEventListener('pageshow',kept)});
/* a chart already on screen stays as it is: the shared chart script would draw it a second time */
q('figure.clch-feefig').forEach(function(f){if(f.getBoundingClientRect().top<innerHeight)f.__clch=1});
})();
/* links to a part of this page (#commercial-fee ...) stop below the header (unchanged) */
(function(){if(window.__plr3hash)return;window.__plr3hash=1;var D=document,h="";try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}if(!/^[A-Za-z][A-Za-z0-9_-]{0,60}$/.test(h))return;var moved=0;function stop(){moved=1}["wheel","touchstart","keydown"].forEach(function(t){addEventListener(t,stop,{passive:true,once:true})});function go(){var e=D.getElementById(h);if(moved||!e)return;var hd=D.querySelector("header"),cs=hd&&getComputedStyle(hd),top=(cs&&(cs.position==="fixed"||cs.position==="sticky")?hd.getBoundingClientRect().height:0)+16,r=e.getBoundingClientRect().top;if(Math.abs(r-top)>24)scrollTo(0,Math.max(0,r+pageYOffset-top))}go();setTimeout(go,350);setTimeout(go,1200);addEventListener("load",go)})();
