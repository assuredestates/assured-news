/* /sell: the two routes, the take-home sums and the questions. Same sums and words as the old page's component. */
(function(){
var D=document,P=D.getElementById('po2-main'),S={price:185000,open:0,route:'agency'};if(!P)return;
function q(s){return [].slice.call(P.querySelectorAll(s))}
function gbp(n){return (Math.round(n)>=0?'£':'-£')+Math.abs(Math.round(n)).toLocaleString('en-GB')}
var T={
agency:{pct:'1.2%',copy:'No minimum, deducted from the proceeds on completion. Photography, floor plan, online marketing and viewings are included. No sale, no fee (£360 only if you withdraw in the first 12 weeks), on a 12-week agreement.',sel:'Route: open market',label:'Our fee, 1.2%'},
auction:{pct:'1.5%',copy:'Traditional auction, minimum £2,100, deducted from the proceeds on completion, plus a £350 entry fee that covers photography and marketing. Conditional auction: a £350 entry fee only. The buyer repays your legal pack costs.',sel:'Route: auction',label:'Our fee, 1.5% (minimum £2,100) and £350 entry fee'}};
function put(k,v){q('[data-rb="'+k+'"]').forEach(function(e){if(e.textContent!==v)e.textContent=v})}
function draw(){
var p=S.price,auc=S.route==='auction',fee=auc?Math.max(2100,p*0.015)+350:p*0.012,t=T[S.route];
put('pct',t.pct);put('copy',t.copy);put('sel',t.sel);put('label',t.label);
put('price',gbp(p));put('fee',gbp(fee));put('vat',gbp(fee/6));put('net',gbp(p-fee));
q('[data-rb-card]').forEach(function(b){var on=b.getAttribute('data-rb-card')===S.route;b.style.borderColor=on?'#1E2328':'#D8DDE2';b.style.background=on?'#EEF1F4':'#fff'});
q('[data-rb-tab]').forEach(function(b){var on=b.getAttribute('data-rb-tab')===S.route;b.style.background=on?'#FFFFFF':'transparent';b.style.color=on?'#1E2328':'#FFFFFF'});
var i=P.querySelector('[data-rb-price]'),v=p.toLocaleString('en-GB');if(i&&i.value!==v)i.value=v;
}
function route(r){if(S.route===r)return;S.route=r;draw();q('[data-rb-steps]').forEach(function(e){e.hidden=e.getAttribute('data-rb-steps')!==r})}
function faq(){q('[data-rb-q]').forEach(function(b,i){var on=S.open===i;b.lastElementChild.firstElementChild.textContent=on?'–':'+';b.nextElementSibling.hidden=!on})}
q('[data-rb-card],[data-rb-tab]').forEach(function(b){b.addEventListener('click',function(){route(b.getAttribute('data-rb-card')||b.getAttribute('data-rb-tab'))})});
q('[data-rb-set]').forEach(function(b){b.addEventListener('click',function(){S.price=+b.getAttribute('data-rb-set');draw()})});
q('[data-rb-price]').forEach(function(i){i.addEventListener('input',function(){S.price=Number(String(i.value).replace(/[^\d]/g,''))||0;draw()})});
q('[data-rb-q]').forEach(function(b,i){b.addEventListener('click',function(){S.open=S.open===i?-1:i;faq()})});
/* a figure the browser puts back in the box when the visitor returns to this page (it does so after this script has run) */
q('[data-rb-price]').forEach(function(i){function kept(){var v=Number(String(i.value).replace(/[^\d]/g,''))||0;if(v!==S.price){S.price=v;draw()}}
kept();D.addEventListener('DOMContentLoaded',kept);window.addEventListener('pageshow',kept)});
})();
