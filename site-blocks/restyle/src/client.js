(function(){
  if(window.__rs)return;window.__rs=1;
  var d=document,de=d.documentElement;
  function panel(){return d.getElementById('hx-panel')}
  function set(open){var p=panel(),b=d.querySelector('.hx-menu');if(!p)return;p.hidden=!open;if(b)b.setAttribute('aria-expanded',open?'true':'false');de.classList.toggle('hx-open',open);}
  // recently sold nearby: area chips, then town chips for that area (21 Dec 2026)
  function rsSold(sec,tab){
    var town=tab.closest('.hx-sold-towns')?tab.getAttribute('data-town'):'',area=tab.getAttribute('data-area')||'',tw=sec.querySelector('.hx-sold-towns');
    [].forEach.call(sec.querySelectorAll('.hx-sold-tabs button'),function(b){var on=(b.getAttribute('data-area')||'')===area;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
    if(tw){tw.hidden=!area;[].forEach.call(tw.querySelectorAll('button'),function(b){b.hidden=b.getAttribute('data-area')!==area;var on=b.getAttribute('data-town')===town;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});}
    [].forEach.call(sec.querySelectorAll('.hx-sold-card'),function(c){c.hidden=town?c.getAttribute('data-town')!==town:area?(c.getAttribute('data-area')!==area||!c.hasAttribute('data-atop')):!c.hasAttribute('data-top');});
  }
  window.__rsSold=rsSold;
  d.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    if(t.closest('.hx-menu')){var p=panel();set(!!(p&&p.hidden));return;}
    var pn=panel();if(pn&&!pn.hidden&&!t.closest('#hx-panel'))set(false);
    var tab=t.closest('.hx-sold-tabs button,.hx-sold-towns button');
    if(tab){rsSold(tab.closest('.hx-sold'),tab);return;}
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

/* computer header dropdowns (21 Dec 2026; photo card swap made reliable 21 Dec 12:25) */
(function(){
var nav=document.querySelector('.hx-words.nv');if(!nav)return;
var t=null;
function U(id){return 'https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&w=640'+(id=='1725379448168-e33c5e09d47e'?'':'&h=760')+'&q=70';}
function txt(f,q){var e=f.querySelector(q);return e?e.textContent:'';}
function setd(f){var i=f.querySelector('img');f.__d={src:i?i.getAttribute('src'):'',k:txt(f,'small'),t:txt(f,'strong'),b:txt(f,'b'),h:f.getAttribute('href'),key:'def'};}
function ofl(l){return {src:U(l.dataset.img),k:l.dataset.k||'',t:l.dataset.t||'',b:l.dataset.b?l.dataset.b+' \u2192':null,h:l.getAttribute('href'),key:l.dataset.img+'|'+(l.dataset.t||'')};}
function show(f,d,quick){
  if(!f||!d||!d.src||f.dataset.cur===d.key)return;
  f.dataset.cur=d.key;var tok=(f.__tok||0)+1;f.__tok=tok;
  function words(){if(f.__tok!==tok)return;f.querySelector('small').textContent=d.k;f.querySelector('strong').textContent=d.t;if(d.b&&f.querySelector('b'))f.querySelector('b').textContent=d.b;f.setAttribute('href',d.h);f.classList.remove('sw');}
  if(quick){words();}else{f.classList.add('sw');setTimeout(words,150);}
  var n=new Image(),done=false;n.alt='';n.style.opacity='0';
  function go(){
    if(done)return;done=true;
    if(f.__tok!==tok){n.remove();return;}
    requestAnimationFrame(function(){requestAnimationFrame(function(){
      if(f.__tok!==tok){n.remove();return;}
      n.style.opacity='1';
      setTimeout(function(){if(f.__tok!==tok)return;[].forEach.call(f.querySelectorAll('img'),function(x){if(x!==n)x.remove();});},380);
    });});
  }
  n.onload=go;n.onerror=go;n.src=d.src;
  f.insertBefore(n,f.querySelector('span'));
  if(n.complete)go();else if(n.decode)n.decode().then(go,function(){});
  setTimeout(go,900);
}
function open(i){[].forEach.call(nav.children,function(c){c.classList.toggle('on',c===i);});}
[].forEach.call(nav.children,function(it){
  var f=it.querySelector('.nv-f'),back=null;
  if(f){setd(f);f.dataset.cur='def';f.__show=show;}
  function reset(){clearTimeout(back);if(f)show(f,f.__d,true);}
  it.addEventListener('mouseenter',function(){clearTimeout(t);if(!it.classList.contains('on'))reset();open(it);});
  it.addEventListener('mouseleave',function(){t=setTimeout(function(){it.classList.remove('on');reset();},180);});
  it.querySelector('.nv-h').addEventListener('focus',function(){open(it);});
  if(!f)return;
  f.addEventListener('mouseenter',function(){clearTimeout(back);});
  [].forEach.call(it.querySelectorAll('.nv-l'),function(l){
    function on(){clearTimeout(back);if(l.dataset.img)show(f,ofl(l));}
    l.addEventListener('mouseenter',on);l.addEventListener('focus',on);
    l.addEventListener('mouseleave',function(){clearTimeout(back);back=setTimeout(function(){show(f,f.__d);},160);});
  });
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')open(null);});
})();
/* recently sold nearby: show the visitor's nearest town first (thanby 21 Dec 2026) */
(function(){
  var sec=document.getElementById('recently-sold-nearby');if(!sec||!window.fetch)return;
  fetch('/rs-near.json',{credentials:'omit'}).then(function(r){return r.ok?r.json():{};}).then(function(j){
    var t=j&&j.town;if(!t)return;
    var b=sec.querySelector('.hx-sold-towns button[data-town="'+t.replace(/"/g,'')+'"]');if(!b||!window.__rsSold)return;
    var on=sec.querySelector('.hx-sold-tabs button.on');if(on&&on.getAttribute('data-area'))return;
    window.__rsSold(sec,b);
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
        if(i===0){var f=p.querySelector('.nv-f');if(f.__d){f.__d.h=e.h;f.__d.k=k;f.__d.t=e.t;}if(!f.dataset.cur||f.dataset.cur==='def'){f.setAttribute('href',e.h);f.querySelector('small').textContent=k;f.querySelector('strong').textContent=e.t;}}
      });
    }).catch(function(){});
  }
  var it=p.parentNode;it.addEventListener('mouseenter',fill);it.addEventListener('focusin',fill);
})();
/* tricky sale list: photo card follows the hovered situation (21 Dec 2026) */
(function(){
  var s=document.querySelector('.tk2');if(!s)return;
  var c=s.querySelector('.tk-card'),ls=s.querySelectorAll('li a');if(!c)return;
  [].forEach.call(ls,function(l,i){
    {var im=new Image();im.src='https://images.unsplash.com/photo-'+l.dataset.img+'?auto=format&fit=crop&w=720&h=480&q=70';}
    function go(){
      [].forEach.call(ls,function(x){x.classList.toggle('on',x===l);});
      if(c.getAttribute('href')===l.getAttribute('href'))return;
      var imgs=c.querySelectorAll('img'),last=imgs[imgs.length-1],n=new Image(),done=false,tok=(c._tk=(c._tk||0)+1);n.alt='';n.style.opacity='0';
      function show(){if(done)return;done=true;setTimeout(function(){n.style.opacity='1';setTimeout(function(){if(c._tk!==tok)return;[].forEach.call(c.querySelectorAll('img'),function(x){if(x!==n)x.remove();});},450);},30);}
      n.onload=show;n.onerror=show;
      n.src='https://images.unsplash.com/photo-'+l.dataset.img+'?auto=format&fit=crop&w=720&h=480&q=70';
      c.insertBefore(n,last.nextSibling);c.classList.add('sw');c.setAttribute('href',l.getAttribute('href'));
      setTimeout(function(){c.querySelector('small').textContent=l.querySelector('.tk-n').textContent;c.querySelector('strong').textContent=l.dataset.t;c.classList.remove('sw');},180);
      if(n.complete)show();else if(n.decode)n.decode().then(show,function(){});setTimeout(show,900);
    }
    l.addEventListener('mouseenter',go);l.addEventListener('focus',go);
  });
  ls[0].classList.add('on');
})();
/* hero video: pause for reduced motion, retry play when it comes into view */
(function(){var v=document.querySelector('video.hx-hero-vid');if(!v)return;if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){try{v.pause();v.removeAttribute('autoplay');}catch(e){}return;}v.muted=true;var p=function(){var r=v.play();if(r&&r.catch)r.catch(function(){});};if(v.readyState>=2)p();else v.addEventListener('canplay',p,{once:true});document.addEventListener('visibilitychange',function(){if(!document.hidden)p();});})();
