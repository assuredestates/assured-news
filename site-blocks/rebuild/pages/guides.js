/* /guides/: search over every title, "where are you" with three guides, the shelf, the jargon card, the two-step form.
   The search reads the guides from the shelf in the page, so a guide added there is found by itself. */
(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('gf-form');if(!P||!F)return;
function id(s){return D.getElementById(s)}
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

function phone(){return W.innerWidth<901}
function calm(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches}

/* 1. everything that can be found */
var G=[],BY={};
all('.gd-b').forEach(function(b){var c=one('h3',b).textContent;all('.gd-in li a',b).forEach(function(a){
var g={t:one('span',a).textContent,d:a.getAttribute('data-d')||'',c:c,u:a.getAttribute('href'),m:parseInt(one('small',a).textContent.replace(/\D+/g,''),10)||0};G.push(g);BY[g.u.split('/').pop()]=g})});
var X=all('.gd-tools a[data-d],.gd-auc a[data-d]').map(function(a){var h=one('h3',a);return {t:(h||a).textContent,d:a.getAttribute('data-d'),c:'Tool',u:a.getAttribute('href'),x:1}});

/* 2. the search box. Same rule as before: every word typed must be in the title, the line or the topic */
var q=id('gq'),box=id('gd-res'),ul=id('gr'),none=one('.gd-none'),clear=one('.gd-x'),find=id('gd-find'),pop=all('.gd-pop a'),cur=-1,rows=[];
function low(s){return s.toLowerCase().replace(/\u2019/g,"'")}
function has(g,w){var t=low(g.t+' '+g.d+' '+g.c);return w.every(function(x){return t.indexOf(x)>-1})}
function rank(g,w){var t=low(g.t),n=0;w.forEach(function(x){var i=t.indexOf(x);n+=i<0?0:i===0||/[^a-z0-9]/.test(t.charAt(i-1))?3:1});return n*10-(w.length&&t.indexOf(w.join(' '))===0?-5:0)}
function hits(v){var w=low(v).trim().split(/\s+/).filter(Boolean);function pick(l){return l.map(function(g,i){return {g:g,i:i}}).filter(function(o){return has(o.g,w)}).sort(function(a,b){return rank(b.g,w)-rank(a.g,w)||a.i-b.i}).map(function(o){return o.g})}
return w.length?{w:w,g:pick(G),x:pick(X)}:null}
function hl(t,w){var l=low(t),on=[],i,o='',s=0;w.forEach(function(x){var i=l.indexOf(x);if(i>-1)for(var k=0;k<x.length;k++)on[i+k]=1});for(i=0;i<=t.length;i++){if(!!on[i]!==!!s||i===t.length){if(s&&!on[i]||s&&i===t.length){o+='</mark>';s=0}if(on[i]&&i<t.length&&!s){o+='<mark>';s=1}}if(i<t.length)o+=esc(t[i])}return o}
function row(g,w,i){return '<li role="option" id="gr-'+i+'" aria-selected="false"><a tabindex="-1" href="'+esc(g.u)+'"><span>'+(w?hl(g.t,w):esc(g.t))+'</span><small>'+(g.x?'Tool':esc(g.c.split(',')[0])+' \u00b7 '+g.m+' min')+'</small></a></li>'}
function open(b){box.hidden=!b;q.setAttribute('aria-expanded',String(b&&rows.length>0));if(!b)pickRow(-1)}
function pickRow(n){cur=n;rows.forEach(function(r,i){r.setAttribute('aria-selected',String(i===n))});if(n>-1){q.setAttribute('aria-activedescendant',rows[n].id);var r=rows[n],a=r.offsetTop,b=a+r.offsetHeight;if(a<box.scrollTop)box.scrollTop=a;else if(b>box.scrollTop+box.clientHeight)box.scrollTop=b-box.clientHeight}else q.removeAttribute('aria-activedescendant')}
var told=id('gd-told');
function draw(){var h=hits(q.value),n;clear.hidden=!q.value;none.hidden=true;box.scrollTop=0;
if(!h){ul.innerHTML='<li class="gd-rh" role="presentation">Popular</li>'+pop.map(function(a,i){var g=BY[a.getAttribute('href').split('/').pop()];return g?row(g,null,i):''}).join('');told.textContent=''}
else{n=h.g.length;ul.innerHTML=h.g.concat(h.x).map(function(g,i){return row(g,h.w,i)}).join('');
if(!n&&!h.x.length){none.hidden=false;none.innerHTML='No guides match that yet. Try another word, or ask us.<a class="sx-btn" href="https://wa.me/441218150208">WhatsApp us</a>'}
told.textContent=n||h.x.length?(n===1?'1 guide':n+' guides')+(h.x.length?' and '+h.x.length+(h.x.length>1?' tools':' tool'):''):'No guides match that yet.'}
rows=all('[role=option]',ul);cur=-1;open(true);pickRow(-1)}
on(q,'input',draw);
on(q,'focus',function(){draw();if(phone())setTimeout(function(){W.scrollTo({top:Math.max(0,find.getBoundingClientRect().top+W.pageYOffset-84),behavior:calm()?'auto':'smooth'})},60)});
on(q,'click',function(){if(box.hidden)draw()});
on(q,'keydown',function(e){var k=e.key,n=rows.length;if(e.isComposing)return;
if((k==='ArrowDown'||k==='ArrowUp')&&n){e.preventDefault();if(box.hidden)draw();pickRow(k==='ArrowDown'?(cur+1)%n:cur<1?n-1:cur-1)}
else if(k==='Escape'){if(!box.hidden){e.preventDefault();open(false)}else if(q.value){q.value='';draw();open(false)}}
else if(k==='Tab')open(false)});
on(find,'submit',function(e){e.preventDefault();if(cur>-1){one('a',rows[cur]).click();return}
if(!q.value.trim())return;if(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches){q.blur();return}
if(rows.length)one('a',rows[0]).click()});
on(clear,'click',function(){q.value='';q.focus();draw()});
on(ul,'mousemove',function(e){var r=e.target.closest('[role=option]'),i=rows.indexOf(r);if(i>-1&&i!==cur){cur=i;rows.forEach(function(x){x.setAttribute('aria-selected',String(x===r))})}});
on(D,'click',function(e){if(!e.target.closest('#gd-find')&&!e.target.closest('a[href="#gq"]'))open(false)});

/* 3. where are you: who, how far on, three guides. Address of a photo, its focus and its words */
var WAY={
sell:['selling','1716318984742-99284700aea7','.31','.27','A row of brick and white gabled houses under a blue sky',[['Thinking','how-to-sell-your-house-step-by-step choosing-an-estate-agent is-auction-right-for-my-property'],['Getting ready','paperwork-before-marketing preparing-your-home-for-viewings should-i-renovate-before-selling'],['Offer in','handling-offers conveyancing-for-sellers exchange-and-completion-explained']],'&fp-z=1.9&sat=-40'],
buy:['buying','1714647211902-bb711d643a17','.5','.6','Packing boxes in a living room',[['Budgeting','how-to-buy-a-house-step-by-step first-time-buyer-guide residential-and-buy-to-let-mortgages'],['Viewing','what-to-check-at-a-viewing questions-to-ask-the-estate-agent red-flags-when-buying'],['Offer agreed','choosing-the-right-survey conveyancing-for-buyers stamp-duty-in-england']]],
auc:['auction-basics','1654588833369-5174f4640cd2','.42','.5','An auction gavel on a keyboard',[['New to it','how-a-property-auction-works-solihull traditional-vs-modern-method-auction guide-price-vs-reserve-price'],['Selling','selling-at-auction-solihull auction-seller-fees-compared tips-for-a-successful-auction-sale'],['Bidding','how-to-buy-at-auction-step-by-step legal-pack-checklist-for-buyers registering-to-bid']]],
inh:['selling-situations','1528569937393-ee892b976859','.5','.42','A family photo album held open',[['Probate','probate-sales-steps-for-executors selling-before-probate-is-granted cost-of-holding-an-empty-property'],['Deciding','selling-an-inherited-property inheriting-with-siblings should-i-renovate-before-selling'],['Selling','selling-a-property-that-needs-refurbishment conveyancing-for-sellers capital-gains-tax-when-you-sell']]],
let:['selling-situations','1632301819487-d4677ed93fe2','.78','.47','Brick houses stepping down a hill, with a valley of homes behind',[['Selling up','landlords-selling-up-2026 tenants-in-situ-or-vacant-possession capital-gains-tax-when-you-sell'],['An HMO','selling-an-hmo-birmingham selling-a-rental-or-hmo-in-stoke-on-trent selling-a-house-flat-or-hmo'],['Buying more','residential-and-buy-to-let-mortgages leasehold-flats-extra-checks refurbishment-and-development-finance']],'&fp-z=1.65&bri=14&con=8&sat=20'],
com:['commercial-land-and-property-types','1645791498650-2509fad63992','.45','.5','A green field beside a long wooden fence',[['Land','selling-a-development-site-with-planning selling-land-without-planning capital-gains-tax-when-you-sell'],['Buying','buying-commercial-property-use-classes-and-leases commercial-property-costs-tax-and-checks funding-options-at-a-glance'],['Finance','refurbishment-and-development-finance bridging-loans-and-auction-finance funding-options-at-a-glance']]]};
var who=all('.gd-who button'),up=all('.gd-up button'),li=all('.gd-three li'),three=id('gd-three'),sum=id('gd-sum'),img=one('.gd-bg'),src=one('.gd-three source'),more=id('gd-more'),w0='sell',s0=0,shown='sell',job=0;
function url(k,w,h,z){var a=WAY[k];return 'https://images.unsplash.com/photo-'+a[1]+'?w='+w+'&h='+h+'&q='+z+'&auto=format&fit=crop&crop=focalpoint&fp-x='+a[2]+'&fp-y='+a[3]+(a[6]||'')}
function paint(){one('.gd-up').classList.toggle('gd-alt',!/sell|buy/.test(w0));var l=WAY[w0][5][s0][1].split(' ').map(function(s){return BY[s]}).filter(Boolean),t=0;
up.forEach(function(b,i){b.textContent=WAY[w0][5][i][0];b.setAttribute('aria-pressed',String(i===s0))});who.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-w')===w0))});
li.forEach(function(e,i){var g=l[i];e.hidden=!g;if(!g)return;t+=g.m;one('a',e).setAttribute('href',g.u);one('strong',e).textContent=g.t;one('small',e).textContent=g.m+' min read'});
one('span',sum).textContent=t+' minutes in all';var tb=id(WAY[w0][0]);if(tb){more.textContent=one('.gd-all',tb).textContent;more.setAttribute('href','#'+tb.id)}
three.classList.remove('gd-new');void three.offsetWidth;three.classList.add('gd-new');photo()}
function photo(){if(shown===w0)return;var k=w0,n=++job,i=new Image(),f=phone(),a=f?url(k,1170,750,60):url(k,1800,1308,66),s=f?url(k,780,500,66):url(k,1100,800,70);
i.onload=function(){if(n!==job)return;shown=k;src.setAttribute('srcset',url(k,780,500,66)+' 780w, '+url(k,1170,750,60)+' 1170w');img.setAttribute('srcset',url(k,1100,800,70)+' 1100w, '+url(k,1800,1308,66)+' 1800w');img.src=url(k,1100,800,70);img.alt=WAY[k][4];three.classList.remove('gd-turn');void three.offsetWidth;three.classList.add('gd-turn')};
i.sizes=f?'100vw':'62vw';i.srcset=f?s+' 780w, '+a+' 1170w':s+' 1100w, '+a+' 1800w';i.src=s}
who.forEach(function(b){on(b,'click',function(){w0=b.getAttribute('data-w');s0=0;paint();match();seen()})});
up.forEach(function(b,i){on(b,'click',function(){s0=i;paint();seen()})});
/* on a phone the three covers come into view when they are below the screen */
function seen(){if(!phone())return;var o=three.getBoundingClientRect().bottom+8-W.innerHeight,r=id('gd-find').getBoundingClientRect().top-76;if(o>0)W.scrollBy({top:Math.min(o,Math.max(0,r)),behavior:calm()?'auto':'smooth'})}

/* 4. the shelf: one cover open at a time, an address with #topic opens it */
var bs=all('.gd-b');
bs.forEach(function(b){on(b,'toggle',function(){if(!b.open)return;bs.forEach(function(x){if(x!==b)x.open=false});if(phone())setTimeout(function(){var y=b.getBoundingClientRect().top;if(y<70||y>W.innerHeight*.6)W.scrollTo({top:y+W.pageYOffset-80,behavior:calm()?'auto':'smooth'})},30)})});
/* on a computer the shelf stands open at the topic chosen at the top */
function match(){var b=id(WAY[w0][0]);if(phone()||!b||b.open)return;bs.forEach(function(x){x.open=x===b})}
function hash(){var b=null;try{b=location.hash.length>1&&id(decodeURIComponent(location.hash.slice(1)))}catch(e){}if(b&&b.classList.contains('gd-b')){b.open=true;setTimeout(function(){W.scrollTo(0,b.getBoundingClientRect().top+W.pageYOffset-84)},60);return true}}
if(!hash())match();on(W,'hashchange',hash);
on(more,'click',function(e){var b=id(more.getAttribute('href').slice(1));if(!b||e.metaKey||e.ctrlKey)return;e.preventDefault();b.open=true;W.scrollTo({top:Math.max(0,(phone()?b:id('gd-shelf')).getBoundingClientRect().top+W.pageYOffset-72),behavior:calm()?'auto':'smooth'});one('summary',b).focus({preventScroll:true})});
on(W,'beforeprint',function(){bs.forEach(function(b){b.removeAttribute('name');b.open=true})});

/* 5. one word of jargon at a time, as on /glossary */
var JG=[['Gazumping','When a seller accepts a higher offer from someone else after agreeing a sale.'],['Vacant possession','The property is handed over empty, with no one living in it.'],['Chain','A line of linked sales and purchases. Each one depends on the others completing on the same day.'],['Reserve price','At auction, the lowest price the seller will accept. It is confidential.'],['Overage','A clause that pays a past owner a share of any rise in value, usually if planning permission is granted later.'],['Completion','The day the money is paid, the keys are handed over and the buyer becomes the owner.']],jn=0,jw=one('.gd-word');
on(one('.gd-next'),'click',function(){jn=(jn+1)%JG.length;one('h3',jw).textContent=JG[jn][0];one('p',jw).textContent=JG[jn][1];jw.classList.remove('gd-flip');void jw.offsetWidth;jw.classList.add('gd-flip')});

/* 6. the valuation form in two steps (the site's own script checks and sends it) */
(function(){
var A=F.elements.address,C=F.elements.postcode,m=one('.gf-msg',F),G=D.getElementById('gf'),two=false;
one('.sx-send',F).type='submit';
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
on(F,'submit',function(e){if(!two){e.preventDefault();e.stopPropagation();next()}});
on(D,'submit',function(e){if(e.target===F)setTimeout(function(){var b=two&&one('.sx-s1 .gf-bad',F);if(b)step(1,b)},0)});
if(W.MutationObserver)new MutationObserver(function(){var d=one('.gf-done');if(d&&(d.getBoundingClientRect().top<72||d.getBoundingClientRect().bottom>W.innerHeight))W.scrollTo(0,Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-96))}).observe(G,{childList:true});
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('a[href="#gf"],a[href="/sell#form"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
var d=one('.gf-done');if(!d&&a.getAttribute('href')!=='#gf'&&a.closest('#gf'))return;
e.preventDefault();e.stopPropagation();
W.scrollTo({top:Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-96),behavior:calm()?'auto':'smooth'});
var i=d||(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches?F:F.elements[two?'name':'address']);if(i===F)F.tabIndex=-1;i.focus({preventScroll:true})},true);
})();
/* 7. the phone bar */
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('a[href="#gq"]');if(!a)return;e.preventDefault();W.scrollTo(0,0);q.focus({preventScroll:true})});
var B=id('sx-bar'),T=id('gd-top'),E=id('sx-end'),w=0;
function bar(){w=0;var a=D.activeElement,typing=a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!/^(button|checkbox|range|radio)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&T.getBoundingClientRect().bottom<72&&E.getBoundingClientRect().top>W.innerHeight&&!one('.gf-done'))}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
