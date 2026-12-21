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


  // 20. Picture pages, second round. The photo tops, steps and sold homes of the local auction pages, About and the
  // guides are already in the page when it arrives. Here the lists further down become tiles, the long table folds
  // away and the questions open on a tap. Fees and Sell build themselves in the browser, so their new parts are
  // made here too, from the page's own words.
  var PXCSS=(D.getElementById('px-css')||{}).textContent||'',PXSTRIP=(D.getElementById('px-strip')||{}).innerHTML||'';
  var PXB=path==='/fees'||path==='/sell',pxEnd=0,pxN=0;
  function pxCss(){
    if(!PXB||!PXCSS||!D.head)return;
    if(!D.getElementById('px-css')){var s=D.createElement('style');s.id='px-css';s.textContent=PXCSS;D.head.appendChild(s);}
    var h=D.documentElement;h.classList.add('px2-'+path.slice(1));
    if(pxEnd&&Date.now()<pxEnd&&!D.querySelector('.ae-page .px-hero,.ae-page .px-sellhero'))h.classList.add('px2-wait');
  }
  function pxShow(){pxEnd=0;D.documentElement.classList.remove('px2-wait');}
  function pxOff(e){if(e.getAttribute('data-px-off'))return;e.setAttribute('data-px-off','1');e.style.setProperty('display','none','important');}
  function pxEl(html){var t=D.createElement('template');t.innerHTML=html;return t.content.firstElementChild;}
  function pxIco(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';}
  var PI={house:'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',camera:'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
    doc:'M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-5',key:'M14 9a5 5 0 11-10 0 5 5 0 0110 0zM12.5 12.5L21 21M17 17l2-2M19.5 19.5l1.5-1.5',tag:'M3 12V4h8l10 10-8 8zM7.5 8h.01',
    shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',shop:'M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6',layers:'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
    pin:'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',gavel:'M13 4l7 7M9 8l7 7M11 6l-6 6 3 3 6-6M14.5 13.5L21 20M3 21h9',clock:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
    tool:'M14 6a4 4 0 005 5l-9 9-3-3 9-9a4 4 0 01-2-2zM5 19l-1 1',people:'M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5',scale:'M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',
    chart:'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6'};
  var PIC=[PI.house,PI.camera,PI.eye,PI.gavel,PI.doc,PI.key,PI.shield,PI.tag];
  function pxKids(e,tag){return [].filter.call(e.children,function(c){return c.tagName===tag;});}
  // a list becomes tiles: "<b>Title.</b> rest" or a plain line
  function pxTiles(ul,icons,cls){
    var lis=pxKids(ul,'LI'),h='';
    lis.forEach(function(li,i){var b=li.firstElementChild,d=pxIco(icons[i%icons.length]);
      if(b&&b.tagName==='B'&&!(li.firstChild.nodeType===3&&li.firstChild.textContent.trim())){h+='<li>'+d+'<b>'+b.textContent.replace(/[.:]$/,'')+'</b><span>'+li.innerHTML.replace(b.outerHTML,'').trim()+'</span></li>';}
      else h+='<li>'+d+'<span>'+li.innerHTML+'</span></li>';});
    var n=pxEl('<ul class="px-tiles '+cls+'">'+h+'</ul>');ul.parentNode.replaceChild(n,ul);return n;
  }
  function pxFold(text,q,open){var f=pxEl('<details class="px-fold'+(q?' px-q':'')+'"><summary></summary><div></div></details>');f.firstChild.textContent=text;if(open)f.open=true;return f;}
  function pxPlain(ul,max){var lis=pxKids(ul,'LI');return lis.length>=2&&lis.length<=max&&lis.every(function(li){return li.textContent.length<300&&!li.querySelector('ul,ol,table,img');});}
  function pxArticle(){
    var hero=D.querySelector('main>.px-hero.px-k-art'),art=hero&&D.querySelector('main .layout>article');
    if(!art||art.getAttribute('data-px'))return;art.setAttribute('data-px','1');
    if(hero.classList.contains('px-k-auc')){
      var u=art.querySelector('ul.aap-ul');if(u&&pxPlain(u,8))pxTiles(u,[PI.tool,PI.people,PI.doc,PI.shop,PI.shield],'px-two');
      var ck=art.querySelector('ul.bj-ck');if(ck&&pxPlain(ck,8))pxTiles(ck,[PI.layers,PI.people,PI.pin,PI.doc,PI.scale],'px-two');
      var tb=art.querySelector('table.bj-tb');
      if(tb){var f=pxFold('See the price table'),src=tb.nextElementSibling;tb.parentNode.replaceChild(f,tb);f.lastChild.appendChild(tb);if(src&&src.classList.contains('bj-src'))f.lastChild.appendChild(src);}
      [].forEach.call(art.querySelectorAll('.bj-q'),function(q,i){var h=q.querySelector('h3');if(!h)return;var d=pxFold(h.textContent,1,i===0);q.removeChild(h);while(q.firstChild)d.lastChild.appendChild(q.firstChild);q.parentNode.replaceChild(d,q);});
    }else{
      var prose=art.querySelector('.prose');if(!prose)return;
      var gd=hero.classList.contains('px-k-gd'),n=0;
      pxKids(prose,'H2').forEach(function(h){var u=h.nextElementSibling;while(u&&u.tagName==='P')u=u.nextElementSibling;
        if(!u||(u.tagName!=='UL'&&u.tagName!=='OL')||!pxPlain(u,6))return;n++;
        if(gd){h.classList.add('px-stage');h.insertAdjacentHTML('afterbegin','<span class="px-num">'+n+'</span>');}
        pxTiles(u,PIC.slice(((n-1)*2)%6).concat(PIC),'px-two');});
    }
  }
  function pxBand(h2,p,id,grey){return pxEl('<section'+(grey?' class="px-grey"':'')+(id?' id="'+id+'"':'')+'><div class="px-band"><div class="px-head"><div><h2>'+h2+'</h2>'+(p?'<p>'+p+'</p>':'')+'</div></div></div></section>');}
  function pxHas(s,re){var h=s.querySelector('h2');return !!h&&re.test(h.textContent);}
  function pxSecs(page){return [].filter.call(page.children,function(c){return c.tagName==='SECTION'&&c.hasAttribute('data-dc-tpl');});}
  // the new bands run the full width of the window, whatever column the page sits in
  function pxBleed(){
    var cw=D.documentElement.clientWidth;
    [].forEach.call(D.querySelectorAll('.ae-page>.px-hero,.ae-page>section.px-b,.ae-page>.px-sellhero'),function(e){
      e.style.marginLeft=e.style.marginRight='0';
      var r=e.getBoundingClientRect(),l=r.left,rt=cw-r.right;
      if(e.classList.contains('px-sellhero')){if(!e.getAttribute('data-px-pad')){var cs=getComputedStyle(e);e.setAttribute('data-px-pad',parseFloat(cs.paddingLeft)+','+parseFloat(cs.paddingRight));}var pd=e.getAttribute('data-px-pad').split(',');e.style.setProperty('padding-left',(+pd[0]+l)+'px','important');e.style.setProperty('padding-right',(+pd[1]+rt)+'px','important');}
      e.style.marginLeft=-l+'px';e.style.marginRight=-rt+'px';});
  }
  function pxFees(page){
    var secs=pxSecs(page),top=secs[0],h1=top&&top.querySelector('h1'),lede=h1&&h1.nextElementSibling,grid=h1&&h1.parentElement.nextElementSibling;
    if(!h1||!lede||!grid||grid.children.length<2)return false;
    var calc=secs.filter(function(s){return pxHas(s,/Fee calculator/);})[0];if(calc)calc.id='px-calc';
    var hero=pxEl('<section class="px-hero px-k-fees"><img src="/ae-img/fees.jpg" alt="Calculator, notepad and house keys on a kitchen table" width="1280" height="720" style="object-position:50% 45%"><div class="px-hero-in"><p class="px-crumbs"><a href="/">Home</a><span>/</span>Fees</p><p class="px-kick">Fees</p><h1></h1><p class="px-lede"></p><div class="px-btns">'+
      (calc?'<a class="px-btn px-w" href="#px-calc">Work out your fee</a>':'')+'<a class="px-btn px-o" href="/sell#form">Get a free valuation</a></div><ul class="px-facts"><li>No sale, no fee</li><li>Nothing to pay upfront</li><li>12-week agreement</li></ul></div></section>');
    hero.querySelector('img').onerror=function(){this.remove();};
    hero.querySelector('h1').textContent=h1.textContent;hero.querySelector('.px-lede').textContent=lede.textContent;
    function card(k,n,t,lis,dark){return '<div class="px-fee'+(dark?' px-dark':'')+'"><p class="px-fee-k">'+k+'</p><p class="px-fee-n">'+n+'</p><p>'+t+'</p>'+(lis.length?'<ul>'+lis.map(function(l){return '<li>'+l+'</li>';}).join('')+'</ul>':'')+'</div>';}
    var out=[],bad=false;
    [].forEach.call(grid.children,function(c,i){
      var n=[].filter.call(c.querySelectorAll('div'),function(d){return /^\d+(\.\d+)?%$/.test(d.textContent.trim());})[0],ps=[].slice.call(c.querySelectorAll('p'));
      if(!n||!ps.length){bad=true;return;}
      out.push(card(ps[0].innerHTML,n.textContent.trim(),ps.slice(1).map(function(p){return p.innerHTML;}).join(' '),[].map.call(c.querySelectorAll('li'),function(l){return l.innerHTML;}),i===0));});
    if(bad||out.length<2)return false;
    var fees=pxEl('<section class="px-b"><div class="px-band px-tight"><div class="px-fees">'+out.join('')+'</div></div></section>');
    page.insertBefore(hero,page.firstChild);page.insertBefore(fees,hero.nextSibling);top.parentNode.removeChild(top);
    return true;
  }
  // Other scripts add the commercial card and rewrite the questions after the page is built, so these parts are
  // checked again whenever the page changes. Each one does nothing once it is done.
  function pxFeesMore(page){
    var fees=page.querySelector('.px-fees');if(!fees)return;
    var com=D.querySelector('#ae-com .ae-com-card');
    if(com&&com.querySelector('.ae-com-big')&&com.querySelector('.ae-com-k')&&com.querySelector('.ae-com-t')&&!fees.querySelector('.px-fee-com')){
      var c=pxEl('<div class="px-fee px-fee-com"><p class="px-fee-k">'+com.querySelector('.ae-com-k').innerHTML+'</p><p class="px-fee-n">'+com.querySelector('.ae-com-big').textContent+'</p><p>'+com.querySelector('.ae-com-t').innerHTML+'</p><ul>'+
        [].map.call(com.querySelectorAll('.ae-com-u li'),function(l){return '<li>'+l.innerHTML+'</li>';}).slice(0,3).join('')+'</ul></div>');
      fees.insertBefore(c,fees.children[1]||null);
    }
    [].forEach.call(page.querySelectorAll('figure.ae-hero-img'),function(f){pxOff(f);});
    [].forEach.call(page.querySelectorAll('a[href="/"]'),function(a){var e=a.parentElement;if(e&&!e.closest('.px-hero')&&/^Home\s*\/?\s*Our fees$/.test(e.textContent.trim()))pxOff(e);});
    var cmp=[].filter.call(page.querySelectorAll('h2'),function(h){return /How that compares/.test(h.textContent);})[0];
    if(cmp){var box=cmp.parentElement,f=pxFold('How that compares with other agents and auction houses'),kids=[].filter.call(box.children,function(c){return c!==cmp;});box.replaceChild(f,cmp);kids.forEach(function(c){f.lastChild.appendChild(c);});}
    var q=pxSecs(page).filter(function(s){return pxHas(s,/Fee questions/);})[0];
    // The questions are left to the page, which turns them into its own tap-to-open list.
    if(q){
      if(PXSTRIP&&!page.querySelector('.px-sold')){var s=pxEl(PXSTRIP);if(s){s.classList.add('px-b');q.parentNode.insertBefore(s,q);}}}
  }
  function pxSell(page){
    var secs=pxSecs(page),top=secs[0],h1=top&&top.querySelector('h1'),left=top&&top.firstElementChild;
    if(!h1||!left)return false;
    top.classList.add('px-sellhero');
    var bg=pxEl('<img class="px-sellbg" src="https://images.unsplash.com/photo-1771153607888-b144a86a2d8f?w=1400&amp;q=72&amp;auto=format&amp;fit=crop" alt="A church spire and red-brick houses above the river in Leamington Spa" width="1600" height="700">');
    bg.onerror=function(){this.remove();};top.insertBefore(bg,top.firstChild);
    h1.insertAdjacentHTML('beforebegin','<p class="px-kick">Sell your property</p>');
    var box=[].filter.call(left.children,function(d){return d.tagName==='DIV'&&/Step 1/.test(d.textContent)&&d.querySelector('h3');})[0],steps=box?[].slice.call(box.children):[],ic=[PI.house,PI.doc,PI.camera,PI.key,PI.gavel],at=top;
    if(steps.length>=2&&steps.length<=6&&steps.every(function(s){return s.querySelector('h3')&&s.firstElementChild;})){
      var sb=pxBand('What happens next','From your enquiry to the day the money reaches you.','px-how');sb.classList.add('px-b');
      sb.firstChild.appendChild(pxEl('<ol class="px-steps px-n'+steps.length+'">'+steps.map(function(s,i){var p=s.querySelector('p');return '<li>'+pxIco(ic[i%ic.length])+'<b>'+s.querySelector('h3').textContent+'</b><span><em>'+s.firstElementChild.textContent+'</em>'+(p?p.innerHTML:'')+'</span></li>';}).join('')+'</ol>'));
      top.parentNode.insertBefore(sb,top.nextSibling);pxOff(box);at=sb;
    }
    if(PXSTRIP){var s=pxEl(PXSTRIP);if(s){s.classList.add('px-b');at.parentNode.insertBefore(s,at.nextSibling);}}
    var sit=secs.filter(function(x){return pxHas(x,/particular situation/);})[0],as=sit?[].slice.call(sit.querySelectorAll('a')):[],si=[PI.doc,PI.clock,PI.scale,PI.people,PI.key];
    if(as.length>=3&&as.length<=6){var b=pxBand('Selling in a particular situation?','Plain guides for the cases that need more care.');b.classList.add('px-b');
      b.firstChild.appendChild(pxEl('<ul class="px-tiles px-five">'+as.map(function(a,i){return '<li><a class="px-t" href="'+a.getAttribute('href')+'">'+pxIco(si[i%si.length])+'<b>'+a.textContent+'</b></a></li>';}).join('')+'</ul>'));
      sit.parentNode.insertBefore(b,sit);pxOff(sit);}
    return true;
  }
  function pxBundled(){
    if(!PXB||!PXCSS)return;
    var page=D.querySelector('.ae-page');
    if(!page||!page.querySelector('h1'))return;
    if(!page.querySelector('.px-hero,.px-sellhero')){
      pxCss();
      try{if(path==='/fees')pxFees(page);else pxSell(page);}catch(x){}
      pxShow();
    }
    try{if(path==='/fees')pxFeesMore(page);var n=page.querySelectorAll('.px-b,.px-hero,.px-sellhero').length;if(n!==pxN){pxN=n;pxBleed();}}catch(x){}
  }
  if(PXB&&PXCSS){
    pxEnd=Date.now()+2500;pxCss();setTimeout(pxShow,2500);
    try{new MutationObserver(function(){pxCss();pxBundled();}).observe(D,{childList:true,subtree:true});}catch(x){pxShow();}
    W.addEventListener('resize',pxBleed);
  }

  // 21. Calculators. The photo top and the cards arrive with the page. Here each result gets a thin colour bar that
  // shows where the money goes: one colour for each row, the same row always the same colour, and a dot beside the
  // row says which is which. The bar is redrawn whenever the calculator changes its rows. On the single pages the
  // questions open on a tap. Sliders and the share button are switched on with CV_MORE (or ?try=1 to look first).
  var CV_MORE=true,CV_HOME=false,CVTRY=/[?&]try=1(&|$)/.test(location.search),CVON=path==='/calculators'||path.indexOf('/calculators/')===0||(path==='/'&&(CV_HOME||CVTRY));
  var CVC=['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#008a17'];
  var CVI={'stamp-duty':'M3 12V4h8l10 10-8 8zM7.5 8h.01','selling-costs':PI.house,'auction-or-agency':'M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z','auction-buying-costs':'M13 4l7 7M9 8l7 7M11 6l-6 6 3 3 6-6M14.5 13.5L21 20M3 21h9','rental-yield':'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6','mortgage':'M14 9a5 5 0 11-10 0 5 5 0 0110 0zM12.5 12.5L21 21M17 17l2-2M19.5 19.5l1.5-1.5'};
  function cvNum(t){var m=/£\s?([\d,]+(?:\.\d+)?)/.exec(t||'');return m?Number(m[1].replace(/,/g,'')):null;}
  function cvGbp(n){return '£'+Math.round(n).toLocaleString('en-GB');}
  function cvRows(ul){return [].map.call(ul.children,function(li){var sp=li.querySelector('span')||li,b=li.querySelector('b')||li;return {li:li,sp:sp,t:li.classList.contains('t'),label:(sp.textContent||'').trim(),v:cvNum(b.textContent)};});}
  function cvNot(re){return function(r){return r.filter(function(x){return !x.t&&!(re&&re.test(x.label));});};}
  var CVR={
    sd:{cap:'Tax by band',pick:cvNot()},
    sc:{cap:'What comes off the sale price',pick:cvNot(/^sale price/i)},
    ab:{cap:'What the purchase costs in total',pick:cvNot()},
    ry:{cap:"Where a year's rent goes",pick:function(r){var i=-1;r.forEach(function(x,k){if(i<0&&x.t)i=k;});return i<0?[]:[r[i]].concat(r.slice(1,i));}},
    mg:{cap:'What you repay in total',pick:function(r){return r.filter(function(x){return /^loan$|^interest/i.test(x.label);});}}
  };
  function cvBox(ul,cls,cap,extra){
    var host=ul.parentNode,box=host.querySelector('.cb[data-for="'+ul.id+'"]');
    if(!box){box=pxEl('<div class="cb'+cls+'" data-for="'+ul.id+'"><p class="cb-cap">'+cap+'</p>'+extra+'</div>');host.insertBefore(box,ul);}
    return box;
  }
  // Fills one bar with the parts given as [label, value, colour number]. The same element is kept for a part, so a change slides.
  function cvFill(bar,parts,whole,name){
    var vis=[],say=[];
    parts.forEach(function(p){
      var e=bar.querySelector('i[data-i="'+p[2]+'"]');
      if(!e){e=D.createElement('i');e.setAttribute('data-i',p[2]);e.tabIndex=0;e.style.background=CVC[p[2]%CVC.length];bar.appendChild(e);}
      if(p[1]>0){var f=p[1]/whole;e.style.display='';e.style.flex=Math.max(f,0.006).toFixed(4)+' 1 0';e.setAttribute('data-tip',p[0]+': '+cvGbp(p[1])+' ('+(100*f).toFixed(f<0.1?1:0)+'%)');vis.push(e);say.push(p[0]+' '+cvGbp(p[1]));}
      else e.style.display='none';
    });
    [].forEach.call(bar.children,function(e){if(!parts.some(function(p){return String(p[2])===e.getAttribute('data-i');}))e.style.display='none';});
    vis.forEach(function(e,k){e.style.borderRadius=(k===0?'4px':'0')+' '+(k===vis.length-1?'4px 4px':'0 0')+' '+(k===0?'4px':'0');});
    bar.setAttribute('aria-label',name+': '+say.join(', '));
  }
  function cvDraw(ul,rule){
    if(ul.parentNode&&ul.parentNode.querySelector('.gc-bar'))return;
    var box=cvBox(ul,'',rule.cap,'<div class="cb-bar" role="img"></div>'),rows=rule.pick(cvRows(ul)),whole=0,parts=[];
    [].forEach.call(ul.querySelectorAll('.cb-dot'),function(d){d.parentNode.removeChild(d);});
    rows.forEach(function(x,i){if(x.v==null)return;whole+=x.v;parts.push([x.label,x.v,i]);
      var d=D.createElement('i');d.className='cb-dot';d.style.background=CVC[i%CVC.length];if(!(x.v>0))d.style.opacity='.3';x.sp.insertBefore(d,x.sp.firstChild);});
    box.hidden=!(whole>0);if(whole>0)cvFill(box.querySelector('.cb-bar'),parts,whole,rule.cap);
  }
  // Auction or estate agency: one bar for each route on the same scale, costs only.
  function cvVs(ul){
    var box=cvBox(ul,' cb-vs','What each route costs you','<div class="cb-rowset"><div class="cb-row"><span>Open market</span><div class="cb-bar" role="img"></div><b></b></div><div class="cb-row"><span>Auction</span><div class="cb-bar" role="img"></div><b></b></div></div><ul class="cb-key"></ul>');
    var r=cvRows(ul),find=function(re){for(var i=0;i<r.length;i++)if(re.test(r[i].label))return r[i];return null;};
    var two=function(x){var a=[],re=/£\s?([\d,]+)/g,m,t=x?(x.li.querySelector('b')||x.li).textContent:'';while((m=re.exec(t)))a.push(Number(m[1].replace(/,/g,'')));return a.length>1?a:[a[0]||0,a[0]||0];};
    var fo=find(/open.?market fee|estate agen.*fee/i),fa=find(/auction fee/i),sol=find(/solicitor/i),kp=r.filter(function(x){return /^keeping the property/i.test(x.label);});
    var so=sol?two(sol):[0,0],ho=kp.length===2?[kp[0].v||0,kp[1].v||0]:two(find(/holding/i));
    var P=[['Our fee incl. VAT',fo?fo.v||0:0,fa?fa.v||0:0,1],['Solicitor',so[0],so[1],2],['Holding costs',ho[0],ho[1],3]];
    var tot=[0,1].map(function(k){return P.reduce(function(a,p){return a+p[k+1];},0);}),max=Math.max(tot[0],tot[1]);
    box.hidden=!(max>0);if(!(max>0))return;
    [].forEach.call(box.querySelectorAll('.cb-row'),function(row,k){var bar=row.querySelector('.cb-bar');bar.style.width=(100*tot[k]/max).toFixed(2)+'%';
      if(tot[k]>0)cvFill(bar,P.map(function(p){return [(k?'Auction':'Open market')+', '+p[0].toLowerCase(),p[k+1],p[3]];}),tot[k],k?'Auction':'Open market');
      row.querySelector('b').textContent=cvGbp(tot[k]);});
    box.querySelector('.cb-key').innerHTML=P.map(function(p){return p[1]+p[2]>0?'<li><i class="cb-dot" style="background:'+CVC[p[3]]+'"></i>'+p[0]+'</li>':'';}).join('');
  }
  function cvWatch(ul,fn){
    if(ul.getAttribute('data-cv'))return;ul.setAttribute('data-cv','1');
    var busy=false,go=function(){if(busy)return;busy=true;try{fn();}catch(x){}setTimeout(function(){busy=false;},0);};
    go();try{new MutationObserver(go).observe(ul,{childList:true,subtree:true,characterData:true});}catch(x){}
  }
  // A slider under a typed box. Both move together, and the calculator hears the change as if it had been typed.
  function cvRange(lab,unit,v){
    var L=lab.toLowerCase();
    if(unit==='£')return /price|bid/.test(L)?[25000,1000000,5000]:/mortgage|loan|deposit/.test(L)?[0,500000,1000]:/rent/.test(L)?[0,5000,25]:/holding|monthly cost|keeping/.test(L)?[0,3000,25]:[0,10000,50];
    if(/%/.test(unit))return /interest|rate/.test(L)?[0.5,12,0.1]:/deposit/.test(L)?[0,30,0.5]:/vat/i.test(unit)?[0.5,3,0.1]:/agent|manag/.test(L)?[0,20,0.5]:[0,100,1];
    if(/week/.test(unit))return [0,12,1];if(/month/.test(unit))return [1,18,1];if(/year/.test(unit))return [5,40,1];
    return null;
  }
  function cvSliders(root){
    if(root.querySelector('.gc-pv,.gc-ch'))return;
    [].forEach.call(root.querySelectorAll('.cx-f input[type=text],.gc-f input[type=text]'),function(inp){
      if(inp.getAttribute('data-cs'))return;inp.setAttribute('data-cs','1');
      var wrap=inp.parentNode,lab=inp.closest('label');if(!lab||!wrap||wrap===lab)return;
      var unit=(wrap.textContent||'').replace(/\s+/g,' ').trim(),name=(lab.firstChild&&lab.firstChild.nodeType===3?lab.firstChild.textContent:lab.textContent).trim();
      var val=function(){return Number(String(inp.value).replace(/[^\d.]/g,''))||0;},R=cvRange(name,unit.indexOf('£')>-1?'£':unit,val());
      if(!R)return;
      var r=D.createElement('input');r.type='range';r.className='cs';r.min=R[0];r.max=R[1];r.step=R[2];r.setAttribute('aria-label',name+' (slider)');
      var paint=function(){var v=Math.min(Math.max(val(),R[0]),R[1]);r.value=v;r.style.setProperty('--p',(100*(v-R[0])/(R[1]-R[0])).toFixed(1)+'%');};
      r.addEventListener('input',function(){var v=Number(r.value);inp.value=unit.indexOf('£')>-1?v.toLocaleString('en-GB'):String(Math.round(v*10)/10);
        r.style.setProperty('--p',(100*(v-R[0])/(R[1]-R[0])).toFixed(1)+'%');
        inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));});
      inp.addEventListener('input',function(e){if(e.isTrusted)paint();});
      wrap.parentNode.insertBefore(r,wrap.nextSibling);paint();
      if(CVNB){lab.classList.add('cs-l');wrap.classList.add('cs-v');var fit=function(){inp.style.setProperty('width',(String(inp.value).length+0.6)+'ch','important');};inp.addEventListener('input',fit);fit();}
    });
    if(CVNB)cvNoBox(root);
  }
  var CV_NB=true,CVNB=CV_NB||W.__cvnb===1||/[?&]try=3(&|$)/.test(location.search);
  function cvNoBox(root){
    var f=root.querySelector('.cx-f,.gc-f');if(!f||root.classList.contains('cs-nb'))return;root.classList.add('cs-nb');
    var lead=root.querySelector('.gc-p');if(lead&&/as you type/.test(lead.textContent))lead.textContent=lead.textContent.replace(/^Enter\b/,'Set').replace(/Put in\b/,'Set').replace('as you type','as you move the sliders');
    [].forEach.call(f.querySelectorAll('select'),function(sel){
      var box=D.createElement('div');box.className='cs-chips';box.setAttribute('role','group');
      var lab=sel.closest('label');if(lab){var nm=(lab.firstChild&&lab.firstChild.nodeType===3?lab.firstChild.textContent:'').trim();if(nm)box.setAttribute('aria-label',nm);}
      [].forEach.call(sel.options,function(o){
        var bt=D.createElement('button');bt.type='button';bt.className='cs-chip';bt.textContent=o.textContent.trim();bt.setAttribute('aria-pressed',o.value===sel.value?'true':'false');
        bt.addEventListener('click',function(e){e.preventDefault();sel.value=o.value;[].forEach.call(box.children,function(c){c.setAttribute('aria-pressed',c===bt?'true':'false');});
          sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));});
        box.appendChild(bt);});
      var host=sel.parentNode===lab||!lab?sel:sel.parentNode;host.style.display='none';
      if(lab){var d=D.createElement('div');d.className='cs-pick';var t=D.createElement('p');t.className='cs-pick-t';t.textContent=box.getAttribute('aria-label')||'';d.appendChild(t);d.appendChild(box);lab.parentNode.insertBefore(d,lab);d.appendChild(lab);lab.classList.add('cs-hid');}
      else sel.parentNode.insertBefore(box,sel);
    });
    var fixes=[['gc-fa','Our estate agency fee','1','1% + VAT']];
    if(path==='/calculators/auction-or-estate-agent')fixes.push(['gc-fu','Our auction fee','1.5','1.5% + VAT, min £2,000 + VAT']);
    fixes.forEach(function(x){var inp=f.querySelector('#'+x[0]),lab=inp&&inp.closest('label');if(!lab)return;
      inp.value=x[2];inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));
      var d=D.createElement('div');d.className='cs-fix';var sp=D.createElement('span');sp.textContent=x[1];var b=D.createElement('b');b.textContent=x[3];d.appendChild(sp);d.appendChild(b);
      lab.parentNode.insertBefore(d,lab);lab.classList.add('cs-hid');lab.setAttribute('aria-hidden','true');
      [].forEach.call(lab.querySelectorAll('input'),function(i){i.tabIndex=-1;if(i.type==='range')i.classList.remove('cs');});});
    var rows=[].slice.call(f.children),n=f.querySelectorAll('input.cs').length;
    if(n>4&&rows.length>3){var det=D.createElement('details');det.className='cs-fold';var sm=D.createElement('summary');sm.textContent='Fine-tune the figures';det.appendChild(sm);
      var bx=D.createElement('div');bx.className='cs-fold-in';det.appendChild(bx);f.appendChild(det);rows.slice(2).forEach(function(r){bx.appendChild(r);});}
  }
  function cvShare(res,title,hash){
    if(res.querySelector('.cs-share'))return;
    var at=res.querySelector('.cx-next,.gc-next'),b=pxEl('<button type="button" class="cs-share"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/></svg><span>Share this result</span></button>');
    if(!at)return;at.parentNode.insertBefore(b,at);
    b.addEventListener('click',function(){
      var lines=[title];[].forEach.call(res.querySelectorAll('.cx-big,.cx-vs>*,.gc-vs>*,.gc-big'),function(e){lines.push(e.textContent.replace(/\s+/g,' ').replace(/([a-z])(£|\d)/,'$1: $2').trim());});
      [].forEach.call(res.querySelectorAll('ul.cx-rows li,ul.gc-rows li'),function(li){var sp=li.querySelector('span'),v=li.querySelector('b');if(sp&&v)lines.push(sp.textContent.trim()+': '+v.textContent.trim());});
      var url=location.origin+path+(hash||''),text=lines.join('\n'),lab=b.querySelector('span'),done=function(t){lab.textContent=t;setTimeout(function(){lab.textContent='Share this result';},2200);};
      if(navigator.share){navigator.share({title:title,text:text,url:url}).catch(function(){});}
      else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text+'\n'+url).then(function(){done('Copied');},function(){done('Could not copy');});}
      else done('Could not copy');
    });
  }
  var CV_US=true,CVUS=path==='/'&&(CV_US||/[?&]try=2(&|$)/.test(location.search));
  function cvUs(){
    if(!CVUS||!D.getElementById('px-css'))return;
    var sec=D.querySelector('.hx-calc section.gc');if(!sec||sec.getAttribute('data-us'))return;sec.setAttribute('data-us','1');
    var F={ag:0.01,au:0.015,min:2000,vat:0.2},old=sec.querySelector('.gc-body'),pill=sec.querySelector('.gc-pill'),h=sec.querySelector('.gc-h'),lead=sec.querySelector('.gc-p');
    if(!old)return;old.hidden=true;old.style.display='none';
    if(pill)pill.textContent='Selling with Assured Estates';
    if(h)h.textContent='Two ways to sell with us. See what you would keep.';
    if(lead)lead.textContent='Slide to your price. We work out both of our routes with our own published fees, side by side.';
    function sl(id,lab,min,max,step,v){return '<label class="us-l"><span>'+lab+'</span><b id="'+id+'v"></b><input type="range" class="cs" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>';}
    function card(k,name,fee,pts,href,go){return '<article class="us-r" id="us-'+k+'"><p class="us-k">'+name+'</p><p class="us-fee">'+fee+'</p><p class="us-keep">You would keep about<b id="us-'+k+'k"></b></p><div class="us-bar" id="us-'+k+'b"><i style="background:#2F4558"></i><i style="background:#9FB4C6"></i></div><ul class="us-key"><li><span class="cb-dot" style="background:#2F4558"></span>Our fee incl. VAT<b id="us-'+k+'f"></b></li><li><span class="cb-dot" style="background:#9FB4C6"></span>Solicitor (estimate)<b id="us-'+k+'l"></b></li></ul><ul class="us-pts">'+pts.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul><a class="us-link" href="'+href+'">'+go+'</a></article>';}
    var box=pxEl('<div class="us"><div class="us-in">'+sl('us-p','Your home might sell for',50000,1000000,5000,250000)+sl('us-m','Mortgage to pay off',0,500000,1000,0)+sl('us-s','Solicitor (estimate)',0,5000,50,1200)+'</div><div class="us-routes">'+
      card('ag','Estate agency','Our fee: 1% + VAT',['Advertised on the open market','12-week agreement, two weeks\' notice','Nothing to pay upfront'],'/estate-agency','How we sell homes')+
      card('au','Auction','Our fee: 1.5% + VAT, minimum £2,000 + VAT',['The sale is binding when the hammer falls','Completion is normally 28 days later','Our first auction is in late June 2027'],'/auctions','How our auctions work')+
      '</div><p class="us-msg" id="us-msg" aria-live="polite"></p><p class="us-note">Auction prices can differ from open-market prices. We value for both routes at the same visit and tell you which we would choose.</p><div class="us-cta"><a class="us-go" href="/sell#form">Get my free valuation</a><a class="us-wa us-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></div></div>');
    old.parentNode.insertBefore(box,old);
    function g(id){return D.getElementById(id);}
    function calc(){
      var p=Number(g('us-p').value),m=Number(g('us-m').value),l=Number(g('us-s').value);
      var fa=p*F.ag*(1+F.vat),fu=Math.max(p*F.au,F.min)*(1+F.vat),ka=p-fa-l-m,ku=p-fu-l-m,mx=Math.max(fa,fu)+l||1;
      g('us-pv').textContent=cvGbp(p);g('us-mv').textContent=cvGbp(m);g('us-sv').textContent=cvGbp(l);
      [['ag',fa,ka],['au',fu,ku]].forEach(function(r){
        g('us-'+r[0]+'k').textContent=cvGbp(r[2]);g('us-'+r[0]+'f').textContent=cvGbp(r[1]);g('us-'+r[0]+'l').textContent=cvGbp(l);
        var b=g('us-'+r[0]+'b'),seg=b.children;b.style.width=Math.max(4,(r[1]+l)/mx*100)+'%';seg[0].style.flexGrow=r[1]||0.0001;seg[1].style.flexGrow=l||0.0001;seg[1].style.display=l?'':'none';
        seg[0].setAttribute('data-tip','Our fee incl. VAT '+cvGbp(r[1]));seg[1].setAttribute('data-tip','Solicitor '+cvGbp(l));
      });
      g('us-msg').textContent='At the same sale price, our estate agency route leaves you about '+cvGbp(ka-ku)+' more. Auction gives you a fixed date and a sale that is binding on the day.';
      [].forEach.call(box.querySelectorAll('input.cs'),function(r){r.style.setProperty('--p',((r.value-r.min)/(r.max-r.min)*100)+'%');});
    }
    box.addEventListener('input',calc);calc();
  }
  function calcViz(){
    if(!CVON||!D.getElementById('px-css'))return;
    var more=CV_MORE||CVTRY,KEY={'stamp-duty':'sd','selling-costs':'sc','auction-or-agency':'av','auction-buying-costs':'ab','rental-yield':'ry','mortgage':'mg',stamp:'sd',sdlt:'sd',sell:'sc',selling:'sc',cost:'sc',versus:'av',vs:'av',compare:'av',buying:'ab',auction:'ab',yield:'ry'};
    var SLUG={'':'sc','stamp-duty-calculator':'sd','cost-of-selling-a-house':'sc','auction-or-estate-agent':'av','auction-buying-costs':'ab','rental-yield-calculator':'ry'};
    [].forEach.call(D.querySelectorAll('section.cx[id],section.gc'),function(s){
      var hub=s.classList.contains('cx'),k=hub?KEY[s.id]:SLUG[path.split('/').pop()],ul=s.querySelector('ul.cx-rows,ul.gc-rows'),h2=s.querySelector('h2');
      if(hub&&h2&&CVI[s.id]&&!h2.querySelector('.cc-ico')){s.classList.add('cc-sec');var n=Object.keys(CVI).indexOf(s.id);h2.insertBefore(pxEl('<span class="cc-ico" style="background:'+CVC[n]+'1f;color:'+CVC[n]+'">'+pxIco(CVI[s.id])+'</span>'),h2.firstChild);}
      if(ul&&ul.id&&k){if(k==='av')cvWatch(ul,function(){cvVs(ul);});else if(CVR[k])cvWatch(ul,function(){cvDraw(ul,CVR[k]);});}
      if(more){cvSliders(s);var res=s.querySelector('.cx-r,.gc-r');if(res&&h2)cvShare(res,h2.textContent.trim(),hub?'#'+s.id:'');}
    });
    if(path.indexOf('/calculators/')===0)[].forEach.call(D.querySelectorAll('.bj-body h3'),function(h){
      var p=h.nextElementSibling;if(!p||p.tagName!=='P'||h.closest('section,details'))return;
      var d=pxEl('<details class="px-fold px-q"><summary></summary></details>');d.firstChild.innerHTML=h.innerHTML;h.parentNode.insertBefore(d,h);d.appendChild(p);h.parentNode.removeChild(h);
    });
  }

  ready(function(){
    calcs();links();viewer();
    try{pxArticle();pxBundled();}catch(x){}
    try{calcViz();cvUs();}catch(x){}
    // 2. The price guide also accepts a postcode in its address (the homepage box without scripts, or an old link).
    if(path==='/price-guide'){
      var m=/[?&]pc=([^&#]*)/.exec(location.search),v='';
      try{v=m?decodeURIComponent(m[1].replace(/\+/g,' ')).trim():'';}catch(x){}
      var box=D.querySelector('.eg-box[data-eg=pg]'),inp=box&&box.querySelector('input'),fm=box&&box.querySelector('form');
      if(v&&inp&&fm&&!inp.value){inp.value=v.toUpperCase().slice(0,8);fm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));}
      if(m){try{history.replaceState(history.state,'',location.pathname+location.hash);}catch(x){}}
    }
  });
  W.addEventListener('load',function(){setTimeout(function(){links();calcs();try{calcViz();cvUs();}catch(x){}},1200);});
})();
