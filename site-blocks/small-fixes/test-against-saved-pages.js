const fs=require('fs'), vm=require('vm');
const src=fs.readFileSync('/mnt/project-files/website-small-fixes/small-fixes-block.js','utf8');
const ctx={}; vm.createContext(ctx); vm.runInContext(src+'\nthis.smallFixes=smallFixes;this.SF_FIXES=SF_FIXES;',ctx);
const map={'/':'index','/estate-agency':'estate-agency','/buy':'buy','/register':'register','/fees':'fees','/guides/stamp-duty-in-england':'guides__stamp-duty-in-england','/probate-property-auction':'probate-property-auction','/guides/selling-at-auction-solihull':'guides__selling-at-auction-solihull','/lot-14-32-lode-lane-solihull':'lot-14-32-lode-lane-solihull','/auctions':'auctions','/faq':'faq','/price-guide':'price-guide'};
let fail=0; fs.mkdirSync('/tmp/sftest/out',{recursive:true});
function tplOK(h){const m=h.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/); if(!m) return 'no-tpl'; try{JSON.parse(m[1]);return 'json-ok'}catch(e){return 'JSON-BAD '+e.message}}
for(const [p,f] of Object.entries(map)){
  const h=fs.readFileSync('/tmp/site/pages/'+f+'.html','utf8');
  const o=ctx.smallFixes(h,p);
  // which fixes applied
  const res=ctx.SF_FIXES[p].map(x=>{ if(x==='sfFaqMove'){const a=h.indexOf('Where will my home be advertised?</h3>'),b=o.indexOf('Where will my home be advertised?</h3>'),c=o.indexOf('<h2 id="buying">');return b<c&&a>h.indexOf('<h2 id="buying">')?'moved':'NOT MOVED'}
    const [a,b,n]=x; const before=(typeof a==='string')?h.split(a).length-1:(h.match(a)||[]).length; return before===n?'ok':'SKIP('+before+')'});
  const t1=tplOK(h), t2=tplOK(o);
  if(res.some(r=>r!=='ok'&&r!=='moved')||t1!==t2) fail++;
  // idempotent: running again changes nothing harmful (counts no longer match)
  const o2=ctx.smallFixes(o,p);
  console.log(p.padEnd(40),res.join(' '),'| tpl',t1,'->',t2,'| len',h.length,'->',o.length,'| again same:',o2===o);
  fs.writeFileSync('/tmp/sftest/out/'+f+'.html',o);
}
// other pages untouched
for(const f of fs.readdirSync('/tmp/site/pages')){ const h=fs.readFileSync('/tmp/site/pages/'+f,'utf8'); if(ctx.smallFixes(h,'/some-other')!==h) {console.log('CHANGED other',f);fail++;} }
console.log(fail?'FAILURES '+fail:'ALL OK');
