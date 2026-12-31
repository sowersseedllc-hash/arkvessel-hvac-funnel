/* Personalized HVAC contractor site + Instant Estimate assistant.
   URL params (all optional; same format as contact.demo_link):
   ?company=<name>&town=<town>&state=<ST>&phone=<their number, shown on the page>&address=<..>&email=<..>&hours=<..>&license=<..>[&call=<number the Call buttons dial>] */
(function () {
  var root = document.getElementById('ark'); if (!root) return;
  var $ = function (s, c) { return (c || root).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };
  var rm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.classList.add('js'); if (rm) root.classList.add('rm');

  /* ===== EDIT ME: defaults used when the link does not carry a value ===== */
  var CONFIG = {
    assistantName: 'Billy',          /* name of the Instant Estimate assistant */
    callNumber: '(949) 345-0342',    /* EVERY Call Now button / tel: link dials this number (the GHL Voice AI receptionist line). A link can override it with &call= */
    phone: '',                       /* number SHOWN on the page when the link has no &phone= (blank = shows callNumber) */
    email: '', address: '',          /* shown in the contact block when set (rows hide when empty) */
    hours: 'Mon-Fri 8:00 AM - 5:00 PM',
    license: '',                     /* license number; hidden when empty; a link can set &license= */
    bookUrl: '',                     /* calendar link for "Book a Time" (blank = scrolls to the quote form) */
    leadUrl: '',                     /* where the owner lands after submitting (page 4). Blank = page-4.html next to this page. In GHL set to the page 4 funnel step path, e.g. '/hvac-step-4'. Params pass through automatically. */
    webhookUrl: '',                  /* GHL inbound webhook (Workflow trigger) that receives leads. Blank = demo mode, nothing is sent. */
    /* --- per-client build (AEO / search). Fill these in the client's copy; links can still override company/town/state/phone/address/etc. --- */
    company: '', town: '', state: '',
    siteUrl: '',                     /* canonical URL of the live page, e.g. 'https://www.coolbreezehvac.com/'. Blank = this page's own URL (no query string). */
    logoUrl: '',                     /* absolute URL of the business logo image (schema logo). Omitted when blank. */
    ogImage: '',                     /* absolute URL of the social share image. Blank = the hero photo. */
    priceRange: '',                  /* e.g. '$$'. Omitted when blank. */
    reviewsReal: false,              /* set true ONLY after the REVIEWS array below holds the business's real reviews (each with a rating). Sample reviews are never put in schema. */
    rating: '', reviewCount: ''      /* aggregate rating from a real review source, e.g. rating '4.9', reviewCount '87'. Both required for AggregateRating. */
  };

  /* ===== SAMPLE REVIEWS (marquee). These are placeholders for prospect demos. Replace this array with the business's real reviews at the client build,
     then delete the "Sample reviews" note (#smpNote in the page). platform: 'google' | 'yelp' | 'bbb' ===== */
  var REVIEWS = [
    { n: 'Maria G.', p: 'google', t: 'Our AC quit on a hot afternoon and they got someone out the same day. The tech explained everything before starting, and the house was cool again by dinner.' },
    { n: 'James T.', p: 'google', t: 'Honest advice. I thought I needed a whole new system and they showed me a simple repair instead. Fair price and very respectful in our home.' },
    { n: 'Linda R.', p: 'yelp', t: 'Friendly, on time, and they cleaned up after themselves. I called to schedule a tune-up and the whole process was easy.' },
    { n: 'Carlos M.', p: 'google', t: 'They replaced our old furnace before winter. The crew was professional and answered every question I had.' },
    { n: 'Priya S.', p: 'bbb', t: 'Clear communication from the first call to the final walkthrough. I would recommend them to my neighbors.' },
    { n: 'Dave K.', p: 'yelp', t: 'Strange noise from the outdoor unit. They found the problem quickly and told me exactly what it needed. No pressure at all.' },
    { n: 'Angela W.', p: 'google', t: 'Great experience with the ductless mini-split install in our back room. Neat work and it runs quietly.' },
    { n: 'Tom H.', p: 'bbb', t: 'Responsive and straightforward. They showed up when they said they would and fixed it right the first time.' }
  ];

  /* ===== params (robust to raw & in names, + for spaces, apostrophes, bad escapes) ===== */
  var KEYS = 'company|business|name|town|city|state|phone|call|email|address|hours|license|years|utm_[a-z]+|ref|contact';
  var P = {};
  (window.location.search || '').replace(/^\?/, '').split(new RegExp('&(?=(?:' + KEYS + ')=)', 'i')).forEach(function (kv) {
    var i = kv.indexOf('='); if (i < 1) return;
    var k = kv.slice(0, i).toLowerCase(), v = kv.slice(i + 1).replace(/\+/g, ' ');
    try { v = decodeURIComponent(v); } catch (e) { v = v.replace(/%26/gi, '&').replace(/%27/g, "'").replace(/%20/g, ' '); }
    P[k] = v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, k === 'address' || k === 'hours' ? 140 : 80);
  });
  function fmtPhone(s) { var d = (s || '').replace(/\D/g, ''); if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : (s || ''); }
  function telOf(s) { var d = (s || '').replace(/\D/g, ''); if (d.length === 10) d = '1' + d; return 'tel:+' + d; }
  var company = P.company || P.business || P.name || CONFIG.company || 'Your Company Heating & Air';
  var town = P.town || P.city || CONFIG.town || '', state = /^[a-z]{2}$/i.test(P.state || CONFIG.state || '') ? (P.state || CONFIG.state).toUpperCase() : '';
  var callNum = P.call || CONFIG.callNumber, phoneTel = telOf(callNum);
  var phoneDisp = fmtPhone(P.phone || CONFIG.phone || callNum);
  var email = P.email || CONFIG.email, address = P.address || CONFIG.address, hours = P.hours || CONFIG.hours || 'Mon-Fri 8:00 AM - 5:00 PM';
  var license = P.license || CONFIG.license;
  var NAME = CONFIG.assistantName || 'Billy';

  /* ===== logo + accent generated from the name ===== */
  var DESC = /^(heating|air|hvac|cooling|conditioning|mechanical|services?|comfort|climate|refrigeration|and|&|inc\.?|llc|co\.?|plumbing|electric)$/i;
  var words = company.replace(/&/g, ' & ').split(/\s+/).filter(Boolean), ci = words.length;
  for (var w = 1; w < words.length; w++) { if (DESC.test(words[w])) { ci = w; break; } }
  var core = words.slice(0, ci), desc = words.slice(ci).join(' ').replace(/\s*&\s*/g, ' & ').trim() || 'Heating & Cooling';
  var coreStr = core.join(' ');
  var h = 0; for (var c = 0; c < company.length; c++) h = (h * 31 + company.charCodeAt(c)) >>> 0;
  var ACS = ['#1D5FD0', '#0B7F86', '#24508F', '#4F46E5', '#B45309'], ac = ACS[h % ACS.length];
  var rr = [1, 3, 5].map(function (i) { return parseInt(ac.substr(i, 2), 16); });
  root.style.setProperty('--ac', ac);
  root.style.setProperty('--ac-d', 'rgb(' + rr.map(function (x) { return Math.round(x * .82); }).join(',') + ')');
  root.style.setProperty('--ac-s', 'rgba(' + rr.join(',') + ',.09)');
  var initials = core.slice(0, 2).map(function (x) { var ch = x.charAt(0).toUpperCase(); return /[A-Z0-9]/.test(ch) ? ch : ''; }).join('') || 'H';
  var shapeI = (h >> 3) % 4, wmI = (h >> 5) % 3;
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
  function logoHTML(dark) { return '<span class="logo s' + wmI + (dark ? ' lt' : '') + '">' + mark(dark) + wordmark() + '</span>'; }
  $$('[data-logo]').forEach(function (e) { e.innerHTML = logoHTML(false); });
  $$('[data-logo-lt]').forEach(function (e) { e.innerHTML = logoHTML(true); });
  $$('[data-mk]').forEach(function (e) { e.innerHTML = mark(true); });
  try {
    var ic = document.createElement('link'); ic.rel = 'icon';
    ic.href = 'data:image/svg+xml,' + encodeURIComponent(mark(false).replace('<svg class="mk"', '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"').replace('var(--ac)', ac));
    document.head.appendChild(ic);
    document.title = company + ' | AC Repair & Heating' + (town ? ' in ' + town : '');
  } catch (e) {}

  /* ===== logo printed onto the van side panel and the technician's shirt (positions are in the photo's own pixel space, scaled with the image) ===== */
  var vl = $('#vanLogo'), cl = $('#chestLogo');
  vl.innerHTML = logoHTML(false) + '<div class="vp">' + esc(phoneDisp) + '</div>'; cl.innerHTML = chestMark();
  function fitOv() {
    var pi = $('#phIn'), pc = $('.pic');
    if (pi && pi.clientWidth) pi.style.setProperty('--s', pi.clientWidth / 1600);
    if (pc && pc.clientWidth) pc.style.setProperty('--s', pc.clientWidth / 682);
    var lg = $('.logo', vl); if (lg) { lg.style.transform = ''; var wd = lg.scrollWidth; if (wd > 500) { lg.style.transform = 'scale(' + (500 / wd).toFixed(3) + ')'; lg.style.transformOrigin = '50% 50%'; } }
  }
  fitOv(); window.addEventListener('resize', fitOv); window.addEventListener('load', fitOv); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitOv);

  /* ===== personalized copy (textContent only) ===== */
  function txt(sel, t) { var e = $(sel); if (e) e.textContent = t; }
  txt('#h1', town ? 'Fast, Reliable AC Repair & Installation in ' + town : 'Fast, Reliable AC Repair & Installation');
  txt('#heroSub', company + ' provides expert air conditioning, heating and ductwork service' + (town ? ' for ' + town + ' homeowners' : ' for local homeowners') + '. Honest answers, clear pricing, and a team that treats your home with respect.');
  txt('#introH', town ? town + '’s trusted heating and cooling team' : 'Your trusted heating and cooling team');
  var ip = $('#introP');
  [company + ' is a local heating and cooling company' + (town ? ' serving ' + town + ' and the surrounding communities' : ' serving homeowners in our area') + '. When your air conditioner quits in the middle of summer or your furnace stops working on a cold night, you want a team that answers the phone, shows up, and fixes the problem right.',
   'We repair and install air conditioners, furnaces, heat pumps and ductless systems. Every job starts the same way: we listen to what you are seeing and feeling, check the system carefully, and explain what we found in plain language before any work begins.',
   'Whether you need an emergency repair, a replacement quote, or a maintenance plan that helps you avoid breakdowns, give ' + company + ' a call. We will walk you through your options and let you decide what makes sense for your home and budget.'
  ].forEach(function (t) { var p = document.createElement('p'); p.textContent = t; ip.appendChild(p); });
  if (license) { txt('#valLic', license.replace(/^#\s*/, '')); $('#factLic').hidden = false; $('#facts').hidden = false; }
  txt('#areaH', town ? 'Serving ' + town + ' and surrounding communities' : 'Serving our local area');
  txt('#areaP', town ? company + ' proudly serves ' + town + ' and the surrounding communities with fast, dependable heating and cooling service.' : company + ' provides heating and cooling repair, installation, and maintenance to homeowners throughout our service area.');
  if (town) { /* the map src is set below, once state names are known (needs ST) */ }
  else { $('#mapCol').hidden = true; $('#areaWrap').classList.add('solo'); }
  txt('#callH', 'Call ' + company + '. We’ll be there!');
  txt('#copy', '© ' + new Date().getFullYear() + ' ' + company + '. All rights reserved.');
  txt('#esName', NAME + ' at ' + company);
  var smsText = 'I agree to receive text messages from ' + company + ' about my request. Message and data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.';
  txt('#smsTxt', smsText);
  $$('[data-call]').forEach(function (a) { a.setAttribute('href', phoneTel); });
  $$('[data-phone-text]').forEach(function (a) { a.textContent = phoneDisp; });
  $$('[data-hours]').forEach(function (a) { a.textContent = hours; });
  function fillCI(li, sp, val, href) { var e = $(sp); if (!val) { $(li).hidden = true; return; } e.textContent = ''; if (href) { var a = document.createElement('a'); a.href = href; a.textContent = val; e.appendChild(a); } else e.textContent = val; }
  fillCI('#liAddr', '#ciAddr', address); fillCI('#liMail', '#ciMail', email, email ? 'mailto:' + email : ''); fillCI('#liHours', '#ciHours', hours);

  /* ===== header, slow cinematic reveals, barely-there parallax ===== */
  if (!rm) document.documentElement.style.scrollBehavior = 'smooth';
  var nav = $('#nav'), mbtn = $('#mbtn');
  mbtn.addEventListener('click', function () { var o = nav.classList.toggle('open'); mbtn.setAttribute('aria-expanded', o); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });
  var rv = $$('[data-reveal]');
  if (rm || !('IntersectionObserver' in window)) rv.forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      var k = 0; es.forEach(function (e) { if (e.isIntersecting) { e.target.style.setProperty('--d', Math.min(k, 3) * 300 + 'ms'); k++; e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (e) { io.observe(e); });
  }
  var pimg = $('.ph-in img');
  if (!rm && pimg && window.matchMedia && matchMedia('(min-width:901px)').matches) {
    var tick = false;
    window.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; var y = window.pageYOffset; if (y < 900) pimg.style.transform = 'translate3d(0,' + Math.min(12, y * .02).toFixed(1) + 'px,0)'; }); }, { passive: true });
  }

  /* ===== reviews marquee (sample reviews, moves right to left) ===== */
  var STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg>';
  var PF = {
    google: '<span class="pf g"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span><span class="g1">G</span><span class="g2">o</span><span class="g3">o</span><span class="g1">g</span><span class="g4">l</span><span class="g2">e</span></span></span>',
    yelp: '<span class="pf y"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#D32323" d="M12 1.5l1.7 6.6 5.6-3.8-3.4 5.8 6.6 1.5-6.6 1.7 3.4 5.7-5.6-3.7L12 22.5l-1.7-6.6-5.6 3.7 3.4-5.7-6.6-1.7 6.6-1.5-3.4-5.8 5.6 3.8z"/></svg>yelp</span>',
    bbb: '<span class="pf b"><i>BBB</i></span>'
  };
  function reviewSet(dup) {
    var s = document.createElement('div'); s.className = 'rset'; if (dup) s.setAttribute('aria-hidden', 'true');
    REVIEWS.forEach(function (r) {
      var a = document.createElement('article'); a.className = 'rc';
      var st = document.createElement('div'); st.className = 'st'; st.setAttribute('role', 'img'); st.setAttribute('aria-label', '5 out of 5 stars'); st.innerHTML = STAR + STAR + STAR + STAR + STAR;
      var p = document.createElement('p'); p.textContent = r.t;
      var f = document.createElement('div'); f.className = 'ft'; var b = document.createElement('b'); b.textContent = r.n; f.appendChild(b); var pf = document.createElement('span'); pf.innerHTML = PF[r.p] || ''; f.appendChild(pf);
      a.appendChild(st); a.appendChild(p); a.appendChild(f); s.appendChild(a);
    });
    return s;
  }
  var trk = $('#mqTrk'); trk.appendChild(reviewSet(false)); trk.appendChild(reviewSet(true));

  /* ===== embed slots ===== */
  function watch(slot, cb) {
    function chk() { var live = slot.children.length > 0 || slot.textContent.trim().length > 0; if (live) slot.setAttribute('data-live', ''); else slot.removeAttribute('data-live'); if (cb) cb(live); }
    chk(); if (window.MutationObserver) new MutationObserver(chk).observe(slot, { childList: true, subtree: true, characterData: true });
  }
  $$('.slot').forEach(function (s) {
    if (s.id === 'ghl-reviews-slot') watch(s, function (live) { $('#reviews').classList.toggle('live', live); });
    else watch(s);
  });

  /* ===== delivering a lead (quote form + chat). Hooks for GHL: CONFIG.webhookUrl, window.ARK_HVAC_ONSUBMIT(payload, files), and the window events below ===== */
  function connected() { return !!(window.ARK_HVAC_ONSUBMIT || CONFIG.webhookUrl); }
  function deliver(payload, evName, files) {
    try {
      window.dispatchEvent(new CustomEvent(evName, { detail: Object.assign({}, payload, { fileObjects: files || [] }) }));
      if (typeof window.ARK_HVAC_ONSUBMIT === 'function') window.ARK_HVAC_ONSUBMIT(payload, files || []);
      if (CONFIG.webhookUrl) fetch(CONFIG.webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  /* ===== after a lead is submitted, send the owner to page 4 (the lead-experience page). Lead details travel in the URL hash (never sent to a server). ===== */
  function leadUrl(name, issue, v) {
    var pp = (v && v.addressParts) || {}, a = pp.street || ((v && v.address) || '').slice(0, 60);
    var info = { n: name || '', p: (v && v.phone) || '', i: issue || '', a: a, c: pp.city || '', z: pp.zip || '' }, h = '';
    try { h = '#l=' + encodeURIComponent(JSON.stringify(info)); } catch (e) {}
    return (window.ARK_HVAC_LEAD_URL || CONFIG.leadUrl || 'page-4.html') + (location.search || '') + h;
  }
  function goLead(url, delay) { if (window.ARK_HVAC_NOREDIRECT) return; setTimeout(function () { location.href = url; }, delay); }

  /* ===== shared contact fields: name, mobile + text-code verification, email (required), address with type-ahead ===== */
  var ST = { Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO', Connecticut: 'CT', Delaware: 'DE', 'District of Columbia': 'DC', Florida: 'FL', Georgia: 'GA', Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY', Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN', Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT', Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY' };
  var DEMO_CODE = '123456', biasP = null;
  /* ===== service-area map: ALWAYS a city query ("Chico, CA"), never the bare word, which Google reads as a business (Chico's clothing in Scottsdale).
     State comes from &state= (2 letters or the full name). With no state we ask for "City, USA". No pins, just the locality. ===== */
  if (town) {
    var stFull = String(P.state || '').toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
    if (!state && ST[stFull]) state = ST[stFull];
    var cityQ = town + ', ' + (state || 'USA');
    $('#mapFrame').src = 'https://maps.google.com/maps?q=' + encodeURIComponent(cityQ) + '&z=11&output=embed&hl=en';
    $('#mapOpen').textContent = 'Open ' + cityQ + ' in Maps'; $('#mapOpen').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(cityQ);
  }
  /* ===== AEO (answer engine optimization): answer-first FAQ, per-business head tags and JSON-LD schema, all built from the same values the page shows
     (company, town, state, phone, address, hours). On the demo this runs in the browser; for a client, run tools/export-aeo.mjs to get the same tags as static HTML. ===== */
  var loc = town ? town + (state ? ', ' + state : '') : '', inT = town ? ' in ' + town : '';
  var FAQ = [
    ['How much does AC repair cost' + inT + '?', 'The cost depends on what is actually wrong, so ' + company + ' confirms pricing after a technician diagnoses your system. We do not guess over the phone. You will hear the cause, your repair options and the price before any work begins, and then you decide whether to go ahead.'],
    ['Does ' + company + ' offer same-day AC repair' + inT + '?', 'Same-day appointments are often available' + (town ? ' for ' + town + ' homeowners' : '') + ', depending on that day\u2019s schedule and how urgent the problem is. Call ' + company + ' at ' + phoneDisp + ' and we will tell you the earliest time a technician can reach your home. If today is full, we will offer the next available window.'],
    ['What should I do if my AC stops cooling?', 'First confirm the thermostat is set to cool, check your breaker, and replace a dirty air filter. If the air is still warm, turn the system off so it does not run in a bad state, and call ' + company + ' at ' + phoneDisp + '. A technician can diagnose the cause and explain your options.'],
    ['Should I repair or replace my air conditioner?', 'It depends on the age of the system, how often it breaks down and what the repair involves. A technician from ' + company + ' will inspect your equipment, explain what they found in plain language and go over both options with you' + inT + '. If a repair is the smart choice, we will say so.'],
    ['How often should I have my heating and cooling system serviced?', 'Most manufacturers recommend a professional tune-up once a year, ideally before the cooling or heating season begins. A checkup catches small problems before they become breakdowns and keeps your system efficient. ' + company + ' offers maintenance and tune-ups for homes' + inT + '. Call us to schedule one.'],
    ['What is a ductless mini-split, and is it right for my home?', 'A ductless mini-split heats and cools one room without ductwork, which suits additions, garages and rooms that never match the rest of the house. A technician from ' + company + ' can look at your space' + inT + ' and tell you whether a mini-split or your existing system makes more sense.'],
    ['What areas does ' + company + ' serve?', company + ' serves ' + (town ? town + ' and the surrounding communities' : 'homeowners throughout our service area') + ' with air conditioning, heating and ductwork service. Not sure whether we cover your address? Call ' + phoneDisp + ' or send a request through this page, and we will confirm right away whether we can get a technician to your home.'],
    ['What are ' + company + '\u2019s hours, and how do I book service?', company + ' is open ' + hours + '. Call ' + phoneDisp + ', request a quote online, or use the Instant Estimate chat on this page to get started. We will call or text you back to confirm a time that works for you, and a technician arrives ready to look at the problem.'],
    ['Is ' + company + ' licensed and insured?', 'Yes. ' + company + ' is a licensed and insured heating and cooling contractor' + (town ? ' serving ' + town : '') + (license ? ', and our license number is ' + license.replace(/^#\s*/, '') : '') + '. If you would like to see our license and insurance details before we visit, just ask when you call or when we confirm your appointment.']
  ];
  var faqBox = $('#faqList');
  FAQ.forEach(function (qa, i) {
    var d = document.createElement('details'), s = document.createElement('summary'), p = document.createElement('p');
    s.textContent = qa[0]; p.textContent = qa[1]; if (i === 0) d.open = true;
    d.appendChild(s); d.appendChild(p); faqBox.appendChild(d);
  });

  /* NAP (name, address, phone) in the footer, the same strings used in the header, contact block and schema */
  (function () {
    var n = $('#nap'); if (!n) return;
    var b = document.createElement('strong'); b.textContent = company; n.appendChild(b);
    var l2 = document.createElement('span'); l2.textContent = address || (loc ? 'Serving ' + loc : ''); if (l2.textContent) n.appendChild(l2);
    var a = document.createElement('a'); a.href = phoneTel; a.textContent = phoneDisp; n.appendChild(a);
  })();
  $('#heroImg').alt = company + ' service van' + (loc ? ' serving ' + loc : '');
  $('#techImg').alt = company + ' technician inspecting an outdoor air conditioner at a home' + inT;

  /* ----- head tags ----- */
  var pageUrl = CONFIG.siteUrl || window.location.href.split(/[?#]/)[0];
  var ogImg = CONFIG.ogImage || ($('#heroImg') ? $('#heroImg').src : '');
  var titleStr = company + ' | AC Repair & Heating' + (loc ? ' in ' + loc : '');
  var descStr = (function () {
    var svc = 'AC repair, installation, furnace service, tune-ups, ductwork and ductless mini-splits', where = loc ? ' in ' + loc : '';
    var c = [company + ' provides ' + svc + where + '. Call ' + phoneDisp + ' or request a quote online.', company + ' provides ' + svc + where + '. Call ' + phoneDisp + '.', company + ' provides AC repair, heating and installation' + where + '. Call ' + phoneDisp + '.'];
    for (var i = 0; i < c.length; i++) if (c[i].length <= 158) return c[i];
    return c[2].slice(0, 155).replace(/\s+\S*$/, '') + '...';
  })();
  function headEl(sel, tag, attrs) { var e = document.head.querySelector(sel); if (!e) { e = document.createElement(tag); document.head.appendChild(e); } for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function metaN(n, c) { headEl('meta[name="' + n + '"]', 'meta', { name: n, content: c }); }
  function metaP(p, c) { headEl('meta[property="' + p + '"]', 'meta', { property: p, content: c }); }
  document.title = titleStr;
  if (!document.documentElement.getAttribute('lang')) document.documentElement.setAttribute('lang', 'en-US');
  metaN('description', descStr);
  headEl('link[rel="canonical"]', 'link', { rel: 'canonical', href: pageUrl });
  metaP('og:type', 'website'); metaP('og:site_name', company); metaP('og:locale', 'en_US'); metaP('og:title', titleStr); metaP('og:description', descStr); metaP('og:url', pageUrl);
  if (ogImg) { metaP('og:image', ogImg); metaP('og:image:alt', $('#heroImg').alt); }
  metaN('twitter:card', 'summary_large_image'); metaN('twitter:title', titleStr); metaN('twitter:description', descStr); if (ogImg) metaN('twitter:image', ogImg);

  /* ----- JSON-LD ----- */
  var stName = ''; for (var sk in ST) if (ST[sk] === state) stName = sk;
  var tDigits = (P.phone || CONFIG.phone || callNum).replace(/\D/g, ''); if (tDigits.length === 10) tDigits = '1' + tDigits;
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
  var svcNodes = $$('.svc').map(function (a, i) { var h3 = $('h3', a), p = $('p', a); return { '@type': 'Service', '@id': pageUrl + '#service-' + (i + 1), name: h3.textContent, serviceType: h3.textContent, description: p.textContent, provider: { '@id': pageUrl + '#business' }, areaServed: town ? { '@type': 'City', name: town } : undefined }; });
  var biz = { '@type': 'HVACBusiness', '@id': pageUrl + '#business', name: company, url: pageUrl, description: descStr, telephone: tDigits.length === 11 ? '+' + tDigits : phoneDisp };
  if (ogImg) biz.image = ogImg;
  if (CONFIG.logoUrl) biz.logo = CONFIG.logoUrl;
  if (email) biz.email = email;
  if (CONFIG.priceRange) biz.priceRange = CONFIG.priceRange;
  if (address || town) {
    var ad = { '@type': 'PostalAddress', addressCountry: 'US' };
    if (address) { ad.streetAddress = address.split(/\s*,\s*/)[0]; var zp = /\b(\d{5})(?:-\d{4})?\b/.exec(address); if (zp) ad.postalCode = zp[1]; }
    if (town) ad.addressLocality = town; if (state) ad.addressRegion = state; biz.address = ad;
  }
  if (town) biz.areaServed = { '@type': 'City', name: town, containedInPlace: stName ? { '@type': 'State', name: stName } : undefined };
  var hs = hoursSpec(hours); if (hs) biz.openingHoursSpecification = [hs];
  biz.makesOffer = svcNodes.map(function (s) { return { '@type': 'Offer', itemOffered: { '@id': s['@id'] } }; });
  /* Reviews and ratings are marked up ONLY when real reviews have been swapped in (CONFIG.reviewsReal) and an aggregate is supplied. Sample reviews are never marked up. */
  if (CONFIG.reviewsReal) {
    var rv2 = REVIEWS.filter(function (r) { return r.rating; }).map(function (r) { return { '@type': 'Review', author: { '@type': 'Person', name: r.n }, reviewRating: { '@type': 'Rating', ratingValue: String(r.rating), bestRating: '5' }, reviewBody: r.t }; });
    if (rv2.length) biz.review = rv2;
    if (CONFIG.rating && CONFIG.reviewCount) biz.aggregateRating = { '@type': 'AggregateRating', ratingValue: String(CONFIG.rating), reviewCount: String(CONFIG.reviewCount), bestRating: '5' };
  }
  var graph = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': pageUrl + '#webpage', url: pageUrl, name: titleStr, description: descStr, inLanguage: 'en-US', about: { '@id': pageUrl + '#business' }, breadcrumb: { '@id': pageUrl + '#breadcrumb' } },
    biz
  ].concat(svcNodes, [
    { '@type': 'FAQPage', '@id': pageUrl + '#faq', mainEntity: FAQ.map(function (qa) { return { '@type': 'Question', name: qa[0], acceptedAnswer: { '@type': 'Answer', text: qa[1] } }; }) },
    { '@type': 'BreadcrumbList', '@id': pageUrl + '#breadcrumb', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: pageUrl }, { '@type': 'ListItem', position: 2, name: 'Services', item: pageUrl + '#services' }] }
  ]) };
  var ldEl = document.getElementById('arkLD');
  if (!(ldEl && ldEl.textContent.trim())) { ldEl = document.createElement('script'); ldEl.type = 'application/ld+json'; ldEl.id = 'arkLD'; ldEl.textContent = JSON.stringify(graph); document.head.appendChild(ldEl); }
  window.ARK_AEO = { title: titleStr, description: descStr, canonical: pageUrl, ogImage: ogImg, ogImageAlt: $('#heroImg').alt, siteName: company, ld: graph };
  /* Address suggestions use the free Photon / OpenStreetMap geocoder (no key, no billing). */
  function bias() {
    if (biasP) return biasP; if (!town) return (biasP = Promise.resolve(null));
    biasP = fetch('https://photon.komoot.io/api/?lang=en&limit=1&q=' + encodeURIComponent(town + (state ? ', ' + state : ''))).then(function (r) { return r.json(); }).then(function (j) { var c = j.features && j.features[0] && j.features[0].geometry.coordinates; return c ? { lon: c[0], lat: c[1] } : null; }).catch(function () { return null; });
    return biasP;
  }
  function fromFeature(ft) {
    var p = ft.properties || {}, c = (ft.geometry && ft.geometry.coordinates) || []; if (p.countrycode && p.countrycode !== 'US') return null;
    var street = p.housenumber ? p.housenumber + ' ' + (p.street || p.name || '') : (p.street || (p.type === 'street' ? p.name : '')); street = (street || '').trim();
    var city = p.city || p.town || p.village || p.locality || p.district || '', st = ST[p.state] || p.state || '', zip = p.postcode || '';
    if (!street || !city) return null;
    return { street: street, city: city, state: st, zip: zip, lat: c[1], lon: c[0], label: street + ', ' + city + (st ? ', ' + st : '') + (zip ? ' ' + zip : '') };
  }
  var FIELDS_HTML = '<div data-g><label class="lbl">Full name</label><input class="fi" name="name" autocomplete="name" required><div class="err"></div></div>' +
    '<div data-g><label class="lbl">Mobile phone</label><div class="inl"><input class="fi" name="phone" type="tel" inputmode="tel" autocomplete="tel" required><button type="button" class="btn line sm" data-otp-send>Send code</button></div>' +
    '<div class="otp" hidden><div class="inl" style="margin-top:8px"><input class="fi" name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6-digit code" aria-label="6-digit code"><button type="button" class="btn line sm" data-otp-verify>Verify</button></div><span class="hint"></span></div>' +
    '<div class="vok" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>Mobile number verified <button type="button" class="lnk" data-change style="padding:0;min-height:0;margin-left:6px">Change</button></div><div class="err"></div></div>' +
    '<div data-g><label class="lbl">Email</label><input class="fi" name="email" type="email" autocomplete="email" required><div class="err"></div></div>' +
    '<div data-g class="adr"><label class="lbl">Service address</label><input class="fi" name="addr" autocomplete="off" role="combobox" aria-expanded="false" aria-autocomplete="list" placeholder="Start typing your address" required><ul class="sug" role="listbox" hidden></ul><button type="button" class="lnk" data-geo>Use my location</button><div class="err"></div></div>';
  function mkFields(host) {
    host.innerHTML = FIELDS_HTML;
    var q = function (s) { return host.querySelector(s); };
    var ph = q('[name=phone]'), send = q('[data-otp-send]'), box = q('.otp'), code = q('[name=code]'), ver = q('[data-otp-verify]'), hint = q('.hint'), vok = q('.vok');
    var ad = q('[name=addr]'), sug = q('.sug'), geo = q('[data-geo]'), st = { verified: false, parts: null };
    function err(inp, msg) { var g = inp.closest('[data-g]'); var er = g.querySelector('.err'); er.textContent = msg || ''; inp.classList.toggle('bad', !!msg); }
    host.addEventListener('input', function (e) { var t = e.target; if (t.classList && t.classList.contains('bad')) err(t, ''); });
    /* --- phone code ---
       GHL: when this is a GHL form embed, turn on the form's native phone verification instead. For this front end, define
       window.ARK_HVAC_OTP = { send: async function (phone) {...}, verify: async function (phone, code) { return true/false; } } (e.g. call a GHL workflow webhook that texts the code). */
    var hook = function () { return window.ARK_HVAC_OTP && typeof window.ARK_HVAC_OTP.send === 'function' && typeof window.ARK_HVAC_OTP.verify === 'function'; };
    var cdT = null;
    function cooldown(n) { clearInterval(cdT); send.disabled = true; (function t() { if (n <= 0) { send.disabled = false; send.textContent = 'Resend code'; return; } send.textContent = 'Resend in ' + n + 's'; n--; cdT = setTimeout(t, 1000); })(); }
    send.addEventListener('click', function () {
      var d = ph.value.replace(/\D/g, ''); if (d.length < 10) { err(ph, 'Enter a 10-digit phone number'); return; } err(ph, '');
      send.disabled = true; send.textContent = 'Sending...';
      Promise.resolve(hook() ? window.ARK_HVAC_OTP.send(ph.value.trim()) : null).then(function () {
        box.hidden = false; hint.textContent = hook() ? 'We texted a 6-digit code to ' + fmtPhone(ph.value) + '.' : 'Demo preview: no text is sent. Enter ' + DEMO_CODE + ' to continue.';
        cooldown(30); if (!(window.matchMedia && matchMedia('(max-width:820px)').matches)) code.focus();
      }).catch(function () { err(ph, 'We could not send the code. Please try again.'); send.disabled = false; send.textContent = 'Send code'; });
    });
    ver.addEventListener('click', function () {
      var cv = code.value.replace(/\D/g, ''); if (cv.length !== 6) { err(code, 'Enter the 6-digit code'); return; }
      ver.disabled = true;
      Promise.resolve(hook() ? window.ARK_HVAC_OTP.verify(ph.value.trim(), cv) : cv === DEMO_CODE).then(function (ok) {
        ver.disabled = false;
        if (!ok) { err(code, 'That code does not match. Try again.'); return; }
        st.verified = true; err(code, ''); err(ph, ''); ph.readOnly = true; box.hidden = true; send.hidden = true; vok.hidden = false;
      }).catch(function () { ver.disabled = false; err(code, 'We could not verify the code. Please try again.'); });
    });
    q('[data-change]').addEventListener('click', function () { st.verified = false; ph.readOnly = false; vok.hidden = true; send.hidden = false; send.disabled = false; send.textContent = 'Send code'; code.value = ''; ph.focus(); });
    /* --- address type-ahead --- */
    var cur = [], idx = -1, dT = null, ctl = null;
    function hide() { sug.hidden = true; ad.setAttribute('aria-expanded', 'false'); idx = -1; }
    function mark2() { Array.prototype.forEach.call(sug.children, function (li, i) { li.setAttribute('aria-selected', i === idx ? 'true' : 'false'); }); }
    function pick(it) { ad.value = it.label; st.parts = it; err(ad, ''); hide(); }
    function show(items) {
      cur = items; sug.innerHTML = ''; if (!items.length) { hide(); return; }
      items.forEach(function (it, i) { var li = document.createElement('li'); li.setAttribute('role', 'option'); li.textContent = it.street; var sm = document.createElement('small'); sm.textContent = it.city + (it.state ? ', ' + it.state : '') + (it.zip ? ' ' + it.zip : ''); li.appendChild(sm); li.addEventListener('click', function () { pick(it); }); sug.appendChild(li); });
      var pw = document.createElement('li'); pw.className = 'pw'; pw.textContent = 'Suggestions from OpenStreetMap'; sug.appendChild(pw);
      sug.hidden = false; ad.setAttribute('aria-expanded', 'true'); idx = -1;
    }
    function run(qv, bb, box) {
      var u = 'https://photon.komoot.io/api/?lang=en&limit=12&q=' + encodeURIComponent(qv) + (bb ? '&lat=' + bb.lat + '&lon=' + bb.lon + '&location_bias_scale=0.6' : '') + (bb && box ? '&bbox=' + [bb.lon - .9, bb.lat - .7, bb.lon + .9, bb.lat + .7].map(function (n) { return n.toFixed(4); }).join(',') : '');
      return fetch(u, ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (j) {
        var seen = {}, out = []; (j.features || []).forEach(function (ft) { var it = fromFeature(ft); if (it && !seen[it.label]) { seen[it.label] = 1; out.push(it); } });
        return out;
      });
    }
    function search(qv) {
      if (ctl && ctl.abort) ctl.abort(); ctl = window.AbortController ? new AbortController() : null;
      /* look near the business's town first; only fall back to nationwide results when nothing local matches */
      bias().then(function (bb) { return run(qv, bb, true).then(function (out) { return out.length || !bb ? out : run(qv, bb, false); }); }).then(function (out) { show(out.slice(0, 6)); }).catch(function () {});
    }    ad.addEventListener('focus', function () { bias(); });
    ad.addEventListener('input', function () { st.parts = null; clearTimeout(dT); var v = ad.value.trim(); if (v.length < 4) { hide(); return; } dT = setTimeout(function () { search(v); }, 320); });
    ad.addEventListener('keydown', function (e) {
      if (sug.hidden || !cur.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); idx = Math.min(cur.length - 1, idx + 1); mark2(); } else if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(0, idx - 1); mark2(); } else if (e.key === 'Enter' && idx > -1) { e.preventDefault(); pick(cur[idx]); } else if (e.key === 'Escape') { hide(); }
    });
    ad.addEventListener('blur', function () { setTimeout(hide, 220); });
    geo.addEventListener('click', function () {
      if (!navigator.geolocation) { err(ad, 'Location is not available here. Please type your address.'); return; }
      var t0 = geo.textContent; geo.textContent = 'Finding your location...'; geo.disabled = true;
      function done() { geo.textContent = t0; geo.disabled = false; }
      navigator.geolocation.getCurrentPosition(function (pos) {
        fetch('https://photon.komoot.io/reverse?lang=en&limit=1&lon=' + pos.coords.longitude + '&lat=' + pos.coords.latitude).then(function (r) { return r.json(); }).then(function (j) {
          var it = j.features && j.features[0] && fromFeature(j.features[0]); done();
          if (it) pick(it); else err(ad, 'We could not match your location to an address. Please type it.');
        }).catch(function () { done(); err(ad, 'We could not look up your address. Please type it.'); });
      }, function () { done(); err(ad, 'Could not get your location. Please type your address.'); }, { timeout: 10000, maximumAge: 60000 });
    });
    return {
      validate: function () {
        var bad = null, nm = q('[name=name]'), em = q('[name=email]');
        function flag(inp, msg) { err(inp, msg); if (msg && !bad) bad = inp; }
        flag(nm, nm.value.trim() ? '' : 'Required');
        var d = ph.value.replace(/\D/g, ''); flag(ph, !ph.value.trim() ? 'Required' : d.length < 10 ? 'Enter a 10-digit phone number' : !st.verified ? 'Tap Send code and verify your number' : '');
        flag(em, !em.value.trim() ? 'Required' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim()) ? '' : 'Enter a valid email address');
        flag(ad, ad.value.trim().length < 6 ? 'Enter your service address' : '');
        if (bad && bad.focus) bad.focus();
        return !bad;
      },
      values: function () {
        var p = st.parts || {};
        return { name: q('[name=name]').value.trim(), phone: ph.value.trim(), phoneVerified: st.verified, email: q('[name=email]').value.trim(), address: ad.value.trim(), addressParts: { street: p.street || '', city: p.city || '', state: p.state || '', zip: p.zip || '', lat: p.lat || null, lon: p.lon || null } };
      }
    };
  }

  /* ===== quote request form (tap-to-choose issue) ===== */
  var ISSUES = ['Not cooling', 'Not heating', 'Strange noise or smell', 'Leaking water', 'New system or replacement', 'Maintenance or tune-up', 'Other'];
  var qForm = $('#qForm'), qChips = $('#qChips'), qOther = $('#qOther'), qF = mkFields($('#qFields'));
  ISSUES.forEach(function (t) { var l = document.createElement('label'); l.className = 'qc'; var i = document.createElement('input'); i.type = 'radio'; i.name = 'issue'; i.value = t; var s = document.createElement('span'); s.textContent = t; l.appendChild(i); l.appendChild(s); qChips.appendChild(l); });
  qChips.addEventListener('change', function () { var v = qForm.elements.issue.value; qOther.hidden = v !== 'Other'; $('[data-for=issue]', qForm).textContent = ''; if (v === 'Other') qForm.elements.other.focus(); });
  qForm.addEventListener('submit', function (e) {
    e.preventDefault(); var bad = false, iss = qForm.elements.issue.value, oth = qForm.elements.other.value.trim();
    if (!iss) { $('[data-for=issue]', qForm).textContent = 'Pick what’s going on'; bad = true; }
    if (iss === 'Other' && !oth) { $('[data-for=other]', qForm).textContent = 'Tell us a little about it'; bad = true; } else $('[data-for=other]', qForm).textContent = '';
    if (!qF.validate()) bad = true;
    if (bad) { if (!iss) qChips.scrollIntoView({ block: 'center', behavior: rm ? 'auto' : 'smooth' }); return; }
    var v = qF.values(), sms = qForm.elements.sms.checked, issue = iss === 'Other' ? 'Other: ' + oth : iss;
    var tags = ['Quote Request', 'Request: ' + iss]; if (sms) tags.push('SMS consent'); if (v.phoneVerified) tags.push('Phone verified');
    var payload = { source: 'Quote request form', company: company, town: town, requestType: 'Quote request', issue: issue, contact: Object.assign(v, { preferredContact: sms ? 'Text' : 'Call', smsConsent: sms, smsConsentText: sms ? smsText : '', smsConsentAt: sms ? new Date().toISOString() : '' }), tags: tags, page: location.href.split('#')[0], submittedAt: new Date().toISOString() };
    deliver(payload, 'ark-quote-submit', []);
    var nextUrl = leadUrl(v.name, iss === 'Other' ? oth : iss, v);
    var ok = qForm.nextElementSibling; qForm.hidden = true;
    if (ok && ok.classList.contains('ok')) {
      ok.textContent = ''; var h3 = document.createElement('h3'); h3.textContent = 'Thanks, ' + v.name.split(/\s+/)[0] + '. We got it.'; var p1 = document.createElement('p'); p1.style.cssText = 'color:var(--slate);margin:0'; p1.textContent = 'A ' + company + ' team member will reach out shortly.';
      ok.appendChild(h3); ok.appendChild(p1);
      var cb = document.createElement('a'); cb.className = 'btn go'; cb.href = phoneTel; cb.textContent = 'Call Now'; ok.appendChild(cb);
      var nx = document.createElement('a'); nx.className = 'btn'; nx.href = nextUrl; nx.style.cssText = 'margin-left:10px;background:var(--ac)'; nx.textContent = 'See what happens next'; ok.appendChild(nx);
      if (!connected()) { var n = document.createElement('p'); n.className = 'note'; n.style.marginTop = '14px'; n.textContent = 'Demo preview: this form isn’t connected yet, so nothing was sent.'; ok.appendChild(n); }
      ok.classList.add('show');
    }
    goLead(nextUrl, 2800);
  });

  /* ================= INSTANT ESTIMATE ASSISTANT =================
     Front-end only. To wire into GHL later (any one of):
       1) Set CONFIG.webhookUrl to a GHL Workflow "Inbound Webhook" URL. Each finished chat POSTs the JSON payload below.
          In the workflow: Create/Update Contact (map contact.*), add tags from payload.tags, add a Note with payload.transcript.
       2) Define window.ARK_HVAC_ONSUBMIT = function (payload, files) {...} before this script.
       3) Listen for the 'ark-estimate-submit' event on window (event.detail = payload, event.detail.fileObjects = File[]).
     Photos stay in the browser; payload.photos has metadata only. Upload files.fileObjects to GHL (Media or custom field) in your hook.
     Or paste GHL's own Chat Widget / Conversation AI code into #ghl-chat-slot: this launcher hides itself automatically. */
  var es = $('#es'), esB = $('#esB'), esF = $('#esF'), esI = $('#esI'), estL = $('#estL'), estBar = $('#estBar');
  var RUN = 0, D = {}, TR = [], pendChips = null, pendText = null, started = false, ESPHONE = phoneTel;
  var small = window.matchMedia && matchMedia('(max-width:820px)').matches;
  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }
  function sc() { esB.scrollTop = esB.scrollHeight; }
  function alive(id) { if (id !== RUN) throw 'cancel'; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, rm ? 80 : ms); }); }
  function log(from, t) { TR.push({ from: from, text: t, at: new Date().toISOString() }); }
  function user(t) { esB.appendChild(el('div', 'm u', t)); log('customer', t); sc(); }
  async function say(id, t, btns, cls) {
    var ty = el('div', 'm b'); ty.innerHTML = '<span class="ty"><i></i><i></i><i></i></span>'; esB.appendChild(ty); sc();
    await sleep(Math.min(1000, 420 + t.length * 7)); alive(id);
    ty.textContent = t; if (cls) ty.style.fontSize = '13px'; log('assistant', t);
    (btns || []).forEach(function (b) {
      var a = el('a', 'btn go', b.label); a.setAttribute('href', b.href);
      if (b.href.indexOf('#') === 0) a.addEventListener('click', function () { closeEs(); });
      ty.appendChild(a);
    });
    sc();
  }
  function choose(id, opts) {
    return new Promise(function (res) {
      var box = el('div', 'chips');
      opts.forEach(function (o) {
        var b = el('button', null, o); b.type = 'button';
        b.addEventListener('click', function () { pendChips = null; box.remove(); user(o); res(o); });
        box.appendChild(b);
      });
      esB.appendChild(box); sc(); pendChips = { opts: opts, box: box, res: res };
    });
  }
  function ask(id, ph, skip) {
    return new Promise(function (res) {
      var box = null;
      function done(v, echo) { pendText = null; if (box) box.remove(); esI.placeholder = 'Type a message'; if (echo) user(echo); res(v); }
      pendText = function (v) { done(v, v); };
      esI.placeholder = ph || 'Type here'; if (!small) esI.focus();
      if (skip) { box = el('div', 'chips'); var b = el('button', null, skip); b.type = 'button'; b.addEventListener('click', function () { done('', skip); }); box.appendChild(b); esB.appendChild(box); sc(); }
    });
  }
  function upload(id, label, skip) {
    return new Promise(function (res) {
      var m = el('div', 'm b wide'), w = el('div', 'upl'), lb = el('label', 'btn go', label), inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*,application/pdf'; inp.multiple = true; lb.appendChild(inp); w.appendChild(lb); m.appendChild(w); esB.appendChild(m);
      var box = el('div', 'chips'), sk = el('button', null, skip || 'Skip'); sk.type = 'button'; box.appendChild(sk); esB.appendChild(box); sc();
      function fin(files) { m.remove(); box.remove(); res(files); }
      inp.addEventListener('change', function () {
        var files = Array.prototype.slice.call(inp.files || [], 0, 4); if (!files.length) return;
        var u = el('div', 'm u');
        files.forEach(function (f) { if (/^image\//.test(f.type)) { var im = document.createElement('img'); im.className = 'th'; im.alt = 'Uploaded photo'; im.src = URL.createObjectURL(f); u.appendChild(im); } else u.appendChild(el('div', null, f.name)); });
        esB.appendChild(u); log('customer', '[uploaded ' + files.length + ' file(s): ' + files.map(function (f) { return f.name; }).join(', ') + ']'); sc(); fin(files);
      });
      sk.addEventListener('click', function () { user(skip || 'Skip'); fin([]); });
    });
  }
  function capture(id) {
    return new Promise(function (res) {
      var m = el('div', 'm b wide'), f = el('form', 'fg'); f.noValidate = true;
      var fg = el('div', 'fgrp'); f.appendChild(fg); var F = mkFields(fg);
      var rest = el('div', 'fgrp');
      rest.innerHTML = '<div><span class="lbl">Best way to reach you</span><div class="rad"><label><input type="radio" name="pref" value="Call" checked> Call</label><label><input type="radio" name="pref" value="Text"> Text</label></div></div><label class="ck"><input type="checkbox" name="sms"><span></span></label><div class="err" data-sms></div><button class="btn go" type="submit">Send my request</button>';
      f.appendChild(rest); $('.ck span', rest).textContent = smsText; m.appendChild(f); esB.appendChild(m); sc();
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var bad = !F.validate();
        var pref = f.elements.pref.value, sms = f.elements.sms.checked, se = $('[data-sms]', m);
        if (pref === 'Text' && !sms) { se.textContent = 'Check the box to get texts, or choose Call.'; bad = true; } else se.textContent = '';
        if (bad) return;
        var c = Object.assign(F.values(), { preferredContact: pref, smsConsent: sms, smsConsentText: sms ? smsText : '', smsConsentAt: sms ? new Date().toISOString() : '' });
        m.remove(); user(c.name + ' · ' + c.phone); res(c);
      });
    });
  }  var FAQS = [
    [/hour|open|close|weekend|saturday|sunday/i, 'Our hours are ' + hours + '. If your heat or AC is out, call anyway and we\'ll tell you the soonest we can get there.'],
    [/price|cost|how much|quote|estimate|charge|fee/i, 'Pricing depends on your system and what we find, so a tech will confirm it after a quick look. We never guess prices over chat.'],
    [/area|serve|service area|zip|near|where/i, town ? 'We serve ' + town + ' and the surrounding communities. Share your address and we\'ll confirm we cover it.' : 'We serve homeowners throughout our local area. Share your address and we\'ll confirm we cover it.'],
    [/financ|payment|monthly|credit/i, 'Financing options may be available for larger projects. A team member can go over current options with you.'],
    [/warrant|guarantee/i, 'Warranty coverage depends on the equipment and the work. A team member can explain what applies to your situation.'],
    [/emergenc|urgent|no heat|no ac|not cooling|not heating/i, 'For an emergency, calling is fastest. Tap Call Now and we\'ll get someone moving.'],
    [/maint|tune|plan|member/i, 'Our maintenance plan keeps your system tuned up twice a year with priority service. We can send you the details.'],
    [/licens|insur/i, (license ? 'Our license number is ' + license + '. ' : '') + 'Our team can share our license and insurance details when they reach out.'],
    [/filter/i, 'Filters usually need changing every 1 to 3 months, depending on the type. If you tell us your size, we can help you find the right one.']
  ];
  function faq(t) { for (var i = 0; i < FAQS.length; i++) if (FAQS[i][0].test(t)) return FAQS[i][1]; return ''; }

  async function flow(id) {
    D = { company: company, town: town, assistant: NAME }; TR = [];
    await say(id, 'Hey there, I’m ' + NAME + ', ' + company + '’s virtual assistant. What can I help you with today?');
    var top = await choose(id, ['AC & Heating', 'Air Filters', 'Maintenance Membership', 'Ask Anything', 'Upload a Photo', 'Compare a Quote']); D.requestType = top;
    var photos = [];
    if (top === 'AC & Heating') {
      await say(id, 'Got it. What’s going on?');
      D.issue = await choose(id, ['Not cooling', 'Not heating', 'Strange noise or smell', 'Leaking water', 'Want a new system', 'Something else']);
      await say(id, 'How old is your system, roughly?');
      D.systemAge = await choose(id, ['Under 5 years', '5-10 years', '10-15 years', '15+ years', 'Not sure']);
      await say(id, 'Is this an emergency? (no heat or AC right now)');
      D.emergency = (await choose(id, ['Yes', 'No'])) === 'Yes';
      if (D.emergency) {
        await say(id, 'That sounds urgent. Please call us right now so we can get someone moving.', [{ label: 'Call Now', href: ESPHONE }]);
        await say(id, 'Or leave your details below and we’ll call you right back.');
      }
    } else if (top === 'Air Filters') {
      await say(id, 'Do you know your filter size?');
      var fo = await choose(id, ['Enter size', 'Upload photo of filter', 'Not sure - have a tech check it']);
      if (fo === 'Enter size') { await say(id, 'Type it like 16x25x1. It’s printed on the edge of your current filter.'); D.filterSize = await ask(id, '16x25x1'); }
      else if (fo === 'Upload photo of filter') { await say(id, 'Snap a photo of the filter edge or label so we can read the size.'); photos = await upload(id, 'Choose a photo', 'Skip'); }
      else D.filterSize = 'Not sure, tech to check';
    } else if (top === 'Maintenance Membership') {
      await say(id, 'Our maintenance plan keeps your system tuned up twice a year with priority service. Want the details or to sign up?');
      D.membershipIntent = await choose(id, ['Get the details', 'Sign me up']);
    } else if (top === 'Ask Anything') {
      var more = true;
      while (more) {
        await say(id, 'Sure. What would you like to know?');
        var q = await ask(id, 'Type your question'); D.question = (D.question ? D.question + ' | ' : '') + q;
        var ans = faq(q);
        if (ans) { await say(id, ans); var nx = await choose(id, ['Get my estimate', 'Ask something else']); more = nx === 'Ask something else'; }
        else { await say(id, 'Great question. Let me have a tech get back to you.'); more = false; }
      }
    } else if (top === 'Upload a Photo') {
      await say(id, 'Snap a photo of your unit, thermostat, or the problem area. It helps our tech come prepared.');
      photos = await upload(id, 'Choose a photo', 'Skip for now');
      await say(id, 'Anything you’d like to add?');
      D.notes = await ask(id, 'Add a note (optional)', 'Nothing to add');
    } else if (top === 'Compare a Quote') {
      await say(id, 'Upload or describe the quote you got, and we’ll give you an honest second look.');
      var qo = await choose(id, ['Upload the quote', 'I’ll describe it']);
      if (qo === 'Upload the quote') photos = await upload(id, 'Choose a file or photo', 'Skip');
      else D.quoteText = await ask(id, 'Describe the quote');
    }
    D.photos = photos.map(function (f) { return { name: f.name, type: f.type, size: f.size }; }); D.fileObjects = photos;
    await say(id, 'Perfect. Where should we send your estimate?');
    var ct = await capture(id); D.contact = ct;
    var first = ct.name.split(/\s+/)[0];
    submitLead();
    var nextUrl = leadUrl(ct.name, D.issue || D.requestType, ct);
    await say(id, 'Thanks, ' + first + '! A ' + company + ' team member will reach out shortly.', [{ label: 'Call Now', href: ESPHONE }, { label: 'Book a Time', href: CONFIG.bookUrl || '#contact' }, { label: 'See what happens next', href: nextUrl }]);
    goLead(nextUrl, 4500);
    if (!connected()) await say(id, 'Demo preview: this assistant isn’t connected yet, so nothing was sent.', null, 'small');
  }
  function submitLead() {
    var tags = ['Instant Estimate', 'Request: ' + D.requestType]; if (D.emergency) tags.push('Emergency'); if (D.contact.smsConsent) tags.push('SMS consent'); if (D.contact.phoneVerified) tags.push('Phone verified');
    var payload = { source: 'Instant Estimate assistant', company: company, town: town, assistant: NAME, requestType: D.requestType, issue: D.issue || '', systemAge: D.systemAge || '', emergency: !!D.emergency, filterSize: D.filterSize || '', membershipIntent: D.membershipIntent || '', question: D.question || '', quoteText: D.quoteText || '', notes: D.notes || '', photos: D.photos, contact: D.contact, tags: tags, transcript: TR.slice(), page: location.href.split('#')[0], submittedAt: new Date().toISOString() };
    deliver(payload, 'ark-estimate-submit', D.fileObjects);
  }
  function start() {
    var id = ++RUN; esB.innerHTML = ''; pendChips = null; pendText = null; esI.placeholder = 'Type a message';
    flow(id).catch(function (e) { if (e !== 'cancel' && window.console) console.warn(e); });
  }
  function chatLive() { var s = $('#ghl-chat-slot'); return s.children.length > 0 || !!document.querySelector('chat-widget, #chat-widget-container, iframe[src*="leadconnectorhq.com/chat-widget"]'); }
  function openEs() {
    if (chatLive()) { location.hash = '#contact'; return; }
    es.classList.add('open'); es.setAttribute('aria-hidden', 'false'); estL.hidden = true;
    if (small) document.documentElement.style.overflow = 'hidden';
    if (!started) { started = true; start(); }
  }
  function closeEs() { es.classList.remove('open'); es.setAttribute('aria-hidden', 'true'); estL.hidden = chatLive(); estBar.hidden = chatLive(); document.documentElement.style.overflow = ''; }
  estL.addEventListener('click', openEs); estBar.addEventListener('click', openEs); $('#esX').addEventListener('click', closeEs);
  $('#esRestart').addEventListener('click', start);
  $$('[data-open-est]').forEach(function (b) { b.addEventListener('click', openEs); });
  esF.addEventListener('submit', function (e) {
    e.preventDefault(); var v = esI.value.trim(); if (!v) return; esI.value = '';
    if (pendText) { pendText(v); return; }
    if (pendChips) {
      var lv = v.toLowerCase(), hit = null; pendChips.opts.forEach(function (o) { if (!hit && (o.toLowerCase() === lv || o.toLowerCase().indexOf(lv) > -1 || lv.indexOf(o.toLowerCase()) > -1)) hit = o; });
      if (hit) { var chip = Array.prototype.filter.call(pendChips.box.children, function (b) { return b.textContent === hit; })[0]; if (chip) { chip.click(); return; } }
      user(v); var n = el('div', 'm b', 'Please pick one of the options below.'); esB.insertBefore(n, pendChips.box); sc();
    }
  });
  function syncChat() { estL.hidden = chatLive() || es.classList.contains('open'); estBar.hidden = chatLive(); }
  var cs = $('#ghl-chat-slot'); if (window.MutationObserver) new MutationObserver(syncChat).observe(cs, { childList: true, subtree: true });
  [2500, 6000].forEach(function (t) { setTimeout(syncChat, t); });
  estBar.hidden = chatLive();
  if (!rm) setTimeout(function () { if (!es.classList.contains('open')) { estL.classList.add('nudge'); estBar.classList.add('nudge'); } }, 9000);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeEs(); nav.classList.remove('open'); } });
  window.ArkEstimate = { open: openEs, close: closeEs, restart: start };
})();
