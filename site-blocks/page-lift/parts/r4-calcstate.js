// Page lift part, round 4 (finding forms-8, 23 Dec 2026): the calculators keep their figures in the address.
// On /calculators and /calculators/* a small script writes every box that differs from its starting value into the
// address (history.replaceState, for example ?gc-p=425000&gc-t=ftb) and reads the values back on load. So a refresh,
// and a link made by "Share this result", show the visitor's own figures instead of the starting example. Back at the
// starting values the address is clean again; anything unexpected in the address is ignored (a number box only takes a number). The canonical link stays
// the plain address. The other half of the fix is the Facts fix rule in facts-fix/src/more/r4-share.js.
const PL_R4CS_JS = "(function(){\n  if(!/^\\/calculators(\\/|$)/.test(location.pathname))return;\n  var RE=/^(gc|sd|sc|av|ab|ry|mg)-[a-z-]+$/,def={},fmt={},t,ready=false;\n  function all(){return [].filter.call(document.querySelectorAll('input[id],select[id]'),function(e){return RE.test(e.id)&&!e.readOnly&&!e.disabled&&e.type!=='hidden'})}\n  function val(e){return e.type==='checkbox'?(e.checked?'1':'0'):String(e.value).replace(/[\\u00a3,\\s]/g,'')}\n  function fire(e,n){e.dispatchEvent(new Event(n,{bubbles:true}))}\n  function write(){if(!ready)return;var q=[];all().forEach(function(e){var v=val(e);if(v!==def[e.id])q.push(e.id+'='+encodeURIComponent(v))});\n    var u=location.pathname+(q.length?'?'+q.join('&'):'')+location.hash;\n    if(u!==location.pathname+location.search+location.hash){try{history.replaceState(history.state,'',u)}catch(x){}}}\n  function later(){clearTimeout(t);t=setTimeout(write,400)}\n  function read(){location.search.slice(1).split('&').forEach(function(kv){var i=kv.indexOf('=');if(i<1)return;var id=kv.slice(0,i),v;try{v=decodeURIComponent(kv.slice(i+1))}catch(x){return}\n    if(!RE.test(id)||!/^[\\w.\\-]{1,12}$/.test(v))return;var e=document.getElementById(id);if(!e||e.readOnly||e.disabled||e.type==='hidden')return;\n    if(e.type==='checkbox'){if(e.checked!==(v==='1')){e.checked=v==='1';fire(e,'input');fire(e,'change')}}\n    else if(e.tagName==='SELECT'){if([].some.call(e.options,function(o){return o.value===v})){e.value=v;fire(e,'input');fire(e,'change')}}\n    else{if(/^\\d*\\.?\\d*$/.test(def[id]||'')&&!/^\\d+(\\.\\d+)?$/.test(v))return;e.value=fmt[id]&&/^\\d+$/.test(v)?Number(v).toLocaleString('en-GB'):v;fire(e,'input');fire(e,'change')}})}\n  function start(){if(ready)return;all().forEach(function(e){def[e.id]=val(e);fmt[e.id]=/\\d,\\d/.test(e.value)});if(location.search)read();ready=true;\n    document.addEventListener('input',later,true);document.addEventListener('change',later,true);document.addEventListener('click',later,true)}\n  if(document.readyState==='complete')setTimeout(start,300);else window.addEventListener('load',function(){setTimeout(start,300)});\n})();\n";
const PL_R4CS_V = (() => { let h = 5381; for (let i = 0; i < PL_R4CS_JS.length; i++) h = (h * 33 + PL_R4CS_JS.charCodeAt(i)) >>> 0; return h.toString(36); })();
PL_ASSETS["/_pl/r4-calcstate.js"] = ["text/javascript; charset=utf-8", PL_R4CS_JS];
PL_PARTS.push(function plR4CSRun(path, html) {
  try {
    if (typeof html !== "string" || !/^\/calculators(\/[a-z0-9-]+)?$/.test(path)) return html;
    if (html.indexOf("/_pl/r4-calcstate.js") >= 0) return html; // already done
    const b = html.lastIndexOf("</body>");
    if (b < 0) return html;
    return html.slice(0, b) + '<script defer src="/_pl/r4-calcstate.js?v=' + PL_R4CS_V + '"></script>' + html.slice(b);
  } catch (e) { return html; }
});
