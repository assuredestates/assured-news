/* /buy: the three form steps, the budget strip, stamp duty, the fees and steps at your price, and the phone bar.
   Stamp duty: the same bands, surcharges and rounding as the site's own calculator. Conditional lot: 3.6%, minimum 6,000, plus 235. */
(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('gf-form');if(!P||!F)return;
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function gbp(n){n=Math.round(n);return '£'+n.toLocaleString('en-GB')}
function put(k,v){one('[data-b="'+k+'"]').textContent=v}
function phone(){return W.innerWidth<901}
function calm(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches}
function press(l,f){l.forEach(function(b){b.setAttribute('aria-pressed',String(!!f(b)))})}

/* one price for the whole page */
var R={standard:[[125000,0],[250000,.02],[925000,.05],[1500000,.10],[Infinity,.12]],ftb:[[300000,0],[500000,.05]],ftbMax:500000,add:.05,addFrom:40000,nr:.02};
var price=250000,who='home',nr=0,box=D.getElementById('bx-price'),bud=one('.bx-r1 input'),rng=one('.bx-r2 input'),said=D.getElementById('bx-said'),near=D.getElementById('bx-near'),wait=0;
var whos=all('.bx-who button'),uks=all('.bx-uk button'),steps=all('.bx-stairs li'),homes=all('.bx-strip li'),ticks=all('.bx-tk i'),strip=one('.bx-strip'),at=-1;
/* "£1.5m" and "250k" are read as people mean them; pence are dropped */
function digits(v){var t=String(v).replace(/[£,\s]/g,'').toLowerCase(),m=/^(\d*\.?\d+)(k|m)$/.exec(t);return m?Math.min(999999999,Math.round(+m[1]*(m[2]==='k'?1e3:1e6))):Math.min(999999999,+t.replace(/\.\d*$/,'').replace(/\D/g,'')||0)}
function duty(p,t,n){var f=t==='ftb'&&p<=R.ftbMax,b=f?R.ftb:R.standard,x=(t==='add'&&p>=R.addFrom?R.add:0)+(n&&p>=R.addFrom?R.nr:0),tax=0,lo=0,parts=[];
for(var i=0;i<b.length;i++){var part=Math.max(0,Math.min(p,b[i][0])-lo),r=b[i][1]+x;tax+=part*r;parts.push({lo:lo,hi:b[i][0],r:r,tax:part*r,f:b[i][0]===Infinity?(part?1:0):part/(b[i][0]-lo)});lo=b[i][0]}
return {tax:Math.floor(tax+1e-6),parts:parts,lost:t==='ftb'&&!f}}
function short(n){return n>=1e6?'£'+n/1e6+'m':'£'+n/1e3+'k'}
function track(e,v){var lo=+e.min,hi=+e.max;v=Math.min(hi,Math.max(lo,v||lo));if(D.activeElement!==e||+e.value!==v)e.value=v;e.style.setProperty('--at','calc(17px + '+(v-lo)/(hi-lo)+' * (100% - 34px))');e.setAttribute('aria-valuetext',gbp(v))}
function draw(typing){
var p=price,r=duty(p,who,nr),n=0,best=1e12;
if(!typing){var v=p?p.toLocaleString('en-GB'):'';if(box.value!==v)box.value=v}
['.bx-three','.bx-doors'].forEach(function(s){one(s).classList.toggle('bx-long',p>=1e7)});
track(bud,p);track(rng,p);put('bud',p>500000?'£500,000+':gbp(Math.max(p,50000)));
['home','ftb','add'].forEach(function(t){put(t,gbp(duty(p,t,nr).tax))});
press(whos,function(b){return b.getAttribute('data-t')===who});press(uks,function(b){return +b.getAttribute('data-nr')===nr});
var top=Math.max(.12,r.parts[r.parts.length-1].r);
steps.forEach(function(li,i){var x=r.parts[i];li.hidden=!x;if(!x)return;
li.className=x.f?'bx-in':'';li.style.setProperty('--r',x.r/top);li.style.setProperty('--f',x.f);
one('.bx-amt',li).textContent=x.f?gbp(x.tax):'';one('.bx-st b',li).textContent=+(x.r*100).toFixed(2)+'%';
one('small',li).textContent=x.hi===Infinity?'above':'to '+short(x.hi)});
put('eff',p?'That is '+(r.tax/p*100).toFixed(2)+'% of the price.':'Type a price to begin.');
put('msg',(r.lost?'First-time buyer relief stops above £500,000. ':'')+(who==='add'?'You may get the 5% surcharge back if you sell your previous main home within 3 years. ':'')+'Due within 14 days of completion. Your solicitor usually pays it for you.');
var c=Math.round(Math.max(6000,p*.036))+235,d=Math.round(p*.1);
put('cond',gbp(c));put('condat',p?'At '+gbp(p)+': ':'');put('dep',p?gbp(d):'10%');put('rest',p?gbp(p-d):'90%');put('duty',p?', '+gbp(r.tax)+',':'');
homes.forEach(function(h,i){var g=Math.abs(+h.getAttribute('data-at')-Math.min(p||50000,5e5));if(g<best){best=g;n=i}});
if(n!==at){var first=at<0;at=n;light(n);roll(first)}
}
function light(n){homes.forEach(function(h,i){h.classList.toggle('bx-y',i===n);ticks[i].classList.toggle('bx-y',i===n)})}
function roll(now){var h=homes[at];strip.scrollTo({left:h.offsetLeft-(strip.clientWidth-h.offsetWidth)/2,behavior:now||calm()?'auto':'smooth'})}
function tell(){clearTimeout(wait);wait=setTimeout(function(){said.textContent='Stamp duty: moving home '+gbp(duty(price,'home',nr).tax)+', first-time buyer '+gbp(duty(price,'ftb',nr).tax)+', buy-to-let or second home '+gbp(duty(price,'add',nr).tax)+'.'},900)}
function tellHome(){clearTimeout(wait);wait=setTimeout(function(){var h=homes[at];near.textContent='Nearest: '+one('b',h).textContent+', '+one('strong',h).textContent+', '+one('small',h).textContent+'.'},900)}
on(box,'input',function(){price=digits(box.value);draw(1);tell()});
on(box,'blur',function(){price=digits(box.value);draw()});
on(rng,'input',function(){price=+rng.value;draw();tell()});
on(bud,'input',function(){price=+bud.value;draw();tellHome()});
whos.forEach(function(b){on(b,'click',function(){who=b.getAttribute('data-t');draw();tell()})});
uks.forEach(function(b){on(b,'click',function(){nr=+b.getAttribute('data-nr');draw();tell()})});
function kept(){price=digits(box.value);draw();roll(1)}
kept();on(W,'pageshow',function(){kept();setTimeout(kept,60)});
/* swiping the strip by hand: the home in the middle is the bright one. A phone's address bar sliding away is no reason to move it back. */
var wide=W.innerWidth;on(W,'resize',function(){if(W.innerWidth!==wide){wide=W.innerWidth;roll(1)}});
on(strip,'scroll',function(){var c=strip.scrollLeft+strip.clientWidth/2,n=0,best=1e9;homes.forEach(function(h,i){var g=Math.abs(h.offsetLeft+h.offsetWidth/2-c);if(g<best){best=g;n=i}});if(!homes[n].classList.contains('bx-y'))light(n)},{passive:true});

/* the viewing checklist */
var ck=all('.bx-ck input');
function count(){var n=ck.filter(function(x){return x.checked}).length;put('chk',n+' of '+ck.length);put('chkt',n<ck.length?'checked':'checked. View again at another time of day.')}
ck.forEach(function(x){on(x,'change',count)});count();on(W,'pageshow',count);

/* five doors */
var doors=all('.bx-doors li');
doors.forEach(function(li){var b=one('button',li);on(b,'click',function(){var same=li.classList.contains('bx-open'),y=b.getBoundingClientRect().top;if(same&&!phone())return;
doors.forEach(function(x){var o=x===li&&!same;x.classList.toggle('bx-open',o);one('button',x).setAttribute('aria-expanded',String(o))});
/* on a phone the row above has just closed: keep the tapped one where the thumb is */
if(phone()){var t=li.getBoundingClientRect().top;if(t<72||t>W.innerHeight*.5)W.scrollTo({top:t+W.pageYOffset-84,behavior:'auto'})}})});

/* the form, one question at a time. Every box stays in the one form, so what the site's own script sends does not change. */
var E=F.elements,A=E.areas,S=E.position,m=one('.gf-msg',F),G=D.getElementById('gf'),now=1,towns=all('.bx-c'),poss=all('.bx-p');
one('.sx-send',F).type='submit';
/* the six buttons stand in for the list, which would be an unseen stop for the Tab key */
S.tabIndex=-1;S.setAttribute('aria-hidden','true');
function list(){return A.value.split(',').map(function(x){return x.trim()}).filter(Boolean)}
function has(t){return list().some(function(x){return x.toLowerCase()===t.toLowerCase()})}
function chips(){press(towns,function(b){return has(b.value)})}
towns.forEach(function(b){on(b,'click',function(){var l=list();A.value=(has(b.value)?l.filter(function(x){return x.toLowerCase()!==b.value.toLowerCase()}):l.concat(b.value)).join(', ');mark(A,false);m.textContent='';chips()})});
on(A,'input',chips);
function posn(){press(poss,function(b){return b.getAttribute('data-v')===S.value})}
poss.forEach(function(b){on(b,'click',function(){S.value=b.getAttribute('data-v');mark(S,false);m.textContent='';posn();setTimeout(function(){if(now===2&&S.value)step(3,1)},calm()?0:180)})});
on(S,'change',posn);
function mark(e,bad){e.classList.toggle('gf-bad',bad);if(bad)e.setAttribute('aria-invalid','true');else e.removeAttribute('aria-invalid')}
function toForm(soft){W.scrollTo({top:Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-(phone()?80:84)),behavior:soft&&!calm()?'smooth':'auto'})}
function first(){return now===1?A:now===2?poss.filter(function(b){return b.getAttribute('aria-pressed')==='true'})[0]||poss[0]:E.name}
var touch=W.matchMedia&&W.matchMedia('(pointer:coarse)').matches;
function step(n,go){now=n;F.setAttribute('data-at',n);one('.sx-count span',F).textContent=n;all('.bx-dots i').forEach(function(i,k){i.classList.toggle('bx-y',k<n)});
if(!go)return;m.textContent='';
/* no keyboard jumping up on a phone before the visitor has seen the question */
if(touch&&n<3){var q=one('.bx-s[data-s="'+n+'"]');q.tabIndex=-1;q.style.outline='0';q.focus({preventScroll:true})}else first().focus({preventScroll:true});
var r=G.getBoundingClientRect();if(r.top<72||(phone()&&r.top>150))toForm()}
function next(){
if(now===1){if(!A.value.trim()){mark(A,true);m.textContent='Tap a town or type an area.';A.focus();return}step(2,1)}
else if(now===2){if(!S.value){m.textContent='Please tap the one that fits.';poss[0].focus({preventScroll:true});if(G.getBoundingClientRect().top<72)toForm();return}step(3,1)}}
on(one('.sx-next',F),'click',next);
on(one('.bx-back',F),'click',function(){step(now-1,1)});
on(F,'keydown',function(e){if(e.key==='Enter'&&e.target===A&&!e.isComposing){e.preventDefault();next()}});
on(F,'input',function(){setTimeout(function(){if(!one('.gf-bad',F)&&!F.__busy)m.textContent=''},0)});
on(F,'submit',function(e){if(now<3){e.preventDefault();e.stopPropagation();next()}});
/* the site's script has marked its boxes by now: a mark in a hidden step brings that step back */
on(D,'submit',function(e){if(e.target===F)setTimeout(function(){var b=one('.gf-bad',F),n=b&&+b.closest('.bx-s').getAttribute('data-s');if(n&&n!==now){var t=m.textContent;step(n,1);m.textContent=t}},0)});
step(1);chips();posn();on(W,'pageshow',function(){setTimeout(function(){chips();posn()},60)});
/* the thank-you note takes the form's place: keep it in view */
if(W.MutationObserver)new MutationObserver(function(){var d=one('.gf-done');if(d&&(d.getBoundingClientRect().top<72||d.getBoundingClientRect().bottom>W.innerHeight))toForm()}).observe(G,{childList:true});
/* links to the form, the menu's "Register as a buyer" too; the stamp duty button brings its figures along, as the site's calculator does */
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('a[href="#gf"],a[href="/buy#gf"],a[href="/register"],a[href="/register#buyer"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(!P.contains(a)&&!/register/.test(a.getAttribute('href'))))return;
if(D.documentElement.classList.contains('hx-open'))return;
var d=one('.gf-done');e.preventDefault();e.stopPropagation();
if(a.id==='bx-carry'&&!d){F.__note='Stamp duty calculator: purchase price '+gbp(price)+', stamp duty '+gbp(duty(price,who,nr).tax);D.getElementById('gf-from').textContent=F.__note}
toForm(1);var i=d||(touch?F:first());if(i===F)F.tabIndex=-1;i.focus({preventScroll:true})},true);

/* the phone bar: from when the form has left the screen until the last ask; away while typing */
var B=D.getElementById('sx-bar'),Z=D.getElementById('sx-end'),w=0;
function bar(){w=0;var a=D.activeElement,typing=a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!/^(button|checkbox|range|radio)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&G.getBoundingClientRect().bottom<0&&Z.getBoundingClientRect().top>W.innerHeight&&!one('.gf-done'))}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
