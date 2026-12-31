/* Personalized HVAC contractor site + Instant Estimate assistant.
   URL params: ?company=<name>&town=<town>[&phone=<number>][&email=<address>]  (same format as contact.demo_link) */
(function () {
  var root = document.getElementById('ark'); if (!root) return;
  var $ = function (s, c) { return (c || root).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };
  var rm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.classList.add('js'); if (rm) root.classList.add('rm');

  /* ===== EDIT ME: per-business defaults (company/town/phone/email can also come from URL params) ===== */
  var CONFIG = {
    assistantName: 'Billy',    /* name of the Instant Estimate assistant */
    phone: '(555) 010-0100',   /* placeholder number, replace with the business line (or pass ?phone=) */
    email: '',                 /* shows in the contact block when set (or pass ?email=) */
    address: '',               /* e.g. '123 Main St, Chico, CA 95926' */
    hours: '',                 /* e.g. 'Mon-Sat 7am-7pm, 24/7 emergency calls' */
    years: '',                 /* e.g. '12 years' */
    license: '',               /* e.g. 'CA Lic. #000000' */
    bookUrl: '',               /* GHL calendar link for "Book a Time" (blank = scrolls to the quote form) */
    webhookUrl: ''             /* GHL inbound webhook (Workflow trigger) that receives Instant Estimate leads. Blank = demo mode, nothing is sent. */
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
    document.title = company + ' | AC Repair & Heating' + (town ? ' in ' + town : '');
  } catch (e) {}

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
  if (town) { txt('#areaH', town + ' and surrounding communities'); txt('#areaP', company + ' proudly serves ' + town + ' and the surrounding communities with fast, dependable heating and cooling service.'); txt('#townLbl', town); } else { $('#townLbl').hidden = true; }
  txt('#callH', 'Call ' + company + '. We’ll be there!');
  txt('#copy', '© ' + new Date().getFullYear() + ' ' + company + '. All rights reserved.');
  txt('#esName', NAME + ' at ' + company);
  var smsText = 'I agree to receive text messages from ' + company + ' about my request. Message and data rates may apply. Reply STOP to opt out. Consent is not a condition of purchase.';
  txt('#smsTxt', smsText);
  $$('[data-call]').forEach(function (a) { a.setAttribute('href', phoneTel); });
  $$('[data-phone-text]').forEach(function (a) { a.textContent = phoneDisp; });
  $$('[data-hours]').forEach(function (a) { a.textContent = CONFIG.hours || 'Call for same-day availability'; });
  function fillCI(sel, val, href) { var e = $(sel); e.textContent = ''; if (val) { if (href) { var a = document.createElement('a'); a.href = href; a.textContent = val; e.appendChild(a); } else e.textContent = val; } else { var s = document.createElement('span'); s.className = 'empty'; s.textContent = e.getAttribute('data-ph'); e.appendChild(s); } }
  $('#ciAddr').setAttribute('data-ph', 'Add your address'); $('#ciMail').setAttribute('data-ph', 'Add your email'); $('#ciHours').setAttribute('data-ph', 'Add your hours');
  fillCI('#ciAddr', CONFIG.address); fillCI('#ciMail', email, email ? 'mailto:' + email : ''); fillCI('#ciHours', CONFIG.hours);
  $$('[data-cfg]').forEach(function (el) { var v = CONFIG[el.getAttribute('data-cfg')]; if (v) { el.textContent = v; el.classList.remove('empty'); } });

  /* ===== header, reveal, slots, forms ===== */
  if (!rm) document.documentElement.style.scrollBehavior = 'smooth';
  var nav = $('#nav'), mbtn = $('#mbtn');
  mbtn.addEventListener('click', function () { var o = nav.classList.toggle('open'); mbtn.setAttribute('aria-expanded', o); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });
  var rv = $$('[data-reveal]');
  if (rm || !('IntersectionObserver' in window)) rv.forEach(function (e) { e.classList.add('in'); });
  else { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .1, rootMargin: '0px 0px -5% 0px' }); rv.forEach(function (e) { io.observe(e); }); }

  function watch(slot, cb) {
    function chk() { var live = slot.children.length > 0 || slot.textContent.trim().length > 0; if (live) slot.setAttribute('data-live', ''); else slot.removeAttribute('data-live'); if (cb) cb(live); }
    chk(); if (window.MutationObserver) new MutationObserver(chk).observe(slot, { childList: true, subtree: true, characterData: true });
  }
  $$('.slot').forEach(function (s) {
    if (s.id === 'ghl-reviews-slot') watch(s, function (live) { $('#reviews').hidden = !live; var l = $('#nav a[href="#reviews-anchor"]'); if (l) l.hidden = !live; });
    else watch(s);
  });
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

  /* ================= INSTANT ESTIMATE ASSISTANT =================
     Front-end only. To wire into GHL later (any one of):
       1) Set CONFIG.webhookUrl to a GHL Workflow "Inbound Webhook" URL. Each finished chat POSTs the JSON payload below.
          In the workflow: Create/Update Contact (map contact.*), add tags from payload.tags, add a Note with payload.transcript.
       2) Define window.ARK_HVAC_ONSUBMIT = function (payload, files) {...} before this script.
       3) Listen for the 'ark-estimate-submit' event on window (event.detail = payload, event.detail.fileObjects = File[]).
     Photos stay in the browser; payload.photos has metadata only. Upload files.fileObjects to GHL (Media or custom field) in your hook.
     Or paste GHL's own Chat Widget / Conversation AI code into #ghl-chat-slot: this launcher hides itself automatically. */
  var es = $('#es'), esB = $('#esB'), esF = $('#esF'), esI = $('#esI'), estL = $('#estL');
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
      var m = el('div', 'm b wide');
      m.innerHTML = '<form class="fg" novalidate><div><label class="lbl">Name</label><input class="fi" name="name" autocomplete="name" required><div class="err"></div></div><div><label class="lbl">Mobile phone</label><input class="fi" name="phone" autocomplete="tel" inputmode="tel" required><div class="err"></div></div><div><label class="lbl">Address or ZIP</label><input class="fi" name="addr" autocomplete="street-address" required><div class="err"></div></div><div><span class="lbl">Best way to reach you</span><div class="rad"><label><input type="radio" name="pref" value="Call" checked> Call</label><label><input type="radio" name="pref" value="Text"> Text</label></div></div><label class="ck"><input type="checkbox" name="sms"><span></span></label><div class="err" data-sms></div><button class="btn go" type="submit">Send my request</button></form>';
      $('.ck span', m).textContent = smsText; esB.appendChild(m); sc();
      var f = $('form', m);
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var bad = false;
        ['name', 'phone', 'addr'].forEach(function (n) {
          var i = f.elements[n], v = i.value.trim(), msg = '';
          if (!v) msg = 'Required'; else if (n === 'phone' && v.replace(/\D/g, '').length < 10) msg = 'Enter a 10-digit phone number';
          i.classList.toggle('bad', !!msg); i.parentNode.querySelector('.err').textContent = msg; if (msg) bad = true;
        });
        var pref = f.elements.pref.value, sms = f.elements.sms.checked, se = $('[data-sms]', m);
        if (pref === 'Text' && !sms) { se.textContent = 'Check the box to get texts, or choose Call.'; bad = true; } else se.textContent = '';
        if (bad) return;
        var c = { name: f.elements.name.value.trim(), phone: f.elements.phone.value.trim(), address: f.elements.addr.value.trim(), preferredContact: pref, smsConsent: sms, smsConsentText: sms ? smsText : '', smsConsentAt: sms ? new Date().toISOString() : '' };
        m.remove(); user(c.name + ' · ' + c.phone); res(c);
      });
    });
  }
  var FAQS = [
    [/hour|open|close|weekend|saturday|sunday/i, 'For our current hours, give us a call. If your heat or AC is out, call anyway and we\'ll tell you the soonest we can get there.'],
    [/price|cost|how much|quote|estimate|charge|fee/i, 'Pricing depends on your system and what we find, so a tech will confirm it after a quick look. We never guess prices over chat.'],
    [/area|serve|service area|zip|near|where/i, town ? 'We serve ' + town + ' and the surrounding communities. Share your address and we\'ll confirm we cover it.' : 'We serve homeowners throughout our local area. Share your address and we\'ll confirm we cover it.'],
    [/financ|payment|monthly|credit/i, 'Financing options may be available for larger projects. A team member can go over current options with you.'],
    [/warrant|guarantee/i, 'Warranty coverage depends on the equipment and the work. A team member can explain what applies to your situation.'],
    [/emergenc|urgent|no heat|no ac|not cooling|not heating/i, 'For an emergency, calling is fastest. Tap Call Now and we\'ll get someone moving.'],
    [/maint|tune|plan|member/i, 'Our maintenance plan keeps your system tuned up twice a year with priority service. We can send you the details.'],
    [/licens|insur/i, 'Our team can share our license and insurance details when they reach out.'],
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
    await say(id, 'Thanks, ' + first + '! A ' + company + ' team member will reach out shortly.', [{ label: 'Call Now', href: ESPHONE }, { label: 'Book a Time', href: CONFIG.bookUrl || '#contact' }]);
    if (!window.ARK_HVAC_ONSUBMIT && !CONFIG.webhookUrl) await say(id, 'Demo preview: this assistant isn’t connected yet, so nothing was sent.', null, 'small');
  }
  function submitLead() {
    var tags = ['Instant Estimate', 'Request: ' + D.requestType]; if (D.emergency) tags.push('Emergency'); if (D.contact.smsConsent) tags.push('SMS consent');
    var payload = { source: 'Instant Estimate assistant', company: company, town: town, assistant: NAME, requestType: D.requestType, issue: D.issue || '', systemAge: D.systemAge || '', emergency: !!D.emergency, filterSize: D.filterSize || '', membershipIntent: D.membershipIntent || '', question: D.question || '', quoteText: D.quoteText || '', notes: D.notes || '', photos: D.photos, contact: D.contact, tags: tags, transcript: TR.slice(), page: location.href.split('#')[0], submittedAt: new Date().toISOString() };
    try {
      var ev = new CustomEvent('ark-estimate-submit', { detail: Object.assign({}, payload, { fileObjects: D.fileObjects }) }); window.dispatchEvent(ev);
      if (typeof window.ARK_HVAC_ONSUBMIT === 'function') window.ARK_HVAC_ONSUBMIT(payload, D.fileObjects);
      if (CONFIG.webhookUrl) fetch(CONFIG.webhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).catch(function () {});
    } catch (e) {}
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
  function closeEs() { es.classList.remove('open'); es.setAttribute('aria-hidden', 'true'); estL.hidden = chatLive(); document.documentElement.style.overflow = ''; }
  estL.addEventListener('click', openEs); $('#esX').addEventListener('click', closeEs);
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
  function syncChat() { estL.hidden = chatLive() || es.classList.contains('open'); }
  var cs = $('#ghl-chat-slot'); if (window.MutationObserver) new MutationObserver(syncChat).observe(cs, { childList: true, subtree: true });
  [2500, 6000].forEach(function (t) { setTimeout(syncChat, t); });
  function waitL() { estL.classList.toggle('wait', window.innerWidth <= 820 && window.pageYOffset < 560); }
  waitL(); window.addEventListener('scroll', waitL, { passive: true }); window.addEventListener('resize', waitL);
  if (!rm) setTimeout(function () { if (!es.classList.contains('open')) estL.classList.add('nudge'); }, 9000);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeEs(); nav.classList.remove('open'); } });
  window.ArkEstimate = { open: openEs, close: closeEs, restart: start };
})();
