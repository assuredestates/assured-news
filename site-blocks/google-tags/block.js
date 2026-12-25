
// ===== Google tags (25 Dec 2026): Google Tag Manager GTM-WZHM57RK, loaded only after the visitor says yes =====
// Consent Mode v2 (basic): everything denied by default and gtm.js is not fetched until aeConsent = "yes".
// Adds the cookie banner to every page and a "Google tags" section to /cookies. Off switch: GT_ON = false.
const GT_ON = true;
const GT_HEAD = "<script>(function(){if(window.__gt)return;window.__gt=1;var w=window;w.dataLayer=w.dataLayer||[];w.gtag=w.gtag||function(){w.dataLayer.push(arguments)};gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});gtag('set','ads_data_redaction',true);w.aeGtLoad=function(){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});if(w.__gtl)return;w.__gtl=1;w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var j=document.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id=GTM-WZHM57RK';(document.head||document.documentElement).appendChild(j)};try{if(w.top===w.self&&localStorage.getItem('aeConsent')==='yes')w.aeGtLoad()}catch(e){}})();</script>";
const GT_CSS = "<style id=\"gt-css\">.gt-ban{position:fixed;left:16px;bottom:16px;z-index:2147483000;max-width:430px;background:#1E2328;color:#fff;border-radius:14px;padding:16px 18px;box-shadow:0 8px 30px rgba(0,0,0,.28);font-family:Montserrat,system-ui,sans-serif;font-size:15px;line-height:1.45;text-align:left}.gt-ban[hidden]{display:none!important}.gt-ban p{margin:0 0 12px!important;color:#fff!important;font-size:15px!important}.gt-ban b{color:#fff!important}.gt-ban a{color:#fff!important;text-decoration:underline!important}.gt-bt{display:flex;gap:10px;flex-wrap:wrap}.gt-bt button{flex:1 1 140px;min-height:44px;border:0;border-radius:10px;background:#f47b20;color:#1E2328;font-family:inherit;font-weight:600;font-size:15px;cursor:pointer}.gt-bt button:hover{background:#ff9440}.gt-bt button:focus-visible{outline:3px solid #fff;outline-offset:2px}@media(max-width:600px){.gt-ban{left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom));max-width:none}}@media print{.gt-ban{display:none!important}}</style>";
const GT_BAN = "<div id=\"gt-ban\" class=\"gt-ban\" role=\"region\" aria-label=\"Cookie choice\" hidden><p><b>Can we use Google cookies?</b> They help us see how people find and use our website, and measure our adverts. Nothing from Google loads unless you say yes. <a href=\"/cookies#l4g\">Cookie notice</a></p><div class=\"gt-bt\"><button type=\"button\" data-gt=\"yes\">Yes, that's fine</button><button type=\"button\" data-gt=\"no\">No thanks</button></div></div>";
const GT_JS = "<script>(function(){try{if(window.top!==window.self)return;var b=document.getElementById('gt-ban');if(!b||b.getAttribute('data-ready'))return;b.setAttribute('data-ready','1');var v=null;try{v=localStorage.getItem('aeConsent')}catch(e){}function set(x){try{localStorage.setItem('aeConsent',x)}catch(e){}b.hidden=true;if(x==='yes'){if(window.aeGtLoad)window.aeGtLoad()}else if(window.gtag){window.gtag('consent','update',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'})}}if(v!=='yes'&&v!=='no')b.hidden=false;b.querySelector('[data-gt=yes]').addEventListener('click',function(){set('yes')});b.querySelector('[data-gt=no]').addEventListener('click',function(){set('no')});var c=document.getElementById('gt-change');if(c){c.hidden=false;c.addEventListener('click',function(){try{localStorage.removeItem('aeConsent')}catch(e){}b.hidden=false;b.querySelector('[data-gt=yes]').focus()})}}catch(e){}})();</script>";
const GT_COOKIES = "<h2 id=\"l4g\">Google tags</h2>\n<p>If you say yes on our cookie banner, we load Google Tag Manager, which runs Google tools such as Google Analytics and Google Ads measurement. They help us see how people find and use our website and which adverts bring people to us. They set cookies such as _ga and _ga_ (up to 2 years) and _gcl_au (3 months), and Google receives your internet address and details of your device and browser under <a href=\"https://policies.google.com/privacy\" rel=\"noopener\">its own privacy policy</a>.</p>\n<p>If you say no, or don't choose, none of Google's tags load. We remember your answer in your browser as aeConsent.</p>\n<p><button type=\"button\" id=\"gt-change\" class=\"hx-btn\" hidden>Change my Google cookie choice</button></p>\n<p>If you change your answer to no, clear cookies in your browser to remove any Google cookies already set.</p>\n";
const GT = {
  ...GT_INNER,
  async fetch(request, env, ctx) {
    const res = await GT_INNER.fetch(request, env, ctx);
    if (!GT_ON) return res;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return res;
    const path = new URL(request.url).pathname;
    let out = res;
    if (path === "/cookies" || path === "/cookies/") {
      let t = await res.text();
      t = t.replace("We don't use advertising or tracking cookies, and we don't build profiles of visitors.", "We only use Google's measurement and advertising cookies if you say yes, and we don't build profiles of visitors ourselves.")
        .replace("<span>Updated 23 December 2026</span>", "<span>Updated 25 December 2026</span>")
        .replace("<a href=\"#l5\">Content from other services</a>", "<a href=\"#l4g\">Google tags</a><a href=\"#l5\">Content from other services</a>")
        .replace("<h2 id=\"l5\">", GT_COOKIES + "<h2 id=\"l5\">");
      out = new Response(t, res);
    } else if (path === "/privacy" || path === "/privacy/") {
      let t = await res.text();
      t = t.replace("and a picture for the chat window when you open the chat;</li>", "a picture for the chat window when you open the chat, and, only if you say yes to Google cookies, statistics on how people find and use our website and our adverts (Google Tag Manager, Google Analytics and Google Ads);</li>")
        .replace("visit statistics using Umami, without cookies.", "visit statistics using Umami, without cookies, and, only if you say yes to Google cookies, with Google Analytics, which uses cookies (see our <a href=\"/cookies#l4g\">cookie notice</a>).")
        .replace("Google (Maps and Street View)", "Google (Maps and Street View, and its analytics and advertising services if you say yes to Google cookies)")
        .replace("<span>Updated 23 December 2026</span>", "<span>Updated 25 December 2026</span>");
      out = new Response(t, res);
    }
    return new HTMLRewriter()
      .on("head", { element(e) { e.prepend(GT_HEAD, { html: true }); } })
      .on("body", { element(e) { e.append(GT_CSS + GT_BAN + GT_JS, { html: true }); } })
      .transform(out);
  }
};
export default GT;
