(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('gf-form');if(!P||!F)return;
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function gbp(n){return '£'+Math.round(n).toLocaleString('en-GB')}
function fill(r){r.style.setProperty('--at',(+r.value-r.min)/(r.max-r.min)*100+'%')}

/* the bench: one number, 0 (front door) to 4 (live), drives everything */
var H=one('.mk-hero'),S=D.getElementById('mk-sheet'),R=D.getElementById('mk-r'),st=all('.mk-stops button'),nx=one('.mk-next'),words=[],at=0,aim=0,raf=0,held=false,NAME=['Front door','Photos added','Floor plan added','Words added','Live, the finished advert'],NEXT=['Add the photos','Add the floor plan','Add the words','Put it live','Start again'];
all('.mk-ht,.mk-ad,.mk-de',S).forEach(function(p){var t=p.textContent.split(' ');p.textContent='';t.forEach(function(x,i){var s=D.createElement('span');s.textContent=x;if(i)p.appendChild(D.createTextNode(' '));p.appendChild(s);words.push(s)})});
function cl(x){return x<0?0:x>1?1:x}
function put(p){at=p;if(held)aim=Math.round(p);['a','b','c','d'].forEach(function(k,i){S.style.setProperty('--'+k,cl(p-i).toFixed(3))});
var n=Math.round(cl(p-2)*words.length);words.forEach(function(s,i){s.classList.toggle('mk-y',i<n)});
R.value=p;fill(R);var s=Math.round(p);if(H.getAttribute('data-at')!==String(s)||!put.y){put.y=1;H.setAttribute('data-at',s);R.setAttribute('aria-valuetext',NAME[s]);st.forEach(function(b,i){b.setAttribute('aria-pressed',String(i===s))});one('span',nx).textContent=NEXT[s];swap(nx,s===4);swap(one('.mk-ghost'),s!==4)}}
function swap(e,q){e.classList.toggle('mk-b2',q);e.classList.toggle('sx-b',!q)}
function calm(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches}
function go(n){W.cancelAnimationFrame(raf);n=aim=Math.max(0,Math.min(4,n));if(calm()){put(n);return}
var a=at,t0=0,ms=Math.min(1500,300+Math.abs(n-a)*750);raf=W.requestAnimationFrame(function f(t){t0=t0||t;var k=cl((t-t0)/ms),e=k<.5?2*k*k:1-Math.pow(2-2*k,2)/2;put(k<1?a+(n-a)*e:n);if(k<1)raf=W.requestAnimationFrame(f)})}
on(R,'pointerdown',function(){held=true;W.cancelAnimationFrame(raf)});on(R,'touchstart',function(){held=true;W.cancelAnimationFrame(raf)},{passive:true});
on(R,'input',function(){if(held)put(+R.value);else{var d=+R.value-at;go(Math.abs(d)<.6?aim+(d>0?1:-1):Math.round(+R.value))}});
['pointerup','pointercancel','touchend','change'].forEach(function(e){on(R,e,function(){if(held){held=false;go(Math.round(+R.value))}})});
on(R,'keydown',function(e){var c=aim,n={ArrowRight:c+1,ArrowUp:c+1,PageUp:c+1,ArrowLeft:c-1,ArrowDown:c-1,PageDown:c-1,Home:0,End:4}[e.key];if(n===undefined)return;e.preventDefault();go(n)});
st.forEach(function(b,i){on(b,'click',function(){go(i)})});
on(nx,'click',function(){var c=aim;go(c===4?0:c+1);var y=S.getBoundingClientRect().top;if(y<60)W.scrollTo({top:Math.max(0,y+W.pageYOffset-76),behavior:calm()?'auto':'smooth'})});
on(W,'pageshow',function(){put(aim)});put(0);
/* very large text: the sheet grows until the words fit */
function fit(){S.style.minHeight='';var w=one('.mk-words',S),o=w.offsetTop+w.offsetHeight+10-S.clientHeight;if(o>0)S.style.minHeight=Math.ceil(S.clientHeight+o/(1-w.offsetTop/S.clientHeight))+'px'}
on(W,'resize',fit);on(W,'load',fit);fit();

/* yours */
var T={terraced:'terraced house',semi:'semi-detached house',detached:'detached house',bungalow:'bungalow',flat:'flat'},N=['','One bedroom','Two bedrooms','Three bedrooms','Four bedrooms','Five bedrooms or more'],
X={garden:['and a garden to sit out in','A garden'],kitchen:['and a kitchen made for company','A good kitchen'],parking:['and parking outside','Parking'],view:['and a view worth waking up to','A view'],street:['on a quiet street','A quiet street']};
var V={type:'semi',beds:'3',bit:'garden'},Q=one('.mk-screen'),town=D.getElementById('mk-town'),pr=D.getElementById('mk-p'),own=D.getElementById('mk-own'),file=D.getElementById('mk-file'),msg=D.getElementById('mk-msg'),rm=D.getElementById('mk-rm'),cam=one('.mk-cam span'),url='',HOME=msg.textContent;
function out(k,t){all('[data-o="'+k+'"]').forEach(function(e){e.textContent=t})}
function draw(){var w=town.value.trim().replace(/\s+/g,' ').replace(/(^|[\s-])([a-z])/g,function(m,a,b){return a+b.toUpperCase()}).replace(/([\s-])(On|Under|Upon|In|The|Le|By|And|Of)(?=[\s-])/g,function(m,a,b){return a+b.toLowerCase()}),b=V.beds==='5'?'5+':V.beds,v=+pr.value;
out('town',w||'Your town');out('bedn',b);out('bedl',b+(b==='1'?' bedroom':' bedrooms'));out('bitl',X[V.bit][1]);out('head',N[+V.beds]+' '+X[V.bit][0]);out('line',b+' bed '+T[V.type]+(w?', '+w:''));out('price',gbp(v));
one('.mk-pq output').textContent=gbp(v);one('.mk-fee').textContent=gbp(v*12/1000);fill(pr);pr.setAttribute('aria-valuetext',gbp(v)+', our fee '+gbp(v*12/1000));
all('.mk-pic svg').forEach(function(s){s.toggleAttribute('hidden',s.getAttribute('data-t')!==V.type||!!url)})}
['type','beds','bit'].forEach(function(k){all('[data-'+k+']').forEach(function(b){on(b,'click',function(){V[k]=b.getAttribute('data-'+k);all('[data-'+k+']').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});draw()})})});
all('.mk-tabs button').forEach(function(b){on(b,'click',function(){Q.setAttribute('data-v',b.getAttribute('data-v'));all('.mk-tabs button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})})});
function clear(t){if(url)URL.revokeObjectURL(url);url='';own.hidden=true;own.removeAttribute('src');rm.hidden=true;cam.textContent='Add your front door';msg.textContent=t||HOME;file.value='';draw()}
/* the photo is only opened on this device: it has no name in a form and is never sent */
on(file,'change',function(){var f=file.files&&file.files[0];if(!f)return;var u=URL.createObjectURL(f),i=new Image();
i.onload=function(){if(url)URL.revokeObjectURL(url);url=u;own.src=u;own.hidden=false;rm.hidden=false;cam.textContent='Change photo';msg.textContent=HOME;draw()};
i.onerror=function(){URL.revokeObjectURL(u);if(url)msg.textContent='That file would not open. Your last photo is still here.';else clear('That file would not open. Try a JPG or PNG photo.');file.value=''};i.src=u});
on(rm,'click',function(){clear();file.focus()});
on(town,'input',draw);on(pr,'input',draw);on(W,'pageshow',draw);draw();

/* the progress page: each press is one thing happening, and lights the matching line beside it */
var pg=one('.mk-prog'),pb=one('.sx-b',pg),pn=0,LI=all('.mk-al li'),E5=[['Your home has just gone live.','A buyer asks'],['They call, message or ask online.','They come to see it'],['You hear what they thought within one working day.','They make an offer'],['We tell you as soon as we receive it. You decide.','It is Friday'],['Your update arrives, news or not.','You accept'],['We chase both solicitors, the buyer and the chain every week.','Start again']];
on(pb,'click',function(){pn=(pn+1)%6;all('dd',pg).forEach(function(d,i){var v=pn>i?'1':'0';if(d.textContent!==v)d.textContent=v;d.classList.toggle('mk-up',v==='1')});one('.mk-pm',pg).textContent=E5[pn][0];one('span',pb).textContent=E5[pn][1];LI.forEach(function(l,i){l.classList.toggle('mk-now',i===pn-1)})});

var A=F.elements.address,C=F.elements.postcode,m=one('.gf-msg',F),G=D.getElementById('gf'),two=false;
one('.sx-send',F).type='submit';
function phone(){return W.innerWidth<901}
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
B.classList.toggle('sx-up',!typing&&one('.mk-ghost').getBoundingClientRect().bottom<72&&E.getBoundingClientRect().top>W.innerHeight&&!one('.gf-done'))}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
