// Static AEO head block for a client build.
//   npm i playwright-core   (needs Chrome or Edge installed)
//   node tools/export-aeo.mjs "<URL of the page with the client's params, or the client page with CONFIG filled>" ghl/aeo-head-<client>.html
// Loads the page, reads window.ARK_AEO (the same title, description, canonical, Open Graph tags and JSON-LD the page builds for itself) and writes them as plain HTML.
// Paste the output into the GHL page: Settings > SEO / Custom Code > Head code. The page script sees the static JSON-LD (#arkLD) and does not add a second copy.
import fs from 'node:fs';
import { chromium } from 'playwright-core';
const [url, out] = process.argv.slice(2);
if (!url || !out) { console.error('usage: node tools/export-aeo.mjs <url> <out.html>'); process.exit(1); }
let b; for (const ch of ['chrome', 'msedge']) { try { b = await chromium.launch({ channel: ch, headless: true }); break; } catch (e) {} }
if (!b) { console.error('Install Chrome or Edge.'); process.exit(1); }
const p = await b.newPage();
await p.goto(url); await p.waitForFunction(() => window.ARK_AEO, null, { timeout: 15000 });
const a = await p.evaluate(() => window.ARK_AEO); await b.close();
const e = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const html = `<!-- AEO head block for ${a.siteName}. Static copy of what the page builds in the browser. Regenerate if the business details change. -->
<!-- Set this as the page SEO title in GHL page settings (GHL writes the <title> tag itself, so it is not repeated here): ${e(a.title).replace(/--/g, '-')} -->
<meta name="description" content="${e(a.description)}">
<link rel="canonical" href="${e(a.canonical)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${e(a.siteName)}">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${e(a.title)}">
<meta property="og:description" content="${e(a.description)}">
<meta property="og:url" content="${e(a.canonical)}">
${a.ogImage ? `<meta property="og:image" content="${e(a.ogImage)}">\n<meta property="og:image:alt" content="${e(a.ogImageAlt)}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(a.title)}">
<meta name="twitter:description" content="${e(a.description)}">
${a.ogImage ? `<meta name="twitter:image" content="${e(a.ogImage)}">\n` : ''}<script type="application/ld+json" id="arkLD">${JSON.stringify(a.ld).replace(/</g, '\\u003c')}</script>
`;
fs.writeFileSync(out, html);
console.log('wrote', out, html.length + ' bytes');
