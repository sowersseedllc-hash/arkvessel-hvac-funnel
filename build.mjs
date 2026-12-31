// node build.mjs  -> page-1..3.html (preview, relative assets) + ghl/page-N.ghl.html (paste-ready fragments, absolute asset URLs)
import fs from 'node:fs';
import path from 'node:path';
const R = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const rd = f => fs.readFileSync(path.join(R, 'src', f), 'utf8').replace(/^\uFEFF/, '');
const PAGES_BASE = process.env.PAGES_BASE || 'https://sowersseedllc-hash.github.io/arkvessel-hvac-funnel';
const FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">';

// ---- scope css under #ark ----
function scope(css) {
  const names = new Set();
  css.replace(/@keyframes\s+([\w-]+)/g, (_, n) => names.add(n));
  let out = '', i = 0;
  function block(s) {
    let res = '', k = 0;
    while (k < s.length) {
      const ob = s.indexOf('{', k); if (ob < 0) break;
      const sel = s.slice(k, ob).trim();
      let d = 1, j = ob + 1; while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
      const inner = s.slice(ob + 1, j - 1);
      if (/^@keyframes/.test(sel)) res += sel.replace(/@keyframes\s+([\w-]+)/, '@keyframes ark-$1') + '{' + inner + '}';
      else if (/^@(media|supports)/.test(sel)) res += sel + '{' + block(inner) + '}';
      else if (/^@/.test(sel)) res += sel + '{' + inner + '}';
      else {
        const sels = sel.split(',').map(x => x.trim()).filter(Boolean).map(x => {
          if (x === ':root') return '#ark';
          if (/^\.(js|rm|fine)(\s|$|\.|:|\[)/.test(x)) return x.replace(/^\.(js|rm|fine)/, '#ark.$1');
          return '#ark ' + x;
        });
        res += sels.join(',') + '{' + inner + '}';
      }
      k = j;
    }
    return res;
  }
  out = block(css.replace(/\/\*[\s\S]*?\*\//g, ''));
  names.forEach(n => { out = out.replace(new RegExp('animation:\\s*' + n + '(?=[\\s;}])', 'g'), 'animation:ark-' + n); });
  return out;
}

const pages = [
  { f: 'page-1', t: 'ArkVessel AI | Safe passage', css: ['ark.css'], body: 'page1.body.html', js: ['motion.js', 'ark.js'], next: '/hvac-step-2' },
  { f: 'page-2', t: 'ArkVessel AI | Let\'s build the systems that carry it', css: ['ark.css'], body: 'page2.body.html', js: ['motion.js', 'ark.js'], next: '/hvac-step-3' },
  { f: 'page-3', t: 'Your website preview', css: ['demo.css'], body: 'page3.body.html', js: ['namefix.js', 'faqdata.js', 'demo.js'] },
  { f: 'faq', t: 'Frequently asked questions', css: ['demo.css'], body: 'faq.body.html', js: ['namefix.js', 'faqdata.js', 'faq.js'] },
  { f: 'page-4', t: 'What just happened behind the scenes | ArkVessel AI', css: ['lead.css'], body: 'page4.body.html', js: ['namefix.js', 'lead.js'] },
];
fs.mkdirSync(path.join(R, 'ghl'), { recursive: true });
for (const p of pages) {
  if (process.env.PAGE && process.env.PAGE !== p.f) continue;
  if (!fs.existsSync(path.join(R, 'src', p.body))) { console.log('skip', p.f); continue; }
  const css = scope(p.css.map(rd).join('\n'));
  const js = p.js.map(rd).join('\n;\n');
  const mk = (base, cfg) => `${FONT}\n<style>${css}</style>\n<div id="ark">\n${rd(p.body).replace(/__A__/g, base)}\n</div>\n${cfg}<script>${js}</script>\n`;
  // preview doc (relative assets)
  const doc = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#ffffff"><title>${p.t}</title><style>html,body{margin:0;padding:0;background:#fff}html{scroll-behavior:smooth}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}</style></head><body>\n${mk('assets', '')}</body></html>`;
  fs.writeFileSync(path.join(R, p.f + '.html'), doc);
  // GHL fragment (absolute assets, funnel path config)
  const cfg = p.next ? `<script>/* Set to this funnel step's NEXT step path in GHL */window.ARK_FUNNEL=window.ARK_FUNNEL||{next:'${p.next}'};</script>\n` : '';
  fs.writeFileSync(path.join(R, 'ghl', p.f + '.ghl.html'), `<!-- ArkVessel HVAC funnel ${p.f}. Paste into ONE Custom JS/HTML element in a full-width, zero-padding section. -->\n` + mk(PAGES_BASE + '/assets', cfg));
  console.log(p.f, 'preview', Math.round(doc.length / 1024) + 'KB', 'ghl', Math.round(fs.statSync(path.join(R, 'ghl', p.f + '.ghl.html')).size / 1024) + 'KB');
}


