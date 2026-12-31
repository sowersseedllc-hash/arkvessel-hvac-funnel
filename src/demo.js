/* Personalized HVAC demo site. Runs BEFORE motion.js (personalizes text first so word-splitting sees final copy).
   URL params: ?company=<name>&town=<town>[&phone=<number>][&email=<address>]  (same format as contact.demo_link) */
(function () {
  var root = document.getElementById('ark'); if (!root) return;
  var $ = function (s, c) { return (c || root).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== EDIT ME: defaults for each business (override any with URL params where noted) ===== */
  var CONFIG = {
    phone: '(555) 010-0100',   /* placeholder number, replace with the business line (or pass ?phone=) */
    email: '',                 /* optional, shows in footer when set (or pass ?email=) */
    license: '',               /* e.g. 'CA Lic. #000000'  (empty shows an editable placeholder) */
    warranty: '',              /* e.g. '1-year labor warranty' */
    years: '',                 /* e.g. '12 years' */
    insured: ''                /* e.g. 'Fully insured' */
  };

  /* ===== params (robust to raw & in names, + for spaces, apostrophes, bad escapes) ===== */
  var KEYS = 'company|business|name|town|city|phone|email|utm_[a-z]+|ref|contact';
  var P = {};
  (window.location.search || '').replace(/^\?/, '').split(new RegExp('&(?=(?:' + KEYS + ')=)', 'i')).forEach(function (kv) {
    var i = kv.indexOf('='); if (i < 1) return;
    var k = kv.slice(0, i).toLowerCase(), v = kv.slice(i + 1).replace(/\+/g, ' ');
    try { v = decodeURIComponent(v); } catch (e) { v = v.replace(/%26/gi, '&').replace(/%27/g, "'").replace(/%20/g, ' '); }
    P[k] = v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
  });
  var company = P.company || P.business || P.name || 'Your Company Heating & Air';
  var town = P.town || P.city || '';
  var phoneDisp = P.phone || CONFIG.phone, phoneTel = 'tel:+' + (phoneDisp.replace(/\D/g, '').replace(/^1?/, '1'));
  var email = P.email || CONFIG.email;

  /* ===== logo + accent generated from the name ===== */
  var DESC = /^(heating|air|hvac|cooling|conditioning|mechanical|services?|comfort|climate|refrigeration|and|&|inc\.?|llc|co\.?|plumbing|electric)$/i;
  var words = company.replace(/&/g, ' & ').split(/\s+/).filter(Boolean), ci = words.length;
  for (var w = 1; w < words.length; w++) { if (DESC.test(words[w])) { ci = w; break; } }
  var core = words.slice(0, ci), desc = words.slice(ci).join(' ').replace(/\s*&\s*/g, ' & ').trim() || 'Heating & Cooling';
  var coreStr = core.join(' ');
  var h = 0; for (var c = 0; c < company.length; c++) h = (h * 31 + company.charCodeAt(c)) >>> 0;
  var ACS = ['#1F5FD9', '#0B7F86', '#B45309', '#4F46E5', '#334E8F'], ac = ACS[h % ACS.length];
  function rgb(hx) { return [1, 3, 5].map(function (i) { return parseInt(hx.substr(i, 2), 16); }); }
  var rr = rgb(ac);
  root.style.setProperty('--ac', ac);
  root.style.setProperty('--ac-d', 'rgb(' + rr.map(function (x) { return Math.round(x * .82); }).join(',') + ')');
  root.style.setProperty('--ac-s', 'rgba(' + rr.join(',') + ',.10)');
  var initials = core.slice(0, 2).map(function (x) { var ch = x.charAt(0).toUpperCase(); return /[A-Z0-9]/.test(ch) ? ch : ''; }).join('') || 'H';
  var shapeI = (h >> 3) % 4, wmI = (h >> 5) % 3;
  var SH = ['<circle cx="32" cy="32" r="31"', '<rect x="2" y="2" width="60" height="60" rx="18"', '<path d="M32 2l26 15v30L32 62 6 47V17z"', '<path d="M4 62V32C4 15 17 2 32 2s28 13 28 30v30z"'];
  function mark(dark) {
    var two = initials.length > 1, fillS = dark ? '#FFFFFF' : '#14181F', fillL = dark ? '#14181F' : '#FFFFFF';
    return '<svg class="mk" viewBox="0 0 64 64" aria-hidden="true">' + SH[shapeI] + ' fill="' + fillS + '"/><text x="32" y="' + (two ? 38 : 41) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="' + (two ? 23 : 30) + '" letter-spacing="-1" fill="' + fillL + '">' + initials + '</text><rect x="22" y="' + (shapeI === 3 ? 49 : 47) + '" width="20" height="3" rx="1.5" fill="var(--ac)"/></svg>';
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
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
    document.title = company + ' | Heating and Air' + (town ? ' in ' + town : '');
  } catch (e) {}

  /* ===== personalized copy (textContent only) ===== */
  var h1 = $('#h1'); h1.textContent = '';
  if (town) { h1.appendChild(document.createTextNode('Dependable heating and cooling for ')); var em = document.createElement('em'); em.textContent = town + '.'; h1.appendChild(em); }
  else h1.appendChild(document.createTextNode('Dependable heating and cooling, done right.'));
  $('#heroSub').textContent = company + ' keeps your home comfortable in every season, with repairs, installs and maintenance you can count on.';
  $('#chName').textContent = company;
  $('#copy').textContent = 'Â© ' + new Date().getFullYear() + ' ' + company + '. All rights reserved.';
  $('#footBlurb').textContent = town ? 'Heating, cooling and indoor air quality for ' + town + ' and nearby neighborhoods.' : 'Heating, cooling and indoor air quality, done right.';
  if (town) {
    $('#areaH').textContent = 'Proudly serving ' + town + ' and nearby neighborhoods.';
    $('#townLbl').textContent = town;
    $('#faqArea').textContent = 'We serve ' + town + ' and the surrounding neighborhoods. Call with your address and we\'ll confirm.';
    $('#popH').textContent = 'Planning a repair or a new system in ' + town + '?';
  } else { $('#townLbl').hidden = true; }
  $$('[data-call]').forEach(function (a) { a.setAttribute('href', phoneTel); });
  $$('[data-phone-text]').forEach(function (a) { a.textContent = phoneDisp; });
  if (email) { var fe = $('#footEmail'); fe.hidden = false; var ea = document.createElement('a'); ea.href = 'mailto:' + email; ea.textContent = email; fe.appendChild(ea); }
  $$('[data-cfg]').forEach(function (el) { var v = CONFIG[el.getAttribute('data-cfg')]; if (v) { el.textContent = v; el.classList.remove('empty'); } });

  /* ===== helpers ===== */
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  function fill(r) { r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); }

  /* ===== header, menu, smooth scroll ===== */
  if (!rm) document.documentElement.style.scrollBehavior = 'smooth';
  var hdr = $('#hdr'), nav = $('#nav'), mbtn = $('#mbtn');
  window.addEventListener('scroll', function () { hdr.classList.toggle('st', window.scrollY > 10); }, { passive: true });
  mbtn.addEventListener('click', function () { var o = nav.classList.toggle('open'); mbtn.setAttribute('aria-expanded', o); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); mbtn.setAttribute('aria-expanded', 'false'); }); });

  /* ===== repair vs replace ===== */
  var eA = $('#eAge'), eR = $('#eRep'), eN = $('#eNew'), eC = $('#eCnt');
  function est() {
    var age = +eA.value, rep = +eR.value, nw = +eN.value, cnt = +eC.value, s = 0, why = [];
    $('#eAgeV').textContent = age + (age === 1 ? ' year' : ' years'); $('#eRepV').textContent = money(rep); $('#eNewV').textContent = money(nw);
    [eA, eR, eN].forEach(fill);
    if (age >= 15) { s += 2; why.push('At ' + age + ' years, the system is past the typical lifespan range for many units.'); } else if (age >= 10) { s += 1; why.push('At ' + age + ' years, the system is in the later part of its useful life.'); } else why.push('At ' + age + ' years, age is in your favor.');
    if (age * rep >= 5000) { s += 2; why.push('Age times repair cost is ' + money(age * rep) + ', above the common $5,000 rule of thumb.'); }
    var ratio = rep / nw;
    if (ratio >= .5) { s += 2; why.push('The repair is ' + Math.round(ratio * 100) + '% of the replacement cost, which is a lot to put into an older system.'); } else if (ratio >= .3) { s += 1; why.push('The repair is ' + Math.round(ratio * 100) + '% of the replacement cost, worth weighing.'); } else why.push('The repair is a modest share (' + Math.round(ratio * 100) + '%) of a replacement.');
    if (cnt >= 3) { s += 2; why.push('Three or more recent repairs usually point to a pattern.'); } else if (cnt === 2) { s += 1; why.push('Two repairs in two years is worth noting.'); }
    var extra = $$('.eChk').filter(function (x) { return x.checked; });
    extra.forEach(function (x) { s += x.value === 'r22' ? 1 : .5; });
    if (extra.length) why.push('You reported ' + extra.length + ' other sign' + (extra.length > 1 ? 's' : '') + ' that can add up.');
    var v = s >= 4 ? 'Replacement likely makes sense.' : s >= 2.5 ? 'Worth a close look before you decide.' : 'Repair likely makes sense.';
    $('#eVerdict').textContent = v; $('#eMeter').style.setProperty('--m', Math.min(100, s / 7 * 100) + '%');
    var ul = $('#eWhy'); ul.innerHTML = ''; why.slice(0, 5).forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
  }
  [eA, eR, eN, eC].forEach(function (e) { e.addEventListener('input', est); }); $$('.eChk').forEach(function (e) { e.addEventListener('change', est); }); est();

  /* ===== financing ===== */
  var fP = $('#fPrice'), fD = $('#fDown'), fT = $('#fTerm'), fA = $('#fApr'), shown = 0;
  function countTo(el, to) {
    if (rm) { el.textContent = money(to); shown = to; return; }
    var from = shown, t0 = null; shown = to;
    (function step(ts) { if (t0 === null) t0 = ts; var k = Math.min(1, (ts - t0) / 900), e = 1 - Math.pow(1 - k, 3); el.textContent = money(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(performance.now());
  }
  function fin() {
    var price = +fP.value, down = Math.min(+fD.value, price), n = +fT.value, apr = Math.max(0, Math.min(40, parseFloat(fA.value) || 0)), pr = Math.max(0, price - down), r = apr / 1200;
    fD.max = Math.max(0, Math.round(price * .5 / 250) * 250); if (+fD.value > +fD.max) { fD.value = fD.max; down = +fD.value; pr = price - down; }
    $('#fPriceV').textContent = money(price); $('#fDownV').textContent = money(down); [fP, fD].forEach(fill);
    var pay = r === 0 ? pr / n : pr * r / (1 - Math.pow(1 + r, -n)); if (!isFinite(pay)) pay = 0;
    countTo($('#fPay'), pay); $('#fAmt').textContent = money(pr); $('#fInt').textContent = money(pay * n - pr); $('#fTot').textContent = money(pay * n + down);
  }
  [fP, fD, fT, fA].forEach(function (e) { e.addEventListener('input', fin); }); fin();

  /* ===== before / after ===== */
  var ba = $('#ba'), bh = $('#baH'), pos = 50;
  function setPos(p) { pos = Math.max(0, Math.min(100, p)); ba.style.setProperty('--pos', pos + '%'); bh.setAttribute('aria-valuenow', Math.round(pos)); }
  var drag = false;
  function fromEvt(e) { var r = ba.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width * 100); }
  ba.addEventListener('pointerdown', function (e) { drag = true; try { ba.setPointerCapture(e.pointerId); } catch (x) {} fromEvt(e); });
  ba.addEventListener('pointermove', function (e) { if (drag) fromEvt(e); });
  ['pointerup', 'pointercancel'].forEach(function (t) { ba.addEventListener(t, function () { drag = false; }); });
  bh.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') setPos(pos - 5); else if (e.key === 'ArrowRight') setPos(pos + 5); else if (e.key === 'Home') setPos(0); else if (e.key === 'End') setPos(100); else return; e.preventDefault(); });
  setPos(50);
  if (!rm && 'IntersectionObserver' in window) {
    var bio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { bio.disconnect(); var t0 = null; setPos(94); setTimeout(function () { (function step(ts) { if (t0 === null) t0 = ts; var k = Math.min(1, (ts - t0) / 2400); setPos(94 - 44 * (1 - Math.pow(1 - k, 4))); if (k < 1 && !drag) requestAnimationFrame(step); })(performance.now()); }, 500); } }, { threshold: .5 });
    bio.observe(ba);
  }

  /* ===== gallery + lightbox ===== */
  var items = $$('.gi'), fl = $$('#flt .fb');
  fl.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f'); fl.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      items.forEach(function (it) {
        var ok = f === 'all' || it.getAttribute('data-c') === f;
        if (ok) { it.hidden = false; requestAnimationFrame(function () { it.classList.remove('off'); }); }
        else { it.classList.add('off'); setTimeout(function () { if (it.classList.contains('off')) it.hidden = true; }, rm ? 0 : 700); }
      });
    });
  });
  var lb = $('#lbx'), lbi = $('img', lb), lbp = $('p', lb);
  items.forEach(function (it) { it.addEventListener('click', function () { var im = $('img', it); lbi.src = im.src; lbi.alt = im.alt; lbp.textContent = it.getAttribute('data-cap') || ''; lb.classList.add('open'); }); });
  function closeLb() { lb.classList.remove('open'); }
  lb.addEventListener('click', function (e) { if (e.target !== lbi) closeLb(); });

  /* ===== FAQ ===== */
  $$('.q button').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.parentNode, open = q.hasAttribute('data-open');
      $$('.q').forEach(function (x) { x.removeAttribute('data-open'); $('button', x).setAttribute('aria-expanded', 'false'); });
      if (!open) { q.setAttribute('data-open', ''); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ===== GHL embed slots (auto-detect pasted code) ===== */
  function watch(slot, cb) {
    function chk() { var live = slot.children.length > 0 || slot.textContent.trim().length > 0; if (live) slot.setAttribute('data-live', ''); else slot.removeAttribute('data-live'); if (cb) cb(live); }
    chk(); if (window.MutationObserver) new MutationObserver(chk).observe(slot, { childList: true, subtree: true, characterData: true });
  }
  $$('.slot').forEach(function (s) { if (s.id === 'ghl-reviews-slot') watch(s, function (live) { $('#reviews').hidden = !live; }); else watch(s); });
  var chatSlot = $('#ghl-chat-slot');
  function chatLive() { return chatSlot.children.length > 0 || !!document.querySelector('chat-widget, #chat-widget-container, iframe[src*="leadconnectorhq.com/chat-widget"]'); }
  function syncChat() { var live = chatLive(); $('#chatL').hidden = live || undefined; if (live) $('#chatP').classList.remove('open'); }
  if (window.MutationObserver) new MutationObserver(syncChat).observe(chatSlot, { childList: true, subtree: true });
  [2500, 6000].forEach(function (t) { setTimeout(syncChat, t); });

  /* ===== demo forms (replaced automatically when a GHL form is pasted into the slot) ===== */
  $$('[data-demo-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var bad = false;
      $$('input[required]', f).forEach(function (i) {
        var v = i.value.trim(), msg = '';
        if (!v) msg = 'Required'; else if (i.name === 'phone' && v.replace(/\D/g, '').length < 10) msg = 'Enter a 10-digit phone number';
        i.classList.toggle('bad', !!msg); var er = i.parentNode.querySelector('.err'); if (er) er.textContent = msg; if (msg) bad = true;
      });
      if (bad) return; f.hidden = true; var ok = f.nextElementSibling; if (ok && ok.classList.contains('ok')) ok.classList.add('show');
    });
  });

  /* ===== popup (timed 40s + exit intent, once per session) ===== */
  var pop = $('#pop'), seen = false, t0 = Date.now(), lastFocus = null;
  try { seen = sessionStorage.getItem('arkPopSeen') === '1'; } catch (e) {}
  function blocked() { return $('#chatP').classList.contains('open') || lb.classList.contains('open') || nav.classList.contains('open'); }
  function openPop() { if (seen || blocked()) return; seen = true; try { sessionStorage.setItem('arkPopSeen', '1'); } catch (e) {} lastFocus = document.activeElement; pop.classList.add('open'); var i = $('input', pop); if (i) setTimeout(function () { try { i.focus({ preventScroll: true }); } catch (e) {} }, 300); }
  function closePop() { pop.classList.remove('open'); if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {} }
  $('#popX').addEventListener('click', closePop); pop.addEventListener('click', function (e) { if (e.target === pop) closePop(); });
  setTimeout(openPop, 40000);
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 8000) openPop(); });
  window.ArkDemo = { openPopup: function () { seen = false; openPop(); } };

  /* ===== chat launcher (front-end preview; live assistant = GHL widget in the slot) ===== */
  var cp = $('#chatP'), cb = $('#chB'), greeted = false;
  function addMsg(t, who, btns) {
    var m = document.createElement('div'); m.className = 'msg ' + who; m.appendChild(document.createTextNode(t));
    (btns || []).forEach(function (b) { var a = document.createElement('a'); a.className = 'btn go'; a.textContent = b[0]; a.setAttribute('href', b[1]); if (b[1].indexOf('#') === 0) a.addEventListener('click', function () { cp.classList.remove('open'); }); m.appendChild(a); });
    cb.appendChild(m); cb.scrollTop = cb.scrollHeight; return m;
  }
  function reply(t, btns) { var ty = addMsg('', 'a'); ty.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; setTimeout(function () { cb.removeChild(ty); addMsg(t, 'a', btns); }, rm ? 200 : 1000); }
  function openChat() { if (blocked() && false) return; cp.classList.add('open'); cp.setAttribute('aria-hidden', 'false'); $('#chatL').style.visibility = 'hidden'; if (!greeted) { greeted = true; setTimeout(function () { addMsg('Hi! I\'m the virtual assistant for ' + company + '. How can I help today?', 'a'); }, 300); } }
  function closeChat() { cp.classList.remove('open'); cp.setAttribute('aria-hidden', 'true'); $('#chatL').style.visibility = ''; }
  $('#chatL').addEventListener('click', openChat); $('#chX').addEventListener('click', closeChat);
  var Q = {
    service: ['Happy to help. Send us a quick request and we\'ll follow up.', [['Request service', '#book']]],
    emergency: ['For emergencies, calling is the fastest way to reach us.', [['Call now', phoneTel]]],
    replace: ['Try the repair-or-replace tool for a quick read on your system.', [['Open the tool', '#estimator']]],
    pay: ['You can estimate monthly payments with the financing calculator.', [['Open the calculator', '#financing']]]
  };
  $$('#chQ button').forEach(function (b) { b.addEventListener('click', function () { addMsg(b.textContent, 'u'); var q = Q[b.getAttribute('data-q')]; reply(q[0], q[1]); }); });
  $('#chF').addEventListener('submit', function (e) { e.preventDefault(); var i = $('#chI'), v = i.value.trim(); if (!v) return; addMsg(v, 'u'); i.value = ''; reply('Thanks for your message. This preview can\'t answer open questions yet, but our team can. Call us or send a service request.', [['Call now', phoneTel], ['Request service', '#book']]); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeLb(); closePop(); closeChat(); nav.classList.remove('open'); } });
})();

