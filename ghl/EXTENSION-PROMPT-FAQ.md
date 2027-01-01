# Extension prompt: FAQ page (draft only, do not publish)

Paste this into the Claude browser extension while logged in to GoHighLevel (sub-account: ArkVessel). It saves a DRAFT. It must not publish, send, or change any other funnel, workflow or contact.

1. Open Sites > Funnels > the HVAC demo funnel (the one whose step 3 is the personalized HVAC contractor site).
2. Add a new step after step 3 named "FAQs", path `hvac-faq`. Add one full-width, zero-padding section with ONE Custom JS/HTML element.
3. Paste the entire contents of this file into that element: https://raw.githubusercontent.com/sowersseedllc-hash/arkvessel-hvac-funnel/main/ghl/faq.ghl.html
4. In the pasted code find the `CONFIG` block near the top and set `homeUrl: '/hvac-step-3'` (the path of step 3).
5. On step 3, in its pasted code find `CONFIG` and set `faqUrl: '/hvac-faq'` (next to `leadUrl`). Do not change anything else in step 3.
6. Page settings for the FAQ step: language English (US); leave search-engine indexing on only for client sites (demo funnels may stay no-index). Save as draft. Do not publish.

Notes: the FAQ page reads the same link params as page 3 (company, town, state, phone, address, email, hours, license, call) and passes them back to page 3. All Call buttons dial the number in its `CONFIG.aiCallNumber (Sara, (949) 539-3851)` (the GHL line); displayed numbers use `&phone=`. For a client build, fill `CONFIG.company/town/state/siteUrl/ogImage` and run `node tools/export-aeo.mjs` on both pages to produce their static head blocks.