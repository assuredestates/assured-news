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
  d.addEventListener('keydown',function(e){if(e.key==='Escape')set(false);});
  function sc(){var h=d.getElementById('hx-hdr');if(h&&!h.classList.contains('hx-inner'))h.classList.toggle('hx-solid',window.scrollY>Math.max(200,window.innerHeight-90));}
  window.addEventListener('scroll',sc,{passive:true});sc();
})();
