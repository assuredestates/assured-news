// ---------- Fixes v1 (20 December 2026) ----------
// Repairs from the whole-site bug check of 20 December 2026. It wraps the finished Worker (the Restyle block and
// everything inside it), so every page passes through it last. Nothing inside the older blocks is edited.
//  1. The phone menu on the five pages that rebuild themselves in the browser (/sell, /fees and three auction pages).
//  2. The homepage postcode box now carries the postcode to the price guide.
//  3. The fee band on the guides page was dark text on a dark band.
//  4. Links inside sentences that were hard to tell from the words around them are underlined.
//  5. An address with a slash on the end that would be "not found" goes to the address without it.
//  6. Calculators with an empty price box say so instead of showing a minus figure or a huge percentage.
//  7. The forms on /register and /instruct ask for a full phone number; the instant valuation tidies the postcode.
//  8. The homepage "Not sure which route?" link opens the one-minute check.
//  9. Sold pages: photos and the floorplan open in a viewer on the page, and the enquiry form is on the page.
// Second round (styles only, same day): 10 button words that could not be seen on six pages; 11 six sold cards on
// the homepage; 12 the old logo tile on the guides page; 13 sold cards lined up with the heading; 14 no "Photos" row
// for a single photo; 15 "Questions people ask" lined up on /sell; 16 square photo on /fees; 17 one call to action
// where the enquiry form follows; 18 less empty space under the footer; 19 no staff link on public auction pages.
// The styles go in the head and one script at the end of the body. On the five pages that rebuild themselves the
// script puts the styles back after the rebuild, so nothing has to be written into those pages' templates.
// Third round (Pictures v1, same day): photo tops, sold homes and picture steps on /estate-agency and the town pages,
// and the new /commercial page. Its own notes and off switch (PX_ON) are further down.
// OFF SWITCH: set FX_ON to false. Nothing else needs undoing.
const FX_ON = true;
const FX_CSS = "#hx-hdr,#hx-hdr *,#hx-panel,#hx-panel *{box-sizing:border-box}html.rs .feeband .wrap>div:first-child>h2,html.rs .feeband .wrap>div:first-child>p{color:#fff}html.rs .feeband a.l{color:#fff;border-bottom-color:#fff}a.fx-u{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.16em}.fx-hint{display:none;margin:0;font-size:16px;line-height:1.5;color:#56606A}.fx-blank>.fx-hint{display:block}.fx-blank>.cx-big,.fx-blank>.cx-vs,.fx-blank>.cx-rows,.fx-blank>.cx-msg,.fx-blank>.gc-big,.fx-blank>.gc-vs,.fx-blank>.gc-rows,.fx-blank>.gc-msg{display:none}.fx-blank>.cx-next,.fx-blank>.gc-next{margin-top:18px}section.fx-blank2>div:last-child{position:relative}section.fx-blank2>div:last-child:after{content:\"Enter a price to see the figures.\";position:absolute;top:0;right:0;bottom:0;left:0;z-index:1;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;background:#fff;color:#1E2328;font-size:17px;line-height:1.5}main.cs .cs-gal a,main.cs .fx-zoom{cursor:zoom-in}main.cs .cs-plan img.fx-zoom:focus-visible{outline:2px solid #2F4558;outline-offset:4px}html.fx-lock,html.fx-lock body{overflow:hidden}dialog.fx-lb{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#14181C;color:#fff;overflow:hidden;overscroll-behavior:contain}dialog.fx-lb::backdrop{background:#14181C}dialog.fx-lb:not([open]){display:none}.fx-lb *{box-sizing:border-box}.fx-lb-bar{position:absolute;top:0;left:0;right:0;height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 6px 0 20px;z-index:2}.fx-lb-n{font-size:14px;letter-spacing:.04em;color:#D8DDE2}.fx-lb button{appearance:none;-webkit-appearance:none;background:none;border:0;border-radius:0;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;margin:0}.fx-lb button:focus-visible{outline:2px solid #fff;outline-offset:-4px}.fx-lb-x{width:48px;height:48px}.fx-lb-stage{position:absolute;top:56px;left:0;right:0;bottom:56px;display:flex;align-items:center;justify-content:center;overflow:hidden;overscroll-behavior:contain}.fx-lb-stage img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;transition:opacity .15s;user-select:none;-webkit-user-select:none}.fx-lb-stage img.fx-ld{opacity:.35}.fx-lb.fx-can .fx-lb-stage img{cursor:zoom-in}.fx-lb.fx-z .fx-lb-stage{display:block;overflow:auto;-webkit-overflow-scrolling:touch}.fx-lb.fx-z .fx-lb-stage img{max-width:none;max-height:none;margin:0 auto;cursor:zoom-out}.fx-lb-prev,.fx-lb-next{position:absolute;top:50%;width:52px;height:72px;margin-top:-36px!important;z-index:2;background:rgba(20,24,28,.55)!important}.fx-lb-prev{left:0}.fx-lb-next{right:0}.fx-lb-prev:hover,.fx-lb-next:hover{background:rgba(47,69,88,.9)!important}.fx-lb.fx-one .fx-lb-prev,.fx-lb.fx-one .fx-lb-next,.fx-lb.fx-z .fx-lb-prev,.fx-lb.fx-z .fx-lb-next{display:none}.fx-lb-cap{position:absolute;left:0;right:0;bottom:0;height:56px;margin:0;padding:0 20px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:14px;line-height:1.35;color:#D8DDE2;overflow:hidden}@media (max-width:600px){.fx-lb-prev,.fx-lb-next{width:44px;height:60px;margin-top:-30px!important}.fx-lb-cap{font-size:13px;padding:0 14px}}.bj-body a.gc-go,.bj-body a.gc-go:hover,.bj-body a.btn,.bj-body a.btn:hover{color:#fff}#recently-sold .hx-ours-grid>li:nth-child(n+7){display:none}.closer:after{content:none}html.rs main.cs .hx-ours{padding-left:var(--pad);padding-right:var(--pad)}html.rs main.cs .hx-ours-grid{max-width:none}html.rs .cs-galwrap:has(.cs-gal>figure:only-child){display:none}.ae-page~.gq-band .gq-in{max-width:1280px;padding-left:48px;padding-right:48px}.ae-page~.gq-band .gq-in>*{max-width:760px}@media (max-width:1100px){.ae-page~.gq-band .gq-in{padding-left:32px;padding-right:32px}}@media (max-width:900px){.ae-page~.gq-band .gq-in{padding-left:20px;padding-right:20px}}.ae-page .ae-hero-img img{border-radius:0}body:has(section.gf-band) main .wrap:has(>.cta:only-child>a.btn[href=\"/sell#form\"]),body:has(section.gf-band) main .wrap:has(>.cta:only-child>a.btn[href=\"/register\"]),body:has(section.gf-band) .nw-cta,body:has(section.gf-band) main.cs>section.hx-statement.hx-fees{display:none}@media (min-width:700px){html body footer#ae-foot:not(#aef-x1):not(#aef-x2):not(#aef-x3) .aef-bot{padding-bottom:40px!important}}.au-staff{display:none}";
const FX_JS = "(function(){\nvar W=window,D=document;\nif(W.__fx)return;W.__fx=1;\nfunction ready(f){if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',f);else f();}\nfunction later(f){setTimeout(f,0);}\nvar path=location.pathname.length>1?location.pathname.replace(/\\/+$/,''):'/';\nvar CSS=(D.getElementById('fx-css')||{}).textContent||'';\nfunction css(){\nif(!CSS||!D.head||D.getElementById('fx-css'))return;\nvar s=D.createElement('style');s.id='fx-css';s.textContent=CSS;D.head.appendChild(s);\n}\ntry{new MutationObserver(css).observe(D,{childList:true});}catch(x){}\nfunction menu(){var p=D.getElementById('hx-panel');if(p)D.documentElement.classList.toggle('hx-open',!p.hidden);}\nD.addEventListener('keydown',function(e){if(e.key==='Escape')later(menu);});\nvar ONE='Enter a price to see the figures.',TWO='Enter both prices to see the figures.',RENT='Enter a price and a monthly rent to see the figures.';\nvar CX=[['selling-costs',['sc-p'],ONE],['stamp-duty',['sd-p'],ONE],['auction-or-agency',['av-pm','av-pa'],TWO],['auction-buying-costs',['ab-p'],ONE],['rental-yield',['ry-p','ry-r'],RENT]];\nvar GC={sell:[['gc-p'],ONE],route:[['gc-pm','gc-pa'],TWO],sdlt:[['gc-p'],ONE],abuy:[['gc-p'],ONE],'yield':[['gc-p','gc-r'],RENT]};\nfunction amount(el){if(!el)return 1;var v=parseFloat(String(el.value).replace(/[^0-9.]/g,''));return isFinite(v)&&v>0?v:0;}\nfunction filled(ids){for(var i=0;i!==ids.length;i++)if(!amount(D.getElementById(ids[i])))return false;return true;}\nfunction blank(panel,on,msg){\nif(!panel)return;\nvar n=panel.querySelector('.fx-hint');\nif(on&&!n){n=D.createElement('p');n.className='fx-hint';n.textContent=msg;panel.insertBefore(n,panel.firstChild);}\nif(panel.classList.contains('fx-blank')!==on)panel.classList.toggle('fx-blank',on);\n}\nfunction calcs(){\nvar i,box,g,inp,sec;\nfor(i=0;i!==CX.length;i++){box=D.getElementById(CX[i][0]);if(box&&box.classList.contains('cx'))blank(box.querySelector('.cx-r'),!filled(CX[i][1]),CX[i][2]);}\nbox=D.getElementById('gc');g=box&&GC[box.getAttribute('data-k')];\nif(g)blank(box.querySelector('.gc-r'),!filled(g[0]),g[1]);\ninp=D.querySelector('input[aria-label=\"Expected sale price in pounds\"],input[aria-label=\"Price in pounds\"]');\nsec=inp&&inp.closest?inp.closest('section'):null;\nif(sec&&sec.classList.contains('fx-blank2')===!!amount(inp))sec.classList.toggle('fx-blank2',!amount(inp));\n}\nD.addEventListener('input',function(){later(calcs);});\nD.addEventListener('change',function(e){\nvar t=e.target;if(!t||t.tagName!=='INPUT'||t.type!=='text'||!t.closest)return;\nif(!t.closest('.cx,.gc')&&!/in pounds$/.test(t.getAttribute('aria-label')||''))return;\nvar m=/^\\s*\\u00a3?\\s*(\\d+(?:\\.\\d+)?)\\s*([kKmM])\\s*$/.exec(t.value);if(!m)return;\nvar v=Math.round(parseFloat(m[1])*(/k/i.test(m[2])?1e3:1e6)).toLocaleString('en-GB');\ntry{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(t,v);}catch(x){t.value=v;}\nt.dispatchEvent(new Event('input',{bubbles:true}));\n},true);\nD.addEventListener('click',function(e){\ncss();later(menu);later(calcs);\nvar t=e.target;if(!t||!t.closest||!VIEW)return;\nif(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;\nvar a=t.closest('main.cs .cs-gal a[href*=\"/sold-media/\"]'),i=-1;\nif(a)i=VIEW.find(a.getAttribute('href'));\nelse if(t.closest('main.cs .cs-hero')&&!t.closest('a'))i=VIEW.find((D.querySelector('main.cs .cs-hero img')||{getAttribute:function(){return ''}}).getAttribute('src'));\nelse if(t.closest('main.cs .cs-plan figure'))i=VIEW.find((D.querySelector('main.cs .cs-plan figure img')||{getAttribute:function(){return ''}}).getAttribute('src'));\nif(i>-1&&VIEW.open(i))e.preventDefault();\n});\nD.addEventListener('submit',function(e){\nvar f=e.target;if(!f||!f.matches)return;\nif(f.matches('form.hx-bar[action=\"/price-guide\"]')){\nvar b=f.querySelector('input[name=pc]'),pc=b?b.value.trim():'';\ntry{if(pc)sessionStorage.setItem('aePgPostcode',pc);e.preventDefault();location.href='/price-guide';}catch(x){}\nreturn;\n}\nif(f.id==='iv-1'){\nvar p=D.getElementById('iv-pc'),c=p?p.value.toUpperCase().replace(/[^A-Z0-9]/g,''):'';\nif(/^[A-Z]{1,2}\\d[A-Z\\d]?\\d[A-Z]{2}$/.test(c))p.value=c.slice(0,-3)+' '+c.slice(-3);\nreturn;\n}\nif(f.matches('form.rg-form,#bj-instruct')){\nvar t=f.querySelector('input[name=phone]');if(!t)return;\nvar raw=t.value.trim(),n=raw.replace(/\\D/g,'').length;\nif(raw&&(n<10||n>15)){\ne.preventDefault();e.stopImmediatePropagation();\nvar w=t.closest('.rg-f,.bj-ff'),m=w&&w.querySelector('.rg-err,em');\nif(w)w.classList.add('bad');\nif(m)m.textContent='Please enter a full phone number, including the area code.';\nt.setAttribute('aria-invalid','true');t.focus();\n}else t.removeAttribute('aria-invalid');\n}\n},true);\nfunction lum(c){\nvar m=/rgba?\\(([^)]+)\\)/.exec(c||'');if(!m)return null;\nvar p=m[1].split(/[,\\s\\/]+/).map(parseFloat);if(p.length>3&&p[3]===0)return null;\nfunction f(x){x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);}\nreturn .2126*f(p[0])+.7152*f(p[1])+.0722*f(p[2]);\n}\nfunction links(){\nvar as=D.querySelectorAll('main a[href]'),i,a,par,cs,ps,l1,l2;\nfor(i=0;i!==as.length;i++){\na=as[i];par=a.parentNode;\nif(!par||!/^(P|LI|SMALL|TD|DD|SPAN|EM|STRONG|B|I)$/.test(par.tagName)||a.classList.contains('fx-u')||a.querySelector('img,svg'))continue;\nif(par.textContent.replace(/\\s+/g,' ').trim().length-a.textContent.replace(/\\s+/g,' ').trim().length<3)continue;\ncs=getComputedStyle(a);ps=getComputedStyle(par);\nif(cs.display!=='inline'||String(cs.textDecorationLine||cs.textDecoration).indexOf('underline')>-1||parseFloat(cs.borderBottomWidth)>0)continue;\nif(cs.fontWeight!==ps.fontWeight||cs.fontStyle!==ps.fontStyle)continue;\nl1=lum(cs.color);l2=lum(ps.color);if(l1==null||l2==null)continue;\nif((Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)<3)a.classList.add('fx-u');\n}\n}\nvar VIEW=null;\nfunction viewer(){\nvar root=D.querySelector('main.cs');if(!root||!W.HTMLDialogElement||!D.createElement('dialog').showModal)return;\nvar items=[],seen={},dlg=null,img,num,cap,stage,at=0,pushed=false,x0=null,y0=0;\n[].forEach.call(root.querySelectorAll('.cs-gal a[href*=\"/sold-media/\"]'),function(a){var u=a.getAttribute('href'),im=a.querySelector('img');if(seen[u])return;seen[u]=1;items.push({u:u,alt:im?im.alt:''});});\nvar plan=root.querySelector('.cs-plan figure img'),hero=root.querySelector('.cs-hero img');\nif(plan&&plan.getAttribute('src')){items.push({u:plan.getAttribute('src'),alt:plan.alt||'Floorplan',plan:1});plan.tabIndex=0;plan.setAttribute('role','button');plan.classList.add('fx-zoom');\nplan.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();VIEW.open(VIEW.find(plan.getAttribute('src')));}});}\nif(!items.length)return;\nif(hero)hero.classList.add('fx-zoom');\nfunction svg(d){return '<svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-hidden=\"true\"><path d=\"'+d+'\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/></svg>';}\nfunction build(){\ndlg=D.createElement('dialog');dlg.className='fx-lb'+(items.length===1?' fx-one':'');dlg.setAttribute('aria-label','Photos');\ndlg.innerHTML='<div class=\"fx-lb-bar\"><span class=\"fx-lb-n\" aria-live=\"polite\"></span><button type=\"button\" class=\"fx-lb-x\" aria-label=\"Close\">'+svg('M5 5l14 14M19 5L5 19')+'</button></div>'\n+'<div class=\"fx-lb-stage\"><img alt=\"\"></div><button type=\"button\" class=\"fx-lb-prev\" aria-label=\"Previous photo\">'+svg('M15 4l-8 8 8 8')+'</button><button type=\"button\" class=\"fx-lb-next\" aria-label=\"Next photo\">'+svg('M9 4l8 8-8 8')+'</button><p class=\"fx-lb-cap\"></p>';\nD.body.appendChild(dlg);\nimg=dlg.querySelector('img');num=dlg.querySelector('.fx-lb-n');cap=dlg.querySelector('.fx-lb-cap');stage=dlg.querySelector('.fx-lb-stage');\nimg.addEventListener('load',function(){img.classList.remove('fx-ld');can();});\nimg.addEventListener('error',function(){img.classList.remove('fx-ld');});\ndlg.addEventListener('click',function(e){\nvar t=e.target;\nif(t.closest('.fx-lb-x'))return shut();\nif(t.closest('.fx-lb-prev'))return show(at-1);\nif(t.closest('.fx-lb-next'))return show(at+1);\nif(t===img)return zoom(e);\nif(t===stage||t===dlg)shut();\n});\ndlg.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();show(at-1);}else if(e.key==='ArrowRight'){e.preventDefault();show(at+1);}});\ndlg.addEventListener('close',function(){D.documentElement.classList.remove('fx-lock');dlg.classList.remove('fx-z');if(pushed){pushed=false;try{history.back();}catch(x){}}});\nstage.addEventListener('touchstart',function(e){if(e.touches.length===1&&!dlg.classList.contains('fx-z')){x0=e.touches[0].clientX;y0=e.touches[0].clientY;}else x0=null;},{passive:true});\nstage.addEventListener('touchend',function(e){if(x0==null)return;var c=e.changedTouches[0],dx=c.clientX-x0,dy=c.clientY-y0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)show(at+(dx<0?1:-1));},{passive:true});\nW.addEventListener('resize',can);\n}\nfunction can(){if(dlg&&!dlg.classList.contains('fx-z'))dlg.classList.toggle('fx-can',img.naturalWidth>img.clientWidth*1.2);}\nfunction zoom(e){\nif(dlg.classList.contains('fx-z')){dlg.classList.remove('fx-z');stage.scrollLeft=stage.scrollTop=0;can();return;}\nif(!dlg.classList.contains('fx-can'))return;\nvar r=img.getBoundingClientRect(),fx=r.width?(e.clientX-r.left)/r.width:.5,fy=r.height?(e.clientY-r.top)/r.height:.5;\ndlg.classList.add('fx-z');\nstage.scrollLeft=Math.max(0,fx*img.offsetWidth-stage.clientWidth/2);stage.scrollTop=Math.max(0,fy*img.offsetHeight-stage.clientHeight/2);\n}\nfunction show(i){\nvar n=items.length;at=(i%n+n)%n;var it=items[at];\ndlg.classList.remove('fx-z','fx-can');stage.scrollLeft=stage.scrollTop=0;\nif(img.getAttribute('src')!==it.u){img.classList.add('fx-ld');img.setAttribute('src',it.u);}\nimg.alt=it.alt;cap.textContent=it.alt;num.textContent=(it.plan?'Floorplan, ':'')+(at+1)+' of '+n;\nif(n>1){new Image().src=items[(at+1)%n].u;}\nif(img.complete)can();\n}\nfunction shut(){if(dlg&&dlg.open)dlg.close();}\nVIEW={\nfind:function(u){for(var i=0;i!==items.length;i++)if(items[i].u===u)return i;return -1;},\nopen:function(i){\ntry{\nif(!dlg)build();\nshow(i);\nif(!dlg.open){dlg.showModal();D.documentElement.classList.add('fx-lock');try{history.pushState({fxLb:1},'');pushed=true;}catch(x){}}\nreturn true;\n}catch(x){return false;}\n}\n};\nW.addEventListener('popstate',function(){if(dlg&&dlg.open&&pushed){pushed=false;dlg.close();}});\n}\nvar PXCSS=(D.getElementById('px-css')||{}).textContent||'',PXSTRIP=(D.getElementById('px-strip')||{}).innerHTML||'';\nvar PXB=path==='/fees'||path==='/sell',pxEnd=0,pxN=0;\nfunction pxCss(){\nif(!PXB||!PXCSS||!D.head)return;\nif(!D.getElementById('px-css')){var s=D.createElement('style');s.id='px-css';s.textContent=PXCSS;D.head.appendChild(s);}\nvar h=D.documentElement;h.classList.add('px2-'+path.slice(1));\nif(pxEnd&&Date.now()<pxEnd&&!D.querySelector('.ae-page .px-hero,.ae-page .px-sellhero'))h.classList.add('px2-wait');\n}\nfunction pxShow(){pxEnd=0;D.documentElement.classList.remove('px2-wait');}\nfunction pxOff(e){if(e.getAttribute('data-px-off'))return;e.setAttribute('data-px-off','1');e.style.setProperty('display','none','important');}\nfunction pxEl(html){var t=D.createElement('template');t.innerHTML=html;return t.content.firstElementChild;}\nfunction pxIco(d){return '<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"'+d+'\"/></svg>';}\nvar PI={house:'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',camera:'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',\ndoc:'M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-5',key:'M14 9a5 5 0 11-10 0 5 5 0 0110 0zM12.5 12.5L21 21M17 17l2-2M19.5 19.5l1.5-1.5',tag:'M3 12V4h8l10 10-8 8zM7.5 8h.01',\nshield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',shop:'M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6',layers:'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',\npin:'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',gavel:'M13 4l7 7M9 8l7 7M11 6l-6 6 3 3 6-6M14.5 13.5L21 20M3 21h9',clock:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',\ntool:'M14 6a4 4 0 005 5l-9 9-3-3 9-9a4 4 0 01-2-2zM5 19l-1 1',people:'M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5',scale:'M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',\nchart:'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6'};\nvar PIC=[PI.house,PI.camera,PI.eye,PI.gavel,PI.doc,PI.key,PI.shield,PI.tag];\nfunction pxKids(e,tag){return [].filter.call(e.children,function(c){return c.tagName===tag;});}\nfunction pxTiles(ul,icons,cls){\nvar lis=pxKids(ul,'LI'),h='';\nlis.forEach(function(li,i){var b=li.firstElementChild,d=pxIco(icons[i%icons.length]);\nif(b&&b.tagName==='B'&&!(li.firstChild.nodeType===3&&li.firstChild.textContent.trim())){h+='<li>'+d+'<b>'+b.textContent.replace(/[.:]$/,'')+'</b><span>'+li.innerHTML.replace(b.outerHTML,'').trim()+'</span></li>';}\nelse h+='<li>'+d+'<span>'+li.innerHTML+'</span></li>';});\nvar n=pxEl('<ul class=\"px-tiles '+cls+'\">'+h+'</ul>');ul.parentNode.replaceChild(n,ul);return n;\n}\nfunction pxFold(text,q,open){var f=pxEl('<details class=\"px-fold'+(q?' px-q':'')+'\"><summary></summary><div></div></details>');f.firstChild.textContent=text;if(open)f.open=true;return f;}\nfunction pxPlain(ul,max){var lis=pxKids(ul,'LI');return lis.length>=2&&lis.length<=max&&lis.every(function(li){return li.textContent.length<300&&!li.querySelector('ul,ol,table,img');});}\nfunction pxArticle(){\nvar hero=D.querySelector('main>.px-hero.px-k-art'),art=hero&&D.querySelector('main .layout>article');\nif(!art||art.getAttribute('data-px'))return;art.setAttribute('data-px','1');\nif(hero.classList.contains('px-k-auc')){\nvar u=art.querySelector('ul.aap-ul');if(u&&pxPlain(u,8))pxTiles(u,[PI.tool,PI.people,PI.doc,PI.shop,PI.shield],'px-two');\nvar ck=art.querySelector('ul.bj-ck');if(ck&&pxPlain(ck,8))pxTiles(ck,[PI.layers,PI.people,PI.pin,PI.doc,PI.scale],'px-two');\nvar tb=art.querySelector('table.bj-tb');\nif(tb){var f=pxFold('See the price table'),src=tb.nextElementSibling;tb.parentNode.replaceChild(f,tb);f.lastChild.appendChild(tb);if(src&&src.classList.contains('bj-src'))f.lastChild.appendChild(src);}\n[].forEach.call(art.querySelectorAll('.bj-q'),function(q,i){var h=q.querySelector('h3');if(!h)return;var d=pxFold(h.textContent,1,i===0);q.removeChild(h);while(q.firstChild)d.lastChild.appendChild(q.firstChild);q.parentNode.replaceChild(d,q);});\n}else{\nvar prose=art.querySelector('.prose');if(!prose)return;\nvar gd=hero.classList.contains('px-k-gd'),n=0;\npxKids(prose,'H2').forEach(function(h){var u=h.nextElementSibling;while(u&&u.tagName==='P')u=u.nextElementSibling;\nif(!u||(u.tagName!=='UL'&&u.tagName!=='OL')||!pxPlain(u,6))return;n++;\nif(gd){h.classList.add('px-stage');h.insertAdjacentHTML('afterbegin','<span class=\"px-num\">'+n+'</span>');}\npxTiles(u,PIC.slice(((n-1)*2)%6).concat(PIC),'px-two');});\n}\n}\nfunction pxBand(h2,p,id,grey){return pxEl('<section'+(grey?' class=\"px-grey\"':'')+(id?' id=\"'+id+'\"':'')+'><div class=\"px-band\"><div class=\"px-head\"><div><h2>'+h2+'</h2>'+(p?'<p>'+p+'</p>':'')+'</div></div></div></section>');}\nfunction pxHas(s,re){var h=s.querySelector('h2');return !!h&&re.test(h.textContent);}\nfunction pxSecs(page){return [].filter.call(page.children,function(c){return c.tagName==='SECTION'&&c.hasAttribute('data-dc-tpl');});}\nfunction pxBleed(){\nvar cw=D.documentElement.clientWidth;\n[].forEach.call(D.querySelectorAll('.ae-page>.px-hero,.ae-page>section.px-b,.ae-page>.px-sellhero'),function(e){\ne.style.marginLeft=e.style.marginRight='0';\nvar r=e.getBoundingClientRect(),l=r.left,rt=cw-r.right;\nif(e.classList.contains('px-sellhero')){if(!e.getAttribute('data-px-pad')){var cs=getComputedStyle(e);e.setAttribute('data-px-pad',parseFloat(cs.paddingLeft)+','+parseFloat(cs.paddingRight));}var pd=e.getAttribute('data-px-pad').split(',');e.style.setProperty('padding-left',(+pd[0]+l)+'px','important');e.style.setProperty('padding-right',(+pd[1]+rt)+'px','important');}\ne.style.marginLeft=-l+'px';e.style.marginRight=-rt+'px';});\n}\nfunction pxFees(page){\nvar secs=pxSecs(page),top=secs[0],h1=top&&top.querySelector('h1'),lede=h1&&h1.nextElementSibling,grid=h1&&h1.parentElement.nextElementSibling;\nif(!h1||!lede||!grid||grid.children.length<2)return false;\nvar calc=secs.filter(function(s){return pxHas(s,/Fee calculator/);})[0];if(calc)calc.id='px-calc';\nvar hero=pxEl('<section class=\"px-hero px-k-fees\"><img src=\"/ae-img/fees.jpg\" alt=\"Calculator, notepad and house keys on a kitchen table\" width=\"1280\" height=\"720\" style=\"object-position:50% 45%\"><div class=\"px-hero-in\"><p class=\"px-crumbs\"><a href=\"/\">Home</a><span>/</span>Fees</p><p class=\"px-kick\">Fees</p><h1></h1><p class=\"px-lede\"></p><div class=\"px-btns\">'+\n(calc?'<a class=\"px-btn px-w\" href=\"#px-calc\">Work out your fee</a>':'')+'<a class=\"px-btn px-o\" href=\"/sell#form\">Get a free valuation</a></div><ul class=\"px-facts\"><li>No sale, no fee</li><li>Nothing to pay upfront</li><li>No tie-in period</li></ul></div></section>');\nhero.querySelector('img').onerror=function(){this.remove();};\nhero.querySelector('h1').textContent=h1.textContent;hero.querySelector('.px-lede').textContent=lede.textContent;\nfunction card(k,n,t,lis,dark){return '<div class=\"px-fee'+(dark?' px-dark':'')+'\"><p class=\"px-fee-k\">'+k+'</p><p class=\"px-fee-n\">'+n+'</p><p>'+t+'</p>'+(lis.length?'<ul>'+lis.map(function(l){return '<li>'+l+'</li>';}).join('')+'</ul>':'')+'</div>';}\nvar out=[],bad=false;\n[].forEach.call(grid.children,function(c,i){\nvar n=[].filter.call(c.querySelectorAll('div'),function(d){return /^\\d+(\\.\\d+)?%$/.test(d.textContent.trim());})[0],ps=[].slice.call(c.querySelectorAll('p'));\nif(!n||!ps.length){bad=true;return;}\nout.push(card(ps[0].innerHTML,n.textContent.trim(),ps.slice(1).map(function(p){return p.innerHTML;}).join(' '),[].map.call(c.querySelectorAll('li'),function(l){return l.innerHTML;}),i===0));});\nif(bad||out.length<2)return false;\nvar fees=pxEl('<section class=\"px-b\"><div class=\"px-band px-tight\"><div class=\"px-fees\">'+out.join('')+'</div></div></section>');\npage.insertBefore(hero,page.firstChild);page.insertBefore(fees,hero.nextSibling);top.parentNode.removeChild(top);\nreturn true;\n}\nfunction pxFeesMore(page){\nvar fees=page.querySelector('.px-fees');if(!fees)return;\nvar com=D.querySelector('#ae-com .ae-com-card');\nif(com&&com.querySelector('.ae-com-big')&&com.querySelector('.ae-com-k')&&com.querySelector('.ae-com-t')&&!fees.querySelector('.px-fee-com')){\nvar c=pxEl('<div class=\"px-fee px-fee-com\"><p class=\"px-fee-k\">'+com.querySelector('.ae-com-k').innerHTML+'</p><p class=\"px-fee-n\">'+com.querySelector('.ae-com-big').textContent+'</p><p>'+com.querySelector('.ae-com-t').innerHTML+'</p><ul>'+\n[].map.call(com.querySelectorAll('.ae-com-u li'),function(l){return '<li>'+l.innerHTML+'</li>';}).slice(0,3).join('')+'</ul></div>');\nfees.insertBefore(c,fees.children[1]||null);\n}\n[].forEach.call(page.querySelectorAll('figure.ae-hero-img'),function(f){pxOff(f);});\n[].forEach.call(page.querySelectorAll('a[href=\"/\"]'),function(a){var e=a.parentElement;if(e&&!e.closest('.px-hero')&&/^Home\\s*\\/?\\s*Our fees$/.test(e.textContent.trim()))pxOff(e);});\nvar cmp=[].filter.call(page.querySelectorAll('h2'),function(h){return /How that compares/.test(h.textContent);})[0];\nif(cmp){var box=cmp.parentElement,f=pxFold('How that compares with other agents and auction houses'),kids=[].filter.call(box.children,function(c){return c!==cmp;});box.replaceChild(f,cmp);kids.forEach(function(c){f.lastChild.appendChild(c);});}\nvar q=pxSecs(page).filter(function(s){return pxHas(s,/Fee questions/);})[0];\nif(q){[].forEach.call(q.querySelectorAll('h3'),function(h){if(h.closest('details'))return;var w=h.parentElement;if(!w||w===q||w.querySelector('h2'))return;var d=pxFold(h.textContent,1,!q.querySelector('details'));w.removeChild(h);while(w.firstChild)d.lastChild.appendChild(w.firstChild);w.parentNode.replaceChild(d,w);});\nif(PXSTRIP&&!page.querySelector('.px-sold')){var s=pxEl(PXSTRIP);if(s){s.classList.add('px-b');q.parentNode.insertBefore(s,q);}}}\n}\nfunction pxSell(page){\nvar secs=pxSecs(page),top=secs[0],h1=top&&top.querySelector('h1'),left=top&&top.firstElementChild;\nif(!h1||!left)return false;\ntop.classList.add('px-sellhero');\nvar bg=pxEl('<img class=\"px-sellbg\" src=\"https://images.unsplash.com/photo-1771153607888-b144a86a2d8f?w=1400&amp;q=72&amp;auto=format&amp;fit=crop\" alt=\"A church spire and red-brick houses above the river in Leamington Spa\" width=\"1600\" height=\"700\">');\nbg.onerror=function(){this.remove();};top.insertBefore(bg,top.firstChild);\nh1.insertAdjacentHTML('beforebegin','<p class=\"px-kick\">Sell your property</p>');\nvar box=[].filter.call(left.children,function(d){return d.tagName==='DIV'&&/Step 1/.test(d.textContent)&&d.querySelector('h3');})[0],steps=box?[].slice.call(box.children):[],ic=[PI.house,PI.doc,PI.camera,PI.key,PI.gavel],at=top;\nif(steps.length>=2&&steps.length<=6&&steps.every(function(s){return s.querySelector('h3')&&s.firstElementChild;})){\nvar sb=pxBand('What happens next','From your enquiry to the day the money reaches you.','px-how');sb.classList.add('px-b');\nsb.firstChild.appendChild(pxEl('<ol class=\"px-steps px-n'+steps.length+'\">'+steps.map(function(s,i){var p=s.querySelector('p');return '<li>'+pxIco(ic[i%ic.length])+'<b>'+s.querySelector('h3').textContent+'</b><span><em>'+s.firstElementChild.textContent+'</em>'+(p?p.innerHTML:'')+'</span></li>';}).join('')+'</ol>'));\ntop.parentNode.insertBefore(sb,top.nextSibling);pxOff(box);at=sb;\n}\nif(PXSTRIP){var s=pxEl(PXSTRIP);if(s){s.classList.add('px-b');at.parentNode.insertBefore(s,at.nextSibling);}}\nvar sit=secs.filter(function(x){return pxHas(x,/particular situation/);})[0],as=sit?[].slice.call(sit.querySelectorAll('a')):[],si=[PI.doc,PI.clock,PI.scale,PI.people,PI.key];\nif(as.length>=3&&as.length<=6){var b=pxBand('Selling in a particular situation?','Plain guides for the cases that need more care.');b.classList.add('px-b');\nb.firstChild.appendChild(pxEl('<ul class=\"px-tiles px-five\">'+as.map(function(a,i){return '<li><a class=\"px-t\" href=\"'+a.getAttribute('href')+'\">'+pxIco(si[i%si.length])+'<b>'+a.textContent+'</b></a></li>';}).join('')+'</ul>'));\nsit.parentNode.insertBefore(b,sit);pxOff(sit);}\nreturn true;\n}\nfunction pxBundled(){\nif(!PXB||!PXCSS)return;\nvar page=D.querySelector('.ae-page');\nif(!page||!page.querySelector('h1'))return;\nif(!page.querySelector('.px-hero,.px-sellhero')){\npxCss();\ntry{if(path==='/fees')pxFees(page);else pxSell(page);}catch(x){}\npxShow();\n}\ntry{if(path==='/fees')pxFeesMore(page);var n=page.querySelectorAll('.px-b,.px-hero,.px-sellhero').length;if(n!==pxN){pxN=n;pxBleed();}}catch(x){}\n}\nif(PXB&&PXCSS){\npxEnd=Date.now()+2500;pxCss();setTimeout(pxShow,2500);\ntry{new MutationObserver(function(){pxCss();pxBundled();}).observe(D,{childList:true,subtree:true});}catch(x){pxShow();}\nW.addEventListener('resize',pxBleed);\n}\nready(function(){\ncalcs();links();viewer();\ntry{pxArticle();pxBundled();}catch(x){}\nif(path==='/price-guide'){\nvar m=/[?&]pc=([^&#]*)/.exec(location.search),v='';\ntry{v=m?decodeURIComponent(m[1].replace(/\\+/g,' ')).trim():'';}catch(x){}\nvar box=D.querySelector('.eg-box[data-eg=pg]'),inp=box&&box.querySelector('input'),fm=box&&box.querySelector('form');\nif(v&&inp&&fm&&!inp.value){inp.value=v.toUpperCase().slice(0,8);fm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));}\nif(m){try{history.replaceState(history.state,'',location.pathname+location.hash);}catch(x){}}\n}\n});\nW.addEventListener('load',function(){setTimeout(function(){links();calcs();},1200);});\n})();";
// The page is edited as bytes, never as text: the pieces are slotted in at three fixed points (before the end of the
// head, after the main part, before the end of the body), so the page is not decoded and encoded one more time.
const fxBytes = (s) => new TextEncoder().encode(s);
const FX_HEAD = fxBytes('<style id="fx-css">' + FX_CSS + "</style>"), FX_TAIL = fxBytes("<script>" + FX_JS + "</script>");
const FX_P = { head: fxBytes("</head>"), body: fxBytes("</body>"), main: fxBytes("</main>"), done: fxBytes('<style id="fx-css">'), form: fxBytes('<form id="gf-form"'), css: fxBytes('<style id="gf-css">'),
  route: fxBytes('<a class="hx-circle" href="/contact"><span>Not sure which route?'), routeNew: fxBytes('<a class="hx-circle" href="/which-route"><span>Not sure which route?') };
let FX_BAND = null;
// First place pat starts in b at or after from and before to, or -1. Last place when back is true.
function fxFind(b, pat, from, to, back) {
  const n = pat.length, c = pat[0], end = Math.min(to === undefined ? b.length : to, b.length) - n;
  let i = back ? b.lastIndexOf(c, end) : b.indexOf(c, from || 0);
  while (i !== -1 && (back ? i >= (from || 0) : i <= end)) {
    let k = 1;
    while (k !== n && b[i + k] === pat[k]) k++;
    if (k === n) return i;
    i = back ? (i === 0 ? -1 : b.lastIndexOf(c, i - 1)) : b.indexOf(c, i + 1);
  }
  return -1;
}
// b with each [at, cut, bytes] edit applied: cut bytes removed at "at" and the new bytes put there. Edits in page order.
function fxSplice(b, edits) {
  let size = b.length;
  for (const e of edits) size += e[2].length - e[1];
  const out = new Uint8Array(size);
  let from = 0, to = 0;
  for (const e of edits) {
    out.set(b.subarray(from, e[0]), to); to += e[0] - from;
    out.set(e[2], to); to += e[2].length; from = e[0] + e[1];
  }
  out.set(b.subarray(from), to);
  return out;
}
// Sold pages borrow the frame of an ordinary page, which already carries the enquiry form's styles and script.
// Only the form itself is missing, because it sat in the part of the frame that the sold page replaces.
function fxBand() {
  try { if (!FX_BAND && typeof gfBand === "function") FX_BAND = fxBytes(gfBand("seller")); } catch (e) {}
  return FX_BAND;
}
// ---- Pictures v1 (20 December 2026) ----
// Pages that were mostly words get a photo top, the site's own sold cards and picture steps:
//   /estate-agency          photo top, six sold homes, "How it works" as five picture steps, "Why sell with us" as tiles,
//                           the included/not charged table folded away. The words are the page's own, moved.
//   /estate-agents-<town>   photo top made from the page's own heading, first lines and town photo, then three sold homes.
//                           A town with no photo of its own gets the same top without a picture.
//   /commercial             a new page (the frame of an ordinary page with a new middle). The header's Commercial
//                           links are pointed at it, and it is added to the sitemap.
// The sold cards are the new-look block's own (RS_SOLD, rsSoldCard), so a card is never written twice.
// OFF SWITCH: set PX_ON to false. The pages go back to how they were and /commercial is no longer answered.
const PX_ON = true;
const PX_STYLE = fxBytes('<style id="px-css">' + ".px-hero{position:relative;color:#fff;background:#1E2328;overflow:hidden;margin:0}.px-hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}.px-hero:after{content:\"\";position:absolute;inset:0;background:linear-gradient(90deg,rgba(22,26,30,.9) 0%,rgba(22,26,30,.7) 42%,rgba(22,26,30,.22) 100%)}.px-hero-in{position:relative;z-index:1;max-width:1280px;margin:0 auto;padding:40px 48px 56px;box-sizing:border-box;min-height:470px;display:flex;flex-direction:column;justify-content:flex-end}.px-hero .px-crumbs{font-size:13px;color:rgba(255,255,255,.78);margin:0 0 auto;padding-bottom:40px}.px-hero .px-crumbs a{color:rgba(255,255,255,.78);text-decoration:none}.px-hero .px-kick{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.8);margin:0 0 12px}.px-hero h1{font-weight:400;font-size:clamp(34px,4.4vw,58px);line-height:1.08;margin:0 0 16px;max-width:15em;color:#fff}.px-hero .px-lede{font-size:18px;line-height:1.55;max-width:36em;color:rgba(255,255,255,.92);margin:0 0 26px}.px-btns{display:flex;gap:12px;flex-wrap:wrap}a.px-btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;font-weight:600;font-size:15px;text-decoration:none;border:1px solid transparent;box-sizing:border-box}a.px-btn.px-w{background:#fff;color:#1E2328}a.px-btn.px-o{border-color:rgba(255,255,255,.75);color:#fff;background:transparent}a.px-btn.px-s{background:#2F4558;color:#fff}.px-facts{display:flex;flex-wrap:wrap;gap:8px 26px;margin:24px 0 0;padding:0;list-style:none;font-size:14px;color:rgba(255,255,255,.9)}.px-facts li{display:flex;align-items:center;gap:8px}.px-facts li:before{content:\"\";width:7px;height:7px;background:#fff;display:block;flex:none}@media (max-width:900px){.px-hero>img{position:relative;inset:auto;height:auto;aspect-ratio:16/9}.px-hero:after{display:none}.px-hero-in{padding:18px 20px 30px;min-height:0}.px-hero .px-lede{font-size:15.5px;margin-bottom:20px}.px-hero .px-crumbs{padding-bottom:16px;margin:0}.px-hero .px-btns{flex-wrap:nowrap;gap:10px}.px-hero a.px-btn{flex:1 1 0;padding:0 10px;font-size:14px;text-align:center;min-height:50px}.px-facts{gap:6px 18px;margin-top:18px;font-size:13px}}.px-hero.px-nop:after{display:none}.px-hero.px-nop .px-hero-in{min-height:0;padding-top:34px;padding-bottom:46px}.px-hero .px-crumbs span{margin:0 7px;opacity:.7}.px-hero~figure.ae-hero-img,.px-hero~* figure.ae-hero-img:not(.tp-photo2){display:none}.px-k-res~.wrap>.layout{margin-top:48px}.px-k-town~.wrap>.layout{margin-top:8px}.px-k-rep~.wrap>.layout{margin-top:36px}.px-band{max-width:1280px;margin:0 auto;padding:64px 48px;box-sizing:border-box}.px-band.px-tight{padding-top:40px;padding-bottom:40px}.px-grey{background:#F2F4F6}.px-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin:0 0 28px}.px-head h2{font-weight:400;font-size:clamp(26px,3vw,38px);line-height:1.15;margin:0;color:#1E2328}.px-head p{margin:8px 0 0;color:#56606A;font-size:16px;max-width:40em}.px-head a{color:#2F4558;font-weight:600;font-size:15px;white-space:nowrap;text-decoration:underline;text-underline-offset:4px}@media (max-width:900px){.px-band{padding:44px 20px}.px-head{display:block}.px-head a{display:inline-block;margin-top:12px}}.px-sold ul.hx-ours-grid{max-width:none;margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}@media (max-width:900px){.px-sold ul.hx-ours-grid{display:flex;justify-content:flex-start;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-left:20px;gap:14px;margin:0 -20px;padding:0 20px 8px;-webkit-overflow-scrolling:touch}.px-sold ul.hx-ours-grid>li{flex:0 0 78%;scroll-snap-align:start}}.px-sold .hx-ours-card a{display:block;color:inherit!important;text-decoration:none}.px-sold .hx-ours-img{overflow:hidden}.px-sold .hx-ours-img img{width:100%;height:100%;object-fit:cover;display:block}.px-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;counter-reset:px}.px-steps li{counter-increment:px;padding:26px 22px 24px;border-top:2px solid #1E2328;border-right:1px solid #DDE2E7;background:#fff}.px-steps li:last-child{border-right:0}.px-steps svg{width:34px;height:34px;stroke:#2F4558;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;display:block;margin:0 0 18px}.px-steps b{display:block;font-size:17px;color:#1E2328;margin:0 0 8px;font-weight:600}.px-steps b:before{content:counter(px) \". \";color:#8A949E;font-weight:500}.px-steps span{display:block;font-size:14.5px;line-height:1.55;color:#56606A}@media (max-width:1000px){.px-steps{grid-template-columns:1fr}.px-steps li{display:grid;grid-template-columns:46px 1fr;column-gap:14px;border-right:0;border-top:1px solid #DDE2E7;padding:18px 0}.px-steps li:first-child{border-top:2px solid #1E2328}.px-steps svg{grid-row:1 / span 2;margin:2px 0 0}}.px-tiles{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:#DDE2E7;border:1px solid #DDE2E7}.px-tiles li{background:#fff;padding:28px 26px}.px-tiles svg{width:32px;height:32px;stroke:#2F4558;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;display:block;margin:0 0 16px}.px-tiles b{display:block;font-size:17px;font-weight:600;color:#1E2328;margin:0 0 6px}.px-tiles span{display:block;font-size:14.5px;line-height:1.55;color:#56606A}@media (max-width:900px){.px-tiles{grid-template-columns:1fr 1fr}.px-tiles li{padding:22px 18px}}@media (max-width:600px){.px-tiles{grid-template-columns:1fr}.px-tiles li{display:grid;grid-template-columns:44px 1fr;column-gap:12px;padding:18px 16px}.px-tiles li>svg{grid-row:1 / span 3;margin:2px 0 0}.px-tiles li>a{grid-column:1 / -1}.px-tiles li.px-dark{display:block}}.px-routes{display:grid;grid-template-columns:1fr 1fr;gap:24px}.px-route{background:#fff;border:1px solid #DDE2E7;display:flex;flex-direction:column}.px-route img{display:block;width:100%;aspect-ratio:16/8;object-fit:cover}.px-route-in{padding:26px 26px 28px;display:flex;flex-direction:column;flex:1}.px-route small{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#56606A}.px-route h3{font-weight:400;font-size:26px;margin:8px 0 10px;color:#1E2328}.px-route ul{margin:0 0 22px;padding:0;list-style:none}.px-route li{position:relative;padding:7px 0 7px 22px;font-size:15px;line-height:1.5;color:#3C454D;border-bottom:1px solid #EEF1F4}.px-route li:before{content:\"\";position:absolute;left:2px;top:15px;width:7px;height:7px;background:#2F4558}.px-route a.px-btn{margin-top:auto;align-self:flex-start}@media (max-width:900px){.px-routes{grid-template-columns:1fr}}details.px-fold{border-top:1px solid #DDE2E7;border-bottom:1px solid #DDE2E7;margin:28px 0}details.px-fold>summary{cursor:pointer;list-style:none;padding:18px 34px 18px 0;font-size:18px;font-weight:600;color:#1E2328;position:relative}details.px-fold>summary::-webkit-details-marker{display:none}details.px-fold>summary:after{content:\"+\";position:absolute;right:4px;top:12px;font-size:26px;font-weight:300;color:#2F4558}details.px-fold[open]>summary:after{content:\"\\2212\"}details.px-fold>div{padding:0 0 18px}.px-tiles li.px-dark{background:#1E2328}.px-tiles li.px-dark b{color:#fff}.px-tiles li.px-dark span{color:rgba(255,255,255,.85)}.px-tiles li.px-cta b{font-size:20px;font-weight:400}.px-tiles li.px-cta span{margin-bottom:16px}.px-tiles li.px-cta a.px-btn{min-height:46px}.px-tiles a.px-t{display:block;text-decoration:none}.px-steps.px-n3{grid-template-columns:repeat(3,minmax(0,1fr))}.px-steps.px-n4{grid-template-columns:repeat(4,minmax(0,1fr))}.px-steps.px-n6{grid-template-columns:repeat(6,minmax(0,1fr))}@media (max-width:1000px){.px-steps.px-n3,.px-steps.px-n4,.px-steps.px-n6{grid-template-columns:1fr}}.px-k-art~.wrap>.layout{margin-top:44px}.px-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;margin:0 0 52px;border-top:2px solid #1E2328;border-bottom:1px solid #DDE2E7}.px-stats>div{padding:26px 28px 24px 0}.px-stats>div+div{padding-left:28px;border-left:1px solid #DDE2E7}.px-stats b{display:block;font-family:\"Gilda Display\",Georgia,serif!important;font-weight:400;font-size:clamp(28px,3.2vw,42px);line-height:1.1;color:#1E2328;margin:0 0 8px}.px-stats span{display:block;font-size:15px;line-height:1.5;color:#56606A}@media (max-width:700px){.px-stats{grid-template-columns:1fr;margin-bottom:36px}.px-stats>div{padding:16px 0;display:grid;grid-template-columns:132px 1fr;gap:14px;align-items:center}.px-stats>div+div{padding-left:0;border-left:0;border-top:1px solid #DDE2E7}.px-stats b{font-size:24px;margin:0}}.px-tiles li:before{content:none!important}.px-tiles.px-two{grid-template-columns:repeat(2,minmax(0,1fr));margin:18px 0 30px}.px-tiles.px-two li{padding:22px 20px}.px-tiles.px-two li:last-child:nth-child(odd){grid-column:1 / -1}.px-tiles span a{color:#2F4558;text-decoration:underline;text-underline-offset:3px}.px-tiles.px-inv{background:#3A424A;border-color:#3A424A}.px-tiles.px-inv li{background:#1E2328}.px-tiles.px-inv b{color:#fff}.px-tiles.px-inv span{color:rgba(255,255,255,.85)}.px-tiles.px-inv svg{stroke:#C9D3DC}.px-tiles.px-five{grid-template-columns:repeat(5,minmax(0,1fr))}.px-tiles.px-five a.px-t{color:#1E2328}.px-tiles.px-five b{margin:0;font-size:16px}@media (min-width:901px){.px-tiles.px-c5{grid-template-columns:repeat(6,minmax(0,1fr))}.px-tiles.px-c5 li{grid-column:span 2}.px-tiles.px-c5 li:nth-child(n+4){grid-column:span 3}}@media (max-width:900px){.px-tiles.px-five{grid-template-columns:1fr 1fr}}@media (max-width:600px){.px-tiles.px-two{grid-template-columns:1fr}.px-tiles li>span:only-of-type{align-self:center}.px-tiles.px-five li{display:block;padding:16px}.px-tiles.px-five a.px-t{display:grid;grid-template-columns:40px 1fr;align-items:center}.px-tiles.px-five svg{margin:0}}.px-intro{font-size:19px;line-height:1.6;color:#1E2328;max-width:46em;margin:0 0 40px}.px-head p+p{margin-top:10px}details.px-fold.px-q{margin:0;border-bottom:0}details.px-fold.px-q:last-of-type{border-bottom:1px solid #DDE2E7}details.px-fold.px-q>summary{font-size:17px}h2.px-stage{display:flex;align-items:center;gap:14px}.px-num{flex:none;width:40px;height:40px;border:1.5px solid #2F4558;color:#2F4558;display:inline-flex;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif!important;font-size:16px;font-weight:600}.px-steps em{display:block;font-style:normal;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#2F4558;font-weight:600;margin:0 0 6px}.px-fees{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:#DDE2E7;border:1px solid #DDE2E7}.px-fee{background:#fff;padding:30px 26px 28px}.px-fee p{margin:0;font-size:14.5px;line-height:1.55;color:#56606A}.px-fee p.px-fee-k{font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;color:#56606A;min-height:2.6em}.px-fee p.px-fee-n{font-family:\"Gilda Display\",Georgia,serif!important;font-size:68px;line-height:1;color:#1E2328;margin:10px 0 14px}.px-fee ul{list-style:none;margin:16px 0 0;padding:14px 0 0;border-top:1px solid #DDE2E7;font-size:14px;line-height:1.5;color:#56606A}.px-fee li{position:relative;padding:0 0 8px 20px}.px-fee li:before{content:\"\";position:absolute;left:0;top:7px;width:9px;height:5px;border-left:2px solid #2F4558;border-bottom:2px solid #2F4558;transform:rotate(-45deg)}.px-fee.px-dark{background:#1E2328}.px-fee.px-dark p,.px-fee.px-dark p.px-fee-k{color:rgba(255,255,255,.85)}.px-fee.px-dark p.px-fee-n{color:#fff}@media (max-width:1000px){.px-fees{grid-template-columns:1fr 1fr}}@media (max-width:600px){.px-fee{padding:20px 16px}.px-fee p.px-fee-n{font-size:46px}.px-fee ul{display:none}.px-fee p{font-size:13.5px}.px-fee p.px-fee-k{font-size:11px}html.px2-fees .px-hero h1{font-size:27px}}html.px2-fees .ae-page,html.px2-sell .ae-page{padding-top:0!important}html.px2-fees #ae-com{display:none!important}html.px2-wait .ae-page{opacity:0}.px-sellhero{position:relative;background:#1E2328!important;overflow:hidden}.px-sellhero>.px-sellbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.px-sellhero:before{content:\"\";position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(22,26,30,.92) 0%,rgba(22,26,30,.78) 55%,rgba(22,26,30,.5) 100%)}.px-sellhero>*:not(.px-sellbg){position:relative;z-index:2}.px-sellhero h1{color:#fff!important}.px-sellhero h1+p{color:rgba(255,255,255,.9)!important}.px-sellhero .px-kick{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.8);margin:0 0 12px}.ae-page>section.px-b,.ae-page>section.px-hero{padding-left:0!important;padding-right:0!important}" + "</style>"), PX_NONE = new Uint8Array(0);
const pxDec = new TextDecoder();
const pxTxt = (b, a, z) => pxDec.decode(b.subarray(a, z));
const PX_P = { main: fxBytes("<main"), mainEnd: fxBytes("</main>"), crumbs: fxBytes('<div class="crumbs">'), layout: fxBytes('<div class="layout">'), article: fxBytes("<article>"), meta: fxBytes('<div class="meta">'),
  div: fxBytes("</div>"), fig: fxBytes('<figure class="ae-hero-img tp-photo"'), figEnd: fxBytes("</figure>"), e1: fxBytes('<h2 id="e1"'), e2: fxBytes('<h2 id="e2"'), e3: fxBytes('<h2 id="e3"'), e4: fxBytes('<h2 id="e4"'),
  h2: fxBytes("</h2>"), link: fxBytes("/guides/commercial-land-and-property-types"), linkNew: fxBytes("/commercial"), l1: fxBytes('">Commercial<'), l2: fxBytes('\\">Commercial<'), l3: fxBytes(">Commercial property<"),
  title: fxBytes("<title>"), titleEnd: fxBytes("</title>"), desc: fxBytes('<meta name="description" content="'), canon: fxBytes('<link rel="canonical" href="'), ogt: fxBytes('<meta property="og:title" content="'),
  ogd: fxBytes('<meta property="og:description" content="'), ogu: fxBytes('<meta property="og:url" content="'), q: fxBytes('"'), ld: fxBytes('<script type="application/ld+json">'), ldEnd: fxBytes("</script>") };
// Local photos the site already uses (town-photos block): id, what it shows, which part to keep in view.
const PX_PHOTO = {
  homes: ["1584132214649-86e5d5f185c9", "Red-brick terraced houses on Tunstall Road, Burslem, Stoke-on-Trent", "50% 55%"],
  bham: ["1719669753130-38c2245c014b", "Narrowboats in the canal basin near Brindleyplace, central Birmingham", "50% 50%"],
  walsall: ["1653478344992-f6766a5c985f", "Victorian red-brick buildings in Walsall", "50% 60%"],
  solihull: ["1697055783300-c9b593501aa7", "Solihull town centre from the air, with a church spire among autumn trees", "50% 55%"],  leam: ["1771153607888-b144a86a2d8f", "A church spire and red-brick houses above the river in Leamington Spa", "50% 50%"],
};
const pxU = (id, w) => "https://images.unsplash.com/photo-" + id + "?w=" + w + "&amp;q=72&amp;auto=format&amp;fit=crop";
function pxImg(k, top) {
  const p = PX_PHOTO[k];
  return '<img src="' + pxU(p[0], top ? 1400 : 960) + '" srcset="' + (top ? [640, 960, 1400, 1920] : [640, 960]).map((w) => pxU(p[0], w) + " " + w + "w").join(", ") + '" sizes="' + (top ? "100vw" : "(max-width: 900px) 94vw, 620px") +
    '" alt="' + p[1] + '" width="1600" height="700"' + (top ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"') + ' style="object-position:' + p[2] + '" onerror="this.remove()">';
}
const pxIco = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
const PX_I = {
  house: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6", camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z", doc: "M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-5",
  key: "M14 9a5 5 0 11-10 0 5 5 0 0110 0zM12.5 12.5L21 21M17 17l2-2M19.5 19.5l1.5-1.5", tag: "M3 12V4h8l10 10-8 8zM7.5 8h.01",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  fork: "M12 21v-7M12 14c0-4-6-3-6-8V3M12 14c0-4 6-3 6-8V3M3.5 5.5L6 3l2.5 2.5M15.5 5.5L18 3l2.5 2.5", id: "M3 6h18v12H3zM7 15c0-2 1.5-3 3-3s3 1 3 3M10 12a2 2 0 100-4 2 2 0 000 4M15 10h3M15 13h3",
  shop: "M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6", office: "M5 21V3h10v18M15 9h4v12M8 7h1M11 7h1M8 11h1M11 11h1M8 15h1M11 15h1M3 21h18",
  layers: "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5", pin: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  bed: "M3 18V7M3 12h18v6M21 18v-3a3 3 0 00-3-3H9v-1a2 2 0 00-2-2H3M3 18h18", chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
};
// Sold homes shown together. The heading and line say where these homes are, so they are true on any page.
const PX_SOLD = {
  stoke: { h: "Recently sold in Stoke-on-Trent", p: "Homes sold in Longton and Fenton.", a: "Homes sold through our estate agency in Longton and Fenton.", s: ["market-street-longton-3-bed", "drayton-road-longton", "foley-street-fenton"] },
  wm: { h: "Recently sold in the West Midlands", p: "Homes sold in Halesowen and Netherton.", a: "Homes sold through our estate agency in Halesowen and Netherton.", s: ["downing-street-halesowen", "century-way-halesowen", "cradley-park-road-netherton"] },
  mix: { h: "Recently sold", p: "Homes sold across Staffordshire and the West Midlands.", a: "Homes sold through our estate agency across Staffordshire and the West Midlands.", s: ["downing-street-halesowen", "drayton-road-longton", "foley-street-fenton"] },
  all: { h: "Recently sold", p: "Homes sold across Staffordshire and the West Midlands.", s: ["downing-street-halesowen", "drayton-road-longton", "century-way-halesowen", "foley-street-fenton", "cradley-park-road-netherton", "market-street-longton-3-bed"] },
};
// Which sold homes each town page shows: the nearest ones.
const PX_TOWNS = { "stoke-on-trent": "stoke", "newcastle-under-lyme": "stoke", staffordshire: "stoke", stafford: "stoke", cannock: "stoke", lichfield: "stoke", "burton-upon-trent": "stoke", tamworth: "stoke",
  birmingham: "wm", dudley: "wm", "west-bromwich": "wm", wolverhampton: "wm", walsall: "wm", solihull: "wm", "sutton-coldfield": "wm", coventry: "wm", warwickshire: "mix", "leamington-spa": "mix", nuneaton: "mix", rugby: "mix" };
const PX_MADE = {};
// The sold strip, or "" when any of its homes is no longer in the sold list (then the page simply has no strip).
function pxSold(key, cls, auc) {
  const id = key + "|" + cls + (auc ? "|a" : "");
  if (PX_MADE[id] !== undefined) return PX_MADE[id];
  let out = "";
  try {
    const g = PX_SOLD[key], list = typeof RS_SOLD !== "undefined" && typeof rsSoldCard === "function" ? g.s.map((s) => RS_SOLD.find((x) => x.slug === s)) : [];
    if (list.length && list.every(Boolean)) out = '<section class="px-sold' + (cls ? " " + cls : "") + '"><div class="px-band px-tight"><div class="px-head"><div><h2>' + g.h + "</h2><p>" + (auc && g.a ? g.a : g.p) +
      '</p></div><a href="/sold">See all sold homes</a></div><ul class="hx-ours-grid hx-ours-3">' + list.map(rsSoldCard).join("") + "</ul></div></section>";
  } catch (e) { out = ""; }
  return (PX_MADE[id] = out);
}
const pxBtn = (cls, text, href) => '<a class="px-btn ' + cls + '" href="' + href + '">' + text + "</a>";
function pxHero(o) {
  return '<section class="px-hero ' + o.k + (o.img ? "" : " px-nop") + '">' + (o.img || "") + '<div class="px-hero-in"><p class="px-crumbs">' + o.crumbs + "</p>" + (o.kick ? '<p class="px-kick">' + o.kick + "</p>" : "") + "<h1>" + o.h1 +
    '</h1><p class="px-lede">' + o.lede + '</p><div class="px-btns">' + o.btns + "</div>" + (o.facts && o.facts.length ? '<ul class="px-facts">' + o.facts.map((f) => "<li>" + f + "</li>").join("") + "</ul>" : "") + "</div></section>";
}
// The page's own breadcrumb, heading, first lines and short facts, read from the small piece of the page that holds them.
function pxTop(t) {
  const cr = /<div class="crumbs">([\s\S]*?)<\/div>/.exec(t), h1 = /<h1>([\s\S]*?)<\/h1>/.exec(t), le = /<p class="lede">([\s\S]*?)<\/p>/.exec(t), me = /<div class="meta">([\s\S]*?)<\/div>/.exec(t);
  if (!cr || !h1 || !le || /<h1>/.test(t.slice(h1.index + 4))) return null;
  const facts = me ? [...me[1].matchAll(/<span>([\s\S]*?)<\/span>/g)].map((x) => x[1].replace(/<[^>]+>/g, "").trim()).filter(Boolean) : [];
  return { crumbs: cr[1].trim(), h1: h1[1].trim(), lede: le[1].trim(), facts };
}
const pxGt = (b, at) => b.indexOf(62, at) + 1;
// /estate-agency
function pxRes(b, head, body) {
  const P = PX_P, m = fxFind(b, P.main, head, body);
  if (m < 0) return null;
  const at = pxGt(b, m), c = fxFind(b, P.crumbs, at, body), lay = c < 0 ? -1 : fxFind(b, P.layout, c, body);
  if (lay < 0 || lay - c > 8000) return null;
  const e1 = fxFind(b, P.e1, lay, body), e2 = e1 < 0 ? -1 : fxFind(b, P.e2, e1, body), e3 = e2 < 0 ? -1 : fxFind(b, P.e3, e2, body), e4 = e3 < 0 ? -1 : fxFind(b, P.e4, e3, body);
  const h3 = e4 < 0 ? -1 : fxFind(b, P.h2, e3, e4);
  if (h3 < 0 || e3 - e1 > 12000 || e4 - e3 > 12000) return null;
  const t = pxTop(pxTxt(b, c, lay)), why = pxTxt(b, e1, e2), how = pxTxt(b, e2, e3), inc = pxTxt(b, pxGt(b, e3), h3);
  const li = /<li><b>([^<]*)<\/b>([\s\S]*?)<\/li>/g, steps = [...how.matchAll(li)], tiles = [...why.matchAll(li)], intro = /<p>([\s\S]*?)<\/p>/.exec(why);
  if (!t || steps.length < 3 || steps.length > 6 || tiles.length < 3 || tiles.length > 8 || !inc || /</.test(inc)) return null;
  const name = (x) => x[1].trim().replace(/\.$/, ""), si = [PX_I.house, PX_I.camera, PX_I.eye, PX_I.doc, PX_I.key, PX_I.tag], ti = [PX_I.tag, PX_I.shield, PX_I.id, PX_I.user, PX_I.fork, PX_I.doc, PX_I.eye, PX_I.key];
  const top = pxHero({ k: "px-k-res", img: pxImg("homes", true), crumbs: t.crumbs, kick: "Estate agency &middot; sales only", h1: t.h1, lede: t.lede, facts: t.facts,
    btns: pxBtn("px-w", "Get a free valuation", "/sell#form") + pxBtn("px-o", "See how it works", "#px-how") }) + pxSold("all", "") +
    '<section class="px-grey" id="px-how"><div class="px-band"><div class="px-head"><div><h2>How it works</h2><p>From the first visit to the day the keys are handed over.</p></div></div><ol class="px-steps px-n' + steps.length + '">' +
    steps.map((x, i) => "<li>" + pxIco(si[i]) + "<b>" + name(x) + "</b><span>" + x[2].trim() + "</span></li>").join("") + "</ol></div></section>" +
    '<section><div class="px-band"><div class="px-head"><div><h2>Why sell with us</h2>' + (intro ? "<p>" + intro[1].trim() + "</p>" : "") + '</div></div><ul class="px-tiles">' +
    tiles.map((x, i) => "<li>" + pxIco(ti[i]) + "<b>" + name(x) + "</b><span>" + x[2].trim() + "</span></li>").join("") +
    '<li class="px-dark px-cta"><b>Want a figure for your home?</b><span>A written valuation within one working day, free and with no obligation.</span>' + pxBtn("px-w", "Get a free valuation", "/sell#form") + "</li></ul></div></section>";
  return [[at, 0, fxBytes(top)], [c, lay - c, PX_NONE], [e1, e3 - e1, PX_NONE], [e3, h3 + P.h2.length - e3, fxBytes('<details class="px-fold"><summary>' + inc + "</summary><div>")], [e4, 0, fxBytes("</div></details>")]];
}
// /estate-agents-<town>
function pxTown(b, head, body, slug) {
  const key = PX_TOWNS[slug], P = PX_P, m = key ? fxFind(b, P.main, head, body) : -1;
  if (m < 0) return null;
  const at = pxGt(b, m), c = fxFind(b, P.crumbs, at, body), cz = c < 0 ? -1 : fxFind(b, P.div, c, body), art = cz < 0 ? -1 : fxFind(b, P.article, cz, body);
  if (art < 0 || art - c > 3000) return null;
  const a0 = art + P.article.length, me = fxFind(b, P.meta, a0, body), mz = me < 0 ? -1 : fxFind(b, P.div, me, body);
  if (mz < 0 || mz - a0 > 5000) return null;
  let end = mz + P.div.length, img = "";
  const fig = fxFind(b, P.fig, end, end + 24 + P.fig.length), fz = fig < 0 ? -1 : fxFind(b, P.figEnd, fig, fig + 5000);
  if (fz > -1 && !pxTxt(b, end, fig).trim()) {
    const tag = /<img [^>]*>/.exec(pxTxt(b, fig, fz));
    if (tag) { img = tag[0].replace(/ sizes="[^"]*"/, ' sizes="100vw"').replace(/ onerror="[^"]*"/, ' onerror="this.remove()"'); end = fz + P.figEnd.length; }
  }
  const t = pxTop(pxTxt(b, c, end));
  if (!t) return null;
  const top = pxHero({ k: "px-k-town", img, crumbs: t.crumbs, kick: "Estate agency &middot; sales only", h1: t.h1, lede: t.lede, facts: t.facts,
    btns: pxBtn("px-w", "Get a free valuation", "/sell#form") + pxBtn("px-o", "See what homes sell for", "/house-prices/" + slug) }) + pxSold(key, "");
  return [[at, 0, fxBytes(top)], [c, cz + P.div.length - c, PX_NONE], [a0, end - a0, PX_NONE]];
}
// /commercial: the middle of the page. Made once.
let PX_COM = null;
function pxComMain() {
  if (PX_COM) return PX_COM;
  const tile = (x) => "<li>" + pxIco(x[0]) + "<b>" + x[1] + "</b><span>" + x[2] + "</span></li>", guide = (x) => '<li><a class="px-t" href="/guides/' + x[0] + '"><b>' + x[1] + "</b><span>" + x[2] + "</span></a></li>";
  let band = "";
  try {
    band = gfBand("seller").replace('aria-label="Request a free valuation"', 'aria-label="Tell us about your commercial property"').replace("<h2>Request a free valuation</h2>", "<h2>Tell us about your commercial property</h2>")
      .replace(/(<div class="gf-copy"><h2>[^<]*<\/h2><p>)[^<]*(<\/p>)/, "$1Say what it is and where, and we will come back to you within one working day with a written appraisal. It is free and there is no obligation.$2")
      .replace("<li>A written valuation, for the open market and for auction</li>", "<li>A written appraisal, for the open market and for auction</li>").replace(">Request my free valuation</button>", ">Request my free appraisal</button>");
  } catch (e) { band = ""; }
  const html = '<main class="px-com">' + pxHero({ k: "px-k-com", img: pxImg("bham", true), crumbs: '<a href="/">Home</a><span>/</span>Commercial', kick: "Commercial property &middot; sales only",
    h1: "Sell commercial property with clear advice and no surprises",
    lede: "Shops, offices, mixed-use buildings, land and going concerns across Staffordshire and the West Midlands. One named person, a written recommendation and every cost set out before you sign.",
    facts: ["Free written appraisal", "Open market or auction", "Nothing to pay upfront"], btns: pxBtn("px-w", "Ask for a free appraisal", band ? "#gf" : "/contact") + pxBtn("px-o", "Read the commercial guides", "#px-guides") }) +
    '<section><div class="px-band"><div class="px-head"><div><h2>What we sell</h2><p>Tell us what you have and we will say plainly how we would market it and what we think it will fetch.</p></div></div><ul class="px-tiles">' +
    [[PX_I.shop, "Shops and retail units", "High street units, parades and takeaways, vacant or let."], [PX_I.office, "Offices", "Whole buildings, floors and converted houses."],
      [PX_I.layers, "Mixed-use buildings", "A shop with flats above, part let or part vacant."], [PX_I.pin, "Land and development sites", "With planning, without planning, or with a pre-application answer."],
      [PX_I.bed, "Hospitality and going concerns", "Hotels, restaurants and cafes sold with or without the business."], [PX_I.chart, "Tenanted investments", "Sold on the income, with the leases set out for buyers."]].map(tile).join("") + "</ul></div></section>" +
    '<section class="px-grey"><div class="px-band"><div class="px-head"><div><h2>Two ways to sell</h2><p>We look at the property first, then recommend one route in writing. You choose.</p></div></div><div class="px-routes">' +
    '<div class="px-route">' + pxImg("walsall", false) + '<div class="px-route-in"><small>Open market</small><h3>Private treaty sale</h3><ul><li>Marketed to occupiers, investors and developers</li><li>Accompanied viewings and every offer reported to you</li>' +
    "<li>Suits let investments and property with a clear market price</li></ul>" + pxBtn("px-s", "Ask for an appraisal", band ? "#gf" : "/contact") + "</div></div>" +
    '<div class="px-route">' + pxImg("solihull", false) + '<div class="px-route-in"><small>Auction</small><h3>Sale by auction</h3><ul><li>A fixed date, with exchange when the hammer falls</li><li>Suits vacant units, land, short leases and property that needs work</li>' +
    "<li>Our first auction is in late June 2027</li></ul>" + pxBtn("px-s", "How our auctions work", "/auctions") + "</div></div></div></div></section>" + band +
    '<section id="px-guides"><div class="px-band"><div class="px-head"><div><h2>Commercial guides</h2><p>Plain-English reading before you decide.</p></div></div><ul class="px-tiles">' +
    [["selling-a-development-site-with-planning", "Selling a development site with planning", "The four types of permission and what buyers ask for."], ["selling-land-without-planning", "Selling land without planning", "Hope value, overage and subject-to-planning sales."],
      ["buying-commercial-property-use-classes-and-leases", "Commercial: use classes and leases", "What the use class allows and what the lease is worth."], ["commercial-property-costs-tax-and-checks", "Commercial: costs, tax and checks", "VAT, Stamp Duty, business rates, EPC and asbestos."],
      ["selling-a-house-flat-or-hmo", "Selling a house, a flat or an HMO", "What differs between the three."]].map(guide).join("") +
    '<li class="px-dark"><a class="px-t" href="/guides/commercial-land-and-property-types"><b>All commercial guides</b><span>Planning, use classes, leases, tax and checks.</span></a></li></ul></div></section></main>';
  return (PX_COM = fxBytes(html));
}
const PX_COM_TITLE = "Commercial property sales in Staffordshire and the West Midlands | Assured Estates";
const PX_COM_DESC = "Sell a shop, office, mixed-use building, land or going concern with Assured Estates. A free written appraisal, a clear recommendation between the open market and auction, and every cost set out before you sign.";
// The frame page's bytes with its middle and its title lines swapped for the Commercial page's, or null.
function pxComPage(b) {
  const P = PX_P, head = fxFind(b, FX_P.head, 0), m = head < 0 ? -1 : fxFind(b, P.main, head), z = m < 0 ? -1 : fxFind(b, P.mainEnd, m);
  if (z < 0 || fxFind(b, P.main, m + 1) > -1) return null;
  const edits = [], swap = (open, close, val) => { const a = fxFind(b, open, 0, head), s = a + open.length, e = a < 0 ? -1 : fxFind(b, close, s, head); if (e > -1) edits.push([s, e - s, fxBytes(val)]); };
  swap(P.title, P.titleEnd, PX_COM_TITLE); swap(P.desc, P.q, PX_COM_DESC); swap(P.canon, P.q, "https://assuredestates.co.uk/commercial");
  swap(P.ogt, P.q, PX_COM_TITLE); swap(P.ogd, P.q, PX_COM_DESC); swap(P.ogu, P.q, "https://assuredestates.co.uk/commercial");
  // the frame page's own data block describes the frame page, so it goes
  const ld = fxFind(b, P.ld, 0, head), lz = ld < 0 ? -1 : fxFind(b, P.ldEnd, ld, head);
  if (lz > -1) edits.push([ld, lz + P.ldEnd.length - ld, PX_NONE]);
  if (edits.length < 4) return null;
  edits.push([m, z + P.mainEnd.length - m, pxComMain()]);
  edits.sort((x, y) => x[0] - y[0]);
  for (let i = 1; i < edits.length; i++) if (edits[i][0] < edits[i - 1][0] + edits[i - 1][1]) return null;
  return fxSplice(b, edits);
}
async function pxCommercial(request, env, ctx, inner) {
  const url = new URL(request.url), hd = new Headers({ accept: "text/html" }), ck = request.headers.get("cookie"), ua = request.headers.get("user-agent");
  if (ck) hd.set("cookie", ck);
  if (ua) hd.set("user-agent", ua);
  const res = await inner.fetch(new Request(url.origin + "/glossary", { headers: hd }), env, ctx);
  if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return null;
  const page = pxComPage(new Uint8Array(await res.arrayBuffer())), out = page ? fxPage(page, "/commercial") : null;
  if (!out) return null;
  const oh = new Headers(res.headers); oh.delete("content-length"); oh.delete("etag"); oh.delete("last-modified");
  oh.set("content-type", "text/html; charset=utf-8"); oh.set("cache-control", "public, max-age=300");
  return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: oh });
}
// The header's Commercial links (the word in the bar, and "Commercial property" in the menus) open the new page.
// Also inside the five pages that rebuild themselves, where the header sits in a template a second time.
function pxLinks(b, from, to, edits) {
  const P = PX_P, n = P.link.length;
  let i = fxFind(b, P.link, from, to), count = 0;
  while (i > -1 && count < 12) {
    const z = i + n, hit = (pat) => fxFind(b, pat, z, z + pat.length) === z;
    if (hit(P.l1) || hit(P.l2) || hit(P.l3)) { edits.push([i, n, P.linkNew]); count++; }
    i = fxFind(b, P.link, z, to);
  }
}
// For the report pages' Worker (assured-reports). It borrows its frame from /glossary, naming itself in the request;
// that one request also gets the sold strips and the top photos (fronts of homes in the sold list), so the report
// pages show the same cards as the rest of the site and a home that leaves the list leaves them too.
const PX_FEED_PHOTO = { stoke: { rep: ["foley-street-fenton", "50% 50%"], val: ["drayton-road-longton", "50% 45%"] }, wm: { rep: ["cradley-park-road-netherton", "50% 45%"], val: ["downing-street-halesowen", "50% 45%"] } };
let PX_FEED = null;
function pxFeed() {
  if (PX_FEED) return PX_FEED;
  const out = {}, home = (x) => {
    const h = typeof RS_SOLD !== "undefined" ? RS_SOLD.find((y) => y.slug === x[0]) : null;
    if (!h) return "";
    const u = "/sold-media/" + h.slug + "/01";
    return '<img src="' + u + '.jpg" srcset="' + u + "-s.jpg 800w, " + u + '.jpg 1400w" sizes="100vw" alt="' + h.kind + " on " + h.street + ", " + h.town + (h.ours ? ", sold by Assured Estates" : "") +
      '" width="1400" height="1050" loading="eager" fetchpriority="high" style="object-position:' + x[1] + '" onerror="this.remove()">';
  };
  for (const k of ["stoke", "wm", "mix"]) out[k] = { sold: pxSold(k, "px-grey"), rep: PX_FEED_PHOTO[k] ? home(PX_FEED_PHOTO[k].rep) : "", val: PX_FEED_PHOTO[k] ? home(PX_FEED_PHOTO[k].val) : "" };
  return (PX_FEED = fxBytes('<template id="px-feed">' + JSON.stringify(out).replace(/</g, "\\u003c") + "</template>"));
}
// ---- Pictures v2 (21 December 2026): local auction pages, About, guides. Fees and Sell are reworked in the browser. ----
const PX2 = { st: fxBytes('<div class="aap-st">'), cta: fxBytes('<div class="aap-cta">'), u5: fxBytes('<h2 id="u5">'), ol: fxBytes('<ol class="bj-pl">'), olEnd: fxBytes("</ol>"), prose: fxBytes('<div class="prose">'),
  s1: fxBytes('<h2 id="s1">'), s2: fxBytes('<h2 id="s2">'), s3v: fxBytes('<h2 id="s3v">'), wrapCta: fxBytes('<div class="wrap"><div class="cta">') };
// Tells the site's photo script that the page already has its top photo, so it adds no second one.
const PX_STOP = '<i class="ae-hero-img" hidden></i>';
Object.assign(PX_I, { gavel: "M13 4l7 7M9 8l7 7M11 6l-6 6 3 3 6-6M14.5 13.5L21 20M3 21h9", clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  people: "M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5", scale: "M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z" });
// Guides with no town photo of their own get one of the site's real local street photos, by guide section.
const PX_SEC = { "auction-basics": "walsall", buying: "homes", selling: "leam", "selling-situations": "homes", "legal-checks": "solihull", "finance-and-tax": "bham", "commercial-land-and-property-types": "walsall" };
// The top of an ordinary page: where its breadcrumb, heading, first lines, facts and (if it follows them) its own photo are.
function pxHead(b, head, body) {
  const P = PX_P, m = fxFind(b, P.main, head, body);
  if (m < 0) return null;
  const at = pxGt(b, m), c = fxFind(b, P.crumbs, at, body), cz = c < 0 ? -1 : fxFind(b, P.div, c, body), art = cz < 0 ? -1 : fxFind(b, P.article, cz, body);
  if (art < 0 || art - c > 3000) return null;
  const a0 = art + P.article.length, me = fxFind(b, P.meta, a0, body), mz = me < 0 ? -1 : fxFind(b, P.div, me, body);
  if (mz < 0 || mz - a0 > 5000) return null;
  let end = mz + P.div.length, img = "";
  const fig = fxFind(b, P.fig, end, end + 24 + P.fig.length), fz = fig < 0 ? -1 : fxFind(b, P.figEnd, fig, fig + 5000);
  if (fz > -1 && !pxTxt(b, end, fig).trim()) {
    const tag = /<img [^>]*>/.exec(pxTxt(b, fig, fz));
    if (tag) { img = tag[0].replace(/ sizes="[^"]*"/, ' sizes="100vw"').replace(/ onerror="[^"]*"/, ' onerror="this.remove()"'); end = fz + P.figEnd.length; }
  }
  const t = pxTop(pxTxt(b, c, end));
  return t ? { at, c, cz: cz + P.div.length, a0, end, img, t } : null;
}
// /property-auction-<place>
function pxAuction(b, head, body, slug) {
  const H = pxHead(b, head, body), P = PX_P, Q = PX2;
  if (!H) return null;
  const st = fxFind(b, Q.st, H.end, H.end + 6000), ct = st < 0 ? -1 : fxFind(b, Q.cta, st, st + 1500), ctz = ct < 0 ? -1 : fxFind(b, P.div, ct, ct + 800);
  const u5 = ctz < 0 ? -1 : fxFind(b, Q.u5, ctz, body), ol = u5 < 0 ? -1 : fxFind(b, Q.ol, u5, u5 + 200), olz = ol < 0 ? -1 : fxFind(b, Q.olEnd, ol, ol + 4000);
  if (olz < 0) return null;
  const stats = [...pxTxt(b, st, ct).matchAll(/<div><b>([^<]*)<\/b><span>([^<]*)<\/span><\/div>/g)], btns = [...pxTxt(b, ct, ctz).matchAll(/<a class="[^"]*" href="([^"]*)">([^<]*)<\/a>/g)];
  const steps = [...pxTxt(b, ol, olz).matchAll(/<li><b>([^<]*)<\/b><span>([\s\S]*?)<\/span><\/li>/g)], t = H.t, key = PX_TOWNS[slug] || "mix";
  if (stats.length !== 3 || !btns.length || btns.length > 2 || steps.length < 3 || steps.length > 6) return null;
  const si = [PX_I.house, PX_I.camera, PX_I.eye, PX_I.gavel, PX_I.key, PX_I.doc];
  const top = pxHero({ k: "px-k-art px-k-auc", img: H.img, crumbs: t.crumbs, kick: "Property auctions", h1: t.h1, lede: t.lede, facts: t.facts.slice(0, 2),
    btns: btns.map((x, i) => pxBtn(i ? "px-o" : "px-w", x[2], x[1])).join("") }) + PX_STOP +
    '<section id="px-how"><div class="px-band"><div class="px-stats">' + stats.map((x) => "<div><b>" + x[1] + "</b><span>" + x[2] + "</span></div>").join("") +
    '</div><div class="px-head"><div><h2>How it works</h2><p>From the first visit to completion, with one named person throughout.</p></div></div><ol class="px-steps px-n' + steps.length + '">' +
    steps.map((x, i) => "<li>" + pxIco(si[i]) + "<b>" + x[1].trim() + "</b><span>" + x[2].trim() + "</span></li>").join("") + "</ol></div></section>" + pxSold(key, "px-grey", true);
  return [[H.at, 0, fxBytes(top)], [H.c, H.cz - H.c, PX_NONE], [H.a0, H.end - H.a0, PX_NONE], [st, ctz + P.div.length - st, PX_NONE], [u5, olz + Q.olEnd.length - u5, PX_NONE]];
}
// /about
function pxAbout(b, head, body) {
  const H = pxHead(b, head, body), Q = PX2;
  if (!H) return null;
  const pr = fxFind(b, Q.prose, H.end, H.end + 60), s1 = pr < 0 ? -1 : fxFind(b, Q.s1, pr, pr + 4000), s2 = s1 < 0 ? -1 : fxFind(b, Q.s2, s1, s1 + 6000), s3 = s2 < 0 ? -1 : fxFind(b, Q.s3v, s2, s2 + 6000);
  if (s3 < 0) return null;
  const part = (T) => ({ h: /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(T), ps: [...T.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((x) => x[1].trim()), li: [...T.matchAll(/<li>\s*<b>([^<]*)<\/b>([\s\S]*?)<\/li>/g)], n: T.split("<li").length - 1 });
  const intro = /<p>([\s\S]*?)<\/p>/.exec(pxTxt(b, pr + Q.prose.length, s1)), A = part(pxTxt(b, s1, s2)), B = part(pxTxt(b, s2, s3)), t = H.t;
  const ok = (x) => x.h && x.li.length >= 3 && x.li.length <= 6 && x.li.length === x.n;
  if (!ok(A) || !ok(B)) return null;
  const band = (x, grey, icons, cls, lead) => "<section" + (grey ? ' class="px-grey"' : "") + '><div class="px-band">' + (lead ? '<p class="px-intro">' + lead + "</p>" : "") + '<div class="px-head"><div><h2>' + x.h[1].trim() + "</h2>" +
    x.ps.map((q) => "<p>" + q + "</p>").join("") + '</div></div><ul class="px-tiles' + (cls ? " " + cls : "") + (x.li.length % 3 === 2 ? " px-c5" : "") + '">' +
    x.li.map((l, i) => "<li>" + pxIco(icons[i]) + "<b>" + l[1].trim().replace(/[.:]$/, "") + "</b><span>" + l[2].trim() + "</span></li>").join("") + "</ul></div></section>";
  const top = pxHero({ k: "px-k-art px-k-about", img: pxImg("solihull", true), crumbs: t.crumbs, kick: "Our story", h1: t.h1, lede: t.lede,
    facts: t.facts.slice(1).concat(["Founded by three landlords"]), btns: pxBtn("px-w", "Get a free valuation", "/sell#form") + pxBtn("px-o", "See what we have sold", "/sold") }) + PX_STOP +
    band(A, false, [PX_I.chart, PX_I.doc, PX_I.tag, PX_I.people, PX_I.clock, PX_I.eye], "", intro ? intro[1].trim() : "") + band(B, true, [PX_I.tag, PX_I.shield, PX_I.doc, PX_I.user, PX_I.pin, PX_I.key], "px-inv") + pxSold("mix", "");
  return [[H.at, 0, fxBytes(top)], [H.c, H.cz - H.c, PX_NONE], [H.a0, s3 - H.a0, Q.prose]];
}
// /guides/<guide> (the pages with an article; the hub and the section lists are left alone)
function pxGuide(b, head, body, slug) {
  const H = pxHead(b, head, body);
  if (!H) return null;
  const t = H.t;
  let img = H.img;
  if (!img) {
    const sec = /stoke-on-trent/.test(slug) ? "homes" : PX_SEC[slug] || PX_SEC[([...t.crumbs.matchAll(/href="\/guides\/([^"\/]+)\/?"/g)].map((x) => x[1]).find((x) => PX_SEC[x])) || ""] || "leam";
    img = pxImg(sec, true);
  }
  const edits = [[H.at, 0, fxBytes(pxHero({ k: "px-k-art px-k-gd", img, crumbs: t.crumbs, kick: "Guide", h1: t.h1, lede: t.lede, facts: t.facts.slice(0, 3),
    btns: pxBtn("px-w", "Get a free valuation", "/sell#form") + pxBtn("px-o", "See what we have sold", "/sold") }) + PX_STOP)], [H.c, H.cz - H.c, PX_NONE], [H.a0, H.end - H.a0, PX_NONE]];
  const w = fxFind(b, PX2.wrapCta, H.end, body), strip = w < 0 ? "" : pxSold("mix", "px-grey");
  if (strip) edits.push([w, 0, fxBytes(strip)]);
  return edits;
}
// The page-specific picture edits for this address, or null.
function pxEdits(b, p, head, body) {
  if (p === "/estate-agency") return pxRes(b, head, body);
  if (p === "/commercial") return [];
  if (p.indexOf("/estate-agents-") === 0) return pxTown(b, head, body, p.slice(15));
  if (p.indexOf("/property-auction-") === 0) return pxAuction(b, head, body, p.slice(18));
  if (p === "/about") return pxAbout(b, head, body);
  if (p.indexOf("/guides/") === 0 && p.indexOf("/", 8) < 0) return pxGuide(b, head, body, p.slice(8));
  if (p === "/fees" || p === "/sell") { const strip = pxSold("mix", "px-grey"); return strip ? [[body, 0, fxBytes('<template id="px-strip">' + strip + "</template>")]] : []; }
  return null;
}
function pxSitemap(text) {
  const u = "https://assuredestates.co.uk/commercial";
  if (text.includes(u + "</loc>") || !text.includes("</urlset>")) return text;
  return text.replace("</urlset>", "<url><loc>" + u + "</loc><lastmod>2026-12-20</lastmod></url></urlset>");
}
// ---- end of Pictures v1 ----
// The page's bytes with the fixes slotted in, or null to leave the page exactly as it is.
function fxPage(b, p, feed) {
  const head = fxFind(b, FX_P.head, 0);
  if (head < 0 || fxFind(b, FX_P.done, 0, head + 1) > -1) return null;
  const body = fxFind(b, FX_P.body, head, undefined, true);
  if (body < 0) return null;
  const edits = [[head, 0, FX_HEAD]];
  if (p === "/") {
    const a = fxFind(b, FX_P.route, head, body);
    if (a > -1 && fxFind(b, FX_P.route, a + 1, body) < 0) edits.push([a, FX_P.route.length, FX_P.routeNew]);
  } else if (p === "/sold" || p.indexOf("/sold/") === 0) {
    const m = fxFind(b, FX_P.main, head, body), band = fxBand();
    if (band && m > -1 && fxFind(b, FX_P.main, m + 1, body) < 0 && fxFind(b, FX_P.css, 0, head) > -1 && fxFind(b, FX_P.form, head, body) < 0) edits.push([m + FX_P.main.length, 0, band]);
  }
  if (PX_ON) {
    try {
      const px = pxEdits(b, p, head, body);
      if (px) { edits.push([head, 0, PX_STYLE]); for (const e of px) edits.push(e); }
    } catch (e) {}
    try { pxLinks(b, head, body, edits); } catch (e) {}
    if (feed) { try { edits.push([body, 0, pxFeed()]); } catch (e) {} }
  }
  edits.push([body, 0, FX_TAIL]);
  edits.sort((x, y) => x[0] - y[0]);
  for (let i = 1; i < edits.length; i++) if (edits[i][0] < edits[i - 1][0] + edits[i - 1][1]) return null;
  return fxSplice(b, edits);
}
async function fxFetch(request, env, ctx, inner) {
  if (!FX_ON) return inner.fetch(request, env, ctx);
  if (PX_ON && (request.method === "GET" || request.method === "HEAD")) {
    try { if (new URL(request.url).pathname === "/commercial") { const r = await pxCommercial(request, env, ctx, inner); if (r) return r; } } catch (e) {}
  }
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || (request.method !== "GET" && request.method !== "HEAD")) return res;
    const url = new URL(request.url), p = url.pathname;
    if (PX_ON && p === "/sitemap.xml" && request.method === "GET" && res.status === 200) {
      const spare = res.clone();
      try { const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); return new Response(pxSitemap(await res.text()), { status: 200, headers: hd }); } catch (e) { return spare; }
    }
    if (res.status === 404 && p.length > 1 && p.endsWith("/")) return Response.redirect(url.origin + (p.replace(/\/+$/, "") || "/") + url.search, 301);
    if (request.method !== "GET" || (res.status !== 200 && res.status !== 404)) return res;
    if (!(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let buf = null;
    try {
      buf = new Uint8Array(await res.arrayBuffer());
      const out = fxPage(buf, p.length > 1 ? p.replace(/\/+$/, "") : p, p === "/glossary" && request.headers.get("user-agent") === "assured-reports");
      if (!out) return new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return buf ? new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
const FX_INNER = Object.assign({}, RS_INNER, { fetch(request, env, ctx) { return rsFetch(request, env, ctx, RS_INNER); } });
export default Object.assign({}, FX_INNER, { fetch(request, env, ctx) { return fxFetch(request, env, ctx, FX_INNER); } });
// ---------- end of Fixes v1 ----------
