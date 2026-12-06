import { ArrowDown, ArrowRight, Eye, Fingerprint, LockKeyhole, ScanLine, ShieldCheck, Siren, Sparkles } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { investigationExamples } from '../data/examples.js'
import { ActionLink } from './PageChrome.jsx'

const demoExamples = [
  investigationExamples[0],
  investigationExamples[1],
  investigationExamples[3],
]

const categories = ['Banking & OTP', 'Fake jobs', 'UPI payments', 'Shopping offers', 'Impersonation', 'Suspicious links']

export default function HomePage({ navigate, onStartExample }) {
  const reducedMotion = useReducedMotion()
  return (
    <div className="home-page">
      <section className="home-hero">
        <motion.div className="home-hero-copy" initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.45 }}>
          <p className="eyebrow"><span className="eyebrow-line" /> A CALMER WAY TO CHECK</p>
          <h1>Pause the pressure.<br /><span>See what matters.</span></h1>
          <p className="home-lede">Understand suspicious messages through evidence, not guesswork. Get practical next steps without opening the link or surrendering your privacy.</p>
          <div className="home-hero-actions">
            <ActionLink to="/investigate" navigate={navigate}>Start investigation</ActionLink>
            <ActionLink to="/simulation" navigate={navigate} variant="quiet">Explore Simulation Lab</ActionLink>
          </div>
          <div className="home-privacy-note"><LockKeyhole size={15} /> Local checks work without sending your content to an AI service.</div>
        </motion.div>
        <div className="protection-visual" aria-label="Illustration of evidence passing through a protective signal lens">
          <div className="visual-orbit orbit-outer" /><div className="visual-orbit orbit-inner" />
          <div className="visual-scanline" />
          <div className="visual-core"><ShieldCheck size={44} strokeWidth={1.35} /></div>
          <span className="visual-node visual-node-one"><Eye size={16} /> SIGNAL</span>
          <span className="visual-node visual-node-two"><Sparkles size={16} /> CONTEXT</span>
          <span className="visual-node visual-node-three"><LockKeyhole size={16} /> SAFETY</span>
          <span className="visual-caption">TRUSTLENS / INVESTIGATION 01</span>
        </div>
      </section>

      <section className="home-intro section-block">
        <div className="section-kicker">A TOOL FOR THE MOMENT BEFORE YOU ACT</div>
        <div className="home-intro-grid">
          <h2>More than a warning.<br /><span>A reason to pause.</span></h2>
          <p>TRUSTLENS examines the content you provide, connects observed phrases to possible manipulation techniques, and suggests safer choices. A risk estimate is a guide for attention—not a verdict about a person, website, or message.</p>
        </div>
      </section>

      <section className="detect-row section-block" aria-label="How TRUSTLENS helps">
        <article className="detect-item">
          <span className="feature-icon"><ScanLine size={20} /></span><span className="feature-step">01 / DETECT</span>
          <h3>Notice the signals</h3><p>Check messages, supplied email details, screenshots, QR content, and URL structure using local rules.</p>
        </article>
        <article className="detect-item">
          <span className="feature-icon"><Fingerprint size={20} /></span><span className="feature-step">02 / EXPLAIN</span>
          <h3>Trace the evidence</h3><p>Select highlighted phrases and follow their connection to a warning, possible consequence, and protective action.</p>
        </article>
        <article className="detect-item">
          <span className="feature-icon"><ShieldCheck size={20} /></span><span className="feature-step">03 / PREVENT</span>
          <h3>Choose a safer next step</h3><p>Get practical guidance, recovery resources, and multilingual explanations without a false promise of certainty.</p>
        </article>
      </section>

      <section className="demo-section section-block">
        <div className="section-heading-row">
          <div><p className="eyebrow">TRY A FICTIONAL EXAMPLE</p><h2>See the investigation in action</h2></div>
          <ActionLink to="/investigate" navigate={navigate} variant="quiet">Open Investigation Center</ActionLink>
        </div>
        <div className="demo-showcase">
          {demoExamples.map((example, index) => (
            <button type="button" className={`demo-showcase-item ${index === 2 ? 'demo-benign' : ''}`} key={example.name} onClick={() => onStartExample(example)}>
              <span className="demo-number">0{index + 1}</span><span className="demo-example-name">{example.name}</span>
              <span className="demo-example-text">{example.text}</span><span className="demo-open">Investigate <ArrowRight size={15} /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="how-section section-block">
        <div className="section-heading-row"><div><p className="eyebrow">HOW IT WORKS</p><h2>Evidence first. Safer choices next.</h2></div></div>
        <ol className="how-steps">
          <li><span>01</span><div><h3>Share only what you choose</h3><p>Paste text or inspect a supplied image. No suspicious destination is automatically opened.</p></div></li>
          <li><span>02</span><div><h3>Review the explanation</h3><p>Local indicators form the baseline. Optional Gemini analysis requires explicit, per-investigation consent.</p></div></li>
          <li><span>03</span><div><h3>Decide independently</h3><p>Check important requests through an official channel you find yourself. The tool cannot verify identity or live reputation.</p></div></li>
        </ol>
      </section>

      <section className="category-section section-block">
        <div><p className="eyebrow">AWARENESS, NOT CERTAINTY</p><h2>Common situations worth a pause</h2><p>These are learning topics, not a claim that every message in a category is fraudulent.</p></div>
        <div className="category-list">{categories.map((category, index) => <span key={category}><i>0{index + 1}</i>{category}</span>)}</div>
      </section>

      <section className="privacy-section section-block">
        <div className="privacy-emblem"><LockKeyhole size={23} /></div>
        <div><p className="eyebrow">PRIVACY BY CHOICE</p><h2>Your content is not your training data.</h2><p>Local analysis runs in your browser. If you explicitly enable Gemini for a scan or assistant question, that content is sent to Google for processing. TRUSTLENS does not save raw investigations. Sanitized history is optional and stays in this browser.</p></div>
        <ActionLink to="/settings" navigate={navigate} variant="quiet">Review privacy settings</ActionLink>
      </section>

      <section className="faq-section section-block">
        <div className="section-heading-row"><div><p className="eyebrow">GOOD TO KNOW</p><h2>Frequently asked questions</h2></div></div>
        <div className="faq-list">
          <details><summary>Does a low score prove that a message is safe?<ArrowDown size={16} /></summary><p>No. The score is a heuristic estimate from the supplied information. It is not a verified probability, safety guarantee, or external reputation check.</p></details>
          <details><summary>Will TRUSTLENS open a link or QR destination?<ArrowDown size={16} /></summary><p>No. URLs are inspected as text, and QR contents are decoded locally. You choose whether to take any further action.</p></details>
          <details><summary>When is content sent to Gemini?<ArrowDown size={16} /></summary><p>Only after you enable the explicit consent control for that investigation or assistant question. Without consent, the local rules engine remains available.</p></details>
          <details><summary>What should I do if I have already sent money?<ArrowDown size={16} /></summary><p>Contact your bank or payment provider immediately, call India’s financial cyber fraud helpline 1930, and report at cybercrime.gov.in.</p></details>
        </div>
      </section>

      <section className="emergency-banner">
        <div className="emergency-icon"><Siren size={20} /></div><div><p className="eyebrow">IF MONEY HAS MOVED</p><h2>Act quickly. Use official channels.</h2><p>Call 1930 for financial cyber fraud and submit a report through the official national portal.</p></div>
        <div className="emergency-links"><a href="tel:1930">Call 1930</a><a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in <ArrowRight size={14} /></a></div>
      </section>
    </div>
  )
}
