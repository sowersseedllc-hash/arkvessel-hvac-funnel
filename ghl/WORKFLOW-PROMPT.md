# Claude browser extension prompt: add the new link parameters to the "HVAC - Auto demo link" workflow

Why a prompt: the GHL API tools available to me can read and update contacts, but cannot read or edit workflows.
Existing contacts' Demo Link fields are backfilled through the contact API, so the prompt below only touches the workflow.

```
You are helping Vu Nguyen change ONE workflow in GoHighLevel. Work only in sub-account (location) k6YbHyfo2GHpVSBjspgA. If GoHighLevel shows a sign-in page or asks for a code, STOP and tell me; do not sign in for me.

HARD RULES
- Open only this workflow: https://app.gohighlevel.com/v2/location/k6YbHyfo2GHpVSBjspgA/automation/workflow/e71505f8-13f3-4ad6-bea8-fd7124c756cb  ("HVAC - Auto demo link").
- Do NOT touch any other workflow, funnel, contact, tag, pipeline, template, or setting. Do NOT add or remove any "send" action (SMS, email, voicemail, call). Do NOT enroll anyone. Do NOT run any bulk action. Do NOT add any action that costs extra (for example paid/premium actions): if the only way is a paid action, STOP and tell me.
- Do NOT click Publish. If GoHighLevel will only apply my edit to this already-published workflow after a Publish click, STOP at that point and tell me exactly what is saved and what is waiting.

STEP 1. Read first, change nothing. Report back: the trigger, every action in order (type and name), and exactly how the Demo Link field (custom field "Demo Link", key contact.demo_link) is currently built, including how spaces, apostrophes and & in the company name get URL-encoded (for example %20, %27, %26). Note whether the link starts with https://sites.leadconnectorhq.com/preview/sjKjoerMEtfp57i7rU2G .

STEP 2. Change only the action that writes the Demo Link field (or the step that builds its text). The new link must look like this (keep the same base address it uses today):
  https://sites.leadconnectorhq.com/preview/sjKjoerMEtfp57i7rU2G?company=<company>&town=<city>&state=<state>&phone=<phone digits>&address=<address>&email=<email>&hours=<hours>&license=<license>
Rules for the values:
  - company = the contact's company name; town = the contact's city; state = the contact's state (2 letters); phone = the contact's phone, digits only, 10 digits (drop the +1); address = the contact's street address line; email = the contact's email.
  - hours and license: only include them if contact fields for hours and license exist (look for custom fields with those meanings; as of the last check there were none, so leave them out).
  - Leave out any parameter whose value is empty (no "&email=" with nothing after it). Never include a parameter with a blank value.
  - Every value must be URL-encoded the same way the existing workflow already does it: space = %20, apostrophe = %27, & = %26, comma = %2C, @ = %40. If the workflow already uses a code/formatting step to encode, extend that step. If it only uses merge fields with no encoding, tell me that in your report instead of inventing a new paid step.

STEP 3. Save the change. Do not publish (see rules).

STEP 4. STOP and report: what the workflow looked like before, what you changed (show the final link template text), whether it is saved only or live, and confirmation that nothing else was changed.
```

## What I already did through the API (not part of the prompt)
- Existing contacts' Demo Link values are rewritten into the same format (company, town, state, phone) with the same base address. The progress is listed in the report.
- No contact has an email or street address in GHL yet (the daily lead pull only fills company, city, state and phone), so those parameters will appear only when the data exists.
