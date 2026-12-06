import { PageIntro } from './PageChrome.jsx'

export default function PrivacyPage() {
  return (
    <div className="page-content privacy-policy">
      <PageIntro eyebrow="PLAIN-LANGUAGE DATA HANDLING" title="Privacy at TRUSTLENS" description="This page describes the behavior implemented in the application. It is not a substitute for the privacy terms of third-party providers." />
      <article className="policy-content">
        <section><h2>What is processed locally</h2><p>Text rules, URL structure inspection, QR decoding, assessment answers, simulation choices, speech synthesis, and PDF creation run in your browser. TRUSTLENS does not automatically open or fetch suspicious URLs or QR destinations.</p></section>
        <section><h2>Optional external AI</h2><p>If you explicitly enable consent for a specific scan or assistant question, the submitted content is sent to Google Gemini through the serverless analysis endpoint for that request. Without consent, the local rules-based scanner and educational assistant remain available. Provider processing is governed by Google’s applicable terms and privacy practices; do not send secrets or sensitive personal information.</p></section>
        <section><h2>What the application stores</h2><p>Raw messages, screenshots, complete URLs, and assistant conversations are not written to local investigation history. If sanitized history is enabled, this browser stores a date, an estimated score, a safe category, a broad risk classification, and whether the result used local rules or hybrid analysis. History starts disabled and can be individually deleted, cleared, or disabled in Settings.</p><p>Theme, language, voice, and history preferences are stored in this browser when local storage is available. The safety assessment and simulation lab answers are not persisted.</p></section>
        <section><h2>Reports and screenshots</h2><p>Investigation reports are generated in your browser. The report helper redacts likely email addresses, phone numbers, long digit sequences, and credential-like values before writing evidence text. Redaction is pattern-based and cannot guarantee that every sensitive value is removed; review a report before sharing it. Images stay on-device unless you explicitly consent to an AI scan that includes the image.</p></section>
        <section><h2>Server and deployment boundary</h2><p>The Gemini API key is configured only as a server-side environment variable. The application does not intentionally log raw submitted content. Hosting providers and the AI provider may process request metadata under their own operational terms; configure deployment and provider settings to meet your organization’s privacy requirements.</p></section>
        <section><h2>Uncertainty</h2><p>Risk scores and indicators are estimates based on supplied content. They do not prove that a sender, site, or offer is safe or fraudulent, and TRUSTLENS does not provide live reputation, blacklist, ownership, or domain-age verification.</p></section>
      </article>
    </div>
  )
}
