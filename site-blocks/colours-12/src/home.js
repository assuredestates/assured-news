// The homepage, section by section: a new "our story", bigger service tiles, our one rule over the street photo, sold homes
// moved up with one shown large, and the call and WhatsApp buttons beside the valuation form.
// C12_HOME = false puts the old homepage back. If any part it expects is missing, the page is left exactly as it was.
const C12_HOME = true;
const C12_HOME_CSS = __HOMECSS__;
const c12Arrow = '<svg viewBox="0 0 30 10" width="30" height="10" aria-hidden="true"><path d="M0 5h28M24 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
const c12Pic = (id, w) => "https://images.unsplash.com/photo-" + id + "?w=" + w + "&q=76&auto=format&fit=crop";
const c12Set = (id, ws) => ws.map(w => c12Pic(id, w) + " " + w + "w").join(", ");
const c12Crop = (id, w, h) => c12Pic(id, w) + "&h=" + h + (id === C12_STORY_A ? "&crop=focalpoint&fp-x=.5&fp-y=.42" : "");
// library photos (Unsplash): keep them free of any wording that says they are our own projects
const C12_STORY_A = "1711098256664-d2ea62e6e376", C12_STORY_B = "1785535573585-8f962fa3cda5";
const C12_STORY = '<section class="c12-story"><div class="c12-story-tx"><p class="hx-eyebrow">Our story</p><h2>We got tired of being let down by agents. So we became one.</h2>' +
  '<p>We&rsquo;re three landlords. Between us we have over 30 years of experience buying, selling and building property, and for most of that time we were the client.</p>' +
  '<p>We&rsquo;ve had the valuation pitched high to win our signature, the fee nobody mentioned until the end, and the calls that never came back.</p>' +
  '<p>So we built the agency we had always looked for.</p>' +
  '<p class="hx-links"><a href="/about">Read our story</a><a href="/our-promise">Our 12 promises</a></p></div>' +
  '<div class="c12-story-ph"><img class="c12-a" src="' + c12Crop(C12_STORY_A, 1200, 1050) + '" srcset="' + [700, 1000, 1400, 1800].map(w => c12Crop(C12_STORY_A, w, Math.round(w * .875)) + " " + w + "w").join(", ") + '" sizes="(max-width:860px) 92vw, 46vw" alt="A modern brick house with dark windows and a block-paved drive" loading="lazy">' +
  '<img class="c12-b" src="' + c12Crop(C12_STORY_B, 800, 600) + '" srcset="' + [400, 800].map(w => c12Crop(C12_STORY_B, w, w * .75) + " " + w + "w").join(", ") + '" sizes="(max-width:860px) 42vw, 21vw" alt="A kitchen with a marble island" loading="lazy"></div>' +
  '<ul class="c12-facts"><li><b>3</b><span>landlords who started the firm</span></li><li><b>30+</b><span>years of property experience between us</span></li><li><b>12</b><span>promises to sellers, in writing</span></li><li><b>1</b><span>named person, from valuation to completion</span></li></ul></section>';
const c12Tile = (cls, href, id, eye, name, line, act) => '<a class="c12-tile ' + cls + '" href="' + href + '"><img src="' + c12Pic(id, 1400) + '" srcset="' + c12Set(id, [700, 1100, 1600]) + '" sizes="(max-width:860px) 92vw, 55vw" alt="" loading="lazy"><span class="c12-tile-tx"><small>' + eye + '</small><b>' + name + '</b><span>' + line + '</span><i>' + act + c12Arrow + '</i></span></a>';
const C12_DO = '<section class="c12-do"><div class="c12-do-head"><h2>What we do</h2><p>Whether it&rsquo;s your home, a shop or an investment, we&rsquo;ll tell you which route suits it best.</p></div><div class="c12-tiles">' +
  c12Tile("c12-big", "/sell#form", "1774156720905-11b4f15b284d", "Estate agency", "Residential sales", "Houses, flats and bungalows, sold on the open market.", "Book a free valuation") +
  c12Tile("", "/commercial#gf", "1692630241967-8e0e62be8a93", "Estate agency", "Commercial sales", "Shops, offices, industrial units and land.", "Value a commercial property") +
  c12Tile("", "/auctions/appraisal", "1654588833369-5174f4640cd2", "First sale around mid 2027", "Property auctions", "Online auctions, sold on a fixed date.", "Get a free auction appraisal") +
  '</div><p class="c12-also"><a href="/developers"><b>Building new homes?</b> Developers' + c12Arrow + '</a><a href="/lettings"><b>Renting out a property?</b> Lettings, launching soon' + c12Arrow + '</a></p></section>';
const C12_RULE = '<blockquote class="c12-rule"><p>If we wouldn&rsquo;t accept it on our own property, we won&rsquo;t ask you to accept it on yours.</p><footer>Our one rule</footer></blockquote>';
// the photo stays still while the page slides over it, so the view seems to rise and sink (CSS only; see .c12-still in home.css)
const c12Sky = (w, more) => "https://images.unsplash.com/photo-1639088653566-0434c047faed?auto=format&fit=crop&q=35&w=" + w + (more || "") + " " + w + "w";
const c12SkyTall = "&ar=9:19&crop=focalpoint&fp-x=.5&fp-y=.4";
const C12_SKY = '<section class="c12-sky c12-still"><picture><source media="(max-aspect-ratio:3/4)" sizes="100vw" srcset="' + [500, 800].map(w => c12Sky(w, c12SkyTall)).join(", ") + '">' +
  '<img sizes="100vw" srcset="' + [1000, 1600, 2000].map(w => c12Sky(w)).join(", ") + '" src="' + c12Sky(1600).split(" ")[0] + '" alt="Rows of brick homes from above in evening light" loading="lazy" fetchpriority="low" decoding="async"></picture>' +
  '<div class="c12-sky-tx"><h2>Let&rsquo;s get yours sold properly.</h2><p>A free written valuation within 72 hours of our visit, for the open market and for auction.</p><p class="c12-sky-bt"><a class="c12-go" href="/book-a-valuation">Book a free valuation</a><a href="/contact">Contact us</a></p></div></section>' +
  '<script>(function(){var s=document.querySelector(".c12-sky-tx");if(!s||!window.IntersectionObserver||matchMedia("(prefers-reduced-motion:reduce)").matches)return;s.classList.add("c12-wait");var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){s.classList.remove("c12-wait");o.disconnect()}},{threshold:.35});o.observe(s)})()</script>' +
  // the bar at the top stays see-through until the white part of the page (Thanby, 24 Dec); the heading and the three cards
  // fade away just before they reach it, so nothing is ever drawn over the logo and menu
  '<script>(function(){var h=document.getElementById("hx-hdr"),b=document.querySelectorAll(".hx-home .hx-hero-in,.hx-home .hx-doors"),z=0;if(!h||!b.length)return;function m(){if(!h.classList.contains("hx-solid"))z=h.offsetHeight;var s=Math.max(0,scrollY),n=Math.min(76,s*1.5);b.forEach(function(e){var y=z-14-e.getBoundingClientRect().top,on=s>0&&y+n>0;e.classList.toggle("c12-fade",on);if(on){e.style.setProperty("--c12y",y.toFixed(1)+"px");e.style.setProperty("--c12n",n.toFixed(1)+"px")}})}addEventListener("scroll",m,{passive:true});addEventListener("resize",m);m()})()</script>';
function c12Home(s) {
  const a = s.indexOf('<main'), z = s.indexOf('</main>', a); if (a < 0 || z < 0) return s;
  let m = s.slice(a, z), after = s.slice(z);
  const cut = (from, to) => { const i = m.indexOf(from), j = to ? m.indexOf(to, i + 1) : m.length; if (i < 0 || j < 0) throw new Error("homepage changed: " + from); const p = m.slice(i, j); m = m.slice(0, i) + m.slice(j); return p; };
  const once = (t, x, y) => { if (t.split(x).length !== 2) throw new Error("homepage changed: " + x); return t.replace(x, () => y); };
  cut('<div class="hx-vline" aria-hidden="true">', '<figure class="hx-full">');
  const street = once(once(cut('<figure class="hx-full">', '<section class="hx-band">'), '</figure>', C12_RULE + '</figure>'), 'class="hx-full"', 'class="hx-full c12-still"');
  let numbers = cut('<section class="hx-band">', '<section class="hx-ours"');
  numbers = once(numbers, '<div class="hx-vline hx-vline-on" aria-hidden="true"></div>', "");
  let sold = cut('<section class="hx-ours"', '<section class="hx-sold hx-sold2"');
  // Regent Drive first, shown large
  const cards = sold.match(/<li class="hx-ours-card">.*?<\/li>/gs) || [], lead = cards.find(c => c.includes("/regent-drive-tividale/"));
  if (cards.length !== 6 || !lead) throw new Error("homepage changed: sold cards");
  sold = once(sold, lead, "").replace(cards.find(c => c !== lead), c => once(lead, "/01-s.jpg", "/01.jpg").replace('class="hx-ours-card"', 'class="hx-ours-card c12-lead"') + c);
  m = once(m, "<h2>Recently sold nearby</h2>", "<h2>Latest local sales</h2>");
  const band = cut('<section class="hx-wa-band">'), btns = band.slice(band.indexOf('<a class="hx-btn'), band.lastIndexOf("</a>") + 4);
  const call = '<p class="c12-talk"><b>Rather talk it through?</b>' + btns + "</p>";
  after = once(after, '<footer id="ae-foot"', C12_SKY + '<footer id="ae-foot"');
  const f = after.indexOf('<div class="gf-copy">'), g = after.indexOf("</ul>", f); if (f < 0 || g < 0) throw new Error("homepage changed: form");
  after = after.slice(0, g + 5) + call + after.slice(g + 5);
  m = once(m, '<section class="hx-sold hx-sold2"', C12_STORY + C12_DO + sold + street + numbers + '<section class="hx-sold hx-sold2"');
  return once(s.slice(0, a), "</head>", '<style id="c12-home">' + C12_HOME_CSS + "</style></head>") + m + after;
}
