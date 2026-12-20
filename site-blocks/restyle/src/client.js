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
