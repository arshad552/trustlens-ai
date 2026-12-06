import { Activity, ArrowDown, ArrowRight, Eye, Fingerprint, LockKeyhole, ScanLine, ShieldCheck, Siren, Sparkles } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { investigationExamples } from '../data/examples.js'
import { ActionLink } from './PageChrome.jsx'

const demoExamples = [
  investigationExamples[0],
  investigationExamples[1],
  investigationExamples[3],
]

const categories = ['Banking & OTP', 'Fake jobs', 'UPI payments', 'Shopping offers', 'Impersonation', 'Suspicious links']
const featureCards = [
  { title: 'Investigation Center', description: 'Examine supplied text, screenshots, and QR content.', icon: ScanLine, route: '/investigate', label: 'ANALYZE' },
  { title: 'Threat DNA', description: 'Trace observed evidence to its possible implications.', icon: Fingerprint, route: '/investigate', label: 'TRACE' },
  { title: 'Simulation Lab', description: 'Practice recognizing pressure tactics with fictional scenarios.', icon: Activity, route: '/simulation', label: 'PRACTICE' },
  { title: 'Rescue Center', description: 'Follow practical steps when an account or payment is at risk.', icon: Siren, route: '/rescue', label: 'RECOVER' },
  { title: 'AI Safety Assistant', description: 'Get cautious guidance, with a local fallback available.', icon: Sparkles, route: '/assistant', label: 'ASK' },
]
const revealVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.48, ease: 'easeOut' } },
}
const staggerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09 } },
}
const cardRevealVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: 'easeOut' } },
}

export default function HomePage({ navigate, onStartExample }) {
  const reducedMotion = useReducedMotion()
  const revealProps = reducedMotion ? {} : {
    initial: 'hidden',
    whileInView: 'visible',
    viewport: { once: true, amount: 0.14 },
    variants: revealVariants,
  }
  const updateParallax = (event) => {
    if (reducedMotion) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    event.currentTarget.style.setProperty('--parallax-x', `${x * 12}px`)
    event.currentTarget.style.setProperty('--parallax-y', `${y * 12}px`)
  }
  const resetParallax = (event) => {
    event.currentTarget.style.setProperty('--parallax-x', '0px')
    event.currentTarget.style.setProperty('--parallax-y', '0px')
  }
  return (
    <div className="home-page">
      <section className="home-hero">
        <motion.div className="home-hero-copy" initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.45 }}>
          <p className="eyebrow"><span className="eyebrow-line" /> A CALMER WAY TO CHECK</p>
          <h1>See the deception.<br /><span>Stay protected.</span></h1>
          <p className="home-lede">Understand suspicious messages through evidence, not guesswork. Get practical next steps without opening the link or surrendering your privacy.</p>
          <div className="home-hero-actions">
            <ActionLink to="/investigate" navigate={navigate}>Start investigation</ActionLink>
            <ActionLink to="/simulation" navigate={navigate} variant="quiet">Explore Simulation Lab</ActionLink>
          </div>
          <div className="home-privacy-note"><LockKeyhole size={15} /> Local checks work without sending your content to an AI service.</div>
        </motion.div>
        <div className="hero-visual" onPointerMove={updateParallax} onPointerLeave={resetParallax}>
          <span className="sr-only">Decorative illustration of a protected digital globe.</span>
          <div className="hero-globe" aria-hidden="true">
            <svg viewBox="0 0 360 360">
              <defs>
                <radialGradient id="globe-fill" cx="34%" cy="28%" r="76%">
                  <stop offset="0" stopColor="#205b80" stopOpacity=".72" />
                  <stop offset=".58" stopColor="#101a3c" stopOpacity=".82" />
                  <stop offset="1" stopColor="#080b1b" stopOpacity=".96" />
                </radialGradient>
                <linearGradient id="globe-grid" x1="0" x2="1">
                  <stop stopColor="#a78bfa" stopOpacity=".08" />
                  <stop offset=".5" stopColor="#66e6ff" stopOpacity=".72" />
                  <stop offset="1" stopColor="#a78bfa" stopOpacity=".08" />
                </linearGradient>
                <clipPath id="globe-clip"><circle cx="180" cy="180" r="152" /></clipPath>
              </defs>
              <circle cx="180" cy="180" r="152" fill="url(#globe-fill)" stroke="#6de6ff" strokeOpacity=".42" />
              <g clipPath="url(#globe-clip)" fill="none" stroke="url(#globe-grid)" strokeWidth="1">
                <ellipse cx="180" cy="180" rx="57" ry="152" />
                <ellipse cx="180" cy="180" rx="112" ry="152" />
                <ellipse cx="180" cy="180" rx="152" ry="49" />
                <ellipse cx="180" cy="180" rx="152" ry="101" />
                <path d="M24 180h312M41 112c83 33 195 33 278 0M41 248c83-33 195-33 278 0" />
              </g>
            </svg>
          </div>
          <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
          <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
          <div className="hero-shield" aria-hidden="true">
            <svg viewBox="0 0 200 220">
              <defs>
                <linearGradient id="shield-metal" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#d5fbff" />
                  <stop offset=".28" stopColor="#5dd8f5" />
                  <stop offset=".62" stopColor="#6974c9" />
                  <stop offset="1" stopColor="#d7bbff" />
                </linearGradient>
                <linearGradient id="shield-core" x1="0" y1="0" x2=".85" y2="1">
                  <stop stopColor="#142746" />
                  <stop offset="1" stopColor="#101027" />
                </linearGradient>
              </defs>
              <path d="M100 8 179 36v57c0 52-31 93-79 119C52 186 21 145 21 93V36L100 8Z" fill="url(#shield-metal)" />
              <path d="M100 23 164 46v47c0 42-24 77-64 101-40-24-64-59-64-101V46l64-23Z" fill="url(#shield-core)" stroke="#c7f7ff" strokeOpacity=".7" strokeWidth="1.5" />
              <path d="m66 105 23 23 47-49" fill="none" stroke="#a6f5ff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="11" />
              <path d="m66 105 23 23 47-49" fill="none" stroke="#e4fcff" strokeLinecap="round" strokeLinejoin="round" strokeOpacity=".75" strokeWidth="3" />
            </svg>
          </div>
          <button type="button" className="hero-float-card hero-float-left" onClick={() => navigate('/microscope')}><ScanLine size={15} /><span><b>LINK MICROSCOPE</b><small>STRUCTURE, NOT REPUTATION</small></span><ArrowRight size={14} /></button>
          <button type="button" className="hero-float-card hero-float-right" onClick={() => navigate('/encyclopedia')}><Eye size={15} /><span><b>THREAT AWARENESS</b><small>LEARN THE WARNING SIGNS</small></span><ArrowRight size={14} /></button>
          <span className="hero-visual-caption">ILLUSTRATIVE · NO LIVE THREAT DATA</span>
          <svg className="hero-particle-wave" viewBox="0 0 800 140" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 94c112-72 206 54 318-3s204-53 290-4 124 31 192-6" fill="none" />
            <path d="M0 112c112-56 206 39 318-3s204-42 290-4 124 24 192-6" fill="none" />
            {Array.from({ length: 28 }, (_, index) => {
              const x = 14 + index * 29
              const y = 96 + Math.sin(index * 0.54) * 24
              return <circle key={index} cx={x} cy={y} r={index % 4 === 0 ? 2 : 1.25} style={{ animationDelay: `${(index % 8) * -0.24}s` }} />
            })}
          </svg>
        </div>
      </section>

      <motion.section className="feature-deck section-block" {...(reducedMotion ? {} : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, amount: 0.14 },
        variants: staggerVariants,
      })}>
        <div className="section-heading-row"><div><p className="eyebrow">A SAFER DIGITAL TOOLKIT</p><h2>Explore the protection workflow</h2></div></div>
        <div className="feature-deck-grid">
          {featureCards.map(({ title, description, icon: Icon, route, label }) => (
            <motion.button type="button" className="feature-deck-card" key={title} onClick={() => navigate(route)} variants={reducedMotion ? undefined : cardRevealVariants}>
              <span className="feature-deck-top"><Icon size={20} /><span>{label}</span></span>
              <strong>{title}</strong><span className="feature-deck-description">{description}</span>
              <span className={`feature-deck-art feature-deck-art--${label.toLowerCase()}`} aria-hidden="true"><Icon size={30} /><i /><i /></span>
              <span className="feature-deck-link">Explore <ArrowRight size={14} /></span>
            </motion.button>
          ))}
        </div>
      </motion.section>

      <motion.section className="home-intro section-block" {...revealProps}>
        <div className="section-kicker">A TOOL FOR THE MOMENT BEFORE YOU ACT</div>
        <div className="home-intro-grid">
          <h2>More than a warning.<br /><span>A reason to pause.</span></h2>
          <p>TRUSTLENS examines the content you provide, connects observed phrases to possible manipulation techniques, and suggests safer choices. A risk estimate is a guide for attention—not a verdict about a person, website, or message.</p>
        </div>
      </motion.section>

      <motion.section className="detect-row section-block" aria-label="How TRUSTLENS helps" {...revealProps}>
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
      </motion.section>

      <motion.section className="demo-section section-block" {...revealProps}>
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
      </motion.section>

      <motion.section className="how-section section-block" {...revealProps}>
        <div className="section-heading-row"><div><p className="eyebrow">HOW IT WORKS</p><h2>Evidence first. Safer choices next.</h2></div></div>
        <ol className="how-steps">
          <li><span>01</span><div><h3>Share only what you choose</h3><p>Paste text or inspect a supplied image. No suspicious destination is automatically opened.</p></div></li>
          <li><span>02</span><div><h3>Review the explanation</h3><p>Local indicators form the baseline. Optional Gemini analysis requires explicit, per-investigation consent.</p></div></li>
          <li><span>03</span><div><h3>Decide independently</h3><p>Check important requests through an official channel you find yourself. The tool cannot verify identity or live reputation.</p></div></li>
        </ol>
      </motion.section>

      <motion.section className="category-section section-block" {...revealProps}>
        <div><p className="eyebrow">AWARENESS, NOT CERTAINTY</p><h2>Common situations worth a pause</h2><p>These are learning topics, not a claim that every message in a category is fraudulent.</p></div>
        <div className="category-list">{categories.map((category, index) => <span key={category}><i>0{index + 1}</i>{category}</span>)}</div>
      </motion.section>

      <motion.section className="privacy-section section-block" {...revealProps}>
        <div className="privacy-emblem"><LockKeyhole size={23} /></div>
        <div><p className="eyebrow">PRIVACY BY CHOICE</p><h2>Your content is not your training data.</h2><p>Local analysis runs in your browser. If you explicitly enable Gemini for a scan or assistant question, that content is sent to Google for processing. TRUSTLENS does not save raw investigations. Sanitized history is optional and stays in this browser.</p></div>
        <ActionLink to="/settings" navigate={navigate} variant="quiet">Review privacy settings</ActionLink>
      </motion.section>

      <motion.section className="faq-section section-block" {...revealProps}>
        <div className="section-heading-row"><div><p className="eyebrow">GOOD TO KNOW</p><h2>Frequently asked questions</h2></div></div>
        <div className="faq-list">
          <details><summary>Does a low score prove that a message is safe?<ArrowDown size={16} /></summary><p>No. The score is a heuristic estimate from the supplied information. It is not a verified probability, safety guarantee, or external reputation check.</p></details>
          <details><summary>Will TRUSTLENS open a link or QR destination?<ArrowDown size={16} /></summary><p>No. URLs are inspected as text, and QR contents are decoded locally. You choose whether to take any further action.</p></details>
          <details><summary>When is content sent to Gemini?<ArrowDown size={16} /></summary><p>Only after you enable the explicit consent control for that investigation or assistant question. Without consent, the local rules engine remains available.</p></details>
          <details><summary>What should I do if I have already sent money?<ArrowDown size={16} /></summary><p>Contact your bank or payment provider immediately, call India’s financial cyber fraud helpline 1930, and report at cybercrime.gov.in.</p></details>
        </div>
      </motion.section>

      <motion.section className="emergency-banner" {...revealProps}>
        <div className="emergency-icon"><Siren size={20} /></div><div><p className="eyebrow">IF MONEY HAS MOVED</p><h2>Act quickly. Use official channels.</h2><p>Call 1930 for financial cyber fraud and submit a report through the official national portal.</p></div>
        <div className="emergency-links"><a href="tel:1930">Call 1930</a><a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in <ArrowRight size={14} /></a></div>
      </motion.section>
    </div>
  )
}
