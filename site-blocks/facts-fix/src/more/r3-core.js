// ---- Facts fix, round 3: main-site text fixes (stream "ff-core", 23 December 2026) ----
// The owner asked on 23 Dec 2026 (01:14-01:16 UK) for "a readthrough of the website to spot bugs and fix them" and "general
// improvements where needed". These rules fix what that readthrough found on main-site pages (not /guides/*, /faq,
// /glossary, /privacy, /cookies, /complaints, /bidder-code-of-conduct). Finding numbers ("core#1") refer to the readthrough
// list. Every replacement keeps the tags and quotes it matched (they are captured, or the matched text has none), so the
// rules are safe in the JSON copy of bundler pages (quotes \" and "</" as "<\u002F") and in JSON-LD. Running them twice
// changes nothing. Pasted after rules.js, so FF_RULES, FF_Q and ffAddPage are in scope; everything else stays inside.
// Text inside the shared page scripts (the photo lightbox, the postcode price tool, the home page calculator and the
// calculators' result rows) goes in FF_RULES, not in page rules: the /_po2 optimiser serves those scripts either inline in
// the page or as linked /_po2 bundles, and FF runs FF_RULES on both (block.js), whatever the bundle is called.
// The leading ";" keeps this file safe whatever the file pasted before it ends with.
;(() => {
  const X = "(?:\\\\u002F|\\/)"; // the "/" of a closing tag, plain or JSON-escaped
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const add = (paths, list) => paths.forEach((p) => ffAddPage(p, list));

  // Main-site pages these rules may touch (legal pages and the stream's other exclusions are left out).
  const MAIN = ["/", "/about", "/acceptable-use", "/accessibility", "/anti-harassment", "/anti-money-laundering", "/areas",
    "/auction-guides", "/auction-help", "/book-a-valuation", "/buy", "/calculators", "/calculators/auction-buying-costs",
    "/calculators/auction-or-estate-agent", "/calculators/cost-of-selling-a-house", "/calculators/rental-yield-calculator",
    "/calculators/stamp-duty-calculator", "/commercial", "/contact", "/developers-and-land", "/estate-agency", "/fees",
    "/how-we-market", "/how-we-market-auction", "/how-we-market-commercial", "/instant-valuation", "/instruct",
    "/landlords-and-investors", "/legal", "/our-promise", "/price-guide", "/probate-property-auction", "/register", "/sell",
    "/sold", "/terms", "/traditional-or-conditional-auction", "/which-route", "/lot-14-32-lode-lane-solihull"];
  const TOWNS = ["birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield",
    "newcastle-under-lyme", "nuneaton", "rugby", "solihull", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield",
    "tamworth", "walsall", "warwickshire", "west-bromwich", "wolverhampton"];
  const SOLD = ["century-way-halesowen", "commercial-building-cradley-heath", "cradley-park-road-netherton",
    "downing-street-halesowen", "drayton-road-longton", "foley-street-fenton", "market-street-longton-1-bed",
    "market-street-longton-3-bed", "mount-pleasant-redditch-hotel", "pitcairn-road-smethwick", "regent-drive-tividale",
    "restaurant-stoke-on-trent", "shenstone-valley-road-halesowen", "takeaway-unit-basford"];
  const ALL = MAIN.concat(TOWNS.map((t) => "/estate-agents-" + t), TOWNS.map((t) => "/property-auction-" + t), SOLD.map((s) => "/sold/" + s));

  // core#8, auction-town#4: our auctions are timed and online, so no "hammer" wording ("when bidding ends" instead).
  // core#20: "floor plan" as two words, as on the rest of the site (file names such as floorplan.png are not touched).
  add(ALL, [
    [/contracts are exchanged when the hammer falls/g, "contracts are exchanged when bidding ends"],
    [/contracts are exchanged the moment the hammer falls/g, "contracts are exchanged the moment bidding ends"],
    [/contracts exchange when the hammer falls/g, "contracts exchange when bidding ends"],
    [/exchange of contracts when the hammer falls/g, "exchange of contracts when bidding ends"],
    [/is binding when the hammer falls/g, "is binding when bidding ends"],
    [/with exchange when the hammer falls/g, "with exchange when bidding ends"],
    [/when the hammer falls at or above the reserve/g, "when bidding ends at or above the reserve"],
    [/run the full campaign and sell under the hammer while/g, "run the full campaign and sell at auction while"],
    [/(>)The hammer falls and contracts exchange(<)/g, "$1Bidding ends and contracts exchange$2"],
    [/(Photography, )floorplan,/g, "$1floor plan,"],
    [/(<h2>)Floorplan(<)/g, "$1Floor plan$2"],
    [/(aria-label=\\?")Floorplan and location/g, "$1Floor plan and location"],
    [/(alt=\\?")Floorplan of /g, "$1Floor plan of "],
    [/Example floorplan/g, "Example floor plan"],
    [/(<figcaption>)Floorplan(<)/g, "$1Floor plan$2"],
  ]);
  // core#20, same fix in the shared photo lightbox script (its caption "Floorplan, 1 of 3" and its alt text).
  FF_RULES.push(
    [/(alt:plan\.alt\|\|')Floorplan(')/g, "$1Floor plan$2"],
    [/(it\.plan\?')Floorplan(, ')/g, "$1Floor plan$2"],
  );

  // The 404 page (any unknown address) still carries an old copy of the "auction or estate agent" calculator script.
  // These two strings exist nowhere else.
  FF_RULES.push(
    [/'Our fee: 1\.5% \+ VAT, minimum £2,000 \+ VAT',\['The sale is binding when the hammer falls',/g,
      "'Our fee: £350 entry fee, then 1.5% (minimum £2,100)',['The sale is binding when bidding ends (traditional)',"],
    [/'1\.5% \+ VAT, min £2,000 \+ VAT'\]/g, "'1.5%, min £2,100, plus £350 entry fee']"],
  );

  // core#1: never "Sold by Assured Estates": the facts list on the sold pages drops its "Sold by / Assured Estates" row.
  FF_RULES.push([new RegExp("<div><dt>Sold by<" + X + "dt><dd>Assured Estates<" + X + "dd><" + X + "div>", "g"), ""]);
  // The shared postcode price tool's "outside our area" message read "We have sold prices for ..." (sold-price data, but it
  // reads as a sales claim). Inside a single-quoted script string; no quotes added.
  FF_RULES.push(
    [/'We have sold prices for Staffordshire and the Midlands\. '/g, "'Our sold-price figures cover Staffordshire and the Midlands. '"],
  );

  // core#3: the buyer fee is a flat £2,400 (the £235 admin fee is added in the result), not "by price band" (static HTML;
  // the calculator script always uses £2,400 + £235 and does not read this read-only field's value). Short enough to show
  // whole in the half-width field on a phone.
  ffAddPage("/calculators/auction-buying-costs", [
    [/(<input type=\\?"text\\?" id=\\?"gc-fu\\?" value=\\?")By price band(\\?" readonly>)/g, "$1£2,400 flat$2"],
    // auction-town#2: deposit timing as in /auction-terms ("You pay a holding deposit, our buyer fee and the admin fee by
    // card when the lot ends, and the rest of the deposit ... by 12 noon on the next working day"). This page is for
    // traditional lots only (flat £2,400 buyer fee).
    [new RegExp("(<li><b>)On auction day:(<" + X + "b>) the deposit, usually 10% of your bid, and the auction house" + FF_Q + "s buyer" + FF_Q + "s fee\\.", "g"),
      "$1When bidding ends:$2 a holding deposit, our £2,400 buyer fee and the £235 admin fee, by card. The rest of the deposit, usually 10% of your bid in all, follows by 12 noon the next working day."],
    [/On the day you pay £15,000 deposit and £2,635 in fees, including VAT: our £2,400 buyer fee and the £235 admin fee\./g,
      "When bidding ends you pay £2,635 in fees, including VAT (our £2,400 buyer fee and the £235 admin fee), and a holding deposit, with the rest of the £15,000 deposit due by 12 noon the next working day."],
    [/(<legend>)Deposit on the day(<)/g, "$1Deposit$2"],
    [/(<p class=\\?"px-lede\\?">)See what you would pay on auction day and in total if your bid wins: the deposit, the buyer(?:'|&#39;|’|&rsquo;)s fee, stamp duty and your solicitor\./g,
      "$1See what you would pay in total if your bid wins, and when: the deposit, our buyer fee and admin fee, stamp duty and your solicitor."],
    // the meta description, og:description and the JSON-LD description (one text, three copies)
    [/Work out what you pay on auction day and the full cost of buying a property at auction:/g,
      "Work out what you pay when you win and the full cost of buying a property at auction:"],
  ]);
  ffAddPage("/calculators", [
    [new RegExp("(What you)(" + FF_Q + ")(d pay) on auction day and in total if you win a lot with us\\.", "g"), "$1$2$3 in total, and when, if you win a lot with us."],
  ]);
  // The "Auction buying costs" card in the calculators menu (on /calculators and the calculator pages).
  add(ALL, [[/(<span>)What to pay on the day and in total\.(<)/g, "$1What to pay in total, and when.$2"]]);

  // core#9: viewings are accompanied by us or shown by the seller; portals "including", as the site says elsewhere.
  ffAddPage("/commercial", [
    [/Accompanied viewings and every offer reported to you/g, "Viewings accompanied by us or shown by you, and every offer reported to you"],
  ]);
  ffAddPage("/developers-and-land", [
    [/with professional photographs, a floor plan, accompanied viewings and listings on Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home\.co\.uk\./g,
      "with professional photographs, a floor plan and viewings accompanied by us or shown by you. We use the major property portals, including Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home.co.uk."],
  ]);

  // core#10: the selling-costs calculator has no fee box (it uses our 1.2%), and stamp duty does not apply to a sale.
  ffAddPage("/calculators/cost-of-selling-a-house", [
    [/Put in the price you hope for, the fee you have been quoted and what is left on the mortgage, and see what you would walk away with\./g,
      "Put in the price you hope for and what is left on the mortgage, and see what you would walk away with after our 1.2% fee."],
    [new RegExp(" Stamp duty rates come from <a href=\\\\?\"https://www\\.gov\\.uk/stamp-duty-land-tax/residential-property-rates\\\\?\" target=\\\\?\"_blank\\\\?\" rel=\\\\?\"noopener\\\\?\">GOV\\.UK<" + X + "a>\\.", "g"), ""],
  ]);

  // core#15: the footer links to LinkedIn, Facebook, Instagram and TikTok (live, 23 Dec 2026), and nothing links to
  // Trustpilot.
  ffAddPage("/terms", [
    [/such as WhatsApp, Instagram, TikTok, Trustpilot, property portals and government sites\./g,
      "such as WhatsApp, LinkedIn, Facebook, Instagram, TikTok, property portals and government sites."],
  ]);

  // core#16: one date on the terms of business (the page ends "Last updated 22 December 2026.").
  ffAddPage("/terms-of-business", [
    [new RegExp("(<span>)Updated 1 December 2026(<" + X + "span>)", "g"), "$1Updated 22 December 2026$2"],
  ]);

  // core#18: no "we will reply": point to the phone and WhatsApp.
  ffAddPage("/accessibility", [
    [/If you find something that does not work for you, please tell us which page it was on and what you were trying to do\. We will reply, and we will put it right as quickly as we can\./g,
      "If you find something that does not work for you, call 0121 815 0208 or message us on WhatsApp and tell us which page it was on and what you were trying to do. We will put it right as quickly as we can."],
    [/Message us on WhatsApp and we will reply\./g, "Call 0121 815 0208 or message us on WhatsApp, 8am to 6pm, Monday to Saturday."],
  ]);

  // core#19: one marketing length on the probate page (about four weeks, auction in week 5); inheritance tax is due by
  // the end of the sixth month after the death (GOV.UK). auction-town#2: deposit timing as in /auction-terms.
  ffAddPage("/probate-property-auction", [
    [new RegExp("(<b>)Four to six weeks of marketing\\.(<" + X + "b>)", "g"), "$1About four weeks of marketing.$2"],
    [/Inheritance tax is due six months after the death,/g, "Inheritance tax is due by the end of the sixth month after the death,"],
    [/the buyer is legally bound, pays a 10% deposit and completes in 28 days\./g,
      "the buyer is legally bound, pays a 10% deposit (a holding deposit straight away, the rest by 12 noon the next working day) and completes in 28 days."],
  ]);

  // core#20: a question that dates on 1 January; step 1 matches "a written valuation within 72 hours".
  // auction-town#2: deposit timing as in /auction-terms.
  ffAddPage("/sell", [
    [/What should I know about selling a house in Staffordshire in 2026\?/g, "What should I know about selling a house in Staffordshire?"],
    [new RegExp("(>)Step 1, day 0 to 1(<" + X + "div>)", "g"), "$1Step 1, days 0 to 3$2"],
    [/On a traditional lot the buyer pays a 10% deposit on the day and completes in 28 days\./g,
      "On a traditional lot the buyer pays a 10% deposit by 12 noon the next working day and completes in 28 days."],
  ]);

  // core#21: a missing word.
  ffAddPage("/instruct", [
    [new RegExp("(our commitments are on <a href=\\\\?\"/our-promise\\\\?\">our promise)(<" + X + "a>)", "g"), "$1 page$2"],
  ]);

  // auction-town#1, #5: the Solihull auction page charges a £350 entry fee like every other town page, and its
  // breadcrumb reads "Home / Auctions / Solihull" like theirs.
  ffAddPage("/property-auction-solihull", [
    [new RegExp("(font-size:34px\\\\?\">)£0(<" + X + "div><div style=\\\\?\"font-size:14px;color:#56606A;margin-top:4px\\\\?\">)upfront, and nothing if the lot doesn" + FF_Q + "t sell", "g"),
      "$1£350$2entry fee covers photos and marketing; the rest is paid on completion"],
    [new RegExp("(<a href=\\\\?\")/areas(\\\\?\">)Property auctions by area(<" + X + "a><span>/<" + X + "span>)<a href=\\\\?\"/areas\\\\?\">(?:West )?Midlands<" + X + "a><span>/<" + X + "span>", "g"),
      "$1/auctions$2Auctions$3"],
    // auction-town#24: the title as on the other 19 town pages (HTML and JSON copies, title and og:title).
    [/(<title>)Property auction Solihull, plus estate agency(<)/g, "$1Sell your house at auction in Solihull | Assured Estates$2"],
    [/(og:title\\?" content=\\?")Property auction Solihull, plus estate agency(?: \| Assured Estates)?(\\?")/g,
      "$1Sell your house at auction in Solihull | Assured Estates$2"],
    // auction-town#5: the H1 as on the other town pages ("Property auctions in Birmingham"); the rest of the old H1
    // sentence moves to the start of the paragraph under it, so no words are lost. Each copy keeps its own ending.
    [new RegExp("(<h1 style=\\\\?\"font-family:DM Sans,Helvetica,Arial,sans-serif;font-weight:800;font-size:52px;line-height:1\\.04;letter-spacing:-\\.015em;margin-top:14px;text-wrap:pretty\\\\?\">)" +
      "Property auction Solihull: sell or buy in about five weeks, with the fee on the page\\. Or sell on the open market with our estate agency (for 1\\.2%|with every fee published)\\." +
      "(<" + X + "h1>(?:\\s|\\\\n)*<p style=\\\\?\"font-size:19px;line-height:1\\.6;color:#56606A;margin-top:24px\\\\?\">)(We sell across the borough,)", "g"),
      "$1Property auctions in Solihull$3Sell or buy in about five weeks, with the fee on the page, or sell on the open market with our estate agency $2. $4"],
  ]);

  // auction-town#2: the auction buying costs calculator said the whole deposit is paid "on auction day". Per /auction-terms
  // the fees and a holding deposit are paid when the lot ends and the rest of the deposit by 12 noon the next working day.
  // The row labels come from the shared calculator script (inline in the page or a linked /_po2 bundle, so FF_RULES);
  // the headline label is static HTML. The /guides pages carry the same script: r3-guides.js has the same two label rules
  // for its 12 guides, which then find nothing left to change (same wording, so no clash).
  FF_RULES.push(
    [/(\\?"% \()auction day(\)\\?")/g, "$1by 12 noon next working day$2"],
    [/(Buyer fee and admin fee incl\. VAT \()auction day(\))/g, "$1when bidding ends$2"],
  );
  add(ALL, [[/(>)To pay on auction day(<)/g, "$1To pay by 12 noon the next working day$2"]]);

  // auction-town#2: the deposit on a traditional lot, as /auction-terms sets it out: "You pay a holding deposit, our buyer
  // fee and the admin fee by card when the lot ends, and the rest of the deposit ... by 12 noon on the next working day."
  ffAddPage("/auction-guides", [
    [/10% of the price \(minimum £5,000\) when bidding ends\./g, "10% of the price (minimum £5,000): a holding deposit when bidding ends, the rest by 12 noon the next working day."],
    [/On a traditional lot, yes: contracts are exchanged when bidding ends, and you pay the deposit and fees that day\./g,
      "On a traditional lot, yes: contracts are exchanged when bidding ends. You pay our fees and a holding deposit by card straight away, and the rest of the deposit by 12 noon the next working day."],
  ]);
  ffAddPage("/traditional-or-conditional-auction", [
    [/Contracts are exchanged there and then, the buyer pays a 10% deposit \(minimum £5,000\), and completion/g,
      "Contracts are exchanged there and then, the buyer pays a 10% deposit (minimum £5,000), part of it straight away and the rest by 12 noon the next working day, and completion"],
    [/Speed: the buyer pays the deposit that day, and completion/g, "Speed: the buyer pays the deposit by 12 noon the next working day, and completion"],
    [/Money on the day: a 10% deposit \(minimum £5,000\) and our fees when bidding ends, and the rest on completion,/g,
      "Money straight away: our fees and a holding deposit when bidding ends, the rest of the 10% deposit (minimum £5,000) by 12 noon the next working day, and the balance on completion,"],
  ]);
  ffAddPage("/lot-14-32-lode-lane-solihull", [
    [new RegExp("(<span style=\\\\?\"color:#56606A\\\\?\">)Deposit on the day(<" + X + "span><b>10%, minimum £5,000<)", "g"), "$1Deposit$2"],
  ]);
  ffAddPage("/property-auction-nuneaton", [
    [/On a traditional lot, the buyer pays a deposit when the hammer falls and contracts are exchanged, and the rest on completion, usually 28 days later\./g,
      "On a traditional lot, contracts are exchanged when bidding ends: the buyer pays a holding deposit straight away and the rest of the deposit by 12 noon the next working day, then the rest of the price on completion, usually 28 days later."],
  ]);

  // auction-town#13: the help centre agrees with the buying guide (one registration per auction; a card amount may be set
  // aside when you register and is released after the auction; accounts are made with "Create a free account").
  ffAddPage("/auction-help", [
    [/Choose Register on any lot page, enter your name, email and phone number, and set a password\./g,
      "Choose Create a free account, enter your details and set a password."],
    [/A hold is placed on your card when you register for a lot\. It isn(?:'|&#39;|’|&rsquo;)t a payment\./g,
      "You register once for each auction, and your bank may set aside the amount that would be due if you win. Nothing is taken unless you do."],
    [/(When is the hold released\?<\/h3><p>)When the lot ends, if you didn(?:'|&#39;|’|&rsquo;)t win\./g, "$1After the auction, if you didn't win."],
  ]);

  // auction-town#14: the entry fee is a seller fee, so "no commission" rather than "no seller fee".
  ffAddPage("/property-auction-burton-upon-trent", [
    [/There is no seller fee\.( The £350 entry fee isn)/g, "There is no commission to pay.$1"],
  ]);

  // auction-town#15: four to six weeks of marketing (as the stat tile says), which makes eight to ten weeks to
  // completion; "traditional" is one of our auction types, so the open-market comparison says "open-market sale".
  ffAddPage("/property-auction-stoke-on-trent", [
    [/Usually six to eight weeks from instruction to money in the bank: about four weeks of marketing,/g,
      "Usually eight to ten weeks from instruction to money in the bank: four to six weeks of marketing,"],
    [/A traditional sale with a mortgage buyer often takes three to six months\./g, "An open-market sale with a mortgage buyer often takes three to six months."],
  ]);

  // auction-town#7: the Stoke-on-Trent estate agents page had two headings "Recently sold in Stoke-on-Trent".
  ffAddPage("/estate-agents-stoke-on-trent", [
    [new RegExp("(<h3>)Recently sold in Stoke-on-Trent(<" + X + "h3><p class=\\\\?\"eg-i\\\\?\">The latest sales on HM Land Registry)", "g"),
      "$1Latest Land Registry sales in Stoke-on-Trent$2"],
  ]);

  // auction-town#8: 8 estate agents pages still showed the September 2026 UK House Price Index; the other 12 town pages
  // and every auction twin show October 2026. Figures below are October 2026 (and October 2025) from the UK HPI open
  // data (landregistry.data.gov.uk/data/ukhpi), rounded to the nearest £1,000 as the other pages do (the Stoke-on-Trent
  // page gives exact figures, so it keeps them exact). England, October 2026: £292,415, shown as £292,000 everywhere.
  const cell = (label, from, to) => [new RegExp("(<td>(?:<b>)?" + esc(label) + "(?:<" + X + "b>)?<" + X + "td><td>(?:<b>)?)" + esc(from) + "(?=(?:<" + X + "b>)?<" + X + "td>)", "g"), "$1" + to];
  const src = [/(\(HM Land Registry and ONS\), )September 2026, provisional\./g, "$1October 2026, provisional."];
  const eng = [/(The England average was )£292,998\./g, "$1£292,000."];
  ffAddPage("/estate-agents-birmingham", [
    [/(<th>Birmingham, )September 2026(<)/g, "$1October 2026$2"],
    cell("Flat or maisonette", "£145,000", "£144,000"), cell("First-time buyers", "£213,000", "£212,000"),
    [/Prices were broadly flat over the year \(£234,000 in September 2025\)\./g, "Down 0.7% on a year earlier (£236,000 in October 2025)."],
    eng, src,
  ]);
  ffAddPage("/estate-agents-coventry", [
    [/(<th>Coventry, )September 2026(<)/g, "$1October 2026$2"],
    cell("All homes", "£227,000", "£228,000"), cell("Detached", "£409,000", "£413,000"), cell("Semi-detached", "£268,000", "£269,000"),
    cell("Terraced", "£211,000", "£212,000"),
    [/Up 3\.5% on a year earlier \(£219,000 in September 2025\)\./g, "Up 3.9% on a year earlier (£220,000 in October 2025)."],
    eng, src,
  ]);
  ffAddPage("/estate-agents-solihull", [
    [/(<th>Solihull, )September 2026(<)/g, "$1October 2026$2"],
    cell("All homes", "£332,000", "£336,000"), cell("Detached", "£592,000", "£601,000"), cell("Semi-detached", "£347,000", "£351,000"),
    cell("Terraced", "£265,000", "£268,000"), cell("Flat or maisonette", "£181,000", "£183,000"),
    [/A little below a year earlier \(£335,000 in September 2025\), and above the England average of £292,998\./g,
      "Up 0.2% on a year earlier, and above the England average of £292,000."],
    src,
  ]);
  ffAddPage("/estate-agents-staffordshire", [
    [/(<th>Area, )September 2026(<)/g, "$1October 2026$2"],
    cell("Staffordshire (county)", "£251,000", "£250,000"), cell("Lichfield", "£340,000", "£334,000"), cell("Stafford", "£260,000", "£258,000"),
    // Tamworth (£241,000) now comes above Cannock Chase (£239,000): the two rows swap, highest first as before.
    [new RegExp("(<td>)Cannock Chase(<" + X + "td><td>)£240,000(<" + X + "td><" + X + "tr><tr><td>)Tamworth(<" + X + "td><td>)£239,000(<)", "g"),
      "$1Tamworth$2£241,000$3Cannock Chase$4£239,000$5"],
    cell("East Staffordshire", "£230,000", "£232,000"), cell("Staffordshire Moorlands", "£224,000", "£223,000"),
    cell("Newcastle-under-Lyme", "£198,000", "£200,000"),
    eng, src,
  ]);
  ffAddPage("/estate-agents-stoke-on-trent", [
    [/(<th>Average price, )September 2026(<)/g, "$1October 2026$2"],
    cell("Stoke-on-Trent", "£150,767", "£153,538"), cell("Newcastle-under-Lyme", "£197,856", "£200,100"),
    cell("Staffordshire Moorlands", "£224,116", "£222,551"), cell("Stafford", "£260,007", "£257,640"),
    [/The average price in the city was £150,767 in September 2026 \(UK House Price Index\)\./g,
      "The average price in the city was £153,538 in October 2026 (UK House Price Index)."],
  ]);
  ffAddPage("/estate-agents-walsall", [
    [/(<th>Walsall, )September 2026(<)/g, "$1October 2026$2"],
    cell("Flat or maisonette", "£124,000", "£123,000"),
    [/Up 5\.6% on a year earlier \(£209,000 in September 2025\)\./g, "Up 4.9% on a year earlier (£211,000 in October 2025)."],
    eng, src,
  ]);
  ffAddPage("/estate-agents-warwickshire", [
    [/(<th>Area, )September 2026(<)/g, "$1October 2026$2"],
    cell("Stratford-on-Avon", "£399,000", "£397,000"), cell("Warwick (incl. Leamington and Kenilworth)", "£376,000", "£374,000"),
    cell("Rugby", "£277,000", "£283,000"), cell("North Warwickshire", "£274,000", "£270,000"), cell("Nuneaton and Bedworth", "£223,000", "£224,000"),
    eng, src,
  ]);
  ffAddPage("/estate-agents-wolverhampton", [
    [/(<th>Wolverhampton, )September 2026(<)/g, "$1October 2026$2"],
    cell("All homes", "£216,000", "£218,000"), cell("Detached", "£345,000", "£347,000"), cell("Semi-detached", "£231,000", "£233,000"),
    cell("Terraced", "£186,000", "£187,000"),
    [/Up 2\.3% on a year earlier \(£212,000 in September 2025\)\./g, "Up 2.8% on a year earlier (£212,000 in October 2025)."],
    eng, src,
  ]);

  // other#13: structured data copied from other pages. /commercial's only breadcrumb pointed at the glossary; the three
  // "how we market" pages carry the same copied breadcrumb next to their own correct one.
  ffAddPage("/commercial", [
    [/("@type":"ListItem","position":2,"name":")Glossary(","item":"https:\/\/assuredestates\.co\.uk\/)glossary(")/g, "$1Commercial$2commercial$3"],
  ]);
  add(["/how-we-market", "/how-we-market-commercial", "/how-we-market-auction"], [
    [/<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"BreadcrumbList","itemListElement":\[\{"@type":"ListItem","position":1,"name":"Home","item":"https:\/\/assuredestates\.co\.uk\/"\},\{"@type":"ListItem","position":2,"name":"Glossary","item":"https:\/\/assuredestates\.co\.uk\/glossary"\}\]\}<\/script>/g, ""],
  ]);

  // other#14: "West Midlands" is not how we name our area; the areaServed lists already name the places.
  add(["/", "/fees", "/sell", "/probate-property-auction", "/property-auction-solihull", "/lot-14-32-lode-lane-solihull"], [
    [/,\{(\\?)"@type\1":\1"Place\1",\1"name\1":\1"West Midlands\1"\}/g, ""],
    [/(\\?"Birmingham\\?"),\\?"West Midlands\\?"/g, "$1"],
  ]);
  ffAddPage("/", [
    [/,\{"@type":"AdministrativeArea","name":"West Midlands"\}/g, ""],
  ]);

  // /fees: "hammer price" is live-room wording; our page says "winning bid" elsewhere.
  ffAddPage("/fees", [
    [/(is a percentage added to the )hammer price/g, "$1winning bid"],
  ]);

  // auction-town#8 (home page calculator): its "average price" buttons used the September 2026 UK HPI, as its note said.
  // October 2026, same source: Staffordshire £250,248, West Midlands region £251,745, England £292,415. The calculator is a
  // shared script (inline on the home page or the linked /_po2 bundle), so these are FF_RULES.
  FF_RULES.push(
    [/(\["Staffordshire average", )250979(\])/g, "$1250248$2"],
    [/(\["West Midlands average", )250355(\])/g, "$1251745$2"],
    [/(\["England average", )292998(\])/g, "$1292415$2"],
    [/(Average prices: UK House Price Index, )September 2026( \(HM Land Registry\)\.)/g, "$1October 2026$2"],
  );

  // /fees: a leftover text swap in a page script still held "1.5% + VAT at auction" (fees include VAT). The text it looks
  // for is no longer on the page, so dropping the pair changes nothing on screen.
  ffAddPage("/fees", [
    [/\["Our fees: 1\.2% on the open market, 1\.5% \+ VAT at auction\.","Our fees: 1\.2% for homes, 2\.4% for commercial property, 1\.5% \+ VAT at auction\."\],/g, ""],
  ]);

  // auction-town#24, other#17: titles in sentence case, " | Assured Estates" where it fits, about 65 characters at most;
  // descriptions of 160 characters at most, keeping the key phrase.
  const T = (s) => new RegExp("(<title>|<meta property=\\\\?\"og:title\\\\?\" content=\\\\?\")" + s + "(?=<|\\\\?\")", "g");
  [["burton-upon-trent", "Burton upon Trent"], ["leamington-spa", "Leamington Spa"], ["staffordshire", "Staffordshire"],
    ["stoke-on-trent", "Stoke-on-Trent"], ["sutton-coldfield", "Sutton Coldfield"], ["west-bromwich", "West Bromwich"],
    ["wolverhampton", "Wolverhampton"]].forEach(([slug, name]) => ffAddPage("/property-auction-" + slug, [
    [T("Sell Your House at Auction in " + esc(name)), "$1Sell your house at auction in " + name + " | Assured Estates"],
  ]));
  ["dudley", "rugby"].forEach((t) => ffAddPage("/estate-agents-" + t, [
    [/(: clear fees, no sale no fee) \| Assured Estates(?=<|\\?")/g, "$1"],
  ]));
  ["staffordshire", "stoke-on-trent"].forEach((t) => ffAddPage("/estate-agents-" + t, [
    [/Independent Estate Agents in (Staffordshire|Stoke-on-Trent)(?=<|\\?")/g, "Independent estate agents in $1"],
  ]));
  ffAddPage("/auction-guides", [
    [/Auction guide hub: buying and selling at auction \| Assured Estates/g, "Auction guides: buying and selling at auction | Assured Estates"],
  ]);
  ffAddPage("/commercial", [
    [/Commercial property sales in Staffordshire and the Midlands \| Assured Estates/g, "Commercial property sales in Staffordshire and the Midlands"],
    [/Sell a shop, office, mixed-use building, land or going concern with Assured Estates\. A free written appraisal, a clear recommendation between the open market and auction, and every cost set out before you sign\./g,
      "Sell a shop, office, mixed-use building, land or going concern. A free written appraisal, advice on open market or auction, and every cost before you sign."],
  ]);
  ffAddPage("/sell", [
    [/Sell your house in Staffordshire (&amp;|&) the Midlands \| Clear, published fees(?: \| Assured Estates)?/g, "Sell your house in Staffordshire $1 the Midlands | Assured Estates"],
  ]);
  ffAddPage("/sold/cradley-park-road-netherton", [
    [/Cradley Park Road, Netherton, Dudley: sold for £220,000 \| Assured Estates/g, "Cradley Park Road, Netherton: sold for £220,000 | Assured Estates"],
  ]);
  ffAddPage("/sold/shenstone-valley-road-halesowen", [
    [/(Shenstone Valley Road, Halesowen: sold for £315,000) \| Assured Estates/g, "$1"],
  ]);
  ffAddPage("/traditional-or-conditional-auction", [
    [/(<title>|<meta property="og:title" content=")Traditional or conditional auction\? Pros and cons for sellers and buyers \| Assured Estates/g, "$1Traditional or conditional auction? Pros and cons"],
  ]);
  ffAddPage("/acceptable-use", [
    [/The rules for everyone with an account on the Assured Estates website or online auction platform: one account each,/g,
      "The rules for everyone with an account on our website or online auction platform: one account each,"],
  ]);
  ffAddPage("/auction-help", [
    [/Quick answers for bidders at Assured Estates online property auctions: your account, ID checks, cards and holds, timed bidding,/g,
      "Quick answers for bidders at our online property auctions: accounts, ID checks, card holds, timed bidding,"],
  ]);
  ffAddPage("/how-we-market", [
    [/Professional photographs, a measured floor plan, viewings and an update every Friday\. (We use the major property portals, including Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home\.co\.uk\.)(?=\\?")/g,
      "Photos, a floor plan, viewings and a Friday update. $1"],
  ]);
  ffAddPage("/how-we-market-commercial", [
    [/(Professional photographs, details written for commercial buyers and )an update every Friday\.( We use the commercial property portals, including CoStar and NovaLoca\.)(?=\\?")/g,
      "$1a Friday update.$2"],
  ]);
  ffAddPage("/which-route", [
    [/Not sure whether to sell your home through an estate agent or at auction\? Answer five quick questions/g,
      "Not sure whether to sell through an estate agent or at auction? Answer five quick questions"],
  ]);
})();
