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
