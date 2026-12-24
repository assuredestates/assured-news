// The homepage, section by section: a new "our story", bigger service tiles, our one rule over the street photo, sold homes
// moved up with one shown large, and the call and WhatsApp buttons beside the valuation form.
// C12_HOME = false puts the old homepage back. If any part it expects is missing, the page is left exactly as it was.
const C12_HOME = true;
const C12_HOME_CSS = __HOMECSS__;
const c12Arrow = '<svg viewBox="0 0 30 10" width="30" height="10" aria-hidden="true"><path d="M0 5h28M24 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
const c12Pic = (id, w) => "https://images.unsplash.com/photo-" + id + "?w=" + w + "&q=76&auto=format&fit=crop";
const c12Set = (id, ws) => ws.map(w => c12Pic(id, w) + " " + w + "w").join(", ");
const C12_STORY = '<section class="c12-story"><div class="c12-story-tx"><p class="hx-eyebrow">Our story</p><h2>We got tired of being let down by agents. So we became one.</h2>' +
  '<p>We&rsquo;re three landlords. Between us we have over 30 years of experience buying, selling and building property, and for most of that time we were the client.</p>' +
  '<p>We&rsquo;ve had the valuation pitched high to win our signature, the fee nobody mentioned until the end, and the calls that never came back.</p>' +
  '<p>So we built the agency we had always looked for.</p>' +
  '<p class="hx-links"><a href="/about">Read our story</a><a href="/our-promise">Our 12 promises</a></p></div>' +
  '<a class="c12-story-ph" href="/sold/pitcairn-road-smethwick"><img class="c12-a" src="/sold-media/pitcairn-road-smethwick/07.jpg" srcset="/sold-media/pitcairn-road-smethwick/07-s.jpg 800w, /sold-media/pitcairn-road-smethwick/07.jpg 1600w" sizes="(max-width:860px) 92vw, 46vw" alt="The kitchen our founders built at Pitcairn Road, with an island and roof lights" loading="lazy">' +
  '<img class="c12-b" src="/sold-media/pitcairn-road-smethwick/13-s.jpg" alt="The new patio and lawn at Pitcairn Road" loading="lazy"><span><b>Pitcairn Road, Smethwick</b> Redeveloped by our founders</span></a>' +
  '<ul class="c12-facts"><li><b>3</b><span>landlords who started the firm</span></li><li><b>30+</b><span>years of property experience between us</span></li><li><b>12</b><span>promises to sellers, in writing</span></li><li><b>1</b><span>named person, from valuation to completion</span></li></ul></section>';
const c12Tile = (cls, href, id, eye, name, line, act) => '<a class="c12-tile ' + cls + '" href="' + href + '"><img src="' + c12Pic(id, 1400) + '" srcset="' + c12Set(id, [700, 1100, 1600]) + '" sizes="(max-width:860px) 92vw, 55vw" alt="" loading="lazy"><span class="c12-tile-tx"><small>' + eye + '</small><b>' + name + '</b><span>' + line + '</span><i>' + act + c12Arrow + '</i></span></a>';
const C12_DO = '<section class="c12-do"><div class="c12-do-head"><h2>What we do</h2><p>Whether it&rsquo;s your home, a shop or an investment, we&rsquo;ll tell you which route suits it best.</p></div><div class="c12-tiles">' +
  c12Tile("c12-big", "/sell#form", "1774156720905-11b4f15b284d", "Estate agency", "Residential sales", "Houses, flats and bungalows, sold on the open market.", "Book a free valuation") +
  c12Tile("", "/commercial#gf", "1692630241967-8e0e62be8a93", "Estate agency", "Commercial sales", "Shops, offices, industrial units and land.", "Value a commercial property") +
  c12Tile("", "/auctions/appraisal", "1654588833369-5174f4640cd2", "First sale around mid 2027", "Property auctions", "Online auctions, sold on a fixed date.", "Get a free auction appraisal") +
  '</div><p class="c12-also"><a href="/developers"><b>Building new homes?</b> Developers' + c12Arrow + '</a><a href="/lettings"><b>Renting out a property?</b> Lettings, launching soon' + c12Arrow + '</a></p></section>';
const C12_RULE = '<blockquote class="c12-rule"><p>If we wouldn&rsquo;t accept it on our own property, we won&rsquo;t ask you to accept it on yours.</p><footer>Our one rule</footer></blockquote>';
function c12Home(s) {
  const a = s.indexOf('<main'), z = s.indexOf('</main>', a); if (a < 0 || z < 0) return s;
  let m = s.slice(a, z), after = s.slice(z);
  const cut = (from, to) => { const i = m.indexOf(from), j = to ? m.indexOf(to, i + 1) : m.length; if (i < 0 || j < 0) throw new Error("homepage changed: " + from); const p = m.slice(i, j); m = m.slice(0, i) + m.slice(j); return p; };
  const once = (t, x, y) => { if (t.split(x).length !== 2) throw new Error("homepage changed: " + x); return t.replace(x, () => y); };
  cut('<div class="hx-vline" aria-hidden="true">', '<figure class="hx-full">');
  const street = once(cut('<figure class="hx-full">', '<section class="hx-band">'), '</figure>', C12_RULE + '</figure>');
  let numbers = cut('<section class="hx-band">', '<section class="hx-ours"');
  numbers = once(numbers, '<div class="hx-vline hx-vline-on" aria-hidden="true"></div>', "");
  let sold = cut('<section class="hx-ours"', '<section class="hx-sold hx-sold2"');
  // Pitcairn Road first, shown large
  const cards = sold.match(/<li class="hx-ours-card">.*?<\/li>/gs) || [], lead = cards.find(c => c.includes("/pitcairn-road-smethwick/"));
  if (cards.length !== 6 || !lead) throw new Error("homepage changed: sold cards");
  sold = once(sold, lead, "").replace(cards.find(c => c !== lead), c => once(lead, "/01-s.jpg", "/01.jpg").replace('class="hx-ours-card"', 'class="hx-ours-card c12-lead"') + c);
  m = once(m, "<h2>Recently sold nearby</h2>", "<h2>Latest local sales</h2>");
  const band = cut('<section class="hx-wa-band">'), btns = band.slice(band.indexOf('<a class="hx-btn'), band.lastIndexOf("</a>") + 4);
  const call = '<p class="c12-talk"><b>Rather talk it through?</b>' + btns + "</p>";
  const f = after.indexOf('<div class="gf-copy">'), g = after.indexOf("</ul>", f); if (f < 0 || g < 0) throw new Error("homepage changed: form");
  after = after.slice(0, g + 5) + call + after.slice(g + 5);
  m = once(m, '<section class="hx-sold hx-sold2"', C12_STORY + C12_DO + sold + street + numbers + '<section class="hx-sold hx-sold2"');
  return once(s.slice(0, a), "</head>", '<style id="c12-home">' + C12_HOME_CSS + "</style></head>") + m + after;
}
