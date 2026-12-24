/* parts of a page that come from other Workers or arrive later: same colours, done before they are shown */
(function(){var D=document,seen=new WeakMap(),Q='style,[style*="#"],[style*="rgb"],[fill],[stroke],[stop-color]';
function css(e){var t=e.textContent;if(e.id==="c12-css"||seen.get(e)===t.length)return;var n=c12(t);if(n!==t)e.textContent=n;seen.set(e,n.length)}
function one(e){if(e.nodeName==="STYLE")return css(e);["style","fill","stroke","stop-color"].forEach(function(a){var v=e.getAttribute(a);if(!v||!/#|rgb/.test(v))return;var n=a==="style"?c12(v):c12(a+":"+v).slice(a.length+1);if(n!==v)e.setAttribute(a,n)})}
function deep(n){if(n.nodeType===3){var p=n.parentNode;if(p&&p.nodeName==="STYLE")css(p);return}if(n.nodeType!==1)return;if(n.matches(Q))one(n);if(n.firstElementChild)n.querySelectorAll(Q).forEach(one)}
new MutationObserver(function(r){r.forEach(function(m){m.addedNodes.forEach(deep)})}).observe(D.documentElement,{childList:true,subtree:true});
D.documentElement.querySelectorAll(Q).forEach(one);
D.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("elevenlabs-convai,.ae-chat-ph"))D.documentElement.classList.add("c12-chat")},true);
})();
