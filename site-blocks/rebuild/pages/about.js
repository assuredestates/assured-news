(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('gf-form');if(!P||!F)return;
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}

var ts=all('.ab-t'),ct=one('.ab-ct'),al=one('.ab-all');
function up(t){return t.getAttribute('aria-pressed')==='true'}
function tell(){var n=ts.filter(up).length;one('b',ct).textContent=(n||4)+' of 4';
one('span',ct).textContent=n?'happened to you. All four happened to us, so we do them differently.':'happened to us. How many happened to you?';
al.textContent=n===4?'Turn them back':'Turn over all four'}
function set(t,v){t.setAttribute('aria-pressed',String(v))}
ts.forEach(function(t){on(t,'click',function(){set(t,!up(t));tell()})});
on(al,'click',function(){var v=!ts.every(up);ts.forEach(function(t){set(t,v)});show(v)});
function show(v){if(!v)return tell();one('b',ct).textContent='All four';one('span',ct).textContent='happened to us, so we do them differently.';al.textContent='Turn them back'}
function hash(){if(location.hash==='#different'){ts.forEach(function(t){set(t,true)});show(true)}}
tell();hash();on(W,'hashchange',hash);

var bs=all('.ab-map button'),fs=all('.ab-r'),ps=all('.ab-map svg>path'),nx=one('.ab-nx'),at=0;
function near(){var m=one('img',fs[(at+1)%fs.length]);m.loading='eager'}
function room(k){at=k;var r=bs[k].getAttribute('data-r');bs.forEach(function(b,i){b.setAttribute('aria-pressed',String(i===k))});
fs.forEach(function(f,i){f.classList.toggle('ab-on',i===k)});ps.forEach(function(p){p.classList.toggle('ab-on',p.getAttribute('data-r')===r)});near()}
bs.forEach(function(b,i){on(b,'click',function(){room(i);var y=one('.ab-rs').getBoundingClientRect().top;if(phone()&&y<60)W.scrollTo({top:Math.max(0,y+W.pageYOffset-76),behavior:calm()?'auto':'smooth'})})});
on(nx,'click',function(){room((at+1)%bs.length)});
ps[0].classList.add('ab-on');
if(W.IntersectionObserver){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){near();io.disconnect()}});io.observe(one('.ab-rs'))}

var sl=one('#ab-v'),tr=one('.ab-bar'),os=all('.ab-out p'),z0=0;
function price(){var v=+sl.value,z=v<50?1:v<=62?2:v<=84?3:4;tr.style.setProperty('--v',v+'%');
if(z!==z0){z0=z;os.forEach(function(o,i){o.classList.toggle('ab-on',i===z-1)});sl.setAttribute('aria-valuetext',['Too low','At what the lender says','Above what the lender says','Far above what the lender says'][z-1])}}
on(sl,'input',price);on(W,'pageshow',price);price();

var A=F.elements.address,C=F.elements.postcode,m=one('.gf-msg',F),G=D.getElementById('gf'),two=false;
one('.sx-send',F).type='submit';
function phone(){return W.innerWidth<901}
function calm(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches}
function step(n,to){two=n===2;F.classList.toggle('sx-on2',two);one('.sx-count span',F).textContent=n;
one('.sx-for span',F).textContent=A.value.trim()+', '+C.value.trim().toUpperCase().replace(/\s+/g,'\u00a0');
if(to)to.focus({preventScroll:true});
var y=F.getBoundingClientRect().top;if(y<72||(phone()&&two))W.scrollTo(0,Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-96))}
function mark(e,bad){e.classList.toggle('gf-bad',bad);if(bad)e.setAttribute('aria-invalid','true');else e.removeAttribute('aria-invalid')}
function next(){var a=!A.value.trim(),v=C.value.trim(),c=!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v);
mark(A,a);mark(C,c);
if(a||c){m.textContent=v&&c&&!a?'Please enter the full postcode of the property, for example ST4 5AB.':'Please fill in the boxes marked in red.';(a?A:C).focus();return}
m.textContent='';step(2,F.elements.name)}
on(one('.sx-next',F),'click',next);
on(one('.sx-back',F),'click',function(){[].forEach.call(F.querySelectorAll('.gf-bad'),function(e){mark(e,false)});m.textContent='';step(1,A)});
on(F,'keydown',function(e){if(e.key==='Enter'&&!two&&!e.isComposing&&(e.target===A||e.target===C)){e.preventDefault();next()}});
on(F,'input',function(){setTimeout(function(){if(!one('.gf-bad',F)&&!F.__busy)m.textContent=''},0)});
on(F,'submit',function(e){if(!two){e.preventDefault();e.stopPropagation();next()}});
on(D,'submit',function(e){if(e.target===F)setTimeout(function(){var b=two&&one('.sx-s1 .gf-bad',F);if(b)step(1,b)},0)});
if(W.MutationObserver)new MutationObserver(function(){var d=one('.gf-done');if(d&&(d.getBoundingClientRect().top<72||d.getBoundingClientRect().bottom>W.innerHeight))W.scrollTo(0,Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-96))}).observe(G,{childList:true});
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('a[href="#gf"],a[href="/sell#form"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
var d=one('.gf-done');if(!d&&a.getAttribute('href')!=='#gf'&&a.closest('#gf'))return;
e.preventDefault();e.stopPropagation();
W.scrollTo({top:Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-96),behavior:calm()?'auto':'smooth'});
var i=d||(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches?F:F.elements[two?'name':'address']);if(i===F)F.tabIndex=-1;i.focus({preventScroll:true})},true);

var B=D.getElementById('sx-bar'),E=D.getElementById('s3'),w=0;
function bar(){w=0;var a=D.activeElement,typing=a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!/^(button|checkbox|range|radio)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&one('.ab-go .sx-b').getBoundingClientRect().bottom<72&&E.getBoundingClientRect().top>W.innerHeight&&!one('.gf-done'))}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
