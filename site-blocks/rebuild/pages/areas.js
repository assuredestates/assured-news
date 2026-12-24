/* /areas: the finder, live middle prices from /market-reports, the county map, the two form steps and the phone bar. */
(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('gf-form');if(!P||!F)return;
function id(s){return D.getElementById(s)}
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function phone(){return W.innerWidth<901}
function calm(){return W.matchMedia&&W.matchMedia('(prefers-reduced-motion:reduce)').matches}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var LIST='birmingham:b2 b7 b1 b3-6 b8-21 b23-38 b42-45 b47|bromsgrove:b60-61|burton-upon-trent:de13-15|cannock:ws11-12 ws15|coventry:cv1-7|dudley:b62-63 dy1-3 dy5-9|kidderminster:dy10-11|leamington-spa:cv31-34|lichfield:ws7 ws13-14|newcastle-under-lyme:cw3 st5 st7|nuneaton:cv10-12|redditch:b97-98|rugby:cv21-23|shrewsbury:sy1-3|shropshire:dy14 sy4-8 sy10-13 tf6 tf8-13 wv15-16|solihull:b40 b90-94|stafford:st15-21|staffordshire:st8-14|stoke-on-trent:st1-4 st6|sutton-coldfield:b72-76|tamworth:b77-79|telford:tf1-5 tf7|walsall:ws1-6 ws8-10 wv12-13|warwickshire:b46 b49-50 b80 b95 cv8-9 cv35-37 cv47|west-bromwich:b64-71 dy4|wolverhampton:wv1-11 wv14|worcester:wr1-5|worcestershire:b96 dy12-13 wr6-15',KEEP={b2:'City centre',b7:'Nechells',b40:'Bickenhill',cw3:'Madeley'};
var PIC={'lichfield':['1775883513933-c497c933821d','.36'],'sutton-coldfield':['1642193928196-5d6f07892e53','.55'],'cannock':['1525892043143-384347a039f3','.6'],'west-bromwich':['1608856773380-a66c3751934b','.5']};
all('.ar-wall a,.ar-co .ar-tag,.ar-end>.ar-tag').forEach(function(a){var i=one('img',a.parentNode),s=i.src,f=/fp-y=([.\d]+)/.exec(s);PIC[a.getAttribute('href').slice(15)]=[/photo-([\w-]+)/.exec(s)[1],f?f[1]:'.5']});
all('.ar-rows li').forEach(function(l){l.setAttribute('data-t',one('a',l).getAttribute('href').slice(15))});
var towns={},dist={},hoods=[],places=[];
function title(s){return s.split('-').map(function(w,i){return i&&/^(on|upon|under)$/.test(w)?w:w.charAt(0).toUpperCase()+w.slice(1)}).join(/^(stoke|newcastle)/.test(s)?'-':' ')}
LIST.split('|').forEach(function(g){var k=g.split(':')[0];towns[k]={k:k,n:title(k),d:[],page:!!one('.ar-rows [data-t="'+k+'"]')};
g.slice(k.length+1).split(' ').forEach(function(x){var m=/([a-z]+)(\d+)-?(\d*)/.exec(x),i=+m[2],c;for(;i<=(+m[3]||+m[2]);i++){c=m[1]+i;dist[c]={c:c,n:KEEP[c]||'',t:k};towns[k].d.push(c)}})});
['staffordshire','warwickshire'].forEach(function(k){towns[k].d=all('#'+k+' .ar-rows li').map(function(l){return l.getAttribute('data-t')}).filter(function(x){return x!==k})});
['worcestershire','shropshire'].forEach(function(k){towns[k].d=all('.ar-wc[href$="/'+k+'"]+ul span').map(function(s){return s.getAttribute('data-g')})});
all('.ar-nb a').forEach(function(a){hoods.push({n:a.lastChild.nodeValue,h:a.getAttribute('href'),d:a.getAttribute('data-d')})});
Object.keys(towns).forEach(function(k){places.push({n:towns[k].n,s:/shire$/.test(k)?'County':'Town',t:k,r:0})});
hoods.forEach(function(h){var t=towns[dist[h.d].t].n;places.push({n:h.n,s:t===h.n?'':t,o:h,r:1})});
Object.keys(dist).forEach(function(c){places.push({n:c.toUpperCase(),s:dist[c].n,c:c,r:2})});
function plain(s){return s.toLowerCase().replace(/&/g,'and').replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function index(){places.forEach(function(p){if(p.c)p.s=dist[p.c].n||towns[dist[p.c].t].n;p.k=plain(p.n);p.w=' '+p.k+' '+(p.c?plain(p.s):'')})}index();
function code(v){var t=v.toLowerCase().replace(/[^a-z0-9]/g,''),m=/^([a-z]{1,2}\d[a-z\d]?)\d[a-z]{2}$/.exec(t)||/^([a-z]{1,2}\d[a-z\d]?)$/.exec(t);return m?m[1]:/^[a-z]{1,2}\d[a-z\d]? \d[a-z]?$/.test(plain(v))?plain(v).split(' ')[0]:''}
function full(v){return /^[a-z]{1,2}\d[a-z\d]?\d[a-z]{2}$/.test(v.toLowerCase().replace(/[^a-z0-9]/g,''))}
function find(v){var q=plain(v),c=code(v);if(!q)return [];
if(c&&dist[c]&&(full(v)||/ /.test(q)))return places.filter(function(p){return p.c===c});
var out=places.map(function(p){var s=p.k===q?0:p.k.indexOf(q)===0?1:p.w.indexOf(' '+q)>=0?2:9;return [s*10+p.r,p]}).filter(function(x){return x[0]<90});
out.sort(function(a,b){return a[0]-b[0]||(a[1].c&&b[1].c?a[1].c.length-b[1].c.length:0)||(a[1].k<b[1].k?-1:1)});
return out.map(function(x){return x[1]})}
var figs=null,asked=0,wait=[];
function prices(cb){if(figs||asked===2)return cb&&cb();if(cb)wait.push(cb);if(asked)return;asked=1;
function end(f){figs=f;asked=2;D.documentElement.classList.remove('ar-wait');if(!f){D.documentElement.classList.add('ar-none');county()}wait.forEach(function(w){w()});wait=[]}
fetch('/market-reports').then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
var d=new DOMParser().parseFromString(t,'text/html'),f={},n=0,m=/12 months to ([A-Z][a-z]+ 20\d\d)/.exec(d.body.textContent);
[].forEach.call(d.querySelectorAll('a[href^="/house-prices/"]'),function(a){var k=a.getAttribute('href').slice(14),x=/£(\d[\d,]+)/.exec(a.textContent),c=/([+−-]\d+\.\d%|No change) in a year/.exec(a.textContent);
if(!x)return;f[k]=f[k]||{p:+x[1].replace(/,/g,'')};if(c)f[k].c=c[1];c=/^\S+ (.+) · £/.exec(a.textContent.trim());if(c&&dist[k])dist[k].n=c[1]});index();
for(var k in f)n++;if(n<20||!m)throw 0;f.when='12 months to '+m[1];end(f)}).catch(function(){end(null)})}
function gbp(n){return '£'+n.toLocaleString('en-GB')}
function fill(){if(!figs)return;var L=all('.ar-rows li'),top=0;L.forEach(function(l){var x=figs[l.getAttribute('data-t')];if(x)top=Math.max(top,x.p)});
L.forEach(function(l){var x=figs[l.getAttribute('data-t')],e=one('.ar-fig',l);if(!x||e.firstChild)return;e.innerHTML='<b>'+gbp(x.p)+'</b><i></i>';grow(e.lastChild,x.p/top)});
all('[data-g]').forEach(function(e){var x=figs[e.getAttribute('data-g')];if(x)e.textContent=gbp(x.p)});
all('[data-when]').forEach(function(e){e.textContent=figs.when});county();D.documentElement.classList.add('ar-live')}
var eye=W.IntersectionObserver&&!calm()?new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){len(e.target,e.target.getAttribute('data-w'));eye.unobserve(e.target)}})}):null;
function grow(i,part){var w=Math.round(part*100)+'%';i.setAttribute('data-w',w);if(eye)eye.observe(i);else len(i,w)}
function len(i,w){i.style.width=w;i.style.setProperty('--w',w)}
var near=W.IntersectionObserver?new IntersectionObserver(function(l){if(l.some(function(e){return e.isIntersecting})){near.disconnect();prices(fill)}},{rootMargin:'900px'}):null;
if(near){near.observe(id('areas'));near.observe(id('atp-towns'));near.observe(id('ar-ws'))}else prices(fill);
all('.ar-rows li').forEach(function(l,i){var b=D.createElement('button');b.type='button';b.className='ar-op';b.setAttribute('aria-label',one('h4',l).textContent+', pages');function set(y){l.classList.toggle('ar-open',y);b.setAttribute('aria-expanded',String(y))}
set(!i);on(b,'click',function(){set(!l.classList.contains('ar-open'))});l.insertBefore(b,l.firstChild)});
var Q=id('ar-q'),R=id('ar-res'),ls=id('ar-ls'),said=id('ar-said'),tag=id('ar-tag'),neu=one('.ar-new'),big=one('.ar-name'),now=null,typed='';
var OWN={'burton-upon-trent':'staffordshire',tamworth:'staffordshire','newcastle-under-lyme':'staffordshire',rugby:'warwickshire'};
function photo(k,name){k=OWN[k]||k;var p=PIC[k],old=one('.sx-hero .sx-bg');
if(!p){neu.hidden=true;big.textContent=name;big.style.fontSize=Math.min(phone()?120:Math.max(60,(one('.sx-say').getBoundingClientRect().top-id('ar-top').getBoundingClientRect().top-24)*.8),(phone()?W.innerWidth-30:Math.min(W.innerWidth*.58,900))/name.length/.5)+'px';big.hidden=false;tag.hidden=true;return}
big.hidden=true;tag.hidden=false;tag.textContent=towns[k].n;tag.href='/estate-agents-'+k;
if(k==='lichfield'){neu.classList.remove('ar-in');neu.hidden=true;return}
var w=Math.min(2200,Math.ceil(Math.max(W.innerWidth,700)*Math.min(2,W.devicePixelRatio||1)/200)*200),r=phone()?.52:.62;
neu.classList.remove('ar-in');neu.hidden=false;neu.onload=function(){neu.classList.add('ar-in')};
neu.src='https://images.unsplash.com/photo-'+p[0]+'?w='+w+'&h='+Math.round(w*r)+'&q=66&auto=format&fit=crop&crop=focalpoint&fp-x=.5&fp-y='+p[1];neu.alt=towns[k].n}
function link(h,t,c){return '<a class="'+(c||'sx-b')+'" href="'+h+'">'+esc(t)+'</a>'}
function show(p,quiet){now=p;var c=p.c||(p.o&&p.o.d),t=towns[p.t||dist[c].t],name=p.t?t.n:p.o?p.o.n:p.n,sub='',h='',list=p.t?t.d:[],f,fk=p.t||c;
if(p.c)sub=dist[c].n?dist[c].n+(dist[c].n.indexOf(t.n)<0?', '+t.n:''):t.n;else if(p.o)sub=t.n===name?'':t.n;
photo(t.k,p.t||p.o?name:p.n);
h='<h2>'+esc(name)+'</h2>'+(sub?'<p class="ar-in-t">'+esc(sub)+'</p>':'');
f=figs&&figs[fk];
if(f)h+='<p class="ar-pr"><b class="ar-n ar-num">'+gbp(f.p)+'</b><span>middle sold price'+(p.o?'<br>in '+c.toUpperCase():'')+(f.c?'<br>'+(f.c==='No change'?f.c:f.c.replace('-','−'))+' in a year':'')+'</span></p><p class="ar-src2">HM Land Registry, '+figs.when+'.</p>';
var ds=list.filter(function(d){return figs&&figs[d]}),top=ds.reduce(function(m,d){return Math.max(m,figs[d].p)},0);
if(ds.length>1)h+='<ul class="ar-bars">'+ds.map(function(d,i){return '<li'+(i>3&&ds.length>5?' hidden':'')+'><a href="/house-prices/'+d+'"><b>'+(dist[d]?d.toUpperCase():towns[d].n)+'</b><span>'+(dist[d]?esc(dist[d].n):'')+'</span><b>'+gbp(figs[d].p)+'</b><i data-p="'+figs[d].p/top+'"></i></a></li>'}).join('')+'</ul>'+(ds.length>5?'<button type="button" class="ar-all-b">Show all '+ds.length+(dist[ds[0]]?' postcodes':' towns')+'</button>':'');
h+='<div class="ar-ln">';
if(p.o)h+=link(p.o.h,'Estate agents in '+name);else if(t.page)h+=link('/estate-agents-'+t.k,'Estate agents in '+t.n);
if(t.page)h+=link('/property-auction-'+t.k,'Auction','ar-b2');
h+=c&&!(p.o&&c==='cw3')&&!/^(b2|b7|b40|cw3)$/.test(c)?link('/house-prices/'+c,'Prices in '+c.toUpperCase(),t.page?'ar-b2':'sx-b'):link('/house-prices/'+t.k,'House prices',t.page?'ar-b2':'sx-b ar-wide');
h+='</div><p class="ar-nbs"><a href="#gf">Free valuation</a></p>';
var hs=p.c?hoods.filter(function(x){return x.d===c}):[];
if(hs.length)h+='<p class="ar-nbs ar-hs">'+hs.map(function(x){return '<a href="'+x.h+'"><span class="sx-vh">Estate agents in </span>'+esc(x.n)+'</a>'}).join('')+'</p>';
put(h,quiet);said.textContent=name+(f?', middle sold price '+gbp(f.p):'')}
function put(h,quiet){R.innerHTML=h;R.hidden=false;all('i[data-p]',R).forEach(function(i){grow(i,+i.getAttribute('data-p'))});
if(quiet)return;
if(phone()){var y=R.getBoundingClientRect(),q=id('ar-form').getBoundingClientRect();if(y.bottom>W.innerHeight-10)W.scrollTo({top:Math.max(0,q.top+W.pageYOffset-84),behavior:calm()?'auto':'smooth'})}}
function none(v){now=null;photo('lichfield');var c=code(v),s=esc(c?c.toUpperCase():v.trim());
put('<h2>'+(s?'No page for '+s+' yet':'Type a town or postcode')+'</h2>'+(s?'<p class="ar-in-t">Not sure if we cover your street? Ask us.</p><div class="ar-ln"><a class="sx-b sx-line" href="tel:+441218150208">Call 0121 815 0208</a><a class="sx-b sx-wa sx-btn ar-wide" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></div>':'<p class="ar-in-t">For example Stafford, Hanley or ST4.</p>'));said.textContent=one('h2',R).textContent}
function pick(p){typed=full(Q.value)?Q.value:'';if(!typed)Q.value=p.n;shut();show(p);if(!figs)prices(function(){fill();if(now===p&&figs)show(p)});if(phone())Q.blur()}
on(R,'click',function(e){if(e.target.className==='ar-all-b'){var h=all('.ar-bars li[hidden]',R);h.forEach(function(l){l.hidden=false});e.target.remove();if(h[0])one('a',h[0]).focus({preventScroll:true})}});
var opts=[],at=-1;
function shut(){ls.hidden=true;at=-1;Q.setAttribute('aria-expanded','false');Q.removeAttribute('aria-activedescendant')}
function draw(){opts=find(Q.value).slice(0,phone()?5:6);at=-1;Q.removeAttribute('aria-activedescendant');
ls.innerHTML=opts.map(function(p,i){return '<li role="option" id="ar-o'+i+'" aria-selected="false"><b>'+esc(p.n)+'</b><span>'+esc(p.s)+'</span></li>'}).join('');
ls.hidden=!opts.length;Q.setAttribute('aria-expanded',String(!!opts.length))}
function mark_(i){at=i;[].forEach.call(ls.children,function(l,j){l.setAttribute('aria-selected',String(j===i))});if(i<0)Q.removeAttribute('aria-activedescendant');else Q.setAttribute('aria-activedescendant','ar-o'+i)}
on(Q,'focus',function(){prices(function(){fill();if(D.activeElement===Q&&!ls.hidden)draw()});if(Q.value)Q.select()});on(Q,'input',draw);
on(Q,'keydown',function(e){var n=opts.length;if(e.key==='Escape'){if(!ls.hidden){e.preventDefault();shut()}}
else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&n){e.preventDefault();if(ls.hidden){ls.hidden=false;Q.setAttribute('aria-expanded','true')}mark_(e.key==='ArrowDown'?(at+1)%n:(at<=0?n:at)-1)}});
on(Q,'blur',function(){setTimeout(shut,150)});
on(ls,'mousedown',function(e){e.preventDefault()});
on(ls,'click',function(e){var l=e.target.closest('li');if(l)pick(opts[[].indexOf.call(ls.children,l)])});
on(id('ar-form'),'submit',function(e){e.preventDefault();var p=at>=0&&!ls.hidden?opts[at]:find(Q.value)[0];if(p)pick(p);else if(!asked||asked===1)prices(function(){fill();p=find(Q.value)[0];if(p)pick(p);else{shut();none(Q.value)}});else{shut();none(Q.value);if(phone())Q.blur()}});
all('.ar-try button').forEach(function(b){on(b,'click',function(){Q.value=b.textContent;pick(find(Q.value)[0])})});
/* the map: a county is picked with its button or on the map itself; the view closes in and the towns show their prices */
var M=one('.ar-map svg'),MB=all('.ar-mb button'),MP=one('.ar-mp'),VB=[[0,0,600],[185,55,300],[284,240,180],[372,268,240],[225,345,200],[0,95,330]],view=VB[0],cur=0,pts=[];
var GO=['atp-towns','staffordshire','birmingham','warwickshire','ar-ws','ar-ws'];
('1 stoke-on-trent 307 115 b|1 newcastle-under-lyme 293 111 t|1 stafford 324 205 l|1 lichfield 405 262 t|1 tamworth 443 284 b|1 burton-upon-trent 457 207 u|1 cannock 349 258 l|2 birmingham 385 355 r|2 sutton-coldfield 406 316 b|2 wolverhampton 321 306 t|2 walsall 362 306 r|2 dudley 334 340 l|2 west-bromwich 358 338 b|3 solihull 419 386 b|3 coventry 494 388 t|3 leamington-spa 486 441 b|3 rugby 562 405 l|3 nuneaton 505 335 r|4 worcester 296 487 r|4 kidderminster 287 397 r|4 redditch 372 435 r|4 bromsgrove 340 422 l|5 shrewsbury 146 251 b|5 telford 233 264 b').split('|').forEach(function(s){
var a=s.split(' '),g=D.createElementNS(M.namespaceURI,'a'),q=a[4],x=q==='r'?10:/[lu]/.test(q)?-10:0,y=q==='t'?-28:q==='b'?22:q==='u'?-11:-2;g.setAttribute('class','ar-pt');g.setAttribute('href','/house-prices/'+a[1]);g.setAttribute('data-x',a[2]);g.setAttribute('data-y',a[3]);
g.innerHTML='<circle r="22" fill="transparent"/><circle class="ar-dot" r="5"/><text text-anchor="'+(q==='r'?'start':/[lu]/.test(q)?'end':'middle')+'"><tspan x="'+x+'" y="'+y+'">'+towns[a[1]].n+'</tspan><tspan x="'+x+'" dy="17">House prices</tspan></text>';M.appendChild(g);pts.push({g:g,c:+a[0],k:a[1]})});
function look(v){view=v;M.setAttribute('viewBox',v[0]+' '+v[1]+' '+v[2]+' '+v[2]);var u=v[2]/(M.clientWidth||600);all('[data-x]',M).forEach(function(g){g.setAttribute('transform','translate('+g.getAttribute('data-x')+' '+g.getAttribute('data-y')+') scale('+u+')')})}
var turn=0;function glide(to){var a=view,t0=0,id=++turn;if(calm()||!W.requestAnimationFrame)return look(to);
requestAnimationFrame(function f(t){if(id!==turn)return;t0=t0||t;var k=Math.min(1,(t-t0)/600),e=1-Math.pow(1-k,3);look(a.map(function(x,i){return x+(to[i]-x)*e}));if(k<1)requestAnimationFrame(f)})}
function county(){var n=cur,name=n?MB[n].textContent:'',l=pts.filter(function(p){return !n||p.c===n}),lo,hi,h=n?'<h3 class="sx-vh">'+name+'</h3>':'';
MB.forEach(function(b,i){b.setAttribute('aria-pressed',String(i===n))});all('path',M).forEach(function(p){p.setAttribute('class',+p.getAttribute('data-m')===n||!n?'ar-on':'')});M.setAttribute('class',n?'ar-zoom':'');
pts.forEach(function(p){p.g.setAttribute('class','ar-pt'+(p.c===n?' ar-on':''));if(figs&&figs[p.k])p.g.querySelectorAll('tspan')[1].textContent=gbp(figs[p.k].p)});
if(figs){l=l.filter(function(p){return figs[p.k]}).sort(function(a,b){return figs[a.k].p-figs[b.k].p});lo=l[0];hi=l[l.length-1];
if(lo)h+='<div class="ar-lh">'+[lo,hi].map(function(p,i){return '<a href="/house-prices/'+p.k+'"><small>'+(i?'Highest':'Lowest')+'</small><b class="ar-num">'+gbp(figs[p.k].p)+'</b><span>'+towns[p.k].n+'</span></a>'}).join('')+'</div><p>Middle sold price by town, '+figs.when+', HM Land Registry.</p>'}else if(asked<2)h+='<div class="ar-lh"><a><small>Lowest</small><b>£0</b><span>Town</span></a><a><small>Highest</small><b>£0</b><span>Town</span></a></div><p>Middle sold price by town, last 12 months, HM Land Registry.</p>';
MP.innerHTML=h+'<a class="ar-go" href="#'+GO[n]+'">'+(n?name+', town by town':'Every place, by county')+'</a>'}
function choose(n){cur=n;county();all('path.ar-on',M).forEach(function(p){if(n)M.insertBefore(p,one('.ar-cn'))});glide(VB[n])}
MB.forEach(function(b,i){on(b,'click',function(){choose(i)})});
all('path',M).forEach(function(p){on(p,'click',function(){var n=+p.getAttribute('data-m');choose(n)})});
on(W,'resize',function(){look(VB[cur])});look(view);county();
var A=F.elements.address,C=F.elements.postcode,m=one('.gf-msg',F),G=id('gf'),two=false;
one('.sx-send',F).type='submit';
function step(n,to){two=n===2;F.classList.toggle('sx-on2',two);one('.sx-count span',F).textContent=n;
one('.sx-for span',F).textContent=A.value.trim()+', '+C.value.trim().toUpperCase().replace(/\s+/g,'\u00a0');
if(to)to.focus({preventScroll:true});
var y=F.getBoundingClientRect().top;if(y<72||(phone()&&two))toForm()}
function toForm(s){W.scrollTo({top:Math.max(0,G.getBoundingClientRect().top+W.pageYOffset-96),behavior:s&&!calm()?'smooth':'auto'})}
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
if(W.MutationObserver)new MutationObserver(function(){var d=one('.gf-done');if(d&&(d.getBoundingClientRect().top<72||d.getBoundingClientRect().bottom>W.innerHeight))toForm()}).observe(G,{childList:true});
on(D,'click',function(e){var a=e.target.closest&&e.target.closest('a[href="#gf"],a[href="/sell#form"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
var d=one('.gf-done');if(!d&&a.getAttribute('href')!=='#gf'&&a.closest('#gf'))return;
e.preventDefault();e.stopPropagation();
if(typed&&!C.value&&a.closest('#ar-res'))C.value=typed.toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/(.{3})$/,' $1');
toForm(1);
var i=d||(W.matchMedia&&W.matchMedia('(pointer:coarse)').matches?F:F.elements[two?'name':'address']);if(i===F)F.tabIndex=-1;i.focus({preventScroll:true})},true);
var B=id('sx-bar'),T=id('ar-top'),E=id('sx-end'),w=0;
function bar(){w=0;var a=D.activeElement,typing=a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)&&!/^(button|checkbox|range|radio)$/.test(a.type);
B.classList.toggle('sx-up',!typing&&T.getBoundingClientRect().bottom<0&&E.getBoundingClientRect().top>W.innerHeight&&!one('.gf-done'))}
function soon(){if(!w)w=W.requestAnimationFrame(bar)}
B.hidden=false;['scroll','resize','load'].forEach(function(e){on(W,e,soon,{passive:true})});['focusin','focusout'].forEach(function(e){on(D,e,function(){setTimeout(soon,0)})});bar();
})();
