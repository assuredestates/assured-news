const fs=require('fs'),D=require('path').join(__dirname,'..'),blk=fs.readFileSync(D+'/src/block.js','utf8');
const { chromium, devices } = require('playwright');
const B='https://assuredestates.co.uk';
const PAGES={
 'probate-valuation':'#gf-form','estate-agents-hanley':'#gf-form','commercial':'#gf-form',
 'probate-property-auction':'form.lb-form','sell':'form.lb-form',
 'instant-valuation':'iv','developers':'#aec-form','contact':'#aec-form','register#seller':'#f-seller'};
const only=process.argv[2]?process.argv[2].split(','):Object.keys(PAGES);
const scen=process.argv[3]?process.argv[3].split(','):['ok','badpc','blank','notok','srv','noscript'];
const TS=(mode)=>`window.turnstile={render:function(b,o){${mode==='ok'?"setTimeout(function(){o.callback&&o.callback('TESTTOK')},300)":''};return 'w1'},reset:function(){},getResponse:function(){return ${mode==='ok'?"'TESTTOK'":"''"}}};var q=new URL(document.currentScript.src).searchParams.get('onload');if(q&&window[q])window[q]();document.querySelectorAll('.cf-turnstile').forEach(function(d){${mode==='ok'?"var i=document.createElement('input');i.type='hidden';i.name='cf-turnstile-response';i.value='TESTTOK';d.appendChild(i)":''}});`;
(async()=>{
 const b=await chromium.launch();
 for(const p of only) for(const s of scen){
  const ctx=await b.newContext({...devices['Pixel 7'],viewport:{width:412,height:+(process.env.VH||430)}});
  const pg=await ctx.newPage(); let posts=[];
  await pg.route('**/*',async r=>{const u=r.request().url();
   if(u.includes('challenges.cloudflare.com')) return s==='noscript'?r.abort():r.fulfill({contentType:'text/javascript',body:TS(s==='notok'?'no':'ok')});
   if(/register\/submit|instant-valuation\/(email|submit)/.test(u)){const body=r.request().postData()||'';posts.push(body);
     return r.fulfill({status:s==='srv'?200:200,contentType:'application/json',body:JSON.stringify(s==='srv'?{ok:false,error:'Error: busy'}:{ok:true})});}
   if(/umami|elevenlabs/.test(u)) return r.abort();
   if(u.includes('/ae-data/address/get')) return r.fulfill({contentType:'application/json',body:'{}'});
   if(r.request().method()!=='GET') return r.fulfill({contentType:'application/json',body:'{"ok":true}'});
   if(process.env.FH&&r.request().resourceType()==='document'&&u.startsWith(B)){const x=await r.fetch();let h=await x.text();const css=/FH_CSS = (".*");/.exec(blk)[1];const js=fs.readFileSync(D+'/src/page.js','utf8');h=h.replace(/<head[^>]*>/,m=>m+'<style>'+JSON.parse(css)+'</style><script>'+js+'</script>');return r.fulfill({response:x,body:h});}
 return r.continue();});
  const errs=[];pg.on('pageerror',e=>errs.push(e.message.slice(0,100)));
  try{
  await pg.goto(B+'/'+p,{waitUntil:'load',timeout:60000}); await pg.waitForTimeout(1500);
  let F=PAGES[p]; const pc=s==='badpc'?'NG15':s==='tidy'?'ng15-7te.':'NG15 7TE';
  const V={name:'TEST Please ignore',phone:'07700900123',email:'test@example.com',postcode:pc,address:s==='blank'?'':'12 Test Street, Hucknall',homes:'5'};
  if(F==='iv'){ await pg.fill('#iv-pc',s==='badpc'?'NG15':s==='ok2'?'NG15 7TE':'ST4 5AB'); await pg.click('#iv-type button'); await pg.click('#iv-beds button >> nth=2'); await pg.click('#iv-1 .iv-go'); await pg.waitForTimeout(2500); F=(await pg.isVisible('#iv-2'))?'#iv-2':'#iv-1'; }
  const f=pg.locator(F).first();
  const steps=async()=>{ for(let k=0;k<3;k++){
    for(const i of await f.locator('input:visible,select:visible,textarea:visible').all()){
      const n=await i.getAttribute('name')||(await i.getAttribute('id')||'').replace('iv-addr','address').replace('iv-',''); const t=await i.evaluate(e=>e.tagName+'|'+e.type);
      if(t.startsWith('SELECT')){ await i.selectOption({index:1}).catch(()=>{}); continue;}
      if(/checkbox|radio/.test(t)) continue;
      const v=V[n]; if(v===undefined) continue; if(await i.inputValue()) continue;
      if(v==='') continue; await i.tap().catch(()=>{}); await i.pressSequentially(v,{delay:15});
    }
    const nx=f.locator('.sx-next:visible,button:visible',{hasText:/^(Next|Continue|Start my free)/}); if(await nx.count() && k===0){ await nx.first().tap(); await pg.waitForTimeout(500);} else break; } };
  await steps();
  const btn=f.locator('button[type=submit]:visible').last(); 
  if(await btn.count()){ await btn.scrollIntoViewIfNeeded(); await btn.tap({timeout:5000}).catch(e=>errs.push('TAP '+e.message.slice(0,200))); }
  await pg.waitForTimeout(s==='notok'?13500:1800);
  const st=await pg.evaluate(()=>{const o=[];document.querySelectorAll('.gf-msg,.lb-msg,.aec-fail,.rg-fail,#iv-m1,#iv-m2,.rg-f.bad .rg-err,.aec-ff.bad .aec-er,.aec-ff.bad [class*=err],.gf-done,.lb-done,#aec-done,#rg-done,#iv-3').forEach(m=>{const r=m.getBoundingClientRect();if(!m.textContent.trim()||!r.height)return;o.push((m.className||m.id)+' "'+m.textContent.trim().slice(0,90)+'" top='+Math.round(r.top)+' bottom='+Math.round(r.bottom)+(r.bottom<70||r.top>innerHeight?' OFFSCREEN':r.top>innerHeight*0.55?' (behind keyboard)':' seen'))});return {vh:innerHeight,focus:document.activeElement&&(document.activeElement.name||document.activeElement.id||document.activeElement.tagName),o}});
  console.log(p,'|',s,'| posts',posts.length,'| focus',st.focus,'|',st.o.join(' ;; ')||'NO MESSAGE','|',errs.join(';'));
  await pg.screenshot({path:`/tmp/${process.env.TAG||'live'}-${p.replace(/\W/g,'_')}-${s}.png`});
  }catch(e){console.log(p,s,'ERR',e.message.slice(0,300))}
  await ctx.close();
 }
 await b.close();
})();
