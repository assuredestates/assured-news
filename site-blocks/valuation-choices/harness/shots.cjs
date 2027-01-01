const { chromium, devices } = require('playwright'); const fs=require('fs'); const path=require('path');
const OUT=path.join(__dirname,'out'); const dsf=Number(process.argv[2]||1); const dir=process.argv[3]||'/tmp/work/shots';
fs.mkdirSync(dir,{recursive:true});
const map={'/valuation':'_valuation.html','/virtual-staging':'_virtual-staging.html','/sell':'_sell.html','/instruct':'_instruct.html'};
(async()=>{const b=await chromium.launch();
for (const [name,ctxo] of [['computer',{viewport:{width:1440,height:900},deviceScaleFactor:dsf}],['iphone',{...devices['iPhone 14']}]]) {
 const c=await b.newContext(ctxo); await c.addInitScript(()=>{try{localStorage.setItem('aeConsent','no')}catch(e){}});
 await c.route(/assuredestates\.co\.uk\/(valuation|virtual-staging|sell|instruct)(\?.*)?$/, r=>{const p=new URL(r.request().url()).pathname; r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:fs.readFileSync(path.join(OUT,map[p]))});});
 await c.route(/assuredestates\.co\.uk\/_vc\//, r=>r.fulfill({status:200,contentType:'image/jpeg',body:fs.readFileSync(path.join(__dirname,'../../../site-media/vc',path.basename(new URL(r.request().url()).pathname)))}));
 for (const p of ['/valuation','/virtual-staging']) {
  const pg=await c.newPage(); await pg.goto('https://assuredestates.co.uk'+p,{waitUntil:'networkidle'}).catch(()=>{});
  await pg.addStyleTag({content:'[class*=chat],[id*=chat]{display:none!important}'});
  await pg.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}scrollTo(0,0)});
  await pg.waitForTimeout(1200);
  const info=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,main:document.querySelector('main').getBoundingClientRect().height,days:document.querySelectorAll('#vc-day option').length}));
  console.log(name,p,JSON.stringify(info));
  const m=await pg.$('main'); await m.screenshot({path:`${dir}/${name}${p.replace('/','-')}.jpg`,quality:80,type:'jpeg'});
  await pg.close();
 }
 await c.close();
}
await b.close();})();
