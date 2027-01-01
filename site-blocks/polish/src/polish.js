(function(){
  /* Polish v2: on phones the link list above the footer folds into tap-to-open rows. One click handler on the
     page (so it still works if another script copies the list), and the rows are added whenever the list shows up. */
  var D=document, W=window;
  if(!W.matchMedia)return;
  var mq=W.matchMedia('(max-width:700px)');
  function band(){return D.querySelector('.gl-band');}
  function build(){
    var b=band(); if(!b)return;
    [].slice.call(b.querySelectorAll('.gl-bin>div')).forEach(function(c,i){
      var h=c.querySelector('h2'), u=c.querySelector('ul');
      if(!h||!u||h.querySelector('.po2-glb'))return;
      if(!u.id)u.id='po2-gl-'+i;
      var t=D.createElement('button');
      t.type='button'; t.className='po2-glb';
      t.setAttribute('aria-expanded',c.classList.contains('po2-open')?'true':'false'); t.setAttribute('aria-controls',u.id);
      while(h.firstChild)t.appendChild(h.firstChild);
      h.appendChild(t);
    });
    b.classList.add('po2-fold');
  }
  function unbuild(){
    var b=band(); if(!b)return;
    [].slice.call(b.querySelectorAll('.po2-glb')).forEach(function(t){var h=t.parentNode;while(t.firstChild)h.insertBefore(t.firstChild,t);h.removeChild(t);});
    [].slice.call(b.querySelectorAll('.po2-open')).forEach(function(c){c.classList.remove('po2-open');});
    b.classList.remove('po2-fold');
  }
  function set(){ if(mq.matches)build(); else unbuild(); }
  if(!D.__po2gl){
    D.__po2gl=1;
    D.addEventListener('click',function(e){
      var t=e.target&&e.target.closest&&e.target.closest('.gl-band .po2-glb'); if(!t)return;
      var c=t.closest('.gl-bin>div'); if(!c)return;
      var o=c.classList.toggle('po2-open'); t.setAttribute('aria-expanded',o?'true':'false');
    });
    if(mq.addEventListener)mq.addEventListener('change',set); else if(mq.addListener)mq.addListener(set);
  }
  set();
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',set);
  W.addEventListener('load',set);
  setTimeout(set,1500); setTimeout(set,4000);
})();
(function(){
  /* Polish v2, smoother scrolling:
     1. Fade-ins start a little before a section scrolls onto the screen, so it is already there when you reach it.
     2. The hero video only plays while it is on screen (it is paused again when you scroll back up past it). */
  var D=document, W=window;
  if(!('IntersectionObserver' in W))return;
  function early(){
    var els=D.querySelectorAll('.hx-rv:not(.hx-in-v)'); if(!els.length)return;
    if(!W.__po2io)W.__po2io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;if(W.__po2fast&&W.__po2fast()){t.style.transition='none';setTimeout(function(){t.style.transition='';},80);}t.classList.add('hx-in-v');W.__po2io.unobserve(t);}});},{rootMargin:W.__po2m?'0px 0px 0px 0px':'0px 0px 35% 0px'});
    [].forEach.call(els,function(x){W.__po2io.observe(x);});
  }
  function vid(){
    var v=D.querySelector('video.hx-hero-vid'); if(!v||v.__po2)return; v.__po2=1;
    new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){ if(v.__po2p){ v.__po2p=0; var p=v.play(); if(p&&p.catch)p.catch(function(){}); } }
      else if(!v.paused){ v.__po2p=1; v.pause(); }
    });},{threshold:0}).observe(v);
  }
  function go(){early();vid();}
  go();
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',go);
  W.addEventListener('load',go);
})();
/* Homepage: the three boxes on the photo fade out slowly as they scroll up towards the header, and fade back in on
   the way down. Scroll-linked, one frame at a time, opacity and a 12px drift only; nothing
   moves for people who ask for reduced motion. Positions are measured on load and resize, not on every frame. */
(function () {
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  if ((mq && mq.matches) || !document.querySelectorAll) return;
  var doors = [], tops = [], last = [], hdr = 0, vh = 0, busy = false;
  function docTop(el) { var t = 0; while (el) { t += el.offsetTop || 0; el = el.offsetParent; } return t; }
  function measure() {
    doors = Array.prototype.slice.call(document.querySelectorAll('.hx-home .hx-doors > .hx-door'));
    tops = doors.map(docTop);
    var h = document.querySelector('.hx-hdr');
    hdr = h ? Math.max(0, h.getBoundingClientRect().bottom) : 0;
    vh = window.innerHeight || 800;
  }
  function frame() {
    busy = false;
    var y = window.pageYOffset || 0;
    for (var i = 0; i < doors.length; i++) {
      var top = tops[i] - y, end = hdr + 4, start = Math.min(vh * 0.42, tops[i] - 6);
      var f = start <= end ? 1 : (top - end) / (start - end);
      f = Math.round((f < 0 ? 0 : f > 1 ? 1 : f) * 100) / 100;
      if (f !== last[i]) {
        last[i] = f; doors[i].style.setProperty('--po2f', String(f));
        if (f < 0.05) doors[i].classList.add('po2-gone'); else doors[i].classList.remove('po2-gone');
      }
    }
  }
  function soon() { if (!busy) { busy = true; requestAnimationFrame(frame); } }
  measure();
  if (!doors.length) return;
  frame();
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', function () { measure(); soon(); }, { passive: true });
  addEventListener('load', function () { measure(); soon(); });
})();
