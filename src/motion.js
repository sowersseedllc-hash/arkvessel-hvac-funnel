/* Luxury-slow motion engine. No dependencies. Scoped to #ark root. */
(function () {
  var root = document.getElementById('ark');
  if (!root || root.__motion) return;
  root.__motion = true;
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (rm) root.classList.add('rm');
  root.classList.add('js');
  if (fine) root.classList.add('fine');

  /* ---- split words ---- */
  function splitWords(el) {
    var label = el.textContent.replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', label);
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true');
            s.style.setProperty('--i', n++); s.textContent = p; frag.appendChild(s);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(el);
  }
  Array.prototype.forEach.call(root.querySelectorAll('[data-words]'), splitWords);
  Array.prototype.forEach.call(root.querySelectorAll('[data-delay]'), function (el) { el.style.setProperty('--d', el.getAttribute('data-delay') + 'ms'); });

  /* ---- stagger index ---- */
  Array.prototype.forEach.call(root.querySelectorAll('[data-stagger]'), function (p) {
    Array.prototype.forEach.call(p.children, function (c, i) { c.style.setProperty('--d', Math.min(i, 8) * 300 + 'ms'); });
  });

  /* ---- reveal on scroll ---- */
  var targets = root.querySelectorAll('[data-reveal],[data-words],[data-line]');
  if (rm || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(targets, function (t) { t.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call(targets, function (t) { io.observe(t); });
  }

  /* ---- marquee: duplicate track ---- */
  Array.prototype.forEach.call(root.querySelectorAll('[data-marquee]'), function (m) {
    var t = m.firstElementChild; if (!t) return;
    var c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); m.appendChild(c);
  });

  /* ---- counters ---- */
  Array.prototype.forEach.call(root.querySelectorAll('[data-count]'), function (el) { el.__count = true; });

  if (rm) return;

  /* ---- pointer state ---- */
  var px = -999, py = -999, active = false, spots = [], mags = [], tilts = [], pars = [];
  function collect() {
    spots = Array.prototype.slice.call(root.querySelectorAll('[data-spot]'));
    mags = Array.prototype.slice.call(root.querySelectorAll('[data-magnetic]'));
    tilts = Array.prototype.slice.call(root.querySelectorAll('[data-tilt]'));
    pars = Array.prototype.slice.call(root.querySelectorAll('[data-parallax]'));
    spots.forEach(function (s) { if (!s.__s) s.__s = { x: -999, y: -999, tx: -999, ty: -999 }; });
    mags.forEach(function (m) { if (!m.__m) m.__m = { x: 0, y: 0, tx: 0, ty: 0 }; });
    tilts.forEach(function (m) { if (!m.__t) m.__t = { x: 0, y: 0, tx: 0, ty: 0 }; });
  }
  collect();
  root.__recollect = collect;

  function onMove(e) {
    px = e.clientX; py = e.clientY; active = true;
    spots.forEach(function (s) {
      var r = s.getBoundingClientRect();
      s.__s.tx = px - r.left; s.__s.ty = py - r.top;
      if (s.__s.x < -900) { s.__s.x = s.__s.tx; s.__s.y = s.__s.ty; }
    });
    mags.forEach(function (m) {
      var r = m.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = px - cx, dy = py - cy, d = Math.sqrt(dx * dx + dy * dy), rad = Math.max(r.width, r.height) * 0.9 + 30;
      if (d < rad) { m.__m.tx = dx * 0.22; m.__m.ty = dy * 0.28; } else { m.__m.tx = 0; m.__m.ty = 0; }
    });
    tilts.forEach(function (t) {
      var r = t.getBoundingClientRect();
      if (px > r.left && px < r.right && py > r.top && py < r.bottom) {
        t.__t.tx = ((px - r.left) / r.width - 0.5) * 2; t.__t.ty = ((py - r.top) / r.height - 0.5) * 2;
        t.classList.add('hot');
      } else { t.__t.tx = 0; t.__t.ty = 0; t.classList.remove('hot'); }
    });
  }
  if (fine) {
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') onMove(e); }, { passive: true });
    document.addEventListener('mouseleave', function () {
      mags.forEach(function (m) { m.__m.tx = 0; m.__m.ty = 0; });
      tilts.forEach(function (t) { t.__t.tx = 0; t.__t.ty = 0; });
    });
  }

  /* ---- touch / tap feedback (glow jumps to tap point + ripple) ---- */
  window.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    spots.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (e.clientY > r.top && e.clientY < r.bottom) { s.__s.tx = e.clientX - r.left; s.__s.ty = e.clientY - r.top; if (s.__s.x < -900) { s.__s.x = s.__s.tx; s.__s.y = s.__s.ty; } s.classList.add('tapglow'); clearTimeout(s.__tt); s.__tt = setTimeout(function () { s.classList.remove('tapglow'); }, 1400); }
    });
    var el = e.target.closest && e.target.closest('[data-tap]');
    if (el) {
      var r = el.getBoundingClientRect(), d = document.createElement('span');
      d.className = 'ripple'; d.style.left = (e.clientX - r.left) + 'px'; d.style.top = (e.clientY - r.top) + 'px';
      el.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1100);
    }
  }, { passive: true });

  /* ---- scroll: parallax ---- */
  var sy = 0, ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }
  function parallax() {
    ticking = false;
    var vh = window.innerHeight;
    pars.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var k = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      var off = (r.top + r.height / 2 - vh / 2) * k * -1;
      el.style.setProperty('--py', off.toFixed(1) + 'px');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  parallax();

  /* ---- animation loop (only while something is moving) ---- */
  function lerp(a, b, t) { return a + (b - a) * t; }
  var last = 0;
  function frame(ts) {
    var dt = Math.min(48, ts - last || 16); last = ts;
    var k = 1 - Math.pow(0.0025, dt / 1000 * 0.9); /* slow, heavy follow */
    spots.forEach(function (s) {
      var o = s.__s; if (o.tx < -900) return;
      o.x = lerp(o.x, o.tx, k); o.y = lerp(o.y, o.ty, k);
      s.style.setProperty('--mx', o.x.toFixed(1) + 'px'); s.style.setProperty('--my', o.y.toFixed(1) + 'px');
    });
    mags.forEach(function (m) {
      var o = m.__m; o.x = lerp(o.x, o.tx, k * 0.8); o.y = lerp(o.y, o.ty, k * 0.8);
      m.style.setProperty('--mgx', o.x.toFixed(2) + 'px'); m.style.setProperty('--mgy', o.y.toFixed(2) + 'px');
    });
    tilts.forEach(function (t) {
      var o = t.__t; o.x = lerp(o.x, o.tx, k * 0.7); o.y = lerp(o.y, o.ty, k * 0.7);
      t.style.setProperty('--rx', (-o.y * 3.5).toFixed(2) + 'deg'); t.style.setProperty('--ry', (o.x * 4.5).toFixed(2) + 'deg');
      t.style.setProperty('--gx', ((o.x + 1) * 50).toFixed(1) + '%'); t.style.setProperty('--gy', ((o.y + 1) * 50).toFixed(1) + '%');
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', function () { last = 0; });
})();
