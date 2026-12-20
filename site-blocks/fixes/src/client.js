(function(){
  // Runs in the visitor's browser on every page. Must never contain a closing script tag. Listeners sit on the
  // document, because five pages rebuild themselves after loading and the document outlives that.
  var W=window,D=document;
  if(W.__fx)return;W.__fx=1;
  function ready(f){if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',f);else f();}
  function later(f){setTimeout(f,0);}
  var path=location.pathname.length>1?location.pathname.replace(/\/+$/,''):'/';

  // The styles for these fixes are in the head. Five pages rebuild themselves from a template that does not have
  // them, so they are put back whenever the page's root element is replaced.
  var CSS=(D.getElementById('fx-css')||{}).textContent||'';
  function css(){
    if(!CSS||!D.head||D.getElementById('fx-css'))return;
    var s=D.createElement('style');s.id='fx-css';s.textContent=CSS;D.head.appendChild(s);
  }
  try{new MutationObserver(css).observe(D,{childList:true});}catch(x){}

  // 1. Menu. The site's own script marks the page as "menu open" on the root element it saw when it started. On the
  // pages that rebuild themselves that element is gone, so the mark is repeated on the current one.
  function menu(){var p=D.getElementById('hx-panel');if(p)D.documentElement.classList.toggle('hx-open',!p.hidden);}
  D.addEventListener('keydown',function(e){if(e.key==='Escape')later(menu);});

  // 6. Calculators. With the price box empty the sums made no sense (a minus figure, a 440% yield), so the result
  // panel says what to enter instead.
  var ONE='Enter a price to see the figures.',TWO='Enter both prices to see the figures.',RENT='Enter a price and a monthly rent to see the figures.';
  var CX=[['selling-costs',['sc-p'],ONE],['stamp-duty',['sd-p'],ONE],['auction-or-agency',['av-pm','av-pa'],TWO],['auction-buying-costs',['ab-p'],ONE],['rental-yield',['ry-p','ry-r'],RENT]];
  var GC={sell:[['gc-p'],ONE],route:[['gc-pm','gc-pa'],TWO],sdlt:[['gc-p'],ONE],abuy:[['gc-p'],ONE],'yield':[['gc-p','gc-r'],RENT]};
  function amount(el){if(!el)return 1;var v=parseFloat(String(el.value).replace(/[^0-9.]/g,''));return isFinite(v)&&v>0?v:0;}
  function filled(ids){for(var i=0;i!==ids.length;i++)if(!amount(D.getElementById(ids[i])))return false;return true;}
  function blank(panel,on,msg){
    if(!panel)return;
    var n=panel.querySelector('.fx-hint');
    if(on&&!n){n=D.createElement('p');n.className='fx-hint';n.textContent=msg;panel.insertBefore(n,panel.firstChild);}
    if(panel.classList.contains('fx-blank')!==on)panel.classList.toggle('fx-blank',on);
  }
  function calcs(){
    var i,box,g,inp,sec;
    for(i=0;i!==CX.length;i++){box=D.getElementById(CX[i][0]);if(box&&box.classList.contains('cx'))blank(box.querySelector('.cx-r'),!filled(CX[i][1]),CX[i][2]);}
    box=D.getElementById('gc');g=box&&GC[box.getAttribute('data-k')];
    if(g)blank(box.querySelector('.gc-r'),!filled(g[0]),g[1]);
    inp=D.querySelector('input[aria-label="Expected sale price in pounds"],input[aria-label="Price in pounds"]');
    sec=inp&&inp.closest?inp.closest('section'):null;
    if(sec&&sec.classList.contains('fx-blank2')===!!amount(inp))sec.classList.toggle('fx-blank2',!amount(inp));
  }
  D.addEventListener('input',function(){later(calcs);});
  // "250k" or "1.2m" typed into a calculator: written out in full when the visitor leaves the box.
  D.addEventListener('change',function(e){
    var t=e.target;if(!t||t.tagName!=='INPUT'||t.type!=='text'||!t.closest)return;
    if(!t.closest('.cx,.gc')&&!/in pounds$/.test(t.getAttribute('aria-label')||''))return;
    var m=/^\s*\u00a3?\s*(\d+(?:\.\d+)?)\s*([kKmM])\s*$/.exec(t.value);if(!m)return;
    var v=Math.round(parseFloat(m[1])*(/k/i.test(m[2])?1e3:1e6)).toLocaleString('en-GB');
    try{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(t,v);}catch(x){t.value=v;}
    t.dispatchEvent(new Event('input',{bubbles:true}));
  },true);

  D.addEventListener('click',function(e){
    css();later(menu);later(calcs);
    var t=e.target;if(!t||!t.closest||!VIEW)return;
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=t.closest('main.cs .cs-gal a[href*="/sold-media/"]'),i=-1;
    if(a)i=VIEW.find(a.getAttribute('href'));
    else if(t.closest('main.cs .cs-hero')&&!t.closest('a'))i=VIEW.find((D.querySelector('main.cs .cs-hero img')||{getAttribute:function(){return ''}}).getAttribute('src'));
    else if(t.closest('main.cs .cs-plan figure'))i=VIEW.find((D.querySelector('main.cs .cs-plan figure img')||{getAttribute:function(){return ''}}).getAttribute('src'));
    if(i>-1&&VIEW.open(i))e.preventDefault();
  });

  D.addEventListener('submit',function(e){
    var f=e.target;if(!f||!f.matches)return;
    // 2. Homepage postcode box: the price guide picks the postcode up from here.
    if(f.matches('form.hx-bar[action="/price-guide"]')){
      var b=f.querySelector('input[name=pc]'),pc=b?b.value.trim():'';
      try{if(pc)sessionStorage.setItem('aePgPostcode',pc);e.preventDefault();location.href='/price-guide';}catch(x){}
      return;
    }
    // 7. Instant valuation: "ST44DT" becomes "ST4 4DT" before it is shown and sent.
    if(f.id==='iv-1'){
      var p=D.getElementById('iv-pc'),c=p?p.value.toUpperCase().replace(/[^A-Z0-9]/g,''):'';
      if(/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(c))p.value=c.slice(0,-3)+' '+c.slice(-3);
      return;
    }
    // 7. /register and /instruct: a phone number needs at least ten digits, as on the site's other forms.
    if(f.matches('form.rg-form,#bj-instruct')){
      var t=f.querySelector('input[name=phone]');if(!t)return;
      var raw=t.value.trim(),n=raw.replace(/\D/g,'').length;
      if(raw&&(n<10||n>15)){
        e.preventDefault();e.stopImmediatePropagation();
        var w=t.closest('.rg-f,.bj-ff'),m=w&&w.querySelector('.rg-err,em');
        if(w)w.classList.add('bad');
        if(m)m.textContent='Please enter a full phone number, including the area code.';
        t.setAttribute('aria-invalid','true');t.focus();
      }else t.removeAttribute('aria-invalid');
    }
  },true);

  // 4. Links inside sentences: underlined where the link has no underline and its colour is too close to the words
  // around it to tell apart (less than 3 to 1, the accessibility guideline's line).
  function lum(c){
    var m=/rgba?\(([^)]+)\)/.exec(c||'');if(!m)return null;
    var p=m[1].split(/[,\s\/]+/).map(parseFloat);if(p.length>3&&p[3]===0)return null;
    function f(x){x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);}
    return .2126*f(p[0])+.7152*f(p[1])+.0722*f(p[2]);
  }
  function links(){
    var as=D.querySelectorAll('main a[href]'),i,a,par,cs,ps,l1,l2;
    for(i=0;i!==as.length;i++){
      a=as[i];par=a.parentNode;
      if(!par||!/^(P|LI|SMALL|TD|DD|SPAN|EM|STRONG|B|I)$/.test(par.tagName)||a.classList.contains('fx-u')||a.querySelector('img,svg'))continue;
      if(par.textContent.replace(/\s+/g,' ').trim().length-a.textContent.replace(/\s+/g,' ').trim().length<3)continue;
      cs=getComputedStyle(a);ps=getComputedStyle(par);
      if(cs.display!=='inline'||String(cs.textDecorationLine||cs.textDecoration).indexOf('underline')>-1||parseFloat(cs.borderBottomWidth)>0)continue;
      if(cs.fontWeight!==ps.fontWeight||cs.fontStyle!==ps.fontStyle)continue;
      l1=lum(cs.color);l2=lum(ps.color);if(l1==null||l2==null)continue;
      if((Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)<3)a.classList.add('fx-u');
    }
  }

  // 9. Sold pages: photos and the floorplan open in a viewer on the page (arrows, swipe, tap to zoom) instead of as a
  // bare picture file. Without dialog support the links keep opening the picture as before.
  var VIEW=null;
  function viewer(){
    var root=D.querySelector('main.cs');if(!root||!W.HTMLDialogElement||!D.createElement('dialog').showModal)return;
    var items=[],seen={},dlg=null,img,num,cap,stage,at=0,pushed=false,x0=null,y0=0;
    [].forEach.call(root.querySelectorAll('.cs-gal a[href*="/sold-media/"]'),function(a){var u=a.getAttribute('href'),im=a.querySelector('img');if(seen[u])return;seen[u]=1;items.push({u:u,alt:im?im.alt:''});});
    var plan=root.querySelector('.cs-plan figure img'),hero=root.querySelector('.cs-hero img');
    if(plan&&plan.getAttribute('src')){items.push({u:plan.getAttribute('src'),alt:plan.alt||'Floorplan',plan:1});plan.tabIndex=0;plan.setAttribute('role','button');plan.classList.add('fx-zoom');
      plan.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();VIEW.open(VIEW.find(plan.getAttribute('src')));}});}
    if(!items.length)return;
    if(hero)hero.classList.add('fx-zoom');
    function svg(d){return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';}
    function build(){
      dlg=D.createElement('dialog');dlg.className='fx-lb'+(items.length===1?' fx-one':'');dlg.setAttribute('aria-label','Photos');
      dlg.innerHTML='<div class="fx-lb-bar"><span class="fx-lb-n" aria-live="polite"></span><button type="button" class="fx-lb-x" aria-label="Close">'+svg('M5 5l14 14M19 5L5 19')+'</button></div>'
        +'<div class="fx-lb-stage"><img alt=""></div><button type="button" class="fx-lb-prev" aria-label="Previous photo">'+svg('M15 4l-8 8 8 8')+'</button><button type="button" class="fx-lb-next" aria-label="Next photo">'+svg('M9 4l8 8-8 8')+'</button><p class="fx-lb-cap"></p>';
      D.body.appendChild(dlg);
      img=dlg.querySelector('img');num=dlg.querySelector('.fx-lb-n');cap=dlg.querySelector('.fx-lb-cap');stage=dlg.querySelector('.fx-lb-stage');
      img.addEventListener('load',function(){img.classList.remove('fx-ld');can();});
      img.addEventListener('error',function(){img.classList.remove('fx-ld');});
      dlg.addEventListener('click',function(e){
        var t=e.target;
        if(t.closest('.fx-lb-x'))return shut();
        if(t.closest('.fx-lb-prev'))return show(at-1);
        if(t.closest('.fx-lb-next'))return show(at+1);
        if(t===img)return zoom(e);
        if(t===stage||t===dlg)shut();
      });
      dlg.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();show(at-1);}else if(e.key==='ArrowRight'){e.preventDefault();show(at+1);}});
      dlg.addEventListener('close',function(){D.documentElement.classList.remove('fx-lock');dlg.classList.remove('fx-z');if(pushed){pushed=false;try{history.back();}catch(x){}}});
      stage.addEventListener('touchstart',function(e){if(e.touches.length===1&&!dlg.classList.contains('fx-z')){x0=e.touches[0].clientX;y0=e.touches[0].clientY;}else x0=null;},{passive:true});
      stage.addEventListener('touchend',function(e){if(x0==null)return;var c=e.changedTouches[0],dx=c.clientX-x0,dy=c.clientY-y0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)show(at+(dx<0?1:-1));},{passive:true});
      W.addEventListener('resize',can);
    }
    // A picture can be zoomed when it is shown clearly smaller than its real size.
    function can(){if(dlg&&!dlg.classList.contains('fx-z'))dlg.classList.toggle('fx-can',img.naturalWidth>img.clientWidth*1.2);}
    function zoom(e){
      if(dlg.classList.contains('fx-z')){dlg.classList.remove('fx-z');stage.scrollLeft=stage.scrollTop=0;can();return;}
      if(!dlg.classList.contains('fx-can'))return;
      var r=img.getBoundingClientRect(),fx=r.width?(e.clientX-r.left)/r.width:.5,fy=r.height?(e.clientY-r.top)/r.height:.5;
      dlg.classList.add('fx-z');
      stage.scrollLeft=Math.max(0,fx*img.offsetWidth-stage.clientWidth/2);stage.scrollTop=Math.max(0,fy*img.offsetHeight-stage.clientHeight/2);
    }
    function show(i){
      var n=items.length;at=(i%n+n)%n;var it=items[at];
      dlg.classList.remove('fx-z','fx-can');stage.scrollLeft=stage.scrollTop=0;
      if(img.getAttribute('src')!==it.u){img.classList.add('fx-ld');img.setAttribute('src',it.u);}
      img.alt=it.alt;cap.textContent=it.alt;num.textContent=(it.plan?'Floorplan, ':'')+(at+1)+' of '+n;
      if(n>1){new Image().src=items[(at+1)%n].u;}
      if(img.complete)can();
    }
    function shut(){if(dlg&&dlg.open)dlg.close();}
    VIEW={
      find:function(u){for(var i=0;i!==items.length;i++)if(items[i].u===u)return i;return -1;},
      open:function(i){
        try{
          if(!dlg)build();
          show(i);
          if(!dlg.open){dlg.showModal();D.documentElement.classList.add('fx-lock');try{history.pushState({fxLb:1},'');pushed=true;}catch(x){}}
          return true;
        }catch(x){return false;}
      }
    };
    // The phone's Back button closes the viewer instead of leaving the page.
    W.addEventListener('popstate',function(){if(dlg&&dlg.open&&pushed){pushed=false;dlg.close();}});
  }

  ready(function(){
    calcs();links();viewer();
    // 2. The price guide also accepts a postcode in its address (the homepage box without scripts, or an old link).
    if(path==='/price-guide'){
      var m=/[?&]pc=([^&#]*)/.exec(location.search),v='';
      try{v=m?decodeURIComponent(m[1].replace(/\+/g,' ')).trim():'';}catch(x){}
      var box=D.querySelector('.eg-box[data-eg=pg]'),inp=box&&box.querySelector('input'),fm=box&&box.querySelector('form');
      if(v&&inp&&fm&&!inp.value){inp.value=v.toUpperCase().slice(0,8);fm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));}
      if(m){try{history.replaceState(history.state,'',location.pathname+location.hash);}catch(x){}}
    }
  });
  W.addEventListener('load',function(){setTimeout(function(){links();calcs();},1200);});
})();
