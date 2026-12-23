// Pages and the sign-up box for the monthly house price email (see mlist.js). Same frame as the other report pages.
import { CSS } from "./render.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const crumbs = '<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/market-reports">Market reports</a></div>';
// The tab title carries the site name: these pages are opened from an email, often among many other tabs.
const page = (title, h1, body, status = 200) => ({ path: "", title: title + " | Assured Estates", desc: "", h1, noindex: true, status,
  main: `<div class="wrap rp">${CSS}${ML_CSS}${crumbs}<div class="layout"><article><h1>${esc(h1)}</h1>${body}</article></div></div>` });
const back = '<div class="rp-cta"><a class="btn" href="/market-reports">See all house price reports</a><a class="btn rp-ghost" href="/privacy">Privacy notice</a></div>';
const MAILTO = '<a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>';
const BAD = `The link was incomplete, perhaps cut short by your email program. Write to ${MAILTO} and we will sort it out by hand.`;

export function confirmPage(r) {
  if (r.state === "ask") return page("Confirm your monthly email", "Confirm your monthly house price email", `<p class="lede">Press the button to start getting our monthly house price update. One email a month, and every one has an unsubscribe link.</p><form method="post" class="ml-one"><button class="btn" type="submit">Confirm my email</button></form>`);
  if (r.state === "done") return page("Confirmed", "You are signed up", `<p class="lede">Your first monthly house price update arrives after the next figures come out, early in the month. Every email has an unsubscribe link.</p>${back}`);
  if (r.state === "expired") return page("Link expired", "That link has expired", `<p class="lede">Confirm links last three days. Use the sign-up box on any house price report to get a new one.</p>${back}`, 410);
  return page("Link not recognised", "That link did not work", `<p class="lede">${BAD}</p>${back}`, 400);
}

// ok: true = unsubscribed (after the press of the button), "ask" = a genuine link was opened: show the button,
// false = the link is not genuine.
export function stopPage(ok) {
  if (ok === "ask") return page("Unsubscribe", "Stop the monthly house price email?", `<p class="lede">Press the button and we will take your email address off the monthly house price list.</p><form method="post" class="ml-one"><button class="btn" type="submit">Unsubscribe</button></form><p>If you would rather keep getting it, close this page and nothing changes.</p>`);
  return ok
    ? page("Unsubscribed", "You will not get the monthly email again", `<p class="lede">We have taken your email address off the monthly house price list. You do not need to do anything else.</p><p>To have your other details removed too, write to ${MAILTO}.</p>${back}`)
    : page("Unsubscribe link not recognised", "That link did not work", `<p class="lede">${BAD}</p>${back}`, 400);
}

export function areaPage(r, towns) {
  if (r.state === "gone") return page("Not on the list", "This address is not on the monthly list", `<p class="lede">It may have been unsubscribed already. Use the sign-up box on any house price report to join again.</p>${back}`, 410);
  if (r.state === "bad") return page("Link not recognised", "That link did not work", `<p class="lede">${BAD}</p>${back}`, 400);
  const rec = r.rec || {};
  const opts = towns.map((t) => `<option value="${esc(t.slug)}"${t.slug === rec.t ? " selected" : ""}>${esc(t.name)}</option>`).join("");
  const saved = r.state === "saved" ? `<p class="ml-ok">Saved. Your next email covers ${esc((towns.find((t) => t.slug === rec.t) || {}).name || "your area")}${rec.d ? " and " + esc(rec.d) : ""}.</p>` : "";
  return page("Change my area", "Change the area in your monthly email", `${saved}<form method="post" class="ml-area">
<label>Town or county<select name="t">${opts}</select></label>
<label>Your postcode <i>(optional, for your own postcode area)</i><input name="pc" value="${esc(rec.d || "")}" maxlength="8" autocapitalize="characters" placeholder="ST4 1AA"></label>
${r.bad ? '<p class="ml-bad">Please pick a town from the list.</p>' : ""}<button class="btn" type="submit">Save</button></form>`);
}

export function officePage(what, r, when) {
  if (r.state === "bad") return page("Link not recognised", "That link did not work", `<p class="lede">The link is incomplete or for another month.</p>`, 400);
  const n = r.total + (r.total === 1 ? " person" : " people");
  if (r.state === "ask") {
    if (r.st && r.st.done) return page("Already sent", "This month's email has gone", `<p class="lede">It went to ${r.st.sent} ${r.st.sent === 1 ? "person" : "people"}.</p>`);
    return what === "go"
      ? page("Send this month's email", "Send the " + r.st.month + " house price email?", `<p class="lede">It goes to ${n} on the list, from 10am UK time on Tuesday at the earliest.</p><form method="post" class="ml-one"><button class="btn" type="submit">Send to everyone</button></form>`)
      : page("Hold this month's email", "Hold the " + r.st.month + " house price email?", `<p class="lede">Nobody gets it this month. Next month's figures start a new preview as usual.</p><form method="post" class="ml-one"><button class="btn" type="submit">Hold this month</button></form>`);
  }
  return r.state === "approved"
    ? page("Approved", "Approved", `<p class="lede">The ${esc(r.st.month)} email goes to ${n}, starting ${esc(when)}.</p>`)
    : page("Held", "Held", `<p class="lede">The ${esc(r.st.month)} email will not be sent.</p>`);
}

// The sign-up box on a town or postcode report. It posts to the main site, which runs the security check.
export function signupBox(name, slug, d) {
  return `${ML_CSS}<div class="ml-box" data-ml-box><p class="ml-k">Free monthly email</p><h2 class="ml-h">Get ${esc(name)} house prices by email each month</h2>
<p class="ml-p">One short email a month with the latest sold prices for ${esc(name)} and your postcode, straight from HM Land Registry. Unsubscribe any time.</p>
<form class="ml-f" novalidate data-t="${esc(slug)}"><label><b class="ml-l">Email</b><input type="email" name="email" autocomplete="email" autocapitalize="off" spellcheck="false" required></label>
<label><b class="ml-l">Your postcode <i>(optional)</i></b><input type="text" name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="8" value="${d ? esc(d) + " " : ""}"></label>
<input class="ml-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="ml-ts"></div><button type="submit">Send me the monthly update</button></form>
<p class="ml-s" role="status">We email you once to confirm first. We use your email address only for this update. <a href="/privacy">Privacy notice</a>.</p></div>${ML_JS}`;
}

const ML_CSS = `<style id="ml-css">.ml-box{background:#1E2328;color:#fff;margin:36px 0;padding:28px 28px 22px}.rp .ml-box p.ml-k{margin:0 0 6px!important;font-size:12.5px!important;letter-spacing:.12em;text-transform:uppercase;color:#C9D3DC}
.rp .ml-box h2.ml-h{margin:0 0 10px!important;color:#fff!important;font-size:24px!important;line-height:1.25!important;border:0!important;padding:0!important}.rp .ml-box p.ml-p{margin:0 0 18px!important;color:#D7DDE3!important;font-size:16px;line-height:1.55;max-width:640px}
.ml-f{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}.ml-f label{display:flex;flex-direction:column;gap:6px;font-size:14.5px;color:#fff;flex:1 1 220px;min-width:0}
.ml-f .ml-l{display:block;font-weight:600}.ml-f .ml-l i{font-style:normal;font-weight:400;color:#C9D3DC}
.ml-f input{font:inherit;font-size:16px;border:0;border-radius:0;padding:13px 14px;background:#fff;color:#1E2328;min-height:50px;box-sizing:border-box;width:100%}
.ml-f input.ml-bad,.ml-f input.ml-bad:focus{box-shadow:0 0 0 3px #F2B8B5!important}.rp .ml-box .ml-s strong{display:block;margin:0 0 4px;font-size:15px;font-weight:700;color:#fff}.ml-f button{font:inherit;font-weight:700;font-size:16px;background:#fff;color:#1E2328;border:0;border-radius:0;padding:15px 22px;cursor:pointer;min-height:50px}
.ml-f button[disabled]{opacity:.6;cursor:wait}.ml-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}.ml-ts:empty{display:none}.ml-ts{flex:1 1 100%}
.rp .ml-box p.ml-s{margin:16px 0 0!important;font-size:13.5px!important;line-height:1.5;color:#C9D3DC!important}.rp .ml-box .ml-s a{color:#fff!important}.rp .ml-box p.ml-s.ml-done{font-size:16px!important;color:#fff!important;font-weight:600}
.ml-one{margin:18px 0}.ml-one .btn{min-height:44px}.ml-area{display:grid;gap:14px;max-width:420px;margin:18px 0}.ml-area label{display:grid;gap:6px;font-weight:600}.ml-area i{font-style:normal;font-weight:400;color:#56606A}
.ml-area select,.ml-area input{font:inherit;font-size:16px;padding:12px;border:1.5px solid #C6CDD4;border-radius:0}.ml-ok{background:#E8F5EC;color:#14532D;padding:12px 14px}.ml-bad{color:#B3261E}
@media(max-width:600px){.ml-box{padding:22px 18px 18px}.ml-f button{flex:1 1 100%}.rp .ml-box h2.ml-h{font-size:21px!important}}</style>`;

// Small script: security check (Cloudflare Turnstile, the same widget as the site's other forms), then POST.
// An empty or mistyped email says so in the status line (it was silent). The form posts only after a press of the
// button (the want flag): the security check hands over a new answer after every reset and every few minutes, and
// each one used to post the form again by itself. While the check loads the line says so and the button waits.
const ML_JS = `<script>(function(){var b=document.querySelector('[data-ml-box]');if(!b||b.dataset.on)return;b.dataset.on=1;var f=b.querySelector('form'),s=b.querySelector('.ml-s'),w=null,tok='',want=false,s0=s.innerHTML;
function ts(cb){if(window.turnstile)return cb();var n=0,x=document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');if(!x){x=document.createElement('script');x.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';x.async=true;x.onerror=function(){n=80;if(x.remove)x.remove();};document.head.appendChild(x);}var t=setInterval(function(){if(window.turnstile||++n>80){clearInterval(t);cb();}},100);}
function go(){want=false;var fd=new FormData(f);fd.append('t',f.dataset.t);fd.append('cf-turnstile-response',tok);var btn=f.querySelector('button');btn.disabled=true;
fetch('/register/monthly',{method:'POST',body:fd}).then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw 0;s.className='ml-s ml-done';s.textContent=j.state==='already'?'You are already on the list. Look out for the next email early next month.':'Nearly done: we have sent you an email. Press the button in it to confirm.';f.hidden=true;if(window.umami)umami.track('Monthly email sign-up');}).catch(function(){btn.disabled=false;s.textContent='That did not go through. Please try again, or call 0121 815 0208.';tok='';if(w!==null&&window.turnstile)turnstile.reset(w);});}
f.email.addEventListener('input',function(){var em=f.email;if(em.classList.contains('ml-bad')){em.classList.remove('ml-bad');em.removeAttribute('aria-invalid');s.innerHTML=s0;}});
f.addEventListener('submit',function(e){e.preventDefault();var em=f.email;em.classList.remove('ml-bad');em.removeAttribute('aria-invalid');if(!/^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$/i.test(em.value.trim())){want=false;em.classList.add('ml-bad');em.setAttribute('aria-invalid','true');s.className='ml-s';s.innerHTML='<strong>'+(em.value.trim()?'Please check the email address, for example name@example.com.':'Please enter your email address.')+'</strong> '+s0;em.focus();return;}
want=true;if(tok)return go();var btn=f.querySelector('button');btn.disabled=true;s.textContent='Checking, one moment...';
ts(function(){btn.disabled=false;if(!window.turnstile){want=false;s.textContent='The security check did not load. Please try again, or call 0121 815 0208.';return;}if(w===null)w=turnstile.render(b.querySelector('.ml-ts'),{sitekey:'0x4AAAAAAGbGdV-0Ls9gjPTq',appearance:'interaction-only',callback:function(t){tok=t;if(want)go();},'error-callback':function(){if(want){want=false;s.textContent='The security check did not work. Please try again, or call 0121 815 0208.';}}});else turnstile.execute(w);});});})();</script>`;
