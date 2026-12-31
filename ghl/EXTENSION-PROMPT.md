# Claude browser extension prompt: build the GHL funnel (paste everything inside the box)

```
You are helping Vu Nguyen build a NEW funnel in GoHighLevel. Work only in sub-account (location) k6YbHyfo2GHpVSBjspgA. If GoHighLevel shows a sign-in page or asks for a code, STOP and tell me; do not try to sign in for me.

HARD RULES
- Create ONE new funnel only. Do not open, edit, rename, delete or publish any existing funnel, website, page, workflow, form, calendar, contact, domain or setting.
- Do NOT click Publish on anything. Do NOT connect a domain, send anything, add contacts, or turn on any workflow. Save only. Use Preview to check pages.
- Do NOT change the code I give you, except the single "next step path" line described in step 5 if needed.
- PAUSE when all three steps are built and saved, and report back. Wait for my explicit "publish" approval before doing anything else.

STEP 1. Go to Sites > Funnels > New Funnel > "From scratch" (blank). Name it exactly:
  ArkVessel - HVAC Owner Funnel
Do not pick any template.

STEP 2. Create exactly 3 steps (blank pages), in this order, with these names and URL paths (Step settings > Path):
  1) Name "Step 1 - Safe Passage"      path  hvac-step-1
  2) Name "Step 2 - Systems"          path  hvac-step-2
  3) Name "Step 3 - Your Website"     path  hvac-step-3

STEP 3. Get the code for each step. Open these raw links in a new browser tab, press Ctrl+A then Ctrl+C to copy the whole file, then return to the builder:
  Step 1 code: https://raw.githubusercontent.com/sowersseedllc-hash/arkvessel-hvac-funnel/main/ghl/page-1.ghl.html
  Step 2 code: https://raw.githubusercontent.com/sowersseedllc-hash/arkvessel-hvac-funnel/main/ghl/page-2.ghl.html
  Step 3 code: https://raw.githubusercontent.com/sowersseedllc-hash/arkvessel-hvac-funnel/main/ghl/page-3.ghl.html
(The files are large. Copy them with the keyboard. Never retype them.)

STEP 4. For EACH step, open the page in the builder, then:
  a) Delete the default empty section/row content so the page has ONE section only.
  b) Section settings: width Full width; padding top/bottom/left/right = 0; margin = 0; background transparent. On mobile (phone view) padding must also be 0.
  c) Row: Full width, padding 0, margin 0, 1 column. Column: padding 0, margin 0.
  d) Add one "Custom JS/HTML" element to the column. Open its code editor, select anything inside, paste the copied file, and save the element.
  e) Page settings (gear, "Settings"): background colour white (#FFFFFF). Set the page title to: Step 1 "ArkVessel AI | Safe passage", Step 2 "ArkVessel AI | Let's build the systems", Step 3 "Your website preview".
  f) Click Save (NOT Publish).

STEP 5. Check the next-step links. Pages 1 and 2 contain a line near the end of the pasted code:
  window.ARK_FUNNEL=window.ARK_FUNNEL||{next:'/hvac-step-2'}   (page 1)
  window.ARK_FUNNEL=window.ARK_FUNNEL||{next:'/hvac-step-3'}   (page 2)
Those must equal the real URL path of the next step. If GoHighLevel puts a prefix before step paths (for example /funnel-name/hvac-step-2), edit ONLY the quoted path in that line to match, then save. Do not change anything else.

STEP 6. Preview each step (Preview button, not Publish; also try the mobile preview). Confirm for each:
  - Page 1: headline animates in word by word, a button reads "Get on board" and opens step 2.
  - Page 2: seven problem cards, a dark quote section, a green button "See the website I built for you" that opens step 3.
  - Page 3: open the Preview URL with this ending added:  ?company=Cool%20Breeze%20Heating%20%26%20Air&town=Chico
    You should see the logo "cool breeze / HEATING & AIR", the headline "Dependable heating and cooling for Chico.", a green Call now and Book service, a chat button at the bottom right, and a sticky call bar on mobile.
  - No horizontal scrolling on phone view, and no GoHighLevel padding or white bars around the content. If there are, fix section/row/column padding (step 4) and nothing else.
  - If Inter font does not load (text looks like a default serif/sans), open Step settings > Tracking code > Header code and paste this line, then save:
    <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">

STEP 7. STOP. Do not publish. Report back to me with:
  - the builder/preview link for each of the 3 steps,
  - anything that did not work or looked wrong (with which step),
  - confirmation that you changed nothing outside the new funnel.
```

## Notes for Vu (not part of the prompt)
- Page 3 has three clearly marked spots to paste GHL embed code later: chat widget (`ghl-chat-slot`), forms (`ghl-form-book`, `ghl-form-plans`, `ghl-form-popup`) and Google reviews (`ghl-reviews-slot`, hidden until used). Search the pasted code for `GHL FORM SLOT`, `GHL CHAT WIDGET SLOT`, `Google reviews`.
- Personalize by linking to step 3 with `?company=<name>&town=<town>`, the same format as `contact.demo_link`. Pages 1 and 2 pass these params along automatically. A raw `&` in the company name works too, though `%26` is safest.
- The code loads brand images from the public preview site (`sowersseedllc-hash.github.io/arkvessel-hvac-funnel/assets`). Before going live, upload them to GHL Media and swap the URLs if you prefer to host them in GHL.
