# Claude browser extension prompt: place the demo website (page 3) in GHL (paste everything inside the box)

Pages 1 and 2 are on hold. This prompt creates the funnel with ONE step only: the personalized demo website.

```
You are helping Vu Nguyen build a NEW funnel in GoHighLevel. Work only in sub-account (location) k6YbHyfo2GHpVSBjspgA. If GoHighLevel shows a sign-in page or asks for a code, STOP and tell me; do not try to sign in for me.

HARD RULES
- Create ONE new funnel only. Do not open, edit, rename, delete or publish any existing funnel, website, page, workflow, form, calendar, contact, domain or setting.
- Do NOT click Publish on anything. Do NOT connect a domain, send anything, add contacts, or turn on any workflow. Save only. Use Preview to check the page.
- Do NOT change the code I give you.
- PAUSE when the step is built and saved, and report back. Wait for my explicit "publish" approval before doing anything else.

STEP 1. Go to Sites > Funnels > New Funnel > "From scratch" (blank). Name it exactly:
  ArkVessel - HVAC Owner Funnel
Do not pick any template.

STEP 2. Create exactly 1 step (a blank page):
  Name "Step 3 - Your Website"     path  hvac-step-3
(Steps 1 and 2 will be added later. Do not create them.)

STEP 3. Get the code. Open this raw link in a new browser tab, press Ctrl+A then Ctrl+C to copy the whole file, then return to the builder:
  https://raw.githubusercontent.com/sowersseedllc-hash/arkvessel-hvac-funnel/main/ghl/page-3.ghl.html
(The file is large. Copy it with the keyboard. Never retype it.)

STEP 4. Open the page in the builder, then:
  a) Delete the default empty section/row content so the page has ONE section only.
  b) Section settings: width Full width; padding top/bottom/left/right = 0; margin = 0; background transparent. On mobile (phone view) padding must also be 0.
  c) Row: Full width, padding 0, margin 0, 1 column. Column: padding 0, margin 0.
  d) Add one "Custom JS/HTML" element to the column. Open its code editor, select anything inside, paste the copied file, and save the element.
  e) Page settings (gear, "Settings"): background colour white (#FFFFFF). Set the page title to: "Your website preview".
  f) Click Save (NOT Publish).

STEP 5. Preview the page (Preview button, not Publish; also try the mobile preview). Open the Preview URL with this ending added:
  ?company=Cool%20Breeze%20Heating%20%26%20Air&town=Chico
Confirm:
  - A top bar with the logo "cool breeze / HEATING & AIR", a phone number and a green Call Now.
  - The hero headline "Fast, Reliable AC Repair & Installation in Chico" with a technician photo and three buttons: Call Now, Book Service, Instant Estimate.
  - Sections in order: intro, Our Services (six cards), Why Choose Us (four items), Service Area, a dark "Call Cool Breeze Heating & Air" block with a quote form, then the footer. There is NO "What our customers say" section (it stays hidden until a reviews widget is added; that is correct).
  - A green "Instant Estimate" button at the bottom right (on phone it appears after scrolling a little, above the sticky Call Now / Book Service bar). Clicking it opens a chat: "Hey there, I'm Billy, Cool Breeze Heating & Air's virtual assistant...".
  - Remove "&town=Chico" from the URL: the headline must read "Fast, Reliable AC Repair & Installation" with no town and nothing broken.
  - No horizontal scrolling on phone view, and no GoHighLevel padding or white bars around the content. If there are, fix section/row/column padding (step 4) and nothing else.
  - If Inter font does not load (text looks like a default serif/sans), open Step settings > Tracking code > Header code and paste this line, then save:
    <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">

STEP 6. STOP. Do not publish. Report back to me with:
  - the builder/preview link for the step,
  - anything that did not work or looked wrong,
  - confirmation that you changed nothing outside the new funnel.
```

## Notes for Vu (not part of the prompt)
- Personalize with `?company=<name>&town=<town>`, the same format as `contact.demo_link`. A raw `&` in the company name works too, though `%26` is safest. Optional extras: `&phone=`, `&email=`.
- Placeholders stay editable at the top of the code in the `CONFIG` block: assistant name (`Billy`), phone `(555) 010-0100`, email, address, hours, years in business, license number, booking link.
- Three clearly marked spots to paste GHL embed code (search the pasted code for the names): quote form `GHL FORM SLOT` (`ghl-form-quote`), reviews `ghl-reviews-slot` (the whole section and nav link stay hidden until it has content), chat `ghl-chat-slot` (if filled, the built-in Instant Estimate button hides).
- The Instant Estimate assistant is front-end only until connected: set `CONFIG.webhookUrl` (a GHL inbound webhook URL) or define `window.ARK_HVAC_ONSUBMIT`. The code also fires a `ark-estimate-submit` browser event. Search the code for `INSTANT ESTIMATE ASSISTANT` (the wiring notes are in the comment right under it).
- The code loads photos from the public preview site (`sowersseedllc-hash.github.io/arkvessel-hvac-funnel/assets`, Pexels stock). Upload them to GHL Media and swap the URLs if you prefer to host them in GHL.
