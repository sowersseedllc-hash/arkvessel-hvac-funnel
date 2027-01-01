/* Personalized FAQ page for the HVAC demo site: same header, footer, sticky call bar and URL params as page 3 (company, town, state, phone, address, email, hours, license, call).
   Full question list comes from faqdata.js (shared with page 3). Builds its own title, meta, canonical, Open Graph tags and FAQPage JSON-LD from the same values it shows. */
(function () {
  var root = document.getElementById('ark'); if (!root) return;
  var $ = function (s, c) { return (c || root).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };
  var rm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.classList.add('js'); if (rm) root.classList.add('rm');
  /* ===== EDIT ME (keep in step with page 3's CONFIG) ===== */
  var CONFIG = {
    aiCallNumber: '(949) 539-3851', vuCallNumber: '(949) 345-0342', phone: '', email: '', address: '', hours: 'Mon-Fri 8:00 AM - 5:00 PM', license: '',
    homeUrl: '',                     /* the site's home page (page 3). Blank = page-3.html next to this page. In GHL set to the page path, e.g. '/hvac-step-3'. Params pass through automatically. */
    company: '', town: '', state: '', siteUrl: '', logoUrl: '', ogImage: '', priceRange: ''
  };
  /* ===== params (robust to raw & in names, + for spaces, apostrophes, bad escapes) ===== */
  var KEYS = 'company|business|name|town|city|state|phone|call|email|address|hours|license|years|utm_[a-z]+|ref|contact';
  var P = {};
  (window.location.search || '').replace(/^\?/, '').split(new RegExp('&(?=(?:' + KEYS + ')=)', 'i')).forEach(function (kv) {
    var i = kv.indexOf('='); if (i < 1) return;
    var k = kv.slice(0, i).toLowerCase(), v = kv.slice(i + 1).replace(/\+/g, ' ');
    try { v = decodeURIComponent(v); } catch (e) { v = v.replace(/%26/gi, '&').replace(/%27/g, "'").replace(/%20/g, ' '); }
    P[k] = v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, k === 'address' || k === 'hours' ? 140 : (k === 'company' || k === 'business' || k === 'name') ? 120 : 80);
  });
  function fmtPhone(s) { var d = (s || '').replace(/\D/g, ''); if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : (s || ''); }
  function telOf(s) { var d = (s || '').replace(/\D/g, ''); if (d.length === 10) d = '1' + d; return 'tel:+' + d; }
  var company = window.__arkNormName(P.company || P.business || P.name || CONFIG.company || 'Your Company Heating & Air');
  var town = P.town || P.city || CONFIG.town || '', state = /^[a-z]{2}$/i.test(P.state || CONFIG.state || '') ? (P.state || CONFIG.state).toUpperCase() : '';
  var callNum = P.call || CONFIG.aiCallNumber, phoneTel = telOf(callNum);
  var phoneDisp = fmtPhone(P.phone || CONFIG.phone || callNum);
  var email = P.email || CONFIG.email, address = P.address || CONFIG.address, hours = P.hours || CONFIG.hours || 'Mon-Fri 8:00 AM - 5:00 PM';
  var license = P.license || CONFIG.license;
  var NAME = CONFIG.assistantName || 'Billy';

  /* ===== logo + accent generated from the name ===== */
  var DESC = /^(heating|air|ac|a\/c|hvac|hvac-?r|hvacr|cooling|conditioning|mechanical|services?|comfort|climate|control|refrigeration|and|&|inc\.?|llc|co\.?|corp\.?|plumbing|electric|systems?|solutions?|pros?|specialists?|experts?|contractors?)$/i;
  var words = company.replace(/&/g, ' & ').split(/\s+/).filter(Boolean), ci = words.length;
  for (var w = 1; w < words.length; w++) { if (DESC.test(words[w].replace(/[,.;:]+$/, ''))) { ci = w; break; } }
  var core = words.slice(0, ci), desc = words.slice(ci).join(' ').replace(/\s*&\s*/g, ' & ').trim() || 'Heating & Cooling';
  var coreStr = core.join(' ');
  var h = 0; for (var c = 0; c < company.length; c++) h = (h * 31 + company.charCodeAt(c)) >>> 0;
  var ACS = ['#1D5FD0', '#0B7F86', '#24508F', '#4F46E5', '#B45309'], ac = ACS[h % ACS.length];
  var rr = [1, 3, 5].map(function (i) { return parseInt(ac.substr(i, 2), 16); });
  root.style.setProperty('--ac', ac);
  root.style.setProperty('--ac-d', 'rgb(' + rr.map(function (x) { return Math.round(x * .82); }).join(',') + ')');
  root.style.setProperty('--ac-s', 'rgba(' + rr.join(',') + ',.09)');
  var STOPW = /^(the|a|an|and|of|for|in|at|to|by|inc|llc|co|corp)$/i;
  function bare(x) { return x.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''); }
  var sig = words.filter(function (x) { var y = bare(x); return y && !STOPW.test(y) && !DESC.test(y); });
  if (!sig.length) sig = words.filter(function (x) { var y = bare(x); return y && !STOPW.test(y); });
  var initials = (sig.length === 1 ? (sig[0].match(/[\p{L}\p{N}]/gu) || []).slice(0, 2).join('').toUpperCase() : sig.slice(0, 2).map(function (x) { return (x.match(/[\p{L}\p{N}]/u) || [''])[0].toUpperCase(); }).join('')) || 'H';
  var shapeI = (h >>> 3) % 4, wmI = (h >>> 5) % 3;
  var SH = ['<circle cx="32" cy="32" r="31"', '<rect x="2" y="2" width="60" height="60" rx="16"', '<path d="M32 2l26 15v30L32 62 6 47V17z"', '<path d="M4 62V32C4 15 17 2 32 2s28 13 28 30v30z"'];
  function mark(dark) {
    var two = initials.length > 1, fillS = dark ? '#FFFFFF' : '#16212b', fillL = dark ? '#16212b' : '#FFFFFF';
    return '<svg class="mk" viewBox="0 0 64 64" aria-hidden="true">' + SH[shapeI] + ' fill="' + fillS + '"/><text x="32" y="' + (two ? 38 : 41) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="' + (two ? 23 : 30) + '" letter-spacing="-1" fill="' + fillL + '">' + initials + '</text><rect x="22" y="' + (shapeI === 3 ? 49 : 47) + '" width="20" height="3" rx="1.5" fill="var(--ac)"/></svg>';
  }
  /* chest logo: single-ink badge, letters knocked out, NO accent bar; thread-like grain + slight softness via an SVG filter inside the mark */
  function chestMark() {
    var two = initials.length > 1;
    return '<svg class="mk" viewBox="0 0 64 64" aria-hidden="true"><defs><filter id="arkEmb" x="-6%" y="-6%" width="112%" height="112%"><feGaussianBlur in="SourceGraphic" stdDeviation=".55" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" seed="4" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .75 0 0 0 .42" result="m"/><feComposite in="b" in2="m" operator="in"/></filter></defs><g filter="url(#arkEmb)">' + SH[shapeI] + ' fill="#1d2a36"/><text x="32" y="' + (two ? 39 : 42) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="' + (two ? 25 : 32) + '" letter-spacing="-1" fill="#e9edf0">' + initials + '</text></g></svg>';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function wordmark() {
    var b = wmI === 2 ? '<em>' + esc(core[0]) + '</em>' + (core.length > 1 ? ' ' + esc(core.slice(1).join(' ')) : '') : esc(coreStr);
    return '<span class="wm"><b>' + b + '</b><small>' + esc(desc) + '</small></span>';
  }
  var longName = company.length > 42;
  function logoHTML(dark) { return '<span class="logo s' + wmI + (dark ? ' lt' : '') + (longName ? ' long' : '') + '">' + mark(dark) + wordmark() + '</span>'; }
  $$('[data-logo]').forEach(function (e) { e.innerHTML = logoHTML(false); });
  $$('[data-logo-lt]').forEach(function (e) { e.innerHTML = logoHTML(true); });
  $$('[data-mk]').forEach(function (e) { e.innerHTML = mark(true); });
  try {
    var ic = document.createElement('link'); ic.rel = 'icon';
    ic.href = 'data:image/svg+xml,' + encodeURIComponent(mark(false).replace('<svg class="mk"', '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"').replace('var(--ac)', ac));
    document.head.appendChild(ic);
    document.title = company + ' | AC Repair & Heating' + (town ? ' in ' + town : '');
  } catch (e) {}
  var ST = { Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO', Connecticut: 'CT', Delaware: 'DE', 'District of Columbia': 'DC', Florida: 'FL', Georgia: 'GA', Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY', Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN', Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT', Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY' };
  function t24(s) { var m = /^(\d{1,2})(?::(\d{2}))?\s*([ap])/i.exec(s.trim()); if (!m) return ''; var hh = (+m[1] % 12) + (/p/i.test(m[3]) ? 12 : 0); return (hh < 10 ? '0' : '') + hh + ':' + (m[2] || '00'); }
  function hoursSpec(s) {
    var T = '(\\d{1,2}(?::\\d{2})?\\s*[ap]\\.?m\\.?)', m = new RegExp('^([A-Za-z]{3,9})(?:\\s*(?:-|\u2013|to|through)\\s*([A-Za-z]{3,9}))?[:,]?\\s*' + T + '\\s*(?:-|\u2013|to)\\s*' + T + '$', 'i').exec((s || '').trim());
    if (!m) return null;
    var idx = function (x) { return ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(x.slice(0, 3).toLowerCase()); };
    var a = idx(m[1]), z = m[2] ? idx(m[2]) : a; if (a < 0 || z < 0) return null;
    var DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], days = [], d = a;
    for (var n = 0; n < 7; n++) { days.push(DN[d]); if (d === z) break; d = (d + 1) % 7; }
    var o = t24(m[3].replace(/\./g, '')), c = t24(m[4].replace(/\./g, '')); if (!o || !c) return null;
    return { '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens: o, closes: c };
  }
  /* ===== links back to the home page keep the personalization ===== */
  var homeBase = CONFIG.homeUrl || 'page-3.html', qs = window.location.search || '';
  $$('[data-home]').forEach(function (a) { a.setAttribute('href', homeBase + qs + (a.getAttribute('data-home') || '')); });
  $$('[data-call]').forEach(function (a) { a.setAttribute('href', phoneTel); });
  $$('[data-phone-text]').forEach(function (a) { a.textContent = phoneDisp; });
  $$('[data-hours]').forEach(function (a) { a.textContent = hours; });
  var loc = town ? town + (state ? ', ' + state : '') : '', inT = town ? ' in ' + town : '';
  function txt(sel, t) { var e = $(sel); if (e) e.textContent = t; }
  txt('#h1', 'AC Repair & Heating FAQs' + (loc ? ' for ' + loc + ' Homeowners' : ''));
  txt('#fsub', 'Straight answers from ' + company + ' to the questions homeowners ask most about air conditioning, heating and ductwork' + inT + '.');
  txt('#copy', '\u00A9 ' + new Date().getFullYear() + ' ' + company + '. All rights reserved.');
  var nap = $('#nap');
  if (nap) { var b0 = document.createElement('strong'); b0.textContent = company; nap.appendChild(b0); var l2 = document.createElement('span'); l2.textContent = address || (loc ? 'Serving ' + loc : ''); if (l2.textContent) nap.appendChild(l2); var a0 = document.createElement('a'); a0.href = phoneTel; a0.textContent = phoneDisp; nap.appendChild(a0); }
  var nav = $('#nav'), mbtn = $('#mbtn');
  mbtn.addEventListener('click', function () { var o = nav.classList.toggle('open'); mbtn.setAttribute('aria-expanded', o); });

  /* ===== the full list ===== */
  var FAQ = window.__arkFaq({ company: company, town: town, phone: phoneDisp, hours: hours, license: license });
  var faqBox = $('#faqList');
  FAQ.forEach(function (qa) {
    var d = document.createElement('details'), s = document.createElement('summary'), p = document.createElement('p');
    s.textContent = qa[0]; p.textContent = qa[1]; d.appendChild(s); d.appendChild(p); faqBox.appendChild(d);
  });

  /* ===== head tags + JSON-LD (FAQPage, BreadcrumbList, and the same HVACBusiness id as page 3) ===== */
  var homeAbs = (function () { try { return new URL(CONFIG.homeUrl || 'page-3.html', window.location.href).href.split(/[?#]/)[0]; } catch (e) { return window.location.href.split(/[?#]/)[0]; } })();
  var pageUrl = CONFIG.siteUrl || window.location.href.split(/[?#]/)[0];
  var ogImg = CONFIG.ogImage || '';
  var titleStr = company + ' FAQs | AC Repair & Heating' + (loc ? ' in ' + loc : '');
  var descStr = (function () {
    var c = ['Answers to common AC repair, heating, installation and maintenance questions from ' + company + (loc ? ' in ' + loc : '') + '. Call ' + phoneDisp + '.', 'Common AC and heating questions answered by ' + company + (loc ? ' in ' + loc : '') + '. Call ' + phoneDisp + '.'];
    for (var i = 0; i < c.length; i++) if (c[i].length <= 158) return c[i];
    return c[1].slice(0, 155).replace(/\s+\S*$/, '') + '...';
  })();
  function headEl(sel, tag, attrs) { var e = document.head.querySelector(sel); if (!e) { e = document.createElement(tag); document.head.appendChild(e); } for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function metaN(n, c) { headEl('meta[name="' + n + '"]', 'meta', { name: n, content: c }); }
  function metaP(p, c) { headEl('meta[property="' + p + '"]', 'meta', { property: p, content: c }); }
  document.title = titleStr;
  if (!document.documentElement.getAttribute('lang')) document.documentElement.setAttribute('lang', 'en-US');
  metaN('description', descStr); headEl('link[rel="canonical"]', 'link', { rel: 'canonical', href: pageUrl });
  metaP('og:type', 'website'); metaP('og:site_name', company); metaP('og:locale', 'en_US'); metaP('og:title', titleStr); metaP('og:description', descStr); metaP('og:url', pageUrl);
  if (ogImg) { metaP('og:image', ogImg); metaN('twitter:image', ogImg); }
  metaN('twitter:card', ogImg ? 'summary_large_image' : 'summary'); metaN('twitter:title', titleStr); metaN('twitter:description', descStr);
  var stName = ''; for (var sk in ST) if (ST[sk] === state) stName = sk;
  var tDigits = (P.phone || CONFIG.phone || callNum).replace(/\D/g, ''); if (tDigits.length === 10) tDigits = '1' + tDigits;
  var biz = { '@type': 'HVACBusiness', '@id': homeAbs + '#business', name: company, url: homeAbs, telephone: tDigits.length === 11 ? '+' + tDigits : phoneDisp };
  if (CONFIG.logoUrl) biz.logo = CONFIG.logoUrl; if (ogImg) biz.image = ogImg; if (email) biz.email = email; if (CONFIG.priceRange) biz.priceRange = CONFIG.priceRange;
  if (address || town) { var ad = { '@type': 'PostalAddress', addressCountry: 'US' }; if (address) { ad.streetAddress = address.split(/\s*,\s*/)[0]; var zp = /\b(\d{5})(?:-\d{4})?\b/.exec(address); if (zp) ad.postalCode = zp[1]; } if (town) ad.addressLocality = town; if (state) ad.addressRegion = state; biz.address = ad; }
  if (town) biz.areaServed = { '@type': 'City', name: town, containedInPlace: stName ? { '@type': 'State', name: stName } : undefined };
  var hsp = hoursSpec(hours); if (hsp) biz.openingHoursSpecification = [hsp];
  var graph = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': pageUrl + '#webpage', url: pageUrl, name: titleStr, description: descStr, inLanguage: 'en-US', about: { '@id': homeAbs + '#business' }, breadcrumb: { '@id': pageUrl + '#breadcrumb' } },
    biz,
    { '@type': 'FAQPage', '@id': pageUrl + '#faq', mainEntity: FAQ.map(function (qa) { return { '@type': 'Question', name: qa[0], acceptedAnswer: { '@type': 'Answer', text: qa[1] } }; }) },
    { '@type': 'BreadcrumbList', '@id': pageUrl + '#breadcrumb', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: homeAbs }, { '@type': 'ListItem', position: 2, name: 'FAQs', item: pageUrl }] }
  ] };
  var ldEl = document.getElementById('arkLD');
  if (!(ldEl && ldEl.textContent.trim())) { ldEl = document.createElement('script'); ldEl.type = 'application/ld+json'; ldEl.id = 'arkLD'; ldEl.textContent = JSON.stringify(graph); document.head.appendChild(ldEl); }
  window.ARK_AEO = { title: titleStr, description: descStr, canonical: pageUrl, ogImage: ogImg, ogImageAlt: '', siteName: company, ld: graph };
})();