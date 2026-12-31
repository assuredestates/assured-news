(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('gf-form');if(!P||!F)return;
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}

var ds=all('.op-d'),slide=all('.op-slide .op-d'),allB=one('.op-all'),chips=all('.op-chips a'),ans=one('.op-ans');
function wide(){return W.innerWidth>900}
function show(n){var d=D.getElementById('promise-'+n);if(!d)return;d.open=true;var s=one('summary',d);setTimeout(function(){var y=d.getBoundingClientRect().top+W.pageYOffset-96;W.scrollTo({top:Math.max(0,y),behavior:calm()?'auto':'smooth'});s.focus({preventScroll:true})},30)}
chips.forEach(function(c){c.setAttribute('role','button');c.setAttribute('aria-pressed',String(c===chips[0]));
on(c,'click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();chips.forEach(function(x){x.setAttribute('aria-pressed',String(x===c))});ans.classList.add('op-in');all('[data-a]',ans).forEach(function(a){a.hidden=a.getAttribute('data-a')!==c.getAttribute('data-w')});var o=ans.getBoundingClientRect().bottom+(wide()?16:76)-W.innerHeight;if(o>0)W.scrollBy({top:Math.min(o,Math.max(0,one('.op-ask').getBoundingClientRect().top-72)),behavior:calm()?'auto':'smooth'})});
on(c,'keydown',function(e){if(e.key===' '){e.preventDefault();c.click()}})});
all('.op-ans a.sx-go,.op-put a').forEach(function(a){on(a,'click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();show(a.getAttribute('href').slice(9))})});
function names(x){slide.forEach(function(d){if(x)d.setAttribute('name','op-a');else d.removeAttribute('name')})}
function label(){var f=ds.every(function(d){return d.open});allB.textContent=f?'Close all 12':'Open all 12';return f}
on(allB,'click',function(){var f=label();names(f);ds.forEach(function(d){d.open=!f});setTimeout(label,0)});
ds.forEach(function(d){on(d,'toggle',label)});
on(W,'beforeprint',function(){names(false);ds.forEach(function(d){d.open=true})});
function hash(){var m=/^#promise-(\d+)$/.exec(location.hash);if(m)show(m[1])}
hash();on(W,'hashchange',hash);

if(wide()&&!slide.some(function(d){return d.open}))slide[2].open=true;

var DN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],days=all('.op-days button'),tm=D.getElementById('op-time'),day=6;
function clk(t){var h=Math.floor(t),m=t%1?'.30':'';return t===0?'Midnight':t===12?'Midday':(h%12||12)+m+(h<12?'am':'pm')}
function plan(){var t=+tm.value,go=day,now=day<6&&t>=8&&t<18;if(!now){if(day===6||t>=18)go=(day+1)%7;if(go===6)go=0}
days.forEach(function(b,i){b.setAttribute('aria-pressed',String(i===day));b.classList.toggle('op-go',i===go);b.style.setProperty('--t',t/24*100)});
one('.op-t output').textContent=clk(t);tm.setAttribute('aria-valuetext',DN[day]+', '+clk(t));
var o=one('.op-out b'),x=now?'Straight away':DN[go]+', 8am';if(o.textContent!==x)o.textContent=x}
days.forEach(function(b,i){on(b,'click',function(){day=i;plan()})});on(tm,'input',plan);on(W,'pageshow',plan);plan();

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

var B=D.getElementById('sx-bar'),E=D.getElementById('sx-end'),w=0;
function bar(){w=0;var a=D.activeElement,typing=a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!/^(button|checkbox|range|radio)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&one('.op-ask').getBoundingClientRect().bottom<72&&E.getBoundingClientRect().top>W.innerHeight&&!one('.gf-done'))}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
