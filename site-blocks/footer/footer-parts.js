// ===== One tidy footer on every page (2026-12-12) =====
// thanby (thread "Tidy up the website footer"): "Tidy the footer up". One navy footer everywhere, in the same order as the
// header (Estate agency, Auctions, Resources) plus Areas we cover; contact details and the two main buttons beside the logo;
// legal links and company details in one quiet strip at the bottom. Phones: the four link groups fold into tap-to-open rows
// (pure CSS, a hidden checkbox per group, so it also works inside the bundler templates).
// The Calculators link carries data-ae-calc so the page script CALC_LINK_SCRIPT does not add a second "Property calculators" link.
// Trustpilot / Google review buttons and the social icons stay OFF (thanby 2026-12-07). WhatsApp button stays green via waGreen().
const AEF_ICON = {
  phone: '__PHONE__',
  mail: '__MAIL__',
  plus: '__PLUS__',
};
const AEF_GROUPS = [
  ['Estate agency', 'aef-c1', '', [['How it works', '/estate-agency'], ['Sell your home', '/sell'], ['Buy a property', '/buy'], ['Our fees', '/fees']]],
  ['Auctions', 'aef-c2', '', [['Property auctions<span class=aef-soon>Soon</span>', '/auctions'], ['Property auction Solihull', '/property-auction-solihull'], ['Probate property auction', '/probate-property-auction'], ['How auctions work', '/guides/auction-basics']]],
  ['Resources', 'aef-c3', '', [['Selling guides', '/guides/'], ['Calculators', '/calculators'], ['Property news', '/news'], ['About us', '/about'], ['My account', '/account']]],
  ['Areas we cover', 'aef-c4', ' aef-areas', [['Stoke-on-Trent', '/estate-agents-stoke-on-trent'], ['Staffordshire', '/estate-agents-staffordshire'], ['Birmingham', '/estate-agents-birmingham'], ['Solihull', '/estate-agents-solihull'], ['Coventry', '/estate-agents-coventry'], ['Wolverhampton', '/estate-agents-wolverhampton'], ['Walsall', '/estate-agents-walsall'], ['Warwickshire', '/estate-agents-warwickshire'], ['All areas', '/areas']]],
];
const AEF_LEGAL = [['Website terms', '/terms'], ['Terms of business', '/terms-of-business'], ['Auction terms', '/auction-terms'], ['Privacy', '/privacy'], ['Cookies', '/cookies'], ['Complaints', '/complaints'], ['Anti-money laundering', '/anti-money-laundering'], ['Anti-harassment', '/anti-harassment'], ['Company information', '/legal']];
const AEF_COMPANY = 'Assured Estates is a trading name of Assured Estates Group Limited, a company registered in England and Wales with company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, England, B3 2BS.';
const AEF_DISCLAIMER = 'Our guides offer general information for property in England. They are not legal, tax or financial advice, so please speak to a qualified professional about your own circumstances.';

function aefHtml(logoSvg, year) {
  const cols = AEF_GROUPS.map(([h, id, cls, links]) =>
    '<div class="aef-col' + cls + '"><input type="checkbox" id="' + id + '" class="aef-tg" aria-label="Show ' + h + ' links"><label for="' + id + '" class="aef-h">' + h + '</label><ul>'
    + links.map(([t, u]) => '<li><a href="' + u + '"' + (u === '/calculators' ? ' data-ae-calc="1"' : '') + '>' + t + '</a></li>').join('') + '</ul></div>').join('');
  return '<footer id="ae-foot" class="aef"><div class="aef-in"><div class="aef-top">'
    + '<div class="aef-brand"><a class="aef-logo" href="/" aria-label="Assured Estates home">' + logoSvg + '</a>'
    + '<p class="aef-tag">Estate agents for Staffordshire and the West Midlands. Property auctions launching soon.</p>'
    + '<div class="aef-ct"><a class="aef-tel" href="tel:+441218150208">0121 815 0208</a><a class="aef-mail" href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a></div>'
    + '<div class="aef-cta"><a class="aef-val" href="/sell">Free valuation</a><a class="aef-wabtn" href="https://wa.me/441218150208">WhatsApp us</a></div></div>'
    + '<nav class="aef-cols" aria-label="Footer">' + cols + '</nav></div>'
    + '<div class="aef-bot"><nav class="aef-legal" aria-label="Legal">' + AEF_LEGAL.map(([t, u]) => '<a href="' + u + '">' + t + '</a>').join('') + '</nav>'
    + '<p class="aef-small">&copy; ' + year + ' Assured Estates. ' + AEF_COMPANY + '</p>'
    + '<p class="aef-small">' + AEF_DISCLAIMER + '</p></div></div></footer>';
}

const AEF_X = ':not(#aef-x1):not(#aef-x2)';
const R = 'html body footer#ae-foot' + AEF_X;
const AEF_CSS = '<style id="ae-foot-css">'
  + R + '{display:block!important;background:#12213F!important;color:rgba(255,255,255,.78)!important;margin:0!important;padding:72px 0 0!important;border:0!important;font-family:Montserrat,system-ui,-apple-system,sans-serif;font-size:15px;line-height:1.5;text-align:left;clear:both}'
  + R + ' *{box-sizing:border-box}'
  + R + ' .aef-in{max-width:1280px;margin:0 auto;padding:0 48px}'
  + R + ' .aef-top{display:grid;grid-template-columns:340px 1fr;gap:56px;padding:0 0 52px;border-bottom:1px solid rgba(255,255,255,.14)}'
  + R + ' .aef-logo{display:inline-block;line-height:0;color:#fff;text-decoration:none}'
  + R + ' .aef-logo svg{display:block;height:46px;width:auto;max-width:100%}'
  + R + ' .aef-tag{margin:22px 0 24px;max-width:320px;color:rgba(255,255,255,.78);font-size:15px;line-height:1.6}'
  + R + ' .aef-ct a{display:flex;align-items:center;gap:12px;width:max-content;max-width:100%;margin:0 0 10px;color:#fff;font-size:15px;font-weight:600;text-decoration:none;overflow-wrap:anywhere}'
  + R + ' .aef-ct a::before{content:"";flex:none;width:18px;height:18px;background:center/contain no-repeat}'
  + R + ' .aef-ct a.aef-tel::before{background-image:url(' + AEF_ICON.phone + ')!important}'
  + R + ' .aef-ct a.aef-mail::before{background-image:url(' + AEF_ICON.mail + ')!important}'
  + R + ' .aef-ct a:hover{color:#E2C892}'
  + R + ' .aef-cta{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0 0}'
  + R + ' .aef-cta a{display:inline-flex;align-items:center;justify-content:center;height:48px;padding:0 20px;border-radius:999px;font-size:15px;font-weight:700;text-decoration:none;white-space:nowrap}'
  + R + ' .aef-val{background:#C9A66B;color:#12213F}'
  + R + ' .aef-val:hover{background:#E2C892}'
  + R + ' .aef-cols{display:flex;justify-content:space-between;gap:28px}'
  + R + ' .aef-col{flex:none}'
  + R + ' .aef-tg{position:absolute;width:1px;height:1px;margin:0;opacity:0;pointer-events:none}'
  + R + ' .aef-h{display:block;margin:4px 0 20px;padding:0;color:#E2C892;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;pointer-events:none;cursor:default}'
  + R + ' .aef-col ul{display:block;list-style:none;margin:0;padding:0}'
  + R + ' .aef-col li{margin:0 0 13px;padding:0;list-style:none}'
  + R + ' .aef-col li::before,' + R + ' .aef-col li::marker{content:none;display:none}'
  + R + ' .aef-col a{color:rgba(255,255,255,.82);font-size:15px;font-weight:500;line-height:1.4;text-decoration:none;white-space:nowrap}'
  + R + ' .aef-col a:hover{color:#fff;text-decoration:underline;text-underline-offset:3px}'
  + R + ' .aef-areas ul{display:grid;grid-template-rows:repeat(5,auto);grid-auto-flow:column;column-gap:32px}'
  + R + ' .aef-soon{display:inline-block;margin:0 0 0 8px;padding:3px 8px;border-radius:999px;background:rgba(201,166,107,.2);color:#E2C892;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;vertical-align:2px;line-height:1.2}'
  + R + ' .aef-bot{padding:28px 0 104px}'
  + R + ' .aef-legal{display:flex;flex-wrap:wrap;gap:8px 24px;margin:0 0 18px}'
  + R + ' .aef-legal a{color:rgba(255,255,255,.72);font-size:13px;font-weight:500;text-decoration:none}'
  + R + ' .aef-legal a:hover{color:#fff;text-decoration:underline}'
  + R + ' .aef-small{max-width:1040px;margin:0 0 8px;color:rgba(255,255,255,.55);font-size:12.5px;line-height:1.65}'
  // tablet: logo block on its own row above the four groups
  + '@media (max-width:1239px){' + R + ' .aef-top{grid-template-columns:1fr;gap:44px}'
  + R + ' .aef-brand{display:grid;grid-template-columns:1fr auto;column-gap:40px;align-items:start}'
  + R + ' .aef-tag{grid-column:1}' + R + ' .aef-ct{grid-column:1}' + R + ' .aef-cta{grid-column:2;grid-row:1/span 3;flex-direction:column;margin:0}}'
  + '@media (max-width:999px){' + R + ' .aef-cols{display:grid;grid-template-columns:1fr 1fr;gap:40px 32px}}'
  // phones: stacked, the four groups fold into tap-to-open rows
  + '@media (max-width:699px){' + R + '{padding-top:48px!important}'
  + R + ' .aef-in{padding:0 20px}'
  + R + ' .aef-top{gap:32px;padding:0;border-bottom:0}'
  + R + ' .aef-brand{display:block}'
  + R + ' .aef-logo svg{height:38px}'
  + R + ' .aef-tag{margin:18px 0 20px}'
  + R + ' .aef-cta{flex-direction:row;margin:22px 0 0}'
  + R + ' .aef-cta a{flex:1 1 0;padding:0 12px;height:50px;font-size:16px}'
  + R + ' .aef-cols{display:block;border-top:1px solid rgba(255,255,255,.14)}'
  + R + ' .aef-col{border-bottom:1px solid rgba(255,255,255,.14)}'
  + R + ' .aef-h{display:flex;align-items:center;justify-content:space-between;margin:0;padding:19px 2px;font-size:13px;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}'
  + R + ' .aef-h::after{content:"";width:20px;height:20px;background:url(' + AEF_ICON.plus + ') center/contain no-repeat;transition:transform .2s}'
  + R + ' .aef-tg:checked+.aef-h::after{transform:rotate(45deg)}'
  + R + ' .aef-tg:focus-visible+.aef-h{outline:2px solid #E2C892;outline-offset:2px}'
  + R + ' .aef-col ul{display:none;padding:0 2px 20px}'
  + R + ' .aef-tg:checked~ul{display:block}'
  + R + ' .aef-col li{margin:0}'
  + R + ' .aef-areas .aef-tg:checked~ul{display:grid;column-gap:20px}'
  + R + ' .aef-col a{display:block;padding:9px 0;font-size:16px}'
  + R + ' .aef-bot{padding:26px 0 120px}'
  + R + ' .aef-legal{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px}'
  + R + ' .aef-legal a{display:block;padding:7px 0;font-size:13.5px}'
  + R + ' .aef-small{font-size:12px}}'
  + '</style>';
