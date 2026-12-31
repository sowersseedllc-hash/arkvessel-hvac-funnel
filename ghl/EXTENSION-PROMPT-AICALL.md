# Claude browser extension prompt: build the "Have the AI call me" workflow as a DRAFT (paste everything inside the box)

Why a prompt and not the API: the GHL connection available to Claude can read and update contacts, but it cannot create or edit workflows, Voice AI agents or webhook triggers. So this has to be built in the GHL UI.
Page 4 posts to the webhook this prompt creates. Nothing goes live until Vu publishes it.

```
You are helping Vu Nguyen build ONE workflow DRAFT in GoHighLevel. Work only in sub-account (location) k6YbHyfo2GHpVSBjspgA. If GoHighLevel shows a sign-in page or asks for a code, STOP and tell me; do not try to sign in for me.

HARD RULES
- Create exactly one new workflow, saved as a DRAFT. Do NOT click Publish. Do NOT turn it on. Do NOT test-run it against any real contact or phone number.
- Do not edit, rename, delete or publish any other workflow, funnel, agent, form, calendar, contact or setting.
- Do not send any text, email or call to anyone. Do not add contacts.
- If any step below is not possible (for example there is no "Voice AI outbound call" action in this account), STOP at that step and tell me exactly what you see. Do not substitute a different action.

STEP 1. Go to Automation > Workflows > Create Workflow > Start from scratch. Name it: "HVAC - AI receptionist test call (page 4)". Keep it in Draft.

STEP 2. Trigger: add "Inbound Webhook". Do not publish. Copy the webhook URL it shows and put it in your report. The page posts JSON with these fields: phone (10 digits), phoneE164 (e.g. +15305550123), name, company, town, aiCallConsent (true), aiCallConsentText, aiCallConsentAt, tags, page, submittedAt, source.

STEP 3. Actions, in this order:
  a) "Create/Update Contact": phone = phoneE164; first name = name (leave blank if empty); company name = company; city = town; source = "Page 4: Have the AI call me".
  b) "Add Tag": "ai-call-request" and "voice-ai-consent".
  c) "Add Note" to the contact: "Asked for the AI receptionist test call on page 4. Consent text: {{inboundWebhookRequest.aiCallConsentText}} at {{inboundWebhookRequest.aiCallConsentAt}}." (Use the webhook field picker for the merge fields.)
  d) "If/Else": continue only if the contact is NOT on Do Not Disturb for Calls. If it is on DND for Calls, end the workflow without calling (do not change DND).
  e) A short "Wait" of 10 seconds.
  f) The Voice AI outbound call action (named "Voice AI" > "Make an outbound call", or the closest "AI voice call" action in this account), using the SAME Voice AI agent that answers (949) 345-0342 (the agent whose prompt is in ghl/VOICE-AI-SCRIPT.md). Do not edit that agent. If the action asks for a different opening line for outbound calls, use exactly:
     "Hi, this is the AI assistant from ArkVessel AI. You asked me to call you so you could try the AI receptionist. Is now a good time? If yes, go ahead and pretend you are a homeowner with a broken AC, and I will answer like a receptionist for an HVAC company."
     Then follow the agent's normal path: play the role-played HVAC call, then ask how it went and offer to book a call with Vu at https://api.leadconnectorhq.com/widget/booking/nKJ0QvkCtZJdKvG5vTpM . Keep the agent's existing disclosure and "stop calling me" handling.
  g) Do NOT add any SMS, email or other send action.

STEP 4. Set the workflow settings so it cannot loop or repeat: "Allow re-entry" OFF. Add a workflow-level calling window (for example 8:00 AM to 8:00 PM in the contact's time zone) if the setting exists.

STEP 5. Save as DRAFT. STOP. Report: the workflow name, the Inbound Webhook URL, which action you used for the AI call (or what was missing), and confirmation that nothing was published, tested or sent.
```

## Notes for Vu (not part of the prompt)
- After you publish it, put the webhook URL into `aiCallWebhookUrl` at the top of `src/lead.js` (or define `window.ARK_LEAD_ONCALL` in the GHL page), rebuild and re-paste page 4. Until then the button is in demo mode and says no call was placed.
- Consent: the form requires a ticked box with explicit AI-call consent text, and the payload carries the consent text and timestamp. Keep the DND check in the workflow.
- Abuse: the form does not verify the number belongs to the person typing it (page 4 prefills the number they already verified on page 3 when it can). Before publishing, consider an OTP step or GHL's own rate limit, since anyone could type someone else's number.
- Voice AI outbound calls may cost credits per minute in GHL. Check that cost before publishing.
