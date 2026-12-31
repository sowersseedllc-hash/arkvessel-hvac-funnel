/* Funnel link pass-through for pages 1-2. In GHL set before this script:
   window.ARK_FUNNEL = { next: '/hvac-step-2' }  (path of the next funnel step) */
(function () {
  var root = document.getElementById('ark'); if (!root) return;
  var cfg = window.ARK_FUNNEL || {};
  var q = window.location.search || '';
  Array.prototype.forEach.call(root.querySelectorAll('a[data-next]'), function (a) {
    var base = cfg.next || a.getAttribute('href');
    a.setAttribute('href', base + (base.indexOf('?') > -1 ? '&' + q.replace(/^\?/, '') : q));
  });
})();
