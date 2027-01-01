/* Page 4: "lead experience" page. ArkVessel speaking to the HVAC owner.
   Reads the same personalization params as page 3 (company, town, state, call ...) plus the lead the owner just entered, which page 3 passes in the URL hash (#l=...).
   Front-end only: a scripted, branching text conversation. No real SMS is sent anywhere. */
(function () {
  var root = document.getElementById('ark'); if (!root) return;
  var $ = function (s, c) { return (c || root).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };
  var rm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.classList.add('js'); if (rm) root.classList.add('rm');
  var SP = window.ARK_LEAD_SPEED || 1; /* test hook only: 0.1 = 10x faster */

  /* ===== EDIT ME ===== */
  var CONFIG = {
    aiCallNumber: '(949) 539-3851', /* Sara, the ArkVessel AI receptionist: 'Call the AI now' dials this. Must match page 3's aiCallNumber. A link can override it with &call= */
    vuCallNumber: '(949) 345-0342', /* Vu's own line: only 'Call Vu now' dials this. */
    bookUrl: 'https://api.leadconnectorhq.com/widget/booking/nKJ0QvkCtZJdKvG5vTpM',
    /* HOOK: "Have the AI call me". Point this at a GHL Workflow Inbound Webhook whose workflow ends in a Voice AI outbound call action (see ghl/EXTENSION-PROMPT-AICALL.md).
       Or define window.ARK_LEAD_ONCALL = function (payload) {...} before this script, or listen for the 'ark-aicall-request' event on window. Blank = demo mode, no call is placed. */
    aiCallWebhookUrl: ''
  };

  /* ===== params (same parser as page 3) ===== */
  var KEYS = 'company|business|name|town|city|state|phone|call|email|address|hours|license|years|utm_[a-z]+|ref|contact';
  var P = {};
  (location.search || '').replace(/^\?/, '').split(new RegExp('&(?=(?:' + KEYS + ')=)', 'i')).forEach(function (kv) {
    var i = kv.indexOf('='); if (i < 1) return;
    var k = kv.slice(0, i).toLowerCase(), v = kv.slice(i + 1).replace(/\+/g, ' ');
    try { v = decodeURIComponent(v); } catch (e) { v = v.replace(/%26/gi, '&').replace(/%27/g, "'").replace(/%20/g, ' '); }
    P[k] = v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, (k === 'company' || k === 'business' || k === 'name') ? 120 : 80);
  });
  var company = window.__arkNormName(P.company || P.business || P.name || ''), co = company || 'your company';
  var town = P.town || P.city || '';
  function telDigits(s) { var x = (s || '').replace(/\D/g, ''); return x.length === 10 ? '1' + x : x; }
  var callNum = P.call || CONFIG.aiCallNumber, d = telDigits(callNum), dVu = telDigits(CONFIG.vuCallNumber);
  $('#callBtn').setAttribute('href', 'tel:+' + dVu);
  $('#bookBtn').setAttribute('href', CONFIG.bookUrl); $('#aiCall').setAttribute('href', 'tel:+' + d);
  $('#coName').textContent = company || 'your business'; $('#coName2').textContent = company || 'your business';

  /* ===== the lead the owner just entered (hash, never sent to a server) ===== */
  var L = {};
  try { var m = /(?:^|[#&])l=([^&]*)/.exec(location.hash || ''); if (m) L = JSON.parse(decodeURIComponent(m[1])) || {}; } catch (e) { L = {}; }
  function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n || 80); }
  var real = !!clean(L.n);
  function fmtP(s) { var x = String(s || '').replace(/\D/g, ''); if (x.length === 11 && x.charAt(0) === '1') x = x.slice(1); return x.length === 10 ? '(' + x.slice(0, 3) + ') ' + x.slice(3, 6) + '-' + x.slice(6) : ''; }
  var fullName = clean(L.n) || 'Sarah M.', first = fullName.split(/\s+/)[0];
  var issueRaw = clean(L.i, 60).replace(/^Other:\s*/i, '') || 'Not cooling';
  var addr = [clean(L.a, 60), [clean(L.c, 30), clean(L.z, 10)].filter(Boolean).join(' ')].filter(Boolean).join(', ') || (town ? town + (P.state ? ', ' + P.state.toUpperCase().slice(0, 2) : '') : 'your service area');
  var KIND = [
    [/not cooling|no cool|cooling/i, 'AC not cooling', 'Still blowing warm air here.'],
    [/not heating|no heat|heating/i, 'no heat', 'Still no heat in the house.'],
    [/noise|smell/i, 'strange noise or smell', 'It is still making that noise.'],
    [/leak|water/i, 'leaking water', 'There is still water by the unit.'],
    [/new system|replacement|install/i, 'a new system quote', 'I would like a price on a new system.'],
    [/maintenance|tune/i, 'a tune-up', 'I would like to get it tuned up before it gets busy.']
  ], issuePhrase = issueRaw.toLowerCase(), issueLine = 'Still having the problem.';
  for (var k = 0; k < KIND.length; k++) if (KIND[k][0].test(issueRaw)) { issuePhrase = KIND[k][1]; issueLine = KIND[k][2]; break; }
  $('#mName').textContent = fullName;
  $('#mAv').textContent = fullName.split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0).toUpperCase(); }).join('') || 'C';
  if (!real) $('#demoNote').textContent = 'Demo only. This sample lead is shown because no form details came with this link. Nothing here is a real text.';

  /* ===== clocks ===== */
  function t12(dt) { var h = dt.getHours(), mi = dt.getMinutes(); return (h % 12 || 12) + ':' + (mi < 10 ? '0' : '') + mi + ' ' + (h < 12 ? 'AM' : 'PM'); }
  var now = new Date();
  $('#lkTime').textContent = t12(now).replace(/ [AP]M$/, ''); $('#sbTime').textContent = t12(now).replace(/ [AP]M$/, '');
  $('#lkDate').textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  $('#notifTx').textContent = 'New lead: ' + fullName + ', ' + issuePhrase + ', ' + addr + ', wants service';

  /* ===== slow reveals ===== */
  var rvs = $$('.rv');
  if (!('IntersectionObserver' in window) || rm) rvs.forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      var b = 0; es.forEach(function (en) { if (en.isIntersecting) { en.target.style.setProperty('--d', (b++ * 300) + 'ms'); en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (e) { io.observe(e); });
  }

  /* ===== the phone ===== */
  var screen = $('#screen'), notif = $('#notif'), thread = $('#thread'), quick = $('#quick'), comp = $('#comp'), compIn = $('#compIn'), compGo = $('#compGo');
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms * SP); }); };
  function scrollEnd() { thread.scrollTop = thread.scrollHeight; }
  function put(el, wait) { thread.appendChild(el); void el.offsetWidth; el.classList.add('on'); scrollEnd(); return el; }
  function bub(cls, txt) { var e = document.createElement('div'); e.className = 'b ' + cls; e.textContent = txt; put(e); e.classList.add('on'); return e; }
  function tag(txt, left) { var e = document.createElement('div'); e.className = 'tag' + (left ? ' l' : ''); e.textContent = txt; put(e); return e; }
  function mark(txt, miss) { var e = document.createElement('div'); e.className = 'mark' + (miss ? ' miss' : ''); e.textContent = txt; put(e); return e; }
  function ev(title, lines, big, ok) {
    var e = document.createElement('div'); e.className = 'ev' + (ok ? ' ok' : ''); var b = document.createElement('b'); b.textContent = title; e.appendChild(b);
    (lines || []).forEach(function (l) { var s = document.createElement('div'); if (l.href) { var a = document.createElement('a'); a.href = l.href; a.textContent = l.t; a.style.cssText = 'color:var(--cy-deep);font-weight:700'; s.appendChild(a); } else s.textContent = l; e.appendChild(s); });
    if (big) { var g = document.createElement('span'); g.className = 'big'; g.textContent = big; e.appendChild(g); }
    return put(e);
  }
  async function customer(txt) {
    var ty = document.createElement('div'); ty.className = 'typing'; ty.innerHTML = '<i></i><i></i><i></i>'; ty.setAttribute('aria-label', 'Customer is typing'); put(ty);
    await sleep(1700 + Math.min(txt.length * 22, 1500));
    ty.remove(); bub('cu', txt); await sleep(900);
  }
  async function auto(label, txt) { tag(label); await sleep(500); bub('out', txt); await sleep(1100); }

  /* progress + pain-point cards */
  var lit = {}, NAMES = { capture: 'Every lead captured', followup: 'Followed up automatically', missed: 'Missed calls texted back', book: 'Appointments booked for you', review: 'Reviews requested', compete: 'Don’t lose the job to your competitor' };
  var dots = $('#pdots'); for (var q = 0; q < 6; q++) dots.appendChild(document.createElement('i'));
  function light(k) {
    if (lit[k]) return; lit[k] = 1; var c = $('.pc[data-k=' + k + ']'); if (c) c.classList.add('lit');
    var n = Object.keys(lit).length; $$('i', dots).forEach(function (x, i) { x.classList.toggle('on', i < n); });
    $('#progTx').textContent = n + ' of 6 seen: ' + NAMES[k];
  }

  /* composer */
  var gateRes = null, free = false;
  function setQuick(arr) {
    quick.innerHTML = '';
    (arr || []).forEach(function (t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', function () { submit(t); }); quick.appendChild(b); });
  }
  function enable(on, ph) { compIn.disabled = !on; compGo.disabled = !on; if (ph) compIn.placeholder = ph; }
  function gate(chips, ph) { return new Promise(function (res) { gateRes = res; setQuick(chips); enable(true, ph || 'Reply as the owner'); if (!/Mobi|Android/i.test(navigator.userAgent)) compIn.focus({ preventScroll: true }); }); }
  function submit(t) {
    t = clean(t, 200); if (!t) return;
    if (gateRes) { var r = gateRes; gateRes = null; setQuick([]); enable(false, 'Watching the system work…'); bub('out me', t); compIn.value = ''; r(t); }
    else if (free) { bub('out me', t); compIn.value = ''; freeReply(t); }
  }
  comp.addEventListener('submit', function (e) { e.preventDefault(); submit(compIn.value); });

  /* the scripted customer */
  var DAYS = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
  function parseWhen(t) {
    var s = t.toLowerCase(), day = '', time = '', m;
    if ((m = /\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\b/.exec(s))) day = DAYS[m[1]];
    else if (/\btomorrow|tmrw\b/.test(s)) day = 'Tomorrow'; else if (/\btoday|tonight|asap|right now|this afternoon|this evening\b/.test(s)) day = 'Today';
    if ((m = /\b(\d{1,2})(?::(\d\d))?\s?(am|pm|a\.m\.|p\.m\.)/.exec(s))) time = m[1] + ':' + (m[2] || '00') + ' ' + (/^a/.test(m[3]) ? 'AM' : 'PM');
    else if ((m = /\bat (\d{1,2})(?::(\d\d))?\b/.exec(s)) && +m[1] >= 1 && +m[1] <= 12) time = m[1] + ':' + (m[2] || '00') + ' ' + (+m[1] >= 7 && +m[1] <= 11 ? 'AM' : 'PM');
    else if (/morning/.test(s)) time = '9:00 AM'; else if (/afternoon/.test(s)) time = '2:00 PM'; else if (/evening|tonight/.test(s)) time = '5:00 PM';
    if (!day && !time) return null;
    if (!time) time = day === 'Today' ? '2:00 PM' : '9:00 AM'; if (!day) day = 'Tue';
    return day + ' ' + time;
  }
  function reply(t, turns) {
    var s = t.toLowerCase(), nudge = turns >= 2 ? ' Can you give me a day and time?' : ' When can someone come out?';
    if (/\b(how much|cost|price|fee|charge|quote|estimate|\$)/.test(s)) return 'Okay, thanks for being upfront about that.' + nudge;
    if (/\b(old|age|year|brand|model|system|unit)\b/.test(s)) return 'It is about twelve years old, I think. I am not sure of the brand.' + nudge;
    if (/\b(address|where|street|located|gate|park)/.test(s)) return 'It is the address I put in the form. There is parking out front.' + nudge;
    if (/\b(sorry|apolog)/.test(s)) return 'No problem at all.' + nudge;
    if (/^(hi|hello|hey|thanks|thank you|good )/.test(s)) return 'Thank you!' + nudge;
    if (/\?/.test(s)) return 'Good question. I am not sure, to be honest.' + nudge;
    return 'Okay, got it.' + nudge;
  }
  async function freeReply(t) {
    var s = t.toLowerCase(), a = /thank|great|awesome|perfect/.test(s) ? 'You are welcome. Thank you!' : /\?/.test(s) ? 'Thanks. I will let you know if anything changes.' : 'Sounds good. Thank you!';
    await sleep(500); await customer(a);
  }

  /* ===== the story ===== */
  var started = false, openRes = null;
  function openApp() { if (screen.classList.contains('opened')) return; screen.classList.add('opened'); $('#msgs').setAttribute('aria-hidden', 'false'); if (openRes) { openRes(); openRes = null; } }
  notif.addEventListener('click', openApp); notif.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openApp(); } });
  $('#mBack').addEventListener('click', function () { /* decorative: the demo stays in the thread */ });

  async function story() {
    var when = null, turns = 0, nowT = new Date();
    await sleep(1100); notif.classList.add('show'); $('#lkHint').textContent = 'Tap the alert to open it';
    await Promise.race([new Promise(function (r) { openRes = r; }), sleep(5200)]); openApp();
    await sleep(1500);
    mark('Today ' + t12(nowT));
    await sleep(700);
    ev('New lead', [fullName, issuePhrase.charAt(0).toUpperCase() + issuePhrase.slice(1), addr, 'Wants service'], null, true); light('capture');
    await sleep(1800);
    await auto('Auto-reply · sent instantly', 'Hi ' + first + ', this is ' + co + '. Thanks for reaching out about ' + issuePhrase + '. We got your request, and a tech is being lined up now. When is a good time for you?');
    await sleep(900);
    await customer('Thanks for the quick reply! ' + issueLine + ' How soon can someone come out?');

    /* gate 1: the owner replies until a day/time comes up */
    $('#progTx').textContent = 'Your turn: reply to ' + first;
    var chips = ['We can be there Tuesday at 9:00 AM', 'How old is the system?', 'What’s the address again?'];
    while (!when) {
      var t = await gate(chips, 'Reply as the owner');
      when = parseWhen(t); if (when) break;
      turns++; await sleep(600); await customer(reply(t, turns)); chips = ['Tuesday at 9:00 AM works', 'Tomorrow morning'];
    }
    await sleep(700);
    await customer('Perfect, that works for me.');
    await auto('Auto-confirmation · sent instantly', 'You are booked, ' + first + '! ' + co + ' will see you ' + when + '. Reply C to confirm or R to reschedule.');
    ev('Appointment booked', [], when, true); light('book');
    await sleep(1800);
    await customer('C');
    await sleep(1600);

    /* missed call text-back */
    var mt = new Date(nowT.getTime() + 11 * 60000);
    mark('Missed call · ' + fullName + ' · ' + t12(mt), true); await sleep(2000);
    await auto('Missed-call text-back · sent instantly', 'Sorry we missed your call, ' + first + '! This is ' + co + '. We are with another customer right now. Text us here and we will get right back to you.'); light('missed');
    await sleep(900);
    await customer('No worries! Just making sure someone will be here ' + when + '?');
    var t2 = await gate(['Yes, we’ll see you then', 'Confirmed. Our tech will text you on the way'], 'Reply as the owner');
    await sleep(500);
    await customer(/\?/.test(t2) ? 'Great, thank you!' : /confirm|yes|see you|will|we.ll/i.test(t2) ? 'Great, thank you so much!' : 'Okay, thanks!');
    await sleep(1400);

    /* next-day follow-up */
    mark('The next day · 8:00 AM'); await sleep(1800);
    await auto('Automatic follow-up · sent next day', 'Hi ' + first + ', ' + co + ' here. A quick reminder that your visit is ' + when + '. Anything we should know before we arrive, like a gate code or pets?'); light('followup');
    await sleep(900);
    await customer('No gate code, and the dog is friendly. See you then!');
    await sleep(1400);

    /* review request */
    mark('After the job'); await sleep(1800);
    await auto('Review request · sent automatically', 'Thanks for choosing ' + co + ', ' + first + '! If we earned it, a quick review helps your neighbors find a tech they can trust.');
    var rl = document.createElement('div'); rl.className = 'b out'; rl.textContent = '★★★★★  Leave a review'; rl.style.cssText = 'font-weight:700;background:#fff;color:var(--cy-deep);border:1px solid var(--cy)'; put(rl); light('review'); await sleep(1500);
    await customer('Done, thanks again!');
    await sleep(1200);

    /* wrap-up */
    ev('What just ran', ['Every cyan message above went out on its own. The dark ones are the replies you wrote.', 'A customer left waiting may call the next company on the list. Here, nobody waited.', { t: 'Call or book a time →', href: '#talk' }], null, false); light('compete');
    free = true; setQuick([]); enable(true, 'Keep chatting, or scroll down');
  }


  /* ===== "Have the AI call me" ===== */
  var aiF = $('#aiForm'), aiP = $('#aiPhone'), aiOk = $('#aiOk'), aiDone = $('#aiDone'), aiSent = false;
  aiP.value = fmtP(L.p) || fmtP(P.phone);
  var AICONSENT = 'I agree that ArkVessel AI may place one automated call to this number, using an AI voice, to demonstrate the receptionist. Consent is not required to buy anything. Tell the AI to stop and it will.';
  function aiErr(k, m) { $('.er[data-for=' + k + ']', aiF).textContent = m || ''; }
  aiP.addEventListener('input', function () { aiErr('phone', ''); });
  aiOk.addEventListener('change', function () { aiErr('ok', ''); });
  aiF.addEventListener('submit', function (e) {
    e.preventDefault(); if (aiSent) return;
    var dg = aiP.value.replace(/\D/g, ''); if (dg.length === 11 && dg.charAt(0) === '1') dg = dg.slice(1);
    var bad = false; aiErr('phone', ''); aiErr('ok', '');
    if (dg.length !== 10) { aiErr('phone', 'Enter your 10-digit mobile number'); bad = true; }
    if (!aiOk.checked) { aiErr('ok', 'Please tick the box so the AI may call you'); bad = true; }
    if (bad) { (dg.length !== 10 ? aiP : aiOk).focus(); return; }
    var payload = { source: 'Page 4: Have the AI call me', requestType: 'AI receptionist test call', company: company, town: town, name: real ? fullName : '', phone: dg, phoneE164: '+1' + dg,
      aiCallConsent: true, aiCallConsentText: AICONSENT, aiCallConsentAt: new Date().toISOString(), tags: ['AI Call Request', 'Voice AI consent'], page: location.href.split('#')[0], submittedAt: new Date().toISOString() };
    var live = !!(window.ARK_LEAD_ONCALL || CONFIG.aiCallWebhookUrl);
    try {
      window.dispatchEvent(new CustomEvent('ark-aicall-request', { detail: payload }));
      if (typeof window.ARK_LEAD_ONCALL === 'function') window.ARK_LEAD_ONCALL(payload);
      if (CONFIG.aiCallWebhookUrl) fetch(CONFIG.aiCallWebhookUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true }).catch(function () {});
    } catch (er) {}
    aiSent = true; aiF.hidden = true; aiDone.hidden = false; aiDone.textContent = '';
    var b = document.createElement('b'), p1 = document.createElement('span');
    if (live) { b.textContent = 'Request received.'; p1.textContent = 'The AI should call ' + fmtP(dg) + ' shortly. Pick up and pretend you are a homeowner with a broken AC.'; }
    else { b.textContent = 'Demo preview: no call was placed.'; p1.textContent = 'This button is not connected yet, so nothing was sent to ' + fmtP(dg) + '. Use “Call the AI now” above to hear it today.'; }
    aiDone.appendChild(b); aiDone.appendChild(p1);
  });
  function begin() { if (started) return; started = true; story().catch(function (e) { if (window.console) console.warn(e); }); }
  var pc = $('#phone');
  if ('IntersectionObserver' in window) { var io2 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io2.disconnect(); begin(); } }, { threshold: .55 }); io2.observe(pc); }
  else begin();
  window.ark4 = { begin: begin };
})();
