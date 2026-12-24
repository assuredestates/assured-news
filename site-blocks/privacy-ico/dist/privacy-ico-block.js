// ---------- Privacy and cookie fixes (ICO check, 22 December 2026) ----------
// Thanby chose "Yes, all 8 changes" on 22 Dec 2026 (23:17 UTC) after the check of /privacy and /cookies against the
// ICO guidance (Claude Doc "Privacy notice check against ICO guidance"). This block is the LAST in the script, so it
// runs after every other block. It: serves the new /privacy and /cookies wording and a data-protection line on
// /complaints (legal), replaces "we never share" small print on forms (forms), loads the chat only when "Ask a
// question" is tapped, with a random ID (chat), stops visit statistics receiving the part of addresses after "?" and
// lets visitors turn statistics off (stats), and serves our fonts from our own site instead of Google, with no
// Google map pictures loading by themselves (google). Thread "Check website policies against ICO guidance".
// Source: site-blocks/privacy-ico in the assured-news repository.
// OFF SWITCH: set PI_ON to false. Parts can be switched off one by one in PI_PARTS.
const PI_ON = true;
const PI_PARTS = { legal: true, forms: true, chat: true, stats: true, google: true };
// Counts what each rule changed when a test harness sets globalThis.__piCounts = {}; does nothing on the live site.
function piCount(rule, n) { try { const c = globalThis.__piCounts; if (c && n) c[rule] = (c[rule] || 0) + n; } catch (e) {} }
// Replaces every copy of `from` with `to`, also inside the JSON page template of bundler pages (quotes as \" and
// slashes as \/ or \u002F there). Returns the new text; counts under `rule`.
function piRep(s, from, to, rule) {
  if (!s || !from) return s;
  let n = 0;
  const forms = [[from, to]];
  const esc = (x) => x.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const e1 = [esc(from), esc(to)];
  if (e1[0] !== from) forms.push(e1);
  const e2 = [e1[0].replace(/\//g, "\\/"), e1[1].replace(/\//g, "\\/")];
  if (e2[0] !== e1[0]) forms.push(e2);
  const e3 = [e1[0].replace(/\//g, "\\u002F"), e1[1].replace(/\//g, "\\u002F")];
  if (e3[0] !== e1[0]) forms.push(e3);
  for (const [a, b] of forms) {
    if (s.indexOf(a) === -1) continue;
    const parts = s.split(a);
    n += parts.length - 1;
    s = parts.join(b);
  }
  piCount(rule, n);
  return s;
}
// ---- legal: new /privacy and /cookies wording, data-protection line on /complaints (W16) ----
// /privacy and /cookies: the article body (and the intro under the h1, the "Updated" date and the "On this page" list)
// is replaced with the approved wording; the page frame, h1 and breadcrumbs stay as the inner Worker made them.
// /complaints: adds the W16 paragraph under "If you're still not satisfied". /legal: renames the ICO if a line names it.
// Fails safe: if the page is not laid out as expected it is left unchanged and counted as legal:miss:<path>.
// PI_UPDATED: the date shown as "Updated ..." on /privacy, /cookies and /complaints. Set it to the go-live date.
const PI_UPDATED = "23 December 2026";
// PI_UMAMI_RETENTION: how long Umami keeps each visit record (privacy notice and cookie notice).
const PI_UMAMI_RETENTION = "6 months";
// Meta descriptions of /cookies (the old one said "just login, security and payment cookies"). null = leave as it is.
const PI_COOKIES_DESC = "Cookie notice for the Assured Estates website: no advertising or tracking cookies, the few cookies and browser storage we use and why, and cookie-free visit statistics you can turn off.";
const PI_PRIVACY_DESC = null;
// The "turn off visit statistics on this device" switch for the cookie notice. Umami's script does nothing while
// localStorage "umami.disabled" is set. Status and button stay hidden until the script runs; without JavaScript only
// the <noscript> sentence shows.
const PI_STATS_SWITCH = '<div class="pi-sw" id="pi-stats">'
  + '<style>.pi-sw [hidden]{display:none!important}html.rs .pi-sw .pi-sw-b{margin:0 0 8px;padding-top:10px;padding-bottom:10px;line-height:1.3;cursor:pointer;font-family:var(--sans,inherit);background:transparent;text-align:center}</style>'
  + '<p class="pi-sw-s" role="status" hidden></p>'
  + '<button type="button" class="hx-btn pi-sw-b" hidden></button>'
  + '<noscript><p>This switch needs JavaScript. Visit statistics need JavaScript too, so they don\'t run while it\'s off.</p></noscript>'
  + '<script>(function(){try{var d=document.getElementById("pi-stats");if(!d||d.getAttribute("data-ready"))return;d.setAttribute("data-ready","1");'
  + 'var s=d.querySelector(".pi-sw-s"),b=d.querySelector(".pi-sw-b"),K="umami.disabled";if(!s||!b)return;'
  + 'function off(){try{return !!window.localStorage.getItem(K)}catch(e){return null}}'
  + 'function show(){var o=off();s.hidden=false;if(o===null){b.hidden=true;s.textContent="This switch can\'t work because your browser is blocking storage for this website. To turn off visit statistics, block cloud.umami.is in your browser.";return}'
  + 's.textContent=o?"Visit statistics are off for this device.":"Visit statistics are on for this device.";'
  + 'b.textContent=o?"Turn visit statistics back on":"Turn off visit statistics on this device";b.hidden=false}'
  + 'b.addEventListener("click",function(){try{if(off())window.localStorage.removeItem(K);else window.localStorage.setItem(K,"1")}catch(e){}show()});show()}catch(e){}})();</script>'
  + '</div>';
// Small additions to the page's own prose styles, scoped to the replaced content: the site numbers every list item
// (guides.css ".prose ul li::before{content:counter(n)}"), so items of a list inside a list get a bullet instead of a
// second run of numbers.
const PI_LEGAL_CSS = '<style>.prose[data-pi="1"] li>ul>li::before{content:"\\2022"}</style>';
const PI_W16 = '<p data-pi="w16">Complaints about how we handle your personal data follow this procedure too, except that our final response will tell you that you can complain to the Information Commission (ICO) at <a href="https://ico.org.uk/make-a-complaint" rel="noopener">ico.org.uk/make-a-complaint</a> or on 0303 123 1113. You can also contact the ICO at any time.</p>';
// ---- generated by harness/legal-gen.mjs from the approved wording (spec/privacy.md, spec/cookies.md); regenerate, don't hand-edit ----
const PI_PRIVACY = {
  h1: "Privacy notice",
  lede: `What personal information we collect, why we need it, who we share it with, how long we keep it and your rights.`,
  toc: `<a href="#l1">Who we are</a><a href="#l2">What we collect</a><a href="#l3">Where it comes from</a><a href="#l4">Why we use it, and our legal basis</a><a href="#l5">Sensitive information</a><a href="#l6">Automatic steps in our online auctions</a><a href="#l7">Do you have to give us your details?</a><a href="#l8">Who we share it with</a><a href="#l9">Transfers outside the UK</a><a href="#l10">How we protect it</a><a href="#l11">How long we keep it</a><a href="#l12">Your rights</a><a href="#l13">Your right to object</a><a href="#l14">Complaints</a><a href="#l15">Children</a><a href="#l16">Changes to this notice</a>`,
  body: `<h2 id="l1">Who we are</h2>
<p>Assured Estates Group Limited, trading as Assured Estates, is the controller of your personal data. We are registered in England and Wales, company number 17612381. Our registered office is Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, England, B3 2BS. We are registered with the Information Commission (the ICO){{ICO_NUMBER}}. We don't have a data protection officer. For anything about your data, email <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>, call or <a href="https://wa.me/441218150208">WhatsApp</a> us on <a href="tel:+441218150208">0121 815 0208</a>, or write to our registered office.</p>
<p>This notice covers everyone we deal with: people selling or buying through us, people who view a property we're selling, auction bidders and sellers, people with an account on our website, website visitors, anyone who contacts us, and job applicants.</p>
<h2 id="l2">What we collect</h2>
<ul>
<li><b>Contact details:</b> name, email address, phone number and postal address.</li>
<li><b>Account details:</b> your login email, a scrambled (hashed) version of your password, what you tell us you're looking for (such as areas, property types, bedrooms, budget and buying position), the properties and lots you save and the legal packs you download. We never store your password itself.</li>
<li><b>Property details:</b> the property you're selling or interested in, and what you tell us about it.</li>
<li><b>Viewings and offers:</b> when you view a property, the viewing time, your feedback and how interested you are; any offer you make and its conditions.</li>
<li><b>Identity and anti-money laundering information:</b> photo ID, proof of address, proof and source of funds, the selfie our checking provider compares with the photo on your ID, and the results of identity, sanctions and politically exposed person checks.</li>
<li><b>Auction registration and bidding:</b> whether you're buying personally or for a company, company details, your solicitor's details, how you're funding the purchase, your budget, the lots you're interested in, every bid you place, the time and internet (IP) address when you accept the auction terms, and the result of any lot you win.</li>
<li><b>Payment information:</b> when you register to bid, our payment provider Stripe collects your card details in a secure form on our auction pages, or on Stripe's own secure page if you choose it, and keeps the card on file. This lets us place a refundable hold and, if you win, take the deposit and fees as the auction terms say. We never see or store your full card number. We keep only the card type, the last four digits and Stripe's references for your card, holds and payments.</li>
<li><b>Transaction information:</b> offers, sale progress, and the details of your solicitor, mortgage broker or lender.</li>
<li><b>Communications:</b> emails, WhatsApp messages, letters, notes of calls, and recordings of phone calls to and from our office number.</li>
<li><b>Website chat:</b> the messages you type into the chat on our website, and a random ID stored on your device to keep your conversation together. An automated AI assistant answers, run for us by ElevenLabs. Please don't share bank, ID or payment details in it.</li>
<li><b>Valuation and address tools:</b> the postcode, address, property type and bedrooms you enter in our instant online valuation, address finder and local information tools, and the details we look up about that property, such as its energy rating, council tax band and recent sales nearby.</li>
<li><b>Website use:</b> the pages you visit (not including anything after a "?" in the web address), the website you came from, your device type, browser, screen size, language and rough location (worked out from your internet address, which isn't kept), and what you do on a page, such as tapping call or WhatsApp, opening a map, searching sold prices by postcode district, using the address finder or a calculator, scrolling or sending a form. We collect these as visit statistics using Umami, without cookies. They don't tell us who you are. Our host, Cloudflare, also keeps security logs, which include internet (IP) addresses.</li>
<li><b>Job applications:</b> your CV, work history, qualifications, references and right-to-work documents.</li>
</ul>
<h2 id="l3">Where it comes from</h2>
<p>Mostly from you. We also receive it from:</p>
<ul>
<li>Coadjute, our identity checking provider, and the credit reference agencies, sanctions lists, politically exposed person lists and other databases it checks, including the electoral roll;</li>
<li>Stripe, about your card holds and payments;</li>
<li>property portals such as Rightmove, Zoopla, OnTheMarket, PrimeLocation and home.co.uk, when you enquire through them or they introduce you to us;</li>
<li>the other side's solicitor or agent, and your own solicitor, broker or lender, during a sale;</li>
<li>public and property data sources: HM Land Registry, Companies House, the energy performance certificate register, a property data provider (sold prices and council tax bands) and Ideal Postcodes (Royal Mail addresses);</li>
<li>anyone who refers you to us, with your agreement.</li>
</ul>
<h2 id="l4">Why we use it, and our legal basis</h2>
<p>To provide our services (<b>contract</b>, or steps you've asked us to take before a contract):</p>
<ul>
<li>to value, market and sell your property if you're selling with us, including sending you a weekly update and showing the progress of your sale;</li>
<li>to run your website account;</li>
<li>to register you to bid, run the auction, place card holds, take the deposit and fees, and prepare the sale contract;</li>
<li>to send registered bidders emails about the sale, such as new sale documents, legal pack changes for lots you've saved or opened, reminders and results, and to send auction sellers their weekly report.</li>
</ul>
<p>Because the law requires it (<b>legal obligation</b>):</p>
<ul>
<li>to check your identity, source of funds, sanctions and politically exposed person status, and keep records, under the Money Laundering Regulations 2017. We use the information collected for these checks only to prevent money laundering, terrorist financing and proliferation financing, unless the law allows another use or you agree;</li>
<li>to give buyers material information about a property, keep accounting and tax records, meet our redress scheme's rules, and answer authorities that are entitled to the information.</li>
</ul>
<p>For our <b>legitimate interests</b> (our interest is in brackets):</p>
<ul>
<li>to answer enquiries and chat messages, and follow up valuation requests by phone, email or WhatsApp (responding to people who contact us, and winning new business);</li>
<li>to arrange viewings and handle offers from people interested in a property we're selling (helping our seller sell and buyers buy);</li>
<li>to pass viewers' feedback to the seller word for word, without the viewer's name, and to tell the seller about offers (helping the seller understand buyer interest and decide on price and offers);</li>
<li>to keep a record of buyers who have enquired or registered, and what they're looking for, so our team can call or WhatsApp them about a property that fits (matching buyers with sellers). You can ask us to stop at any time;</li>
<li>if you save an auction lot, to email you when its legal pack or sale documents change and the day before it closes, and if you download a lot's legal pack, to email you when that pack or the sale's documents change (doing this asks us to keep you posted). To stop these, use the link in the email, remove the lot from your saved list, or tell us;</li>
<li>to record phone calls (keeping an accurate record of what was said, settling disputes, and training);</li>
<li>to ask you once for a review after your sale completes, with one reminder (feedback that helps us improve). We only do this by email or WhatsApp if you've agreed, or if you're a seller who was given the chance to say no when you instructed us and didn't;</li>
<li>if you came to us through home.co.uk, to tell home.co.uk how your sale is going and the sale price (our agreement with them requires it);</li>
<li>to prevent fraud and misuse, including bot checks on our forms, and to keep our website and systems secure (a safe service for you and for us);</li>
<li>to collect visit statistics and improve our website (a website that works well);</li>
<li>to defend legal claims, and to share data with a buyer if our business is sold (protecting and running our business).</li>
</ul>
<p>With your <b>consent</b>:</p>
<ul>
<li>to send you one follow-up email about a week after an instant online valuation, only if you tick the box asking for it. Your email address stays on the follow-up list for up to two weeks. Your valuation request itself is kept as an enquiry (see <a href="#l11">how long we keep it</a>);</li>
<li>to email you auction news, our weekly property news and a monthly house price update for your area, if you tick a box asking for them. You can withdraw your consent at any time with the unsubscribe link or by telling us. Withdrawing doesn't affect what we did before;</li>
<li>to use a selfie in your identity check (see <a href="#l5">sensitive information</a> below).</li>
</ul>
<p>For job applications: steps before a <b>contract</b>, and <b>legal obligation</b> for right-to-work checks.</p>
<h2 id="l5">Sensitive information</h2>
<p>Our identity check asks you to take a selfie, which our checking provider compares with the photo on your ID. This uses biometric data. Taking the selfie is your choice, and by taking it you give your explicit consent to this comparison. If you'd rather not, tell us and we'll check your identity another way. Checks can also reveal information about criminal convictions or public roles. We use that only to meet our anti-money laundering duties, under the conditions in Schedule 1 to the Data Protection Act 2018 for preventing unlawful acts and meeting regulatory requirements, and we keep it secure and confidential.</p>
<h2 id="l6">Automatic steps in our online auctions</h2>
<p>We don't decide whether to act for you by purely automated means. A member of our team approves every auction registration and decides whether we can act for you. Some steps in our online auctions happen automatically, as the auction terms you accept explain:</p>
<ul>
<li>a timed lot closes at its end time, extended if late bids arrive, and the highest bid that meets the reserve wins, which makes a binding contract;</li>
<li>your automatic maximum bid is placed for you, up to the limit you set;</li>
<li>you can't bid until your card is saved or a hold is in place. If you register early, we save your card and automatically place a refundable hold on it a few days (normally 4) before the sale closes. If you register later, the hold is placed when you register. If a hold fails, you can't place new bids until you fix it. If a hold lapses, we try to place a new one automatically, and if that fails you can't place new bids until you fix it;</li>
<li>if you win, the deposit and fees are taken from your saved card. If that fails, we send you a payment link;</li>
<li>an identity check we have approved is reused for your later registrations for up to 12 months.</li>
</ul>
<p>If you think one of these steps has gone wrong, for example a bid wasn't recorded, a hold or payment was taken in error, or you were wrongly stopped from bidding, call or <a href="https://wa.me/441218150208">WhatsApp</a> us on <a href="tel:+441218150208">0121 815 0208</a> straight away. A member of our team will look at what happened with you and consider what you tell us. We can correct a payment, release or refund a hold, or take the other steps the auction terms allow, but we can't change the result of a lot once it has closed, except as the auction terms allow.</p>
<p>Our instant online valuation gives an automatic estimate of a property's value. It's a guide about the property, not a decision about you.</p>
<h2 id="l7">Do you have to give us your details?</h2>
<ul>
<li>Identity and anti-money laundering information: yes, the law requires it. Without it we can't act for you, accept your offer or let you bid, and we may have to stop working for you.</li>
<li>Details we need to provide a service, such as your contact details for a valuation, your solicitor's details for a sale, or your card for an auction hold: without them we can't provide that service.</li>
<li>Our instant online valuation asks for your name, phone, email and address before it shows the estimate.</li>
<li>Right-to-work documents, if we offer you a job: the law requires them.</li>
<li>Everything else, such as marketing choices, chat messages and viewing feedback, is up to you.</li>
</ul>
<h2 id="l8">Who we share it with</h2>
<p>We never sell your personal data. We share it only where we need to, with:</p>
<ul>
<li>the other party to a sale, their solicitor and agent, and your own solicitor, broker or lender. If you win a lot, the seller and their solicitor receive your name, address, company and solicitor details to prepare the contract;</li>
<li>the seller, if you view their property: we pass on what you thought of it, word for word, in our weekly update, without your name, and we tell the seller the amount of any offer you make. If the seller shows you round, or your offer is accepted, the seller will know who you are;</li>
<li>Coadjute, who carry out identity and anti-money laundering checks for us, and who may check your details against credit reference agency and other databases. This leaves a record on your file but doesn't affect your credit score;</li>
<li>Stripe, who process card holds and payments for us;</li>
<li>property portals such as Rightmove, for property details. If you came to us through home.co.uk, we also tell home.co.uk how your sale is going and the sale price, as our agreement with them requires;</li>
<li>the companies that provide our systems:
<ul>
<li><b>Cloudflare:</b> website hosting, security and bot checks, and the databases for accounts, auctions, property sales and our email lists;</li>
<li><b>Google:</b> email and records (Google Workspace), valuation visit bookings (Google Calendar), maps and Street View when you open one, and a picture for the chat window when you open the chat;</li>
<li><b>Rinkel:</b> our phone line and call recordings;</li>
<li><b>ElevenLabs:</b> website chat. The chat software loads only when you open the chat, and an AI model that ElevenLabs runs for us writes the answers;</li>
<li><b>WhatsApp (Meta):</b> if you message us there, or we message you about your sale, a property that may suit you, or a review request;</li>
<li><b>Umami:</b> visit statistics;</li>
<li><b>A property data provider and Ideal Postcodes:</b> valuation estimates, council tax bands and the address finder. They receive the postcode, address, property type or bedrooms you enter, not your name or contact details;</li>
<li><b>unpkg and Unsplash:</b> they deliver the chat software (when you open the chat) and some of our photos, so they see your internet (IP) address;</li>
</ul>
</li>
<li>the energy performance certificate register, run by the government, which receives the postcode or address of a property you look up;</li>
<li>our professional advisers, insurers, accountants and auditors;</li>
<li>our redress scheme, if you bring a complaint to it;</li>
<li>HMRC, the National Crime Agency, the police, courts and other authorities where the law requires. If we make a suspicious activity report, the law may stop us telling you;</li>
<li>a buyer of our business, if the business is sold, who must use your data in line with this notice.</li>
</ul>
<p>Some of these companies also use information for their own purposes, under their own privacy notices: Stripe (fraud prevention and its legal duties), Cloudflare (to improve its bot checks), Google (Maps and Street View), Meta (WhatsApp), unpkg and Unsplash.</p>
<p>If we ever introduce you to a mortgage broker, solicitor or other service, we'll pass on your details only with your agreement, and tell you about any referral fee we receive.</p>
<h2 id="l9">Transfers outside the UK</h2>
<p>Some of these companies store or process data outside the UK:</p>
<ul>
<li>Google, Stripe, Cloudflare, Meta and ElevenLabs (USA): covered by the UK-US data bridge, which allows transfers to US companies certified under it;</li>
<li>Umami (USA): covered by the UK Addendum to the EU standard contractual clauses, in its data processing agreement;</li>
<li>Rinkel (Netherlands): covered by UK adequacy regulations for the European Economic Area;</li>
<li>unpkg and Unsplash deliver software and images straight to your browser, so they see your internet (IP) address. We have no contract with them.</li>
</ul>
<p>To get a copy of any of these safeguards, <a href="mailto:enquiries@assuredestates.co.uk">email us</a>.</p>
<h2 id="l10">How we protect it</h2>
<p>Your account password is stored only in scrambled form, card details are held by Stripe and never reach our systems, and access to personal data is limited to the people who need it. No system is completely secure, so please keep your password private and tell us straight away if you think someone has used your account.</p>
<h2 id="l11">How long we keep it</h2>
<ul>
<li><b>Website chat conversations:</b> 12 months.</li>
<li><b>Identity and anti-money laundering records:</b> 5 years after the sale or our business relationship ends, as the law requires.</li>
<li><b>Sale, auction and payment records, including registrations, bids, viewings, feedback, offers and the emails and messages about them:</b> 6 years after completion, or after the auction or the end of our instruction if there was no sale, in case of claims. Our auction bid log can't be changed once a bid is placed, so bids are kept with the auction records.</li>
<li><b>Website account:</b> until you delete it, or 3 years after you last log in. Deleting your account removes your login, your profile and what you've saved, and removes the card saved with Stripe once any sale you registered for has finished. If you registered to bid, we keep your registration, bids, ID check, payments and the legal packs you opened for the periods above. The email telling our team about your new account is kept for 2 years, like other enquiries.</li>
<li><b>Card saved with Stripe:</b> removed when you delete your account (once any sale you registered for has finished), or 12 months after your last auction registration.</li>
<li><b>Our buyers list (what you're looking for, so we can match you to properties):</b> 2 years after we were last in touch, unless you ask us to remove you sooner.</li>
<li><b>Enquiries, valuation requests and bookings that don't lead to an instruction:</b> 2 years.</li>
<li><b>Call recordings:</b> 12 months, or longer if a recording is needed for a sale, a complaint or a legal claim.</li>
<li><b>Complaints:</b> 6 years after the complaint is closed.</li>
<li><b>Marketing emails:</b> until you unsubscribe. We keep a record of when and how you agreed while we email you. When you unsubscribe, we keep only a note that you've unsubscribed, so we don't email you again. Weekly news sign-ups that aren't confirmed within 30 days are deleted.</li>
<li><b>Website security logs:</b> kept by Cloudflare for a short time.</li>
<li><b>Visit statistics:</b> Umami keeps the record of each visit for {{UMAMI_RETENTION}} and then deletes it.</li>
<li><b>Unsuccessful job applications:</b> 6 months after the decision.</li>
</ul>
<h2 id="l12">Your rights</h2>
<p>You have the right to: see the personal data we hold about you; have it corrected; have it deleted; restrict how we use it; receive it in a portable format; withdraw your consent at any time; and object, as explained below. Some rights are limited where the law makes us keep data, for example anti-money laundering records. To use any of these rights, email <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a> or call or <a href="https://wa.me/441218150208">WhatsApp</a> us on <a href="tel:+441218150208">0121 815 0208</a>. We may need to confirm who you are first. We'll respond within one month, or tell you within that month if we need up to two more months because a request is complex. There's no charge.</p>
<p>You can delete your website account from your <a href="/account">account page</a> at any time.</p>
<h2 id="l13">Your right to object</h2>
<p>You can object at any time to us using your personal data for our legitimate interests, such as call recording. We will stop unless we have compelling reasons that override your interests, or we need the data for a legal claim.</p>
<p>You can also tell us at any time, for any reason, to stop marketing to you by email, phone or WhatsApp, to stop sending review requests, or to stop matching you to properties, and we will always stop. Use the unsubscribe link in any email, or contact us. To turn off visit statistics, use the button in our <a href="/cookies#l4">cookie notice</a>.</p>
<h2 id="l14">Complaints</h2>
<p>If you're unhappy with how we've handled your personal data, you have the right to complain to us. Email <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>, call or <a href="https://wa.me/441218150208">WhatsApp</a> us on <a href="tel:+441218150208">0121 815 0208</a>, or write to our registered office, and tell us what happened. We'll acknowledge your complaint in writing within 3 working days, look into it, keep you updated, and send our final response within 15 working days of the acknowledgement, or tell you why we need longer.</p>
<p>You can also complain to the Information Commission (ICO) at <a href="https://ico.org.uk/make-a-complaint" rel="noopener">ico.org.uk/make-a-complaint</a> or on 0303 123 1113.</p>
<h2 id="l15">Children</h2>
<p>Our services are not for anyone under 18, and we don't knowingly collect children's data.</p>
<h2 id="l16">Changes to this notice</h2>
<p>We review this notice regularly and update it when how we use personal data changes. If a change affects you, for example a new use of your data, we'll tell you before it applies, by email if you have an account or a sale with us. The date at the top shows when this notice last changed.</p>`,
};
const PI_COOKIES = {
  h1: "Cookie notice",
  lede: `We don't use advertising or tracking cookies, and we don't build profiles of visitors. The few cookies and similar tools on our website keep you logged in, keep the site and payments secure, remember things you choose or type, or count visits without telling us who you are.`,
  toc: `<a href="#l1">Cookies</a><a href="#l2">Things we store in your browser</a><a href="#l3">Website chat</a><a href="#l4">Visit statistics</a><a href="#l5">Content from other services</a><a href="#l6">Links to other websites</a><a href="#l7">Controlling cookies</a>`,
  body: `<h2 id="l1">Cookies</h2>
<ul>
<li><b>__Host-ae_s (ours):</b> keeps you logged in to your account and the auction pages. Lasts 30 days, or until you log out.</li>
<li><b>ae_in (ours):</b> part of keeping you logged in. It tells the page header to show My account instead of Log in and holds no personal data. Lasts 30 days, or until you log out.</li>
<li><b>au_pv and pl_pv (ours):</b> open auction and property pages that are being previewed before they go public. Only set if you use a preview link. Last 30 days.</li>
<li><b>Payment cookies (Stripe):</b> __stripe_mid (about one year) and __stripe_sid (30 minutes) help Stripe prevent fraud. Stripe's secure card form sets them on our register-to-bid card page, and on Stripe's own pages if you use them to save your card or pay through a payment link.</li>
<li><b>Security cookies (Cloudflare):</b> our host may set __cf_bm or cf_clearance to tell people from bots and block attacks. They usually last 30 minutes. The bot check on our forms runs in Cloudflare's own frame.</li>
</ul>
<h2 id="l2">Things we store in your browser</h2>
<ul>
<li><b>au-view, au_voice and au-guide-checks:</b> remember your auction catalogue view (grid or list), whether the auction bidding voice is on, and the boxes you tick on our auction buying checklist. They stay on your device until you clear them.</li>
<li><b>aePostcode, aeLbPc, aeLbCom and aePgPostcode:</b> carry a postcode you typed to the next page, so you don't have to type it twice. They're deleted once used or when you close the tab.</li>
<li><b>hxAsk:</b> remembers that we've shown you the "Ask a question" tip, so it doesn't keep appearing. Deleted when you close the tab.</li>
<li><b>umami.disabled:</b> remembers that you've turned off visit statistics, if you do.</li>
<li><b>aeTry:</b> only used when we're testing a new page feature. Deleted when you close the tab.</li>
</ul>
<h2 id="l3">Website chat</h2>
<p>The chat software loads only when you tap "Ask a question". It comes from ElevenLabs, through unpkg.com, and it also loads a picture from Google's cloud storage. When you open it, it stores on your device a random ID (elevenlabs_convai_user_id), new each time you open the chat, so the chat can keep your messages together, and your language if you pick one. It may also keep a short-lived note that you've minimised the chat window, until you close the tab.</p>
<h2 id="l4">Visit statistics</h2>
<p>We use Umami to see how our pages are used: the pages viewed (without anything after a "?" in the web address), the site you came from, your device type, browser, screen size, language and country, and actions such as opening a map, searching sold prices by postcode district, using the address finder or a calculator, tapping call or WhatsApp, scrolling or sending a form.</p>
<p>Umami uses no cookies and doesn't tell us who you are. It works out roughly where you are (country, region or town) from your internet address but doesn't keep the address, and it groups one visit's pages and actions together. It keeps the record of each visit for {{UMAMI_RETENTION}} and then deletes it. Umami acts only on our instructions under a data processing agreement and doesn't use our statistics for its own purposes. We use the results to improve the website, not to identify or follow individual visitors.</p>
<p>The law allows this without asking you first because we tell you about it and you can turn it off here, free, at any time.</p>
{{STATS_SWITCH}}
<h2 id="l5">Content from other services</h2>
<ul>
<li>Google Maps and Street View load only when you tap a map button, which says it loads Google Maps. Google may then set its own cookies under its own policy.</li>
<li>Google Calendar: on our Book a valuation page, the booking calendar loads when you tap to show it. Google may then set its own cookies, and the details you enter go to Google Calendar for us.</li>
<li>Photos: some photos load from Unsplash, which receives your internet (IP) address. Unsplash sets no cookies.</li>
<li>Network error reports: if a page fails to load because of a network fault, your browser may send a short error report to Cloudflare.</li>
</ul>
<h2 id="l6">Links to other websites</h2>
<p>If you follow a link to WhatsApp, LinkedIn, Google, a charity we support, a government website or any other website, that site's own cookie policy applies.</p>
<h2 id="l7">Controlling cookies</h2>
<p>Most of the cookies and storage above are strictly necessary: they keep you logged in, keep the site and payments secure, run the chat you opened, or remember something you chose or typed. We don't need to ask first for these. Visit statistics are allowed without asking first only because we tell you about them and you can turn them off above. If we ever add cookies that need your agreement, such as advertising cookies, we'll ask you first.</p>
<p>You can block or delete cookies and browser storage in your browser settings. The website will still work, but you won't be able to stay logged in or register to bid, and the security check may ask you to confirm you're not a bot.</p>
<p>Questions: email <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>, or call or <a href="https://wa.me/441218150208">WhatsApp</a> us on <a href="tel:+441218150208">0121 815 0208</a>. See also our <a href="/privacy">privacy notice</a>.</p>`,
};
// ---- end of generated wording ----

// Finds the parts of a legal page (crumbs, article with h1, lede, meta, prose; the "On this page" box). Indexes or null.
function piLegalFind(s) {
  const m = s.indexOf("<main");
  if (m === -1) return null;
  const a = s.indexOf('<div class="layout"><article>', m);
  if (a === -1) return null;
  const ae = s.indexOf("</article>", a);
  if (ae === -1) return null;
  const h1 = s.indexOf("<h1>", a), h1e = s.indexOf("</h1>", h1);
  if (h1 === -1 || h1e === -1 || h1e > ae) return null;
  const ps = s.indexOf('<div class="prose">', h1e);
  if (ps === -1 || ps > ae) return null;
  // The "</div>" that closes the prose itself (nested divs counted), so anything the article ever gets after the
  // prose is kept rather than cut out with it.
  const pe = piLegalClose(s, ps, ae);
  if (pe <= ps) return null;
  const r = { a, ae, h1: s.slice(h1 + 4, h1e), h1e: h1e + 5, ps, pso: ps + '<div class="prose">'.length, pe };
  const l = s.indexOf('<p class="lede">', h1e);
  if (l !== -1 && l < ps) { const le = s.indexOf("</p>", l); if (le !== -1 && le < ps) { r.l = l + '<p class="lede">'.length; r.le = le; } }
  const u = s.indexOf("<span>Updated ", h1e);
  if (u !== -1 && u < ps) { const ue = s.indexOf("</span>", u); if (ue !== -1 && ue < ps) { r.u = u + "<span>Updated ".length; r.ue = ue; } }
  const side = s.indexOf("</aside>", ae);
  const t = s.indexOf('<div class="box toc"><h3>On this page</h3>', ae);
  if (t !== -1 && side !== -1 && t < side) { const te = s.indexOf("</div>", t); if (te !== -1 && te < side) { r.t = t + '<div class="box toc"><h3>On this page</h3>'.length; r.te = te; } }
  return r;
}
// Index of the "</div>" that closes the <div> opening at `from`, counting nested divs; -1 if it is not before `end`.
function piLegalClose(s, from, end) {
  const re = /<div[\s>]|<\/div>/g;
  re.lastIndex = from;
  let d = 0, m;
  while ((m = re.exec(s)) !== null && m.index < end) {
    if (m[0] === "</div>") { d--; if (d === 0) return m.index; } else d++;
  }
  return -1;
}
// Applies [start, end, text] edits (non-overlapping) from the end backwards; at the same start, a replacement goes
// before an insertion so the inserted text is not cut.
function piLegalSplice(s, edits) {
  edits.sort((x, y) => y[0] - x[0] || y[1] - x[1]);
  for (const [i, j, t] of edits) s = s.slice(0, i) + t + s.slice(j);
  return s;
}
// Replaces the page's description (meta, og:description and the JSON-LD copy) in the head and JSON-LD scripts.
function piLegalDesc(s, desc) {
  if (!desc) return s;
  const he = s.indexOf("</head>");
  if (he === -1) return s;
  const mm = /<meta name="description" content="([^"]*)">/.exec(s.slice(0, he));
  if (!mm || mm[1] === desc || !mm[1]) return s;
  const old = mm[1];
  let head = s.slice(0, he).split('content="' + old + '"').join('content="' + desc + '"');
  let rest = s.slice(he);
  const fix = (x) => x.replace(/(<script type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (all, o, body, c) => o + body.split('"description":"' + old + '"').join('"description":"' + desc + '"') + c);
  head = fix(head); rest = fix(rest);
  return head + rest;
}

function piLegalPage(s, path, P, kind) {
  if (s.indexOf('<div class="prose" data-pi="1">') !== -1) return s;
  const f = piLegalFind(s);
  if (!f || f.h1.toLowerCase().indexOf(kind) === -1) { piCount("legal:miss:" + path, 1); return s; }
  // ICO registration number: printed only if the inner page already prints one (it does once the number is set there).
  let ico = "";
  const im = /registered with the Information Commission(?:er(?:'|&#39;|&#x27;|\u2019)s Office)?(?: \(the ICO\))?,? (?:registration )?(?:number|no\.?) ([A-Z0-9]{5,12})/i.exec(s.slice(f.pso, f.pe));
  if (im) ico = ", registration number " + im[1];
  let body = P.body.split("{{ICO_NUMBER}}").join(ico).split("{{UMAMI_RETENTION}}").join(PI_UMAMI_RETENTION).split("{{STATS_SWITCH}}").join(PI_STATS_SWITCH);
  const edits = [];
  if (f.l !== undefined) edits.push([f.l, f.le, P.lede]);
  else body = "<p>" + P.lede + "</p>\n" + body;
  if (f.u !== undefined) edits.push([f.u, f.ue, PI_UPDATED]);
  else edits.push([f.h1e, f.h1e, '\n<div class="meta"><span><b>Assured Estates Group Limited</b></span><span>Updated ' + PI_UPDATED + "</span></div>"]);
  if (body.indexOf("<ul>") !== -1) body += "\n" + PI_LEGAL_CSS;
  edits.push([f.ps, f.pe, '<div class="prose" data-pi="1">\n' + body + "\n"]);
  if (f.t !== undefined) edits.push([f.t, f.te, P.toc]);
  let out = piLegalSplice(s, edits);
  out = piLegalDesc(out, kind === "cookie" ? PI_COOKIES_DESC : PI_PRIVACY_DESC);
  piCount(kind === "cookie" ? "legal:cookies" : "legal:privacy", 1);
  return out;
}

function piLegalComplaints(s, path) {
  if (s.indexOf('data-pi="w16"') !== -1) return s;
  const f = piLegalFind(s);
  if (!f || f.h1.toLowerCase().indexOf("complaint") === -1) { piCount("legal:miss:" + path, 1); return s; }
  const prose = s.slice(f.pso, f.pe);
  // After the paragraph about the final response and the redress scheme; else before "Last updated"; else at the end.
  let at = -1;
  const k = prose.indexOf("Our final response will tell you");
  if (k !== -1) { const e = prose.indexOf("</p>", k); if (e !== -1) at = e + 4; }
  if (at === -1) { const lu = prose.indexOf("<p>Last updated"); if (lu !== -1) at = lu > 0 && prose[lu - 1] === "\n" ? lu - 1 : lu; }
  if (at === -1) at = prose.replace(/\s+$/, "").length;
  const edits = [[f.pso + at, f.pso + at, "\n" + PI_W16]];
  if (f.u !== undefined) edits.push([f.u, f.ue, PI_UPDATED]);
  const lu = prose.indexOf("<p>Last updated ");
  if (lu !== -1) { const le = prose.indexOf("</p>", lu); if (le !== -1) edits.push([f.pso + lu, f.pso + le + 4, "<p>Last updated " + PI_UPDATED + ".</p>"]); }
  piCount("legal:complaints", 1);
  return piLegalSplice(s, edits);
}

// /legal (Company information): its list of legal pages and their descriptions still fit the new notices. If the
// inner Worker prints a data protection line with the ICO's old name (it does once an ICO number is set there), use
// the name the new privacy notice uses.
function piLegalCompany(s, path) {
  const f = piLegalFind(s);
  if (!f) return s;
  const old = "registered with the Information Commissioner's Office";
  const part = s.slice(f.a, f.ae);
  if (part.indexOf(old) === -1) return s;
  const n = part.split(old).length - 1;
  piCount("legal:legal-page", n);
  return s.slice(0, f.a) + part.split(old).join("registered with the Information Commission (the ICO)") + s.slice(f.ae);
}

function piLegal(s, path, url) {
  if (!s || !path) return s;
  let p = path;
  if (p.length > 1 && p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
  if (p === "/privacy") return piLegalPage(s, p, PI_PRIVACY, "privacy");
  if (p === "/cookies") return piLegalPage(s, p, PI_COOKIES, "cookie");
  if (p === "/complaints") return piLegalComplaints(s, p);
  if (p === "/legal") return piLegalCompany(s, p);
  return s;
}
// ---- forms: privacy small print on forms (wording.md W1-W8, W20) ----
// Replaces the "never share" / "reply to you" / "contact you first" small print and the news tick box labels on the
// main Worker's forms with the approved wording. Only visible text changes: no field names, values, ids or behaviour.
// Every rule is an exact old text -> new text pair run through piRep, so the JSON copy of the page on bundler pages
// (/sell, /fees, /probate-property-auction, /lot-14-32-lode-lane-solihull, /property-auction-solihull) changes too.
// Each "old" text is cut so that piRep's escaped forms match that copy: it either has no "/" at all, only "</" (the
// copy writes those as <\u002F), or only other "/" with no "</" (the copy keeps href="/privacy" as it is).
// Counts: forms:W1 ... forms:W20, forms:link (the link words "Privacy notice" -> "privacy notice").
const PF_GF = "We use these details to contact you about your enquiry and never share them. <a href=";
// Words each rule's old text holds, the same in the page and in its JSON copy: a rule only runs if its word is there.
const PF_NS = "about your enquiry and never share them.", PF_IV = "We never share them.", PF_SE = "and we never share your details.",
  PF_PN = "Privacy notice", PF_EX = "Executors and solicitors welcome.", PF_RT = "reply to you", PF_HF = "Hear first",
  PF_CF = "contact you first", PF_ON = "occasional news";
// W7 buyer panel text (see the rule below and piFormsAsset).
const PF_PANEL = ["Create a free account to tell us what you are looking for. We will contact you first when a property matches, and you can change your details at any time.",
  "Create a free account to tell us what you&#39;re looking for. Our team will contact you about properties that fit, and you can change your details or ask us to stop at any time."];
// W8 tick box label (wording.md W8); reports-worker mlist.js WORDING["news-v3"] holds the same text.
const PF_W8_LABEL = "Also email me our monthly house price update for my area and occasional news (optional). Unsubscribe any time.";
const PF_RULES = [
  // W1, W2, W20: the enquiry form (gf-form) on most pages; which one it is shows in its button.
  ["forms:W1", ">Request my free valuation</button><small>" + PF_GF,
    ">Request my free valuation</button><small>We use these details to arrange your valuation and contact you about it. See our <a href=", PF_NS],
  ["forms:W20", ">Request my free appraisal</button><small>" + PF_GF,
    ">Request my free appraisal</button><small>We use these details to arrange your appraisal and contact you about it. See our <a href=", PF_NS],
  ["forms:W20", ">Register as a buyer</button><small>" + PF_GF,
    ">Register as a buyer</button><small>We use these details to contact you about homes that fit what you are looking for. See our <a href=", PF_NS],
  ["forms:W2", ">Keep me posted</button><small>" + PF_GF,
    ">Keep me posted</button><small>We use these details to tell you about our auctions and contact you about your enquiry. See our <a href=", PF_NS],
  // Any other button text (none seen live on 22 Dec 2026).
  ["forms:W20", "<small>" + PF_GF, "<small>We use these details to contact you about your enquiry. See our <a href=", PF_NS],
  // W3: /instant-valuation step 2.
  ["forms:W3", 'We use these details to show your estimate and to contact you about it, with no obligation. We never share them. <a href="/privacy">Privacy notice',
    'We use these details to show your estimate and contact you about it, with no obligation. See our <a href="/privacy">privacy notice', PF_IV],
  // The link words after "See our" (the gf-form lines above), lower case as in the approved wording.
  ["forms:link", 'See our <a href="/privacy">Privacy notice', 'See our <a href="/privacy">privacy notice', PF_PN],
  // W4: /sell (bundler page; the form had no privacy link).
  ["forms:W4", "No obligation, and we never share your details.</p>",
    'No obligation. We use your details to arrange your valuation. See our <a href="/privacy">privacy notice</a>.</p>', PF_SE],
  // W5: /probate-property-auction had no privacy line under the form: a new line under "Executors and solicitors welcome."
  ["forms:W5", 'line-height:1.5">Executors and solicitors welcome.</p>',
    'line-height:1.5">Executors and solicitors welcome.<br>We use your details to arrange your appraisal. See our <a href="/privacy">privacy notice</a>.</p>', PF_EX],
  // W6: /register seller tab.
  ["forms:W6", "We'll use your details to arrange your valuation and reply to you, as explained in our <a href=",
    "We'll use your details to arrange your valuation and call or WhatsApp you about it. See our <a href=", PF_RT],
  // W7: /register buyer tab label (no full stop, like the other two tab labels).
  ["forms:W7", "<span>Hear first about homes that match</span>", "<span>Tell us what you're looking for</span>", PF_HF],
  // W7: the buyer panel that the account script writes into /register (inline here; a /_po2/ file in browsers, see
  // piFormsAsset). It sets innerHTML from a JS string in single quotes, so the apostrophe is written &#39;.
  ["forms:W7", PF_PANEL[0], PF_PANEL[1], PF_CF],
  // W7: the buyer success message on /register (textContent, in double quotes). Approved wording word for word,
  // "Thanks." included (lead decision D1, 23 Dec 2026).
  ["forms:W7", "buyer:\"We'll be in touch within one working day, and we'll contact you first when a property matches what you're looking for.\"",
    "buyer:\"Thanks. Our team will contact you about properties that fit what you're looking for, and you can ask us to stop at any time.\"", PF_CF],
  // W7/W20: the buyer form under the panel (seen without JavaScript, and for a moment before the panel replaces it).
  // This and the auctions tab line below move "You can ask us to stop at any time." before the link, so their old
  // text holds both "/privacy" and "</a>": it would not match a JSON page copy, which is then left as it is. /register
  // is not a bundler page.
  ["forms:W7", "Register now and we'll contact you first when something suitable comes up.",
    "Register now and our team will contact you about properties that fit, and you can change your details or ask us to stop at any time.", PF_CF],
  ["forms:W7", 'We\'ll use your details to send you properties that match what you\'ve told us and to reply to you, as explained in our <a href="/privacy" target="_blank">privacy notice</a>. You can ask us to stop at any time.',
    'We\'ll use your details to contact you about properties that fit what you\'re looking for. You can ask us to stop at any time. See our <a href="/privacy" target="_blank">privacy notice</a>.', PF_RT],
  // W20 (W2 wording): /register auctions tab (also replaced by the account panel when JavaScript runs).
  ["forms:W20", 'We\'ll use your details to tell you when our auctions open and to reply to you, as explained in our <a href="/privacy" target="_blank">privacy notice</a>. You can ask us to stop at any time.',
    'We\'ll use your details to tell you about our auctions and contact you about your enquiry. You can ask us to stop at any time. See our <a href="/privacy" target="_blank">privacy notice</a>.', PF_RT],
  // W8: the news tick box on /register (all three tabs), /contact and /instruct. Label text only.
  ["forms:W8", ">Also email me occasional news, market updates and auction dates (optional)</label>",
    ">" + PF_W8_LABEL + "</label>", PF_ON],
  ["forms:W8", ">Also email me occasional news and market updates (optional)</label>",
    ">" + PF_W8_LABEL + "</label>", PF_ON],
];
// /register in browsers loads the account script from a /_po2/ file that browsers keep for a year. A changed query
// (&pi=1) makes them fetch it again, and piFormsAsset (wired by block.js) changes the panel text in that response.
const PF_PO2_JS = /(<script\b[^>]*?\bsrc=")(\/_po2\/[^"?]+\.js)(\?[^"]*)?"/g;
function piForms(s, path, url) {
  if (!s) return s;
  const has = {};
  for (const r of PF_RULES) {
    if (has[r[3]] === undefined) has[r[3]] = s.indexOf(r[3]) !== -1;
    if (has[r[3]]) s = piRep(s, r[1], r[2], r[0]);
  }
  if (path === "/register" || path === "/register/") {
    let n = 0;
    s = s.replace(PF_PO2_JS, (m, a, p, q) => {
      if (q && /[?&]pi=/.test(q.replace(/&amp;/g, "&"))) return m;
      n++;
      // the page may write "&" as "&amp;" in these addresses (it does since the Facts fix block added "&ff=")
      return a + p + (q ? q + (q.indexOf("&amp;") !== -1 ? "&amp;" : "&") + "pi=1" : "?pi=1") + '"';
    });
    piCount("forms:W7po2", n);
  }
  return s;
}
// W8 consent records (lead decision D4). The W8 boxes on /register (3 tabs), /contact and /instruct post
// marketing=yes to /register/submit. The monthly-email block (an earlier block of this script, function meSubmit) then
// adds the person to the monthly list with a signed call env.REPORTS.fetch(".../house-prices/ml/add") whose body is
// {ts, item, sig}: item.w is the wording id, "news-v1" (/register buyer and seller, /instruct) or "news-v2" (/contact,
// /register auctions tab). In reports-worker/src/mlist.js WORDING those ids name the OLD labels. meSubmit picks the id
// on the server from the referring page, so no page, inline script or /_po2/ file holds it and the HTML can't change
// it. Instead, for a POST to /register/submit sent from one of those three pages (all show the W8 label once the W8
// rules above have run), the inner Worker gets an env whose REPORTS binding swaps that id for PF_W8_ID (WORDING
// "news-v3" = the W8 label word for word) and signs the message again the same way meSubmit does (HMAC-SHA-256,
// key "fu1:" + PROPERTYDATA_KEY, text "ml|<ts>|<item>"). It only re-signs a message whose signature it has checked,
// keeps its ts and every other field. Anything else, or any failure, goes through exactly as it came. Count:
// forms:W8id. Off switch for this alone: PF_W8_ID_ON = false.
const PF_W8_ID_ON = true;
const PF_W8_ID = "news-v3";
const PF_W8_OLD = ["news-v1", "news-v2"];
const PF_W8_FROM = /^\/(?:register|contact|instruct)\/?$/;
function piFormsEnv(request, url, env) {
  if (!PF_W8_ID_ON || !env || typeof env !== "object" || request.method !== "POST" || url.pathname !== "/register/submit") return env;
  const real = env.REPORTS;
  if (!real || typeof real.fetch !== "function" || !env.PROPERTYDATA_KEY) return env;
  let ref = "";
  try { ref = new URL(request.headers.get("referer") || "").pathname; } catch (e) { ref = ""; }
  if (!PF_W8_FROM.test(ref)) return env;
  const reports = { fetch: (input, init) => piFormsW8Add(real, env.PROPERTYDATA_KEY, input, init) };
  return new Proxy(env, { get: (t, k) => (k === "REPORTS" ? reports : t[k]) });
}
async function piFormsW8Add(real, secret, input, init) {
  try {
    const u = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    if (u.pathname === "/house-prices/ml/add" && init && typeof init.body === "string" && String(init.method || "").toUpperCase() === "POST") {
      const b = JSON.parse(init.body);
      if (b && typeof b.item === "string" && typeof b.sig === "string" && Number.isFinite(b.ts)) {
        const te = new TextEncoder();
        const key = await crypto.subtle.importKey("raw", te.encode("fu1:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
        const sign = async (t) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, te.encode(t))))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        if ((await sign("ml|" + b.ts + "|" + b.item)) === b.sig) {
          const item = JSON.parse(b.item);
          if (item && PF_W8_OLD.indexOf(item.w) !== -1 && (item.src === "register" || item.src === "contact")) {
            item.w = PF_W8_ID;
            const text = JSON.stringify(item);
            const body = JSON.stringify({ ts: b.ts, item: text, sig: await sign("ml|" + b.ts + "|" + text) });
            piCount("forms:W8id", 1);
            return real.fetch(input, Object.assign({}, init, { body }));
          }
        }
      }
    }
  } catch (e) {}
  return real.fetch(input, init);
}
// For block.js: the text of a /_po2/*.js response (path = URL pathname). Changes the W7 buyer panel in the account
// script; returns the text unchanged for every other file.
function piFormsAsset(text, path) {
  if (!text || !/^\/_po2\/[^/]+\.js$/.test(path || "")) return text;
  if (text.indexOf(PF_PANEL[0]) === -1) return text;
  return piRep(text, PF_PANEL[0], PF_PANEL[1], "forms:W7");
}
// ---- chat: load the chat only when "Ask a question" is tapped, with a random ID ----
// cookies.md "Website chat" and privacy.md: "The chat software loads only when you tap "Ask a question"" and "a random
// ID stored on your device". The live loader (window.__aeChatJs) fetched the ElevenLabs widget from unpkg.com on the
// first tap, key press or scroll anywhere, or a few seconds after the page settled, and the widget then made its own
// ID with FingerprintJS when a chat started. This swaps every copy of that loader (raw page and the JSON page template
// of bundler pages) for one that:
//   - shows a stand-in orb, drawn in CSS from the real one, in the same place (it sits inside <elevenlabs-convai>
//     until the widget is defined, so every page rule for that element still applies to it: the lift above the
//     phone bottom bar on <=900px, hidden while the phone menu is open, z-index 2147483600, hidden when printing);
//   - shows the "Ask a question" bubble on hover and keyboard focus, and the once-per-tab tip on touch screens
//     (sessionStorage hxAsk), as the live /_po2 orb code did for the real orb (that code's bubble is hidden here so
//     there is only ever one; ours also serves the real orb once the chat has loaded);
//   - on a tap (or Enter/Space): stores a new random elevenlabs_convai_user_id (crypto.randomUUID; if the browser
//     won't keep it, the same ID goes on the element as user-id, so the widget never makes one with FingerprintJS), sets
//     default-expanded="true", loads the widget script once (window flags, never a second <script src>), keeps the
//     stand-in with a loading ring until the widget has drawn itself, then opens it the way a tap on the real orb
//     does (terms first, then the chat). If nothing has drawn after 10 seconds: "Chat couldn't load. Call or
//     WhatsApp us on 0121 815 0208."
// Rule counts: chat:loader (raw page copies), chat:loader-json (copies inside a bundler page's JSON template).
const PI_CHAT_CSS = "elevenlabs-convai:not(:defined){position:fixed;inset:0;pointer-events:none;z-index:1000}" +
  "html .ae-chat-ph{position:absolute;right:32px;bottom:32px;z-index:1;display:block;box-sizing:border-box;width:48px;height:48px;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:9999px;background:#fff;overflow:hidden;cursor:pointer;pointer-events:auto;-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent;box-shadow:none;transition:transform .2s cubic-bezier(.4,0,.2,1)}" +
  "html .ae-chat-ph.ae-out{position:fixed;z-index:2147483600}" +
  "html .ae-chat-ph::before{content:\"\";position:absolute;inset:0;border-radius:inherit;" +
  "background:radial-gradient(closest-side,rgba(255,255,255,0) 80%,rgba(255,255,255,.2) 93%,rgba(255,255,255,.32)),conic-gradient(#6b849d 0deg,#a6b5c4 10deg,#e6eaee 15deg,#fdfdfe 20deg,#b7c3cf 35deg,#b2bfcc 45deg,#506a83 65deg,#2a3845 85deg,#889db0 95deg,#f3f5f7 115deg,#f7f8f9 131deg,#0d1216 133deg,#040608 140deg,#445a6f 170deg,#030507 200deg,#030507 206deg,#aab7c4 208deg,#dae0e6 215deg,#b0becb 230deg,#4d667d 250deg,#030506 290deg,#06090b 320deg,#455b70 345deg,#6b849d 360deg);" +
  "animation:ae-chat-sway 22s ease-in-out infinite alternate}" +
  "html .ae-chat-ph:hover{transform:scale(1.05)}html .ae-chat-ph:active{transform:scale(.95)}" +
  "html .ae-chat-ph:focus-visible{outline:2px solid #1E2328;outline-offset:3px}" +
  "html .ae-chat-ph.ae-busy::after{content:\"\";position:absolute;inset:13px;border-radius:50%;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;box-shadow:0 0 0 14px rgba(30,35,40,.5);animation:ae-chat-spin .8s linear infinite}" +
  "@keyframes ae-chat-sway{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}@keyframes ae-chat-spin{to{transform:rotate(360deg)}}" +
  "@media (prefers-reduced-motion:reduce){html .ae-chat-ph::before{animation:none}html .ae-chat-ph{transition:none}}" +
  ".hx-askb{display:none!important}" +
  ".ae-chat-tip{position:fixed;z-index:2147483601;transform:translate(6px,-50%);background:#1E2328;color:#fff;font:600 14px/1 Inter,system-ui,sans-serif;padding:11px 14px;border-radius:2px;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s,transform .18s;box-shadow:0 6px 18px rgba(0,0,0,.18)}" +
  ".ae-chat-tip::after{content:\"\";position:absolute;right:-5px;top:50%;width:10px;height:10px;background:#1E2328;transform:translateY(-50%) rotate(45deg)}" +
  ".ae-chat-tip.on{opacity:1;transform:translate(0,-50%)}" +
  ".ae-chat-fail{position:fixed;z-index:2147483601;box-sizing:border-box;width:280px;max-width:calc(100vw - 32px);margin:0;padding:14px 40px 14px 16px;background:#fff;color:#1E2328;border:1px solid #DADDE1;border-radius:2px;box-shadow:0 6px 18px rgba(0,0,0,.14);font:400 14px/1.45 Inter,system-ui,sans-serif;text-align:left}" +
  ".ae-chat-fail p{margin:0;font:inherit;color:inherit}.ae-chat-fail a{color:#2F4558;font-weight:600;text-decoration:underline}" +
  ".ae-chat-fail .ae-chat-x{position:absolute;top:6px;right:6px;width:30px;height:30px;margin:0;padding:0;border:0;background:none;color:#5B636B;font:400 20px/30px Inter,system-ui,sans-serif;cursor:pointer}" +
  "@media (max-width:1199px){html:root:has(header details.ae-mm[open]) :is(.ae-chat-ph,.ae-chat-tip,.ae-chat-fail){visibility:hidden!important}}" +
  "@media print{.ae-chat-ph,.ae-chat-tip,.ae-chat-fail{display:none!important}}";

// The page script. Runs once per page (window.__aeChatJs, the live guard name); each copy that runs (a bundler page
// runs its template copy again after swapping the page in) calls window.__aeChatOn to put the stand-in into the
// <elevenlabs-convai> element of the document it is in. Listeners sit on document/window, which survive the swap.
const PI_CHAT_JS = "/*pi-chat*/(" + function () {
  var W = window, D = document;
  if (!W.__aeChatJs) {
    W.__aeChatJs = 1;
    var SRC = "https://unpkg.com/@elevenlabs/convai-widget-embed@0.30.0/dist/index.js", WAIT = 10000;
    var st = 0, t0 = 0, poll = 0, tipEl = null, tipT = 0, failEl = null, hinted = 0, uidAttr = "";
    var host = function () { return D.querySelector("elevenlabs-convai"); };
    var ph = function () { return D.querySelector(".ae-chat-ph"); };
    var uuid = function () {
      try { if (W.crypto && W.crypto.randomUUID) return W.crypto.randomUUID(); } catch (e) {}
      var b = new Uint8Array(16), i, h = "";
      try { W.crypto.getRandomValues(b); } catch (e) { for (i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256); }
      b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
      for (i = 0; i < 16; i++) { h += (b[i] + 256).toString(16).slice(1); if (i === 3 || i === 5 || i === 7 || i === 9) h += "-"; }
      return h;
    };
    var orb = function (sr) {
      var bs = sr ? sr.querySelectorAll("button") : [], i, c;
      for (i = 0; i < bs.length; i++) { c = bs[i].classList; if (c.contains("rounded-full") && c.contains("w-12")) return bs[i]; }
      for (i = 0; i < bs.length; i++) if (bs[i].getAttribute("aria-label") === "Ask a question") return bs[i];
      return null;
    };
    var tip = function (b, on) {
      if (!on) { if (tipEl) tipEl.classList.remove("on"); clearTimeout(tipT); return; }
      var r = b && b.getBoundingClientRect(); if (!r || !r.width) return;
      if (!tipEl || !tipEl.isConnected) { tipEl = D.createElement("div"); tipEl.className = "ae-chat-tip"; tipEl.setAttribute("aria-hidden", "true"); tipEl.textContent = "Ask a question"; D.body.appendChild(tipEl); }
      tipEl.style.top = Math.round(r.top + r.height / 2) + "px"; tipEl.style.right = Math.round(W.innerWidth - r.left + 12) + "px";
      tipEl.classList.add("on");
    };
    var setExp = function () { var e = D.querySelectorAll("elevenlabs-convai"), i; for (i = 0; i < e.length; i++) { e[i].setAttribute("default-expanded", "true"); if (uidAttr) e[i].setAttribute("user-id", uidAttr); } };
    var busy = function (b, on) { if (!b) return; b.classList.toggle("ae-busy", !!on); if (on) b.setAttribute("aria-busy", "true"); else b.removeAttribute("aria-busy"); };
    /* Once the widget is defined its element hides what is inside it, so the stand-in moves to <body>, fixed where it is. */
    var lift = function (b) {
      if (!b || b.parentNode === D.body) return;
      var r = b.getBoundingClientRect(), de = D.documentElement, f = D.activeElement === b;
      if (!r.width) return;
      b.style.right = Math.round(de.clientWidth - r.right) + "px"; b.style.bottom = Math.round(de.clientHeight - r.bottom) + "px";
      b.classList.add("ae-out"); D.body.appendChild(b);
      if (f) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    };
    var failBox = function (on) {
      if (!on) { if (failEl) { failEl.remove(); failEl = null; } return; }
      if (!failEl || !failEl.isConnected) {
        failEl = D.createElement("div"); failEl.className = "ae-chat-fail"; failEl.setAttribute("role", "status");
        failEl.innerHTML = "<p>Chat couldn't load. <a href=\"tel:+441218150208\">Call<\/a> or <a href=\"https://wa.me/441218150208\" target=\"_blank\" rel=\"noopener\">WhatsApp<\/a> us on 0121 815 0208.<\/p><button type=\"button\" class=\"ae-chat-x\" aria-label=\"Close\">\u00d7<\/button>";
        D.body.appendChild(failEl);
      }
      var b = ph(), de = D.documentElement, r = b && b.getBoundingClientRect();
      failEl.style.right = (r && r.width ? Math.max(8, Math.round(de.clientWidth - r.right)) : 32) + "px";
      failEl.style.bottom = (r && r.width ? Math.round(de.clientHeight - r.top + 12) : 92) + "px";
    };
    var fail = function () { st = 3; busy(ph(), 0); failBox(1); };
    var rendered = function () { var e = host(), sr = e && e.shadowRoot; return !!(sr && sr.querySelector("button")); };
    var wireReal = function () {
      var e = host(), sr = e && e.shadowRoot; if (!sr || sr.__aeTip) return; sr.__aeTip = 1;
      sr.addEventListener("mouseover", function (ev) { var b = orb(sr); if (b && ev.composedPath().indexOf(b) >= 0) tip(b, 1); });
      sr.addEventListener("mouseout", function (ev) { var b = orb(sr); if (!b || ev.composedPath().indexOf(b) >= 0) tip(null, 0); });
      sr.addEventListener("click", function () { tip(null, 0); });
    };
    var ready = function (late) {
      st = 2; clearInterval(poll); failBox(0);
      var a = D.activeElement, had = !!(a && a.classList && a.classList.contains("ae-chat-ph")), p = D.querySelectorAll(".ae-chat-ph"), i;
      for (i = 0; i < p.length; i++) p[i].remove();
      wireReal();
      if (late) return;
      var b = orb(host().shadowRoot);
      if (b) { if (had) { try { b.focus(); } catch (e) {} } b.click(); }
      else { try { D.dispatchEvent(new CustomEvent("elevenlabs-agent:expand", { detail: { action: "expand" } })); } catch (e) {} }
    };
    var check = function () {
      if (rendered()) return ready(st === 3); /* drawn after the "couldn't load" message: just show it, don't open it */
      if (st === 1 && Date.now() - t0 > WAIT) fail();
      if (Date.now() - t0 > 60000) clearInterval(poll);
    };
    var load = function () {
      if (W.__aeChatSrc || (W.customElements && W.customElements.get("elevenlabs-convai"))) return;
      W.__aeChatSrc = 1;
      var s = D.createElement("script"); s.src = SRC; s.async = true;
      s.onerror = function () { W.__aeChatSrc = 0; try { s.remove(); } catch (e) {} if (st === 1) fail(); };
      D.head.appendChild(s);
    };
    var open = function () {
      tip(null, 0);
      if (st === 1) { if (Date.now() - t0 > WAIT) fail(); return; }
      if (st === 2) return;
      failBox(0); st = 1; t0 = Date.now();
      var id = uuid(), kept = false;
      try { W.localStorage.setItem("elevenlabs_convai_user_id", id); kept = W.localStorage.getItem("elevenlabs_convai_user_id") === id; } catch (e) {}
      /* Storage full or blocked: the widget would make its own ID with FingerprintJS, so it gets ours as user-id. */
      if (!kept) uidAttr = id;
      setExp();
      var b = ph(); lift(b); busy(b, 1);
      load();
      clearInterval(poll); poll = setInterval(check, 150);
    };
    var hint = function () {
      if (hinted) return; hinted = 1;
      var touch = W.matchMedia && W.matchMedia("(hover:none)").matches, seen = false;
      try { seen = W.sessionStorage.getItem("hxAsk") === "1"; } catch (e) {}
      if (!touch || seen) return;
      setTimeout(function () { var b = ph(); if (!b || st) return; tip(b, 1); try { W.sessionStorage.setItem("hxAsk", "1"); } catch (e) {} tipT = setTimeout(function () { tip(null, 0); }, 4500); }, 1800);
    };
    D.addEventListener("click", function (ev) {
      var t = ev.target, b = t && t.closest ? t.closest(".ae-chat-ph,.ae-chat-x") : null; if (!b) return;
      ev.preventDefault();
      if (b.classList.contains("ae-chat-x")) failBox(0); else open();
    }, true);
    D.addEventListener("mouseover", function (ev) { var b = ev.target && ev.target.closest ? ev.target.closest(".ae-chat-ph") : null; if (b && st !== 1) tip(b, 1); });
    D.addEventListener("mouseout", function (ev) { var b = ev.target && ev.target.closest ? ev.target.closest(".ae-chat-ph") : null; if (b) tip(null, 0); });
    D.addEventListener("focusin", function (ev) { var b = ev.target; if (b && b.classList && b.classList.contains("ae-chat-ph") && st !== 1) { try { if (b.matches(":focus-visible")) tip(b, 1); } catch (e) {} } });
    D.addEventListener("focusout", function (ev) { var b = ev.target; if (b && b.classList && b.classList.contains("ae-chat-ph")) tip(null, 0); });
    W.addEventListener("scroll", function () { tip(null, 0); }, { passive: true });
    if (D.readyState === "complete") setTimeout(hint, 800); else W.addEventListener("load", function () { setTimeout(hint, 800); });
    W.__aeChatOn = function () {
      var e = host(); if (!e || !W.customElements) return; /* a browser without custom elements cannot run the chat anyway */
      if (st) setExp();
      if (st === 2 || ph() || (W.customElements && W.customElements.get("elevenlabs-convai"))) return;
      var b = D.createElement("button"); b.type = "button"; b.className = "ae-chat-ph"; b.setAttribute("aria-label", "Ask a question");
      e.appendChild(b);
      if (st === 1) { lift(b); busy(b, 1); }
    };
  }
  if (W.__aeChatOn) { try { W.__aeChatOn(); } catch (e) {} }
}.toString().replace(/\n\s+/g, "\n") + ")();"; // indentation dropped (no line comments or multi-line strings inside)

// The loader as it sits in the raw page, and as a string inside the bundler's JSON template (every "<" written as
// \u003C there, so no "</script" or "<!--" can end or confuse the template's own <script> element).
const PI_CHAT_HTML = '<style id="ae-chat-css">' + PI_CHAT_CSS + "</style><script>" + PI_CHAT_JS + "</script>";
const PI_CHAT_HTML_JSON = JSON.stringify(PI_CHAT_HTML).slice(1, -1).replace(/</g, "\\u003C");
// Any live loader copy: "<script>if(!window.__aeChatJs){window.__aeChatJs=1;" up to the first end of script, raw
// ("</script>") or JSON-escaped ("<\u002Fscript>" or "<\/script>"). The lazy match stops at whichever comes first,
// so a raw match never runs on into the template, and the terminator says which copy it is.
const PI_CHAT_RE = /<script>if\(!window\.__aeChatJs\)\{window\.__aeChatJs=1;([\s\S]*?)(<\/script>|<\\u002Fscript>|<\\\/script>)/g;
function piChat(s, path, url) {
  if (!s || s.indexOf("__aeChatJs") === -1) return s;
  let raw = 0, json = 0;
  const out = s.replace(PI_CHAT_RE, (all, body, end) => {
    if (body.length > 6000 || body.indexOf("convai-widget-embed") === -1) return all;
    if (end === "</script>") {
      if (body.indexOf('\\"') !== -1) return all; // an escaped copy without a recognised terminator: leave it
      raw++; return PI_CHAT_HTML;
    }
    json++; return PI_CHAT_HTML_JSON;
  });
  piCount("chat:loader", raw); piCount("chat:loader-json", json);
  return out;
}
// ---- stats: Umami without the part after "?" in web addresses ----
// cookies.md "Visit statistics" and privacy.md "Website use": the pages viewed "without anything after a "?" in the
// web address". Umami's tracker drops the query string from the page address and from the referrer of every page
// view and every umami.track() event when its script tag has data-exclude-search="true" (tracker source
// src/tracker/index.ts: excludeSearch = config('exclude-search') === 'true'; normalize() clears u.search for
// currentUrl and currentRef, and getPayload() uses them for page views and events alike). Visitors turn statistics
// off with localStorage "umami.disabled" (any non-empty value; the tracker checks it before every send). The cookie
// notice's switch that sets it belongs to the legal part.
// Every page has one tag, <script defer src="https://cloud.umami.is/script.js" data-website-id="...">; the rule adds
// the attribute (last, before ">") to any Umami script tag that lacks it, raw or inside a bundler page's JSON template. Count:
// stats:exclude-search.
const PI_STATS_RE = /(?:<|\\u003[Cc])script\b[^<>]*?cloud\.umami\.is(?:\/|\\\/|\\u002F)script\.js[^<>]*>/g;
function piStats(s, path, url) {
  if (!s || s.indexOf("cloud.umami.is") === -1) return s;
  let n = 0;
  const out = s.replace(PI_STATS_RE, (tag) => {
    if (tag.indexOf("data-exclude-search") !== -1) return tag;
    n++;
    const q = tag.indexOf('\\"') !== -1 ? '\\"' : '"';
    return tag.slice(0, -1).replace(/\s*\/$/, "") + " data-exclude-search=" + q + "true" + q + ">";
  });
  piCount("stats:exclude-search", n);
  return out;
}
// ---- google: fonts from our own site, no Google map pictures loading by themselves ----
// Makes true: cookies notice "Google Maps and Street View load only when you tap a map button, which says it loads
// Google Maps" (W21 note beside the map buttons) and the privacy notice listing Google only for maps you open.
// 1. Fonts: every link to fonts.googleapis.com / fonts.gstatic.com (stylesheet, preload + onload swap, noscript,
//    preconnect, dns-prefetch, @font-face url(), @import, Link response header) now points at our own
//    /fonts/ae/site.css, /fonts/ae/rs.css or /fonts/ae/<file>.woff2, or is removed. Same font files as Google sends
//    Chrome, latin and latin-ext only, same weights, unicode-range and font-display: swap, so the look does not change:
//    site.css = Gilda Display 400 v20 + Inter 300-700 v21 (the site's fonts until the Restyle block of 23 Dec 2026, and
//    the address other Workers' pages use); rs.css = DM Sans 300-700 v17 + Fraunces 300-600 v40 (variable, with the
//    opsz axis; the Restyle block's fonts, which its own style also declares under the names Inter and Gilda Display);
//    Montserrat v31 for the old header style that still names it.
//    Files that page text uses (latin) are embedded below; the latin-ext and Montserrat files (no page uses them
//    today) are fetched by the Worker from our repository at PI_FONT_SHA (or, while that is empty, from Google's own
//    address, server to server, so no visitor ever contacts Google) and kept in Cloudflare's cache.
// 2. /_po2/ stylesheets (browser variant) that carry @font-face rules with Google addresses (the Restyle style, the
//    header logo style) are rewritten when served. Browsers keep a /_po2/ file for a year, and those parts get new
//    names whenever their blocks change, so the page asks for every /_po2/ stylesheet with "pig=1" added.
// 3. Sold pages: the Google Static Maps picture is replaced by a plain placeholder drawn on the page; "Open map" /
//    "Street View" still load Google's map when tapped, with the note "Loads Google Maps, which may set cookies."
//    The town/area map bands get the same note under "Show map".
const PI_G_FONT_V = "1"; // bump if site.css or its files change (pages ask for /fonts/ae/site.css?v=<this>)
const PI_G_RS_V = "1"; // the same for rs.css (DM Sans + Fraunces)
const PI_FONT_SHA = "dc95070e2fdbef5702e578c2d9106debff7fcc59"; // commit of github.com/assuredestates/assured-news that holds site-assets/fonts/ (lead fills)
const PI_G_REPO = "https://raw.githubusercontent.com/assuredestates/assured-news/";
const PI_G_CSS = "/fonts/ae/site.css?v=" + PI_G_FONT_V;
const PI_G_CSS_RS = "/fonts/ae/rs.css?v=" + PI_G_RS_V;
const PI_G_NOTE = "Loads Google Maps, which may set cookies.";
const PI_G_RANGE = {
  "latin-ext": "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
  latin: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
};
// name -> g: Google's address (fonts.gstatic.com/s/<g>.woff2), sha: SHA-256 of the file, b64: the file itself when embedded.
// Fonts: SIL Open Font License 1.1 (licence texts in site-assets/fonts/ of the repository).
const PI_G_FONTS = {
  "gilda-display-v20-latin-ext.woff2": { g: "gildadisplay/v20/t5tmIRoYMoaYG0WEOh7HwMeR3TDPr7GEch8jrg", sha: "e271ff77b2e862a1dcaed2ab32462bb46e99cac8c517fbe06e02ab52d334ef09", b64: "" },
  "gilda-display-v20-latin.woff2": { g: "gildadisplay/v20/t5tmIRoYMoaYG0WEOh7HwMeR3T7Pr7GEch8", sha: "f65c1ccd9034f577bd966befb45920532ef59507d21e6e652e551a16b3455ac2", b64: "" },
  "inter-v21-latin-ext.woff2": { g: "inter/v21/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa25L7W0Q5n-wU", sha: "67278d9f80ca49fbd23c1be15a0e541eb8fd4480ef4b48a4594ee48cf181039b", b64: "" },
  "inter-v21-latin.woff2": { g: "inter/v21/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw", sha: "b7d69bafd0704aab5f420a560e89d7d1d9794670d298c0f9c643313cc15fbe38", b64: "" },
  "montserrat-v31-latin-ext.woff2": { g: "montserrat/v31/JTUSjIg1_i6t8kCHKm459WdhyyTh89ZNpQ", sha: "920711de9ae96c18970fa4faca73cd302b93ac5ed57ebeb6bfec2ddeff930082", b64: "" },
  "montserrat-v31-latin.woff2": { g: "montserrat/v31/JTUSjIg1_i6t8kCHKm459WlhyyTh89Y", sha: "6438d7b8ea9c7c3992d5e2fd2afdb1ff948570a3ef0bedae76247b51632960ba", b64: "" },
  "dm-sans-v17-latin-ext.woff2": { g: "dmsans/v17/rP2Hp2ywxg089UriCZ2IHTWEBlwu8Q", sha: "0d0609aee778d21b40bda1d27b7e6b5b3cb1a3e96b90b8831c681aca097c2219", b64: "" },
  "dm-sans-v17-latin.woff2": { g: "dmsans/v17/rP2Hp2ywxg089UriCZOIHTWEBlw", sha: "aa530716b0d351866af7dbfa3eee4120fb36f2d071baff8c234185141865c7ff", b64: "" },
  "fraunces-v40-latin-ext.woff2": { g: "fraunces/v40/6NU78FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0KxCFTeP2Xz5fU8w", sha: "5a2abd49b2fa1aa3bf5453983e30635f1da81a91f62b0ab1011bd8cef4b662ce", b64: "" },
  "fraunces-v40-latin.woff2": { g: "fraunces/v40/6NU78FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0KxC9TeP2Xz5c", sha: "a13be4a478091af9a71cf3dbeef2c8e94ef1f7a4e26cea745eb1cb9114faae98", b64: "" },
};
const PI_G_BYG = {};
for (const k of Object.keys(PI_G_FONTS)) PI_G_BYG[PI_G_FONTS[k].g] = k;
// The same faces Google's stylesheets give Chrome, latin-ext and latin only, in Google's order:
// site.css: family=Gilda+Display&family=Inter:wght@300;400;500;600;700&display=swap
// rs.css:   family=Fraunces:opsz,wght@9..144,300..600&family=DM+Sans:opsz,wght@9..40,300..700&display=swap
function piGoogleSiteCss(name) {
  const face = (fam, w, sub, file) => "/* " + sub + " */\n@font-face {\n  font-family: '" + fam + "';\n  font-style: normal;\n  font-weight: " + w +
    ";\n  font-display: swap;\n  src: url(/fonts/ae/" + file + ") format('woff2');\n  unicode-range: " + PI_G_RANGE[sub] + ";\n}\n";
  let s;
  if (name === "rs.css") {
    s = "/* Assured Estates: DM Sans and Fraunces, served from our own site (SIL Open Font License 1.1). */\n";
    for (const sub of ["latin-ext", "latin"]) s += face("DM Sans", "300 700", sub, "dm-sans-v17-" + sub + ".woff2");
    for (const sub of ["latin-ext", "latin"]) s += face("Fraunces", "300 600", sub, "fraunces-v40-" + sub + ".woff2");
    return s;
  }
  s = "/* Assured Estates: Gilda Display and Inter, served from our own site (SIL Open Font License 1.1). */\n";
  for (const sub of ["latin-ext", "latin"]) s += face("Gilda Display", 400, sub, "gilda-display-v20-" + sub + ".woff2");
  for (const w of [300, 400, 500, 600, 700]) for (const sub of ["latin-ext", "latin"]) s += face("Inter", w, sub, "inter-v21-" + sub + ".woff2");
  return s;
}
const PI_G_SL = String.raw`(?:\/|\\\/|\\u002F)`;
const PI_G_GSTATIC = new RegExp(String.raw`(?:https?:)?${PI_G_SL}${PI_G_SL}fonts\.gstatic\.com${PI_G_SL}s${PI_G_SL}([a-z0-9]+)${PI_G_SL}(v\d+)${PI_G_SL}([A-Za-z0-9_-]+)\.woff2`, "g");
const PI_G_IMPORT = new RegExp(String.raw`@import\s+(?:url\(\s*)?(\\?["']?)(?:https?:)?${PI_G_SL}${PI_G_SL}fonts\.googleapis\.com${PI_G_SL}css2?\?([^"'\\)\s]*)\1\s*\)?`, "gi");
const PI_G_PO2RE = new RegExp(String.raw`(${PI_G_SL}_po2${PI_G_SL})([A-Za-z0-9._~-]+\.css)(\?[^"'\\\s<>)]*)?`, "g");
const PI_G_STATICMAP = new RegExp(String.raw`<img\b[^<>]*?\bsrc=\\?["'](?:https?:)?${PI_G_SL}${PI_G_SL}maps\.googleapis\.com${PI_G_SL}maps${PI_G_SL}api${PI_G_SL}staticmap[^<>]*>`, "gi");
// Families a Google Fonts stylesheet address asks for (css and css2 forms), or null if it isn't one.
function piGoogleFamilies(u) {
  const q = u.replace(/&amp;/g, "&").split("?")[1];
  if (q === undefined) return null;
  const fams = [];
  for (const kv of q.split("&")) {
    if (kv.indexOf("family=") !== 0) continue;
    for (const f of kv.slice(7).split("|")) { let n = f.split(":")[0].replace(/\+/g, " "); try { n = decodeURIComponent(n); } catch (e) {} if (n) fams.push(n); }
  }
  return fams;
}
// Our stylesheet for the families a Google address asks for, or null if we don't serve them all in one sheet.
const PI_G_SHEETS = [[PI_G_CSS, ["Inter", "Gilda Display"]], [PI_G_CSS_RS, ["DM Sans", "Fraunces"]]];
function piGoogleOurs(fams) {
  if (!fams || !fams.length) return null;
  for (const [css, has] of PI_G_SHEETS) if (fams.every((f) => has.indexOf(f) !== -1)) return css;
  return null;
}
// Rewrites Google font addresses inside CSS text (inline <style>, /_po2/ files, the JSON page copy).
function piGoogleCssText(s) {
  if (!s || (s.indexOf("fonts.gstatic.com") === -1 && s.indexOf("fonts.googleapis.com") === -1)) return s;
  s = s.replace(PI_G_GSTATIC, (m, fam, ver, id) => {
    const file = PI_G_BYG[fam + "/" + ver + "/" + id];
    if (!file) { piCount("google.unknown.gstatic", 1); return m; }
    piCount("google.font.url", 1);
    const sl = m.indexOf("\\u002F") !== -1 ? "\\u002F" : m.indexOf("\\/") !== -1 ? "\\/" : "/";
    return sl + "fonts" + sl + "ae" + sl + file;
  });
  s = s.replace(PI_G_IMPORT, (m, q, query) => {
    const css = piGoogleOurs(piGoogleFamilies("?" + query));
    if (!css) { piCount("google.unknown.import", 1); return m; }
    piCount("google.font.import", 1);
    return "@import url(" + q + css + q + ")";
  });
  return s;
}
// Adds pig=1 to every /_po2/ stylesheet address (HTML and Link header), so browsers fetch the rewritten copy once
// instead of keeping one with Google addresses for a year. Every part counts, not only those that hold Google
// addresses today: their names change whenever the blocks that make them change (the Restyle and header styles did
// on 23 Dec 2026), and a name seen before our deploy may already sit in a browser's cache.
function piGooglePo2Bust(s) {
  if (!s || s.indexOf("_po2") === -1) return s;
  return s.replace(PI_G_PO2RE, (m, pre, name, q) => {
    if (q && /[?&]pig=1(?:&|$)/.test(q.replace(/&amp;/g, "&"))) return m;
    piCount("google.po2.bust", 1);
    return pre + name + (q ? q + (q.length > 1 ? (q.indexOf("&amp;") !== -1 ? "&amp;" : "&") : "") : "?") + "pig=1";
  });
}
function piGoogleLinks(s) {
  return s.replace(/<link\b[^<>]*>/gi, (tag) => {
    if (tag.indexOf("fonts.googleapis.com") === -1 && tag.indexOf("fonts.gstatic.com") === -1) return tag;
    if (/\brel=\\?["']?\s*(?:preconnect|dns-prefetch)\b/i.test(tag)) { piCount("google.link.preconnect", 1); return ""; }
    const href = new RegExp(String.raw`(\bhref=\\?["']?)((?:https?:)?${PI_G_SL}${PI_G_SL}fonts\.(?:googleapis|gstatic)\.com[^"'\\\s>]*)`, "i").exec(tag);
    if (!href) { piCount("google.unknown.link", 1); return tag; }
    if (href[2].indexOf("fonts.googleapis.com") !== -1) {
      const css = piGoogleOurs(piGoogleFamilies(href[2]));
      if (!css) { piCount("google.unknown.link", 1); return tag; }
      piCount("google.link.css", 1);
      return tag.slice(0, href.index) + href[1] + css + tag.slice(href.index + href[0].length);
    }
    // a font file on fonts.gstatic.com (e.g. a font preload): ours if we have it, otherwise drop the hint
    const t2 = piGoogleCssText(tag);
    if (t2.indexOf("fonts.gstatic.com") === -1) return t2;
    if (/\brel=\\?["']?\s*preload\b/i.test(tag)) { piCount("google.link.fontpreload", 1); return ""; }
    piCount("google.unknown.link", 1);
    return tag;
  });
}
const PI_G_STYLE = '<style id="pi-g-css">.rs-mapx .pi-map-ph{background-color:#E9ECEF;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'%232F4558\' fill-opacity=\'.6\' d=\'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z\'/%3E%3C/svg%3E"),linear-gradient(rgba(255,255,255,.75) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.75) 1px,transparent 1px);background-repeat:no-repeat,repeat,repeat;background-position:50% 50%,0 0,0 0;background-position:50% max(50%,133px),0 0,0 0;background-size:34px 34px,40px 40px,40px 40px}' +
  // pin and ring sit below the buttons and note (note ends 87 px from the top): centre at max(50%, 150 px); smaller
  // ring at <=374 px wide, none at <=340 px (the note wraps there); old browsers without max() keep 50%
  "html .rs-mapx .rs-map-img.pi-map-ph+.rs-map-ring{top:50%;top:max(50%,150px)}" +
  ".rs-mapx .rs-map-btns .pi-gm-note{flex:0 0 100%;display:block;margin:0;line-height:0}" +
  ".rs-mapx .rs-map-btns .pi-gm-note>span{display:inline-block;max-width:100%;padding:4px 8px;background:rgba(255,255,255,.92);color:#56606A;font:400 12px/1.4 var(--sans,Inter,system-ui,sans-serif)}" +
  ".rs-mapx.rs-map-on .pi-gm-note{display:none}" +
  "@media (max-width:374px){.rs-mapx .pi-map-ph{background-position:50% max(50%,118px),0 0,0 0}html .rs-mapx .rs-map-img.pi-map-ph+.rs-map-ring{top:max(50%,135px);width:80px;height:80px;margin:-40px 0 0 -40px}}" +
  "@media (max-width:340px){.rs-mapx .pi-map-ph{background-position:50% max(50%,113px),0 0,0 0}html .rs-mapx .rs-map-img.pi-map-ph+.rs-map-ring{display:none}}</style>";
// Sold-page map boxes: Google's picture -> plain placeholder; W21 note in every map box served by this Worker.
function piGoogleMaps(s) {
  let style = false;
  if (s.indexOf("maps.googleapis.com") !== -1) {
    s = s.replace(PI_G_STATICMAP, (tag) => {
      const q = tag.indexOf('\\"') !== -1 ? '\\"' : '"';
      const c = /\bclass=\\?["']([^"'\\]*)/.exec(tag);
      piCount("google.map.static", 1);
      style = true;
      return "<span class=" + q + ((c ? c[1] + " " : "") + "pi-map-ph").trim() + q + " aria-hidden=" + q + "true" + q + (q === '"' ? "></span>" : "><\\u002Fspan>");
    });
  }
  if (s.indexOf('<p class="rs-map-small">The map comes from Google and loads only when you ask for it.</p>') !== -1) {
    s = piRep(s, '<p class="rs-map-small">The map comes from Google and loads only when you ask for it.</p>', '<p class="rs-map-small">' + PI_G_NOTE + "</p>", "google.map.note-band");
  }
  if (s.indexOf("rs-map-btns") !== -1) {
    // every map box (sold pages: "rs-map rs-mapx", town/area bands: "rs-map"), also in the JSON page copy (\" quotes)
    const re = /<div class=(\\?")rs-map( rs-mapx)?\1[^<>]*\bdata-(?:map|sv)=/g;
    const at = []; let m;
    while ((m = re.exec(s))) at.push([m.index, m[1], !!m[2]]);
    for (let i = at.length - 1; i >= 0; i--) {
      const [start, q, x] = at[i];
      const b = s.indexOf("<div class=" + q + "rs-map-btns" + q + ">", start);
      if (b === -1 || (i + 1 < at.length && b > at[i + 1][0])) continue;
      const ends = ["</div>", "<\\/div>", "<\\u002Fdiv>"].map((t) => [s.indexOf(t, b), t]).filter((a) => a[0] !== -1).sort((a, c) => a[0] - c[0]);
      if (!ends.length) continue;
      const [e, close] = ends[0];
      if (x) {
        if (s.slice(b, e).indexOf("pi-gm-note") !== -1) continue;
        const sc = q === '"' ? "</span>" : "<\\u002Fspan>";
        s = s.slice(0, e) + "<span class=" + q + "pi-gm-note" + q + "><span>" + PI_G_NOTE + sc + sc + s.slice(e);
        piCount("google.map.note", 1);
        style = true;
      } else {
        const after = e + close.length;
        if (s.slice(after, after + 160).indexOf(PI_G_NOTE) !== -1) continue;
        s = s.slice(0, after) + "<p class=" + q + "rs-map-small" + q + ">" + PI_G_NOTE + (q === '"' ? "</p>" : "<\\u002Fp>") + s.slice(after);
        piCount("google.map.note-band", 1);
      }
    }
  }
  if ((style || s.indexOf("pi-map-ph") !== -1 || s.indexOf("pi-gm-note") !== -1) && s.indexOf('id="pi-g-css"') === -1) {
    const h = s.indexOf("</head>");
    if (h !== -1) { s = s.slice(0, h) + PI_G_STYLE + s.slice(h); piCount("google.style", 1); }
  }
  return s;
}
function piGoogle(s, path, url) {
  if (!s) return s;
  if (s.indexOf("fonts.googleapis.com") !== -1 || s.indexOf("fonts.gstatic.com") !== -1) {
    s = piGoogleLinks(s);
    s = piGoogleCssText(s);
  }
  s = piGooglePo2Bust(s);
  if (s.indexOf("rs-map") !== -1 || s.indexOf("maps.googleapis.com") !== -1) s = piGoogleMaps(s);
  const left = (s.match(/fonts\.googleapis\.com|fonts\.gstatic\.com|maps\.googleapis\.com/g) || []).length;
  if (left) piCount("google.left", left);
  return s;
}
// Link response header: drops fonts.googleapis.com / fonts.gstatic.com entries (Cloudflare turns them into 103 Early
// Hints, which open a connection to Google), keeps the rest, and gives the /_po2/ preloads the same address as the page.
function piGoogleLinkSplit(v) {
  const out = []; let cur = "", lt = false, qt = false;
  for (let i = 0; i < v.length; i++) {
    const c = v[i];
    if (qt) { cur += c; if (c === "\\" && i + 1 < v.length) { cur += v[++i]; } else if (c === '"') qt = false; continue; }
    if (c === '"') qt = true; else if (c === "<") lt = true; else if (c === ">") lt = false;
    if (c === "," && !lt) { if (cur.trim()) out.push(cur.trim()); cur = ""; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function piGoogleHeaders(h) {
  const v = h && h.get("link");
  if (!v || (v.indexOf("fonts.g") === -1 && v.indexOf("_po2") === -1)) return h;
  const parts = piGoogleLinkSplit(v);
  const keep = [];
  for (const p of parts) {
    const u = /^<\s*([^>]*)>/.exec(p);
    if (u && /^(?:https?:)?\/\/fonts\.(?:googleapis|gstatic)\.com(?:[/:?#]|$)/i.test(u[1].trim())) { piCount("google.header.drop", 1); continue; }
    keep.push(piGooglePo2Bust(p));
  }
  const nv = keep.join(", ");
  if (nv === v) return h;
  if (keep.length) h.set("link", nv); else h.delete("link");
  return h;
}
// ---- /fonts/ae/* and /_po2/*.css ----
const PI_G_MEM = new Map();
function piGoogleB64(b) { const t = atob(b); const a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; }
async function piGoogleSha(a) { const d = new Uint8Array(await crypto.subtle.digest("SHA-256", a)); let x = ""; for (const c of d) x += (c < 16 ? "0" : "") + c.toString(16); return x; }
async function piGoogleFontBytes(name, f, url, ctx) {
  if (PI_G_MEM.has(name)) return PI_G_MEM.get(name);
  let b = null;
  if (f.b64) b = piGoogleB64(f.b64);
  else {
    const cache = typeof caches !== "undefined" && caches && caches.default ? caches.default : null;
    const key = new Request(url.origin + "/fonts/ae/" + name + "?pi-src=" + f.sha.slice(0, 16));
    if (cache) { try { const hit = await cache.match(key); if (hit) { const x = new Uint8Array(await hit.arrayBuffer()); if (x.length) b = x; } } catch (e) {} }
    if (!b) {
      const srcs = [];
      if (PI_FONT_SHA) srcs.push(PI_G_REPO + PI_FONT_SHA + "/site-assets/fonts/" + name);
      srcs.push("https://fonts.gstatic.com/s/" + f.g + ".woff2");
      for (const src of srcs) {
        try {
          const r = await fetch(src, { cf: { cacheEverything: true, cacheTtl: 31536000 } });
          if (!r.ok) continue;
          const x = new Uint8Array(await r.arrayBuffer());
          if ((await piGoogleSha(x)) === f.sha) { b = x; break; }
        } catch (e) {}
      }
      if (b && cache) {
        try {
          const put = cache.put(key, new Response(b, { headers: { "content-type": "font/woff2", "cache-control": "public, max-age=31536000, immutable" } }));
          if (ctx && ctx.waitUntil) ctx.waitUntil(put.catch(() => {})); else await put;
        } catch (e) {}
      }
    }
  }
  if (b) PI_G_MEM.set(name, b);
  return b;
}
async function piGoogleRoute(request, url, env, ctx) {
  const p = url.pathname;
  const head = request.method === "HEAD";
  if (p.indexOf("/fonts/ae/") === 0) {
    const name = p.slice(10);
    const base = { "access-control-allow-origin": "*", "x-content-type-options": "nosniff" };
    if (name === "site.css" || name === "rs.css") {
      const pinned = url.searchParams.get("v") === (name === "rs.css" ? PI_G_RS_V : PI_G_FONT_V);
      return new Response(head ? null : piGoogleSiteCss(name), { headers: { ...base, "content-type": "text/css; charset=utf-8", "cache-control": pinned ? "public, max-age=31536000, immutable" : "public, max-age=3600" } });
    }
    const f = Object.prototype.hasOwnProperty.call(PI_G_FONTS, name) ? PI_G_FONTS[name] : null;
    if (!f) return new Response(head ? null : "Not found", { status: 404, headers: { ...base, "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=300" } });
    const b = await piGoogleFontBytes(name, f, url, ctx);
    if (!b) return new Response(head ? null : "Font unavailable", { status: 503, headers: { ...base, "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "retry-after": "60" } });
    return new Response(head ? null : b, { headers: { ...base, "content-type": "font/woff2", "content-length": String(b.length), "cache-control": "public, max-age=31536000, immutable" } });
  }
  if (p.indexOf("/_po2/") === 0 && /\.css$/.test(p) && typeof PI_INNER !== "undefined" && PI_INNER && typeof PI_INNER.fetch === "function") {
    let req = request;
    if (url.searchParams.has("pig")) { const u = new URL(url.toString()); u.searchParams.delete("pig"); req = new Request(u.toString(), request); }
    const res = await PI_INNER.fetch(req, env, ctx);
    if (!res || res.status !== 200 || head || !res.body || res.headers.get("content-encoding")) return res;
    if ((res.headers.get("content-type") || "").indexOf("text/css") === -1) return res;
    const text = await res.text();
    const out = piGoogleCssText(text);
    const hd = new Headers(res.headers);
    if (out !== text) { hd.delete("content-length"); hd.delete("etag"); }
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  }
  return null;
}
function piHtml(html, path, url) {
  if (!html) return html;
  let s = html;
  if (PI_PARTS.legal) { try { s = piLegal(s, path, url); } catch (e) {} }
  if (PI_PARTS.forms) { try { s = piForms(s, path, url); } catch (e) {} }
  if (PI_PARTS.chat) { try { s = piChat(s, path, url); } catch (e) {} }
  if (PI_PARTS.stats) { try { s = piStats(s, path, url); } catch (e) {} }
  if (PI_PARTS.google) { try { s = piGoogle(s, path, url); } catch (e) {} }
  return s;
}
async function piRoute(request, url, env, ctx) {
  if (PI_PARTS.google) { const r = await piGoogleRoute(request, url, env, ctx); if (r) return r; }
  return null;
}
function piHeaders(h) {
  if (PI_PARTS.google) { try { piGoogleHeaders(h); } catch (e) {} }
  return h;
}
// /_po2/*.js files (browser variant; served immutable for a year): the forms part changes the W7 buyer panel text in
// the account script (piFormsAsset; /register asks for these files with "pi=1", so browsers fetch the changed copy).
// GET 200 only; any other file, or any failure, goes out exactly as it came.
async function piAsset(request, url, res) {
  if (!PI_PARTS.forms || request.method !== "GET" || res.status !== 200 || !res.body || res.headers.get("content-encoding")) return res;
  const p = url.pathname;
  if (p.indexOf("/_po2/") !== 0 || !/\.js$/.test(p) || (res.headers.get("content-type") || "").indexOf("javascript") === -1) return res;
  let text = null, out = null;
  try { text = await res.clone().text(); out = piFormsAsset(text, p); } catch (e) { return res; }
  if (typeof out !== "string" || out === text) return res;
  const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
  return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
}
async function piFetch(request, env, ctx, inner) {
  if (!PI_ON) return inner.fetch(request, env, ctx);
  let url = null;
  try { url = new URL(request.url); } catch (e) { return inner.fetch(request, env, ctx); }
  if (request.method === "GET" || request.method === "HEAD") {
    try { const own = await piRoute(request, url, env, ctx); if (own) return own; } catch (e) {}
  }
  // POST /register/submit from a page with the W8 tick box: the monthly list record names the W8 wording (forms part,
  // piFormsEnv; the request itself goes through untouched).
  let ienv = env;
  if (PI_PARTS.forms && request.method === "POST") { try { ienv = piFormsEnv(request, url, env); } catch (e) { ienv = env; } }
  const res = await inner.fetch(request, ienv, ctx);
  try {
    if (!res || (request.method !== "GET" && request.method !== "HEAD")) return res;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return await piAsset(request, url, res);
    const hd = piHeaders(new Headers(res.headers));
    if (request.method === "HEAD" || (res.status !== 200 && res.status !== 404) || res.headers.get("content-encoding") || !res.body) {
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: hd });
    }
    let text = null;
    try {
      text = await res.text();
      const out = piHtml(text, url.pathname, url);
      if (out !== text) { hd.delete("content-length"); hd.delete("etag"); }
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) {
      return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res;
    }
  } catch (e) { return res; }
}
export default Object.assign({}, PI_INNER, { fetch(request, env, ctx) { return piFetch(request, env, ctx, PI_INNER); } });
// ---------- end of Privacy and cookie fixes ----------
