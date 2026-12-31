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

Page 3 params: `?company=Cool%20Breeze%20Heating%20%26%20Air&town=Chico` (optional `&phone=`, `&email=`). Edit per-business defaults in the CONFIG block at the top of `src/demo.js` (phone, email, license, warranty, years, insurance).
Slots to paste GHL code: search for `GHL FORM SLOT`, `GHL CHAT WIDGET SLOT`, `ghl-reviews-slot` in `src/page3.body.html`.
Motion: scroll reveals ~2s with 12px travel, 300ms staggers, 800ms hovers, cursor spotlight on the dot grid, magnetic buttons, card tilt, parallax, slow marquees. Honors `prefers-reduced-motion`.
