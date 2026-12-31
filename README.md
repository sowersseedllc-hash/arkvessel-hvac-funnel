# ArkVessel AI - HVAC Owner Funnel (3 pages)

Page 1 (story) -> Page 2 (problems) -> Page 3 (personalized HVAC demo website). Static HTML/CSS/JS, no dependencies, no build tools needed to view.

| File | Use |
|---|---|
| `page-1.html`, `page-2.html`, `page-3.html` | Full-page previews (this is what GitHub Pages serves) |
| `ghl/page-N.ghl.html` | Paste-ready fragment for ONE GHL "Custom JS/HTML" element per step (absolute asset URLs) |
| `ghl/EXTENSION-PROMPT.md` | Prompt for the Claude browser extension to assemble the funnel in GHL (pauses before publishing) |
| `src/` | Sources: `ark.css`, `demo.css`, `motion.js` (motion engine), `ark.js`, `demo.js`, `page*.body.html` |
| `build.mjs` | `node build.mjs` regenerates the pages and GHL fragments from `src/` |
| `assets/brand`, `assets/hvac` | Logos, bird mark, founder photo, HVAC photos (Pexels, free license, natural color) |

Page 3 (v2) is a standalone, contractor-style demo site (modeled on a typical local HVAC site, no ArkVessel branding apart from a small footer credit). Pages 1-2 are on hold and unchanged.

Page 3 params: `?company=Cool%20Breeze%20Heating%20%26%20Air&town=Chico` (optional `&phone=`, `&email=`). With no town, town wording is hidden. Edit per-business defaults in the CONFIG block at the top of `src/demo.js` (assistant name, phone, email, address, hours, years, license, booking link, webhook URL). Phone, address, email, hours, years and license are placeholders.

Page 3 GHL hooks: embed slots `#ghl-form-quote` (quote form), `#ghl-reviews-slot` (Google reviews; the section stays hidden until filled) and `#ghl-chat-slot` (GHL chat widget; hides the built-in assistant when filled). The Instant Estimate assistant is front-end only until `CONFIG.webhookUrl` (GHL inbound webhook) or `window.ARK_HVAC_ONSUBMIT(payload, files)` is set; it also dispatches an `ark-estimate-submit` browser event. Payload includes request type, system age, emergency flag, contact, SMS consent text and timestamp, tags, photo metadata and the transcript.

Build one page only: `PAGE=page-3 node build.mjs`.
Slots to paste GHL code: search for `GHL FORM SLOT`, `GHL CHAT WIDGET SLOT`, `ghl-reviews-slot` in `src/page3.body.html`.
Motion: scroll reveals ~2s with 12px travel, 300ms staggers, 800ms hovers, cursor spotlight on the dot grid, magnetic buttons, card tilt, parallax, slow marquees. Honors `prefers-reduced-motion`.
