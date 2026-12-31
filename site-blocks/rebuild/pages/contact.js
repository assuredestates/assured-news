/* /contact: open or closed in UK time, the postcard form, the week strip, the phone bar.
   The form sends the same fields in the same order as the old page; its checks and messages are the old page's own. */
(function(){
var D=document,W=window,P=D.getElementById('po2-main'),F=D.getElementById('aec-form');if(!P||!F)return;
function one(s,r){return (r||P).querySelector(s)}
function all(s,r){return [].slice.call((r||P).querySelectorAll(s))}
function on(e,n,f,o){e.addEventListener(n,f,o)}
function say(k,t){all('[data-k="'+k+'"]').forEach(function(e){if(e.textContent!==t)e.textContent=t})}
function phone(){return W.innerWidth<901}
var Z=D.getElementById('kx-plate'),S=D.getElementById('kx-st'),DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/* ---- UK time, whatever the visitor's own clock zone is: clock changes are looked after by the browser's own time zone list ---- */
var fmt;try{fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'})}catch(e){}
function uk(){if(!fmt||!fmt.formatToParts)return null;var o={};fmt.formatToParts(new Date()).forEach(function(p){o[p.type]=+p.value});
return {d:Date.UTC(o.year,o.month-1,o.day)/864e5,m:o.hour%24*60+o.minute}}
/* d is a plain day number; Monday is 0 */
function wd(d){return (d+3)%7}
/* Bank holidays in England and Wales: not a working day, and no "open now" either way */
function hol(d){var t=new Date(d*864e5),y=t.getUTCFullYear(),u=function(m,x){return Date.UTC(y,m,x)/864e5},
a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,q=Math.floor((a+11*h+22*l)/451),n=h+l-7*q+114,E=u(Math.floor(n/31)-1,n%31+1),
first=function(m){var x=u(m,1);return x+(7-wd(x))%7},last=function(m,x){x=u(m,x);return x-wd(x)},ny=u(0,1),x=u(11,25),w=wd(x);
return [ny+(wd(ny)>4?7-wd(ny):0),E-2,E+1,first(4),last(4,31),last(7,31),x,x+1,w===4||w===5?x+3:x,w===5||w===6?x+2:x].indexOf(d)>-1||d===ny}
function works(d){return wd(d)<6&&!hol(d)}
/* a message sent while we are open: one working day. Sent while we are shut: the next day we are open */
function back(d,m){if(!(works(d)&&m<480))do d++;while(!works(d));return d}
function open(d,m){return works(d)&&m>=480&&m<1080}
function clock(m){var h=Math.floor(m/60),n=m%60;return (h%12||12)+(n?'.'+(n<10?'0':'')+n:'')+(h<12?'am':'pm')}
function tell(d,to,on1){return to===d?'today':to===d+1?'tomorrow':on1+DAYS[wd(to)]}
var now=null,at=null;
function plate(){now=uk();if(!now)return;var d=now.d,m=now.m,o=open(d,m),n=d;S.hidden=false;
if(hol(d)){Z.className='kx-plate kx-hol';one('b',S).textContent='Bank holiday';one('span',S).textContent='Our usual hours:'}
else{Z.className='kx-plate '+(o?'kx-on':'kx-off');if(!(works(d)&&m<480))do n++;while(!works(n));
one('b',S).textContent=o?'Open now':'Closed now';one('span',S).textContent=o?'until 6pm today':'opens '+tell(d,n,'')+' at 8am'}
say('by',(o?'by ':'')+tell(d,back(d,m),o?'':'on '));
var t=new Date(d*864e5);one('.kx-mark i').textContent=t.getUTCDate()+' '+MON[t.getUTCMonth()]+'\n'+t.getUTCFullYear()}

/* ---- the week strip: 336 half hours from this Monday ---- */
var R=one('.kx-str input'),box=one('.kx-str'),homes=all('.kx-homes>div'),B=one('.kx-now'),said=D.getElementById('kx-said'),wait=0,mine=0;
function edge(){return phone()?[.26,.56]:[1/3,5/12]}
/* the houses stand for 8am to 6pm; the marker moves so that 8am is always the left wall and 6pm the right one */
function spot(m){var a=edge()[0],b=edge()[1];return m<480?m/480*a:m<1080?a+(m-480)/600*b:a+b+(m-1080)/360*(1-a-b)}
function mins(x){var a=edge()[0],b=edge()[1];return x<a?x/a*480:x<a+b?480+(x-a)/b*600:1080+(x-a-b)/(1-a-b)*360}
function week(loud){if(!now)return;var mon=now.d-wd(now.d),i=+R.value,day=Math.floor(i/48),m=i%48*30,d=mon+day,o=open(d,m),to=back(d,m),w=DAYS[day]+', '+clock(m);
if(!mine){m=now.m;w=DAYS[day]+', '+clock(m)}
var by=mine?(o?'By ':'On ')+DAYS[wd(to)]:(o?'by ':'')+tell(d,to,o?'':'on ');by=by[0].toUpperCase()+by.slice(1);
box.style.setProperty('--x',(day+spot(m))/7*100+'%');say('at',mine?w:'Now, '+clock(m));say('day',by);
var st=o?'We are open. Call, WhatsApp or write.':hol(d)?'It is a bank holiday. Send a message at any hour.':'We are closed. Send a message at any hour.';say('st',st);
R.setAttribute('aria-valuetext',w+', '+(o?'open':'closed'));B.hidden=!mine;
homes.forEach(function(h,n){h.classList.toggle('kx-y',n===day);h.classList.toggle('kx-hol',hol(mon+n))});
if(loud){clearTimeout(wait);wait=setTimeout(function(){said.textContent=w+'. '+st+' We get back to you '+by.toLowerCase().replace(/\b([a-z]+day)$/,function(x){return x[0].toUpperCase()+x.slice(1)})+'.'},700)}}
function reset(){mine=0;if(now)R.value=wd(now.d)*48+Math.floor(now.m/30);week()}
/* pointer: the strip is not an even ruler, so the finger's place is read here; the keyboard uses the range itself */
var drag=0;function point(e){var r=box.getBoundingClientRect(),x=Math.min(.99999,Math.max(0,(e.clientX-r.left)/r.width))*7,day=Math.floor(x);mine=1;R.value=day*48+Math.min(47,Math.floor(mins(x-day)/30+.02));week(1)}
on(R,'pointerdown',function(e){if(e.button)return;drag=1;mine=1;e.preventDefault();try{R.setPointerCapture(e.pointerId)}catch(x){}R.focus({preventScroll:true});point(e)});
on(R,'pointermove',function(e){if(drag)point(e)});['pointerup','pointercancel'].forEach(function(n){on(R,n,function(){drag=0})});
on(R,'input',function(){if(!drag){mine=1;week(1)}});on(B,'click',function(){reset();R.focus({preventScroll:true})});
function tick(){plate();if(!mine)reset();else week()}
tick();setInterval(tick,20000);on(D,'visibilitychange',function(){if(!D.hidden)tick()});on(W,'resize',function(){week()});

/* ---- the postcard ---- */
var card=D.getElementById('enquiry'),done=D.getElementById('aec-done'),send=one('.aec-send'),fail=one('.aec-fail'),busy=0;
var EMAIL=/^[^@\s]+@[^@\s]+\.[^@\s]+$/,PC=/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/,ORDER={seller:['address','postcode','type','timescale'],buyer:['areas','position','budget','type'],auction:['interest','property','areas']};
all('.aec-ff em').forEach(function(e){e.__o=e.textContent});
function topic(){var c=one('input[name=topic]:checked',F);return c?c.value:'seller'}
function show(){var t=topic();F.setAttribute('data-t',t==='else'?'':t);
all('[data-g]',F).forEach(function(g){var k=g.getAttribute('data-g'),y=k===t||(k==='main'&&t!=='else');g.hidden=!y;if(ORDER[k])all('input,select,textarea',g).forEach(function(i){i.disabled=!y})});
all('.kx-stamp b').forEach(function(b){b.classList.toggle('kx-y',b.getAttribute('data-s')===t)})}
function clear(i){var w=i.closest('.aec-ff');if(!w)return;w.classList.remove('bad');i.removeAttribute('aria-invalid');i.removeAttribute('aria-describedby')}
function mark(i,m){var w=i.closest('.aec-ff'),e=one('em',w);w.classList.add('bad');e.textContent=m||e.__o;i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',e.id)}
function check(side){var bad=null;all('input,select,textarea',side).forEach(function(i){if(i.disabled||!i.closest('.aec-ff'))return;var v=i.value.trim(),m=null;clear(i);
if(i.required&&!v)m='';else if(v&&i.type==='email'&&!EMAIL.test(v))m='';
else if(v&&i.name==='phone'&&v.replace(/\D/g,'').length<10)m='Please check your phone number.';
else if(v&&i.name==='postcode'){if(PC.test(v)){v=v.toUpperCase().replace(/\s+/g,'');i.value=v.slice(0,-3)+' '+v.slice(-3)}else m='Please enter the full postcode of the property, for example ST4 5AB.'}
if(m!==null){mark(i,m);bad=bad||i}});return bad}
var X=one('.kx-a',F),Y=one('.kx-b',F);
function turn(y,quiet){F.classList.toggle('kx-turn',y);F.classList.toggle('kx-rev',!y);if(quiet)return;var r=card.getBoundingClientRect().top;if(r<70||r>200)card.scrollIntoView();var i=y?D.getElementById('aec-name'):one('input[name=topic]:checked',F);if(i)i.focus({preventScroll:true})}
function next(){var b=check(X);if(b){b.focus();return}turn(true)}
on(F,'change',function(e){if(e.target&&e.target.name==='topic')show()});
on(F,'input',function(e){var w=e.target.closest&&e.target.closest('.aec-ff');if(w&&w.classList.contains('bad'))clear(e.target)});
on(one('.kx-go'),'click',next);on(one('.kx-back'),'click',function(){turn(false)});
function pack(t){var a=new FormData(F),b=new FormData(),done1={topic:1};function add(k){if(done1[k])return;done1[k]=1;a.getAll(k).forEach(function(v){b.append(k,v)})}
['name','phone','email'].concat(ORDER[t],['marketing','website']).forEach(add);a.forEach(function(v,k){add(k)});
var n=one('[data-notes]',F).value.trim();b.append('notes','Sent from the Contact us page'+(n?' | '+n:''));b.append('form',t);return b}
on(F,'submit',function(e){e.preventDefault();var t=topic();if(t==='else'||busy)return;
if(phone()&&!F.classList.contains('kx-turn')){next();return}
var a=check(X),b=check(Y);if(a||b){if(a&&phone())turn(false,1);(a||b).focus();return}
busy=1;fail.hidden=true;send.disabled=true;
fetch('/register/submit',{method:'POST',body:pack(t)}).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw new Error(j.error||'error');
F.hidden=true;F.reset();show();turn(false,1);done.hidden=false;done.focus({preventScroll:true});done.scrollIntoView({block:'center'})
}).catch(function(x){fail.textContent=String(x.message).indexOf('check')>-1?'Please complete the security check and try again.':'Sorry, something went wrong. Please try again, or call 0121 815 0208.';fail.hidden=false
}).then(function(){busy=0;send.disabled=false;if(W.turnstile)try{W.turnstile.reset(one('.cf-turnstile'))}catch(x){}})});
show();on(W,'pageshow',show);

/* ---- the phone bar: only between the first screen and the last panel, never over the form ---- */
var bar=D.getElementById('sx-bar'),hero=one('.kx-ways'),end=D.getElementById('sx-end'),q=0;bar.hidden=false;
function lift(){q=0;var h=W.innerHeight,c=card.getBoundingClientRect(),y=hero.getBoundingClientRect().bottom<60&&!(c.top<h-60&&c.bottom>90)&&end.getBoundingClientRect().bottom>h*.4&&one('.sx-acts',end).getBoundingClientRect().top>h;bar.classList.toggle('sx-up',y)}
function ask(){if(!q)q=requestAnimationFrame(lift)}
on(W,'scroll',ask,{passive:true});on(W,'resize',ask);lift();
})();
