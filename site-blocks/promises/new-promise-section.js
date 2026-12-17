// ---- /our-promise: twelve commitments to every seller (updated 17 December 2026, thread "Add our promises to sellers on website") ----
// Each one answers a common complaint about agents, in our own words. Nothing here names or criticises another firm.
// Facts behind them: /fees, /sell, /instruct and the homepage (accompanied viewings, buyer checks, weekly chasing,
// Friday updates, hours Monday to Saturday 8am to 6pm, £50 + VAT buyer ID checks per purchase, drone footage quoted on request).
const BJ_PROMISE_GROUPS = [
["Before you sign", [
["An honest valuation, in writing", `We will never quote a high price just to win your instruction. Within one working day of our visit you get our valuation in writing, with the sold prices near you that it is based on, for both the open market and auction, and our honest view of which suits your property. If we ever suggest changing your asking price, we show you the evidence first.`],
["Every fee is published", `Our fees are on our <a href="/fees">fees page</a>, with worked examples. If a cost is not on that page, we do not charge it. The only exception is an optional extra you ask for, such as drone footage, and we always give you the price first. Your buyer pays us no fee either. The only charge to a buyer is £50 + VAT (£60) per purchase for the identity checks the law requires.`],
["Nothing up front, and no sale, no fee", `No charge to instruct us, and none for photos, the floor plan or marketing. Our fee is paid from the sale money on completion. If we do not sell your property, you do not pay us.`],
["No tie-in", `You can change agent, move to auction or withdraw at any time. There is no notice period and no charge for leaving.`],
]],
["While your home is on the market", [
["Professional photos and a floor plan", `Every home gets professional photographs, a floor plan and a description written for that home, not copied from a template. You see the listing and approve it before it goes live.`],
["Honest feedback after every viewing", `We accompany every viewing. Within one working day you hear what the buyer thought, good or bad. If a buyer will not say, we tell you that too.`],
["An update every Friday", `You hear from us every Friday until your sale completes, whether or not there is news.`],
]],
["Whenever you need us", [
["One named person", `The same person looks after your sale from the valuation to completion.`],
["A real person, the same day", `Call us, email us or message us on ${BJ_WA} between 8am and 6pm, Monday to Saturday, and a person replies the same day. Get in touch in the evening or on a Sunday and we reply the next morning we are open.`],
]],
["From offer to completion", [
["Every offer passed on, with the buyer checked", `We tell you about every offer as soon as we receive it. Before you decide, we check the buyer's position: proof of their deposit or cash, a mortgage agreement in principle, and whether they have a home to sell first. The decision is always yours.`],
["We chase your sale to completion", `Once you accept an offer, we chase both solicitors, the buyer and the rest of the chain every week. Your Friday update says what has been done and what comes next, and if something stalls, you hear it from us first.`],
["Your choice of solicitor and mortgage adviser", `You and your buyer are free to use any solicitor, mortgage adviser or surveyor. Using a firm we suggest is never a condition of an offer being passed on. If we would earn a referral fee from a firm we suggest, we tell you who pays it and how much before you decide.`],
]],
];
const BJ_PROMISES = BJ_PROMISE_GROUPS.flatMap(([, items]) => items);
function bjPromiseList() {
  let n = 0;
  return BJ_PROMISE_GROUPS.map(([group, items]) => {
    const start = n; n += items.length;
    return `<h3>${group}</h3>\n<ol class="bj-pl" style="counter-reset:bjp ${start}">${items.map(([h, t]) => `<li><b>${h}</b><span>${t}</span></li>`).join("")}</ol>`;
  }).join("\n");
}
const BJ_PROMISE_DESC = "Twelve commitments to every seller: an honest written valuation, published fees, no sale no fee, no tie-in, viewing feedback, Friday updates and more.";
const BJ_PROMISE_PAGE = { path: "/our-promise", title: "Our promise: twelve commitments to every seller", h1: "Our promise", crumb: "Our promise",
  lede: "Twelve commitments we make to everyone who sells with us, from the valuation to the day you complete. They are written down so that you can hold us to them.",
  desc: BJ_PROMISE_DESC,
  ld: { "@context": "https://schema.org", "@type": "WebPage", name: "Our promise: twelve commitments to every seller", description: BJ_PROMISE_DESC, url: BJ_ORIGIN + "/our-promise", dateModified: "2026-12-17", publisher: { "@type": "Organization", name: "Assured Estates", url: BJ_ORIGIN + "/" } },
  meta: ["<b>Twelve commitments</b>", "Updated 17 December 2026"],
  body: `<h2 id="p1">What we commit to</h2>
${bjPromiseList()}
<h2 id="p2">If we fall short</h2>
<p>Tell the person looking after your sale, or contact us on ${BJ_TEL} or ${BJ_EM}. We would rather hear it and put it right.</p>
<p>If you are still unhappy, our <a href="/complaints">complaints procedure</a> sets out what happens next: a written acknowledgement within three working days and a full written reply within fifteen working days of that. And because there is no tie-in, you are free to leave at any point.</p>
<h2 id="p3">Why we wrote this down</h2>
<p>We started Assured Estates as landlords who had sold property through agents and auction houses ourselves. Valuations pitched to win the instruction, long contracts, fees that appeared late, vague viewing feedback and weeks without a call once an offer was agreed were what we wanted to put right. <a href="/about">Read our story</a>.</p>`,
  toc: [["p1", "What we commit to"], ["p2", "If we fall short"], ["p3", "Why we wrote this down"]],
  side: [BJ_SIDE_VAL, BJ_SIDE_FEES],
  cta: ["Hold us to it", "Start with a free valuation and an honest recommendation.", "Book a free valuation", "/sell"] };

