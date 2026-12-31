/* /calculators: one price feeds six calculators. The sums are today's own script, copied; only where the figures come from and how they are drawn is new. */
(function(){
var W=window,D=document;if(W.__cv)return;W.__cv=1;
function $(i){return D.getElementById(i)}
function one(s,r){return (r||D).querySelector(s)}
function all(s,r){return [].slice.call((r||D).querySelectorAll(s))}
function on(e,n,f,o){if(e)e.addEventListener(n,f,o)}
function txt(e,t){if(e&&e.textContent!==t)e.textContent=t}
function calm(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches}

/* ---- rates and sums: copied from the old page's script ---- */
var CALC_FEES={agency:0.01,auction:0.015,auctionMin:2100,vat:0.2};
var CALC_RATES={standard:[[125000,0],[250000,0.02],[925000,0.05],[1500000,0.10],[Infinity,0.12]],ftb:[[300000,0],[500000,0.05]],ftbMax:500000,additional:0.05,additionalFrom:40000,nonResident:0.02};
function clean(v){v=parseFloat(String(v).replace(/[^0-9.]/g,''));return isFinite(v)&&v>0?v:0}
/* the one price stands in for the six old price boxes */
var PRICE={'sd-p':1,'sc-p':1,'av-pm':1,'ab-p':1,'ry-p':1,'mg-p':1};
function num(id){var v=$(PRICE[id]?'cv-p':id).value;return clean(id==='mg-r'||id==='mg-y'?v.replace(/(\d),\s*(\d)/,'$1.$2'):v)}
function gbp(n){var neg=n<0;n=Math.round(Math.abs(n));return (neg?'-£':'£')+n.toLocaleString('en-GB')}
function pct(n){return (isFinite(n)?n:0).toFixed(2)+'%'}
function sdlt(price,type,nonRes){
var useFtb=type==='ftb'&&price<=CALC_RATES.ftbMax,bands=useFtb?CALC_RATES.ftb:CALC_RATES.standard;
var extra=(type==='add'&&price>=CALC_RATES.additionalFrom?CALC_RATES.additional:0)+(nonRes&&price>=40000?CALC_RATES.nonResident:0),tax=0,lower=0,parts=[];
for(var i=0;i!==bands.length&&price>lower;i++){var top=bands[i][0],slice=Math.min(price,top)-lower,rate=bands[i][1]+extra;
if(slice>0){tax+=slice*rate;parts.push([lower,Math.min(price,top),rate,slice*rate])}lower=top}
return {tax:Math.floor(tax+1e-6),parts:parts,ftbLost:type==='ftb'&&!useFtb,extra:extra}}
function band(p){var from=gbp(p[0]===0?0:p[0]+1),to=gbp(p[1]);return (p[0]===0?'Up to '+to:from+' to '+to)+' at '+ +(p[2]*100).toFixed(2)+'%'}
function auctionFee(p){return p?(Math.max(p*CALC_FEES.auction,CALC_FEES.auctionMin)+350)*1:0}
function buyerFee(p){return p?(2400+235)*1:0}
function pay(loan,ratePct,years,io){var r=ratePct/100/12,n=Math.round(years*12);if(loan<=0||n<=0)return 0;if(io)return loan*r;if(r===0)return loan/n;return loan*r/(1-Math.pow(1+r,-n))}

/* ---- drawing helpers ---- */
var O='#2F6FA0',G='#1E2328',S='#B8C2CC',L='#9FB4C6';
function radio(n){var r=one('input[name='+n+']:checked');return r?r.value:''}
function rows(id,list){$(id).innerHTML=list.map(function(r){return '<li'+(r[2]?' class="t"':'')+'><span>'+r[0]+'</span><b>'+r[1]+'</b></li>'}).join('')}
function kids(box,n,make){while(box.children.length>n)box.removeChild(box.lastChild);while(box.children.length<n)box.insertAdjacentHTML('beforeend',make);return [].slice.call(box.children)}
function hint(k,t){var p=one('[data-k='+k+'].cv-p'),h=one('.cv-hint',p);txt(h,t);h.hidden=!t;p.classList.toggle('cv-none',!!t);if(t)txt($('b-'+k),'–')}
function key(id,list){$(id).innerHTML=list.map(function(x){return '<p><i style="background:'+x[2]+'"></i>'+x[0]+' <b>'+x[1]+'</b></p>'}).join('')}
/* big figures run to their new value after a tap; while a slider moves or a box is typed in they follow at once */
var glide=0,anim={},now={};
function big(id,t){now[id]=t;var e=$(id),m=/^(-?£?)([\d,]+(?:\.\d+)?)(%?)$/.exec(t),o=/^(-?£?)([\d,]+(?:\.\d+)?)(%?)$/.exec(e.textContent);cancelAnimationFrame(anim[id]||0);e.classList.toggle('cv-long',t.length>9);
if(!glide||calm()||!m||!o||m[1]!==o[1]||m[3]!==o[3]||e.textContent===t){txt(e,t);return}
var a=+o[2].replace(/,/g,''),b=+m[2].replace(/,/g,''),d=m[3]?2:0,t0=0;
anim[id]=requestAnimationFrame(function f(n){t0=t0||n;var q=Math.min(1,(n-t0)/420);if(q===1){txt(e,t);return}q=1-Math.pow(1-q,3);var v=a+(b-a)*q;txt(e,m[1]+(d?v.toFixed(2):Math.round(v).toLocaleString('en-GB'))+m[3]);anim[id]=requestAnimationFrame(f)})}
function strip(box,list,tot){var c=kids(box,list.length,'<div><i></i><span></span><b></b></div>');list.forEach(function(x,i){var e=c[i];e.hidden=!(x[1]>0);e.style.flexGrow=tot?Math.max(x[1]/tot,.0001):0;e.children[0].style.background=x[2];txt(e.children[1],x[0]);txt(e.children[2],gbp(x[1]))})}

/* ---- the six answers ---- */
var left=0;
function sellingCosts(){
var p=num('sc-p'),m=num('sc-m'),l=num('sc-l'),o=num('sc-o'),fee=p*CALC_FEES.agency,vat=fee*CALC_FEES.vat,out=p-fee-vat-l-o-m;left=p?out:0;
big('sc-out',gbp(out));txt($('b-sc'),gbp(out));
rows('sc-rows',[['Sale price',gbp(p)],['Our fee, 1.2% incl. VAT','-'+gbp(fee+vat)],['Solicitor (estimate)','-'+gbp(l)],['Other costs (estimate)','-'+gbp(o)],['Mortgage or loans paid off','-'+gbp(m)],['You walk away with',gbp(out),1]]);
hint('sc',p?'':'Enter a price to see the figures.');
var cost=fee+vat+l+o,c=p?Math.min(1,cost/p):0,mo=p?Math.min(1-c,m/p):0,cut=Math.max(c*100,cost?1.2:0);
$('sc-pic').style.width='calc('+(100-cut).toFixed(2)+'% - '+(cut?5:0)+'px)';$('sc-sl').style.width=cut.toFixed(2)+'%';
var q=$('sc-mo');q.style.width=(100-cut>0?mo*100/(100-cut)*100:0).toFixed(2)+'%';q.hidden=!mo;q.classList.toggle('cv-thin',mo<.3);txt(one('em',q),'Mortgage '+gbp(m));
$('sc-fun').setAttribute('points',(100-cut).toFixed(2)+',0 100,0 '+(W.innerWidth<700?100*(W.innerWidth-40)/(W.innerWidth-20):100).toFixed(2)+',10 0,10');
strip($('sc-bar'),[['Our fee, 1.2%',fee+vat,O],['Solicitor',l,G],['Other costs',o,S]],cost);
txt($('sc-cap'),out<0?'The mortgage and costs come to more than the price.':'You keep '+(p?Math.round(out/p*1000)/10:0)+'% of the price. Selling costs '+gbp(cost)+'.')}
function stampDuty(){
var p=num('sd-p'),t=radio('sd-t'),nr=$('sd-t-nr').checked,r=sdlt(p,t,nr);
big('sd-out',gbp(r.tax));txt($('b-sd'),gbp(r.tax));txt($('sd-eff'),p?'That’s '+pct(r.tax/p*100)+' of the price.':'');
rows('sd-rows',r.parts.map(function(x){return [band(x),gbp(Math.floor(x[3]+1e-6))]}).concat([['Total stamp duty',gbp(r.tax),1]]));
['home','ftb','add'].forEach(function(x){txt($('sd-a-'+x),gbp(sdlt(p,x,nr).tax))});
var m=[];
if(r.ftbLost)m.push('First-time buyer relief only applies up to £500,000, so the standard rates are used.');
if(t==='ftb'&&!r.ftbLost)m.push('First-time buyer relief applies if you and everyone buying with you have never owned a home, anywhere in the world.');
if(t==='add'&&p&&p<CALC_RATES.additionalFrom)m.push('The 5% additional property surcharge doesn’t apply below £40,000.');
if(t==='add'&&p>=40000)m.push('You may get the surcharge back if you sell your previous main home within 3 years.');
if(nr&&p&&p<40000)m.push('Below £40,000 you may not need to pay or file a return. Check with your solicitor.');
txt($('sd-msg'),m.join(' '));hint('sd',p?'':'Enter a price to see the figures.');
var top=Math.max(.03,r.parts.reduce(function(a,x){return Math.max(a,x[2])},0)),c=kids($('sd-steps'),r.parts.length,'<div><p><b></b><span></span></p><i></i><small></small></div>');
/* room for the words: beside each other, on their side, or left to "See every line" */
var pw=W.innerWidth>900?Math.min(760,W.innerWidth*.52):W.innerWidth-40,px=r.parts.map(function(x){return (x[1]-x[0])/p*pw}),need=W.innerWidth>900?88:72,hi=px.some(function(x){return x<need&&x>=26})?54:76,edge=1e9,at=pw,lab=[];
for(var j=px.length-1;j>=0;j--){lab[j]=edge-at>=need+8;if(lab[j])edge=at;at-=px[j]}
r.parts.forEach(function(x,i){var e=c[i],w=(x[1]-x[0])/p;e.children[2].hidden=!lab[i];e.style.flexGrow=w;e.className=px[i]<26?'cv-no':px[i]<need?'cv-nar':'';e.children[1].style.height=(x[2]?Math.max(2,x[2]/top*hi):0).toFixed(1)+'%';txt(e.children[0].children[0],+(x[2]*100).toFixed(2)+'%');txt(e.children[0].children[1],gbp(Math.floor(x[3]+1e-6)));txt(e.children[2],i===r.parts.length-1?gbp(x[1]):'£'+(x[1]>=1e6?x[1]/1e6+'m':x[1]/1e3+'k'))})}
function auctionOrAgency(){
var pm=num('av-pm'),pa=num('av-pa'),lm=num('av-lm'),la=num('av-la'),h=num('av-h'),mm=num('av-mm'),ma=num('av-ma');
var feeM=pm*CALC_FEES.agency*(1+CALC_FEES.vat),feeA=auctionFee(pa),keepM=pm-feeM-lm-h*mm,keepA=pa-feeA-la-h*ma,d=keepM-keepA,same=Math.abs(d)<0.5;
txt($('av-msg'),same?'Both routes leave you about the same.':'');
txt($('av-lead'),same?'The difference is':d>0?'On the open market you keep more, by':'At auction you keep more, by');big('av-diff',gbp(same?0:Math.abs(d)));txt($('b-av'),same?'Level':d>0?'Agency':'Auction');
var minNote=pa&&pa*CALC_FEES.auction<CALC_FEES.auctionMin?' (the £2,100 minimum)':'';
rows('av-rows',[['Open-market fee, 1.2%','-'+gbp(feeM)],['Auction fee incl. VAT, 1.5% and £350 entry'+minNote,'-'+gbp(feeA)],['Solicitor, open market / auction','-'+gbp(lm)+' / -'+gbp(la)],['Holding costs, open market / auction','-'+gbp(h*mm)+' / -'+gbp(h*ma)]]);
hint('av',pm&&pa?'':'Enter both prices to see the figures.');
var hi=Math.max(pm,pa),A=[['Open market',keepM,[['Lower price',hi-pm,S],['Our fee',feeM,O],['Solicitor',lm,G],['Waiting',h*mm,L]],d>0.5],['Auction',keepA,[['Lower price',hi-pa,S],['Our fee',feeA,O],['Solicitor',la,G],['Waiting',h*ma,L]],d<-0.5]],mx=Math.max(1,hi-keepM,hi-keepA);
var thin=0,used={},T=kids($('av-tw'),2,'<div class="cv-t"><div class="cv-tb"><div><i></i><span></span></div><div><i></i><span></span></div><div><i></i><span></span></div><div><i></i><span></span></div></div><p><span></span>You keep <b></b><em>You keep more</em></p></div>');
A.forEach(function(a,i){var e=T[i],q=e.lastChild;e.classList.toggle('win',a[3]);txt(q.children[0],a[0]);txt(q.children[1],gbp(a[1]));q.children[1].id=i?'av-oa':'av-om';
a[2].forEach(function(x,j){var s=e.firstChild.children[j],f=x[1]/mx*86;s.style.height=f.toFixed(2)+'%';s.hidden=!(x[1]>0);s.className=f<9?'cv-nar':f<19?'cv-mid':'';if(f<9&&x[1]>0)thin=1;if(x[1]>0)used[x[0]]=x[2];s.children[0].style.background=x[2];s.children[1].innerHTML=x[0]+' <b>'+gbp(x[1])+'</b>'})});
$('av-key').innerHTML=Object.keys(used).map(function(k){return '<p><i style="background:'+used[k]+'"></i>'+k+'</p>'}).join('');$('av-key').hidden=!thin}
function auctionBuying(){
var p=num('ab-p'),dp=Math.min(num('ab-d'),100),l=num('ab-l'),s=num('ab-s'),dep=Math.min(p,Math.max(p*dp/100,5000)),fee=buyerFee(p),r=sdlt(p,radio('ab-t'),$('ab-t-nr').checked),tot=p+fee+r.tax+l+s;
big('ab-day',gbp(dep+fee));big('ab-tot',gbp(tot));txt($('b-ab'),gbp(tot));
rows('ab-rows',[['Deposit'+(dep>p*dp/100?(dep===p?', the whole price':', minimum £5,000'):', '+ +dp.toFixed(2)+'%')+' (by 12 noon next working day)',gbp(dep)],['Buyer fee and admin fee incl. VAT (when bidding ends)',gbp(fee)],['Balance of the price, normally within 28 days',gbp(p-dep)],['Stamp duty',gbp(r.tax)],['Solicitor (estimate)',gbp(l)],['Survey (estimate)',gbp(s)],['Total cost of buying',gbp(tot),1]]);
hint('ab',p?'':'Enter a price to see the figures.');
var X=[['Next working day','Deposit and our fees',dep+fee,O],['Normally within 28 days','The rest of the price',p-dep,G],['14 days later','Stamp duty',r.tax,L],['Along the way',s?'Solicitor and survey':'Solicitor',l+s,S]],mx=Math.max(1,dep+fee,p-dep,r.tax,l+s),c=kids($('ab-coins'),4,'<div><div><i></i></div><strong></strong><p><b></b><span></span></p></div>');
X.forEach(function(x,i){var e=c[i],q=e.children[0].firstChild;q.style.setProperty('--z',Math.sqrt(x[2]/mx).toFixed(4));q.style.background=x[3];txt(e.children[1],gbp(x[2]));txt(e.children[2].children[0],x[0]);txt(e.children[2].children[1],x[1])})}
function rentalYield(){
var p=num('ry-p'),rent=num('ry-r')*12,v=Math.min(num('ry-v'),52),a=Math.min(num('ry-a'),100),c=num('ry-c'),l=num('ry-l'),sd=$('ry-sd').checked?sdlt(p,'add',false).tax:0;
var got=rent*(52-v)/52,agent=got*a/100,net=got-agent-c,cost=p+sd+l;
var g=p?pct(rent/p*100):'0%';big('ry-g',g);big('ry-n',cost?pct(net/cost*100):'0%');txt($('b-ry'),g);
rows('ry-rows',[['Full year’s rent',gbp(rent)],['Lost to empty weeks','-'+gbp(rent-got)],['Managing agent','-'+gbp(agent)],['Other yearly costs','-'+gbp(c)],['Net income a year',gbp(net),1],['Net income a month',gbp(net/12)],['Stamp duty',gbp(sd)],['Total cost to buy',gbp(cost)]]);
hint('ry',p&&rent?'':'Enter a price and a monthly rent to see the figures.');
var X=[['You keep',Math.max(net,0),O],['Yearly costs',c,G],['Agent',agent,L],['Empty weeks',rent-got,S]],sum=X.reduce(function(t,x){return t+x[1]},0)||1,at=0,E=[];
X.forEach(function(x){at+=x[1]/sum*52;E.push(at)});
kids($('ry-weeks'),52,'<i></i>').forEach(function(e,i){var s=[],prev=0;for(var j=0;j<4;j++){var from=Math.max(E[j-1]||0,i),to=Math.min(E[j],i+1);if(to-from>.004){s.push(X[j][2]+' '+(prev*100).toFixed(0)+'% '+((to-i)*100).toFixed(0)+'%');prev=to-i}}e.style.background=s.length===1?s[0].slice(0,7):'linear-gradient(90deg,'+s.join(',')+')'});
key('ry-key',X.filter(function(x,i){return x[1]>0||!i}).map(function(x,i){return [x[0],gbp(i?x[1]:net),x[2]]}))}
var started='';
function mortgage(){
var price=Math.round(num('mg-p')),dep=Math.min(num('mg-d'),price),rate=Math.min(num('mg-r'),25),years=Math.min(num('mg-y'),40);
var io=radio('mg-t')==='io',loan=price-dep,m=pay(loan,rate,years,io),n=Math.round(years*12),ltv=price>0?loan/price*100:0;
txt($('mg-dp'),price>0&&dep>0?(dep/price*100).toFixed(1).replace(/\.0$/,'')+'% of the price':'');
big('mg-out',gbp(m));txt($('b-mg'),gbp(m));
var total=io?m*n+loan:m*n,int=Math.max(total-loan,0);
rows('mg-rows',[['Loan',gbp(loan)],['Loan to value',ltv.toFixed(0)+'%'],['Interest over '+(years||0)+' years',gbp(int)],[io?'Total paid, including the loan at the end':'Total repaid',gbp(total),1]]);
txt($('mg-msg'),!price?'Enter a price to begin.':loan<=0?'No mortgage needed: the deposit covers the price.':io?'Interest-only: the '+gbp(loan)+' loan is still owed at the end of the term.':ltv>95?'Most lenders want a deposit of at least 5%.':'');
$('mg-what').innerHTML=[[-1,'1% lower'],[1,'1% higher'],[2,'2% higher']].map(function(d){var r2=Math.max(rate+d[0],0),m2=pay(loan,r2,years,io),diff=m2-m;return '<li><span>'+d[1]+' ('+r2.toFixed(2).replace(/\.?0+$/,'')+'%)</span><b>'+gbp(m2)+' a month <i>('+(diff<0?'-':'+')+gbp(Math.abs(diff))+')</i></b></li>'}).join('');
one('.cv-if').hidden=!(loan>0&&n);
/* one column a year: how much of that year's payments is interest */
var Y=Math.ceil(n/12),bal=loan,r=rate/1200,box=$('mg-yrs'),c=kids(box,loan>0?Y:0,'<div><i></i><b></b></div>'),full=m*12||1;
c.forEach(function(e,y){var it=0,pr=0;for(var k=y*12;k<Math.min(n,y*12+12);k++){var x=bal*r;it+=x;if(!io){pr+=m-x;bal-=m-x}}e.children[0].style.height=(it/full*100).toFixed(2)+'%';e.children[1].style.height=(pr/full*100).toFixed(2)+'%'});
txt($('mg-cap'),loan>0&&n?'Each column is a year of payments'+(io?', all of it interest.':': less interest, more of the loan paid off.'):'');
key('mg-key',loan>0?[['Interest over '+years+' years',gbp(int),O],[io?'Loan, still owed at the end':'Loan paid off',gbp(loan),G]]:[]);
all('.cv-rates button').forEach(function(b){b.setAttribute('aria-pressed',String(+b.getAttribute('data-rate')===num('mg-r')))})}
function move(){
var p=num('nb-p'),t=sdlt(p,'home',false).tax,need=p+t-left,ok=p>0&&num('sc-p')>0;
txt($('nb-lead'),need<0?'You would have left over':'You would need another');big('nb-out',ok?gbp(Math.abs(need)):'–');
var mx=Math.max(p+t,left,1),X=[['What the next home costs',[['Price',p,'#FFFFFF'],['Stamp duty',t,O]]],[left>0?'What you bring':'What you bring',[['From this sale',Math.max(left,0),L],['Still to find',Math.max(need,0),'']]]];
var c=kids($('nb-pair'),2,'<div><h3></h3><p class="cv-pk"></p><div class="cv-pb"><div><i></i><span></span></div><div><i></i><span></span></div></div></div>');
X.forEach(function(x,i){txt(c[i].firstChild,x[0]);x[1].forEach(function(y,j){var e=c[i].lastChild.children[j],w=y[1]/mx*100;e.style.width=w.toFixed(2)+'%';e.hidden=!(y[1]>0);e.className=(w<26?'cv-nar':'')+(y[2]?'':' cv-gap');e.firstChild.style.background=y[2]||'none';e.lastChild.innerHTML=y[0]+' <b>'+gbp(y[1])+'</b>'});var n=x[1].filter(function(y){return y[1]>0&&y[1]/mx<.26})[0];c[i].children[1].innerHTML=n&&ok?'<i style="background:'+(n[2]||'none')+'"></i>'+n[0]+' <b>'+gbp(n[1])+'</b>':''})}

/* once the big answer has scrolled away and its boxes are still in view, the answer waits under the header */
function pin(){var p=one('.cv-p.cv-on'),e=$('cv-pin'),A=all('.cv-a .cv-big',p),f=one('.cv-f',p).getBoundingClientRect(),H=$('hx-hdr'),top=H?Math.max(0,Math.round(H.getBoundingClientRect().bottom)):0,hid=!one('.cv-hint',p).hidden;
e.style.top=top+'px';e.classList.toggle('cv-show',!hid&&W.innerHeight>420&&A[0].lastChild.getBoundingClientRect().bottom<top&&f.bottom>top+90&&f.top<W.innerHeight);
e.firstChild.innerHTML=A.map(function(a){var b=a.lastChild;return '<p>'+(a.getAttribute('data-s')||a.firstChild.textContent.replace(/, by$/,''))+' <b>'+(now[b.id]||b.textContent)+'</b></p>'}).join('')}
/* ---- the price, the boxes, the sliders ---- */
var share={pa:1,dep:null},cur='sc',FN={sc:sellingCosts,sd:stampDuty,av:auctionOrAgency,ab:auctionBuying,ry:rentalYield,mg:mortgage};
var ID={sc:'selling-costs',sd:'stamp-duty',av:'auction-or-agency',ab:'auction-buying-costs',ry:'rental-yield',mg:'mortgage'};
function money(v){return v?(Math.round(v*100)/100).toLocaleString('en-GB'):'0'}
function slide(r,v){var a=+r.min,b=+r.max,x=Math.min(Math.max(v,a),b);if(D.activeElement!==r||Math.abs(+r.value-x)>+r.step)r.value=x;r.style.setProperty('--at',(100*(x-a)/(b-a)).toFixed(1)+'%')}
function paint(){
all('.cv-s').forEach(function(r){slide(r,num(r.getAttribute('data-for')||'sc-p'))});
all('[data-pa]').forEach(function(b){b.setAttribute('aria-pressed',String(share.pa===+b.getAttribute('data-pa')))});
all('[data-dep]').forEach(function(b){b.setAttribute('aria-pressed',String(share.dep===+b.getAttribute('data-dep')))});
var dg=$('cv-p').value.replace(/\D/g,'').length;$('cv-p').parentNode.classList.toggle('cv-wide',dg>7);$('cv-p').parentNode.classList.toggle('cv-mil',dg===7)}
function follow(){var p=num('sc-p');if(share.pa)$('av-pa').value=p?money(Math.round(p*share.pa)):'';if(share.dep)$('mg-d').value=p?money(Math.round(p*share.dep)):''}
var said=0;
function say(){clearTimeout(said);said=setTimeout(function(){var p=one('.cv-p.cv-on'),h=one('.cv-hint',p);txt($('cv-said'),h.hidden?all('.cv-a .cv-big',p).map(function(b){return b.children[0].textContent+' '+b.children[1].textContent}).join('. ')+'.':h.textContent)},900)}
function calc(){for(var k in FN)FN[k]();move();paint();pin();say();save()}
function typed(e){var i=e.target;if(!i||i.tagName!=='INPUT')return;glide=0;
if(i.type==='range'){var f=i.getAttribute('data-for')||'cv-p',v=Number(i.value),b=$(f);
b.value=b.previousElementSibling?v.toLocaleString('en-GB'):String(Math.round(v*10)/10);if(f==='av-pa')share.pa=null;if(f==='mg-d')share.dep=null;if(f==='cv-p')follow();calc();return}
if(i.type==='radio'){glide=1;if(/^(sd|ab)-t$/.test(i.name))all('input[name='+(i.name==='sd-t'?'ab-t':'sd-t')+']').forEach(function(x){x.checked=x.value===i.value})}
else if(i.type==='checkbox'){glide=1;if(i.id==='sd-t-nr')$('ab-t-nr').checked=i.checked;if(i.id==='ab-t-nr')$('sd-t-nr').checked=i.checked}
else{var m=/^\s*£?\s*([\d,]+(?:\.\d+)?)\s*([km])\s*$/i.exec(i.value);
if(m&&i.previousElementSibling)i.value=Math.round(parseFloat(m[1].replace(/,/g,''))*(/k/i.test(m[2])?1e3:1e6)).toLocaleString('en-GB');
if(i.id==='av-pa')share.pa=null;if(i.id==='mg-d')share.dep=null;if(i.id==='cv-p')follow()}
calc()}
var T=$('cv'),M=$('selling-to-buy');[T,M].forEach(function(x){on(x,'input',typed);
/* leaving a box: commas back, and the rate and term boxes show the figure that is used */
['focusout','change'].forEach(function(ev){on(x,ev,function(e){var i=e.target;if(!i||i.type!=='text')return;var v=clean(i.value),o=i.value;
if(i.id==='mg-r'||i.id==='mg-y'){if(!o.trim())return;v=parseFloat(o.trim().replace(/(\d),\s*(\d)/,'$1.$2').replace(/[^0-9.]/g,''));if(!isFinite(v)||v<0)v=0;i.value=String(+Math.min(v,i.id==='mg-r'?25:40).toFixed(2))}
else if(i.id==='mg-d')i.value=/\d/.test(o)?Math.round(v).toLocaleString('en-GB'):'';
else if(i.id==='cv-p'||i.id==='nb-p'||i.id==='av-pa')i.value=v?money(v):'';
else if(i.previousElementSibling)i.value=money(v);
if(i.value!==o){glide=0;calc()}})});
on(x,'keydown',function(e){if(e.key==='Enter'&&e.target.type==='text')e.target.blur()})});
function setPrice(v){glide=1;$('cv-p').value=money(v);follow();calc()}
all('[data-pa]').forEach(function(b){on(b,'click',function(){share.pa=+b.getAttribute('data-pa');glide=1;follow();calc()})});
all('[data-dep]').forEach(function(b){on(b,'click',function(){share.dep=+b.getAttribute('data-dep');glide=1;follow();calc()})});
all('[data-use]').forEach(function(b){on(b,'click',function(){setPrice(+b.getAttribute('data-use'));up($('cv'));$('t-'+cur).focus({preventScroll:true})})});

/* ---- the six tabs ---- */
var tabs=all('.cv-tabs [role=tab]'),ps=all('.cv-p');
ps.forEach(function(p){p.setAttribute('role','tabpanel')});
function up(e){W.scrollTo({top:Math.max(0,e.getBoundingClientRect().top+W.pageYOffset-(W.innerWidth>900?68:0)),behavior:calm()?'auto':'smooth'})}
function pick(k,o){o=o||{};var was=cur;cur=k;tabs.forEach(function(t){var y=t.getAttribute('data-k')===k;t.setAttribute('aria-selected',String(y));t.tabIndex=y?0:-1;if(y&&o.focus)t.focus({preventScroll:true})});
ps.forEach(function(p){var y=p.getAttribute('data-k')===k;p.classList.toggle('cv-on',y);p.classList.toggle('cv-new',y&&was!==k)});
if(o.hash){hashed=1;try{W.history.replaceState(W.history.state,'',W.location.pathname+W.location.search+'#'+ID[k])}catch(x){}}say();save();pin()}
tabs.forEach(function(t,i){on(t,'click',function(){pick(t.getAttribute('data-k'),{hash:1})});
on(t,'keydown',function(e){var w=W.innerWidth>900?6:3,n={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:w<6?i+w:i+1,ArrowUp:w<6?i-w:i-1,Home:0,End:5}[e.key];if(n===undefined)return;e.preventDefault();pick(tabs[(n+6)%6].getAttribute('data-k'),{hash:1,focus:1})})});
var hashed=0;
function fromHash(jump){var h=W.location.hash.slice(1);for(var k in ID)if(ID[k]===h){hashed=1;pick(k);if(jump)up($('cv'));return true}return false}
on(W,'hashchange',function(){fromHash(1)});
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('#po2-main a[href="#stamp-duty"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();pick('sd',{hash:1,focus:1});up($('cv'))});

/* ---- the figures live in the address, under the same names as before, so old and new shared links both work ---- */
var OWN={sc:['sc-m','sc-l','sc-o'],sd:['sd-t','sd-t-nr'],av:['av-lm','av-la','av-h','av-mm','av-ma'],ab:['ab-d','ab-t','ab-t-nr','ab-l','ab-s'],ry:['ry-r','ry-v','ry-a','ry-c','ry-l','ry-sd'],mg:['mg-d','mg-r','mg-y','mg-t']};
var PK={sc:'sc-p',sd:'sd-p',av:'av-pm',ab:'ab-p',ry:'ry-p',mg:'mg-p'},WAS={sc:250000,sd:250000,av:200000,ab:150000,ry:150000,mg:200000},def={},later=0,ready=0;
function val(i){var e=$(i);if(!e)return radio(i);return e.type==='checkbox'?(e.checked?'1':'0'):String(e.value).replace(/[£,\s]/g,'')}
function each(f){for(var k in OWN)OWN[k].forEach(f)}
each(function(i){def[i]=val(i)});
function save(){if(!ready)return;clearTimeout(later);later=setTimeout(function(){var q=[],p=$('cv-p').value.replace(/[£,\s]/g,'');
each(function(i){var v=val(i);if(v!==(i==='mg-r'&&started?started:def[i]))q.push(i+'='+encodeURIComponent(v))});
if(share.pa!==1)q.push('av-pa='+encodeURIComponent($('av-pa').value.replace(/[£,\s]/g,'')));
if(q.length||p!=='250000')q.unshift(PK[cur]+'='+encodeURIComponent(p));
var had=W.location.search.slice(1).split('&').filter(function(x){return x&&!/^(sd|sc|av|ab|ry|mg)-/.test(x)});q=had.concat(q);
var u=W.location.pathname+(q.length?'?'+q.join('&'):'')+W.location.hash;
if(u!==W.location.pathname+W.location.search+W.location.hash)try{W.history.replaceState(W.history.state,'',u)}catch(x){}},400)}
function read(){var g={},n=0,own={};W.location.search.slice(1).split('&').forEach(function(kv){var i=kv.indexOf('='),k=kv.slice(0,i),v;if(i<1||!/^(sd|sc|av|ab|ry|mg)-[a-z-]+$/.test(k))return;try{v=decodeURIComponent(kv.slice(i+1))}catch(x){return}if(/^[\w.\-]{0,12}$/.test(v)){g[k]=v;n++;own[k.slice(0,2)]=1}});
if(!n)return;var ks=Object.keys(own);if(!hashed&&FN[ks[0]])pick(ks[0]);
var pk=g[PK[cur]]!==undefined?PK[cur]:Object.keys(PK).map(function(k){return PK[k]}).filter(function(x){return g[x]!==undefined})[0];
var okn=function(v){return /^\d*\.?\d*$/.test(v)};
/* an older link leaves the price out when it stood at that calculator's old starting figure */
$('cv-p').value=pk&&okn(g[pk])?(clean(g[pk])?money(clean(g[pk])):''):money(WAS[cur]);follow();
if(g['av-pa']!==undefined&&okn(g['av-pa'])){share.pa=null;$('av-pa').value=clean(g['av-pa'])?money(clean(g['av-pa'])):''}
each(function(i){if(g[i]===undefined)return;var e=$(i),v=g[i];if(!e){all('input[name='+i+']').forEach(function(r){if(r.value===v)r.checked=true})}
else if(e.type==='checkbox'){if(v==='0'||v==='1')e.checked=v==='1'}else if(okn(v))e.value=e.previousElementSibling?money(clean(v)):v});
if(g['ab-t']!==undefined||g['sd-t']!==undefined){var t=radio(cur==='ab'&&g['ab-t']!==undefined||g['sd-t']===undefined?'ab-t':'sd-t');all('input[name=sd-t],input[name=ab-t]').forEach(function(r){r.checked=r.value===t})}
if(g['ab-t-nr']!==undefined||g['sd-t-nr']!==undefined)$('sd-t-nr').checked=$('ab-t-nr').checked=(cur==='ab'?g['ab-t-nr']||g['sd-t-nr']:g['sd-t-nr']||g['ab-t-nr'])==='1'}

/* ---- share ---- */
all('.cv-share').forEach(function(b){on(b,'click',function(){var p=b.closest('.cv-p'),title=one('.cv-d',p).getAttribute('data-title'),lines=[title],k=p.getAttribute('data-k');
clearTimeout(later);var q=W.location.search;lines.push('House price: '+gbp(num('sc-p')));
all('.cv-a .cv-big',p).forEach(function(x){lines.push(x.children[0].textContent+': '+x.children[1].textContent)});
all('.cv-rows li',p).forEach(function(li){lines.push(li.children[0].textContent.trim()+': '+li.children[1].textContent.trim())});
save();setTimeout(function(){var url=W.location.origin+W.location.pathname+W.location.search+'#'+ID[k],text=lines.join('\n'),lab=one('span',b),done=function(t){lab.textContent=t;setTimeout(function(){lab.textContent='Share this result'},2200)};
if(navigator.share)navigator.share({title:title,text:text,url:url}).catch(function(){});
else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text+'\n'+url).then(function(){done('Copied')},function(){done('Could not copy')});
else done('Could not copy')},0)})});

/* ---- the Bank of England's typical rates: tap one to use it ---- */
$('mg-r').setAttribute('data-ae-rate','1');
function day(d){var x=new Date(d+'T12:00:00Z');return isNaN(x)?'':x.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}
function rates(r){
if(!r||!r.bank||!isFinite(r.bank.rate))return;var began=false,f=r.fix5;
if(f&&isFinite(f.rate)&&$('mg-r').value.trim()==='5'&&!touched){started=String(+(+f.rate).toFixed(2));$('mg-r').value=started;began=true}
var list=f?[[r.fix2,'2-year fixed'],[r.fix3,'3-year fixed'],[f,'5-year fixed'],[r.fix2s,'2-year fixed, 5% deposit'],[r.svr,'Standard variable rate']].filter(function(x){return x[0]&&x[0].month===f.month&&isFinite(x[0].rate)}):[];
if(list.length){var mth=new Date(f.month+'-01T12:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
$('mg-rates').innerHTML='<p>Typical rates, '+mth+'. Tap one to use it.</p><div>'+list.map(function(x){return '<button type="button" data-rate="'+ +x[0].rate+'"><b>'+ +x[0].rate+'%</b><span>'+x[1]+'</span></button>'}).join('')+'</div>';$('mg-rates').hidden=false;
all('[data-rate]').forEach(function(b){on(b,'click',function(){touched=1;$('mg-r').value=b.getAttribute('data-rate');glide=1;calc()})})}
$('mg-src').innerHTML='<p>Bank of England base rate: <b>'+ +r.bank.rate+'%</b>'+(r.bank.since?' since '+day(r.bank.since):'')+'.'+(r.bank.next?' Next decision: '+day(r.bank.next)+'.':'')+'</p><p>'+(list.length?'Typical rates are averages across lenders. Fixed rates are for a 25% deposit unless shown; the standard variable rate is what most lenders charge once a fixed rate ends. ':'')+'Source: Bank of England, updated automatically.'+(began?' The calculator starts at the typical 5-year fixed rate; put in the rate you have been offered.':'')+'</p>';
glide=0;calc()}
var touched=0;on($('mg-r'),'input',function(){touched=1});

fromHash(0);read();if(/[?&]mg-r=/.test(W.location.search))touched=1;follow();calc();ready=1;
if(W.fetch)W.fetch('/ae-data/rates.json').then(function(x){return x.ok?x.json():null}).then(rates).catch(function(){});
/* an address that names a calculator opens it with the price in view */
if(W.innerWidth>900)one('#selling-costs .cv-f details').open=true;
if(hashed){var stay=function(){if(W.pageYOffset<2000&&!moved)W.scrollTo(0,Math.max(0,$('cv').getBoundingClientRect().top+W.pageYOffset-(W.innerWidth>900?68:0)))},moved=0;['wheel','touchstart','keydown','pointerdown'].forEach(function(n){on(W,n,function(){moved=1},{passive:true,once:true})});stay();on(W,'load',function(){stay();setTimeout(stay,350)})}

/* "Free valuation" links: to the form, or to the thank-you note once it is sent. Runs before the site's own jump. */
var F=$('gf');
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('a[href="#gf"],a[href="/sell#form"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
var f=$('gf-form'),d=one('.gf-done');e.preventDefault();e.stopPropagation();
W.scrollTo({top:Math.max(0,F.getBoundingClientRect().top+W.pageYOffset-84),behavior:calm()?'auto':'smooth'});
var i=d||(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches?f:f.elements.name);if(i===f||i===d)i.tabIndex=-1;i.focus({preventScroll:true})},true);
/* the thank-you note takes the form's place: keep it in view */
if(W.MutationObserver)new MutationObserver(function(){var d=one('.gf-done');if(d&&(d.getBoundingClientRect().top<72||d.getBoundingClientRect().bottom>W.innerHeight))W.scrollTo(0,Math.max(0,F.getBoundingClientRect().top+W.pageYOffset-84))}).observe(F,{childList:true});

/* the phone bar: from when the calculators have left the screen until the form; away while typing */
var B=$('sx-bar'),E=$('sx-end'),w=0;
function bar(){w=0;pin();var a=D.activeElement,typing=a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!/^(button|checkbox|range|radio)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&T.getBoundingClientRect().bottom<0&&E.getBoundingClientRect().top>W.innerHeight)}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
