// ===== Ideas from top UK agents, round three (TI_) 27 Dec 2026 =====
// Thanby's card "Pick which new ideas from top UK agents to work on" = "All six" (27 Dec 2026, 03:02 UTC),
// thread "Find ideas from top UK estate agents". This block is the public-page part:
//  * /sale-ready: getting the legal paperwork ready before a buyer is found.
//  * /early-access: checked, registered buyers see new homes up to 48 hours before the property portals;
//    sellers can also choose a quiet sale. Buyer form posts to /register/submit (form=buyer).
//  * /part-exchange-and-assisted-move: valuations and sales of buyers' old homes for housebuilders.
//    Form posts to /register/submit (form=seller, address starts "DEVELOPER part exchange:").
//  * Small links on /buy, /how-we-market and /developers; the three pages join /sitemap.xml.
//  * Pages are built on the /glossary page (same header, footer and scripts), with <main> and the head tags swapped.
//  * Pictures: Unsplash, no credits shown (site rule).
// Reservation agreements and the home set-up service are NOT here: they wait on a solicitor and a partner.
// OFF SWITCHES: TI_ON (everything), TI_LINKS (only the small links on other pages), TI_PX (the housebuilder page).
const TI_ON = true;
const TI_LINKS = true;
const TI_PX = true;
const TI_B = "https://assuredestates.co.uk";
const TI_SK = "0x4AAAAAAGbGdV-0Ls9gjPTq";

function tiEsc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function tiU(id, w, h) { return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + w + "&h=" + h + "&q=70"; }
function tiHero(id, alt) {
  return '<figure class="ti-hero"><img src="' + tiU(id, 1200, 500) + '" srcset="' + tiU(id, 640, 400) + " 640w, " + tiU(id, 1200, 500) + " 1200w, " + tiU(id, 2000, 834) + ' 2000w" sizes="(max-width: 1240px) 100vw, 1180px" width="1200" height="500" alt="' + tiEsc(alt) + '" fetchpriority="high" decoding="async"></figure>';
}

const TI_CSS = `<style id="ti-css">
.ti{padding:8px 0 56px}
.ti .ti-lede{font-size:20px;line-height:1.5;max-width:760px;margin:0 0 26px;color:#4A4F57}
.ti-acts{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 34px}
.ti-acts .btn{text-align:center}
.ti-acts .ti-line{background:#fff!important;color:#23262B!important;border:1px solid #23262B}
.ti-hero{margin:0 0 44px;aspect-ratio:12/5;overflow:hidden;background:#F3EEE7}
.ti-hero img{display:block;width:100%;height:100%;object-fit:cover}
.ti-sec{border-top:1px solid #E2DDD6;padding:44px 0 0;margin:0 0 48px}
.ti-sec h2{margin:0 0 12px}
.ti-sec>p{max-width:760px;line-height:1.6}
.ti-two{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:48px;align-items:start}
.ti-steps{list-style:none;margin:22px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.ti-steps.ti-4{grid-template-columns:repeat(4,1fr)}
.ti-steps li{border-top:3px solid #F47B20;padding:16px 0 0;line-height:1.55}
.ti-steps li b{display:block;font-family:Fraunces,Georgia,serif;font-weight:400;font-size:23px;line-height:1.2;margin:0 0 6px}
.ti-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:24px;margin:22px 0 0}
.ti-card{border:1px solid #E2DDD6;background:#fff;padding:26px 26px 24px}
.ti-card h3{margin:0 0 8px;font-family:Fraunces,Georgia,serif;font-weight:400;font-size:27px;line-height:1.15}
.ti-card p{margin:0 0 12px;line-height:1.55}
.ti-card ul{list-style:none;margin:0;padding:0;font-size:15.5px;line-height:1.45;color:#4A4F57}
.ti-card li{padding:8px 0 8px 22px;border-top:1px solid #EFEAE3;position:relative}
.ti-card li:before{content:"";position:absolute;left:2px;top:15px;width:8px;height:8px;background:#F47B20}
.ti-tag{display:inline-block;font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#B4500B;margin:0 0 8px}
.ti-tbl{width:100%;border-collapse:collapse;font-size:16px;line-height:1.45;margin:18px 0 0}
.ti-tbl th,.ti-tbl td{text-align:left;vertical-align:top;padding:13px 14px;border-top:1px solid #E2DDD6}
.ti-tbl thead th{border-top:0;font-size:14px;letter-spacing:.04em;text-transform:uppercase;color:#5A5F66}
.ti-tbl tbody th{font-weight:700;width:26%}
.ti-note{border:1px solid #E2DDD6;background:#FBF8F4;padding:24px 26px;line-height:1.6}
.ti-note h3{margin:0 0 8px}
.ti-note p{margin:0 0 10px}
.ti-note p:last-child{margin:0}
.ti-note ul{margin:10px 0 0;padding-left:20px}
.ti-note li{margin:0 0 6px}
.ti-fm{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px;margin:20px 0 0}
.ti-fm label{display:block;font-size:14.5px;font-weight:700;margin:0 0 6px}
.ti-fm .ti-full{grid-column:1/-1}
.ti-fm input,.ti-fm select{box-sizing:border-box;width:100%;font:inherit;font-size:16px;padding:12px 12px;border:1px solid #BDB6AC;border-radius:0;background:#fff;color:#23262B}
.ti-fm input:focus,.ti-fm select:focus{outline:3px solid #F47B20;outline-offset:1px}
.ti-fm .ti-bad{border-color:#B3261E;background:#FFF7F6}
.ti-fm .ti-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.ti-fm button{border:0;font:inherit;font-weight:700;font-size:17px;padding:15px 26px;cursor:pointer;justify-self:start}
.ti-fm button:disabled{opacity:.6;cursor:wait}
.ti-msg{color:#B3261E;font-weight:700;margin:0}
.ti-msg:empty,.ti-ts:empty{display:none}
.ti-small{font-size:14px;line-height:1.5;color:#5A5F66;margin:0}
.ti-done{border:1px solid #E2DDD6;background:#FBF8F4;padding:24px;margin:20px 0 0;font-size:17px;line-height:1.55}
.ti-done b{display:block;font-family:Fraunces,Georgia,serif;font-weight:400;font-size:26px;margin:0 0 6px}
.ti-band{display:flex;gap:28px;align-items:center;background:#23262B;color:#fff;padding:28px 30px;margin:0 0 8px}
.ti-band p{margin:0;font-size:18px;line-height:1.5;flex:1;color:#fff}
.ti-band b{color:#fff}
.ti-band .btn{white-space:nowrap;background:#F47B20!important;color:#17191D!important;border:0}
.ti-faq details{border-top:1px solid #E2DDD6;padding:14px 0;max-width:860px}
.ti-faq summary{cursor:pointer;font-weight:700;font-size:17px}
.ti-faq details p{margin:10px 0 0;line-height:1.6}
.ti-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:980px){.ti-two{grid-template-columns:1fr;gap:28px}.ti-steps,.ti-steps.ti-4{grid-template-columns:1fr 1fr}.ti-cards{grid-template-columns:1fr}}
@media (max-width:640px){.ti .ti-lede{font-size:18px}.ti-hero{aspect-ratio:16/10;margin-bottom:32px}.ti-steps,.ti-steps.ti-4{grid-template-columns:1fr}.ti-acts .btn{flex:1 1 100%}.ti-card{padding:22px 18px 20px}.ti-fm{grid-template-columns:1fr}.ti-fm button{justify-self:stretch}.ti-band{flex-direction:column;align-items:stretch;padding:24px 20px}.ti-band .btn{text-align:center;white-space:normal}.ti-note{padding:20px 18px}.ti-tbl thead{display:none}.ti-tbl,.ti-tbl tbody,.ti-tbl tr,.ti-tbl th,.ti-tbl td{display:block;width:auto}.ti-tbl tr{border-top:1px solid #E2DDD6;padding:10px 0}.ti-tbl tbody th{border:0;padding:4px 0;width:auto!important;background:none!important;font-size:17px}.ti-tbl td{border:0;padding:3px 0}.ti-tbl td:before{content:attr(data-h) ": ";font-weight:700}}
</style>`;

const TI_MAIN_READY = `<main tabindex="-1" id="po2-main">${TI_CSS}<div class="wrap ti">
<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/sell">Sell</a><span>/</span>Sale ready</div>
<h1>Sale ready: the legal work done before your buyer arrives</h1>
<p class="ti-lede">Most of the wait in a house sale comes after the offer, while solicitors gather paperwork. We help you get yours ready while your home is being marketed, so your buyer's solicitor can start on day one.</p>
<div class="ti-acts"><a class="btn" href="/valuation">Get a free valuation</a><a class="btn ti-line" href="tel:+441218150208">Call 0121 815 0208</a><a class="btn sx-wa" href="https://wa.me/441218150208">WhatsApp us</a></div>
${tiHero("1775163024488-e88e4a71179f", "Two people reading through paperwork at a table")}

<section class="ti-sec" aria-labelledby="ti-r1"><h2 id="ti-r1">How it works</h2>
<p>You choose your own solicitor or conveyancer. We give you the list of what to prepare and keep track of it with you.</p>
<ol class="ti-steps ti-4">
<li><b>Choose your solicitor</b>Pick them when you decide to sell, not when an offer comes in. They check who you are and open your file.</li>
<li><b>Fill in the forms</b>The property information form and the fittings and contents form. For a flat, the leasehold form as well.</li>
<li><b>Gather the papers</b>Your title from HM Land Registry, plus guarantees, building control and planning papers for any work.</li>
<li><b>Contract pack ready</b>When you accept an offer, your solicitor sends the draft contract pack to your buyer's solicitor straight away.</li>
</ol></section>

<section class="ti-sec" aria-labelledby="ti-r2"><h2 id="ti-r2">Two levels, your choice</h2>
<div class="ti-cards">
<article class="ti-card"><span class="ti-tag">No extra cost</span><h3>Ready</h3>
<p>The paperwork every seller has to do anyway, done at the start and not left until a buyer is waiting.</p>
<ul><li>Solicitor chosen and your ID checked</li><li>Property forms filled in and signed</li><li>Title register and plan checked</li><li>For a flat: the lease and the management pack requested</li></ul></article>
<article class="ti-card"><span class="ti-tag">For the quickest sale</span><h3>Fully ready</h3>
<p>Everything in Ready, plus the searches a buyer would normally order after their offer is accepted.</p>
<ul><li>Local authority, water and drainage and environmental searches ordered up front</li><li>Any questions the paperwork raises dealt with before a buyer sees them</li><li>You pay for the searches, as a rough guide about £300</li><li>Suits probate, empty and tenanted homes, and sellers with a date to meet</li></ul></article>
</div></section>

<section class="ti-sec" aria-labelledby="ti-r3"><h2 id="ti-r3">What it costs</h2>
<table class="ti-tbl"><thead><tr><th scope="col"><span class="ti-sr">Item</span></th><th scope="col">Who you pay</th><th scope="col">How much</th></tr></thead><tbody>
<tr><th scope="row">Our help getting sale ready</th><td data-h="Who you pay">Nobody</td><td data-h="How much">Nothing. It is part of selling with us.</td></tr>
<tr><th scope="row">Your solicitor's fee</th><td data-h="Who you pay">Your solicitor</td><td data-h="How much">The same fee you would pay for the sale anyway. Ask them when each part is due.</td></tr>
<tr><th scope="row">Searches (Fully ready only)</th><td data-h="Who you pay">Your solicitor or the search company</td><td data-h="How much">About £300 as a rough guide. It depends on the council and the property.</td></tr>
<tr><th scope="row">Our selling fee</th><td data-h="Who you pay">Us, when your sale completes</td><td data-h="How much">1.2% including VAT, as set out on <a href="/fees">our fees page</a>.</td></tr>
</tbody></table></section>

<section class="ti-sec" aria-labelledby="ti-r4"><div class="ti-two"><div>
<h2 id="ti-r4">Why it matters</h2>
<p>The longer the gap between the offer and exchange of contracts, the more time there is for a buyer to change their mind, a mortgage offer to run out or a chain to break. Paperwork that is ready shortens that gap.</p>
<p>It also means surprises turn up early. A missing building control certificate or an unclear boundary is much easier to sort out before a buyer is involved than in the middle of a sale.</p>
<p>The government has said it plans to make sellers give more information up front in the coming years. Sellers who are sale ready are already there.</p></div>
<div class="ti-note"><h3>Good to know</h3><ul>
<li>You are free to use any solicitor or licensed conveyancer you like.</li>
<li>If you ask us to suggest one and we would be paid for the introduction, we tell you the amount in writing first.</li>
<li>A buyer's solicitor and lender decide whether to rely on searches you ordered. Most accept recent searches from a regulated search company, but some order their own.</li>
<li>Selling at auction? The legal pack is prepared before the auction in every case. See <a href="/auctions">how our auctions work</a>.</li>
</ul></div></div></section>

<section class="ti-sec ti-faq" aria-labelledby="ti-r5"><h2 id="ti-r5">Questions sellers ask</h2>
<details><summary>Do I have to do this to sell with you?</summary><p>No. It is a free option. We recommend at least the Ready level to every seller, because it costs nothing extra and saves time later.</p></details>
<details><summary>What if my home does not sell?</summary><p>You owe us nothing for getting sale ready. Your solicitor may charge for work they have already done, so ask them at the start what you would pay if the sale did not go ahead.</p></details>
<details><summary>How long do searches last?</summary><p>Searches go out of date. Many lenders want them to be less than six months old when the sale completes, so we suggest ordering them when your home goes on the market, not months before.</p></details>
<details><summary>Is this the same as an auction legal pack?</summary><p>It is close. An auction legal pack has to be complete before bidding starts, because the sale becomes binding when the auction ends. Sale ready brings the same idea to an ordinary sale.</p></details>
</section>
<div class="ti-band"><p><b>Thinking of selling?</b> Start with a free valuation, by video call, at your home or online. You get the figure in writing within 72 hours.</p><a class="btn" href="/valuation">Get a free valuation</a></div>
</div></main>`;

const TI_MAIN_EARLY = `<main tabindex="-1" id="po2-main">${TI_CSS}<div class="wrap ti">
<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/buy">Buy</a><span>/</span>Early access</div>
<h1>Early access: see new homes before they are advertised</h1>
<p class="ti-lede">Buyers on our early access list hear about a new home up to 48 hours before it goes on the property portals. Joining is free. We only ask you to show that you are ready to buy.</p>
<div class="ti-acts"><a class="btn" href="#join" data-ti-go>Join the early access list</a><a class="btn ti-line" href="tel:+441218150208">Call 0121 815 0208</a><a class="btn sx-wa" href="https://wa.me/441218150208">WhatsApp us</a></div>
${tiHero("1737442886747-9fb768b96ed2", "Keys held up in front of an open door")}

<section class="ti-sec" aria-labelledby="ti-e1"><h2 id="ti-e1">How it works for buyers</h2>
<ol class="ti-steps">
<li><b>Tell us what you want</b>Where, what kind of home and your budget. It takes about a minute.</li>
<li><b>Show you are ready</b>We ask to see a mortgage agreement in principle or proof of funds, and where you are with selling your own home.</li>
<li><b>Hear first</b>When a home that fits comes to us, you get the details and first choice of viewing times, up to 48 hours before the portals.</li>
</ol></section>

<section class="ti-sec" id="join" aria-labelledby="ti-e2"><div class="ti-two"><div>
<h2 id="ti-e2">Join the early access list</h2>
<p>Fill this in and we will call or WhatsApp you within one working day to finish your registration.</p>
<form class="ti-fm" data-ti-form="early" novalidate aria-label="Join the early access list">
<div><label for="ti-e-name">Your name</label><input id="ti-e-name" name="name" autocomplete="name" maxlength="120" required></div>
<div><label for="ti-e-phone">Phone</label><input id="ti-e-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" required></div>
<div class="ti-full"><label for="ti-e-email">Email</label><input id="ti-e-email" name="email" type="email" autocomplete="email" maxlength="120" required></div>
<div class="ti-full"><label for="ti-e-areas">Where are you looking?</label><input id="ti-e-areas" name="areas" maxlength="180" placeholder="Towns or postcodes" required></div>
<div><label for="ti-e-type">Kind of home</label><select id="ti-e-type" name="type"><option>Any</option><option>House</option><option>Bungalow</option><option>Flat</option><option>Land or a project</option><option>Commercial</option></select></div>
<div><label for="ti-e-budget">Budget up to</label><select id="ti-e-budget" name="budget"><option>Not sure yet</option><option>£150,000</option><option>£200,000</option><option>£250,000</option><option>£300,000</option><option>£400,000</option><option>£500,000</option><option>£750,000</option><option>£1,000,000 or more</option></select></div>
<div><label for="ti-e-pos">Your position</label><select id="ti-e-pos" name="pos"><option>First-time buyer</option><option>Nothing to sell</option><option>My home is sold, subject to contract</option><option>My home is on the market</option><option>I have not put my home on the market yet</option><option>Investor</option></select></div>
<div><label for="ti-e-pay">How are you paying?</label><select id="ti-e-pay" name="pay"><option>Mortgage, agreement in principle in place</option><option>Mortgage, not arranged yet</option><option>Cash</option></select></div>
<input class="ti-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="ti-full ti-ts"></div>
<p class="ti-msg ti-full" role="alert"></p>
<button type="submit" class="btn ti-full">Join the list</button>
<p class="ti-small ti-full">Free to join. We use your details to tell you about homes that fit. See our <a href="/privacy">privacy notice</a>.</p>
</form></div>
<div class="ti-note"><h3>What we ask to see</h3><ul>
<li><b>Buying with a mortgage:</b> an agreement in principle from a lender or broker.</li>
<li><b>Buying with cash:</b> a recent statement or a letter from your solicitor showing the funds.</li>
<li><b>Selling first:</b> where your own sale has got to. If your home is not on the market yet, <a href="/valuation">a free valuation</a> is the place to start.</li>
</ul><p>You do not upload anything here. We ask for it when we speak to you. When you have an offer accepted we carry out the ID checks the law requires, which cost £60 including VAT.</p></div></div></section>

<section class="ti-sec" aria-labelledby="ti-e3"><h2 id="ti-e3">For sellers: two ways to use it</h2>
<div class="ti-cards">
<article class="ti-card"><span class="ti-tag">Our usual launch</span><h3>48 hours' head start</h3>
<p>Your home goes to our checked buyers first, then on to the portals two days later. Nothing is lost, and serious buyers see it while it is new.</p>
<ul><li>Viewings can be booked before the public launch</li><li>Full portal marketing follows as normal</li><li>You can skip the head start if you want to go straight to the portals</li></ul></article>
<article class="ti-card"><span class="ti-tag">Only if you ask for it</span><h3>Quiet sale</h3>
<p>No board, no portals and no public listing. Only checked buyers on our list are told. Some sellers want this for privacy, or to test the price.</p>
<ul><li>Advertising to everyone usually reaches more buyers, and we will say so before you choose</li><li>You confirm the choice in writing</li><li>You can switch to full marketing at any time</li></ul></article>
</div></section>

<section class="ti-sec ti-faq" aria-labelledby="ti-e4"><h2 id="ti-e4">Questions people ask</h2>
<details><summary>Does it cost anything to join?</summary><p>No. Joining the list and viewing homes is free. The only charge to buyers is the £60 ID check, including VAT, once an offer has been accepted.</p></details>
<details><summary>Why do you ask for proof before I have found a home?</summary><p>Sellers who show their home early want to know the people viewing can go ahead. It also puts you in a stronger position when you make an offer.</p></details>
<details><summary>Will I still see homes if I do not join?</summary><p>Yes. Every home we sell publicly appears on <a href="/properties">our homes for sale page</a> and the property portals. The list means you hear sooner.</p></details>
<details><summary>How do I leave the list?</summary><p>Tell us by phone, WhatsApp or email and we take you off it straight away.</p></details>
</section>
<div class="ti-band"><p><b>Selling as well as buying?</b> Find out what your home is worth, free, with the figure in writing within 72 hours.</p><a class="btn" href="/valuation">Get a free valuation</a></div>
</div></main>`;

const TI_MAIN_PX = `<main tabindex="-1" id="po2-main">${TI_CSS}<div class="wrap ti">
<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/developers">Developers</a><span>/</span>Part exchange and assisted move</div>
<h1>Part exchange and assisted move for housebuilders</h1>
<p class="ti-lede">Your buyer is ready to reserve, but has a home to sell. We value it, sell it and keep your sales team informed, so the plot does not sit waiting. Across Staffordshire and the Midlands.</p>
<div class="ti-acts"><a class="btn" href="#talk" data-ti-go>Talk to us about a site</a><a class="btn ti-line" href="tel:+441218150208">Call 0121 815 0208</a><a class="btn sx-wa" href="https://wa.me/441218150208">WhatsApp us</a></div>
${tiHero("1732721176808-e01cde012bc9", "A row of red-brick homes in autumn light")}

<section class="ti-sec" aria-labelledby="ti-p1"><h2 id="ti-p1">Two ways we help</h2>
<div class="ti-cards">
<article class="ti-card"><span class="ti-tag">You buy the old home</span><h3>Part exchange</h3>
<p>You take your buyer's home in part payment. We tell you what it is worth, then sell it for you.</p>
<ul><li>A written valuation within 72 hours of our visit</li><li>Two figures: the open market price and a price for a quick sale</li><li>What has sold nearby, and how long it took</li><li>We then market and sell the home for you</li></ul></article>
<article class="ti-card"><span class="ti-tag">Your buyer sells, with help</span><h3>Assisted move</h3>
<p>Your buyer keeps their home and sells it through us while the plot is held for them.</p>
<ul><li>Priced to sell inside the reservation period you set</li><li>Photos, floor plan and portal marketing</li><li>A weekly update to your sales office on viewings and offers</li><li>If it has not sold in time, we tell you early so the plot can be released</li></ul></article>
</div></section>

<section class="ti-sec" aria-labelledby="ti-p2"><h2 id="ti-p2">How it runs</h2>
<ol class="ti-steps ti-4">
<li><b>Send us the address</b>Your sales office sends us the buyer's address and the plot they want.</li>
<li><b>We value it</b>We visit, compare it with recent sales nearby and send both figures in writing within 72 hours.</li>
<li><b>We sell it</b>The home goes on the market at the agreed price, and your team gets an update every week.</li>
<li><b>Both sales complete</b>We chase the sale through to completion, in step with your build date.</li>
</ol></section>

<section class="ti-sec" aria-labelledby="ti-p3"><div class="ti-two"><div>
<h2 id="ti-p3">Fees</h2>
<p>Valuations for part exchange and assisted move are free. Our published fee for selling a home is 1.2% including VAT, paid when that sale completes, with nothing up front.</p>
<p>On an assisted move, many housebuilders pay the fee for their buyer as an incentive. That is your choice. The fee, who pays it and the length of the agreement are confirmed in writing for each site before we start.</p></div>
<div class="ti-note"><h3>We have built homes too</h3>
<p>Between us we have over 50 years of experience in property, including developing and financing our own schemes. We know what an unsold plot costs each month, and that a part exchange only works if the valuation is right the first time.</p>
<p>Selling the new homes as well? See <a href="/developers">what we do for developers</a>.</p></div></div></section>

<section class="ti-sec" id="talk" aria-labelledby="ti-p4"><div class="ti-two"><div>
<h2 id="ti-p4">Talk to us about a site</h2>
<p>Tell us about the development and we will call you within one working day.</p>
<form class="ti-fm" data-ti-form="px" novalidate aria-label="Talk to us about a site">
<div><label for="ti-p-name">Your name</label><input id="ti-p-name" name="name" autocomplete="name" maxlength="120" required></div>
<div><label for="ti-p-co">Company</label><input id="ti-p-co" name="company" autocomplete="organization" maxlength="120" required></div>
<div><label for="ti-p-phone">Phone</label><input id="ti-p-phone" name="phone" type="tel" autocomplete="tel" maxlength="40" required></div>
<div><label for="ti-p-email">Email</label><input id="ti-p-email" name="email" type="email" autocomplete="email" maxlength="120" required></div>
<div><label for="ti-p-addr">Development name or road</label><input id="ti-p-addr" name="address" maxlength="160" required></div>
<div><label for="ti-p-pc">Site postcode</label><input id="ti-p-pc" name="postcode" autocomplete="postal-code" maxlength="10" required></div>
<div><label for="ti-p-want">What do you need?</label><select id="ti-p-want" name="want"><option>Part exchange valuations</option><option>Assisted move</option><option>Both</option><option>Not sure yet</option></select></div>
<div><label for="ti-p-homes">Homes on the site</label><select id="ti-p-homes" name="homes"><option>Up to 10</option><option>11 to 30</option><option>31 to 100</option><option>More than 100</option></select></div>
<input class="ti-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="ti-full ti-ts"></div>
<p class="ti-msg ti-full" role="alert"></p>
<button type="submit" class="btn ti-full">Send</button>
<p class="ti-small ti-full">We use your details to reply to your enquiry. See our <a href="/privacy">privacy notice</a>.</p>
</form></div>
<div class="ti-faq"><h3>Housebuilders ask us</h3>
<details><summary>Which areas do you cover?</summary><p>Staffordshire and the Midlands, including Stoke-on-Trent, Birmingham, the Black Country, Coventry and Warwickshire, Worcestershire and Shropshire.</p></details>
<details><summary>Can you value a home outside your area?</summary><p>Tell us where it is. If it is too far for us to know the local market properly, we will say so and not guess.</p></details>
<details><summary>Do you need a fixed number of plots?</summary><p>No. We will help with one buyer on a small site or a steady flow from a larger one.</p></details>
<details><summary>What if the old home will not sell at the price needed?</summary><p>We tell you and your buyer early, with the viewing feedback and what has sold nearby, so the price or the plan can change before the reservation runs out.</p></details>
</div></div></section>
</div></main>`;

// One script for both forms. Sends to /register/submit like every other form on the site.
const TI_SCRIPT = `<script>(function(){var D=document,W=window;
function ts(box){if(box.__w!=null||box.__q)return;box.__q=1;function go(){try{box.__w=W.turnstile.render(box,{sitekey:"${TI_SK}",size:"flexible",appearance:"interaction-only",callback:function(t){box.__t=t},"expired-callback":function(){box.__t=""},"error-callback":function(){box.__t=""}})}catch(e){}}
if(W.turnstile&&W.turnstile.render)return go();(W.__aeLbQ=W.__aeLbQ||[]).push(go);if(W.__aeLbTsJs)return;W.__aeLbTsJs=1;W.__aeLbTs=function(){var a=W.__aeLbQ||[];W.__aeLbQ=[];a.forEach(function(x){try{x()}catch(e){}})};var s=D.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs";s.async=true;D.head.appendChild(s)}
[].forEach.call(D.querySelectorAll("form[data-ti-form]"),function(f){if(f.__ti)return;f.__ti=1;var kind=f.getAttribute("data-ti-form"),box=f.querySelector(".ti-ts");
function v(n){var e=f.elements[n];return e?String(e.value||"").trim():""}
function say(t){f.querySelector(".ti-msg").textContent=t||""}
f.addEventListener("focusin",function(){ts(box)});
f.addEventListener("input",function(e){e.target.classList.remove("ti-bad");e.target.removeAttribute("aria-invalid")});
f.addEventListener("submit",function(e){e.preventDefault();if(f.__busy)return;var first=null,why="";
[].forEach.call(f.querySelectorAll("[required]"),function(el){var n=el.name,x=v(n),bad=!x;
if(!bad&&n==="email"&&!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(x)){bad=true;why=why||"Please check your email address."}
if(!bad&&n==="phone"&&x.replace(/\\D/g,"").length<10){bad=true;why=why||"Please enter a full phone number, including the area code."}
if(!bad&&n==="postcode"&&!/^[A-Za-z]{1,2}\\d[A-Za-z\\d]?\\s*\\d[A-Za-z]{2}$/.test(x)){bad=true;why=why||"Please enter the full postcode, for example ST4 5AB."}
el.classList.toggle("ti-bad",bad);if(bad){el.setAttribute("aria-invalid","true");if(!first)first=el}else el.removeAttribute("aria-invalid")});
if(first){say(why||"Please fill in the boxes marked in red.");first.focus();return}
say("");f.__busy=1;var b=f.querySelector("button"),lab=b.textContent;b.disabled=true;b.textContent="Sending...";ts(box);
function fail(t){f.__busy=0;b.disabled=false;b.textContent=lab;say(t)}
var t0=Date.now();(function wait(){var k=box.__t;if(!k&&W.turnstile&&box.__w!=null){try{k=W.turnstile.getResponse(box.__w)}catch(x){}}
if(!k){if(Date.now()-t0>12000)return fail("Please complete the security check above the button, then press it again.");return setTimeout(wait,150)}
var fd=new FormData(),msg,ev;["name","phone","email"].forEach(function(n){fd.append(n,v(n))});
if(kind==="early"){fd.append("form","buyer");fd.append("areas",v("areas"));fd.append("type",v("type"));fd.append("budget",v("budget"));fd.append("position","Early access list");
fd.append("notes","EARLY ACCESS list sign-up. | Position: "+v("pos")+" | Paying: "+v("pay")+" | Ask for agreement in principle or proof of funds. | Sent from "+location.pathname);
msg="We will call or WhatsApp you within one working day to finish your registration. We are open Monday to Saturday, 8am to 6pm.";ev="Early access joined"}
else{fd.append("form","seller");fd.append("address","DEVELOPER part exchange: "+v("address"));fd.append("postcode",v("postcode").toUpperCase());fd.append("type","Land or a development site");
fd.append("notes","HOUSEBUILDER enquiry from the part exchange and assisted move page. | Company: "+v("company")+" | Needs: "+v("want")+" | Homes on site: "+v("homes")+" | Sent from "+location.pathname);
msg="We will call you within one working day. We are open Monday to Saturday, 8am to 6pm.";ev="Part exchange enquiry"}
fd.append("website",v("website"));fd.append("cf-turnstile-response",k);box.__t="";
fetch("/register/submit",{method:"POST",body:fd}).then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw new Error((j&&j.error)||"error");
var fn=v("name").split(/\\s+/)[0]||"",dn=D.createElement("div");dn.className="ti-done";dn.setAttribute("role","status");dn.tabIndex=-1;var bb=D.createElement("b");bb.textContent="Thank you"+(fn?", "+fn:"")+".";dn.appendChild(bb);
dn.appendChild(D.createTextNode(msg));f.parentNode.replaceChild(dn,f);try{dn.focus()}catch(x){}
try{if(W.umami)W.umami.track(ev,{page:location.pathname})}catch(x){}
}).catch(function(err){try{if(box.__w!=null)W.turnstile.reset(box.__w)}catch(x){}fail(String(err&&err.message).indexOf("check")>-1?"Please complete the security check and try again.":"Sorry, that did not send. Please try again, or call us on 0121 815 0208.")})})()});});
D.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-ti-go]");if(!a)return;var id=(a.getAttribute("href")||"").slice(1),s=D.getElementById(id);if(!s)return;e.preventDefault();try{s.scrollIntoView({behavior:"smooth",block:"start"})}catch(x){s.scrollIntoView()}
var f=s.querySelector("form[data-ti-form]");if(f){ts(f.querySelector(".ti-ts"));setTimeout(function(){try{f.elements.name.focus({preventScroll:true})}catch(x){}},500)}history.replaceState(null,"","#"+id)});
})();</script>`;

const TI_PAGES = {
  "/sale-ready": {
    title: "Sale ready: legal paperwork before you find a buyer | Assured Estates",
    desc: "Get your sale's legal paperwork ready while your home is marketed, so your buyer's solicitor can start on day one. Free help for sellers in Staffordshire and the Midlands.",
    crumbs: [["Sell", "/sell"], ["Sale ready", "/sale-ready"]],
    main: () => TI_MAIN_READY
  },
  "/early-access": {
    title: "Early access: see new homes before the portals | Assured Estates",
    desc: "Join our free early access list and hear about new homes in Staffordshire and the Midlands up to 48 hours before they reach the property portals.",
    crumbs: [["Buy", "/buy"], ["Early access", "/early-access"]],
    main: () => TI_MAIN_EARLY + TI_SCRIPT
  },
  "/part-exchange-and-assisted-move": {
    title: "Part exchange and assisted move for housebuilders | Assured Estates",
    desc: "Part exchange valuations in writing within 72 hours and assisted move sales for housebuilders across Staffordshire and the Midlands. Nothing to pay up front.",
    crumbs: [["Developers", "/developers"], ["Part exchange and assisted move", "/part-exchange-and-assisted-move"]],
    main: () => TI_MAIN_PX + TI_SCRIPT
  }
};
function tiLive(page) { return !!TI_PAGES[page] && (page !== "/part-exchange-and-assisted-move" || TI_PX); }

function tiPage(frame, path) {
  const P = TI_PAGES[path], url = TI_B + path;
  const s = frame.indexOf("<main"), e = frame.indexOf("</main>");
  if (s < 0 || e < 0) return null;
  let h = frame.slice(0, s) + P.main() + frame.slice(e + 7);
  h = h.replace(/<title>[^<]*<\/title>/, "<title>" + tiEsc(P.title) + "</title>");
  h = h.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + tiEsc(P.desc) + '">');
  h = h.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + tiEsc(P.title.replace(/ \| Assured Estates$/, "")) + '">');
  h = h.replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + tiEsc(P.desc) + '">');
  h = h.replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + url + '">');
  h = h.replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + url + '">');
  // glossary's own structured data goes; a breadcrumb for this page takes its place
  h = h.replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"DefinedTermSet"[\s\S]*?<\/script>/, "");
  const crumbs = [["Home", TI_B + "/"]].concat(P.crumbs.map((c) => [c[0], TI_B + c[1]]));
  const bl = '<script type="application/ld+json">' + JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: c[1] })) }) + "</script>";
  h = h.replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"BreadcrumbList"[\s\S]*?<\/script>/, bl);
  // menu items that point at /glossary must not look like "you are here"
  h = h.replace(/ aria-current="page"(?=[^>]*href="\/glossary")/g, "").replace(/(href="\/glossary"[^>]*?) aria-current="page"/g, "$1");
  return h;
}

function tiLinks(h, path) {
  if (path === "/buy") {
    h = h.replace("often before they are advertised.</p>", 'often before they are advertised. <a href="/early-access">How early access works</a>.</p>');
  } else if (path === "/how-we-market") {
    h = h.replace("<details><summary>What if my home is not getting viewings?</summary>", '<details><summary>Can the legal work start before I find a buyer?</summary><p>Yes, and we recommend it. Choosing your solicitor and filling in the property forms while your home is being marketed means your buyer’s solicitor can start as soon as an offer is accepted. See <a href="/sale-ready">how to get sale ready</a>.</p></details><details><summary>Can buyers see my home before it is advertised?</summary><p>Yes. Buyers on our early access list, who have shown us they are ready to buy, can hear about your home up to 48 hours before it goes on the portals. You can also ask for a quiet sale with no public listing. See <a href="/early-access">how early access works</a>.</p></details><details><summary>What if my home is not getting viewings?</summary>');
  } else if (path === "/developers" && TI_PX) {
    h = h.replace('<ul class="dv-guides" style="margin-top:28px"><li>', '<ul class="dv-guides" style="margin-top:28px"><li><a href="/part-exchange-and-assisted-move"><b>Part exchange and assisted move</b><span>We value and sell your buyers’ old homes.</span></a></li><li>');
  }
  return h;
}

const TI_INNER = {
  async fetch(request, env, ctx) {
    if (!TI_ON || (request.method !== "GET" && request.method !== "HEAD")) return TI_PREV.fetch(request, env, ctx);
    let u;
    try { u = new URL(request.url); } catch (e) { return TI_PREV.fetch(request, env, ctx); }
    const path = u.pathname;
    try {
      const page = path.replace(/\/+$/, "") || "/";
      if (tiLive(page)) {
        if (path !== page) return Response.redirect(TI_B + page + u.search, 301);
        const fr = await TI_PREV.fetch(new Request(u.origin + "/glossary", { method: "GET", headers: request.headers }), env, ctx);
        const ct = fr.headers.get("content-type") || "";
        if (fr.status === 200 && ct.includes("text/html")) {
          const out = tiPage(await fr.text(), page);
          if (out) {
            const hd = new Headers(fr.headers);
            hd.delete("content-length"); hd.delete("etag"); hd.delete("last-modified");
            hd.set("content-type", "text/html; charset=utf-8");
            return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: hd });
          }
        }
        return TI_PREV.fetch(request, env, ctx);
      }
    } catch (e) { /* fall through to the site */ }
    const res = await TI_PREV.fetch(request, env, ctx);
    try {
      if (request.method !== "GET" || res.status !== 200) return res;
      const ct = res.headers.get("content-type") || "";
      const isMap = path === "/sitemap.xml" && (ct.includes("xml") || ct.includes("text/plain"));
      const isPage = TI_LINKS && ct.includes("text/html") && ["/buy", "/how-we-market", "/developers"].includes(path);
      if (!isMap && !isPage) return res;
      let t = await res.text();
      if (isMap) {
        const today = new Date().toISOString().slice(0, 10);
        const add = Object.keys(TI_PAGES).filter(tiLive).filter((p) => t.indexOf("<loc>" + TI_B + p + "</loc>") < 0)
          .map((p) => "<url><loc>" + TI_B + p + "</loc><lastmod>" + today + "</lastmod></url>").join("\n");
        if (add && t.lastIndexOf("</urlset>") > 0) { const i = t.lastIndexOf("</urlset>"); t = t.slice(0, i) + add + "\n" + t.slice(i); }
      } else t = tiLinks(t, path);
      const hd = new Headers(res.headers);
      hd.delete("content-length"); hd.delete("etag");
      return new Response(t, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) {
      return res;
    }
  }
};
export default Object.assign({}, TI_PREV, TI_INNER);
