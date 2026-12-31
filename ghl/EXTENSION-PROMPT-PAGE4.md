# Claude browser extension prompt: add the page 4 "lead experience" step to the HVAC funnel (paste everything inside the box)

Page 4 is what the HVAC owner sees right after they submit the quote form or finish the Instant Estimate on page 3. Run `EXTENSION-PROMPT.md` (page 3 code) first or together with this.
Nothing is published by this prompt.

```
You are helping Vu Nguyen add ONE new step to a funnel in GoHighLevel. Work only in sub-account (location) k6YbHyfo2GHpVSBjspgA. If GoHighLevel shows a sign-in page or asks for a code, STOP and tell me; do not try to sign in for me.

HARD RULES
- Change only what is listed below. Do not open, edit, rename, delete or publish any other funnel, step, website, page, workflow, form, calendar, contact, domain or setting.
- Do NOT connect a domain, send anything, add contacts, or turn on any workflow.
- Do NOT change the code I give you.
- Save only. Do NOT click Publish. When the step is saved and checked in Preview, STOP and report back.

STEP 1. Open Sites > Funnels > "ArkVessel - HVAC Owner Funnel". Add a new step at the END named "Step 4 - What Just Happened" with path hvac-step-4. Use a blank page: one section > one row > one column > one "Custom JS/HTML" element. Section/row/column: full width, zero padding, zero margin. Page background white (#FFFFFF), page title "What just happened behind the scenes". If the funnel does not exist, STOP and tell me.

STEP 2. Copy the code. Open this raw link in a new tab, press Ctrl+A then Ctrl+C, return to the builder (copy with the keyboard; never retype it):
  https://raw.githubusercontent.com/sowersseedllc-hash/arkvessel-hvac-funnel/main/ghl/page-4.ghl.html
Paste it into the Custom JS/HTML element, save the element, then Save the page.

STEP 3. Preview the step with this ending on the Preview URL, in desktop and phone view:
  ?company=Cool%20Breeze%20Heating%20%26%20Air&town=Chico&state=CA&phone=5305550142#l=%7B%22n%22%3A%22Pat%20Lee%22%2C%22i%22%3A%22Not%20cooling%22%2C%22a%22%3A%22400%20West%201st%20Street%22%2C%22c%22%3A%22Chico%22%2C%22z%22%3A%2295929%22%7D
Confirm: headline "This is what just happened behind the scenes for Cool Breeze Heating & Air."; a phone with a lock-screen alert "New lead: Pat Lee, AC not cooling, 400 West 1st Street, Chico 95929, wants service"; tapping the alert opens a text thread where typing a reply gets a reply back; six cards on the right (below the phone on a phone) that get a check mark as the thread reaches them; at the bottom a green "Call Vu now" (must dial (949) 345-0342, tel:+19493450342) and a green "Book a time" (opens https://api.leadconnectorhq.com/widget/booking/nKJ0QvkCtZJdKvG5vTpM). No horizontal scrolling on phone. No GHL padding or white bars.

STEP 4. Connect page 3 to this step. Open step "Step 3 - Your Website" (hvac-step-3), open its Custom JS/HTML code, and find the line:   leadUrl: '',
Change it to:   leadUrl: '/hvac-step-4',
Nothing else in that code. Save (do not Publish). In Preview of step 3, submit the quote form (any test name, code 123456 for the mobile check) and confirm it moves to step 4 after about 3 seconds with the company name still showing.

STEP 5. STOP. Report back: the preview links for both steps, anything that did not work, and confirmation that you changed only the new step and that one config line.
```

## Notes for Vu (not part of the prompt)
- The page-3 code redirects to `page-4.html` next to it by default (works on the GitHub Pages preview). In GHL it needs `leadUrl: '/hvac-step-4'` (Step 4 above) or `window.ARK_HVAC_LEAD_URL`.
- The lead details (name, problem, address) travel in the URL hash (`#l=...`), which browsers never send to a server.
- The conversation is a scripted demo. No SMS is sent. The numbers and times in it are illustrative.
