// Menu and footer: Lettings gets its own heading, Developers sits clearly under Commercial.
const C12_IC = {
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>', pound: '<path d="M17 20H7c2-1.5 3-4 2-8-.8-3.4.6-7 4-7 2 0 3.3 1 3.8 2.6M6 12.5h8"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h8M8 11h6"/>', calc: '<rect x="5" y="3" width="14" height="18"/><path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15v2.5"/>', pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.800-7 11-7 11z"/><circle cx="12" cy="10" r="2.500"/>' };
// address, small title, line on the photo, button, photo, icon, heading, line under it
const C12_LET = [
  ["/lettings", "Lettings", "Our lettings service is launching soon", "Register your interest", "1689867373120-355ce130d485", "key", "Lettings", "Launching soon. Register your interest"],
  ["/lettings/rental-valuation", "Rental valuation", "What rent could your property get?", "Find out", "1633505899118-4ca6bd143043", "pound", "What rent could I get?", "Local rents and a free rental valuation"],
  ["/lettings#calculators", "Landlord calculators", "Letting fees, yield and tax on rent", "Open the calculators", "1732721176814-c0bc82db3971", "calc", "Landlord calculators", "Letting fees, yield and tax on rent"],
  ["/lettings/guides", "Landlord guides", "Rules, licences and tax, explained", "Read the guides", "1592405747869-6da5c742b1ab", "book", "Landlord guides", "Rules, licences and tax, explained"],
  ["/lettings#areas", "Areas", "The towns our lettings service will cover", "See the areas", "1584132214649-86e5d5f185c9", "pin", "Areas we'll cover", "Local rents and rules, town by town"],
];
const c12Desk = () => '<div class="nv-i c12-let"><a class="nv-h" href="/lettings">Lettings<i></i></a><div class="nv-p"><div class="nv-ls">' + C12_LET.map(x => '<a class="nv-l" href="' + x[0] + '" data-b="' + x[3] + '" data-img="' + x[4] + '" data-k="' + x[1] + '" data-t="' + x[2] + '"><span class="nv-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + C12_IC[x[5]] + '</svg></span><span><strong>' + x[6] + '</strong><em>' + x[7] + '</em></span></a>').join("") +
  '</div><a class="nv-f" href="/lettings"><img src="https://images.unsplash.com/photo-1689867373120-355ce130d485?auto=format&fit=crop&w=640&h=760&q=70" alt="" loading="lazy"><span><small>Lettings</small><strong>Have a property to let?</strong><b>Register your interest \u2192</b></span></a></div></div>';
const c12Phone = () => '<li><details><summary><small>03</small>Lettings<b aria-hidden="true"></b></summary><div>' + C12_LET.map(x => '<a href="' + x[0] + '">' + (x[0] === "/lettings" ? "Lettings, launching soon" : x[6]) + '</a>').join("") + '</div></details></li>';
function c12Menu(s) {
  // desktop
  let a = s.indexOf('<nav class="hx-words nv"'), b = a < 0 ? -1 : s.indexOf("</nav>", a);
  if (a > 0 && b > 0 && !s.includes("c12-let")) {
    let n = s.slice(a, b);
    const i = n.search(/<div class="nv-i[^"]*"><a class="nv-h" href="\/auctions">/);
    if (i > 0) n = n.slice(0, i) + c12Desk() + n.slice(i);
    n = n.replace("<strong>Developers and land</strong><em>Sites, plots and development deals</em>", "<strong>Land and development sites</strong><em>Sites, plots and development deals</em>")
      .replace("<strong>Sell new homes off-plan</strong><em>A free price for every home you build</em>", "<strong>Developers</strong><em>Sell your new homes off-plan, with a free price for each</em>")
      .replace('data-k="New homes" data-t="Sell the homes you are building off-plan"', 'data-k="Developers" data-t="Sell the homes you are building off-plan"');
    s = s.slice(0, a) + n + s.slice(b);
  }
  // phone
  a = s.indexOf('<ol class="hx-nav"'); b = a < 0 ? -1 : s.indexOf("</ol>", a);
  if (a > 0 && b > 0) {
    let n = s.slice(a, b);
    const i = n.search(/<li><details><summary><small>03<\/small>Auctions/);
    if (i > 0) {
      n = n.slice(0, i) + "\u0001" + n.slice(i).replace(/<small>0(\d)<\/small>/g, (m, d) => "<small>0" + (+d + 1) + "</small>");
      n = n.replace("\u0001", c12Phone).replace('<a href="/developers-and-land">Developers and land</a><a href="/developers">Sell new homes off-plan</a>', '<a href="/developers">Developers</a><a href="/developers-and-land">Land and development sites</a>');
      s = s.slice(0, a) + n + s.slice(b);
    }
  }
  // footer
  a = s.indexOf('<footer id="ae-foot"');
  if (a > 0) {
    let n = s.slice(a);
    n = n.replace('<li><a href="/fees">Our fees</a></li></ul></div>', '<li><a href="/developers">Developers</a></li><li><a href="/fees">Our fees</a></li></ul></div>')
      .replace(/(<div class="aef-col"><input type="checkbox" id="aef-c2"[\s\S]*?<\/ul><\/div>)/, '<div class="c12-two">$1<div class="aef-col"><input type="checkbox" id="aef-c5" class="aef-tg" aria-label="Show Lettings links"><label for="aef-c5" class="aef-h">Lettings</label><ul><li><a href="/lettings">Lettings<span class=aef-soon>Launching soon</span></a></li><li><a href="/lettings/rental-valuation">Rental valuation</a></li><li><a href="/lettings#calculators">Landlord calculators</a></li><li><a href="/lettings/guides">Landlord guides</a></li></ul></div></div>');
    s = s.slice(0, a) + n;
  }
  // link list above the footer
  a = s.indexOf('<nav class="gl-band"');
  if (a > 0) {
    b = s.indexOf("<div><h2>House prices</h2>", a);
    if (b > 0 && b - a < 6000) s = s.slice(0, b) + '<div><h2>Lettings and new homes</h2><ul><li><a href="/lettings">Lettings</a></li><li><a href="/lettings/rental-valuation">Rental valuation</a></li><li><a href="/lettings/guides">Landlord guides</a></li><li><a href="/developers">Developers</a></li><li><a href="/developers/new-build-prices">New-build prices by town</a></li><li><a href="/off-plan-register">Off-plan register</a></li></ul></div>' + s.slice(b);
  }
  return s;
}
