// The /book-a-valuation page: Google Calendar's booking calendar for valuation visits, inside the site's own header
// and footer. The frame (head, header, footer, scripts) is borrowed from the live /glossary page, the same way the
// report pages do it, and only <main> plus the title and descriptions are swapped.
//
// Plain variables: BOOK_EMBED = the booking page's inline embed address
// (https://calendar.google.com/calendar/appointments/schedules/...), BOOK_URL = its public short link (optional).
//
// Privacy (22 Dec 2026, privacy notice W14): Google's calendar is not loaded with the page. The page shows a button,
// "Show the booking calendar", with the note about Google Calendar beside it; only a tap on the button puts the
// calendar's iframe in (BK_JS below), so nothing goes to Google until the visitor asks for the calendar. The link to
// open the booking page in a new tab stays as the way in for anyone whose browser does not run the button.
import { esc, fillFrame, getFrame, keepFrame } from "./frame.js";

export const BOOK_PATH = "/book-a-valuation";
const TITLE = "Book a Free Valuation Visit | Assured Estates";
const DESC = "Pick a time for a free valuation visit, Monday to Saturday, 8am to 6pm. We send a written valuation within 72 hours, for estate agency and auction.";

export function bookEmbed(env) {
  const u = String(env.BOOK_EMBED || "").trim();
  if (!/^https:\/\/calendar\.google\.com\/calendar\/appointments\/schedules\/[A-Za-z0-9_\-]+/.test(u)) return "";
  return /[?&]gv=true/.test(u) ? u : u + (u.includes("?") ? "&" : "?") + "gv=true";
}

// W14, word for word, with "privacy notice" linked to /privacy.
export const BK_NOTE = 'Bookings are made through Google Calendar, which collects your details for us. See our <a href="/privacy">privacy notice</a>.';
// The button: puts Google's calendar in place of the button box and keeps the note just under the calendar.
// Inline (no outside file), like the other scripts on this page.
const BK_JS = `<script>(function(){var d=document,w=d.getElementById("ae-bk-cal");if(!w)return;var b=w.querySelector("[data-bk-show]");if(!b)return;
b.addEventListener("click",function(){var s=w.getAttribute("data-src");if(!/^https:\\/\\/calendar\\.google\\.com\\//.test(s||""))return;var f=d.createElement("iframe"),n=w.querySelector(".ae-bk-note");
f.src=s;f.title="Choose a time for your valuation visit";w.classList.remove("ae-bk-wait");w.textContent="";w.appendChild(f);if(n)w.after(n);
try{f.focus();}catch(e){}});})();</script>`;

export function bookingMain(embed, shortUrl) {
  const open = shortUrl || embed.replace(/[?&]gv=true/, "");
  return `<main tabindex="-1" id="po2-main"><div class="wrap"> <div class="crumbs"><a href="/">Home</a><span>/</span>Book a valuation</div> <div class="layout"><article class="ae-bk">
<h1>Book a free valuation visit</h1>
<p class="lede">Pick a time that suits you, Monday to Saturday between 8am and 6pm, at least five days ahead. We come to your home, then send a written valuation within 72 hours of the visit, for both estate agency and auction, with our recommendation.</p>
<p class="ae-bk-soon">Need us sooner? Call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">message us on WhatsApp</a>.</p>
<div class="meta"><span><b>Free, no obligation</b></span><span>About an hour</span><span>Staffordshire and the Midlands</span></div>
<div class="ae-bk-frame ae-bk-wait" id="ae-bk-cal" data-src="${esc(embed)}"><button type="button" class="btn ae-bk-show" data-bk-show>Show the booking calendar</button>
<p class="ae-bk-note">${BK_NOTE}</p></div>
<p class="ae-bk-alt">Calendar not showing? <a href="${esc(open)}" target="_blank" rel="noopener">Open the booking page in a new tab</a>, call <a href="tel:+441218150208">0121 815 0208</a> or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">message us on WhatsApp</a>.</p>
<style id="vw-css">.vw-pic{margin:0;overflow:hidden;background:#E9EDF1}.vw-pic img{display:block;width:100%;height:100%;object-fit:cover}.vw-strip{height:clamp(260px,37vw,534px)}.vw-wide{aspect-ratio:2/1;margin:32px 0 30px}.vw-col{aspect-ratio:16/9;margin:28px 0 30px}.vw-mk{height:clamp(240px,30vw,440px);margin:0 0 32px}@media (max-width:700px){.vw-wide,.vw-col{aspect-ratio:3/2}.vw-wide{margin:24px 0 24px}.vw-col{margin:22px 0 26px}.vw-mk{margin-bottom:24px}}</style><figure class="vw-pic vw-col"><img src="/site-photos/viewings/doorstep-1024.jpg" srcset="/site-photos/viewings/doorstep-640.jpg 640w, /site-photos/viewings/doorstep-1024.jpg 1024w, /site-photos/viewings/doorstep-1536.jpg 1536w" sizes="(max-width: 900px) 100vw, 720px" alt="Talking with a couple at their front door" width="1536" height="984" loading="lazy" decoding="async" style="object-position:50% 30%"></figure>
<h2 id="next">What happens next</h2>
<ol class="ae-bk-steps">
<li><b>We call you to confirm your booking</b><span>You also get an email straight away with the date, the time and how to change it if you need to.</span></li>
<li><b>We visit your home</b><span>We look round, ask what you want from the sale and talk you through selling on the open market or at auction.</span></li>
<li><b>Your written valuation within 72 hours</b><span>For both routes, with our recommendation. There is no obligation to go ahead.</span></li>
</ol>
<p>Prefer not to book online? <a href="/sell#form">Use the valuation form</a> and we will arrange a time with you, or get an <a href="/instant-valuation">instant online estimate</a> first.</p>
</article> <aside class="side"> <div class="box"><h3>Talk to us</h3><p>Call <a href="tel:+441218150208">0121 815 0208</a>, message us on <a href="https://wa.me/441218150208">WhatsApp</a> or email <a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>.</p><a class="btn block" href="https://wa.me/441218150208">WhatsApp us</a></div> <div class="box"><h3>Our fees</h3><p>Every fee is published before we meet you.</p><a class="btn block" href="/fees">See our fees</a></div> </aside></div></div>
<style>
.ae-bk-frame{margin:26px 0 10px;border:1px solid #D8DDE2;border-radius:12px;overflow:hidden;background:#fff}
.ae-bk-frame iframe{display:block;width:100%;height:720px;border:0}
.ae-bk-wait{padding:30px 24px;text-align:center;background:#F1F3F5}
.ae-bk-show{border:0;font:inherit;font-weight:700;font-size:17px;line-height:1.3;padding:15px 26px;cursor:pointer}
.ae-bk-show:focus-visible{outline:3px solid #2F4558;outline-offset:3px}
.ae-bk-note{font-size:14px;line-height:1.5;color:#56606A;margin:14px auto 0;max-width:560px}
.ae-bk-frame+.ae-bk-note{text-align:left;margin:0 0 4px;max-width:none}
.ae-bk-alt{font-size:15px;color:#56606A;margin:8px 0 30px}
.ae-bk-small{font-size:14px;color:#56606A}
.ae-bk-soon{font-size:16px;margin:-4px 0 14px}
.ae-bk-steps{list-style:none;counter-reset:bks;margin:10px 0 26px;padding:0}
.ae-bk-steps li{counter-increment:bks;position:relative;padding:14px 0 14px 54px;border-top:1px solid #D8DDE2}
.ae-bk-steps li:first-child{border-top:0}
.ae-bk-steps li:before{content:counter(bks);position:absolute;left:0;top:14px;width:38px;height:38px;border-radius:50%;background:#1E2328;color:#fff;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center}
.ae-bk-steps b{display:block;font-size:18px;line-height:1.35;margin:0 0 3px}
.ae-bk-steps span{display:block;font-size:16px;line-height:1.55;color:#3d4650}
@media (max-width:700px){.ae-bk-frame iframe{height:980px}.ae-bk-steps li{padding-left:50px}}
</style>
${BK_JS}
</main>`;
}

// Put the booking page into a copy of the frame page. Returns null if the frame does not look as expected.
export function buildBookingPage(frame, embed, shortUrl) {
  return fillFrame(frame, { path: BOOK_PATH, title: TITLE, desc: DESC, crumbs: [["Book a valuation", BOOK_PATH]], main: bookingMain(embed, shortUrl) });
}

export async function bookingPage(request, env, ctx, fetchImpl = fetch) {
  const embed = bookEmbed(env);
  if (!embed) return Response.redirect("https://assuredestates.co.uk/sell#form", 302);
  const got = await getFrame(env, fetchImpl);
  if (!got) return Response.redirect("https://assuredestates.co.uk/sell#form", 302);
  const html = buildBookingPage(got.frame, embed, String(env.BOOK_URL || "").trim().startsWith("https://calendar.app.google/") ? String(env.BOOK_URL).trim() : "");
  if (!html) return Response.redirect("https://assuredestates.co.uk/sell#form", 302);
  if (got.fresh) keepFrame(ctx, got.frame);
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
}
