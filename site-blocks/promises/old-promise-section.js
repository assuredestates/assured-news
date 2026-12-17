// ---- /our-promise: the commitments already made on /fees, /sell and /estate-agency, in one place ----
const BJ_PROMISES = [
["Every fee is published", `Our fees are on our <a href="/fees">fees page</a>, with worked examples. If a cost is not on that page, we do not charge it.`],
["Nothing to pay up front", `No charge to instruct us, and none for photos, the floor plan or marketing. Our fee is paid from the sale money on completion.`],
["No sale, no fee", `If we do not sell your property, you do not pay us.`],
["No tie-in", `You can change agent, move to auction or withdraw at any time. There is no notice period and no charge for leaving.`],
["A written valuation within one working day", `After we visit, you get our valuation in writing within one working day. It is based on sold prices near you and covers both the open market and auction, with our honest view of which suits your property.`],
["One named person", `The same person looks after your sale from the valuation to completion.`],
["An update every Friday", `You hear from us every Friday until your sale completes, whether or not there is news.`],
["Every offer passed on", `We tell you about every offer as soon as we receive it, with what we know about the buyer's position. The decision is always yours.`],
["No fee for your buyer", `On our open-market sales, buyers pay us no fee. The only charge to a buyer is £50 + VAT (£60) per purchase for the identity checks the law requires.`],
["A real person on WhatsApp", `Message us on ${BJ_WA} and a person replies. You do not have to phone and wait.`],
];
const BJ_PROMISE_PAGE = { path: "/our-promise", title: "Our promise: ten commitments to every seller", h1: "Our promise", crumb: "Our promise",
  lede: "Ten commitments we make to everyone who sells with us. They are written down so that you can hold us to them.",
  desc: "The ten commitments Assured Estates makes to every seller: published fees, nothing up front, no sale no fee, no tie-in, a written valuation within one working day, one named person and an update every Friday.",
  meta: ["<b>Ten commitments</b>", "Updated " + BJ_DATE],
  body: `<h2 id="p1">What we commit to</h2>
<ol class="bj-pl">${BJ_PROMISES.map(([h, t]) => `<li><b>${h}</b><span>${t}</span></li>`).join("")}</ol>
<h2 id="p2">If we fall short</h2>
<p>Tell the person looking after your sale, or contact us on ${BJ_TEL} or ${BJ_EM}. We would rather hear it and put it right.</p>
<p>If you are still unhappy, our <a href="/complaints">complaints procedure</a> sets out what happens next: a written acknowledgement within three working days and a full written reply within fifteen working days of that. And because there is no tie-in, you are free to leave at any point.</p>
<h2 id="p3">Why we wrote this down</h2>
<p>We started Assured Estates as landlords who had sold property through agents and auction houses ourselves. Valuations pitched to win the instruction, long contracts, fees that appeared late and weeks without a call were what we wanted to put right. <a href="/about">Read our story</a>.</p>`,
  toc: [["p1", "What we commit to"], ["p2", "If we fall short"], ["p3", "Why we wrote this down"]],
  side: [BJ_SIDE_VAL, BJ_SIDE_FEES],
  cta: ["Hold us to it", "Start with a free valuation and an honest recommendation.", "Book a free valuation", "/sell"] };

