(function(){
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",arguments.callee);return}
var d=document,W=window;
if(W.__lx)return;W.__lx=1;
if(W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
function lazy(){
 var ims=d.querySelectorAll('img[loading="lazy"]');
 for(var i=0;i<ims.length;i++){(function(im){
  if(im.complete||im.__lx)return;im.__lx=1;
  im.classList.add('lx-ld','lx-fd');
  var done=function(){im.classList.remove('lx-ld');setTimeout(function(){im.classList.remove('lx-fd')},800)};
  im.addEventListener('load',done,{once:true});im.addEventListener('error',done,{once:true});
  if(im.complete)done();
  setTimeout(done,8000);
 })(ims[i])}
}
lazy();
function clip(el,stop){for(var n=el.parentElement;n&&n!==stop.parentElement;n=n.parentElement){var o=getComputedStyle(n).overflow;if(o.indexOf('hidden')>-1||o.indexOf('clip')>-1)return true}return false}
function orange(el){var c=getComputedStyle(el).backgroundColor.match(/\d+/g);return c&&+c[0]>225&&+c[1]>95&&+c[1]<175&&+c[2]<110&&(c[3]===undefined||+c[3]>0)}
function later(){var T0=performance.now();
 lazy();
 var q=[],as=d.querySelectorAll('a img'),bs=d.querySelectorAll('a[class],button[class],a.btn');
 for(var i=0;i<as.length;i++)q.push([0,as[i]]);
 for(var j=0;j<bs.length;j++)q.push([1,bs[j]]);
 var R=W.requestIdleCallback||function(f){return setTimeout(function(){f({timeRemaining:function(){return 8}})},16)};
 function run(dl){while(q.length&&dl.timeRemaining()>3){var it=q.shift(),el=it[1];
  if(it[0]===0){var a=el.closest('a');if(!a||a.closest('.hx-hdr,.ae-chat,footer'))continue;if(el.getBoundingClientRect().width<140)continue;if(clip(el,a)){a.classList.add('lx-card');el.classList.add('lx-zi')}}
  else if(el.offsetWidth>40&&el.offsetWidth<520&&!el.closest('footer')&&orange(el))el.classList.add('lx-shine')}
  W.__lxT=(W.__lxT||0);if(q.length)R(run);}
 R(run);
 var f=d.querySelectorAll('.c12-facts li');
 if(f.length&&'IntersectionObserver' in W){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);
   var li=e.target;li.classList.add('lx-on');var bb=li.querySelector('b');if(!bb)return;var m=bb.textContent.match(/^(\d+)(.*)$/);
   if(!m||+m[1]<10)return;var to=+m[1],suf=m[2],t0=0;
   function st(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1400);p=1-Math.pow(1-p,3);bb.textContent=Math.round(to*p)+suf;if(p<1)requestAnimationFrame(st)}
   requestAnimationFrame(st)})},{threshold:.6});
  for(var k=0;k<f.length;k++){f[k].classList.add('lx-li');io.observe(f[k])}
 }
  if(/^\/(news|guides)\/[^\/]+/.test(location.pathname)&&d.querySelector('article,main h1')&&!d.getElementById('lx-prog')){var p=d.createElement('div');p.id='lx-prog';p.setAttribute('aria-hidden','true');d.body.appendChild(p)}
}
function idle(){(W.requestIdleCallback||setTimeout)(later,{timeout:2500})}
if(d.readyState==='complete')idle();else W.addEventListener('load',idle);
var h=d.getElementById('hx-hdr');
if(h&&W.matchMedia('(min-width:861px)').matches){var on=false,q=false;
 function chk(){q=false;var s=W.scrollY>90;if(s!==on){on=s;h.classList.toggle('lx-slim',s)}}
 W.addEventListener('scroll',function(){if(!q){q=true;requestAnimationFrame(chk)}},{passive:true});chk()}
})();
