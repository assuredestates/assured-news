// ---------- Polish v2 (21 December 2026) ----------
// Small design, speed and accessibility fixes the owner chose on 21 December 2026 (thread "Polish site design and
// speed"; card answer "Keep headline, fixes 1 to 7"). It wraps the finished Worker, so it sees each page last.
// What it does, on HTML pages only:
//  - every page: one <style id="po2-css"> before </head>; a "Skip to content" link after <body> pointing at the
//    first <main> (pages without <main> get no skip link); aria-label="Menu" on the header menu button; one small
//    script before </body> that folds the link list above the footer into tap-to-open rows on phones.
//  - homepage: a "Get a free valuation" button under the hero line; "How we market your home" moved above its
//    button so the three service buttons line up; phone-sized photo choices (sizes) for four photos.
//  - /sell: the photo at the top gets a phone-sized version and is fetched early (preload), as it is the
//    largest thing on the page and was only found once the page's script had run.
//  - pages built from a bundler template (/sell, /fees, ...): the style, script and menu label go into the
//    template as well, because those pages replace themselves with it when they load.
// Every change is an exact string. If a string is not on the page (someone changed it), that change is skipped.
// Source, tests and pictures: site-blocks/polish/ in the assured-news repository.
// OFF SWITCH: set PO2_ON to false. Nothing else needs undoing.
const PO2_ON = true;
// Ease-of-use fixes (21 Dec 2026 evening): the hidden last tile of numbered lists, calculator note width, keyboard
// access to the homepage sold strip. OFF SWITCH for this part only: set PO2_UX to false.
const PO2_UX = true;
// Social logos (21 Dec 2026: 21:12 "Add a link to our LinkedIn page", 21:31 "logos in black and white transparent, put
// blank holders in for facebook, instagram, tiktok, X"): a row of one-colour logos in the footer (white) and on /contact
// (black), plus a LinkedIn line on /about. A logo with an address is a link; a logo with '' is a holder (shown, not a
// link) until the address is filled in here. OFF SWITCH for this part only: set PO2_SOCIAL to false.
const PO2_SOCIAL = true;
const PO2_LI_URL = 'https://www.linkedin.com/company/147104509';
const PO2_SOCIAL_LIST = [
  ['LinkedIn', '', '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>'],
  ['Facebook', '', '<path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/>'],
  ['Instagram', '', '<rect x="2" y="2" width="20" height="20" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.4" r="1.35"/>'],
  ['TikTok', '', '<path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>'],
];
// Light link band above the footer (21 Dec 2026, 22:35 UTC ask). OFF SWITCH for this part only: set PO2_BOTTOM to false.
const PO2_BOTTOM = true;
// Luxurious scrolling (23 Dec 2026 11:36 UTC ask): gentle fade-ups, photo settle, hero drift, gliding in-page links. OFF SWITCH for this part only: set PO2_MOTION to false.
const PO2_MOTION = true;
const PO2_CSS = ".po2-skip{position:fixed;left:12px;top:-80px;z-index:2147483000;background:#1E2328;color:#fff!important;padding:14px 20px;font:600 15px/1 Inter,system-ui,sans-serif;text-decoration:none!important;border-radius:0}.po2-skip:focus{top:12px}#po2-main:focus,#po2-main:focus-visible{outline:none!important;box-shadow:none!important}html.rs :focus-visible{outline:2px solid #2F4558!important;outline-offset:2px!important;box-shadow:0 0 0 2px #fff!important}html.rs body :is(a[href*=\"wa.me/\"][class*=btn],a.gf-wa,a.us-wa,a.iv-wabtn,a.lb-wabtn,a.ae-mm-wa):not(.hx-wa):not(#po2n1):not(#po2n2):not(#po2n3):not(#po2n4),html.rs body :is(a[href*=\"wa.me/\"][class*=btn],a.gf-wa,a.us-wa,a.iv-wabtn,a.lb-wabtn,a.ae-mm-wa):not(.hx-wa):not(#po2n1):not(#po2n2):not(#po2n3):not(#po2n4) *{color:#0B2416!important}html.rs .hx-home a.hx-cta:not(#po2n1):not(#po2n2){display:flex;width:max-content;align-items:center;gap:12px;margin:26px 0 0 clamp(0px,52vw,56%);padding:0 0 5px;background:none;color:#fff!important;font:500 16px/1.2 Inter,system-ui,sans-serif;text-decoration:none!important;border:0;border-bottom:1px solid rgba(255,255,255,.75);transition:border-color .25s ease,gap .25s ease}html.rs .hx-home a.hx-cta svg{width:30px;height:12px;flex:none}@media (hover:hover){html.rs .hx-home a.hx-cta:not(#po2n1):not(#po2n2):hover{border-bottom-color:#fff}}@media (hover:hover) and (prefers-reduced-motion:no-preference){html.rs .hx-home a.hx-cta:not(#po2n1):not(#po2n2):hover{gap:16px}}@media (max-width:860px){html.rs .hx-home a.hx-cta:not(#po2n1):not(#po2n2){width:max-content;margin:20px auto 0}html.rs .hx-home .hx-hero-in:not(#po2n1){padding-bottom:34px!important}}html.rs body .hx-home .hx-svc3 .hx-svc h2:not(#po2n1):not(#po2n2):not(#po2n3){font-family:Inter,\"Helvetica Neue\",Arial,sans-serif!important;font-weight:600!important;font-size:clamp(22px,1.9vw,27px)!important;line-height:1.15!important;letter-spacing:-.015em!important}html.rs .hx-home .hx-svc3 .hx-svc>figure:not(#po2n1),html.rs .hx-home .hx-svc3 .hx-svc>.hx-svc-tx:not(#po2n1){align-self:stretch;width:100%;min-width:0;box-sizing:border-box}html.rs .hx-home .hx-svc3 .hx-svc-auc:not(#po2n1){background:#DCE6EE!important;color:#1E2328!important}html.rs .hx-home .hx-svc3 .hx-svc-auc .hx-eyebrow:not(#po2n1){color:#2F4558!important;opacity:1!important}html.rs .hx-home .hx-svc3 .hx-svc-auc .hx-btn:not(#po2n1){color:#1E2328!important;border-color:#1E2328!important}html.rs .hx-home .hx-svc3 .hx-svc-auc .hx-svc-tx>p:not(.hx-eyebrow):not(#po2n1){color:#3A424A!important;opacity:1!important}@media (hover:hover){html.rs .hx-home .hx-svc3 .hx-svc-auc a.hx-btn:not(#po2n1):not(#po2n2):hover{background-color:#2F4558!important;border-color:#2F4558!important;color:#fff!important}}html.rs.rs-home .gf-band .gf-cw:not(#po2n1){display:none!important}@media (max-width:700px){html.rs .hx-home .hx-vline:not(#po2n1){display:none!important}html.rs .hx-home .hx-statement:not(#po2n1){padding-top:56px!important}html.rs .hx-home .hx-full img:not(#po2n1){height:auto!important;aspect-ratio:4/3}html.rs .hx-home .egh-row:not(#po2n1){display:flex!important;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin-right:calc(var(--pad,20px)*-1);padding-right:var(--pad,20px);padding-bottom:6px}html.rs .hx-home .egh-row>a:not(#po2n1){flex:0 0 82%;scroll-snap-align:start;min-width:0}html.rs .gl-band.po2-fold .gl-bin:not(#po2n1){display:block!important}html.rs .gl-band.po2-fold .gl-bin>div:not(#po2n1){border-bottom:1px solid #D8DDE2;margin:0!important;padding:0!important}html.rs .gl-band.po2-fold .gl-bin>div>h2:not(#po2n1){margin:0!important;padding:0!important}html.rs body .gl-band.po2-fold h2 .po2-glb:not(#po2n1):not(#po2n2):not(#po2n3){display:flex;width:100%;min-height:50px;justify-content:space-between;align-items:center;padding:14px 0;background:none;border:0;border-radius:0;color:inherit;cursor:pointer;text-align:left;font-family:inherit!important;font-weight:inherit!important;font-size:inherit!important;letter-spacing:inherit!important}html.rs .gl-band.po2-fold .po2-glb::after{content:\"+\";font-weight:300;font-size:24px;line-height:1}html.rs .gl-band.po2-fold .po2-open .po2-glb::after{content:\"\\2212\"}html.rs .gl-band.po2-fold .gl-bin>div:not(.po2-open) ul{display:none!important}html.rs .gl-band.po2-fold .gl-bin>div.po2-open ul{padding-bottom:14px}html.rs .hx-hdr :is(.hx-srch,.hx-wa,.hx-acct,.hx-menu):not(#po2n1){position:relative}html.rs body .hx-hdr :is(.hx-srch,.hx-wa,.hx-acct,.hx-menu):not(#po2n1):not(#po2n2):not(#po2n3)::after{content:\"\"!important;position:absolute!important;inset:-4px!important;top:-4px!important;left:-4px!important;width:auto!important;height:auto!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;opacity:0!important;transform:none!important;display:block!important;pointer-events:auto!important}html.rs body .hx-hdr :is(.hx-srch,.hx-wa,.hx-acct,.hx-menu):not(#po2n1):not(#po2n2):not(#po2n3)::before{display:none!important}}@media (prefers-reduced-motion:no-preference){html.rs .hx-home .hx-rv:not(#po2n1){transform:translateY(10px);transition:opacity .35s ease,transform .35s ease}html.rs .hx-home .hx-rv.hx-in-v:not(#po2n1){transform:none}html.rs .hx-home .hx-rv2:not(#po2n1),html.rs .hx-home .hx-rv3:not(#po2n1){transition-delay:0s}}@media (max-width:999px){html.rs footer#ae-foot .aef-cols>.aef-col:first-child:not(#po2n1):not(#po2n2){max-width:none}}@media (max-width:699px){html body footer#ae-foot:not(#aef-x1):not(#aef-x2):not(#po2n1){padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))!important}}html.rs .hx-home .hx-steps-fee a:last-child:not(#po2n1){margin-left:0;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}@media (max-width:699px){html.rs .hx-home .hx-steps-fee a:last-child:not(#po2n1){display:table;margin-top:10px}}html.rs .hx-home .hx-doors>.hx-door:not(#po2n1){opacity:var(--po2f,1);translate:0 calc((1 - var(--po2f,1)) * -12px)}html.rs .hx-home .hx-doors>.hx-door.po2-gone:not(#po2n1){pointer-events:none}html.rs .hx-home .hx-doors>.hx-door:focus-visible:not(#po2n1){opacity:1;translate:none}html.rs .hx-home .hx-calc .us .us-r:not(#po2n1) .us-k{margin-bottom:8px}html.rs .hx-home .hx-calc .us .us-r:not(#po2n1) .us-fee{margin-bottom:20px}html.rs .hx-home .hx-calc .us .us-r:not(#po2n1) .us-keep{margin-bottom:16px}html.rs .hx-home .hx-calc .us .us-r:not(#po2n1) .us-key{margin-top:14px;margin-bottom:6px}html.rs .hx-home .hx-calc .us .us-r:not(#po2n1) .us-key li{margin-bottom:6px}html.rs .hx-home .hx-calc .us .us-r:not(#po2n1) .us-pts{margin-top:8px;padding-top:14px}html.rs .hx-home .hx-calc .us .us-r:not(#po2n1) .us-pts li{margin-bottom:10px}html.rs .hx-home .hx-calc .us .us-r:not(#po2n1) .us-link{margin-top:10px}html.rs .hx-home .hx-calc .us:not(#po2n1) .us-routes{gap:20px}html.rs .hx-home .hx-calc .us:not(#po2n1) .us-in{margin-bottom:30px}html.rs .hx-home .hx-calc .us:not(#po2n1) .us-msg{margin-top:30px;margin-bottom:10px;line-height:1.55}html.rs .hx-home .hx-calc .us:not(#po2n1) .us-note{margin-bottom:26px;line-height:1.6}html.rs .hx-home .hx-calc .us:not(#po2n1) .us-cta{margin-bottom:24px}html.rs .hx-home .hx-calc #gc.gc:not(#po2n1) .gc-h{margin-bottom:12px}html.rs .hx-home .hx-calc #gc.gc:not(#po2n1) .gc-p{margin-bottom:30px;line-height:1.6}@media (min-width:700px){html.rs .hx-home .hx-calc .us .us-r:not(#po2n1){padding:30px 30px 28px}html.rs .hx-home .hx-calc #gc.gc:not(#po2n1){padding-top:54px;padding-bottom:50px}}@media (min-width:700px) and (max-height:700px){html.rs .hx-home .hx-hero-in:not(#po2n1):not(#po2n2){padding-bottom:196px}html.rs .hx-home a.hx-cta:not(#po2n1):not(#po2n2){margin-top:18px}}@media (min-width:700px){html.rs .hx-home h1.hx-h1:not(#po2n1):not(#po2n2)>span+span{margin-top:.14em}html.rs .hx-home .hx-hero-in .hx-tag:not(#po2n1):not(#po2n2){margin-top:24px}}" + (PO2_UX ? "html body:not(#po2-x):not(#en-x):not(#en-y):not(#en-z) ul.px-tiles>li.px-dark{background:none !important}html body:not(#po2-x) ul.px-tiles>li.px-dark b{color:#1E2328}html body:not(#po2-x) ul.px-tiles>li.px-dark span{color:#56606A}html body:not(#po2-x) ul.px-tiles>li.px-dark b::after{content:\"\\2192\";display:inline-block;margin-left:8px;transition:transform .2s ease}html body:not(#po2-x) ul.px-tiles>li.px-dark a:hover b::after,html body:not(#po2-x) ul.px-tiles>li.px-dark a:focus-visible b::after{transform:translateX(3px)}@media (prefers-reduced-motion:reduce){html body:not(#po2-x) ul.px-tiles>li.px-dark b::after{transition:none}}html.rs main .cx-note p{max-width:76ch}html.rs .hx-home .hx-sold-grid:focus-visible{outline:2px solid #1E2328;outline-offset:4px}html.rs main:not(#po2-x) .eg-list+p.lb-ivl{margin-top:22px !important}" : '') + (PO2_SOCIAL ? "html body footer#ae-foot:not(#aef-x1):not(#aef-x2) .po2-so,html.rs main .po2-so:not(#po2-x){display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:4px!important;margin:26px 0 0 -8px!important;padding:0!important}html body footer#ae-foot:not(#aef-x1):not(#aef-x2) .po2-so-i,html.rs main .po2-so:not(#po2-x) .po2-so-i{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:40px!important;height:40px!important;margin:0!important;padding:0!important;color:#fff!important;background:none!important;border:0!important;text-decoration:none!important;transition:opacity .2s ease}html body footer#ae-foot:not(#aef-x1):not(#aef-x2) .po2-so-i svg,html.rs main .po2-so:not(#po2-x) .po2-so-i svg{display:block!important;width:22px!important;height:22px!important;fill:currentColor!important}html body footer#ae-foot:not(#aef-x1):not(#aef-x2) a.po2-so-i:hover{opacity:.7}html body footer#ae-foot:not(#aef-x1):not(#aef-x2) a.po2-so-i:focus-visible{outline:2px solid #fff!important;outline-offset:2px}html.rs main .po2-so.po2-so-d:not(#po2-x){margin:0 -8px 0 0!important;justify-content:flex-end!important}html.rs main .po2-so.po2-so-d:not(#po2-x) .po2-so-i{color:#1E2328!important}html.rs main .po2-so.po2-so-d:not(#po2-x) a.po2-so-i:hover{opacity:.6}html.rs main .po2-so.po2-so-d:not(#po2-x) a.po2-so-i:focus-visible{outline:2px solid #1E2328!important;outline-offset:2px}@media (prefers-reduced-motion:reduce){.po2-so-i{transition:none!important}}" : '') + (PO2_BOTTOM ? "html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band{background:#F1F3F5!important;color:#3A3D45!important;padding:44px 0 40px!important;margin:0!important;border:0!important;border-top:1px solid #D8DDE2!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band h2{color:#1E2328!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band a{color:#3A3D45!important;text-decoration:none!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band a:hover{color:#1E2328!important;text-decoration:underline!important;text-underline-offset:3px}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band+footer.aef{padding-top:64px!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band.po2-fold{padding:8px 0 16px!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band.po2-fold .po2-glb{color:#1E2328!important}@media (min-width:701px){html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band .gl-bin{display:block!important;max-width:1200px!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band .gl-bin>div{display:grid!important;grid-template-columns:170px 1fr!important;align-items:baseline!important;gap:0 24px!important;padding:16px 0!important;border-top:1px solid #D8DDE2!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band .gl-bin>div:first-child{border-top:0!important;padding-top:0!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band .gl-bin>div:last-child{padding-bottom:0!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band h2{margin:0!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band ul{display:flex!important;flex-wrap:wrap!important;gap:8px 26px!important}html body:not(#en-x):not(#en-y):not(#en-z):not(#po2-x) nav.gl-band a{font-size:14px!important;line-height:1.4!important;padding:0!important}}" : '') + (PO2_MOTION ? "@media (prefers-reduced-motion:no-preference){html.po2-m .po2-r{opacity:0;translate:0 28px}html.po2-m .po2-r.po2-in{opacity:1;translate:none;transition:opacity 1.2s cubic-bezier(.3,.5,.3,1) var(--po2d,0s),translate 1.6s cubic-bezier(.19,1,.22,1) var(--po2d,0s)}html.po2-m .po2-r .po2-z,html.po2-m img.po2-r.po2-z{scale:1.06}html.po2-m .po2-r.po2-in .po2-z,html.po2-m img.po2-r.po2-in.po2-z{scale:1;transition:scale 2s cubic-bezier(.19,1,.22,1) var(--po2d,0s)}html.po2-m img.po2-il{opacity:0}html.po2-m img.po2-ilt{transition:opacity 1.2s cubic-bezier(.3,.5,.3,1)}html.po2-m .po2-hs{animation:po2settle 2.4s cubic-bezier(.22,1,.36,1) both}@supports (animation-timeline:view()){html.po2-m .po2-px{animation:po2settle 2.4s cubic-bezier(.22,1,.36,1) both,po2drift linear both;animation-timeline:auto,view();animation-range:normal,exit 0% exit 100%}}html.rs .hx-home .hx-rv:not(#po2n1):not(#po2n2){transform:translateY(28px);transition:opacity 1.2s cubic-bezier(.3,.5,.3,1),transform 1.6s cubic-bezier(.19,1,.22,1)}html.rs .hx-home .hx-rv.hx-in-v:not(#po2n1):not(#po2n2){transform:none}}@media (prefers-reduced-motion:no-preference) and (min-width:701px){html.rs .hx-home .hx-rv2:not(#po2n1):not(#po2n2){transition-delay:.09s}html.rs .hx-home .hx-rv3:not(#po2n1):not(#po2n2){transition-delay:.18s}}@keyframes po2settle{from{scale:1.07}to{scale:1}}@keyframes po2drift{from{translate:0 0}to{translate:0 22%}}@media print{html.po2-m .po2-r{opacity:1!important;translate:none!important}html.po2-m img.po2-il{opacity:1!important}}" : '');
// Gliding wheel scroll on computers (23 Dec 2026 13:15 UTC ask, "could be smoother"). Needs PO2_MOTION. OFF SWITCH for this part only: set PO2_GLIDE to false.
const PO2_GLIDE = true;
const PO2_JS = (PO2_MOTION ? (PO2_GLIDE ? 'window.__po2g=1;\n' : '') + "(function () {\nvar W = window, D = document, H = D.documentElement;\nif (!('IntersectionObserver' in W) || !W.matchMedia || !H.classList || !D.body || !/(^|\\s)rs(\\s|$)/.test(H.className)) return;\nif (matchMedia('(prefers-reduced-motion: reduce)').matches) return;\nW.__po2m = 1;\nvar VH = 0, io = null, mo = null, EASE = 2000, vy = 0, ly = W.pageYOffset || 0, lt = 0;\nvar LEAF = /^(P|H1|H2|H3|H4|H5|H6|TABLE|FIGURE|IMG|PICTURE|BLOCKQUOTE|FORM|DETAILS|PRE|VIDEO|IFRAME|SVG|CANVAS|A|BUTTON|LABEL|HR|DL)$/;\nvar NOSPLIT = /^(P|H1|H2|H3|H4|H5|H6|TABLE|FORM|FIGURE|BLOCKQUOTE|PRE|DETAILS|A|BUTTON|LABEL|DL)$/;\nvar SKIP = /^(SCRIPT|STYLE|LINK|NOSCRIPT|TEMPLATE|INPUT|SELECT|TEXTAREA|BR|META|FOOTER|HEADER|ELEVENLABS-CONVAI)$/;\nfunction bad(k, c) {\nif (SKIP.test(k.tagName) || k.hasAttribute('hidden') || k.__po2) return true;\nvar cl = k.classList;\nif (cl.contains('hx-rv') || cl.contains('gl-band') || cl.contains('aef') || cl.contains('po2-skip')) return true;\nreturn c.display === 'none' || c.display === 'contents' || c.visibility === 'hidden' || +c.opacity < 0.1 || c.position === 'fixed' || c.position === 'sticky' || c.position === 'absolute';\n}\nfunction roots() {\nvar r = [], m = D.querySelector('main');\nif (m) r.push(m);\nelse [].forEach.call(D.body.children, function (k) { if (k.tagName === 'DIV' && k.querySelector('h1')) r.push(k); });\n[].forEach.call(D.querySelectorAll('body > section.gf-band, body > section.pt-band-portals, body > section.cg'), function (s) { r.push(s); });\nreturn r;\n}\nfunction rows(k) {\nvar c = getComputedStyle(k);\nif (/(auto|scroll)/.test(c.overflowX) && k.scrollWidth > k.clientWidth + 8) return null;\nvar kids = [], out = [], cur = null, top = null, i, e, r, side = false;\nfor (i = 0; i < k.children.length; i++) {\ne = k.children[i];\nvar ec = getComputedStyle(e);\nif (e.__po2 || e.querySelector('.po2-r')) return null;\nif (SKIP.test(e.tagName) || ec.display === 'none' || ec.position === 'absolute' || ec.position === 'fixed') continue;\nr = e.getBoundingClientRect();\nif (r.height < 4) continue;\nkids.push([e, Math.round(r.top)]);\n}\nif (kids.length < 2) return null;\nfor (i = 0; i < kids.length; i++) {\nif (top === null || Math.abs(kids[i][1] - top) > 6) { cur = []; out.push(cur); top = kids[i][1]; } else side = true;\ncur.push(kids[i][0]);\n}\nreturn side ? out : null;\n}\nfunction boxed(e) {\nfor (var p = e.parentElement, i = 0; p && p !== D.body && i < 4; p = p.parentElement, i++) if (/(auto|scroll)/.test(getComputedStyle(p).overflowY)) return true;\nreturn false;\n}\nfunction mark(els, target) {\nvar g = { els: els };\nels.forEach(function (e, i) {\ne.__po2 = 1; e.__po2grp = g;\ne.classList.add('po2-r');\nif (boxed(e)) { e.__po2b = 1; e.style.setProperty('translate', 'none'); }\nif (i) e.style.setProperty('--po2d', Math.min(i, 4) * 0.09 + 's');\nvar imgs = e.tagName === 'IMG' ? [e] : e.querySelectorAll('img');\nfor (var j = 0; j < imgs.length && j < 8; j++) {\nvar im = imgs[j], p = im.parentElement;\nif (p && p !== e.parentElement && /(hidden|clip)/.test(getComputedStyle(p).overflow)) { im.__po2i = 1; im.classList.add('po2-z'); }\nif (!im.complete) {\nim.__po2i = 1;\nim.classList.add('po2-il', 'po2-ilt');\nvar fin = function () { this.classList.remove('po2-il'); var t = this; setTimeout(function () { t.classList.remove('po2-ilt'); }, 1000); };\nim.addEventListener('load', fin, { once: true }); im.addEventListener('error', fin, { once: true });\n}\n}\n});\n(target.__po2g = target.__po2g || []).push(g);\nio.observe(target);\n}\nfunction clean(g) {\ng.els.forEach(function (e) { e.classList.remove('po2-r', 'po2-in'); e.style.removeProperty('--po2d'); if (e.__po2b) e.style.removeProperty('translate'); [].forEach.call(e.querySelectorAll('.po2-z'), function (z) { z.classList.remove('po2-z'); }); if (e.classList.contains('po2-z')) e.classList.remove('po2-z'); });\n}\nfunction fast() { return vy > VH * 2.4 && performance.now() - lt < 140; }\nfunction show(g, now) {\nif (g.on) return; g.on = 1;\nif (now) { clean(g); return; }\ng.els.forEach(function (e) { e.classList.add('po2-in'); });\nsetTimeout(function () { clean(g); }, EASE + 400);\n}\nfunction speed() {\nvar n = performance.now(), y = W.pageYOffset || 0, dt = n - lt;\nif (dt > 4) { vy = Math.abs(y - ly) / dt * 1000; ly = y; lt = n; }\n}\nW.__po2fast = fast;\nfunction mine(e) {\nvar c = e.classList; if (!c) return;\nif (!e.__po2grp && (c.contains('po2-r') || c.contains('po2-in'))) { c.remove('po2-r', 'po2-in'); if (e.style && e.style.removeProperty) e.style.removeProperty('--po2d'); }\nif (!e.__po2i && (c.contains('po2-il') || c.contains('po2-ilt') || c.contains('po2-z'))) c.remove('po2-il', 'po2-ilt', 'po2-z');\n}\nfunction sweep(root) {\nif (!root || root.nodeType !== 1) return;\nmine(root);\nif (root.firstElementChild) { var q = root.querySelectorAll('.po2-r,.po2-in,.po2-il,.po2-ilt,.po2-z'); for (var i = 0; i < q.length; i++) mine(q[i]); }\n}\nfunction guard() {\nif (mo || !W.MutationObserver) return;\nmo = new MutationObserver(function (ms) {\nfor (var i = 0; i < ms.length; i++) {\nvar m = ms[i];\nif (m.type === 'attributes') mine(m.target);\nelse for (var j = 0; j < m.addedNodes.length; j++) sweep(m.addedNodes[j]);\n}\n});\nmo.observe(D.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });\n}\nfunction walk(el, depth) {\nvar kids = el.children;\nfor (var i = 0; i < kids.length; i++) {\nvar k = kids[i], c = getComputedStyle(k);\nif (bad(k, c)) continue;\nvar r = k.getBoundingClientRect();\nif (r.height < 4 || r.width < 4) continue;\nif (r.top < VH) { if (r.bottom > VH + 40 && !LEAF.test(k.tagName) && depth < 10) walk(k, depth + 1); continue; }\nif (k.querySelector('.hx-rv, .po2-r')) { if (depth < 10) walk(k, depth + 1); continue; }\nvar rw = NOSPLIT.test(k.tagName) ? null : rows(k);\nif (rw) { rw.forEach(function (row) { mark(row, row[0]); }); continue; }\nif (LEAF.test(k.tagName) || r.height <= VH * 0.8 || depth >= 10) { mark([k], k); continue; }\nwalk(k, depth + 1);\n}\n}\nfunction hero() {\nvar h = D.querySelector('.hx-hero, .px-hero, .px-sellhero');\nif (!h || h.__po2h) return; h.__po2h = 1;\nvar hr = h.getBoundingClientRect();\nif (hr.top > 200 || hr.height > VH * 1.15) return;\nvar m = h.querySelector(':scope > img, :scope > video, :scope > picture > img');\nif (!m) return;\nvar mr = m.getBoundingClientRect();\nif (mr.height < hr.height * 0.9) return;\nm.classList.add('po2-hs', 'po2-px');\n}\nfunction glide(e) {\nif (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;\nvar a = e.target && e.target.closest ? e.target.closest('a[href^=\"#\"]') : null;\nif (!a || a.classList.contains('po2-skip') || a.hasAttribute('aria-controls') || a.getAttribute('role') === 'button') return;\nvar id = a.getAttribute('href').slice(1); if (!id) return;\nvar t; try { t = D.getElementById(decodeURIComponent(id)); } catch (x) { return; }\nif (!t || !t.getClientRects().length || (t.closest && t.closest('details:not([open])'))) return;\ne.preventDefault();\nt.scrollIntoView({ behavior: 'smooth', block: 'start' });\nif (history.pushState) history.pushState(null, '', '#' + id);\nif (!/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && !t.hasAttribute('tabindex')) { t.setAttribute('tabindex', '-1'); t.addEventListener('blur', function () { t.removeAttribute('tabindex'); }, { once: true }); }\ntry { t.focus({ preventScroll: true }); } catch (x) {}\n}\nfunction run() {\ntry {\nVH = W.innerHeight || H.clientHeight || 800;\nif (!io) io = new IntersectionObserver(function (es) {\nes.forEach(function (en) {\nvar br = en.boundingClientRect;\nif (en.isIntersecting || br.bottom < 0 || (!br.width && !br.height)) { io.unobserve(en.target); var f = fast() || br.bottom < 0; (en.target.__po2g || []).forEach(function (g) { show(g, f); }); }\n});\n}, { rootMargin: '0px 0px 0px 0px', threshold: 0 });\nH.classList.add('po2-m');\nguard(); sweep(D.body);\nhero();\nroots().forEach(function (r) { walk(r, 0); });\n} catch (x) { H.classList.remove('po2-m'); }\n}\nfunction wheel() {\nif (!W.__po2g || !matchMedia('(hover: hover) and (pointer: fine)').matches || !W.requestAnimationFrame) return;\nvar SE = D.scrollingElement || H, target = null, cur = 0, set = 0, raf = 0, last = 0, k = 8, nat = -1e9;\nfunction max() { return Math.max(0, SE.scrollHeight - W.innerHeight); }\nfunction inner(e, dy) {\nvar path = e.composedPath ? e.composedPath() : [], n = path.length ? null : e.target, i = 0, el;\nfor (;;) {\nel = path.length ? path[i++] : n;\nif (!el || el === D.body || el === H || el === D || el === W) return false;\nif (el.nodeType === 1) {\nif (/^(ELEVENLABS-CONVAI|TEXTAREA|SELECT|IFRAME|DIALOG)$/.test(el.tagName)) return true;\nvar c = getComputedStyle(el);\nif (/(auto|scroll)/.test(c.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;\n}\nif (!path.length) n = el.parentNode;\n}\n}\nfunction pad(e) { var w = Math.abs(e.wheelDeltaY || 0); return e.deltaMode === 0 && (!w || w % 120 !== 0 || Math.abs(e.deltaX) > 0); }\nfunction stop() { target = null; if (raf) cancelAnimationFrame(raf); raf = 0; }\nfunction tick(t) {\nraf = 0;\nif (target === null) return;\nif (Math.abs((W.pageYOffset || 0) - set) > 3) { stop(); return; }\nvar dt = Math.min(50, Math.max(1, t - last)) / 1000; last = t;\ncur += (target - cur) * (1 - Math.exp(-dt * k));\nif (Math.abs(target - cur) < 0.5) cur = target;\nW.scrollTo({ top: cur, left: W.pageXOffset || 0, behavior: 'instant' });\nset = W.pageYOffset || 0;\nif (cur === target) { target = null; return; }\nraf = requestAnimationFrame(tick);\n}\nW.addEventListener('wheel', function (e) {\nvar now = performance.now();\nif (!e.cancelable || now - nat < 200 || pad(e)) { nat = now; stop(); return; }\nif (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;\nif (/(hidden|clip)/.test(getComputedStyle(H).overflowY) || /(hidden|clip)/.test(getComputedStyle(D.body).overflowY) || getComputedStyle(D.body).position === 'fixed') { stop(); return; }\nif (inner(e, e.deltaY)) { stop(); return; }\nvar dy = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? W.innerHeight * 0.9 : 1), y = W.pageYOffset || 0, m = max();\nif (target === null) { if ((dy < 0 && y <= 0) || (dy > 0 && y >= m - 1)) return; cur = y; set = y; target = y; }\ne.preventDefault();\ntarget = Math.max(0, Math.min(m, target + dy));\nk = Math.abs(dy) >= 50 ? 8 : 12;\nif (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }\n}, { passive: false });\n['keydown', 'mousedown', 'touchstart'].forEach(function (n) { W.addEventListener(n, stop, { passive: true, capture: true }); });\n}\nrun();\nW.addEventListener('scroll', speed, { passive: true });\nif (D.readyState === 'complete') wheel(); else W.addEventListener('load', wheel);\nD.addEventListener('click', glide);\nD.addEventListener('toggle', function (e) { var t = e.target; if (t && t.open && t.querySelectorAll) [].forEach.call(t.querySelectorAll('.po2-r'), function (x) { if (x.__po2grp) show(x.__po2grp); }); }, true);\nW.addEventListener('beforeprint', function () { [].forEach.call(D.querySelectorAll('.po2-r'), function (x) { if (x.__po2grp) show(x.__po2grp); }); });\nif (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', run);\nW.addEventListener('load', function () { setTimeout(run, 60); });\n})();" + '\n' : '') + "(function(){\n/* Polish v2: on phones the link list above the footer folds into tap-to-open rows. One click handler on the\npage (so it still works if another script copies the list), and the rows are added whenever the list shows up. */\nvar D=document, W=window;\nif(!W.matchMedia)return;\nvar mq=W.matchMedia('(max-width:700px)');\nfunction band(){return D.querySelector('.gl-band');}\nfunction build(){\nvar b=band(); if(!b)return;\n[].slice.call(b.querySelectorAll('.gl-bin>div')).forEach(function(c,i){\nvar h=c.querySelector('h2'), u=c.querySelector('ul');\nif(!h||!u||h.querySelector('.po2-glb'))return;\nif(!u.id)u.id='po2-gl-'+i;\nvar t=D.createElement('button');\nt.type='button'; t.className='po2-glb';\nt.setAttribute('aria-expanded',c.classList.contains('po2-open')?'true':'false'); t.setAttribute('aria-controls',u.id);\nwhile(h.firstChild)t.appendChild(h.firstChild);\nh.appendChild(t);\n});\nb.classList.add('po2-fold');\n}\nfunction unbuild(){\nvar b=band(); if(!b)return;\n[].slice.call(b.querySelectorAll('.po2-glb')).forEach(function(t){var h=t.parentNode;while(t.firstChild)h.insertBefore(t.firstChild,t);h.removeChild(t);});\n[].slice.call(b.querySelectorAll('.po2-open')).forEach(function(c){c.classList.remove('po2-open');});\nb.classList.remove('po2-fold');\n}\nfunction set(){ if(mq.matches)build(); else unbuild(); }\nif(!D.__po2gl){\nD.__po2gl=1;\nD.addEventListener('click',function(e){\nvar t=e.target&&e.target.closest&&e.target.closest('.gl-band .po2-glb'); if(!t)return;\nvar c=t.closest('.gl-bin>div'); if(!c)return;\nvar o=c.classList.toggle('po2-open'); t.setAttribute('aria-expanded',o?'true':'false');\n});\nif(mq.addEventListener)mq.addEventListener('change',set); else if(mq.addListener)mq.addListener(set);\n}\nset();\nif(D.readyState==='loading')D.addEventListener('DOMContentLoaded',set);\nW.addEventListener('load',set);\nsetTimeout(set,1500); setTimeout(set,4000);\n})();\n(function(){\n/* Polish v2, smoother scrolling:\n1. Fade-ins start a little before a section scrolls onto the screen, so it is already there when you reach it.\n2. The hero video only plays while it is on screen (it is paused again when you scroll back up past it). */\nvar D=document, W=window;\nif(!('IntersectionObserver' in W))return;\nfunction early(){\nvar els=D.querySelectorAll('.hx-rv:not(.hx-in-v)'); if(!els.length)return;\nif(!W.__po2io)W.__po2io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;if(W.__po2fast&&W.__po2fast()){t.style.transition='none';setTimeout(function(){t.style.transition='';},80);}t.classList.add('hx-in-v');W.__po2io.unobserve(t);}});},{rootMargin:W.__po2m?'0px 0px 0px 0px':'0px 0px 35% 0px'});\n[].forEach.call(els,function(x){W.__po2io.observe(x);});\n}\nfunction vid(){\nvar v=D.querySelector('video.hx-hero-vid'); if(!v||v.__po2)return; v.__po2=1;\nnew IntersectionObserver(function(es){es.forEach(function(e){\nif(e.isIntersecting){ if(v.__po2p){ v.__po2p=0; var p=v.play(); if(p&&p.catch)p.catch(function(){}); } }\nelse if(!v.paused){ v.__po2p=1; v.pause(); }\n});},{threshold:0}).observe(v);\n}\nfunction go(){early();vid();}\ngo();\nif(D.readyState==='loading')D.addEventListener('DOMContentLoaded',go);\nW.addEventListener('load',go);\n})();\n/* Homepage: the three boxes on the photo fade out slowly as they scroll up towards the header, and fade back in on\nthe way down. Scroll-linked, one frame at a time, opacity and a 12px drift only; nothing\nmoves for people who ask for reduced motion. Positions are measured on load and resize, not on every frame. */\n(function () {\nvar mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;\nif ((mq && mq.matches) || !document.querySelectorAll) return;\nvar doors = [], tops = [], last = [], hdr = 0, vh = 0, busy = false;\nfunction docTop(el) { var t = 0; while (el) { t += el.offsetTop || 0; el = el.offsetParent; } return t; }\nfunction measure() {\ndoors = Array.prototype.slice.call(document.querySelectorAll('.hx-home .hx-doors > .hx-door'));\ntops = doors.map(docTop);\nvar h = document.querySelector('.hx-hdr');\nhdr = h ? Math.max(0, h.getBoundingClientRect().bottom) : 0;\nvh = window.innerHeight || 800;\n}\nfunction frame() {\nbusy = false;\nvar y = window.pageYOffset || 0;\nfor (var i = 0; i < doors.length; i++) {\nvar top = tops[i] - y, end = hdr + 4, start = Math.min(vh * 0.42, tops[i] - 6);\nvar f = start <= end ? 1 : (top - end) / (start - end);\nf = Math.round((f < 0 ? 0 : f > 1 ? 1 : f) * 100) / 100;\nif (f !== last[i]) {\nlast[i] = f; doors[i].style.setProperty('--po2f', String(f));\nif (f < 0.05) doors[i].classList.add('po2-gone'); else doors[i].classList.remove('po2-gone');\n}\n}\n}\nfunction soon() { if (!busy) { busy = true; requestAnimationFrame(frame); } }\nmeasure();\nif (!doors.length) return;\nframe();\naddEventListener('scroll', soon, { passive: true });\naddEventListener('resize', function () { measure(); soon(); }, { passive: true });\naddEventListener('load', function () { measure(); soon(); });\n})();";
const PO2_ARROW = '<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M0 6h38M33 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
const PO2_SELL_IMG = 'https://images.unsplash.com/photo-1771153607888-b144a86a2d8f?';
const PO2_SELL_BIG = PO2_SELL_IMG + 'w=1400&amp;q=72&amp;auto=format&amp;fit=crop';
const PO2_SELL_SMALL = PO2_SELL_IMG + 'w=800&amp;q=60&amp;auto=format&amp;fit=crop';
const PO2_SELL_SET = PO2_SELL_SMALL + ' 800w, ' + PO2_SELL_BIG + ' 1400w';
const PO2_SELL_SIZES = '(max-width:700px) 50vw, 100vw';
// Replace the first `from` with `to`; unchanged when `from` is missing.
function po2Once(s, from, to) {
  const i = s.indexOf(from);
  return i === -1 ? s : s.slice(0, i) + to + s.slice(i + from.length);
}
// Replace every `from` with `to`, only when it is on the page exactly `n` times.
function po2All(s, from, to, n) {
  return s.split(from).length - 1 === n ? s.split(from).join(to) : s;
}
function po2Home(s) {
  // Hero button, after the line under the headline.
  const hi = s.indexOf('<div class="hx-hero-in">');
  if (hi !== -1 && s.indexOf('class="hx-cta"') === -1) {
    const ti = s.indexOf('<p class="hx-tag">', hi), te = ti === -1 ? -1 : s.indexOf('</p>', ti), de = s.indexOf('</div>', hi);
    if (ti !== -1 && te !== -1 && de !== -1 && te < de) {
      const at = te + 4;
      s = s.slice(0, at) + '\n<a class="hx-cta" href="/sell#form"><span>Get a free valuation</span>' + PO2_ARROW + '</a>' + s.slice(at);
    }
  }
  // "What we do" cards: one button per card (asked 21 Dec 13:22 UTC: take "How we market your home" off the
  // Residential card; the page stays in the menus and footer). Only the link inside the cards is removed.
  const vi = s.indexOf('<div class="hx-svc3"');
  const mi = vi === -1 ? -1 : s.indexOf('<a class="hx-svc-more" href="/how-we-market">', vi);
  const ve = vi === -1 ? -1 : s.indexOf('</div></section></div>', vi);
  if (mi !== -1 && ve !== -1 && mi < ve) {
    const me = s.indexOf('</a>', mi);
    if (me !== -1 && me < ve) s = s.slice(0, mi) + s.slice(me + 4);
  }
  // Recently sold strip: it scrolls sideways, so keyboard users need to be able to reach it (PO2_UX).
  if (PO2_UX) s = po2Once(s, '<ul class="hx-sold-grid">', '<ul class="hx-sold-grid" tabindex="0" aria-label="Recently sold homes">');
  // Photo sizes: phones get about twice their width in pixels, computers about the card's width.
  s = po2All(s, 'sizes="(max-width:900px) 100vw, 55vw"', 'sizes="(max-width:700px) 75vw, (max-width:900px) 100vw, 33vw"', 3);
  s = po2All(s, 'sizes="(max-width:900px) 78vw, 45vw"', 'sizes="(max-width:700px) 50vw, (max-width:900px) 78vw, 45vw"', 1);
  const fi = s.indexOf('<figure class="hx-full">');
  if (fi !== -1) {
    const fe = s.indexOf('</figure>', fi), zi = s.indexOf('sizes="100vw"', fi);
    if (zi !== -1 && zi < fe) s = s.slice(0, zi) + 'sizes="(max-width:700px) 68vw, 100vw"' + s.slice(zi + 13);
  }
  return s;
}
function po2Sell(s) {
  const from = '<img class="px-sellbg" src="' + PO2_SELL_BIG + '"';
  if (s.split(from).length - 1 !== 1) return s;
  s = s.replace(from, from + ' srcset="' + PO2_SELL_SET + '" sizes="' + PO2_SELL_SIZES + '" fetchpriority="high"');
  // The page shell has no viewport tag, so the early fetch picks by screen size (device-width), not by srcset.
  return po2Once(s, '</head>', '<link rel="preload" as="image" href="' + PO2_SELL_SMALL + '" media="(max-device-width:700px)" fetchpriority="high"><link rel="preload" as="image" href="' + PO2_SELL_BIG + '" media="(min-device-width:701px)" fetchpriority="high">\n</head>');
}
// Pages built from a "__bundler/template" (/sell, /fees and a few others) replace the whole page from that JSON
// string when they load, so the style, script and menu label also go inside the template, escaped the same way.
function po2Esc(x) { return JSON.stringify(x).slice(1, -1).replace(/<\//g, "<\\u002F"); }
function po2Tpl(s) {
  const open = '<script type="__bundler/template">"', ti = s.indexOf(open);
  if (ti === -1) return s;
  const te = s.indexOf('</script>', ti);
  if (te === -1) return s;
  let t = s.slice(ti, te);
  if (t.indexOf('po2-css') !== -1) return s;
  t = po2Once(t, '<\\u002Fhead>', '<style id=\\"po2-css\\">' + po2Esc(PO2_CSS) + '<\\u002Fstyle><\\u002Fhead>');
  const bi = t.lastIndexOf('<\\u002Fbody>');
  if (bi !== -1) t = t.slice(0, bi) + '<script id=\\"po2-js\\">' + po2Esc(PO2_JS) + '<\\u002Fscript>' + t.slice(bi);
  t = po2Once(t, '<button class=\\"hx-menu\\" type=\\"button\\" aria-expanded=\\"false\\"', '<button class=\\"hx-menu\\" type=\\"button\\" aria-label=\\"Menu\\" aria-expanded=\\"false\\"');
  return s.slice(0, ti) + t + s.slice(te);
}
// Chat loader: wait for a still moment instead of loading the 1.6 MB widget on the first scroll.
const PO2_CHAT_EV = 'ev=["pointerdown","touchstart","keydown","scroll","wheel"]';
const PO2_CHAT_T = 'ev.forEach(function(e){addEventListener(e,go,{capture:true,passive:true})});setTimeout(go,6000)';
const PO2_CHAT_T2 = 'ev.forEach(function(e){addEventListener(e,go,{capture:true,passive:true})});(function(){var t,f=function(){clearTimeout(t);t=setTimeout(function(){removeEventListener("scroll",f,true);(window.requestIdleCallback||setTimeout)(go,{timeout:3000})},1500)};addEventListener("scroll",f,{capture:true,passive:true});setTimeout(f,3000)})()';
function po2Chat(s) {
  const ci = s.indexOf(PO2_CHAT_EV);
  if (ci === -1) return s;
  const ce = s.indexOf("</script>", ci);
  if (ce === -1) return s;
  const seg = s.slice(ci, ce);
  if (seg.split(PO2_CHAT_T).length !== 2) return s;
  return s.slice(0, ci) + seg.split(PO2_CHAT_EV).join('ev=["pointerdown","keydown"]').split(PO2_CHAT_T).join(PO2_CHAT_T2) + s.slice(ce);
}
// Social logos. Each change is an exact string, made only when it is on the page exactly once (the footer can also sit,
// escaped, inside a bundler page's template, which gets the same change in its escaped form).
function po2SoRow(cls) {
  return '<div class="po2-so' + cls + '" aria-label="Follow us">' + PO2_SOCIAL_LIST.map(([n, u, d]) => {
    const svg = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + d + '</svg>';
    return u ? '<a class="po2-so-i" href="' + u + '" target="_blank" rel="noopener" aria-label="Assured Estates on ' + n + '">' + svg + '</a>'
             : '<span class="po2-so-i po2-so-ph" aria-hidden="true">' + svg + '</span>';
  }).join('') + '</div>';
}
function po2Li(s, path) {
  if (s.indexOf('po2-so') !== -1) return s;
  const row = po2SoRow('');
  s = po2All(s, '</div></div><nav class="aef-cols" aria-label="Footer">', '</div>' + row + '</div><nav class="aef-cols" aria-label="Footer">', 1);
  const esc = row.split('"').join('\\"').split('</').join('<\\u002F');
  s = po2All(s, '<\\u002Fdiv><\\u002Fdiv><nav class=\\"aef-cols\\" aria-label=\\"Footer\\">', '<\\u002Fdiv>' + esc + '<\\u002Fdiv><nav class=\\"aef-cols\\" aria-label=\\"Footer\\">', 1);
  if (path === '/contact') s = po2All(s, '<li><span>Opening hours</span>', '<li><span>Follow us</span>' + po2SoRow(' po2-so-d') + '</li> <li><span>Opening hours</span>', 1);
  // /about used to add a LinkedIn text link to its closing line; removed 23 Dec 2026 03:40 UTC (asked: LinkedIn not linked anywhere for now).
  return s;
}
function po2Page(s, path) {
  if (!/<html[^>]*class="rs[ "]/.test(s.slice(0, 400)) || s.indexOf('id="po2-css"') !== -1) return s;
  if (path === "/") s = po2Home(s);
  if (PO2_SOCIAL) s = po2Li(s, path);
  // Chat widget: its script is 1.6 MB, and loading it on the first scroll made the page stutter just as people
  // started scrolling. It now loads once the page has been still for a moment, or on the first click or key press.
  // Only inside the loader's own <script> (found by its event list, which has raw quotes and so can never be inside a
  // bundler page's JSON template), so the swap never touches the template on /sell, /fees and similar pages.
  s = po2Chat(s);
  if (path === "/sell") s = po2Sell(s);
  s = po2Tpl(s);
  s = po2Once(s, '<button class="hx-menu" type="button" aria-expanded="false"', '<button class="hx-menu" type="button" aria-label="Menu" aria-expanded="false"');
  // Skip link, only when the page has a <main> to jump to.
  const mi = s.search(/<main[\s>]/);
  const bm = /<body[^>]*>/.exec(s);
  if (mi !== -1 && bm && bm.index < mi) {
    const me = s.indexOf('>', mi), tag = s.slice(mi, me + 1), idm = /\sid="([^"]+)"/.exec(tag);
    let id = idm ? idm[1] : "po2-main", ntag = idm ? tag : tag.replace(/^<main/, '<main id="po2-main"');
    if (!/\stabindex=/.test(ntag)) ntag = ntag.replace(/^<main/, '<main tabindex="-1"');
    s = s.slice(0, mi) + ntag + s.slice(me + 1);
    const at = bm.index + bm[0].length;
    s = s.slice(0, at) + '<a class="po2-skip" href="#' + id + '">Skip to content</a>' + s.slice(at);
  }
  s = po2Once(s, '</head>', '<style id="po2-css">' + PO2_CSS + '</style>\n</head>');
  const bi = s.lastIndexOf('</body>');
  if (bi !== -1) s = s.slice(0, bi) + '<script id="po2-js">' + PO2_JS + '</script>\n' + s.slice(bi);
  return s;
}
// ---------- Lighter pages: shared style and script blocks become cached files ----------
// About 230 KB of each page's 380 KB of HTML is the same inline CSS and JS on every page. Blocks of 1,000+ characters
// whose content is exactly on a reference page (/glossary or /, rendered once per Worker copy and again every 10
// minutes) are replaced by links to /_po2/<name>.<hash>.css or .js, which browsers and Google keep for a year.
//  - Style blocks after </head> and outside <main> move to the end of <head>, in the same order, so the cascade is
//    unchanged and nothing is drawn unstyled. Style blocks already in <head> stay where they are.
//  - Scripts stay exactly where they are (same order, same timing); only their text moves into a file.
//  - Untouched: anything inside <main>, blocks a script reads by id, blocks with media/async/defer/type=module and
//    the like, CSS with @import or relative url(), and bundler-template pages (/sell, /fees, ...).
// /_po2/ files are rebuilt from the reference pages when asked for, kept at the edge for 30 days, and an unknown
// hash (a page from before a deploy) gets today's version of the same block for 5 minutes.
// NOTE for blocks added after this one: they see the links, not the CSS/JS text, so a string swap inside one of these
// shared blocks must be done in a block before Polish v2.
// OFF SWITCH for this part only: set PO2_LIGHT to false (pages go back to inline code at once).
const PO2_LIGHT = true;
const PO2_MIN = 1000, PO2_REF_TTL = 600000, PO2_REF_PATHS = ["/glossary", "/"];
let po2Ref = null, po2RefBusy = 0;
const po2Kept = new Set();
// First page view on a fresh copy of the Worker (site review speed-4, 23 Dec 2026): without the shared-file list the page went out in its
// heavy form, with every shared style and script pasted in. Now that first view reads a saved copy of the list (or builds it, waiting
// 1.5 seconds at most) before it answers. OFF SWITCH for this part only: set PO2_FIRST to false (first views answer at once, heavy, as before).
const PO2_FIRST = true, PO2_REF_SAVE = "/_po2/k/ref-list.json";
function po2RefPack(r) { return JSON.stringify({ v: 1, at: r.at, e: [...r.byKey.values()].map(e => [e.name, e.ext, e.key, e.body]) }); }
function po2RefUnpack(t) {
  let o; try { o = JSON.parse(t); } catch (e) { return null; }
  if (!o || o.v !== 1 || !Array.isArray(o.e)) return null;
  const ref = { at: +o.at || 0, byKey: new Map(), byName: new Map(), byLen: new Map(), prev: null };
  for (const x of o.e) {
    if (!Array.isArray(x) || typeof x[0] !== "string" || (x[1] !== "css" && x[1] !== "js") || typeof x[2] !== "string" || typeof x[3] !== "string" || x[3].length < PO2_MIN) continue;
    if (!/^[a-z][a-z0-9-]{0,39}\.[0-9a-f]{12}$/.test(x[2]) || x[2].slice(0, x[2].indexOf(".")) !== x[0]) continue;
    const e = { body: x[3], ext: x[1], name: x[0], key: x[2] };
    ref.byKey.set(e.key + "." + e.ext, e); ref.byName.set(e.name + "." + e.ext, e);
    const l = ref.byLen.get(e.body.length); if (l) l.push(e); else ref.byLen.set(e.body.length, [e]);
  }
  return ref.byKey.size ? ref : null;
}
function po2Scan(s) {
  const out = [], re = /<(!--|script\b|style\b|noscript\b|textarea\b|template\b|title\b)/gi;
  let m;
  while ((m = re.exec(s))) {
    const tag = m[1].toLowerCase(), at = m.index;
    if (tag === "!--") { const e = s.indexOf("-->", at + 4); re.lastIndex = e === -1 ? s.length : e + 3; continue; }
    let i = at + 1 + tag.length, q = "";
    for (; i < s.length; i++) { const c = s[i]; if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") q = c; else if (c === ">") break; }
    if (i >= s.length) break;
    const close = new RegExp("</" + tag + "\\s*>", "ig"); close.lastIndex = i + 1;
    const cm = close.exec(s); if (!cm) break;
    re.lastIndex = cm.index + cm[0].length;
    if (tag === "script" || tag === "style") out.push({ tag, at, attrs: s.slice(at + 1 + tag.length, i), cs: i + 1, ce: cm.index, end: re.lastIndex });
  }
  return out;
}
function po2Attrs(a) {
  const o = {}, re = /\s*([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  a = a.replace(/\/\s*$/, "");
  let m, last = 0;
  while (last < a.length && (m = re.exec(a)) && m.index === last && m[0].length) { o[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? ""; last = re.lastIndex; }
  return a.slice(last).trim() ? null : o;
}
function po2Ok(tag, o) {
  for (const k in o) {
    if (k === "id") continue;
    if (k === "type" && (tag === "style" ? /^text\/css$/i : /^(text|application)\/javascript$/i).test(o[k])) continue;
    return false;
  }
  return !o.id || /^[A-Za-z][\w-]{0,59}$/.test(o.id);
}
function po2CssOk(c) {
  if (/@import|@charset|@namespace/i.test(c)) return false;
  if (/url\(\s*(?:"(?!https?:|\/|data:|#)|'(?!https?:|\/|data:|#)|(?!["']|https?:|\/|data:|#))/i.test(c)) return false;
  let d = 0;   // braces balanced outside comments and strings, so files can be joined safely
  for (let i = 0; i < c.length; i++) {
    const ch = c[i];
    if (ch === "/" && c[i + 1] === "*") { const e = c.indexOf("*/", i + 2); if (e === -1) return false; i = e + 1; continue; }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      for (; j < c.length && c[j] !== ch; j++) { if (c[j] === "\\") j++; else if (c[j] === "\n") return false; }
      if (j >= c.length) return false; i = j; continue;
    }
    if (ch === "{") d++; else if (ch === "}" && --d < 0) return false;
  }
  return d === 0;
}
function po2Fnv(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
async function po2Sha(s) {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  let h = ""; for (let i = 0; i < 6; i++) h += d[i].toString(16).padStart(2, "0"); return h;
}
function po2Main(s) { const ms = s.search(/<main[\s>]/), me = ms === -1 ? -1 : s.indexOf("</main>", ms); return me === -1 ? null : [ms, me]; }
function po2HeadEnd(s, bl) {
  const re = /<\/head\s*>/gi; let m;
  while ((m = re.exec(s))) { const i = m.index; if (!bl.some(b => i > b.at && i < b.end)) return i; }
  return -1;
}
async function po2RefBuild(origin, ua, env, ctx, inner) {
  const ref = { at: Date.now(), byKey: new Map(), byName: new Map(), byLen: new Map(), prev: null };
  for (const p of PO2_REF_PATHS) {
    let s;
    try {
      const r = await inner.fetch(new Request(origin + p, { headers: { "user-agent": ua || "Mozilla/5.0", accept: "text/html" } }), env, ctx);
      if (!r || r.status !== 200 || !(r.headers.get("content-type") || "").includes("text/html") || r.headers.get("content-encoding")) continue;
      s = po2Page(await r.text(), p);
    } catch (e) { continue; }
    if (s.indexOf("__bundler/template") !== -1) continue;
    const bl = po2Scan(s), mn = po2Main(s);
    const js = bl.filter(b => b.tag === "script").map(b => s.slice(b.cs, b.ce)).join("\n");
    for (const b of bl) {
      if (mn && b.at > mn[0] && b.at < mn[1]) continue;
      if (b.ce - b.cs < PO2_MIN) continue;
      const o = po2Attrs(b.attrs); if (!o || !po2Ok(b.tag, o)) continue;
      const body = s.slice(b.cs, b.ce);
      if (b.tag === "style" && !po2CssOk(body)) continue;
      if (o.id && (js.includes("'" + o.id + "'") || js.includes('"' + o.id + '"'))) continue;   // a script reads it by id
      const list = ref.byLen.get(body.length);
      if (list && list.some(x => x.body === body)) continue;
      const ext = b.tag === "style" ? "css" : "js", id = (o.id || "").toLowerCase();
      const name = /^[a-z][a-z0-9-]{0,39}$/.test(id) ? id : "b" + po2Fnv(body.slice(0, 200));
      const e = { body, ext, name, key: name + "." + await po2Sha(body) };
      ref.byKey.set(e.key + "." + ext, e); ref.byName.set(name + "." + ext, e);
      if (list) list.push(e); else ref.byLen.set(body.length, [e]);
    }
  }
  return ref.byKey.size ? ref : null;
}
async function po2RefNow(origin, request, env, ctx, inner) {
  try {
    const r = await po2RefBuild(origin, request.headers.get("user-agent"), env, ctx, inner);
    if (!r) return po2Ref;
    if (po2Ref) r.prev = po2Ref.byKey;
    po2Ref = r;
    if (typeof caches !== "undefined" && caches.default) {
      const todo = [...r.byKey.values()].filter(e => !po2Kept.has(e.key + "." + e.ext));
      todo.forEach(e => po2Kept.add(e.key + "." + e.ext));
      if (todo.length) ctx.waitUntil(Promise.all(todo.map(e => caches.default.put(origin + "/_po2/k/" + e.key + "." + e.ext,
        new Response(e.body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=2592000" } })))).catch(() => {}));
      if (PO2_FIRST) ctx.waitUntil(caches.default.put(origin + PO2_REF_SAVE,
        new Response(po2RefPack(r), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" } })).catch(() => {}));
    }
    return r;
  } catch (e) { return po2Ref; }
}
function po2RefSoon(origin, request, env, ctx, inner) {
  const now = Date.now();
  if (po2Ref && now - po2Ref.at < PO2_REF_TTL) return po2Ref;
  if (now - po2RefBusy > 30000) { po2RefBusy = now; ctx.waitUntil(po2RefNow(origin, request, env, ctx, inner).finally(() => { po2RefBusy = 0; })); }
  return po2Ref;   // an older reference is still right: a block only becomes a link when its content matches exactly
}
async function po2RefFirst(origin, request, env, ctx, inner) {
  if (po2Ref) return po2RefSoon(origin, request, env, ctx, inner);
  try {
    if (typeof caches !== "undefined" && caches.default) {
      const c = await caches.default.match(origin + PO2_REF_SAVE);
      if (c) { const r = po2RefUnpack(await c.text()); if (r && !po2Ref) po2Ref = r; }
    }
  } catch (e) {}
  if (po2Ref) return po2RefSoon(origin, request, env, ctx, inner);   // a saved list older than ten minutes is used now and rebuilt behind the scenes
  const now = Date.now();
  if (now - po2RefBusy < 30000) return null;   // another page view on this copy is already building it
  po2RefBusy = now;
  const build = po2RefNow(origin, request, env, ctx, inner).finally(() => { po2RefBusy = 0; });
  ctx.waitUntil(build);
  let timer = null;
  try { return await Promise.race([build, new Promise(res => { timer = setTimeout(() => res(null), 1500); })]); } catch (e) { return null; } finally { if (timer) clearTimeout(timer); }
}
function po2Light(s, ref) {
  if (!ref || s.indexOf("__bundler/template") !== -1) return s;
  const bl = po2Scan(s), he = po2HeadEnd(s, bl);
  if (he === -1) return s;
  const mn = po2Main(s), edits = [], moved = [];
  for (const b of bl) {
    if (mn && b.at > mn[0] && b.at < mn[1]) continue;
    const len = b.ce - b.cs, list = len >= PO2_MIN ? ref.byLen.get(len) : null;
    let e = list ? list.find(x => s.startsWith(x.body, b.cs)) : null;
    const o = e ? po2Attrs(b.attrs) : null;
    if (e && !(o && po2Ok(b.tag, o))) e = null;
    const idA = o && o.id ? ' id="' + o.id + '"' : "";
    if (b.tag === "script") { if (e) edits.push({ at: b.at, end: b.end, text: '<script src="/_po2/' + e.key + '.js"' + idA + "></script>" }); continue; }
    if (b.at < he) { if (e) edits.push({ at: b.at, end: b.end, css: [e.key], id: idA }); continue; }
    const sv = s.lastIndexOf("<svg", b.at);
    if (sv !== -1 && sv > s.lastIndexOf("</svg>", b.at)) continue;   // a style inside an SVG stays put
    edits.push({ at: b.at, end: b.end, text: "" });
    moved.push(e ? { css: [e.key], id: idA } : { text: s.slice(b.at, b.end) });
  }
  if (!edits.length) return s;
  const link = (x) => '<link rel="stylesheet" href="/_po2/' + x.css.join("~") + '.css"' + (x.css.length === 1 ? x.id : "") + ">";
  // styles in <head> that sit side by side become one file
  for (let i = edits.length - 1; i > 0; i--) {
    const a = edits[i - 1], b = edits[i];
    if (a.css && b.css && !s.slice(a.end, b.at).trim()) { a.css = a.css.concat(b.css); a.end = b.end; edits.splice(i, 1); }
  }
  const add = [];
  for (const x of moved) { const l = add[add.length - 1]; if (x.css && l && l.css) l.css = l.css.concat(x.css); else add.push(x.css ? { css: x.css.slice(), id: x.id } : x); }
  edits.push({ at: he, end: he, text: add.map(x => x.css ? link(x) : x.text).join("\n") + (add.length ? "\n" : "") });
  edits.sort((a, b) => a.at - b.at || (a.end - b.end));
  let out = "", pos = 0;
  for (const x of edits) { if (x.at < pos) return s; out += s.slice(pos, x.at) + (x.css ? link(x) : x.text); pos = x.end; }
  return out + s.slice(pos);
}
async function po2Serve(request, env, ctx, inner, url) {
  const nf = () => new Response("Not found", { status: 404, headers: { "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" } });
  const m = /^\/_po2\/([a-z0-9.~-]{1,1500})\.(css|js)$/.exec(url.pathname);
  if (!m) return nf();
  const ext = m[2], keys = m[1].split("~");
  if ((ext === "js" && keys.length !== 1) || keys.length > 40 || keys.some(k => !/^[a-z][a-z0-9-]{0,39}\.[0-9a-f]{12}$/.test(k))) return nf();
  let ref = po2Ref, stale = false, rebuilt = false;
  const parts = [];
  for (const k of keys) {
    const kk = k + "." + ext;
    let e = ref && (ref.byKey.get(kk) || (ref.prev && ref.prev.get(kk))), body = e ? e.body : null;
    if (body === null && typeof caches !== "undefined" && caches.default) {
      try { const c = await caches.default.match(url.origin + "/_po2/k/" + kk); if (c) body = await c.text(); } catch (x) {}
    }
    if (body === null && !rebuilt && (!ref || Date.now() - ref.at > 60000)) {
      rebuilt = true; ref = await po2RefNow(url.origin, request, env, ctx, inner);
      e = ref && ref.byKey.get(kk); body = e ? e.body : null;
    }
    if (body === null && ref) { e = ref.byName.get(k.slice(0, k.indexOf(".")) + "." + ext); if (e) { body = e.body; stale = true; } }
    if (body === null) return nf();
    parts.push(body);
  }
  return new Response(request.method === "HEAD" ? null : parts.join("\n"), { status: 200, headers: {
    "content-type": ext === "css" ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8",
    "cache-control": stale ? "public, max-age=300" : "public, max-age=31536000, immutable",
    "x-content-type-options": "nosniff" } });
}
// ---------- Phone speed: the top photo starts at once, and phone-sized photo steps ----------
// (asked 21 Dec 18:48 UTC: phone speed check). Measured on a slow phone connection (Lighthouse, devtools throttling,
// 3 runs): stamp duty guide main photo 4.8-5.0s -> 3.5s; town pages and other guides 0.1-0.3s sooner; 10-30% less
// photo data. Nothing looks different.
//  - The first <img fetchpriority="high"> inside <main> gets a matching <link rel="preload" as="image"> placed straight
//    AFTER <meta name="viewport">: placed before it, phones size the photo for a 980px screen and fetch it twice.
//  - Unsplash srcsets with 640w/960w/1400w steps gain 800w and 1200w, so phones take the nearest size.
//  - Only <img> tags outside <script> and <template>; bundler-template pages (/sell, /fees, ...) are left alone.
// OFF SWITCH for this part only: set PO2_SPEED to false.
const PO2_SPEED = true;
function po2At(tag, n) { const m = new RegExp("\\s" + n + '="([^"]*)"', "i").exec(tag); return m ? m[1] : null; }
function po2Widen(ss) {
  if (ss.indexOf("images.unsplash.com") === -1) return ss;
  const parts = [];
  for (const x of ss.split(/,\s+/)) {
    const t = x.trim(); if (!t) continue;
    const m = /^(\S+)\s+(\d+)w$/.exec(t); if (!m) return ss;
    parts.push({ u: m[1], w: +m[2] });
  }
  const at = (w) => parts.find((p) => p.w === w);
  const add = (from, w) => { const p = at(from); if (p && !at(w) && /([?&;])w=\d+/.test(p.u)) parts.push({ u: p.u.replace(/([?&;])w=\d+/, "$1w=" + w), w }); };
  if (at(640) && at(960)) add(960, 800);
  if (at(960) && at(1400)) add(1400, 1200);
  parts.sort((a, b) => a.w - b.w);
  return parts.map((p) => p.u + " " + p.w + "w").join(", ");
}
function po2Speed(s) {
  if (s.indexOf("__bundler/template") !== -1) return s;
  const mainAt = s.search(/<main[\s>]/i);
  let hero = null;
  s = s.replace(/<(script|template)\b[^>]*>[\s\S]*?<\/\1\s*>|<img\b[^>]*>/gi, (m, blk, at) => {
    if (blk) return m;
    let t = m;
    const ss = po2At(t, "srcset");
    if (ss) { const w = po2Widen(ss); if (w !== ss) t = t.replace(' srcset="' + ss + '"', ' srcset="' + w + '"'); }
    const high = /\sfetchpriority="high"/i.test(t);
    if (high && !hero && mainAt !== -1 && at > mainAt) hero = t;
    return t;
  });
  if (!hero || /<link\b[^>]*rel="preload"[^>]*as="image"/i.test(s)) return s;
  const src = po2At(hero, "src"), ss = po2At(hero, "srcset"), sz = po2At(hero, "sizes");
  if (!src || /^data:/i.test(src)) return s;
  const vp = /<meta\b[^>]*name="?viewport"?[^>]*>/i.exec(s);
  if (!vp) return s;   // without the viewport tag a phone would pick the computer size
  const link = '<link rel="preload" as="image" href="' + src + '"' + (ss ? ' imagesrcset="' + ss + '"' + (sz ? ' imagesizes="' + sz + '"' : "") : "") + ' fetchpriority="high">';
  const e = vp.index + vp[0].length;
  return s.slice(0, e) + link + s.slice(e);
}
async function po2Fetch(request, env, ctx, inner) {
  if (!PO2_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let path = "/", url;
  try { url = new URL(request.url); path = url.pathname; if (path.length > 1) path = path.replace(/\/+$/, ""); } catch (e) { return inner.fetch(request, env, ctx); }
  if (PO2_LIGHT && path.startsWith("/_po2/")) return po2Serve(request, env, ctx, inner, url);
  if (request.method !== "GET") return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let text = null;
    try {
      text = await res.text();
      let out = po2Page(text, path);
      if (PO2_LIGHT) {
        try {
          const first = PO2_FIRST && !po2Ref && out.indexOf("__bundler/template") === -1;
          out = po2Light(out, first ? await po2RefFirst(url.origin, request, env, ctx, inner) : po2RefSoon(url.origin, request, env, ctx, inner));
        } catch (e) {}
      }
      if (PO2_SPEED) { try { out = po2Speed(out); } catch (e) {} }
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      // Let the browser (and Cloudflare's early hints) start on the shared style files before the page arrives.
      if (PO2_LIGHT) {
        const he = out.search(/<\/head\s*>/i), pre = [];
        for (const m of out.slice(0, he === -1 ? 0 : he).matchAll(/<link rel="stylesheet" href="(\/_po2\/[^"]+\.css)"/g)) if (pre.length < 8) pre.push("<" + m[1] + ">; rel=preload; as=style");
        if (pre.length) hd.append("link", pre.join(", "));
      }
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
export default Object.assign({}, PO2_INNER, { fetch(request, env, ctx) { return po2Fetch(request, env, ctx, PO2_INNER); } });
// ---------- end of Polish v2 ----------
