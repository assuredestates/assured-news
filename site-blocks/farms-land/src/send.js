(function(){var f=document.getElementById("aec-form"),done=document.getElementById("aec-done");if(!f)return;
f.addEventListener("submit",function(e){e.preventDefault();var ok=true,first=null;
f.querySelectorAll("[required]").forEach(function(i){var w=i.closest(".aec-ff"),v=i.value.trim(),bad=!v||(i.type==="email"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));w.classList.toggle("bad",bad);i.setAttribute("aria-invalid",bad);if(bad){ok=false;first=first||i;}});
if(!ok){first.focus();return;}
var btn=f.querySelector(".aec-send"),fail=f.querySelector(".aec-fail"),fd=new FormData(f),box=f.querySelector("[data-notes]"),n=box?box.value.trim():"";
function take(k){var v=String(fd.get(k)||"").trim();fd.delete(k);return v;}
var kind=take("kind"),acres=take("acres"),how=take("how");
fd.set("address","LAND: "+fd.get("address"));fd.append("type","Farm, land or smallholding");fd.append("timescale",how);fd.append("form","seller");
fd.append("notes","LAND enquiry from the Farms, land and smallholdings page. | What: "+kind+(acres?" | Acres: "+acres:"")+" | Prefers: "+how+(n?" | "+n:""));
fail.hidden=true;btn.disabled=true;
fetch("/register/submit",{method:"POST",body:fd}).then(function(r){return r.json();}).then(function(j){if(!j.ok)throw new Error(j.error||"error");
f.hidden=true;f.reset();done.hidden=false;done.focus();done.scrollIntoView({block:"center"});try{if(window.umami)window.umami.track("Enquiry sent",{page:location.pathname});}catch(x){}
}).catch(function(err){fail.textContent=String(err.message).indexOf("check")>-1?"Please complete the security check and try again.":"Sorry, something went wrong. Please try again, or call 0121 815 0208.";fail.hidden=false;
}).finally(function(){btn.disabled=false;if(window.turnstile)try{window.turnstile.reset(f.querySelector(".cf-turnstile"));}catch(x){}});});})();
