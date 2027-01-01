# Claude browser extension prompt: put the new demo website (page 3) into the existing GHL funnel step (paste everything inside the box)

Pages 1 and 2 are on hold. The prospect demo links already point at the existing funnel step preview
`https://sites.leadconnectorhq.com/preview/sjKjoerMEtfp57i7rU2G`, so this prompt replaces the code in THAT step. It does not create a new funnel.

```
You are helping Vu Nguyen update ONE page in GoHighLevel. Work only in sub-account (location) k6YbHyfo2GHpVSBjspgA. If GoHighLevel shows a sign-in page or asks for a code, STOP and tell me; do not try to sign in for me.

HARD RULES
- Change exactly ONE thing: the code inside the Custom JS/HTML element of the funnel step described below. Do not open, edit, rename, delete or publish any other funnel, step, website, page, workflow, form, calendar, contact, domain or setting.
- Do NOT connect a domain, send anything, add contacts, or turn on any workflow.
- Do NOT change the code I give you.
- When the step is saved and checked, STOP and report back.

STEP 1. Find the funnel step. Go to Sites > Funnels and open the funnel named "ArkVessel - HVAC Owner Funnel", then its step "Step 3 - Your Website" (path hvac-step-3). Open the step's Preview. The preview address must start with https://sites.leadconnectorhq.com/preview/sjKjoerMEtfp57i7rU2G . If the funnel or step does not exist, or the preview address is different, STOP and tell me what you found.

STEP 2. Copy the new code. Open this raw link in a new browser tab, press Ctrl+A then Ctrl+C to copy the whole file, and return to the builder:
  https://raw.githubusercontent.com/sowersseedllc-hash/arkvessel-hvac-funnel/main/ghl/page-3.ghl.html
(The file is large. Copy it with the keyboard. Never retype it.)

STEP 3. Open the step in the builder. It should have one section > one row > one column > one "Custom JS/HTML" element. Open that element's code editor, select all of the existing code (Ctrl+A), paste the copied file over it, and save the element. Keep section/row/column settings as they are (full width, zero padding, zero margin). Page settings: background white (#FFFFFF); page title "Your website preview". Click Save. (Do not click Publish on anything else.)

STEP 4. Check the result in Preview, in desktop and phone view. Add this ending to the Preview URL:
  ?company=Cool%20Breeze%20Heating%20%26%20Air&town=Chico&state=CA&phone=5305550142&address=123%20Main%20St%2C%20Chico%2C%20CA%2095926&email=info%40coolbreezehvac.com&hours=Mon-Sat%207%20AM%20-%206%20PM&license=1234567
Confirm:
  - Top bar: logo "cool breeze / HEATING & AIR", the phone (530) 555-0142 and the hours, and a green Call Now.
  - Hero: headline "Fast, Reliable AC Repair & Installation in Chico" over a white service van photo with the business logo on its side panel, softly blended into the dark panel (no hard edge). No person wearing a mask anywhere.
  - Sections in order: intro (with the technician photo wearing a small logo patch, "#1234567" in a small license card (shown only when a license number is present)), Our Services (six cards), Why Choose Us (four items), "What our customers say" with a slow right-to-left reviews strip and a small "Sample reviews" note, "Serving Chico and surrounding communities" with a map of Chico, then a dark contact block (address, email and hours filled in) with a quote form, then the footer.
  - The quote form has tap buttons for the problem ("Not cooling", "Not heating", ...), Other shows a text box, email is required, the mobile number has a "Send code" step, and the address box suggests addresses as you type.
  - Tap or inspect any "Call Now" button: it must dial Sara, the AI receptionist, (949) 539-3851 (tel:+19495393851) even though the page shows (530) 555-0142.
  - Remove everything after the "?" so only the plain Preview URL is left: the page must still load (placeholder company name, no map, no license box, phone shown (949) 539-3851, hours Mon-Fri 8:00 AM - 5:00 PM).
  - A green "Instant Estimate" button opens a chat that starts "Hey there, I'm Billy...".
  - No horizontal scrolling on phone view, and no GoHighLevel padding or white bars around the content. If there are, fix section/row/column padding and nothing else.
  - If Inter font does not load (text looks like a default serif/sans), open Step settings > Tracking code > Header code and paste this line, then save:
    <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">

STEP 5. STOP. Report back to me with: the preview link, anything that did not work or looked wrong, and confirmation that you changed nothing except that one code element (plus the page title/background if they differed).
```

## Notes for Vu (not part of the prompt)
- Link parameters (all optional): `company`, `town`, `state`, `phone` (the lead's own number, display only), `address`, `email`, `hours`, `license`, `call` (override the number the Call buttons dial). Every Call Now button dials the number in the `CONFIG.callNumber` line at the top of the code (`(949) 345-0342`).
- Sample reviews live in one array (`REVIEWS`) at the top of the code. Replace them with the business's real reviews at the client build and delete the "Sample reviews" note. Or paste GHL's reviews widget into the `ghl-reviews-slot` spot and the strip hides itself.
- Other GHL embed spots (search the code for the names): quote form `GHL FORM SLOT` (`ghl-form-quote`, with GHL's native phone verification), chat `ghl-chat-slot`.
- The Instant Estimate assistant and the quote form are front end only until you set `CONFIG.webhookUrl` (a GHL inbound webhook) or define `window.ARK_HVAC_ONSUBMIT`. The phone "Send code" step is a demo (code 123456) until `window.ARK_HVAC_OTP = { send, verify }` is defined. Search the code for `INSTANT ESTIMATE ASSISTANT` and `shared contact fields` for the notes.
- Address suggestions use the free Photon / OpenStreetMap geocoder (no key, no billing). Photos are Pexels stock, loaded from `sowersseedllc-hash.github.io/arkvessel-hvac-funnel/assets`.


## Search / AEO (do NOT skip)
- Page 3 builds its own title, meta description, canonical, Open Graph tags and JSON-LD in the browser. For a live client page, also paste the static head block generated with 
ode tools/export-aeo.mjs (see README, AEO section) into the page's Head code, set the page language to English (US) and make sure the page is indexable. Do not publish anything beyond saving drafts.
