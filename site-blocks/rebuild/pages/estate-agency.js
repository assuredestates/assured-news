(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('gf-form');if(!P||!F)return;
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}

var tabs=all('.ea-tab'),pans=all('.ea-p'),rail=one('.ea-rail'),stage=one('.ea-stage'),cur=0;
one('.ea-tabs').setAttribute('role','tablist');one('.ea-tabs').setAttribute('aria-label','The six steps of a sale');
tabs.forEach(function(t,i){t.id='ea-tab-'+(i+1);t.setAttribute('role','tab');t.setAttribute('aria-controls',pans[i].id);pans[i].setAttribute('role','tabpanel');pans[i].setAttribute('aria-labelledby',t.id);
on(t,'click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();go(i)});
on(t,'keydown',function(e){var k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key],n=e.key==='Home'?0:e.key==='End'?5:k?(i+k+6)%6:-1;if(n>-1){e.preventDefault();go(n);tabs[n].focus()}else if(e.key===' '){e.preventDefault();go(i)}})});
function go(n,first){cur=n;tabs.forEach(function(t,i){t.setAttribute('aria-selected',String(i===n));t.tabIndex=i===n?0:-1;t.classList.toggle('ea-past',i<n);
pans[i].classList.toggle('ea-cur',i===n);pans[i].classList.toggle('ea-in',i===n&&!first)});
rail.style.setProperty('--go',String(n/5));if(!first)near()}
function near(){[cur+1,cur-1].forEach(function(i){var m=pans[i]&&one('img',pans[i]);if(m)m.loading='eager'})}
function railTop(){return rail.getBoundingClientRect().top}
all('.ea-next[data-to]').forEach(function(b){on(b,'click',function(){var n=+b.getAttribute('data-to')-1;go(n);tabs[n].focus({preventScroll:true});
if(railTop()<72)W.scrollTo({top:Math.max(0,railTop()+W.pageYOffset-76),behavior:calm()?'auto':'smooth'})})});
var x0=null,y0=0;on(stage,'touchstart',function(e){x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
on(stage,'touchend',function(e){if(x0===null)return;var t=e.changedTouches[0],x=t.clientX-x0,y=t.clientY-y0;x0=null;if(Math.abs(x)>60&&Math.abs(x)>2*Math.abs(y)){var n=cur+(x<0?1:-1);if(n>-1&&n<6)go(n)}},{passive:true});
function hash(){var m=/^#step-([1-6])$/.exec(location.hash);if(m){go(m[1]-1,1);W.scrollTo(0,Math.max(0,railTop()+W.pageYOffset-76));return 1}}
go(0,1);hash();on(W,'hashchange',hash);on(W,'resize',function(){go(cur,1)});
if(W.IntersectionObserver){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){near();io.disconnect()}});io.observe(stage)}

var MS=6048e5,SPAN=52,MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],ML=['January','February','March','April','May','June','July','August','September','October','November','December'];
var now=new Date(),starts=[],pick=1,wk=one('#ea-w'),mon=one('.ea-mon'),out=one('.ea-ans'),said=D.getElementById('ea-said'),wait=0;
for(var i=0;i<6;i++)starts.push(i?new Date(now.getFullYear(),now.getMonth()+i,1,12):new Date(now.getFullYear(),now.getMonth(),now.getDate(),12));
starts.forEach(function(d,i){var b=D.createElement('button');b.type='button';b.textContent=i?MN[d.getMonth()]:'Now';if(i)b.setAttribute('aria-label',ML[d.getMonth()]+' '+d.getFullYear());mon.appendChild(b);on(b,'click',function(){pick=i;plan(1)})});
function plus(d,w){return new Date(d.getTime()+w*MS)}
function day(d,y){return d.getDate()+' '+ML[d.getMonth()]+(y?' '+d.getFullYear():'')}
function seg(s,a,b){var e=one(s);e.style.left=a/SPAN*100+'%';e.style.width=(b-a)/SPAN*100+'%'}
function plan(speak){var s=starts[pick],w=+wk.value,a=plus(s,w+12),b=plus(s,w+20),am=a.getMonth(),bm=b.getMonth(),big=am===bm?ML[am]:MN[am]+' to '+MN[bm];
all('button',mon).forEach(function(x,i){x.setAttribute('aria-pressed',String(i===pick))});
one('.ea-q output').textContent=w;one('b',out).textContent=big+' '+b.getFullYear();
one('small',out).textContent=day(a,a.getFullYear()!==b.getFullYear())+' to '+day(b,1);
var lo=+wk.min,hi=+wk.max;wk.style.setProperty('--at','calc(17px + '+(w-lo)/(hi-lo)+' * (100% - 34px))');wk.setAttribute('aria-valuetext',w+(w===1?' week':' weeks'));
seg('.ea-b1',0,w);seg('.ea-b2',w,w+14);seg('.ea-b3',w+12,w+20);
var ax=one('.ea-ax'),h='',step=W.innerWidth<601?3:W.innerWidth<1241?2:1,k=0;for(var m=new Date(s.getFullYear(),s.getMonth(),1,12);;m=new Date(m.getFullYear(),m.getMonth()+1,1,12)){var p=(m-s)/MS/SPAN*100;if(p>97)break;if(p>-.6&&k++%step===0)h+='<span style="left:'+Math.max(0,p).toFixed(2)+'%">'+MN[m.getMonth()]+'</span>'}ax.innerHTML=h;
if(speak){clearTimeout(wait);wait=setTimeout(function(){said.textContent='Keys between '+day(a,1)+' and '+day(b,1)+'.'},700)}}
on(wk,'input',function(){plan(1)});on(W,'resize',function(){plan()});on(W,'pageshow',function(){plan()});plan();

var pv=one('#ea-v'),tot=one('.ea-tot');one('span',tot).textContent='1.2% on completion';
function gbp(n){return '£'+Math.round(n).toLocaleString('en-GB')}
function fee(){var v=+pv.value,f=gbp(v*12/1000);one('.ea-pr output').textContent=gbp(v);one('b',tot).textContent=f;pv.style.setProperty('--at','calc(17px + '+(v-pv.min)/(pv.max-pv.min)+' * (100% - 34px))');pv.setAttribute('aria-valuetext',gbp(v)+' sale, '+f+' fee')}
on(pv,'input',fee);on(W,'pageshow',fee);fee();

var us=one('.ea-us'),yo=one('.ea-yo'),told=D.getElementById('ea-told');
function count(t){var n=all('li',t).filter(function(x){return !x.hidden}).length;one('h3 b',t).textContent=n;return n}
all('.ea-sw button').forEach(function(b){on(b,'click',function(){var v=b.getAttribute('data-v');all('.ea-sw button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
[us,yo].forEach(function(t){var m=one('.ea-mv',t),y=(t===us)===(v==='us');if(y&&m.hidden)m.classList.add('ea-drop');m.hidden=!y});
told.textContent='Us: '+count(us)+' jobs. You: '+count(yo)+' jobs.'})});

var fr=all('[data-f]'),ms=all('[data-m]');
fr.forEach(function(b,i){on(b,'click',function(){fr.forEach(function(x,k){x.setAttribute('aria-pressed',String(k===i));ms[k].classList.toggle('ea-cur',k===i)})})});
one('.ea-pg').setAttribute('aria-live','polite');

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
B.classList.toggle('sx-up',!typing&&one('.ea-cta .sx-b').getBoundingClientRect().bottom<72&&E.getBoundingClientRect().top>W.innerHeight&&!one('.gf-done'))}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
