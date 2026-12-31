/* Display-name normalizer for business names that arrive with bad casing from GHL ("Leon's Heating & Ac" -> "Leon's Heating & AC").
   Used for every place the name is shown (copy, logo, overlays, title/meta/schema, assistant, page 4, FAQ page). The URL param itself is never changed.
   Rules: known acronyms uppercase as whole words (AC, A/C, HVAC, HVAC-R, LLC, LP, USA ...); "Inc" stays "Inc"; a 2-letter US state code at the END is uppercased;
   words that arrive ALL LOWER or ALL CAPS are Title-Cased (apostrophes kept: Leon's, O'Brien's); mixed-case brand words (McDonald, ArkVessel, Leon's) are left alone;
   '&' and punctuation are untouched. In a name that is entirely upper or lower case, every word is Title-Cased; in a mixed name, short all-caps words (<=4 letters, e.g. ABC) are kept. */
window.__arkNormName = function (raw) {
  var s = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim(); if (!s) return s;
  var ACR = { 'ac': 'AC', 'a/c': 'A/C', 'hvac': 'HVAC', 'hvacr': 'HVACR', 'hvac-r': 'HVAC-R', 'hvac/r': 'HVAC/R', 'llc': 'LLC', 'llp': 'LLP', 'lp': 'LP', 'usa': 'USA', 'us': 'US', 'l.l.c': 'L.L.C', 'u.s.a': 'U.S.A', 'u.s': 'U.S', 'rv': 'RV', 'inc': 'Inc', 'ltd': 'Ltd', 'corp': 'Corp' };
  var ST = ' AL AK AZ AR CA CT DE FL GA HI IA ID IL KS KY LA MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK PA RI SC SD TN TX UT VT VA WA WV WI WY DC ';
  var SMALL = /^(and|of|the|for|in|on|at|to|by)$/;
  var uni = !(/[a-z]/.test(s) && /[A-Z]/.test(s));
  function title(w) {
    var t = w.toLowerCase().replace(/(^|[-\/])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
    return t.replace(/^([A-Za-z])(['\u2019])([a-z])/, function (m, a, q, b) { return a.toUpperCase() + q + b.toUpperCase(); });
  }
  var toks = s.split(' '), last = toks.length - 1;
  return toks.map(function (tk, i) {
    var m = /^([^A-Za-z0-9&]*)(.*?)([^A-Za-z0-9&]*)$/.exec(tk), pre = m[1], core = m[2], post = m[3];
    if (!core || core === '&' || !/[A-Za-z]/.test(core)) return tk;
    var low = core.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(ACR, low)) return pre + ACR[low] + post;
    if (i === last && i > 0 && /^[A-Za-z]{2}$/.test(core) && ST.indexOf(' ' + core.toUpperCase() + ' ') >= 0) return pre + core.toUpperCase() + post;
    var isLo = core === low, isUp = core === core.toUpperCase();
    if (isLo || isUp) {
      if (isUp && !uni && core.length <= 4) return tk;           /* ABC, NW inside a mixed-case name: keep */
      if (core.length === 1) return pre + core.toUpperCase() + post;
      var t = title(core); if (i > 0 && SMALL.test(low)) t = low;
      return pre + t + post;
    }
    return tk;                                                     /* mixed-case brand word: leave as-is */
  }).join(' ');
};
