// node tools/shade-guides.js <width>: contrast of the white words that stand on photos (needs python3 with Pillow)
const L=require('./lib-colour'),{chromium}=require('playwright'),{execFileSync}=require('child_process');(async()=>{const w=+process.argv[2]||390,b=await chromium.launch(),c=await L.ctxFor(b,w,0,{reducedMotion:'reduce'});await L.route(c,L.newWorker());const p=await L.open(c,'/guides/');
await p.addStyleTag({content:'.ae-chat-ph,#sx-bar,#hx-hdr{visibility:hidden!important}'});let low=0;
const run=async(n,q)=>{const R=await p.evaluate(q=>{const o=[];document.querySelectorAll(q).forEach(e=>{const g=document.createRange();g.selectNodeContents(e);const r0=g.getBoundingClientRect(),q0=e.getBoundingClientRect(),y0=Math.max(r0.top,q0.top),r={left:r0.left,top:y0,width:r0.width,height:Math.min(r0.bottom,q0.bottom)-y0};if(r.width>2)o.push([e.textContent.trim().slice(0,24),r.left+scrollX,r.top+scrollY,r.width,r.height,parseFloat(getComputedStyle(e).fontSize)])});return o},q);
const t=await p.addStyleTag({content:q+'{color:transparent!important;text-shadow:none!important}'});const f=L.RB+'out/shade-'+w+'.png';await p.screenshot({path:f,fullPage:true});await t.evaluate(e=>e.remove());
const out=execFileSync('python3',['-I','-W','ignore','-c',`
import sys,json
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB')
def l(c):
  v=[(x/255/12.92 if x/255<=.03928 else ((x/255+.055)/1.055)**2.4) for x in c];return .2126*v[0]+.7152*v[1]+.0722*v[2]
for n,x,y,w,h,s in json.loads(sys.argv[2]):
  a=sorted(l(p) for p in im.crop((int(x),int(y),int(x+w),int(y+h))).getdata())
  if a: r=1.05/(a[int(len(a)*.92)]+.05);need=3 if s>=24 else 4.5;print(('ok  ' if r>=need else 'LOW '),round(r,2),'need',need,sys.argv[3],n)
`,f,JSON.stringify(R),n]).toString();low+=(out.match(/LOW/g)||[]).length;console.log(out.split('\n').filter(x=>process.env.ALL||/LOW/.test(x)).join('\n'))};
for(const k of ['sell','buy','auc','inh','let','com']){await p.click('[data-w='+k+']');await p.waitForTimeout(700);await run(k,'.gd-three b')}
await run('sold','.gd-sold :is(h3,p)');await p.evaluate(()=>document.querySelectorAll('.gd-b').forEach(x=>x.open=false));await p.waitForTimeout(300);await run('shut','.gd-b :is(.gd-n,h3)');
await p.evaluate(()=>{document.querySelectorAll('.gd-b')[0].open=true});await p.waitForTimeout(700);await run('one open','.gd-b :is(.gd-n,h3)');await p.evaluate(()=>{document.querySelectorAll('.gd-b')[4].open=true});await p.waitForTimeout(700);await run('legal open','.gd-b[open] :is(.gd-n,h3)');await p.evaluate(()=>{document.querySelectorAll('.gd-b')[2].open=true});await p.waitForTimeout(700);await run('selling open','.gd-b[open] :is(.gd-n,h3)');
console.log(w,low+' low');await b.close()})()
