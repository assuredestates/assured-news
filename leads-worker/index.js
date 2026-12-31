// assured-leads: wording layer over the main site (lettings fees, "lettings opening soon", search titles).
// Any failure returns the main site's own page untouched. To undo everything, delete this Worker's routes.
const VERSION = "2026-12-28.4";

// Finds text whether the page writes ’ and £ as characters or as entities.
const rx = (s) => new RegExp(
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/[’']/g, "(?:’|'|&rsquo;|&#39;|&#x27;)")
    .replace(/£/g, "(?:£|&pound;)")
    .replace(/[“”]/g, "(?:“|”|&ldquo;|&rdquo;)"), "g");
const swap = (h, pairs) => {
  for (const [a, b] of pairs) h = h.replace(typeof a === "string" ? rx(a) : a, typeof b === "string" ? () => b : b);
  return h;
};
const attr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function head(h, title, desc) {
  if (title) h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${attr(title)}</title>`)
    .replace(/(<meta (?:property|name)="(?:og|twitter):title" content=")[^"]*"/g, (_, a) => `${a}${attr(title)}"`);
  if (desc) h = h.replace(/(<meta (?:property|name)="(?:og:description|twitter:description|description)" content=")[^"]*"/g, (_, a) => `${a}${attr(desc)}"`);
  return h;
}
const link = (href, t) => `<a href="${href}" style="color:inherit;text-decoration:underline">${t}</a>`;

/* ---------- /lettings ---------- */
const SETUP = "Each new tenancy starts with a £300 set-up, with the inventory included.";
const ANSWER = "From launch, full management is 12% of the rent and rent collection is 9.6%. Setting up each new tenancy costs £300, which covers finding the tenant and the inventory. If you only want a tenant found, it is £480 once, with no monthly fee, and an inventory is £150. These are the full prices you pay.";
const row = (name, note, fee, feeNote, when) =>
  `<tr><td>${name}${note ? `<span>${note}</span>` : ""}</td><td><b>${fee}</b>${feeNote ? `<span>${feeNote}</span>` : ""}</td><td>${when}</td></tr>`;
// Replaces one row of the fee tables, found by its first words.
const feeRow = (h, start, html) => h.replace(new RegExp(`<tr><td>${rx(start).source}(?:(?!</tr>)[\\s\\S])*</tr>`), () => html);

// The "What you would keep" slider, worked out from the new fees. The old one is replaced as the page loads.
const KEEP = `<script>(function(){var o=document.getElementById("keep");if(!o)return;var n=o.cloneNode(true);o.parentNode.replaceChild(n,o);
var q=function(i){return n.querySelector("#"+i)},r=q("lx-r"),t=n.querySelectorAll("[data-s]"),s="full";
var g=function(v){return "\\u00a3"+Math.round(v).toLocaleString("en-GB")};
var m=function(v){return "\\u00a3"+v.toLocaleString("en-GB",{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2})};
function d(){var v=+r.value,y=v*12,L=[["A year\\u2019s rent",g(y)]],f,a;
if(s==="find"){f=630;a=0;L.push(["Finding your tenant","\\u00a3480"],["Inventory","\\u00a3150"])}
else{var p=s==="full"?12:9.6,k=Math.round(Math.max(v*p/100,s==="full"?60:48)*100)/100;a=k*12;f=a+300;L.push(["Monthly fee, "+p+"%",m(k)+" a month"],["Set-up, inventory included","\\u00a3300"])}
L.push(["Our fees in the first year",g(f)]);
q("lx-ro").textContent=g(v);q("lx-k").textContent=g(y-f);q("lx-l").textContent=g(y-a)+" a year after that";
var u=q("lx-u");u.textContent="";L.forEach(function(x){var i=document.createElement("li");x.forEach(function(c){var e=document.createElement("span");e.textContent=c;i.appendChild(e)});u.appendChild(i)});
t.forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.s===s))})}
r.addEventListener("input",d);t.forEach(function(b){b.addEventListener("click",function(){s=b.dataset.s;d()})});d()})();</script>`;

function lettings(h) {
  h = head(h, "Letting Agents in Staffordshire and the Midlands: 12% Fee",
    "Letting agents for Staffordshire and the Midlands, opening soon. Full management for 12% of the rent and a flat £300 set-up. See every fee and register your interest.");
  h = swap(h, [
    ["We are not taking on rental properties yet. Register now and we will tell you the day we open.",
      "Full management for 12% of the rent, with a flat £300 set-up. We are opening soon and not taking on properties yet, so register now and we will tell you the day we open."],
    ["With VAT included, before you sign anything.", "The full price, before you sign anything."],
    ["All figures include VAT. None of these is available yet.", "These are the full prices you will pay. None of these is available yet."],
    ["The first month’s rent, with VAT included</p>", "£480, once</p>"],
    ["£960 on a rent of £800 a month. No separate set-up fee.", "No set-up fee and no monthly fee. An inventory is £150."],
    ["Minimum £60 a month where the rent is £700 or less. Each new tenancy starts with a set-up fee: the first month’s rent, with VAT included.",
      `Minimum £48 a month where the rent is £500 or less. ${SETUP}`],
    ["Minimum £84 a month where the rent is £700 or less. Each new tenancy starts with a set-up fee: the first month’s rent, with VAT included.",
      `Minimum £60 a month where the rent is £500 or less. ${SETUP}`],
    ["plus repairs, one property visit during the tenancy and day-to-day", "plus repairs, two property visits a year and day-to-day"],
    // The old 12% (rent collection) moves first, so the new 12% (full management) is not caught by it.
    [">12% of the rent<", ">9.6% of the rent<"],
    [">16.8% of the rent<", ">12% of the rent<"],
    ["The inventory is £150 with any service, and", "The inventory is included with rent collection and full management, and"],
    ["12% on the invoice", "Free up to £1,000"],
    ["One property visit during the tenancy, with a written report", "Two property visits a year, each with a written report"],
    ["Our fee, VAT included", "Our fee"],
    [">First month’s rent<", ">£480, once<"],
    ["£6,877", "£8,148"], ["£7,987 a year", "£8,448 a year"],
    ["Monthly fee, 16.8%", "Monthly fee, 12%"], ["£134.40 a month</span>", "£96 a month</span>"],
    [/<li><span>Setting up the tenancy<\/span><span>[^<]*<\/span><\/li><li><span>Inventory<\/span><span>[^<]*<\/span><\/li>/, "<li><span>Set-up, inventory included</span><span>£300</span></li>"],
    ["£2,723", "£1,452"],
    ["Fees include VAT. Repairs we arrange add 12% to the contractor’s invoice, and safety certificates are extra.",
      "Arranging repairs is free up to £1,000, then 10% of the cost. Safety certificates are extra."],
    ["Tap a heading to open it. All figures include VAT.", "Tap a heading to open it. These are the full prices you will pay."],
    ["On a rent of £800 a month, full management is £134.40 a month, plus £960 to set up a new tenancy and £150 for the inventory.",
      "On a rent of £800 a month, full management is £96 a month. With the £300 set-up, the first year comes to £1,452, then £1,152 a year while the tenant stays. You pay no management fee while the property is empty."],
    [/From launch, full management is 16\.8%[\s\S]*?All figures include VAT\./g, ANSWER],
    ["each new tenancy has a set-up fee of the first month’s rent", "each new tenancy has a set-up fee of £300, with the inventory included"],
    ["our management fees including VAT, without", "our management fees, without"],
    // Yield calculator: buttons and its starting value.
    ['data-v="12"', 'data-v="9.6"'], ['data-v="16.8"', 'data-v="12"'], ['"yld-fee":"16.8"', '"yld-fee":"12"'],
    ['==="full"?16.8:12', '==="full"?12:9.6'], ['==="full"?84:60', '==="full"?60:48'],
  ]);
  const start = "When the tenancy starts", end = "When the tenancy ends";
  h = feeRow(h, "Tenancy set-up", row("Tenancy set-up", "With full management or rent collection: marketing, viewings, referencing, right to rent and identity checks, safety paperwork, the inventory, the tenancy agreement, deposit registration and move-in money", "£300", "", start)
    + "\n" + row("Finding a tenant only", "Marketing, viewings, referencing, right to rent checks and the tenancy agreement", "£480", "no monthly fee", start));
  h = feeRow(h, "Inventory", row("Inventory", "A written and photographed record at the start of each tenancy", "Included", "with full management and rent collection, £150 with finding a tenant only", start));
  h = feeRow(h, "Check-out report", row("Check-out report", "The property compared with the inventory when the tenant leaves", "Included", "with full management, £150 otherwise", end));
  h = feeRow(h, "New or updated tenancy agreement", row("New or updated tenancy agreement", "For the same tenant, including a yearly rent review", "Included", "with full management, £90 otherwise", "When it is prepared"));
  h = feeRow(h, "Taking over a property", row("Taking over a property", "Where a tenant is already in place", "Free", "", "Nothing to pay"));
  h = feeRow(h, "Repairs we arrange", row("Repairs we arrange", "On managed properties", "Free up to £1,000", "then 10% of the cost", "When the work is paid for"));
  h = feeRow(h, "Extra property visit", row("Extra property visit", "Two visits a year are included with full management, each with a written report", "£65", "for each extra visit", "After the visit"));
  h = feeRow(h, "Licence application", row("Licence application", "For an HMO, additional or selective licence. You remain the licence holder", "£250", "", "When we apply"));
  h = feeRow(h, "Annual tax statement", row("Annual tax statement", "Your income and costs for the year in one document", "£24", "", "When you ask for it"));
  h = feeRow(h, "Negotiating deposit deductions", row("Deposit disputes", "Negotiating deductions or preparing a case for the deposit scheme", "£120", "", "When it is done"));
  h = feeRow(h, "Deposit dispute submission", "");
  h = feeRow(h, "Withdrawing after accepting", row("Withdrawing after accepting a tenant’s offer", "Before the tenancy agreement is granted", "£360", "", "When you withdraw"));
  h = feeRow(h, "Ending our service while our tenant stays", row("Ending our service while our tenant stays", "", "No fee", "with two months’ notice", "Nothing to pay"));
  const at = h.lastIndexOf("</body>");
  return at < 0 ? h : h.slice(0, at) + KEEP + h.slice(at);
}

/* ---------- landlord guides ---------- */
const GUIDES = {
  "/lettings/guides/letting-agent-services-compared": (h) => swap(h, [
    ["<b>First month’s rent</b><span>Our tenant find fee, VAT included</span>", "<b>£480</b><span>Our tenant find fee, paid once</span>"],
    ["<b>12%</b><span>Our rent collection fee</span>", "<b>9.6%</b><span>Our rent collection fee</span>"],
    ["<b>16.8%</b><span>Our full management fee</span>", "<b>12%</b><span>Our full management fee</span>"],
    ["when our lettings service opens, with VAT included.", "when our lettings service opens, and the full prices you will pay."],
    ["12% of the rent, plus the first month’s rent (VAT included) to set up", "9.6% of the rent, plus £300 to set up"],
    ["16.8% of the rent, plus the first month’s rent (VAT included) to set up", "12% of the rent, plus £300 to set up"],
    ["The first month’s rent, with VAT included", "£480 for each new tenant"],
    ["£960, once", "£480, once"], ["£96 a month", "£76.80 a month"], ["£134.40 a month", "£96 a month"],
    ["An inventory is £150 for each tenancy.", "An inventory is included with rent collection and full management, and £150 if we only find the tenant."],
    ["We will charge £300 to take over a property where a tenant is already in place.", "We will take over a property where a tenant is already in place free of charge."],
  ]),
  "/lettings/guides/rental-yields-staffordshire-midlands": (h) => swap(h, [
    ["Full management at 16.8% of the rent collected", "Full management at 12% of the rent collected"],
    ["£1,449", "£1,035"], ["£5,976", "£6,390"], ["That is a net yield of about 4%.", "That is a net yield of about 4.3%."],
  ]),
  "/lettings/guides/landlord-database-register-rental-property": (h) => head(h, "PRS Landlord Database: How to Register by 14 March 2027",
    "How to register on the private rented sector (PRS) landlord database in the West Midlands region: who must register, what you need, the fee, the fines and a fee calculator."),
  "/lettings/guides/selling-a-house-with-a-tenant": (h) => tenantSale(head(h, "Selling a House With Tenants: Who Buys and How It Works",
    "How to sell a tenanted property with the tenant in place: the steps, the papers, the notice rules and a worked example. Free written valuation.")),
};

/* ---------- landlord fee calculator: lettings town pages and the landlord database pages for counties we cover ---------- */
const RENT_PAGES = /^\/lettings\/(letting-agents-[a-z-]+|guides\/landlord-database-(staffordshire|west-midlands|warwickshire|worcestershire|shropshire))$/;
function rentCalc(path, h) {
  const at = h.lastIndexOf('<section class="aec-w"><div class="aec-band">');
  if (at < 0) return h;
  // Town pages start at the area's own average rent. County pages list several councils, so they start at a round figure.
  const m = path.includes("letting-agents-") && h.match(/average private rent(?:(?!<\/p>)[\s\S]){0,160}?(?:£|&pound;)([\d,]+) a month/);
  const avg = m ? +m[1].replace(/,/g, "") : 0, rent = Math.min(2500, Math.max(400, Math.round((avg || 850) / 25) * 25));
  const gbp = (v) => "£" + Math.round(v).toLocaleString("en-GB"), fee = Math.max(60, rent * 0.12);
  return h.slice(0, at) + `<section class="aec-w"><style>
.rf{padding:26px 28px;border:1px solid #E2DDD6;border-top:3px solid #F47B20;background:#fff}
.rf h2{margin:0 0 6px}.rf p{margin:0 0 16px;line-height:1.55}
.rf-t{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-weight:600}.rf-t output{font-size:28px}
.rf input{display:block;width:100%;height:44px;margin:4px 0 14px;accent-color:#F47B20}
.rf-g{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 18px}.rf-g div{padding:14px 16px;background:#FBF7F2}
.rf-g b{display:block;font-size:26px;line-height:1.2}.rf-g span{font-size:15px}
@media(max-width:640px){.rf{padding:20px 16px}.rf-g{grid-template-columns:1fr}}
</style><div class="rf" id="rf"><h2>What would full management cost you?</h2>
<p>${avg ? "We have started near the average rent for this area. " : ""}Slide to your own rent to see our fee and what you would keep.</p>
<div class="rf-t"><label for="rf-r">Monthly rent</label><output id="rf-o" for="rf-r">${gbp(rent)}</output></div>
<input type="range" id="rf-r" min="400" max="2500" step="25" value="${rent}">
<div class="rf-g" aria-live="polite"><div><b id="rf-f">${gbp(fee)}</b><span>our fee a month, 12% of the rent</span></div><div><b id="rf-1">${gbp(rent * 12 - fee * 12 - 300)}</b><span>you keep in the first year, after the £300 set-up</span></div><div><b id="rf-2">${gbp(rent * 12 - fee * 12)}</b><span>you keep each year after that</span></div></div>
<div class="aec-cta"><a class="aec-b aec-btn" href="/lettings#interest" data-umami-event="Landlord fee calculator register">Register your interest</a> <a href="/lettings#fees">See every fee</a></div>
<p style="margin:14px 0 0;font-size:15px">A guide, not a quote, with the property let all year. Our lettings service is opening soon. The minimum fee is £60 a month.</p></div>
<script>(function(){var q=function(i){return document.getElementById(i)},r=q("rf-r");if(!r)return;var g=function(v){return "\\u00a3"+Math.round(v).toLocaleString("en-GB")};r.addEventListener("input",function(){var v=+r.value,f=Math.max(60,v*0.12);q("rf-o").textContent=g(v);q("rf-f").textContent=g(f);q("rf-1").textContent=g(v*12-f*12-300);q("rf-2").textContent=g(v*12-f*12)})})();</script></section>
` + h.slice(at);
}

/* ---------- pages merged into a stronger page on the same subject ---------- */
const MERGED = {
  "/property-auction-stoke-on-trent": "/guides/property-auctions-stoke-on-trent",
  "/guides/stoke-on-trent-house-prices": "/house-prices/stoke-on-trent",
};

/* ---------- selling a house with tenants ---------- */
const tenantSale = (h) => {
  const cta = (t, p, ev) => `<div class="ts-b"><b>${t}</b><p>${p}</p><a class="aec-b aec-btn" href="/sell#form" data-umami-event="${ev}">Get my free sale valuation</a> <a href="https://wa.me/441218150208" target="_blank" rel="noopener">Or WhatsApp us</a></div>`;
  const top = `<style>.ts-b{margin:0 0 28px;padding:20px 22px;border:1px solid #E2DDD6;border-top:3px solid #F47B20;background:#fff}.ts-b b{display:block;font-size:20px;line-height:1.3;margin:0 0 6px}.ts-b p{margin:0 0 14px}</style>`
    + cta("What is your property worth with the tenant in place?", "We give you two figures in writing, with the tenant staying and with the property empty, so you can see which leaves you more. It is free, and we send it within 72 hours of our visit.", "Tenanted sale valuation top");
  const steps = `<div class="epg-s"><h2 id="steps"><span>How to sell with the tenant in place, step by step</span></h2><ol>
<li><b>Get both values.</b> Compare the price with the tenant staying against the price empty, less the rent you would lose while you wait.</li>
<li><b>Put the file together.</b> The tenancy agreement, rent statement, deposit details and safety certificates are what a buyer asks for first.</li>
<li><b>Speak to the tenant.</b> Tell them before the advert goes live, and agree how viewings will work.</li>
<li><b>Advertise to investors.</b> Buyers look at the rent, the yield, the condition and how long the tenant has been there.</li>
<li><b>Agree the details in the contract.</b> Who gets any unpaid rent, what happens to the deposit, and the date the rent changes hands.</li>
<li><b>Complete and write to the tenant</b> with the new landlord’s name and where to pay the rent.</li></ol></div>
<div class="epg-s"><h2 id="sums"><span>With the tenant or empty: a worked example</span></h2>
<p>Say a house lets for £800 a month. Four months’ notice, then two more months empty while it is prepared and advertised, costs two months of rent, or £1,600, plus council tax and bills while nobody lives there. If the tenant does not leave when the notice ends, you would need to go to court, which takes longer and costs more.</p>
<p>So an empty sale only pays if the higher price is worth more than the lost rent, the bills and the wait. On a well-let terrace in an area where investors buy, it may not be. On a family home on a sought-after street, it often is. <a href="/calculators/cost-of-selling-a-house">Work out what you would walk away with</a> at each price.</p></div>
`;
  const q = [["How much notice do I give if I want to sell empty?", "Four months, and the notice cannot end until the tenant has been there for 12 months. After using that ground you cannot let the property again for 12 months."],
    ["Can I sell several rental properties together?", "Yes. You can sell a portfolio in one sale or one property at a time. We value each one and tell you which route is likely to leave you more."]];
  const a = h.indexOf('<div class="epg-s"><h2 id="choice"'), b = h.indexOf('<div class="epg-s"><h2 id="papers"'), c = h.indexOf('<div class="epg-s epg-faq"');
  if (a < 0 || b < a || c < b) return h;
  const faq = `<div class="epg-s"><h2 id="also"><span>Also asked by landlords who are selling</span></h2>${q.map(([x, y]) => `<h3>${x}</h3><p>${y}</p>`).join("")}</div>`;
  return h.slice(0, a) + top + h.slice(a, b) + steps + h.slice(b, c) + faq + cta("Ready to find out?", "Tell us the address and the rent, and we will do the rest.", "Tenanted sale valuation end") + h.slice(c);
};

/* ---------- instant valuation: the price range first, contact details after ---------- */
// The page's own script stays in charge. One step changes: after the property questions it works the figure out and
// shows the range, and the details form then opens the full estimate. If the figure cannot be worked out (or the
// security check has not passed in ten seconds) the visitor carries on exactly as before.
function rangeFirst(h) {
  const step = /\$\("iv-teaser"\)\.innerHTML = "We work your estimate out from <b>"[\s\S]*?catch \(x\) \{\s*\} \}, 50\);/g;
  const found = h.match(step);
  // The security check starts when the visitor reaches the form, so it has usually passed by the time they press Next.
  const opts = 'opts("iv-type", "type"); opts("iv-beds", "beds");';
  if (!found || found.length !== 1 || !h.includes("function figure(cb)") || h.split(opts).length !== 2) return h;
  const now = `b.disabled = true; b.textContent = "Working out your estimate...";
      early();
      figure(function (err) {
        b.disabled = false; b.textContent = "Next";
        var e = !err && st.res && st.res.est, f2 = $("iv-2"), h3 = f2.querySelector("h3"), sub = f2.querySelector(".iv-sub");
        if (e) {
          $("iv-teaser").innerHTML = '<span class="iv-r0">Your estimate</span><b class="iv-r1">' + gbp(e.lo) + " to " + gbp(e.hi) + "</b>From " + e.n + " " + TL[st.type] + " homes sold within a quarter of a mile of " + esc(pc) + ".";
          if (h3) h3.textContent = "See the full estimate";
          if (sub) sub.textContent = "Add your details for the typical price, the nearby sales behind it and what is for sale near you now. We email you a copy too.";
          $("iv-send").textContent = "Show the full estimate"; track("Instant range shown");
        } else {
          $("iv-teaser").innerHTML = "We work your estimate out from <b>" + TL[st.type] + " homes sold within a quarter of a mile</b> of " + esc(pc) + ", and nothing further away.";
          if (h3) h3.textContent = "Nearly there";
          if (sub) sub.textContent = "Tell us who it is for. If enough homes like yours have sold nearby, we show your estimate straight away. If not, we work your valuation out by hand within 72 hours.";
          $("iv-send").textContent = "Show my estimate";
        }
        step(2); try { history.pushState({ aeIv: 2 }, ""); } catch (x) {}
        if (!e) setTimeout(function () { try { $("iv-name").focus({ preventScroll: true }); } catch (x) {} }, 50);
      });`;
  h = h.replace(step, () => now).replace(opts, () => opts + `
  function early() { var tb = $("iv-ts"); if (tb && st.w == null && tb.parentNode === $("iv-2")) $("iv-1").parentNode.insertBefore(tb, $("iv-1")); ts(); }
  $("iv-1").addEventListener("focusin", early, { once: true }); $("iv-1").addEventListener("click", early, { once: true });`);
  h = swap(h, [["We ask for your name, phone number and email before we show the figure. Then book a free valuation visit for a figure you can rely on.",
    "You see a price range first, with no contact details needed. Add your details if you want the full estimate, then book a free valuation visit for a figure you can rely on."]]);
  return h.replace("</head>", () => `<style>.iv-r0{display:block;font-size:14px;font-weight:600}.iv-r1{display:block;font-size:30px;line-height:1.25;margin:2px 0 4px}#iv #iv-ts:not(:empty){margin:0 0 12px}</style></head>`);
}

/* ---------- calculators ---------- */
const CALC = {
  "/calculators/cost-of-selling-a-house": ["Cost of Selling a House Calculator UK: Fees and Net Cash", ""],
  "/calculators/auction-buying-costs": ["Property Auction Fees Calculator UK: Full Buying Costs", ""],
};

export function rewrite(path, h, now = Date.now()) {
  if (path === "/lettings") return lettings(h);
  if (path === "/instant-valuation") return rangeFirst(h);
  if (RENT_PAGES.test(path)) h = rentCalc(path, h);
  if (GUIDES[path]) return GUIDES[path](h);
  if (path.startsWith("/lettings/guides/landlord-database-"))
    // Each region opens on its own date, so the wording turns itself over on the day.
    return h.replace(/Registration opens on (\d{1,2} [A-Z][a-z]+ 20\d\d)\./g, (all, d) => Date.parse(`${d} UTC`) <= now ? `Registration opened on ${d}.` : all);
  if (CALC[path]) return head(h, ...CALC[path]);
  if (path.startsWith("/estate-agents-")) {
    const town = (h.match(/<title>(?:Independent estate agents|Estate agents) in ([^:<]+)/) || [])[1];
    if (town) h = head(h, `Estate agents in ${town.replace(/&amp;/g, "&").trim()}: 1.2% fee, no sale no fee`);
    return swap(h, [[/Estate agency (?:&middot;|·) sales only/gi, "Estate agency"], ["Sales only, no lettings.",
      `Already on the market? See ${link("/news/why-is-my-house-not-selling", "why a house is not selling")}. Letting instead? ${link("/lettings", "Our lettings service is opening soon")}.`]]);
  }
  if (path.startsWith("/property-auction-"))
    return swap(h, [["We sell property and do not let or manage it.", `We sell property, and ${link("/lettings", "our lettings service is opening soon")}.`]]);
  if (path === "/faq") return swap(h, [["No. We sell property. We do not let or manage it.",
    "Not yet. Our lettings and property management service is opening soon, and landlords can register their interest on our lettings page."]]);
  if (path === "/landlords-and-investors") return swap(h, [["We do not let or manage property. We help",
    `${link("/lettings", "Our lettings and management service is opening soon")}. We help`]]);
  if (path === "/areas") return swap(h, [["across Staffordshire and the Midlands. Sales only.", "across Staffordshire and the Midlands. Sales now, with lettings opening soon."]]);
  if (path === "/legal") return swap(h, [["(sales only, we don’t do lettings)", "(sales now, with lettings opening soon)"]]);
  return h;
}

export default {
  async fetch(request, env, ctx) {
    const at = new URL(request.url), here = at.pathname.replace(/(.)\/$/, "$1");
    if (Object.hasOwn(MERGED, here) && (request.method === "GET" || request.method === "HEAD"))
      return new Response(null, { status: 301, headers: { location: MERGED[here] + at.search, "cache-control": "public, max-age=3600" } });
    if (request.method !== "GET") return env.SITE.fetch(request);
    const res = await env.SITE.fetch(request);
    if (here === "/sitemap.xml" && res.status === 200) {
      const xml = await res.text(), h2 = new Headers(res.headers);
      for (const k of ["content-length", "content-encoding", "etag"]) h2.delete(k);
      return new Response(xml.replace(/\s*<url>\s*<loc>https:\/\/assuredestates\.co\.uk([^<]*)<\/loc>[\s\S]*?<\/url>/g, (all, u) => (Object.hasOwn(MERGED, u) ? "" : all)), { status: 200, headers: h2 });
    }
    if (res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    const before = await res.text();
    const headers = new Headers(res.headers);
    for (const k of ["content-length", "content-encoding", "etag"]) headers.delete(k);
    let after = before;
    try {
      const path = new URL(request.url).pathname.replace(/(.)\/$/, "$1");
      const out = rewrite(path, before);
      if (out && out.length > before.length * 0.9) after = out;
      headers.set("x-assured-leads", VERSION);
    } catch (e) {
      console.error("assured-leads", String(e));
    }
    return new Response(after, { status: 200, headers });
  },
};
