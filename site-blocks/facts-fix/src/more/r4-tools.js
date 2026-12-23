// ---- Facts fix, round 4: wrong sums in the shared calculator and tool scripts (stream "ff-tools", 23 December 2026) ----
// The owner asked us to "keep searching for improvements"; the 23 Dec search found these (finding ids "forms-4" etc.).
// All of this is text inside page scripts, so it goes in FF_RULES: the /_po2 optimiser serves those scripts either
// inline in a page or as linked /_po2 bundles, and FF runs FF_RULES on both. Each global rule costs one text search
// on every page, so edits that belong together share one rule (they also then apply together or not at all). Every
// replacement keeps the quotes it matched and adds only single quotes; running a rule twice changes nothing.
// The leading ";" keeps this file safe whatever the file pasted before it ends with.
;(() => {
  FF_RULES.push(
    // forms-7: the 2% stamp duty surcharge for buyers who are not UK resident only applies from £40,000 (Finance Act
    // 2003 Schedule 9A paragraph 2(3); HMRC manual SDLTM09860: "the chargeable consideration is £40,000 or more").
    // The calculators added it at any price (£39,999 gave £799; the right answer is £0). Both copies of the sum: the
    // shared calculator script (RATES) and the /calculators hub (CALC_RATES). The auction buying costs calculator
    // uses the same sum for its stamp duty line.
    [/\(nonRes( \? (?:CALC_)?)RATES\.nonResident : 0\)/g, "(nonRes && price >= 40000$1RATES.nonResident : 0)"],

    // left over from round 3 (guides1#25) and forms-7: the stamp duty band rows were rounded to the nearest pound
    // but the total is rounded down (as HMRC does), so the rows could add up to £1 more than the total. The rows
    // are rounded down too. In the same result, "You may get the (5%) surcharge back ..." was shown to an
    // additional-property buyer even below £40,000, where no surcharge is charged; it now needs £40,000 or more.
    [/return \[band\(x\), gbp\(x\[3\](\)\]; \}\)[\s\S]{0,900}?if \(t === \\?"add\\?")(\) m\.push\(\\?"You may get the )/g,
      "return [band(x), gbp(Math.floor(x[3] + 1e-6)$1 && p >= 40000$2"],

    // forms-4: the auction buying costs calculator took the deposit as a plain 10%. The site says "10% of the price
    // (minimum £5,000)" (/auctions/buying-guide, /auction-guides, /traditional-or-conditional-auction), so a bid
    // under £50,000 showed too small a deposit and too little to pay by 12 noon the next working day. The deposit is
    // now at least £5,000 (never more than the bid) and its row says "Deposit, minimum £5,000" when the minimum
    // applies, "Deposit, the whole price" for a bid of £5,000 or less. The sum and its label are one rule on purpose.
    // Matches the shared script and the /calculators hub, before or after the round 3 "(auction day)" rules have run.
    [/(dep = )p \* dp \/ 100(, fee = [\s\S]{0,600}?\[\\?"Deposit), (\\?" \+ )\+dp\.toFixed\(2\) \+ (\\?")% \((?:auction day|by 12 noon next working day)\)/g,
      "$1Math.min(p, Math.max(p * dp / 100, 5000))$2$3(dep > p * dp / 100 ? (dep === p ? ', the whole price' : ', minimum £5,000') : ', ' + +dp.toFixed(2) + '%') + $4 (by 12 noon next working day)"],

    // forms-14: the home page calculator "Two ways to sell with us" wrote a shortfall as "You would keep about
    // £-2,400" (price £100,000, mortgage £100,000). It now reads "You would need to find about £2,400", and goes back
    // to "You would keep about" when the figure is positive again. The words are only written when they change, so
    // the page is untouched while the figure is positive. The minus sign is only dropped when the words can be
    // changed with it (they are the text just before the figure, as today); if that markup ever changes, the figure
    // keeps its minus sign as before rather than read "You would keep about £2,400" for a shortfall.
    [/g\('us-'\+r\[0\]\+'k'\)\.textContent=cvGbp\(r\[2\]\);/g,
      "(function(k,n){var t=k.previousSibling,s=t&&t.nodeType===3?t.nodeValue.trim():'',A='You would keep about',B='You would need to find about',ok=s===A||s===B,w=Math.round(n)<0?B:A;k.textContent=cvGbp(ok?Math.abs(n):n);if(ok&&s!==w)t.nodeValue=w})(g('us-'+r[0]+'k'),r[2]);"],

    // left over from round 3 (core#13): the price guide fixes of Page lift part "r3-fixes" (PL_R3_PG_A and PL_R3_PG_B
    // there) only reach the script while /price-guide serves it inline. The same edits here also reach the linked
    // bundle (/_po2/b1qqdfdc.*.js), so they hold if the optimiser starts to serve /price-guide from it. The edits are
    // that part's, character for character, as one rule (one text search a page instead of seven), so here they
    // apply together or not at all. The "/*plr3-pg*/" marker stops both blocks from changing a script twice (Page
    // lift skips a script that has it; this rule skips it too, and its text is gone once either has run). The look
    // of the button and of the two-tile row is in that part's style. What the edits do:
    //  - a part postcode ("ST3 1") is looked up as its district, with a line saying so; a code that is not a real
    //    district but whose shorter form has prices ("ST31") offers "Did you mean ST3 1?";
    //  - when only a postcode district is shown, the second tile repeated the first one's figure: it is dropped and
    //    the first tile names the area.
    [new RegExp("(window\\.__eg=1;)(?!\\/\\*plr3-pg\\*\\/)" +
      "([\\s\\S]{0,3000}?h\\+='<div class=\")eg-tiles(\")><div><span>Middle price '([\\s\\S]{0,80}?'in '\\+esc\\(stName\\))(\\)\\+', last 12 months<\\/span>[\\s\\S]{0,300}?)" +
      "(h\\+='<div><span>Middle price in '\\+esc\\(d\\.district\\)\\+' \\('\\+esc\\(d\\.name\\)\\+'\\)<\\/span>[\\s\\S]{0,6000}?)" +
      "v=v\\.toUpperCase\\(\\)\\.replace\\(\\/\\[\\^A-Z0-9\\]\\/g,''\\);([\\s\\S]{0,1500}?Please try again in a minute\\.',true\\);)(return\\}\\s*)say\\(''\\);(m\\.className='eg-msg';render\\(box,d\\);)", "g"),
      "$1/*plr3-pg*/function plr3Alt(box,v){var m=box.querySelector('.eg-msg'),k=/^([A-Z]{1,2}[0-9])([0-9])$/.exec(v),said=m?m.textContent:'';if(!m||!k||' B40 B48 B49 B50 B60 B61 B80 B95 B96 B97 B98 B99 ST55 WV15 WV16 WV98 WV99 DY10 DY11 DY12 DY13 DY14 CV13 CV36 SY14 SY15 SY16 SY17 SY18 SY19 SY20 SY21 SY22 SY23 SY24 SY25 '.indexOf(' '+v+' ')>=0)return;fetch('/price-guide/data?postcode='+encodeURIComponent(k[1])).then(function(x){return x.json()}).then(function(d){if(!d||d.error||m.textContent!==said)return;var alt=k[1]+' '+k[2],btn=document.createElement('button');m.textContent='There is no '+v+' postcode district in our area. Did you mean '+alt+'?';btn.type='button';btn.className='plr3-alt';btn.textContent='Show sold prices for '+k[1]+(d.name?' ('+d.name+')':'');btn.addEventListener('click',function(){var i=box.querySelector('input');if(i)i.value=alt;run(box,alt)});m.appendChild(btn)}).catch(function(){})}" +
      "$2eg-tiles'+(st===d.sec?'':' plr3-t2')+'$3><div><span>Middle price '$4+' ('+esc(d.name)+')'$5if(st===d.sec)$6" +
      "var plr3In=String(v).toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim(),plr3P=/^([A-Z]{1,2}[0-9][A-Z0-9]?) [0-9][A-Z]?$/.exec(plr3In),plr3Was=plr3P?plr3In:'';v=plr3P?plr3P[1]:plr3In.split(' ').join('');" +
      "$7if(d.error==='area')plr3Alt(box,v);$8say(plr3Was?'Showing sold prices for all of '+v+(d.name?' ('+d.name+')':'')+'. For prices near you, enter your full postcode.':'');$9"],
  );

  // forms-14, second part: the fee box on /fees and /sell wrote a negative sum as "£-1,450" (an auction sale of
  // £1,000: the price is below the fee). It now reads "-£1,450". The sum is in the page's own template, in these two
  // pages only. (A price of 0 already shows "Enter a price to see the figures." over the result.)
  const fee = [[/(gbp\(n\) \{ return )'£' \+ Math\.round\(n\)(\.toLocaleString\('en-GB'\); \})/g, "$1(Math.round(n) >= 0 ? '£' : '-£') + Math.abs(Math.round(n))$2"]];
  ffAddPage("/fees", fee);
  ffAddPage("/sell", fee);

  // forms-4, the /calculators hub: the hint under "Deposit" said "Usually 10%." with no word of the minimum that the
  // result row now shows. Plain page text, on this page only.
  ffAddPage("/calculators", [[/(<small>)Usually 10%(\. The conditions of sale for each lot confirm it<)/g, "$1Usually 10%, minimum £5,000$2"]]);
})();
