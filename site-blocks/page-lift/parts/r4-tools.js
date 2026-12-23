// ---- Page lift, part "r4-tools" (plR4T / PL_R4T_): round 4 behaviour fixes in tools (23 Dec 2026) ----
// From the 23 Dec search for improvements (findings "forms-5", "forms-23", "forms-9"). Each fix is one small inline
// script before </body> of the page it names; nothing else on the page changes and there is no new style. The sums
// themselves (deposit minimum, stamp duty) are fixed in site-blocks/facts-fix/src/more/r4-tools.js, not here.
//  1. forms-5  /fees and /sell, the fee box ("Price in pounds" / "Expected sale price in pounds"). The box kept only
//              the digits of what was typed, so pence became pounds (250000.75 turned into 25,000,075, a pasted
//              "£250,000.00" into 25,000,000) and "250k" was read as £250. The script tidies the box before the page
//              reads it: pence are dropped, "250k" becomes 250,000 and "1.5m" 1,500,000. Plain typing is not touched
//              (the box is only rewritten when there is a point or a k/m to deal with). After a typed point the next
//              two digits are the pence and are dropped; a space typed before the unit ("1.2 m") keeps them
//              pending, so it gives 1,200,000 (repair after the checker's test: it gave 1,000,000). Both pages are
//              bundler pages: the script is in both copies and listens on window, which the swap to the template
//              copy keeps.
//  2. forms-23 /calculators, the monthly payment calculator. A rate over 25% or a term over 40 years was capped in
//              the sum while the box still showed what was typed, "-3" was worked as 3, and "4,5" as 45 (so 25%).
//              On leaving the rate or term box, the box now shows the figure the calculator uses; a comma between
//              digits ("4,5", also "4, 5") is read as a decimal point. The caps (25 and 40) are the calculator's own.
//  3. forms-9  /price-guide. When the exact postcode has no sales the result opened on the empty tab ("In B1 1AA
//              (0)") with the nearby sales one tab along: it now opens on the first tab that has sales. And a
//              refresh (or Back) lost the result: the postcode is now kept in the page's history entry
//              (history.state, not the address: "The postcode is never put in the address bar", engagement block)
//              and looked up again when that same entry is loaded again. A new visit to the page starts empty as before.
// Idempotent (script ids "plr4t-…"), never throws, and only acts on the pages named above.
// UNDO: delete this file (nothing else refers to it).
const PL_R4T_FEE_JS = "(function(){if(window.__plr4fee)return;window.__plr4fee=1;var SEL='input[aria-label=\"Price in pounds\"],input[aria-label=\"Expected sale price in pounds" +
  "\"]';var desc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');if(!desc||!desc.set)return;" +
  "function unit(n,u){return String(Math.round(parseFloat(n)*(u.toLowerCase()==='k'?1e3:1e6)))}window.addEventListener('input',function(e){var i=e.target;" +
  "if(!i||!i.matches||!i.matches(SEL))return;var raw=String(i.value).replace(/[\\u00a3,\\s]/g,''),st=i.__plr4p,out=null,m,x,t;" +
  "if(st&&raw===st.d&&/\\s$/.test(i.value))return;if(!st)raw=raw.replace(/^0+(?=\\d)/,'');" +
  "if(st&&(m=/^(\\d+)([km]?)$/i.exec(raw))&&m[1].indexOf(st.d)===0&&(m[1].length>st.d.length||m[2])){x=m[1].slice(st.d.length);" +
  "if(m[2]){out=unit(st.d+'.'+(st.f+x||'0'),m[2]);i.__plr4p=null}else if(st.f.length>1&&!st.t)i.__plr4p=null;else{st.f+=x;" +
  "if(st.t&&st.f.length>2){out=i.__plr4j=st.d+st.f;i.__plr4p=null}else out=st.d}}else if((m=/^(\\d+)\\.(\\d*)$/.exec(raw))){t=/^[1-9]\\d{0,2}$/.test(m[1])||m" +
  "[1]===i.__plr4j;if(t&&m[2].length===3){i.__plr4p=null;i.__plr4j=m[1]+m[2]}else{out=m[1];" +
  "i.__plr4p=m[2]?null:{d:m[1],f:'',t:t}}}else{i.__plr4p=i.__plr4j=null;" +
  "if((m=/^(\\d+(?:\\.\\d+)?)([km])$/i.exec(raw)))out=unit(m[1],m[2])}if(out!==null&&out!==i.value)desc.set.call(i,out);},true);" +
  "window.addEventListener('blur',function(e){var i=e.target;if(i&&i.matches&&i.matches(SEL))i.__plr4p=i.__plr4j=null},true);})();";
const PL_R4T_MORT_JS = "(function(){if(window.__plr4mg)return;window.__plr4mg=1;document.addEventListener('change',function(e){var t=e.target,id=t&&t.id;" +
  "if(id!=='mg-r'&&id!=='mg-y')return;var s=String(t.value).trim();if(s==='')return;s=s.replace(/(\\d),\\s*(\\d)/,'$1.$2');" +
  "var v=parseFloat(s.replace(/[^0-9.]/g,''));if(!isFinite(v)||v<0)v=0;var max=id==='mg-r'?25:40;if(v>max)v=max;var out=String(+v.toFixed(2));" +
  "if(out!==t.value)t.value=out;},true);})();";
const PL_R4T_PG_JS = "(function(){if(window.__plr4pg)return;window.__plr4pg=1;var D=document,box=D.querySelector('.eg-box[data-eg=pg]');if(!box)return;" +
  "var res=box.querySelector('.eg-res'),inp=box.querySelector('input'),fm=box.querySelector('form'),btn=box.querySelector('button');" +
  "if(!res||!inp||!fm)return;function keep(v){try{var s=history.state,o={},k;if(s&&typeof s==='object'){for(k in s)o[k]=s[k]}else if(s!=null)return;" +
  "if(v){if(o.aePg===v)return;o.aePg=v}else{if(!('aePg' in o))return;delete o.aePg;k=null;for(k in o)break;" +
  "if(k===null)o=null}history.replaceState(o,'')}catch(x){}}function seen(){if(res.hidden){keep('');return}var tl=res.querySelector('.eg-tabs');" +
  "if(!tl||tl.__plr4)return;tl.__plr4=1;var tb=tl.querySelectorAll('button'),none=/\\(0\\)\\s*$/,i;if(tb.length>1&&none.test(tb[0].textContent)){for(i=1;" +
  "i<tb.length;i++)if(!none.test(tb[i].textContent)){tb[i].click();break}}keep(String(inp.value).trim().toUpperCase().slice(0,8));" +
  "}try{new MutationObserver(seen).observe(res,{childList:true,attributes:true,attributeFilter:['hidden']})}catch(x){return}if(!res.hidden)seen();" +
  "function back(){try{var s=history.state,v=s&&typeof s==='object'&&typeof s.aePg==='string'?s.aePg:'',now=String(inp.value).trim().toUpperCase();" +
  "if(v&&res.hidden&&(!now||now===v)&&!(btn&&btn.disabled)&&/^[A-Z0-9 ]{2,8}$/.test(v)){inp.value=v;" +
  "fm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))}}catch(x){}}if(D.readyState==='complete')setTimeout(back,0);" +
  "else window.addEventListener('load',function(){setTimeout(back,0)});})();";

// Text for the JSON page template of bundler pages: quotes escaped, "</" written as "<\u002F".
function plR4TTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }

// Puts <script id=…> before </body>; on a bundler page also before the </body> of the copy in its JSON template.
function plR4TAdd(html, id, js) {
  if (html.indexOf(id) >= 0) return html; // already there
  const tag = '<script id="' + id + '">' + js + "</script>";
  const end = html.lastIndexOf("</body>");
  if (end < 0) return html;
  let out = html.slice(0, end) + tag + html.slice(end);
  const open = '<script type="__bundler/template">', a = out.indexOf(open);
  if (a >= 0 && a < end) {
    const z = out.indexOf("</script>", a), b = z < 0 ? -1 : out.lastIndexOf("<\\u002Fbody>", z);
    if (b > a) out = out.slice(0, b) + plR4TTpl(tag) + out.slice(b);
  }
  return out;
}

PL_PARTS.push(function plR4Tools(path, html) {
  try {
    if (typeof html !== "string" || typeof path !== "string") return html;
    if ((path === "/fees" || path === "/sell") && html.indexOf("rice in pounds") >= 0) return plR4TAdd(html, "plr4t-fee", PL_R4T_FEE_JS);
    if (path === "/calculators" && html.indexOf('id="mg-r"') >= 0) return plR4TAdd(html, "plr4t-mort", PL_R4T_MORT_JS);
    if (path === "/price-guide" && html.indexOf('data-eg="pg"') >= 0) return plR4TAdd(html, "plr4t-pg", PL_R4T_PG_JS);
    return html;
  } catch (e) { return html; }
});
