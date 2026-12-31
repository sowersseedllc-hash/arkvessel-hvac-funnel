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

Page 3 params (all optional): `company`, `town`, `state`, `phone` (the lead's own number, display only), `address`, `email`, `hours`, `license`, `years` (default 7), `call` (override the number Call buttons dial). Example: `?company=Cool%20Breeze%20Heating%20%26%20Air&town=Chico&state=CA&phone=5305550142&address=123%20Main%20St%2C%20Chico%2C%20CA%2095926&email=info%40coolbreezehvac.com`. Missing values hide their row; no "Add your..." placeholders are shown. Every Call Now / tel: link dials `CONFIG.callNumber` in `src/demo.js` (the GHL Voice AI line), while the page displays the lead's own number.

Page 3 GHL hooks: embed slots `#ghl-form-quote` (quote form), `#ghl-reviews-slot` (reviews; hides the sample marquee when filled) and `#ghl-chat-slot` (GHL chat widget; hides the built-in assistant). The quote form and the Instant Estimate assistant are front end only until `CONFIG.webhookUrl` (GHL inbound webhook) or `window.ARK_HVAC_ONSUBMIT(payload, files)` is set; they also fire `ark-quote-submit` / `ark-estimate-submit` window events. Phone verification is a demo (code 123456) until `window.ARK_HVAC_OTP = { send, verify }` is defined (or GHL's native form verification is used). Address suggestions use the free Photon / OpenStreetMap geocoder. Sample reviews live in the `REVIEWS` array. GHL browser prompts: `ghl/EXTENSION-PROMPT.md` (page), `ghl/WORKFLOW-PROMPT.md` (demo-link workflow), `ghl/VOICE-AI-SCRIPT.md` (voice agent).

Build one page only: `PAGE=page-3 node build.mjs`.
Slots to paste GHL code: search for `GHL FORM SLOT`, `GHL CHAT WIDGET SLOT`, `ghl-reviews-slot` in `src/page3.body.html`.
Motion: scroll reveals ~2s with 12px travel, 300ms staggers, 800ms hovers, cursor spotlight on the dot grid, magnetic buttons, card tilt, parallax, slow marquees. Honors `prefers-reduced-motion`.

## Page 4: lead experience (ArkVessel speaking to the owner)
- Files: `src/page4.body.html`, `src/lead.css`, `src/lead.js` -> `page-4.html`, `ghl/page-4.ghl.html`. Build: `PAGE=page-4 node build.mjs`.
- Page 3 redirects here ~3s after the quote form or Instant Estimate is submitted (the GHL hooks still fire first; the webhook uses `keepalive`). Same query params pass through; the lead (name, problem, address) rides in the URL hash `#l=`.
- Page 3 config: `leadUrl` (blank = `page-4.html`; in GHL `'/hvac-step-4'`) or `window.ARK_HVAC_LEAD_URL`. `window.ARK_HVAC_NOREDIRECT = true` disables the redirect (testing).
- Page 4 config (top of `lead.js`): `callNumber` (must match page 3) and `bookUrl`. The conversation is scripted front-end only; no SMS is sent.
- GHL paste prompt: `ghl/EXTENSION-PROMPT-PAGE4.md`.
- Page 4 also has a 'Test the AI receptionist' section: a Call the AI now button (Vu's number) and a 'Have the AI call me' form (consent required). Hook: `aiCallWebhookUrl` in `lead.js` (or `window.ARK_LEAD_ONCALL` / the `ark-aicall-request` event). Build the workflow draft with `ghl/EXTENSION-PROMPT-AICALL.md`.
