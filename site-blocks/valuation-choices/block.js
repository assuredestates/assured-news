// ===== Valuation choices + virtual staging (VC_) 26 Dec 2026 =====
// Thanby's card "Which Purplebricks ideas should I build?" = "1 and 2" (26 Dec 2026, 13:41 UTC), thread "Copy what Purplebricks does well".
//  * /valuation: one page with the three free ways to value a home (home visit, video call, instant estimate) and a
//    video call request form that sends to /register/submit like every other valuation form (form=seller, notes say video call).
//  * /virtual-staging: free virtual staging of up to three empty rooms, labelled on every photo.
//  * Small links: /sell hero "video call" and the /instant-valuation "video call" link to /valuation; /sell "what's included"
//    list, /instruct marketing list and the /how-we-market questions mention virtual staging; both pages join /sitemap.xml.
//  * Both pages are built on the /glossary page (same header, footer and scripts), with <main> and the head tags swapped.
//  * Pictures: Unsplash (no credits shown, site rule) and one composite in site-media/vc/, served at /_vc/<sha7>/<file>.
// OFF SWITCHES: VC_ON (everything), VC_LINKS (only the small links on other pages), VC_STAGING (the staging page and its mentions).
const VC_ON = true;
const VC_LINKS = true;
const VC_STAGING = true;
const VC_B = "https://assuredestates.co.uk";
const VC_SHA = "63bb00a59f87ec8ced2a1186db4744c464d2e984";
const VC_MEDIA = "/_vc/" + VC_SHA.slice(0, 7) + "/";
const VC_RAW = "https://raw.githubusercontent.com/assuredestates/assured-news/" + VC_SHA + "/site-media/vc/";
const VC_FILES = { "instant-phone.jpg": "image/jpeg", "instant-phone-640.jpg": "image/jpeg" };
// Virtual staging example pair (1 Jan 2027, Thanby approved). The room itself is computer-made: never call it a real room.
const VC_ST_SHA = "403e5c4c9a2203be172cf6cf6057e13c032b9db0";
const VC_ST_MEDIA = "/_vc/" + VC_ST_SHA.slice(0, 7) + "/";
const VC_ST_RAW = VC_RAW.replace(VC_SHA, VC_ST_SHA);
const VC_ST_FILES = { "staging-before.jpg": "image/jpeg", "staging-before-800.jpg": "image/jpeg", "staging-after.jpg": "image/jpeg", "staging-after-800.jpg": "image/jpeg" };
const VC_SK = "0x4AAAAAAGbGdV-0Ls9gjPTq";

function vcEsc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function vcU(id, w, h, extra) { return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + w + "&h=" + h + "&q=70" + (extra || ""); }
function vcImg(id, alt, extra) {
  return '<img src="' + vcU(id, 800, 520, extra) + '" srcset="' + vcU(id, 480, 312, extra) + ' 480w, ' + vcU(id, 800, 520, extra) + ' 800w, ' + vcU(id, 1200, 780, extra) + ' 1200w" sizes="(max-width: 900px) 100vw, 380px" width="1200" height="780" alt="' + vcEsc(alt) + '" loading="lazy" decoding="async">';
}

function vcStage(f, label, alt, load) {
  return '<figure><img src="' + VC_ST_MEDIA + f + '.jpg" srcset="' + VC_ST_MEDIA + f + '-800.jpg 800w, ' + VC_ST_MEDIA + f + '.jpg 1536w" sizes="(max-width: 760px) 100vw, 620px" width="1536" height="1024" alt="' + vcEsc(alt) + '" loading="' + load + '" decoding="async"><figcaption>' + vcEsc(label) + '</figcaption></figure>';
}

// The before and after pair on /sell, after "Every room at its best" (owner's pick, 1 Jan 2027). /sell has no vc-css, so the section brings its own.
const VC_SELL = `<section class="sx-sec sx-show vc-st"><style>.vc-st .vc-sp{display:grid;grid-template-columns:1fr 1fr;gap:12px}.vc-st figure{position:relative;margin:0;aspect-ratio:3/2;overflow:hidden;background:#F3EEE7}.vc-st figure img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover}.vc-st figcaption{position:absolute;left:14px;bottom:14px;margin:0;padding:8px 14px;background:#23262B;color:#fff;font-size:15px;line-height:1.3;font-weight:700}@media (max-width:600px){.vc-st .vc-sp{grid-template-columns:1fr;gap:6px;margin:0 -20px}}</style>
<div class="sx-in">
<div class="sx-head"><h2>Empty rooms, furnished on screen</h2><a class="sx-go" href="/virtual-staging">How virtual staging works</a></div>
<p class="sx-eg">Free for up to three empty rooms. This example room was made on a computer. For your home, we start from a real photo.</p>
<div class="vc-sp">
${vcStage("staging-before", "Example room, empty", "An empty living room with a bay window, a fireplace and a wood-effect floor", "lazy")}
${vcStage("staging-after", "Virtually staged", "The same living room with a sofa, armchair, rug, coffee table and plants added digitally", "lazy")}
</div>
</div>
</section>
`;

const VC_CSS = `<style id="vc-css">
.vc{padding-top:8px;padding-bottom:56px}
.vc .vc-lede{font-size:20px;line-height:1.5;max-width:720px;margin:0 0 34px;color:#4A4F57}
.vc-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin:0 0 56px}
.vc-card{display:flex;flex-direction:column;border:1px solid #E2DDD6;background:#fff}
.vc-card figure{margin:0;aspect-ratio:20/13;overflow:hidden;background:#F3EEE7}
.vc-card figure img{display:block;width:100%;height:100%;object-fit:cover}
.vc-card .vc-in{display:flex;flex-direction:column;flex:1;padding:24px 24px 26px}
.vc-card h2{margin:0 0 10px;font-size:30px;line-height:1.15}
.vc-card p{margin:0 0 14px;font-size:16.5px;line-height:1.55}
.vc-card ul{list-style:none;margin:0 0 22px;padding:0;font-size:15px;line-height:1.45;color:#4A4F57}
.vc-card li{padding:7px 0 7px 22px;border-top:1px solid #EFEAE3;position:relative}
.vc-card li:before{content:"";position:absolute;left:2px;top:14px;width:8px;height:8px;background:#F47B20}
.vc-card .btn{margin-top:auto;text-align:center}
.vc-tag{display:inline-block;align-self:flex-start;font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#B4500B;margin:0 0 8px}
.vc-sec{border-top:1px solid #E2DDD6;padding:44px 0 0;margin:0 0 48px}
.vc-two{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:48px;align-items:start}
.vc-sec h2{margin:0 0 12px}
.vc-fm{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px;margin:20px 0 0}
.vc-fm label{display:block;font-size:14.5px;font-weight:700;margin:0 0 6px}
.vc-fm .vc-full{grid-column:1/-1}
.vc-fm input,.vc-fm select{box-sizing:border-box;width:100%;font:inherit;font-size:16px;padding:12px 12px;border:1px solid #BDB6AC;border-radius:0;background:#fff;color:#23262B}
.vc-fm input:focus,.vc-fm select:focus{outline:3px solid #F47B20;outline-offset:1px}
.vc-fm .vc-bad{border-color:#B3261E;background:#FFF7F6}
.vc-fm .vc-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.vc-fm button{border:0;font:inherit;font-weight:700;font-size:17px;padding:15px 26px;cursor:pointer;justify-self:start}
.vc-fm button:disabled{opacity:.6;cursor:wait}
.vc-msg{color:#B3261E;font-weight:700;margin:0}
.vc-msg:empty,.vc-ts:empty{display:none}
.vc-small{font-size:14px;line-height:1.5;color:#5A5F66;margin:0}
.vc-done{border:1px solid #E2DDD6;background:#FBF8F4;padding:24px;margin:20px 0 0;font-size:17px;line-height:1.55}
.vc-done b{display:block;font-family:Fraunces,Georgia,serif;font-weight:400;font-size:26px;margin:0 0 6px}
.vc-ready{list-style:none;margin:16px 0 0;padding:0;counter-reset:vcr}
.vc-ready li{counter-increment:vcr;position:relative;padding:12px 0 12px 44px;border-top:1px solid #E2DDD6;line-height:1.5}
.vc-ready li:before{content:counter(vcr);position:absolute;left:0;top:11px;width:28px;height:28px;line-height:28px;text-align:center;background:#23262B;color:#fff;font-weight:700;font-size:14px}
.vc-ready li b{display:block}
.vc-tbl{width:100%;border-collapse:collapse;font-size:16px;line-height:1.45;margin:18px 0 0}
.vc-tbl th,.vc-tbl td{text-align:left;vertical-align:top;padding:13px 14px;border-top:1px solid #E2DDD6}
.vc-tbl thead th{border-top:0;font-size:14px;letter-spacing:.04em;text-transform:uppercase;color:#5A5F66}
.vc-tbl tbody th{font-weight:700;width:20%}
.vc-band{display:flex;gap:28px;align-items:center;background:#23262B;color:#fff;padding:28px 30px;margin:0 0 8px}
.vc-band p{margin:0;font-size:18px;line-height:1.5;flex:1}
.vc-band b{color:#fff}
.vc-band .btn{white-space:nowrap;background:#F47B20!important;color:#17191D!important;border:0}
.vc-steps{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.vc-steps li{border-top:3px solid #F47B20;padding:16px 0 0;line-height:1.55}
.vc-steps li b{display:block;font-family:Fraunces,Georgia,serif;font-weight:400;font-size:23px;margin:0 0 6px}
.vc-rules{border:1px solid #E2DDD6;background:#FBF8F4;padding:24px 26px}
.vc-rules ul{margin:10px 0 0;padding-left:20px;line-height:1.6}
.vc-rules li{margin:0 0 6px}
.vc-ba{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:0 0 14px}
.vc-ba figure{position:relative;margin:0;aspect-ratio:3/2;overflow:hidden;background:#F3EEE7}
.vc-ba img{display:block;width:100%;height:100%;object-fit:cover}
.vc-ba figcaption{position:absolute;left:14px;bottom:14px;margin:0;padding:8px 14px;background:#23262B;color:#fff;font-size:15px;line-height:1.3;font-weight:700}
.vc .vc-ban{margin:0 0 40px;max-width:720px;font-size:15px;line-height:1.5;color:#5C6067}
@media (max-width:760px){.vc-ba{grid-template-columns:1fr;gap:12px}}
.vc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.vc-faq details{border-top:1px solid #E2DDD6;padding:14px 0}
.vc-faq summary{cursor:pointer;font-weight:700;font-size:17px}
.vc-faq details p{margin:10px 0 0;line-height:1.6}
@media (max-width:980px){.vc-cards{grid-template-columns:1fr;gap:20px}.vc-card figure{aspect-ratio:16/9}.vc-two{grid-template-columns:1fr;gap:28px}.vc-steps{grid-template-columns:1fr}}
@media (max-width:640px){.vc .vc-lede{font-size:18px;margin-bottom:24px}.vc-card h2{font-size:27px}.vc-card .vc-in{padding:20px 18px 22px}.vc-fm{grid-template-columns:1fr}.vc-fm button{justify-self:stretch}.vc-band{flex-direction:column;align-items:stretch;padding:24px 20px}.vc-band .btn{text-align:center;white-space:normal}.vc-tbl thead{display:none}.vc-tbl,.vc-tbl tbody,.vc-tbl tr,.vc-tbl th,.vc-tbl td{display:block;width:auto}.vc-tbl tr{border-top:1px solid #E2DDD6;padding:10px 0}.vc-tbl tbody th{border:0;padding:4px 0;width:auto!important;background:none!important;font-size:17px}.vc-tbl td{border:0;padding:4px 0}.vc-tbl td:before{content:attr(data-h) ": ";font-weight:700}}
</style>`;

const VC_MAIN_VAL = `<main tabindex="-1" id="po2-main">${VC_CSS}<div class="wrap vc">
<div class="crumbs"><a href="/">Home</a><span>/</span>Free valuation</div>
<h1>How much is your home worth?</h1>
<p class="vc-lede">Choose the valuation that suits you. All three are free, and there is no obligation to sell with us.</p>
<div class="vc-cards">
<article class="vc-card"><figure>${vcImg("1626178793926-22b28830aa30", "An estate agent holding a small model house beside a calculator")}</figure><div class="vc-in">
<span class="vc-tag">Most accurate</span><h2>Home visit</h2>
<p>We come to your home, look round and compare it with homes sold nearby. Best if you are ready to sell, or want the figure you can rely on.</p>
<ul><li>About an hour, Monday to Saturday</li><li>Written valuation within 72 hours</li><li>A figure for the open market and for auction</li></ul>
<a class="btn" href="/book-a-valuation">Book a home visit</a></div></article>
<article class="vc-card"><figure>${vcImg("1585974738771-84483dd9f89f", "A laptop on a desk showing a video call")}</figure><div class="vc-in">
<span class="vc-tag">Quick and flexible</span><h2>Video call</h2>
<p>Walk us round your home on your phone, by WhatsApp video, FaceTime, Zoom or Google Meet, and we talk you through the price as we go.</p>
<ul><li>About half an hour, from your sofa</li><li>Written valuation within 72 hours</li><li>Good if you live away or are short of time</li></ul>
<a class="btn" href="#video" data-vc-go>Book a video call</a></div></article>
<article class="vc-card"><figure><img src="${VC_MEDIA}instant-phone.jpg" srcset="${VC_MEDIA}instant-phone-640.jpg 640w, ${VC_MEDIA}instant-phone.jpg 1200w" sizes="(max-width: 900px) 100vw, 380px" width="1200" height="780" alt="A phone showing an instant online house price estimate" loading="lazy" decoding="async"></figure><div class="vc-in">
<span class="vc-tag">Under a minute</span><h2>Instant estimate</h2>
<p>A rough price range straight away, worked out from homes sold near you. Good if you are curious, or need a figure for a remortgage.</p>
<ul><li>Online, any time of day</li><li>No visit and no call needed</li><li>A guide only, not a written valuation</li></ul>
<a class="btn" href="/instant-valuation">Get an instant estimate</a></div></article>
</div>

<section class="vc-sec" id="video" aria-labelledby="vc-vh"><div class="vc-two"><div>
<h2 id="vc-vh">Book a video call valuation</h2>
<p>Tell us when suits you and how you like to video call. We call or WhatsApp you within one working day to confirm the time.</p>
<form class="vc-fm" id="vc-form" novalidate aria-label="Book a video call valuation">
<div><label for="vc-name">Your name</label><input id="vc-name" name="name" autocomplete="name" required></div>
<div><label for="vc-phone">Phone</label><input id="vc-phone" name="phone" type="tel" autocomplete="tel" required></div>
<div class="vc-full"><label for="vc-email">Email</label><input id="vc-email" name="email" type="email" autocomplete="email" required></div>
<div><label for="vc-address">Property address</label><input id="vc-address" name="address" autocomplete="address-line1" required></div>
<div><label for="vc-pc">Postcode</label><input id="vc-pc" name="postcode" autocomplete="postal-code" required></div>
<div><label for="vc-day">Best day</label><select id="vc-day" name="day"><option value="">Any day</option></select></div>
<div><label for="vc-time">Best time</label><select id="vc-time" name="time"><option>Any time</option><option>Morning, 8am to 12pm</option><option>Afternoon, 12pm to 4pm</option><option>Late afternoon, 4pm to 6pm</option></select></div>
<div class="vc-full"><label for="vc-app">How would you like to video call?</label><select id="vc-app" name="app"><option>WhatsApp video</option><option>FaceTime</option><option>Zoom</option><option>Google Meet</option><option>Not sure, help me choose</option></select></div>
<input class="vc-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="vc-full vc-ts"></div>
<p class="vc-msg vc-full" role="alert"></p>
<button type="submit" class="btn vc-full">Request my video call</button>
<p class="vc-small vc-full">Free, with no obligation. We use your details to arrange your valuation. See our <a href="/privacy">privacy notice</a>.</p>
</form></div>
<div><h3>What to have ready</h3><ol class="vc-ready">
<li><b>A charged phone and good light</b>Open the curtains and turn the lights on. Holding the phone sideways shows more of each room.</li>
<li><b>A route round the house</b>Start at the front door and walk room by room, then the garden, the outside of the house and the street.</li>
<li><b>Anything you have changed</b>Extensions, a new kitchen or boiler, a loft conversion: have the dates and any planning or building control papers to hand.</li>
<li><b>Your questions</b>Price, timing, fees, open market or auction: ask anything. You get it all in writing within 72 hours.</li>
</ol></div></div></section>

<section class="vc-sec" aria-labelledby="vc-ch"><h2 id="vc-ch">Which one should I choose?</h2>
<table class="vc-tbl"><thead><tr><th scope="col"><span class="vc-sr">Compare</span></th><th scope="col">Home visit</th><th scope="col">Video call</th><th scope="col">Instant estimate</th></tr></thead><tbody>
<tr><th scope="row">How long</th><td data-h="Home visit">About an hour</td><td data-h="Video call">About half an hour</td><td data-h="Instant estimate">Under a minute</td></tr>
<tr><th scope="row">In writing</th><td data-h="Home visit">Yes, within 72 hours</td><td data-h="Video call">Yes, within 72 hours</td><td data-h="Instant estimate">No, a price range on screen</td></tr>
<tr><th scope="row">Open market and auction figures</th><td data-h="Home visit">Yes</td><td data-h="Video call">Yes</td><td data-h="Instant estimate">No</td></tr>
<tr><th scope="row">Best for</th><td data-h="Home visit">Getting ready to sell</td><td data-h="Video call">Busy, living away, or starting early</td><td data-h="Instant estimate">A quick idea or a remortgage</td></tr>
<tr><th scope="row">Cost</th><td data-h="Home visit">Free</td><td data-h="Video call">Free</td><td data-h="Instant estimate">Free</td></tr>
</tbody></table></section>
__VC_BAND__
</div></main>`;

const VC_BAND = `<div class="vc-band"><p><b>Selling an empty home?</b> We can furnish up to three empty rooms digitally, free, so buyers can picture living there.</p><a class="btn" href="/virtual-staging">See virtual staging</a></div>`;

const VC_MAIN_STAGE = `<main tabindex="-1" id="po2-main">${VC_CSS}<div class="wrap vc">
<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/sell">Sell</a><span>/</span>Virtual staging</div>
<h1>Free virtual staging for empty rooms</h1>
<p class="vc-lede">Empty rooms look smaller and colder in photos, and buyers scroll past them. If your home is empty, we can furnish up to three rooms digitally, free, so buyers can see how it would feel to live there.</p>
<div class="vc-ba">
${vcStage("staging-before", "Example room, empty", "An empty living room with a bay window, a fireplace and a wood-effect floor", "eager")}
${vcStage("staging-after", "Virtually staged", "The same living room with a sofa, armchair, rug, coffee table and plants added digitally", "eager")}
</div>
<p class="vc-ban">This is an example. The room and the furniture were both made on a computer to show how staging looks. For your home, we start from a real photo of your room.</p>
<section aria-labelledby="vc-hw"><h2 id="vc-hw">How it works</h2>
<ol class="vc-steps">
<li><b>We photograph your home</b>Our professional photographer takes the photos as normal, including the empty rooms.</li>
<li><b>You pick the rooms and the style</b>Up to three rooms, such as the living room, the main bedroom and the kitchen. Modern, classic or family: you choose.</li>
<li><b>We add the furniture</b>The furniture is added to the photo. Your listing shows each staged photo next to the real one, clearly labelled.</li>
</ol></section>
<section class="vc-sec" aria-labelledby="vc-hr"><div class="vc-two"><div class="vc-rules">
<h2 id="vc-hr">Honest by design</h2>
<p>Property adverts must not mislead buyers, so every staged photo follows the same rules.</p>
<ul>
<li>Every staged photo is labelled "Virtually staged" on our website and on the portals.</li>
<li>The real, empty photo of the same room is always shown too.</li>
<li>We only add furniture, rugs, plants and pictures. We never change walls, floors, windows, views, or hide damp, cracks or wear.</li>
<li>The furniture is not included in the sale, and the listing says so.</li>
</ul></div>
<div><h2>Who it helps</h2>
<p>Virtual staging works best when a home is empty or nearly empty:</p>
<ul>
<li>Homes being sold after a death, by executors</li>
<li>Landlords selling a home once the tenants have left</li>
<li>Owners who have already moved out</li>
<li>Newly refurbished homes and new builds</li>
</ul>
<p>It is free for homes we sell, on the open market or at auction. If more than three rooms would help, just ask.</p></div></div></section>
<section class="vc-sec vc-faq" aria-labelledby="vc-fq"><h2 id="vc-fq">Questions</h2>
<details><summary>Does virtual staging cost anything?</summary><p>No. Up to three rooms are free for homes we sell, on the open market or at auction.</p></details>
<details><summary>Will buyers know the furniture is not real?</summary><p>Yes. Every staged photo is labelled "Virtually staged" and sits next to the real photo of the same room, so nobody is misled at a viewing.</p></details>
<details><summary>My home still has furniture in it. Can you help?</summary><p>Virtual staging is for empty rooms. If a room is furnished, a tidy-up before the photographer comes usually works best, and we tell you what to move. See <a href="/guides/preparing-your-home-for-viewings">preparing your home for viewings</a>.</p></details>
<details><summary>How long does it take?</summary><p>The staged photos are ready alongside the rest of the listing, and you approve everything before your home goes live.</p></details>
</section>
<div class="vc-band"><p><b>Find out what your home is worth first.</b> A home visit, a video call or an instant estimate: all free.</p><a class="btn" href="/valuation">Get a free valuation</a></div>
</div></main>`;

const VC_SCRIPT = `<script>(function(){var D=document,W=window,f=D.getElementById("vc-form");if(!f||f.__vc)return;f.__vc=1;
var sel=f.elements.day,M=["January","February","March","April","May","June","July","August","September","October","November","December"],N=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],H={"2026-12-28":1,"2027-01-01":1,"2027-03-26":1,"2027-03-29":1,"2027-05-03":1,"2027-05-31":1,"2027-08-30":1,"2027-12-27":1,"2027-12-28":1},d=new Date(),n=0;
d.setDate(d.getDate()+1);while(n<12){var k=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);if(d.getDay()!==0&&!H[k]){var o=D.createElement("option");o.value=o.textContent=N[d.getDay()]+" "+d.getDate()+" "+M[d.getMonth()];sel.appendChild(o);n++}d.setDate(d.getDate()+1)}
function v(n){var e=f.elements[n];return e?String(e.value||"").trim():""}
function say(t){f.querySelector(".vc-msg").textContent=t||""}
var box=f.querySelector(".vc-ts"),tok="";
function ts(){if(box.__w!=null||box.__q)return;box.__q=1;function go(){try{box.__w=W.turnstile.render(box,{sitekey:"${VC_SK}",size:"flexible",appearance:"interaction-only",callback:function(t){tok=t},"expired-callback":function(){tok=""},"error-callback":function(){tok=""}})}catch(e){}}
if(W.turnstile&&W.turnstile.render)return go();(W.__aeLbQ=W.__aeLbQ||[]).push(go);if(W.__aeLbTsJs)return;W.__aeLbTsJs=1;W.__aeLbTs=function(){var a=W.__aeLbQ||[];W.__aeLbQ=[];a.forEach(function(x){try{x()}catch(e){}})};var s=D.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs";s.async=true;D.head.appendChild(s)}
f.addEventListener("focusin",ts);
D.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-vc-go]");if(!a)return;e.preventDefault();var s=D.getElementById("video");try{s.scrollIntoView({behavior:"smooth",block:"start"})}catch(x){s.scrollIntoView()}ts();setTimeout(function(){try{f.elements.name.focus({preventScroll:true})}catch(x){}},500);history.replaceState(null,"","#video")});
f.addEventListener("input",function(e){e.target.classList.remove("vc-bad");e.target.removeAttribute("aria-invalid")});
f.addEventListener("submit",function(e){e.preventDefault();if(f.__busy)return;var first=null,why="";
["name","phone","email","address","postcode"].forEach(function(n){var el=f.elements[n],x=v(n),bad=!x;
if(!bad&&n==="email"&&!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(x)){bad=true;why=why||"Please check your email address."}
if(!bad&&n==="phone"&&x.replace(/\\D/g,"").length<10){bad=true;why=why||"Please enter a full phone number, including the area code."}
if(!bad&&n==="postcode"&&!/^[A-Za-z]{1,2}\\d[A-Za-z\\d]?\\s*\\d[A-Za-z]{2}$/.test(x)){bad=true;why=why||"Please enter the full postcode, for example ST4 5AB."}
el.classList.toggle("vc-bad",bad);if(bad){el.setAttribute("aria-invalid","true");if(!first)first=el}else el.removeAttribute("aria-invalid")});
if(first){say(why||"Please fill in the boxes marked in red.");first.focus();return}
say("");f.__busy=1;var b=f.querySelector("button"),lab=b.textContent;b.disabled=true;b.textContent="Sending...";ts();
function fail(t){f.__busy=0;b.disabled=false;b.textContent=lab;say(t)}
var t0=Date.now();(function wait(){var k=tok;if(!k&&W.turnstile&&box.__w!=null){try{k=W.turnstile.getResponse(box.__w)}catch(x){}}
if(!k){if(Date.now()-t0>12000)return fail("Please complete the security check above the button, then press it again.");return setTimeout(wait,150)}
var fd=new FormData();fd.append("form","seller");["name","phone","email","address"].forEach(function(n){fd.append(n,v(n))});fd.append("postcode",v("postcode").toUpperCase());
fd.append("notes","VIDEO CALL valuation request. Best day: "+(v("day")||"Any day")+". Best time: "+v("time")+". Call by: "+v("app")+". Sent from the form on "+location.pathname);
fd.append("website",v("website"));fd.append("cf-turnstile-response",k);tok="";
fetch("/register/submit",{method:"POST",body:fd}).then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw new Error((j&&j.error)||"error");
var first=v("name").split(/\\s+/)[0]||"",dn=D.createElement("div");dn.className="vc-done";dn.setAttribute("role","status");dn.tabIndex=-1;var bb=D.createElement("b");bb.textContent="Thank you"+(first?", "+first:"")+".";dn.appendChild(bb);
dn.appendChild(D.createTextNode("We will call or WhatsApp you within one working day to confirm the time of your video call. We are open Monday to Saturday, 8am to 6pm."));f.parentNode.replaceChild(dn,f);try{dn.focus()}catch(x){}
try{if(W.umami)W.umami.track("Video valuation requested",{page:location.pathname})}catch(x){}
}).catch(function(err){try{if(box.__w!=null)W.turnstile.reset(box.__w)}catch(x){}fail(String(err&&err.message).indexOf("check")>-1?"Please complete the security check and try again.":"Sorry, that did not send. Please try again, or call us on 0121 815 0208.")})})()});
if(location.hash==="#video")ts();})();</script>`;

const VC_PAGES = {
  "/valuation": {
    title: "How much is my house worth? Free valuation | Assured Estates",
    desc: "Choose your free valuation: a home visit, a video call or an instant online estimate. Staffordshire and the Midlands. Written within 72 hours, no obligation.",
    crumb: "Free valuation",
    main: () => VC_MAIN_VAL.replace("__VC_BAND__", VC_STAGING ? VC_BAND : "") + VC_SCRIPT
  },
  "/virtual-staging": {
    title: "Free virtual staging for empty rooms | Assured Estates",
    desc: "Selling an empty home in Staffordshire or the Midlands? We furnish up to three empty rooms digitally, free, and label every staged photo so buyers are never misled.",
    crumb: "Virtual staging",
    main: () => VC_MAIN_STAGE
  }
};

function vcPage(frame, path) {
  const P = VC_PAGES[path], url = VC_B + path;
  const s = frame.indexOf("<main"), e = frame.indexOf("</main>");
  if (s < 0 || e < 0) return null;
  let h = frame.slice(0, s) + P.main() + frame.slice(e + 7);
  h = h.replace(/<title>[^<]*<\/title>/, "<title>" + vcEsc(P.title) + "</title>");
  h = h.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + vcEsc(P.desc) + '">');
  h = h.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + vcEsc(P.title.replace(/ \| Assured Estates$/, "")) + '">');
  h = h.replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + vcEsc(P.desc) + '">');
  h = h.replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + url + '">');
  h = h.replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + url + '">');
  // glossary's own structured data goes; a breadcrumb for this page takes its place
  h = h.replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"DefinedTermSet"[\s\S]*?<\/script>/, "");
  const crumbs = path === "/virtual-staging"
    ? [["Home", VC_B + "/"], ["Sell", VC_B + "/sell"], [P.crumb, url]] : [["Home", VC_B + "/"], [P.crumb, url]];
  const bl = '<script type="application/ld+json">' + JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: c[1] })) }) + "</script>";
  h = h.replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"BreadcrumbList"[\s\S]*?<\/script>/, bl);
  // menu items that point at /glossary must not look like "you are here"
  h = h.replace(/ aria-current="page"(?=[^>]*href="\/glossary")/g, "").replace(/(href="\/glossary"[^>]*?) aria-current="page"/g, "$1");
  return h;
}

function vcLinks(h, path) {
  if (path === "/sell") {
    h = h.replace('<p class="sx-lede">Free valuation in Staffordshire and the Midlands, at your home or by video call.', '<p class="sx-lede">Free valuation in Staffordshire and the Midlands, <a href="/valuation">at your home or by video call</a>.');
    if (VC_STAGING && !h.includes("<dt>Empty rooms</dt>")) h = h.replace('<div><dt>Floor plan</dt><dd>Included.</dd></div>', '<div><dt>Floor plan</dt><dd>Included.</dd></div><div><dt>Empty rooms</dt><dd>Free <a href="/virtual-staging">virtual staging</a>, up to three rooms.</dd></div>');
    if (VC_STAGING && !h.includes("vc-st\"")) h = h.replace('<section class="sx-sec sx-how">', () => VC_SELL + '<section class="sx-sec sx-how">');
  } else if (path === "/instant-valuation") {
    h = h.replace("we always do a proper valuation, for free, at your home or by video call.</p>", 'we always do a proper valuation, for free, <a href="/valuation">at your home or by video call</a>.</p>');
  } else if (path === "/instruct" && VC_STAGING) {
    h = h.replace(/(Either way, we tell you what they said\.<\/li>)(\s*<\/ul>)/, '$1\n<li><b>Free virtual staging.</b> If rooms are empty, we can furnish up to three of them digitally, with every photo clearly labelled. <a href="/virtual-staging">How it works</a>.</li>$2');
  } else if (path === "/how-we-market" && VC_STAGING) {
    h = h.replace("Ask us and we will give you a price before anything is booked.</p></details>", 'Ask us and we will give you a price before anything is booked.</p></details><details><summary>What if my home is empty?</summary><p>Empty rooms look smaller in photos, so we can furnish up to three of them digitally, free. Every staged photo is clearly labelled and shown next to the real one. See <a href="/virtual-staging">how virtual staging works</a>.</p></details>');
  }
  return h;
}

async function vcMedia(request, path, ctx) {
  if (path.indexOf("/_vc/") !== 0) return null;
  const st = path.indexOf(VC_ST_MEDIA) === 0;
  if (!st && path.indexOf(VC_MEDIA) !== 0) return new Response("Not found", { status: 404 });
  const rel = path.slice((st ? VC_ST_MEDIA : VC_MEDIA).length), files = st ? VC_ST_FILES : VC_FILES;
  if (!Object.prototype.hasOwnProperty.call(files, rel)) return new Response("Not found", { status: 404 });
  const key = new Request(new URL(request.url).origin + path);
  let cache = null, hit = null;
  try { cache = caches.default; hit = await cache.match(key); } catch (e) { /* no cache */ }
  if (hit) return hit;
  const r = await fetch((st ? VC_ST_RAW : VC_RAW) + rel, { cf: { cacheTtl: 2592000, cacheEverything: true } });
  if (!r.ok) return new Response("Not available", { status: 502, headers: { "cache-control": "no-store" } });
  const out = new Response(await r.arrayBuffer(), { status: 200, headers: { "content-type": files[rel], "cache-control": "public, max-age=2592000, immutable", "x-content-type-options": "nosniff" } });
  try { if (cache) { const p = cache.put(key, out.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(p); } } catch (e) { /* served anyway */ }
  return out;
}

const VC_INNER = {
  async fetch(request, env, ctx) {
    if (!VC_ON || (request.method !== "GET" && request.method !== "HEAD")) return VC_PREV.fetch(request, env, ctx);
    let u;
    try { u = new URL(request.url); } catch (e) { return VC_PREV.fetch(request, env, ctx); }
    const path = u.pathname;
    try {
      const m = await vcMedia(request, path, ctx);
      if (m) return m;
      const page = path.replace(/\/+$/, "") || "/";
      if (VC_PAGES[page] && (page !== "/virtual-staging" || VC_STAGING)) {
        if (path !== page) return Response.redirect(VC_B + page + u.search, 301);
        const fr = await VC_PREV.fetch(new Request(u.origin + "/glossary", { method: "GET", headers: request.headers }), env, ctx);
        const ct = fr.headers.get("content-type") || "";
        if (fr.status === 200 && ct.includes("text/html")) {
          const out = vcPage(await fr.text(), page);
          if (out) {
            const hd = new Headers(fr.headers);
            hd.delete("content-length"); hd.delete("etag"); hd.delete("last-modified");
            hd.set("content-type", "text/html; charset=utf-8");
            return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: hd });
          }
        }
        return VC_PREV.fetch(request, env, ctx);
      }
    } catch (e) { /* fall through to the site */ }
    const res = await VC_PREV.fetch(request, env, ctx);
    try {
      if (request.method !== "GET" || res.status !== 200) return res;
      const ct = res.headers.get("content-type") || "";
      const isMap = path === "/sitemap.xml" && (ct.includes("xml") || ct.includes("text/plain"));
      const isPage = VC_LINKS && ct.includes("text/html") && ["/sell", "/instant-valuation", "/instruct", "/how-we-market"].includes(path);
      if (!isMap && !isPage) return res;
      let t = await res.text();
      if (isMap) {
        const today = new Date().toISOString().slice(0, 10);
        const add = ["/valuation"].concat(VC_STAGING ? ["/virtual-staging"] : []).filter((p) => t.indexOf("<loc>" + VC_B + p + "</loc>") < 0)
          .map((p) => "<url><loc>" + VC_B + p + "</loc><lastmod>" + today + "</lastmod></url>").join("\n");
        if (add && t.lastIndexOf("</urlset>") > 0) { const i = t.lastIndexOf("</urlset>"); t = t.slice(0, i) + add + "\n" + t.slice(i); }
      } else t = vcLinks(t, path);
      const hd = new Headers(res.headers);
      hd.delete("content-length"); hd.delete("etag");
      return new Response(t, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) {
      return res;
    }
  }
};
export default VC_INNER;
