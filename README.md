# TRUSTLENS AI

**See the deception. Understand the risk. Act safely.**

TRUSTLENS AI is a privacy-conscious digital-safety education app for reviewing suspicious messages and links without opening them. It combines deterministic, on-device text checks with optional, explicitly consented Gemini analysis. Results connect quoted evidence to possible warning signs and safer next steps.

## Problem statement

People often need to assess unexpected messages, payment requests, and links before acting. Opening a suspicious link or sending private content to an AI service can create additional risk. TRUSTLENS provides an explainable first-pass review while keeping analysis local by default. It is an awareness aid, not a threat-intelligence or identity-verification service.

> A risk score is an estimate, not a verified probability or a guarantee of safety. TRUSTLENS never opens submitted links and does not check website reputation, domain age, or blacklist status.

## Features

- **Investigation Center:** review message text, URLs, supplied email headers, conversations, and screenshots. Local rules produce the baseline result; optional Gemini analysis requires separate consent for each scan.
- **Evidence-based results:** inspect quoted phrases, warning explanations, possible techniques and consequences, recommended actions, and a risk radar. Hybrid scoring is recalculated from validated evidence rather than trusting a model's score or verdict.
- **QR decoding:** decode QR content on-device with the browser's `BarcodeDetector` when available and bundled `jsQR` otherwise. Decoded content is shown as plain text and is never opened automatically.
- **Learning and recovery:** fictional simulations, 12 scam-awareness guides, a self-assessment, a defensive safety assistant, and incident-specific recovery checklists.
- **Link Microscope:** parse URL structure locally and mask selected sensitive-looking query values in the display.
- **Reports and preferences:** generate PDF reports with heuristic redaction; optionally save sanitized investigation summaries in browser history; choose light/dark theme, language, and voice guidance.

The interface and local pattern checks support English, Hindi, and Kannada. These patterns are intentionally limited and are not general-purpose translation or fraud detection.

## Technology and architecture

- **Client:** React 19, Vite 8, JavaScript ES modules, Framer Motion, and Lucide icons.
- **Local utilities:** `jsqr` for QR fallback decoding and `jspdf` for browser-generated reports.
- **Server:** `api/analyze.js` is the same-origin `POST /api/analyze` endpoint and Vercel serverless function. It validates consent and payloads, calls Gemini using a server-side key, validates structured responses, and returns categorized errors.
- **Local development:** `vite.config.js` adapts `/api/analyze` requests to the same handler and loads `GEMINI_API_KEY` and optional `GEMINI_MODEL` server-side.
- **Deployment:** Vercel serves the Vite SPA, maps the root `api/` function to `/api/analyze`, applies the function duration in `vercel.json`, and rewrites client-side routes to the SPA entry point.
- **Checks:** Node's built-in test runner and Oxlint.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the scoring and request flows.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, npm.

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. The Vite development server also provides the same-origin `POST /api/analyze` endpoint through a middleware adapter that invokes the serverless handler. This endpoint supports both consented scam analysis and the consented educational assistant. No Vercel CLI is needed for local frontend and API testing.

Without a key, the endpoint responds with `503 configuration_error`; the interface keeps the functional rules-based result and explains why Gemini is unavailable. To enable Gemini locally, create an untracked `.env.local` file in the project root and add:

```dotenv
GEMINI_API_KEY=your_real_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Restart `npm run dev` after changing environment variables. `.env.local` is ignored by Git. The key is read by Vite's server-side config only; never use a `VITE_` prefix, commit `.env.local`, or paste a real key into source code or a client-side setting. Checking the Gemini consent box sends the submitted content and any attached screenshot to Google Gemini. Leave it unchecked for on-device rules-based analysis.

To exercise the local endpoint without a key, start Vite and run this in another PowerShell window:

```powershell
node -e "fetch('http://127.0.0.1:5173/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({consent:true,content:'Fictional local endpoint test',language:'en'})}).then(async r=>console.log(r.status,await r.text()))"
```

Expected response without a configured key: HTTP `503` and JSON with `"error":"configuration_error"`. This test uses fictional text and does not call Gemini.

The API returns distinct safe error codes for invalid server configuration, unsupported models, project/service restrictions, exhausted quotas, provider outages, timeouts, and malformed provider responses. It logs only the model and provider status/category; it never logs the key or submitted content.

## Use

1. Select **Message**, **Website / URL**, **Screenshot**, **Conversation**, or **Email**. Email inspection uses only supplied sender/header data; it does not retrieve email or authenticate the sender. Conversation messages are entered one per line.
2. Select a clearly labeled fictional example or enter your own content. Malformed URLs are accepted and analyzed as text; no URL is visited.
3. Screenshot upload accepts PNG/JPEG/WebP up to 3 MB, shows a local preview, and supports drag-and-drop. TRUSTLENS does not perform on-device OCR or image understanding: enter the visible message text manually to analyze and highlight evidence. With explicit Gemini consent, the screenshot is also sent as image input for provider-side analysis. QR inspection runs locally, using native `BarcodeDetector` when available and a bundled decoder otherwise. It displays decoded content as plain text and never opens an encoded destination.
4. Keep **Allow Gemini AI analysis** unchecked for on-device rules. Check it only after reading the disclosure to send the submitted text and any attached screenshot to Google Gemini.
5. Inspect the risk estimate, clickable evidence phrases, evidence-to-action investigation sequence, radar, and safety recommendations. Explanations and recommendations are available in English, Hindi, and Kannada; evidence phrases remain in their submitted language and render as plain text.
6. Use the light/dark theme switch, optional browser speech, or the dedicated Rescue Center. Recovery guidance includes Indian cybercrime resources at [cybercrime.gov.in](https://cybercrime.gov.in) and the financial cyber fraud helpline **1930**.
7. Downloadable reports redact likely emails, Indian phone numbers, credential strings, and long number sequences before generation.

## Platform sections

- **Simulation Lab:** six fictional, non-operational scenarios with feedback and a score derived from the user's choices. Progress is in memory only.
- **Scam Encyclopedia:** twelve original, searchable guides with warning signs, fictional examples, prevention steps, recovery advice, and official reporting information.
- **Link Microscope:** parses URL components locally, masks sensitive-looking query values in the display, and explains structural clues. It does not open or fetch the address or check reputation.
- **Safety Assessment:** a deterministic, self-reported educational score and improvement checklist. Answers are not saved.
- **AI Safety Assistant:** local educational fallback by default. A separate consent checkbox sends only the question to the existing server-side Gemini endpoint. Sensitive-looking input and obvious harmful requests are blocked locally and by the API.
- **Rescue Center:** incident-specific guidance and an in-memory recovery checklist, including account compromise and financial fraud.
- **History and Settings:** history starts disabled. If enabled, only a date, bounded score, fixed category, classification, and `rules`/`hybrid` source are stored in browser local storage. Raw content, screenshots, full URLs, personal identifiers, and assistant conversations are not stored. Individual and clear-all deletion controls are available.
- **Privacy:** describes actual local, server, and external-AI processing boundaries.

Text input is limited to 12,000 characters; screenshots are limited to 3 MB. Do not enter passwords, OTPs, banking credentials, or other sensitive information. Browser local storage may be unavailable or cleared by the user; history is not synced between devices.

## Privacy protections and known limitations

- Text analysis, URL parsing, and QR decoding run locally unless the relevant Gemini consent control is enabled. Consent is per scan or assistant question, not remembered as blanket consent.
- Optional AI requests send the entered content and, for screenshot scans, the attached image to Google Gemini. Review the provider's current data-handling terms before enabling this.
- Investigation history starts disabled and stores only a date, bounded score, fixed category, classification, and analysis source. It does not store raw input, screenshots, full URLs, personal identifiers, or assistant conversations.
- API credentials must remain server-side. The endpoint applies request validation, payload limits, and a per-instance rate limit; serverless instances do not share that in-memory limit.
- Screenshot evidence needs manually entered text for local analysis and quote-grounded highlighting. Image input is available only through consented Gemini processing; there is no offline OCR.
- URL checks are structural observations only. They do not verify a domain, sender, live page, reputation, blacklist, or safety. A clean result is not proof that content is safe.
- PDF redaction uses patterns and can miss sensitive data. Review reports before sharing. Browser storage and speech-synthesis behavior vary by device.
- Local rule coverage is deliberately limited. Provider-generated guidance can be incomplete or incorrect; independently verify important decisions. Recovery guidance is informational, not legal, banking, or emergency advice.

## Verification

```powershell
npm test
npm run lint
npm run build
```

Automated tests cover benign and suspicious messages, malformed/shortened URLs, supplied email header mismatch, multi-message input, score bounds, consent and API validation, missing Gemini credentials, oversized payloads, prompt-injection evidence grounding, categorized provider failures, assistant safety/validation, local URL parsing and query masking, encyclopedia content shape, fictional simulation scenarios, report redaction, and PDF generation. Tests do not contact Gemini.

## Deploy to Vercel

1. Import this project into Vercel with the Vite framework preset. The root `api/` directory provides the serverless function at `/api/analyze`; direct SPA paths use the rewrite in `vercel.json`.
2. Add `GEMINI_API_KEY` as a server-side environment variable. Optionally add `GEMINI_MODEL`.
3. Deploy. `vercel.json` configures the analysis function's execution limit and rewrites direct client-side routes to the Vite SPA entry point.
4. Confirm the site works with AI consent unchecked, then test with explicit consent and a non-sensitive sample. If Gemini is unavailable or unconfigured, the browser keeps the rules-based result and explains the fallback.

Never commit `.env.local`, API credentials, or raw investigation content. No deployment is performed by this project setup.
