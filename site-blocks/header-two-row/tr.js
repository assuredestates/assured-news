(function(){
var h=document.getElementById('hx-hdr');if(!h||h.querySelector('.tr-top'))return;
var nav=h.querySelector('nav.hx-words'),tools=h.querySelector('.hx-tools');if(!nav||!tools)return;
var on=/(^|; )ae_in=1/.test(document.cookie);
var ic={cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>',
srch:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/></svg>'};
function a(cls,href,svg,txt,extra){var e=document.createElement(href?'a':'button');e.className='tr-l '+cls;if(href)e.href=href;else e.type='button';e.innerHTML=svg+'<span>'+txt+'</span>';if(extra)for(var k in extra)e.setAttribute(k,extra[k]);return e}
var top=document.createElement('div');top.className='tr-top';
var wa0=tools.querySelector('.hx-wa'),waSvg=wa0?wa0.innerHTML:'';
var items=[a('tr-bv','/sell#form',ic.cal,'Book a free valuation'),
a('tr-srch','',ic.srch,'Search',{'aria-label':'Search the site'}),
a('tr-rep','/market-report.pdf',ic.dl,'Download market report',{rel:'nofollow','data-umami-event':'Market report download'}),
a('tr-acct','/account',ic.user,on?'My account':'Log in'),
a('tr-wa',wa0?wa0.getAttribute('href'):'https://wa.me/441218150208',waSvg,'WhatsApp',{'aria-label':'WhatsApp us'})];
items.forEach(function(e,i){if(i&&i<4){var s=document.createElement('i');s.className='tr-sep';s.setAttribute('aria-hidden','true');top.appendChild(s)}top.appendChild(e)});
items[1].addEventListener('click',function(){var b=tools.querySelector('.hx-srch');if(b)b.click()});
var right=document.createElement('div');right.className='tr-right';
var row=document.createElement('div');row.className='tr-main';
h.insertBefore(right,nav);row.appendChild(nav);right.appendChild(top);right.appendChild(row);
var p=location.pathname.replace(/\/$/,'')||'/';
var map={'/estate-agency':['/sell','/instant-valuation','/estate-agency','/how-we-market','/fees','/buy','/sold','/areas','/landlords-and-investors','/estate-agents-','/properties'],'/commercial':['/commercial','/how-we-market-commercial','/developers'],'/lettings':['/lettings'],'/auctions':['/auction','/property-auction-','/how-we-market-auction'],'/news':['/news'],'/contact':['/contact']};
nav.querySelectorAll('.nv-h').forEach(function(x){var k=x.getAttribute('href').replace(/\/$/,'');var l=map[k];if(l&&l.some(function(m){return p===m||p.indexOf(m+'/')===0||(m.slice(-1)==='-'&&p.indexOf(m)===0)||(m==='/auction'&&p.indexOf('/auction')===0)}))x.classList.add('tr-on')});
})();
