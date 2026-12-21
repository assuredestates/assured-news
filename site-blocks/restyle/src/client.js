(function(){
  if(window.__rs)return;window.__rs=1;
  var d=document,de=d.documentElement;
  function panel(){return d.getElementById('hx-panel')}
  function set(open){var p=panel(),b=d.querySelector('.hx-menu');if(!p)return;p.hidden=!open;if(b)b.setAttribute('aria-expanded',open?'true':'false');de.classList.toggle('hx-open',open);}
  d.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    if(t.closest('.hx-menu')){var p=panel();set(!!(p&&p.hidden));return;}
    var pn=panel();if(pn&&!pn.hidden&&!t.closest('#hx-panel'))set(false);
    var tab=t.closest('.hx-sold-tabs button');
    if(tab){var sec=tab.closest('.hx-sold'),town=tab.getAttribute('data-town')||'';
      [].forEach.call(sec.querySelectorAll('.hx-sold-tabs button'),function(b){var on=b===tab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
      [].forEach.call(sec.querySelectorAll('.hx-sold-card'),function(c){c.hidden=(c.getAttribute('data-town')||'')!==town;});return;}
    var mb=t.closest('[data-rs-map]');
    if(mb){var box=mb.closest('.rs-map'),kind=mb.getAttribute('data-rs-map'),src=box.getAttribute(kind==='sv'?'data-sv':'data-map');if(!src)return;
      var f=box.querySelector('iframe');if(!f){f=d.createElement('iframe');f.setAttribute('loading','lazy');f.setAttribute('allowfullscreen','');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');box.appendChild(f);}
      f.title=kind==='sv'?'Street View':'Map';f.src=src;box.classList.add('rs-map-on');
      [].forEach.call(box.querySelectorAll('[data-rs-map]'),function(b){b.setAttribute('aria-pressed',b===mb?'true':'false');});}
  });
  // ---- search ----
  var SX=null,SL=0,SK='',SO=['Sold property','Areas','House prices','Calculators','Guides','Auctions','News','Pages'];
  function sbox(){return d.getElementById('hx-search')}
  function nice(s){return s.split('-').map(function(w,i){return i&&/^(on|upon|under|in|le|the|of|and)$/.test(w)?w:w.charAt(0).toUpperCase()+w.slice(1)}).join(' ')}
  function rep(p){var a=p.split('/').filter(Boolean),t,k='House prices';
    if(a[0]==='house-prices'&&a[1]){var pc=/^[a-z]{1,2}\d/.test(a[1]);t=a[2]?nice(a[2])+', '+a[1].toUpperCase()+': sold prices':'House prices in '+(pc?a[1].toUpperCase():nice(a[1]));}
    else{var m=/^(estate-agents|house-valuation|sell-house-fast)-(.+)$/.exec(a[0]||'');t=m?{'estate-agents':'Estate agents in ','house-valuation':'House valuation in ','sell-house-fast':'Sell your house fast in '}[m[1]]+nice(m[2]):nice(a.join(' '));k=m?'Areas':'Pages';}
    return {p:p,t:t,k:k,d:'',s:(t+' '+p).toLowerCase()};}
  function sload(){if(SL)return;SL=1;
    fetch('/search-index.json').then(function(r){return r.json()}).then(function(a){a.forEach(function(x){x.s=(x.t+' '+x.d+' '+x.p.replace(/[\/-]/g,' ')).toLowerCase()});SX=(SX||[]).concat(a);srun();}).catch(function(){SX=SX||[];srun();});
    fetch('/house-prices/sitemap.xml').then(function(r){return r.text()}).then(function(x){var m=x.match(/<loc>[^<]+/g)||[],a=[];m.forEach(function(l){var p=l.slice(5).replace(/^https?:\/\/[^\/]+/,'');if(p&&p!=='/market-reports')a.push(rep(p));});SX=(SX||[]).concat(a);srun();}).catch(function(){});}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function srun(){var b=sbox();if(!b||b.hidden)return;var q=(d.getElementById('hx-search-q').value||'').toLowerCase().replace(/[^a-z0-9£ ]+/g,' ').trim(),res=b.querySelector('.hx-search-res'),tabs=b.querySelector('.hx-search-tabs'),n=b.querySelector('.hx-search-n'),pop=res.querySelector('.hx-search-pop');
    [].forEach.call(res.querySelectorAll('.hx-search-g,.hx-search-0'),function(e){e.remove()});
    if(q.length<2){pop.hidden=false;tabs.innerHTML='';n.textContent='';return;}
    pop.hidden=true;if(!SX){n.textContent='Searching…';return;}
    var w=q.split(' '),hit=SX.filter(function(x){for(var i=0;i<w.length;i++)if(x.s.indexOf(w[i])<0)return false;return true;});
    hit.forEach(function(x){var t=x.t.toLowerCase();x.r=(t.indexOf(q)===0?0:t.indexOf(q)>=0?1:2)+(x.p.split('/').length>3?.5:0);});
    hit.sort(function(a,b){return a.r-b.r||a.t.length-b.t.length});
    var by={};hit.forEach(function(x){(by[x.k]=by[x.k]||[]).push(x)});var ks=SO.filter(function(k){return by[k]});
    if(SK&&!by[SK])SK='';
    tabs.innerHTML=ks.length>1?['<button type="button" data-k=""'+(SK?'':' class="on"')+'>All ('+hit.length+')</button>'].concat(ks.map(function(k){return '<button type="button" data-k="'+k+'"'+(SK===k?' class="on"':'')+'>'+k+' ('+by[k].length+')</button>'})).join(''):'';
    n.textContent=hit.length?hit.length+(hit.length===1?' result':' results'):'';
    if(!hit.length){var z=d.createElement('p');z.className='hx-search-0';z.innerHTML='Nothing found for that. Try a town, a postcode such as ST4, or a topic such as probate. Or <a href="/contact">ask us</a>.';res.appendChild(z);return;}
    (SK?[SK]:ks).forEach(function(k){var g=d.createElement('div'),lim=SK?60:6,a=by[k];g.className='hx-search-g';
      g.innerHTML='<p>'+k+'</p>'+a.slice(0,lim).map(function(x){return '<a href="'+esc(x.p)+'"><b>'+esc(x.t)+'</b>'+(x.d?'<span>'+esc(x.d)+'</span>':'')+'</a>'}).join('')+(a.length>lim?'<button type="button" class="hx-search-more" data-k="'+k+'">'+(SK?'Showing the first '+lim:'See all '+a.length)+'</button>':'');
      res.appendChild(g);});}
  function sset(open){var b=sbox(),bt=d.querySelector('.hx-srch');if(!b)return;if(open)set(false);b.hidden=!open;if(bt)bt.setAttribute('aria-expanded',open?'true':'false');de.classList.toggle('hx-searching',open);
    if(open){sload();var i=d.getElementById('hx-search-q');setTimeout(function(){i.focus()},30);srun();}else if(bt&&d.activeElement&&b.contains(d.activeElement))bt.focus();}
  d.addEventListener('input',function(e){if(e.target&&e.target.id==='hx-search-q'){SK='';srun();}});
  d.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
    if(t.closest('.hx-srch')){var b=sbox();sset(!!(b&&b.hidden));return;}
    if(t.closest('.hx-search-x')){sset(false);return;}
    var k=t.closest('.hx-search-tabs button,.hx-search-more');if(k&&k.hasAttribute('data-k')){SK=k.getAttribute('data-k');srun();var bx=sbox().querySelector('.hx-search-in');if(bx)bx.scrollTop=0;}});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'){set(false);sset(false);}});
  function sc(){var h=d.getElementById('hx-hdr');if(h&&!h.classList.contains('hx-inner'))h.classList.toggle('hx-solid',window.scrollY>Math.max(200,window.innerHeight-90));}
  window.addEventListener('scroll',sc,{passive:true});sc();
})();
/* News pages come from the news Worker, which borrows this script: pictures are added here. */
(function(){
  var d=document,nw=d.querySelector('main .nw');
  if(!nw||nw.classList.contains('nx')||nw.classList.contains('nx-a'))return;
  var P={stoke:'1584132214649-86e5d5f185c9',birmingham:'1719669753130-38c2245c014b',solihull:'1697055783300-c9b593501aa7',coventry:'1597585444434-9d80cad08290',wolverhampton:'1706608936557-58e29826a511',walsall:'1653478344992-f6766a5c985f',staffordshire:'1629845964841-7e4287c36c71',warwick:'1698515497507-31ea92e47607',lichfield:'1775883513933-c497c933821d',sutton:'1642193928196-5d6f07892e53',leamington:'1771153607888-b144a86a2d8f',house:'1732721176814-c0bc82db3971',street:'1632301820155-d76aeaab01a5',terrace:'1562235366-71082ae38803',estate:'1642799829852-4049c0a74d97',newroad:'1703634869882-a5743664565a',doors:'1779372371965-25140f06eecb',keys:'1737442886747-9fb768b96ed2',door:'1607900840367-a83dcd63296d',row:'1732721176808-e01cde012bc9',bay:'1595751100377-9954f1f99bad',aerial:'1790685648282-50377b02785e',doors2:'1776109205025-e8ed7f730ad0',brickst:'1780554193584-2e4da0bd7b36',green2:'1716318984742-99284700aea7',brum1:'1741846562658-833add670241',brum2:'1784641337381-c51243c1e36c',brum3:'1610818648166-c25a926453fb',culdesac:'1783858825531-cbd863fc4839',hillrow:'1762523454393-517bd0d99729'};
  var T=[[/stoke|burslem|hanley|longton|tunstall|fenton/i,'stoke'],[/birmingham/i,'birmingham'],[/solihull/i,'solihull'],[/coventry/i,'coventry'],[/wolverhampton/i,'wolverhampton'],[/walsall/i,'walsall'],[/lichfield/i,'lichfield'],[/sutton/i,'sutton'],[/leamington/i,'leamington'],[/warwick/i,'warwick'],[/stafford/i,'staffordshire'],
    [/auction/i,'row'],[/landlord|rent|let/i,'terrace'],[/mortgage|lend/i,'keys'],[/interest|rate|bank/i,'doors'],[/price/i,'brickst'],[/market|survey/i,'aerial'],[/rule|law|tax|budget/i,'door']];
  var R=['estate','bay','doors2','newroad','terrace','row','culdesac','brum2','green2'];
  function key(t,n){for(var i=0;i<T.length;i++)if(T[i][0].test(t))return T[i][1];return R[(n||0)%R.length];}
  function img(k,cls,big){var u='https://images.unsplash.com/photo-'+P[k]+'?q=72&auto=format&fit=crop&w=',ws=big?[800,1200,1600,2000]:[480,800,1200],e=d.createElement('img');
    e.className=cls;e.alt='';e.sizes=big?'100vw':'(max-width:700px) 100vw, 400px';e.srcset=ws.map(function(w){return u+w+' '+w+'w'}).join(', ');e.src=u+ws[1];if(!big)e.loading='lazy';return e;}
  var p=location.pathname.replace(/\/$/,'');
  if(p==='/news'){
    var lead=nw.querySelector('.nw-lead'),la=lead&&lead.querySelector('a[href^="/news/"]');
    if(la){var f=d.createElement('a');f.className='nx-fig';f.href=la.getAttribute('href');f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.appendChild(img('street','nx-img',1));lead.classList.add('nx-lead');lead.insertBefore(f,lead.firstChild);}
    [].forEach.call(nw.querySelectorAll('.nw-hl li a'),function(a){var s=a.querySelector('small');a.insertBefore(img(key(s?s.textContent:a.textContent,0),'nx-img'),a.firstChild);});
  }
  if(p==='/news'||p==='/news/guides'){
    [].forEach.call(nw.querySelectorAll('.nw-arc li a'),function(a,i){var k=a.querySelector('.nw-k');a.insertBefore(img(key(k?k.textContent:'',i+1),'nx-img'),a.firstChild);});
    nw.classList.add('nx');return;
  }
  var art=nw.querySelector('article.nw-art');
  if(art&&!art.querySelector('.nw-img')){var sm=art.querySelector('.nw-sum'),h=art.querySelector('h1');if(sm)sm.parentNode.insertBefore(img(key(h?h.textContent:'',0),'nw-img nx-top',1),sm.nextSibling);}
  nw.classList.add('nx-a');
})();
// homepage small improvements: photos on the latest-news cards, gentle reveal on scroll
(function(){
  var m=document.querySelector('main.hx-home');if(!m)return;
  var D=['1676759527459-f6a622cdcb94','1683401456263-c72ac22fe857','1632301819487-d4677ed93fe2','1754015782879-85b3b3b8104d','1620200856995-51dcb33b4a54','1716318984742-99284700aea7'];
  function ph(a,i){if(a.querySelector('img'))return;var id=D[i%D.length];
    var u='https://images.unsplash.com/photo-'+id+'?q=72&auto=format&fit=crop&w=',im=document.createElement('img');im.className='hx-nph';im.alt='';im.loading='lazy';im.src=u+'800';im.srcset=u+'480 480w, '+u+'800 800w';im.sizes='(max-width:700px) 100vw, 400px';a.insertBefore(im,a.firstChild);}
  var row=document.getElementById('egh-row');
  if(row){var go=function(){[].forEach.call(row.children,ph);};go();if(window.MutationObserver)new MutationObserver(go).observe(row,{childList:true});}
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('hx-in-v');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.08});
  var vh=innerHeight;
  function late(){[].forEach.call(document.querySelectorAll('.hx-rv:not(.hx-in-v)'),function(x){if(x.getBoundingClientRect().top<window.innerHeight){x.classList.add('hx-in-v');io.unobserve(x);}});}window.addEventListener('scroll',function(){clearTimeout(late.t);late.t=setTimeout(late,80);},{passive:true});window.addEventListener('hashchange',late);setTimeout(late,400);
  function add(el,n){if(!el||el.getBoundingClientRect().top<vh*.9)return;el.classList.add('hx-rv');if(n)el.classList.add('hx-rv'+n);io.observe(el);}
  [].forEach.call(m.querySelectorAll('.hx-statement,.hx-media,.hx-full,.hx-band,.hx-calc,.hx-sold-head,.hx-steps,.hx-sec-head,.hx-tricky,.egh-news,.hx-wa-band'),function(e){add(e);});
  [].forEach.call(m.querySelectorAll('.hx-svc3,.hx-ours-grid,.hx-areas-grid'),function(g){[].forEach.call(g.children,function(c,i){add(c,(i%3)+1>1?(i%3)+1:0);});});
})();
/* chat orb: "Ask a question" bubble on hover; shown once briefly on touch screens (thanby 21 Dec 2026) */
(function(){
  var tries=0,bub=null,tm=null;
  function mk(){ if(bub) return bub; bub=document.createElement('div'); bub.className='hx-askb'; bub.setAttribute('aria-hidden','true'); bub.textContent='Ask a question'; document.body.appendChild(bub); return bub; }
  function orb(sr){ var bs=sr.querySelectorAll('button'); for(var i=0;i<bs.length;i++){ var c=bs[i].classList; if(c.contains('rounded-full')&&c.contains('w-12')) return bs[i]; } return null; }
  function show(b){ var r=b.getBoundingClientRect(); if(!r.width) return; var e=mk(); e.style.top=Math.round(r.top+r.height/2)+'px'; e.style.right=Math.round(window.innerWidth-r.left+12)+'px'; e.classList.add('on'); }
  function hide(){ if(bub) bub.classList.remove('on'); clearTimeout(tm); }
  function wire(){
    var el=document.querySelector('elevenlabs-convai'), sr=el&&el.shadowRoot;
    if(!sr||!orb(sr)){ if(++tries<40) setTimeout(wire,500); return; }
    sr.addEventListener('mouseover',function(ev){ var b=orb(sr); if(b&&ev.composedPath().indexOf(b)>=0) show(b); });
    sr.addEventListener('mouseout',function(ev){ var b=orb(sr); if(!b||ev.composedPath().indexOf(b)>=0) hide(); });
    sr.addEventListener('click',hide); window.addEventListener('scroll',hide,{passive:true});
    var touch=window.matchMedia&&window.matchMedia('(hover:none)').matches, seen=false;
    try{ seen=sessionStorage.getItem('hxAsk')==='1'; }catch(e){}
    if(touch&&!seen){ setTimeout(function(){ var b=orb(sr); if(!b) return; show(b); try{sessionStorage.setItem('hxAsk','1');}catch(e){} tm=setTimeout(hide,4500); },1800); }
  }
  if(document.readyState==='complete') setTimeout(wire,800); else window.addEventListener('load',function(){ setTimeout(wire,800); });
})();

/* computer header dropdowns (21 Dec 2026) */
(function(){
var nav=document.querySelector('.hx-words.nv');if(!nav)return;
var t=null;
function open(i){[].forEach.call(nav.children,function(c){c.classList.toggle('on',c===i);});}
[].forEach.call(nav.children,function(it){
  it.addEventListener('mouseenter',function(){clearTimeout(t);if(!it.classList.contains('on')){var l0=it.querySelector('.nv-l');if(l0)swap(it.querySelector('.nv-f'),l0);}open(it);});
  it.addEventListener('mouseleave',function(){t=setTimeout(function(){it.classList.remove('on');},180);});
  it.querySelector('.nv-h').addEventListener('focus',function(){open(it);});
  var f=it.querySelector('.nv-f');
  [].forEach.call(it.querySelectorAll('.nv-l'),function(l){
    l.addEventListener('mouseenter',function(){swap(f,l);});
    l.addEventListener('focus',function(){swap(f,l);});
  });
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')open(null);});
function swap(f,l){
  if(!f||!l.dataset.img||f.dataset.cur===l.dataset.img+l.dataset.t)return;
  f.dataset.cur=l.dataset.img+l.dataset.t;
  var old=f.querySelector('img'),n=new Image();n.alt='';
  n.src='https://images.unsplash.com/photo-'+l.dataset.img+'?auto=format&fit=crop&w=640&h=760&q=70';
  n.style.opacity='0';f.insertBefore(n,old.nextSibling);
  f.classList.add('sw');
  setTimeout(function(){f.querySelector('small').textContent=l.dataset.k;f.querySelector('strong').textContent=l.dataset.t;if(l.dataset.b)f.querySelector('b').textContent=l.dataset.b+' \u2192';f.href=l.getAttribute('href');f.classList.remove('sw');},180);
  n.onload=function(){requestAnimationFrame(function(){n.style.opacity='1';setTimeout(function(){old.remove();},380);});};
}
})();
/* recently sold nearby: show the visitor's nearest town first (thanby 21 Dec 2026) */
(function(){
  var sec=document.getElementById('recently-sold-nearby');if(!sec||!window.fetch)return;
  fetch('/rs-near.json',{credentials:'omit'}).then(function(r){return r.ok?r.json():{};}).then(function(j){
    var t=j&&j.town;if(!t)return;
    var tabs=sec.querySelector('.hx-sold-tabs'),b=tabs&&tabs.querySelector('button[data-town="'+t.replace(/"/g,'')+'"]');if(!b)return;
    if(sec.querySelector('.hx-sold-tabs button.on')!==tabs.querySelector('button[data-town=""]'))return;
    b.hidden=false;var all=tabs.querySelector('button[data-town=""]');if(all&&all.nextSibling!==b)tabs.insertBefore(b,all.nextSibling);
    b.click();
  }).catch(function(){});
})();
/* News dropdown: fill the latest three editions from /news (21 Dec 2026) */
(function(){
  var p=document.querySelector('.nv-news .nv-p');if(!p||!window.fetch||!window.DOMParser)return;
  var done=false;
  function fill(){
    if(done)return;done=true;
    fetch('/news',{credentials:'omit'}).then(function(r){return r.ok?r.text():'';}).then(function(h){
      if(!h)return;var d=new DOMParser().parseFromString(h,'text/html'),seen={},out=[];
      [].forEach.call(d.querySelectorAll('a[href]'),function(a){
        var m=(a.getAttribute('href')||'').match(/^\/news\/(\d{4})-(\d\d)-(\d\d)\/?$/);if(!m||seen[m[0]])return;
        var t=(a.querySelector('h2,h3,strong')||a).textContent.replace(/\s+/g,' ').replace(/^\s*Week ending \d{1,2} [A-Za-z]+ \d{4}\s*/,'').trim();if(t.length<12||t.length>140)return;
        seen[m[0]]=1;out.push({h:'/news/'+m[1]+'-'+m[2]+'-'+m[3],t:t,d:new Date(+m[1],+m[2]-1,+m[3])});
      });
      if(out.length<2)return;
      var M=['January','February','March','April','May','June','July','August','September','October','November','December'];
      var ls=p.querySelectorAll('.nv-ed');
      out.slice(0,ls.length).forEach(function(e,i){
        var l=ls[i],k='Week ending '+e.d.getDate()+' '+M[e.d.getMonth()];
        l.setAttribute('href',e.h);l.dataset.k=k;l.dataset.t=e.t;
        l.querySelector('small').textContent=k;l.querySelector('strong').textContent=e.t;
        if(i===0){var f=p.querySelector('.nv-f');f.setAttribute('href',e.h);f.querySelector('small').textContent=k;f.querySelector('strong').textContent=e.t;f.dataset.cur='';}
      });
    }).catch(function(){});
  }
  var it=p.parentNode;it.addEventListener('mouseenter',fill);it.addEventListener('focusin',fill);
})();

/* big animated wordmark above the footer on the homepage (thanby 21 Dec 2026) */
(function(){
  if(!document.querySelector('.hx-home'))return;
  var f=document.getElementById('ae-foot');if(!f||document.querySelector('.hwm'))return;
  var s=document.createElement('section');s.className='hwm';s.setAttribute('aria-hidden','true');
  s.innerHTML="<svg class=\"hwm-svg\" viewBox=\"-20 -20 6302 1874\" aria-hidden=\"true\" focusable=\"false\"><g fill=\"currentColor\"><path class=\"hwm-l\" style=\"--i:0\" d=\"M-9 700 303 0H463L776 700H606L350 82H414L157 700ZM147 550 190 427H550L594 550Z\"/><path class=\"hwm-l\" style=\"--i:1\" d=\"M1279.0 712Q1195.0 712 1118.0 689.5Q1041.0 667 994.0 631L1049.0 509Q1094.0 541 1155.5 561.5Q1217.0 582 1280.0 582Q1328.0 582 1357.5 572.5Q1387.0 563 1401.0 546.0Q1415.0 529 1415.0 507Q1415.0 479 1393.0 462.5Q1371.0 446 1335.0 435.5Q1299.0 425 1255.5 415.5Q1212.0 406 1168.5 392.0Q1125.0 378 1089.0 356.0Q1053.0 334 1030.5 298.0Q1008.0 262 1008.0 206Q1008.0 146 1040.5 96.5Q1073.0 47 1138.5 17.5Q1204.0 -12 1303.0 -12Q1369.0 -12 1433.0 3.5Q1497.0 19 1546.0 50L1496.0 173Q1447.0 145 1398.0 131.5Q1349.0 118 1302.0 118Q1255.0 118 1225.0 129.0Q1195.0 140 1182.0 157.5Q1169.0 175 1169.0 198Q1169.0 225 1191.0 241.5Q1213.0 258 1249.0 268.0Q1285.0 278 1328.5 288.0Q1372.0 298 1415.5 311.0Q1459.0 324 1495.0 346.0Q1531.0 368 1553.5 404.0Q1576.0 440 1576.0 495Q1576.0 554 1543.0 603.0Q1510.0 652 1444.5 682.0Q1379.0 712 1279.0 712Z\"/><path class=\"hwm-l\" style=\"--i:2\" d=\"M2117.0 712Q2033.0 712 1956.0 689.5Q1879.0 667 1832.0 631L1887.0 509Q1932.0 541 1993.5 561.5Q2055.0 582 2118.0 582Q2166.0 582 2195.5 572.5Q2225.0 563 2239.0 546.0Q2253.0 529 2253.0 507Q2253.0 479 2231.0 462.5Q2209.0 446 2173.0 435.5Q2137.0 425 2093.5 415.5Q2050.0 406 2006.5 392.0Q1963.0 378 1927.0 356.0Q1891.0 334 1868.5 298.0Q1846.0 262 1846.0 206Q1846.0 146 1878.5 96.5Q1911.0 47 1976.5 17.5Q2042.0 -12 2141.0 -12Q2207.0 -12 2271.0 3.5Q2335.0 19 2384.0 50L2334.0 173Q2285.0 145 2236.0 131.5Q2187.0 118 2140.0 118Q2093.0 118 2063.0 129.0Q2033.0 140 2020.0 157.5Q2007.0 175 2007.0 198Q2007.0 225 2029.0 241.5Q2051.0 258 2087.0 268.0Q2123.0 278 2166.5 288.0Q2210.0 298 2253.5 311.0Q2297.0 324 2333.0 346.0Q2369.0 368 2391.5 404.0Q2414.0 440 2414.0 495Q2414.0 554 2381.0 603.0Q2348.0 652 2282.5 682.0Q2217.0 712 2117.0 712Z\"/><path class=\"hwm-l\" style=\"--i:3\" d=\"M3036.0 712Q2887.0 712 2803.0 629.0Q2719.0 546 2719.0 392V0H2881.0V386Q2881.0 486 2922.0 530.0Q2963.0 574 3037.0 574Q3111.0 574 3152.0 530.0Q3193.0 486 3193.0 386V0H3353.0V392Q3353.0 546 3269.0 629.0Q3185.0 712 3036.0 712Z\"/><path class=\"hwm-l\" style=\"--i:4\" d=\"M3713.0 700V0H4012.0Q4158.0 0 4239.0 67.5Q4320.0 135 4320.0 254Q4320.0 332 4283.0 388.5Q4246.0 445 4178.0 475.0Q4110.0 505 4016.0 505H3803.0L3875.0 434V700ZM3875.0 452 3803.0 376H4007.0Q4082.0 376 4119.0 343.5Q4156.0 311 4156.0 254Q4156.0 196 4119.0 164.0Q4082.0 132 4007.0 132H3803.0L3875.0 55ZM4158.0 700 3983.0 446H4156.0L4333.0 700Z\"/><path class=\"hwm-l\" style=\"--i:5\" d=\"M4648.0 700V0H5177.0V130H4809.0V570H5190.0V700ZM4797.0 408V282H5134.0V408Z\"/><path class=\"hwm-l\" style=\"--i:6\" d=\"M5519.0 700V0H5837.0Q5951.0 0 6038.0 43.5Q6125.0 87 6174.0 165.0Q6223.0 243 6223.0 350Q6223.0 456 6174.0 534.5Q6125.0 613 6038.0 656.5Q5951.0 700 5837.0 700ZM5681.0 567H5829.0Q5899.0 567 5950.5 540.5Q6002.0 514 6030.5 465.0Q6059.0 416 6059.0 350Q6059.0 283 6030.5 234.5Q6002.0 186 5950.5 159.5Q5899.0 133 5829.0 133H5681.0Z\"/><path class=\"hwm-l\" style=\"--i:7\" d=\"M114 1834.0V1134.0H594V1198.0H188V1770.0H609V1834.0ZM180 1510.0V1447.0H550V1510.0Z\"/><path class=\"hwm-l\" style=\"--i:8\" d=\"M1294.1666666666667 1840.0Q1216.1666666666667 1840.0 1144.6666666666667 1814.5Q1073.1666666666667 1789.0 1034.1666666666667 1749.0L1063.1666666666667 1692.0Q1100.1666666666667 1728.0 1162.6666666666667 1752.5Q1225.1666666666667 1777.0 1294.1666666666667 1777.0Q1360.1666666666667 1777.0 1401.6666666666667 1760.5Q1443.1666666666667 1744.0 1462.6666666666667 1716.0Q1482.1666666666667 1688.0 1482.1666666666667 1654.0Q1482.1666666666667 1613.0 1458.6666666666667 1588.0Q1435.1666666666667 1563.0 1397.1666666666667 1548.5Q1359.1666666666667 1534.0 1313.1666666666667 1523.0Q1267.1666666666667 1512.0 1221.1666666666667 1499.5Q1175.1666666666667 1487.0 1136.6666666666667 1466.0Q1098.1666666666667 1445.0 1074.6666666666667 1410.5Q1051.1666666666667 1376.0 1051.1666666666667 1320.0Q1051.1666666666667 1268.0 1078.6666666666667 1224.5Q1106.1666666666667 1181.0 1163.1666666666667 1154.5Q1220.1666666666667 1128.0 1309.1666666666667 1128.0Q1368.1666666666667 1128.0 1426.1666666666667 1144.5Q1484.1666666666667 1161.0 1526.1666666666667 1190.0L1501.1666666666667 1249.0Q1456.1666666666667 1219.0 1405.6666666666667 1205.0Q1355.1666666666667 1191.0 1308.1666666666667 1191.0Q1245.1666666666667 1191.0 1204.1666666666667 1208.0Q1163.1666666666667 1225.0 1143.6666666666667 1253.5Q1124.1666666666667 1282.0 1124.1666666666667 1318.0Q1124.1666666666667 1359.0 1147.6666666666667 1384.0Q1171.1666666666667 1409.0 1209.6666666666667 1423.0Q1248.1666666666667 1437.0 1294.1666666666667 1448.0Q1340.1666666666667 1459.0 1385.6666666666667 1472.0Q1431.1666666666667 1485.0 1469.6666666666667 1505.5Q1508.1666666666667 1526.0 1531.6666666666667 1560.0Q1555.1666666666667 1594.0 1555.1666666666667 1649.0Q1555.1666666666667 1700.0 1527.1666666666667 1743.5Q1499.1666666666667 1787.0 1441.6666666666667 1813.5Q1384.1666666666667 1840.0 1294.1666666666667 1840.0Z\"/><path class=\"hwm-l\" style=\"--i:9\" d=\"M2160.3333333333335 1834.0V1198.0H1914.3333333333335V1134.0H2480.3333333333335V1198.0H2234.3333333333335V1834.0Z\"/><path class=\"hwm-l\" style=\"--i:10\" d=\"M2769.5 1834.0 3089.5 1134.0H3162.5L3482.5 1834.0H3404.5L3110.5 1177.0H3140.5L2846.5 1834.0ZM2895.5 1647.0 2917.5 1587.0H3324.5L3346.5 1647.0Z\"/><path class=\"hwm-l\" style=\"--i:11\" d=\"M4017.666666666667 1834.0V1198.0H3771.666666666667V1134.0H4337.666666666667V1198.0H4091.666666666667V1834.0Z\"/><path class=\"hwm-l\" style=\"--i:12\" d=\"M4773.833333333334 1834.0V1134.0H5253.833333333334V1198.0H4847.833333333334V1770.0H5268.833333333334V1834.0ZM4839.833333333334 1510.0V1447.0H5209.833333333334V1510.0Z\"/><path class=\"hwm-l\" style=\"--i:13\" d=\"M5954.000000000001 1840.0Q5876.000000000001 1840.0 5804.500000000001 1814.5Q5733.000000000001 1789.0 5694.000000000001 1749.0L5723.000000000001 1692.0Q5760.000000000001 1728.0 5822.500000000001 1752.5Q5885.000000000001 1777.0 5954.000000000001 1777.0Q6020.000000000001 1777.0 6061.500000000001 1760.5Q6103.000000000001 1744.0 6122.500000000001 1716.0Q6142.000000000001 1688.0 6142.000000000001 1654.0Q6142.000000000001 1613.0 6118.500000000001 1588.0Q6095.000000000001 1563.0 6057.000000000001 1548.5Q6019.000000000001 1534.0 5973.000000000001 1523.0Q5927.000000000001 1512.0 5881.000000000001 1499.5Q5835.000000000001 1487.0 5796.500000000001 1466.0Q5758.000000000001 1445.0 5734.500000000001 1410.5Q5711.000000000001 1376.0 5711.000000000001 1320.0Q5711.000000000001 1268.0 5738.500000000001 1224.5Q5766.000000000001 1181.0 5823.000000000001 1154.5Q5880.000000000001 1128.0 5969.000000000001 1128.0Q6028.000000000001 1128.0 6086.000000000001 1144.5Q6144.000000000001 1161.0 6186.000000000001 1190.0L6161.000000000001 1249.0Q6116.000000000001 1219.0 6065.500000000001 1205.0Q6015.000000000001 1191.0 5968.000000000001 1191.0Q5905.000000000001 1191.0 5864.000000000001 1208.0Q5823.000000000001 1225.0 5803.500000000001 1253.5Q5784.000000000001 1282.0 5784.000000000001 1318.0Q5784.000000000001 1359.0 5807.500000000001 1384.0Q5831.000000000001 1409.0 5869.500000000001 1423.0Q5908.000000000001 1437.0 5954.000000000001 1448.0Q6000.000000000001 1459.0 6045.500000000001 1472.0Q6091.000000000001 1485.0 6129.500000000001 1505.5Q6168.000000000001 1526.0 6191.500000000001 1560.0Q6215.000000000001 1594.0 6215.000000000001 1649.0Q6215.000000000001 1700.0 6187.000000000001 1743.5Q6159.000000000001 1787.0 6101.500000000001 1813.5Q6044.000000000001 1840.0 5954.000000000001 1840.0Z\"/></g></svg>";
  f.parentNode.insertBefore(s,f);
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(rm||!('IntersectionObserver' in window)){s.classList.add('in');return;}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){s.classList.add('in');io.disconnect();}});},{threshold:.35});
  io.observe(s);
  var g=s.querySelector('g'),tk=false;
  function drift(){tk=false;var r=s.getBoundingClientRect(),h=innerHeight;if(r.bottom<0||r.top>h)return;var p=(h-r.top)/(h+r.height);s.style.setProperty('--d',((p-.5)*-3).toFixed(2)+'%');}
  addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(drift);}},{passive:true});drift();
})();
