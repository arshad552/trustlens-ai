# TRUSTLENS AI — Architecture and safety notes

## Request and analysis flow

```text
Investigation content
  ├─ Local rules: phrases, URL shape, category, bounded estimate, actions
  └─ Explicit per-investigation consent only
       └─ POST /api/analyze
            ├─ Local Vite adapter ─┐
            └─ Vercel function ────┴─> api/analyze.js
                                        └─ Gemini API (server-side key, 15-second timeout)
                                             └─ JSON schema + quoted-evidence validation
                                                  └─ Client merges only source-grounded indicators

Assistant question
  ├─ Local defensive guidance (default)
  └─ Explicit per-question consent, after local safety/privacy checks
       └─ POST /api/analyze (assistant mode)
            └─ Same server-only Gemini key, timeout, provider errors, and local fallback
```

The browser analyzer in `src/lib/analyze.js` is the always-available baseline. It detects credential requests, impersonation language, urgency, reward/advance-fee patterns, unusual payment instructions, emotional pressure, and selected URL warning signs. URL inspection uses the built-in URL parser only; no network request is made to a submitted address.

## Evidence and risk scoring

The score is derived from the accepted evidence list, not the model's free-form category or summary. For each distinct evidence category, only its strongest indicator contributes: local severity maps to severity × 7; category contributions are summed and capped at 98. Duplicate evidence within a category does not increase the score. Scores map to Low (0–25), Elevated (26–50), High (51–75), and Critical (76–98).

Gemini evidence must quote the submitted content, match a relevant category cue, and have severity of at least 2. AI-only evidence is capped at severity 3 and contributes 75% of the corresponding local weight. URL-warning evidence comes only from local structural checks; URL-only Gemini claims are discarded. Overlapping evidence in the same category, and exact-phrase overlap across categories, is deduplicated in favor of the local rule. An ordinary HTTPS URL is not itself a warning. Reserved namespaces such as `.invalid`, `.test`, `.localhost`, `.example`, and the reserved example domains are not treated as live-site warnings. None of these checks verifies domain ownership, safety, reputation, or website content.

The classification, category, summary, score, and recommended actions are recomputed from the final accepted evidence. When no evidence survives validation, the result is 0/100, Low, “No significant warning signs detected,” with no evidence highlights. The 36-case English/Hindi/Kannada regression corpus is a curated functional check, not a representative benchmark or a real-world accuracy estimate.

The API in `api/analyze.js` requires explicit consent, limits investigation text to 12,000 characters and images to 3 MB, accepts only PNG/JPEG/WebP screenshots, applies a per-instance request limit, and aborts provider requests after 15 seconds. Assistant mode separately validates consent, language, and a 1,500-character question limit; rejects obvious harmful requests and sensitive-looking content before contacting Gemini; and validates the structured answer. Gemini credentials are read only from `GEMINI_API_KEY`. Investigation evidence phrases must occur in the submitted text. The client also checks the quote before displaying AI evidence. Provider failures produce an explicit message and leave local analysis and educational guidance usable.

During local development, `vite.config.js` adapts same-origin `/api/analyze` requests to that same handler. It parses JSON with a 4.2 MiB request cap and loads `GEMINI_API_KEY` and optional `GEMINI_MODEL` from server-side environment files; neither value is exposed through Vite's client environment. Without a configured key, the endpoint responds with `503 configuration_error`, and the UI retains its rules-based result. Provider errors are categorized without logging keys, prompts, or raw provider messages. See the README for exact setup and endpoint test commands.

Screenshot analysis is optional, requires typed visible context for text highlighting, and sends the selected image to Gemini only after the same consent. QR decoding runs locally, preferring the browser's native `BarcodeDetector` and falling back to bundled `jsQR`; decoded values remain plain text and are never opened automatically. Conversation and email modes analyze only supplied text and headers. The supplied From/Reply-To comparison is a heuristic, not sender authentication. The Link Microscope parses URL structure locally and masks query values whose keys look sensitive; it does not fetch the URL or check reputation. The interface does not execute, render, or interpret submitted content as HTML or code.

## Privacy and limitations

- By default, the app does not persist investigations. Optional history starts disabled and stores only a date, bounded score, fixed safe category, classification, and analysis source; it excludes submitted text, screenshots, full URLs, personal identifiers, and assistant conversations. Settings and theme preferences are stored locally.
- Enabling Gemini sends the submitted content and optional screenshot to Google Gemini. Review the provider's current data handling terms before using this path with sensitive material.
- Downloaded reports include evidence phrases, not the full submitted message, and redact likely email addresses, Indian phone numbers, credential strings, and long digit sequences. Redaction is heuristic; inspect a report before sharing it.
- The rules are intentionally conservative and incomplete. No external reputation, domain age, blacklist, sender, or destination verification occurs.
- Text-to-speech uses browser speech synthesis and whichever supported voice is available; pronunciation quality varies by device.
- Rescue guidance is general information, not legal, banking, or emergency advice. For transferred funds in India, contact the bank and call 1930 promptly; report at [cybercrime.gov.in](https://cybercrime.gov.in).

## Components

- `src/SiteApp.jsx`, `src/site.css`: direct-path client routing, responsive grouped navigation, shared themes/preferences, privacy-safe local history, and the global footer.
- `src/App.jsx`, `src/App.css`, `src/index.css`: Investigation Center, clickable evidence highlights, interactive Threat DNA, derived risk radar, screenshot/QR and email/conversation inputs, multilingual guidance, browser speech, and PDF reports.
- `src/pages/`: homepage, simulation lab, 12-guide encyclopedia, local Link Microscope, safety assessment, AI assistant, Rescue Center, history, settings, and privacy policy.
- `src/data/articles.js`, `src/data/scenarios.js`: original educational articles and fictional simulation scenarios.
- `src/lib/url-inspection.js`: local URL parsing, structural observations, and sensitive query-value display masking.
- `src/lib/analyze.js`: deterministic analysis, score/classification, and evidence-gated AI merge.
- `src/lib/copy.js`: rule explanation, limitation, safety action, and rescue translations in English, Hindi, and Kannada.
- `src/lib/report.js`: redaction and PDF generation.
- `api/analyze.js`: consent-gated Gemini proxy for structured investigation and defensive assistant responses, with validation, safe errors, and timeout.
- `vite.config.js`: local development adapter for the serverless analysis handler.
- `tests/analyze.test.js`, `tests/api.test.js`, `tests/platform.test.js`: rules, server endpoint, URL microscope, article, and simulation checks.
- `vercel.json`: function limits and SPA fallback rewrites for direct route refreshes.

## Security assumptions

Vercel is expected to terminate HTTPS and provide `x-forwarded-for` for the function's per-instance rate limit. Serverless instances do not share that in-memory limit, so production deployments should add a shared rate limiter if higher abuse resistance is needed. The endpoint does not expose provider error bodies or log request contents. The client treats every submitted value and provider string as plain text.
