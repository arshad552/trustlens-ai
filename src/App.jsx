import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDownToLine,
  ArrowRight,
  AudioLines,
  BadgeAlert,
  Check,
  ChevronDown,
  CircleHelp,
  ExternalLink,
  FileImage,
  Fingerprint,
  Link2,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MessageSquareText,
  MessagesSquare,
  Moon,
  Network,
  QrCode,
  Radar,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react'
import { analyzeLocally, mergeAiAnalysis } from './lib/analyze.js'
import { investigationExamples } from './data/examples.js'
import {
  categoryCopy,
  evidenceCopy,
  labels,
  localizedLimitations,
  localizedSummary,
  rescueCopy,
  safetyCopy,
} from './lib/copy.js'
import { downloadReport } from './lib/report.js'
import './App.css'

const radarAxes = [
  { key: 'impersonation', label: 'Impersonation', categories: ['impersonation'], help: 'Authority or sender identity signals found in the supplied content.' },
  { key: 'financial-pressure', label: 'Money pressure', categories: ['financial-pressure'], help: 'Requests involving fees, rewards, payment destinations, or financial pressure.' },
  { key: 'credentials', label: 'Credentials', categories: ['credentials'], help: 'Requests for passwords, OTPs, PINs, or payment credentials.' },
  { key: 'url-warning', label: 'URL warning signs', categories: ['url-warning'], help: 'Visible URL characteristics only. No destination or reputation check is performed.' },
  { key: 'emotional-manipulation', label: 'Emotional pressure', categories: ['emotional-manipulation'], help: 'Fear, secrecy, or emotional pressure signals in the content.' },
  { key: 'urgency', label: 'Artificial urgency', categories: ['urgency'], help: 'Time pressure or threats that encourage rushed decisions.' },
]

const categoryColors = {
  credentials: '#ff6978',
  impersonation: '#ffb85c',
  urgency: '#ffb85c',
  'financial-pressure': '#ff6978',
  'emotional-manipulation': '#c49bff',
  'url-warning': '#4bd8ee',
  other: '#a8bbca',
}
const emptyEmailData = { from: '', replyTo: '', returnPath: '', headers: '' }

function getLocalizedEvidence(language, item) {
  const baseId = item?.id.replace(/-(?:hi|kn)$/, '')
  return evidenceCopy[language]?.[item?.id] || evidenceCopy[language]?.[baseId] || {}
}

function getRiskColor(score) {
  if (score >= 76) return 'red'
  if (score >= 51) return 'orange'
  if (score >= 26) return 'yellow'
  return 'green'
}

function HighlightedText({ text, indicators, selectedId, onSelect }) {
  const segments = useMemo(() => {
    const matches = indicators
      .map((item) => {
        const index = text.toLocaleLowerCase().indexOf(item.phrase.toLocaleLowerCase())
        return index < 0 ? null : { start: index, end: index + item.phrase.length, item }
      })
      .filter(Boolean)
    const boundaries = [...new Set([0, text.length, ...matches.flatMap(({ start, end }) => [start, end])])].sort((a, b) => a - b)
    const result = []
    for (let index = 0; index < boundaries.length - 1; index += 1) {
      const start = boundaries[index]
      const end = boundaries[index + 1]
      const evidence = matches
        .filter((match) => match.start <= start && match.end >= end)
        .map((match) => match.item)
      result.push({ text: text.slice(start, end), evidence })
    }
    return result
  }, [indicators, text])

  return (
    <p className="evidence-source">
      {segments.map((segment, index) => {
        const selected = segment.evidence.find((item) => item.id === selectedId) || segment.evidence[0]
        return selected ? (
          <button
            key={`mark-${index}`}
            className={`phrase-mark ${segment.evidence.some((item) => item.id === selectedId) ? 'is-selected' : ''}`}
            type="button"
            onClick={() => onSelect(selected.id)}
            aria-label={`Inspect evidence: ${segment.evidence.map((item) => item.phrase).join(' / ')}`}
          >{segment.text}</button>
        ) : <span key={`text-${index}`}>{segment.text}</span>
      })}
    </p>
  )
}

function EvidenceRelationship({ evidence, action, onSelect }) {
  const [selectedNode, setSelectedNode] = useState('evidence')
  if (!evidence) {
    return (
      <div className="relationship-empty">
        <ShieldCheck size={18} />
        <span>No evidence → manipulation → consequence chain was identified in the supplied text.</span>
      </div>
    )
  }

  const steps = [
    { label: 'OBSERVED PHRASE', value: evidence.phrase, kind: 'evidence' },
    { label: 'WARNING INDICATOR', value: evidence.explanation, kind: 'indicator' },
    { label: 'MANIPULATION TECHNIQUE', value: evidence.technique, kind: 'technique' },
    { label: 'POTENTIAL CONSEQUENCE', value: evidence.consequence, kind: 'consequence' },
    { label: 'PROTECTIVE ACTION', value: action, kind: 'action' },
  ]
  const selected = steps.find((step) => step.kind === selectedNode) || steps[0]

  return (
    <div className="threat-dna">
      <svg className="threat-dna-connectors" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M100 40 H900" />
        {[100, 300, 500, 700, 900].map((x) => <circle key={x} cx={x} cy="40" r="5" />)}
      </svg>
      <ol className="threat-dna-nodes" aria-label="Evidence investigation sequence">
        {steps.map((step, index) => (
          <li key={step.kind}>
            <button type="button" className={`threat-dna-node ${selectedNode === step.kind ? 'selected' : ''}`} onClick={() => { setSelectedNode(step.kind); onSelect(evidence.id) }} aria-pressed={selectedNode === step.kind}>
              <span className="relationship-step">0{index + 1}</span>
              <span className="relationship-label">{step.label}</span>
              <span className="relationship-value">{step.kind === 'evidence' ? `“${step.value}”` : step.value || 'Verify independently before responding.'}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="threat-dna-inspector" aria-live="polite"><span>{selected.label}</span><p>{selected.value || 'Verify independently before responding.'}</p></div>
    </div>
  )
}

function RiskRadar({ indicators, selectedId, onSelect }) {
  const centerX = 160
  const centerY = 145
  const maxRadius = 88
  const angleFor = (index) => (-Math.PI / 2) + (index * Math.PI * 2) / radarAxes.length
  const pointFor = (index, value) => {
    const radius = maxRadius * value / 100
    return `${centerX + Math.cos(angleFor(index)) * radius},${centerY + Math.sin(angleFor(index)) * radius}`
  }
  const axisValue = (axis) => {
    const strongest = indicators
      .filter((indicator) => axis.categories.includes(indicator.category))
      .reduce((max, indicator) => Math.max(max, indicator.severity * 20), 0)
    return Math.min(strongest, 100)
  }
  const plot = radarAxes.map((axis, index) => pointFor(index, axisValue(axis))).join(' ')

  return (
    <div className="radar-wrap">
      <svg className="radar-svg" viewBox="0 0 320 290" role="img" aria-label="Risk indicators by evidence category">
        {[20, 40, 60, 80, 100].map((level) => (
          <polygon
            key={level}
            points={radarAxes.map((_, index) => pointFor(index, level)).join(' ')}
            className="radar-grid"
          />
        ))}
        {radarAxes.map((axis, index) => {
          const endX = centerX + Math.cos(angleFor(index)) * maxRadius
          const endY = centerY + Math.sin(angleFor(index)) * maxRadius
          const labelX = centerX + Math.cos(angleFor(index)) * (maxRadius + 31)
          const labelY = centerY + Math.sin(angleFor(index)) * (maxRadius + 31)
          return (
            <g key={axis.key}>
              <title>{axis.help}</title>
              <line x1={centerX} y1={centerY} x2={endX} y2={endY} className="radar-axis" />
              <text x={labelX} y={labelY} className="radar-label" textAnchor="middle" dominantBaseline="middle">{axis.label}</text>
            </g>
          )
        })}
        <g className="radar-sweep" aria-hidden="true">
          <line x1={centerX} y1={centerY} x2={centerX} y2={centerY - maxRadius} />
        </g>
        <polygon points={plot} className="radar-shape" />
        {radarAxes.map((axis, index) => {
          const value = axisValue(axis)
          return value ? (
            <circle key={axis.key} cx={pointFor(index, value).split(',')[0]} cy={pointFor(index, value).split(',')[1]} r="3.5" className="radar-dot" />
          ) : null
        })}
      </svg>
      <div className="radar-legend">
        {radarAxes.map((axis) => {
          const value = axisValue(axis)
          const matched = indicators.find((indicator) => axis.categories.includes(indicator.category))
          return (
            <button
              type="button"
              key={axis.key}
              className={`radar-key ${matched?.id === selectedId ? 'active' : ''}`}
              title={axis.help}
              aria-label={`${axis.label}: ${value}. ${axis.help}`}
              onClick={() => matched && onSelect(matched.id)}
              disabled={!matched}
            >
              <i style={{ backgroundColor: matched ? categoryColors[matched.category] : undefined }} />
              <span>{axis.label}</span><b>{value}</b>
            </button>
          )
        })}
      </div>
      <p className="radar-caption">Indicator strength from detected evidence — not a probability.</p>
    </div>
  )
}

function RescueDialog({ language, onClose }) {
  const copy = rescueCopy[language]
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const closeHandler = useRef(onClose)

  useEffect(() => {
    closeHandler.current = onClose
  }, [onClose])

  useEffect(() => {
    const previousFocus = document.activeElement
    closeRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeHandler.current()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = [...dialogRef.current.querySelectorAll('button:not([disabled]), a[href], summary')]
        .filter((element) => element.getClientRects().length)
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [])

  return (
    <AnimatePresence>
      <motion.div
        className="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      >
        <motion.section
          className="rescue-dialog"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="rescue-title"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
        >
          <header className="rescue-head">
            <div className="rescue-icon"><Siren size={20} /></div>
            <div><p className="eyebrow">PERSONAL SAFETY CHECKLIST</p><h2 id="rescue-title">{copy.title}</h2></div>
            <button ref={closeRef} className="icon-button close-button" type="button" onClick={onClose} aria-label={copy.close}><X size={19} /></button>
          </header>
          <p className="rescue-intro">{copy.intro}</p>
          <div className="rescue-alert"><ShieldAlert size={18} /><span>{copy.urgent}</span></div>
          <div className="rescue-steps">
            {copy.steps.map(([title, steps], index) => (
              <details className="rescue-step" key={title} open={index === 0}>
                <summary><span className="step-number">0{index + 1}</span>{title}<ChevronDown size={16} /></summary>
                <ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>
              </details>
            ))}
          </div>
          <div className="official-resources">
            <p>{copy.official}</p>
            <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in <ExternalLink size={14} /></a>
            <a href="tel:1930">1930 <span>Financial cyber fraud helpline</span></a>
          </div>
          <p className="rescue-disclaimer">TRUSTLENS is not an emergency service. Contact your bank and local authorities directly when needed.</p>
        </motion.section>
      </motion.div>
    </AnimatePresence>
  )
}

export function InvestigationCenter({
  embedded = false,
  theme: preferredTheme,
  setTheme: preferredSetTheme,
  language: preferredLanguage,
  setLanguage: preferredSetLanguage,
  voiceEnabled = true,
  onHistorySave,
  initialExample,
}) {
  const [mode, setMode] = useState(() => initialExample?.kind || 'message')
  const [content, setContent] = useState(() => initialExample?.text || '')
  const [emailData, setEmailData] = useState(() => initialExample?.emailData || emptyEmailData)
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [qrCodes, setQrCodes] = useState([])
  const [imageError, setImageError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [qrNotice, setQrNotice] = useState('')
  const [consent, setConsent] = useState(false)
  const [localLanguage, setLocalLanguage] = useState('en')
  const [localTheme, setLocalTheme] = useState('dark')
  const [result, setResult] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [rescueOpen, setRescueOpen] = useState(false)
  const language = preferredLanguage ?? localLanguage
  const setLanguage = preferredSetLanguage ?? setLocalLanguage
  const theme = preferredTheme ?? localTheme
  const setTheme = preferredSetTheme ?? setLocalTheme
  const fileInput = useRef(null)
  const imagePreviewRef = useRef('')
  const reducedMotion = useReducedMotion()
  const t = labels[language]
  const activeEvidence = result?.indicators.find((item) => item.id === selectedId) ?? result?.indicators[0]
  const displayedEvidence = activeEvidence
    ? { ...activeEvidence, ...getLocalizedEvidence(language, activeEvidence) }
    : null
  const displayedCategory = categoryCopy[language]?.[result?.category] || result?.category
  const displayedSummary = language !== 'en'
    ? localizedSummary[language][result.indicators.length ? 'flagged' : 'clear']
    : result?.summary
  const displayedLimitations = localizedLimitations[language] || result?.limitations
  const riskColor = result ? getRiskColor(result.riskScore) : 'green'

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => () => {
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current)
  }, [])

  const chooseExample = (example) => {
    setMode(example.kind)
    setContent(example.text)
    setEmailData(example.emailData || { ...emptyEmailData })
    clearImage()
    setQrCodes([])
    setError('')
    setNotice('')
  }

  const clearImage = () => {
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current)
    imagePreviewRef.current = ''
    setImagePreview('')
    setImage(null)
    setQrCodes([])
    setQrNotice('')
    if (fileInput.current) fileInput.current.value = ''
  }

  const acceptImage = (file) => {
    setImageError('')
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setImageError('Choose a PNG, JPEG, or WebP screenshot.')
      return
    }
    if (file.size > 3 * 1024 * 1024) {
      setImageError('Screenshots must be 3 MB or smaller.')
      return
    }
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current)
    imagePreviewRef.current = URL.createObjectURL(file)
    setImagePreview(imagePreviewRef.current)
    setImage(file)
    setQrCodes([])
    setQrNotice('')
  }

  const chooseImage = (event) => {
    acceptImage(event.target.files?.[0])
    event.target.value = ''
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    setMode('screenshot')
    acceptImage(event.dataTransfer.files?.[0])
  }

  const inspectQrCodes = async () => {
    if (!image) {
      setImageError('Choose a screenshot before reading a QR code.')
      return
    }
    let bitmap
    try {
      bitmap = await createImageBitmap(image)
      if (bitmap.width * bitmap.height > 16_000_000) {
        setQrNotice('This image is too large to inspect for QR codes safely.')
        return
      }
      let allValues
      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
        const detected = await detector.detect(bitmap)
        allValues = detected.map(({ rawValue }) => rawValue).filter(Boolean)
      } else {
        const canvas = document.createElement('canvas')
        canvas.width = bitmap.width
        canvas.height = bitmap.height
        const context = canvas.getContext('2d', { willReadFrequently: true })
        if (!context) throw new Error('canvas_unavailable')
        context.drawImage(bitmap, 0, 0)
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
        const { default: jsQR } = await import('jsqr')
        const detected = jsQR(pixels.data, pixels.width, pixels.height, { inversionAttempts: 'attemptBoth' })
        allValues = detected ? [detected.data] : []
      }
      allValues = [...new Set(allValues)]
      const values = allValues.filter((value) => value.length <= 12000).slice(0, 5)
      setQrCodes(values)
      setQrNotice(values.length
        ? 'QR content was decoded on this device. No encoded destination was opened.'
        : allValues.length
          ? 'QR content exceeds the 12,000-character analysis limit and was not loaded.'
          : 'No readable QR code was found in this screenshot.')
    } catch {
      setQrNotice('QR reading failed for this image. The screenshot was not sent or stored.')
    } finally {
      bitmap?.close()
    }
  }

  const loadDecodedQr = (value) => {
    setContent(value)
    setMode('url')
    clearImage()
    setQrCodes([])
    setError('')
    setQrNotice('Decoded QR content is plain text. Review it before analysis; TRUSTLENS will not open it.')
  }

  const runAnalysis = async (event) => {
    event.preventDefault()
    const bodyText = content.trim()
    const emailHeaders = mode === 'email'
      ? [
          emailData.from.trim() && `From: ${emailData.from.trim()}`,
          emailData.replyTo.trim() && `Reply-To: ${emailData.replyTo.trim()}`,
          emailData.returnPath.trim() && `Return-Path: ${emailData.returnPath.trim()}`,
          emailData.headers.trim(),
        ].filter(Boolean)
      : []
    const submittedText = mode === 'email'
      ? [...emailHeaders, bodyText && `Body:\n${bodyText}`].filter(Boolean).join('\n')
      : bodyText
    if (!submittedText) {
      setError(mode === 'screenshot' ? 'Add the visible message text to ground evidence highlights.' : 'Enter a message or URL to investigate.')
      return
    }
    if (submittedText.length > 12000) {
      setError('The maximum input size is 12,000 characters.')
      return
    }
    if (mode === 'screenshot' && !image) {
      setError('Choose a screenshot before starting the investigation.')
      return
    }
    setError('')
    setNotice('')
    setQrNotice('')
    setSelectedId(null)
    const local = {
      ...analyzeLocally(submittedText),
      sourceContent: submittedText,
      inputMode: mode,
      messageCount: mode === 'conversation' ? bodyText.split(/\r?\n/).filter((line) => line.trim()).length : null,
    }
    setResult(local)
    setIsAnalyzing(true)
    if (!consent) {
      setIsAnalyzing(false)
      onHistorySave?.(local)
      return
    }

    try {
      const body = { content: submittedText, consent: true, language }
      if (image) {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onerror = () => reject(new Error('Could not read the selected screenshot.'))
          reader.onload = () => resolve(reader.result)
          reader.readAsDataURL(image)
        })
        body.image = { mimeType: image.type, data: String(dataUrl).split(',')[1] }
      }
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('The AI endpoint is unavailable in this environment.')
      }
      if (!response.ok) {
        const failure = await response.json().catch(() => null)
        throw new Error(failure?.message || 'Gemini is unavailable.')
      }
      const ai = await response.json()
      const merged = mergeAiAnalysis(local, ai, submittedText)
      setResult(merged)
      onHistorySave?.(merged)
      setNotice('Hybrid analysis complete. AI evidence must quote a relevant signal; unsupported URL-only claims and overlapping evidence are excluded.')
    } catch (requestError) {
      setNotice(`${requestError.message} Showing local rules-based results; your scan still works offline.`)
      onHistorySave?.(local)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const speakActions = () => {
    if (!voiceEnabled) {
      setNotice('Voice explanations are disabled in Settings.')
      return
    }
    if (!('speechSynthesis' in window)) {
      setNotice('Text-to-speech is not supported by this browser.')
      return
    }
    const actions = result.recommendedActions.map((id) => safetyCopy[language][id] || safetyCopy.en[id]).join(' ')
    const explanation = displayedEvidence
      ? `${displayedEvidence.phrase}. ${displayedEvidence.explanation}. `
      : ''
    const utterance = new SpeechSynthesisUtterance(`${explanation}${actions}`)
    utterance.lang = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' }[language]
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase() === utterance.lang.toLowerCase())
    if (voice) utterance.voice = voice
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }

  const clearInvestigation = () => {
    setContent('')
    setEmailData({ ...emptyEmailData })
    clearImage()
    setQrCodes([])
    setResult(null)
    setError('')
    setNotice('')
    setQrNotice('')
    setSelectedId(null)
  }
  const emailFieldLength = Object.values(emailData).reduce((total, value) => total + value.length, 0)
  const inputLength = content.length + (mode === 'email' ? emailFieldLength : 0)
  const MainElement = embedded ? 'div' : 'main'

  return (
    <div className={`app-shell investigation-app-shell ${embedded ? 'is-embedded' : ''}`}>
      {!embedded && <header className="topbar">
        <a className="brand-lockup" href="#top" aria-label="TRUSTLENS AI home">
          <span className="brand-mark"><ScanLine size={21} strokeWidth={1.8} /></span>
          <span className="brand-name">TRUSTLENS<span>AI</span><small>SAFETY INTELLIGENCE</small></span>
        </a>
        <div className="topbar-right">
          <span className="system-status"><LockKeyhole size={14} /> PRIVATE SESSION</span>
          <button type="button" className="rescue-nav" onClick={() => setRescueOpen(true)}><Siren size={15} />{t.rescue}</button>
          <button
            type="button"
            className="theme-toggle"
            aria-label={theme === 'dark' ? t.lightTheme : t.darkTheme}
            aria-pressed={theme === 'light'}
            onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
          >{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
          <label className="language-picker">
            <span className="sr-only">{t.language}</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t.language}>
              <option value="en">EN</option><option value="hi">हिंदी</option><option value="kn">ಕನ್ನಡ</option>
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </label>
        </div>
      </header>}

      <MainElement id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> DIGITAL THREAT INVESTIGATION</p>
            <h1>See the deception. <span>Understand the risk.</span></h1>
            <p className="hero-tagline">Act safely.</p>
            <p className="hero-description">Inspect suspicious messages. See evidence and safer next steps.</p>
          </div>
          <div className="hero-signal" aria-hidden="true">
            <div className="signal-ring ring-one" /><div className="signal-ring ring-two" /><div className="signal-ring ring-three" />
            <div className="signal-core"><Fingerprint size={32} strokeWidth={1.2} /></div>
            <span className="signal-coordinate">13° 04′ N<br />77° 35′ E</span>
            <span className="signal-label">SIGNAL / 01</span>
          </div>
        </section>

        <div className="workspace-grid">
          <section
            className={`scanner-panel panel ${isDragging ? 'is-dragging' : ''} ${isAnalyzing ? 'is-scanning' : ''}`}
            aria-busy={isAnalyzing}
            onDragOver={(event) => {
              event.preventDefault()
              if (event.dataTransfer.types.includes('Files')) setIsDragging(true)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false)
            }}
            onDrop={handleDrop}
          >
            <div className="panel-heading">
              <div><p className="eyebrow">INVESTIGATION DESK</p><h2>What would you like to check?</h2></div>
              <span className="secure-tag"><LockKeyhole size={14} /> PRIVATE BY DEFAULT</span>
            </div>
            <div className="mode-tabs" role="tablist" aria-label="Input type">
              {[
                ['message', MessageSquareText, t.text],
                ['url', Link2, t.url],
                ['screenshot', FileImage, t.screenshot],
                ['conversation', MessagesSquare, t.conversation],
                ['email', Mail, t.email],
              ].map(([value, Icon, label]) => (
                <button key={value} type="button" role="tab" aria-selected={mode === value} className={mode === value ? 'active' : ''} onClick={() => {
                  if (mode === 'screenshot' && value !== 'screenshot') clearImage()
                  setMode(value)
                  setError('')
                }}>
                  <Icon size={16} />{label}
                </button>
              ))}
            </div>
            {mode === 'screenshot' && (
              <div className="upload-zone">
                <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseImage} hidden />
                <div className="upload-zone-copy">
                  <span className="upload-icon"><Upload size={19} /></span>
                  <strong>{image ? image.name : t.dropScreenshot}</strong>
                  <small>{image ? `${(image.size / 1024).toFixed(0)} KB · image stays on this device unless Gemini consent is enabled` : 'PNG, JPEG or WebP · up to 3 MB'}</small>
                </div>
                <div className="upload-actions">
                  <button type="button" className="upload-button" onClick={() => fileInput.current?.click()}><Upload size={15} /> Browse files</button>
                  <button type="button" className="upload-button qr-button" disabled={!image} onClick={inspectQrCodes}><QrCode size={16} />{t.inspectQr}</button>
                  {image && <button className="clear-file" type="button" onClick={clearImage} aria-label="Remove screenshot"><X size={15} /></button>}
                </div>
                {image && imagePreview && <div className="upload-preview"><img src={imagePreview} alt="Local preview of uploaded screenshot" /><span>LOCAL PREVIEW</span></div>}
              </div>
            )}
            {imageError && <p className="inline-error" role="alert">{imageError}</p>}
            {mode === 'screenshot' && image && <p className="upload-note">Add visible message text below so evidence can be highlighted. Without Gemini consent, only typed text is analyzed; the image stays on this device.</p>}
            {qrCodes.length > 0 && (
              <div className="qr-results">
                <p><QrCode size={15} />{t.decodedQr}</p>
                {qrCodes.map((value, index) => (
                  <div className="qr-result" key={`${value}-${index}`}>
                    <code>{value}</code>
                    <button type="button" onClick={() => loadDecodedQr(value)}>{t.analyzeQr}<ArrowRight size={14} /></button>
                  </div>
                ))}
              </div>
            )}
            {qrNotice && <div className="notice-banner qr-notice" role="status"><BadgeAlert size={15} />{qrNotice}</div>}
            <form onSubmit={runAnalysis}>
              {mode === 'email' && (
                <fieldset className="email-fields">
                  <legend>Email sender &amp; supplied headers</legend>
                  {[
                    ['from', t.from],
                    ['replyTo', t.replyTo],
                    ['returnPath', t.returnPath],
                  ].map(([field, label]) => (
                    <label key={field} htmlFor={`email-${field}`}>
                      {label}
                      <input
                        id={`email-${field}`}
                        value={emailData[field]}
                        maxLength={320}
                        onChange={(event) => setEmailData((current) => ({ ...current, [field]: event.target.value }))}
                        placeholder={`${label} — use supplied message details only`}
                      />
                    </label>
                  ))}
                  <label htmlFor="email-headers">{t.rawHeaders}
                    <textarea
                      id="email-headers"
                      rows={2}
                      maxLength={4000}
                      value={emailData.headers}
                      onChange={(event) => setEmailData((current) => ({ ...current, headers: event.target.value }))}
                      placeholder="Paste headers you already have. TRUSTLENS does not retrieve email."
                    />
                  </label>
                  <p>Header comparison is a clue only. Sender authentication is not verified.</p>
                </fieldset>
              )}
              <label className="sr-only" htmlFor="scan-content">{mode === 'url' ? 'Website address' : mode === 'email' ? 'Email message body' : mode === 'conversation' ? 'Messages in conversation' : 'Suspicious message content'}</label>
              <textarea
                id="scan-content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={12000}
                placeholder={mode === 'url' ? t.urlPlaceholder : mode === 'conversation' ? t.conversationPlaceholder : mode === 'email' ? t.emailPlaceholder : t.messagePlaceholder}
                rows={mode === 'conversation' ? 5 : 4}
                aria-describedby="scan-help scan-error"
              />
              <div className="input-meta" id="scan-help">
                <span><LockKeyhole size={13} /> Raw content is not stored by TRUSTLENS</span>
                <span>{mode === 'conversation' ? `${content.split(/\r?\n/).filter((line) => line.trim()).length} messages · ` : ''}{inputLength.toLocaleString()} / 12,000</span>
              </div>
              <label className="consent-row">
                <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                <span className="consent-box"><Check size={12} /></span>
                <span><strong>Allow Gemini AI analysis</strong><small>Optional. If selected, this content is sent to Google Gemini for analysis. Without consent, analysis stays on this device.</small></span>
                <Sparkles size={16} className="consent-sparkle" />
              </label>
              {error && <p className="inline-error" id="scan-error" role="alert">{error}</p>}
              <button type="submit" className="analyze-button" disabled={isAnalyzing}>
                {isAnalyzing ? <><LoaderCircle size={17} className="spin" />{t.analyzing}</> : <><ScanLine size={17} />{t.analyze}<ArrowRight size={16} /></>}
              </button>
            </form>
            <div className="demo-area">
              <p>{t.demos}</p>
              <div className="demo-chips">{investigationExamples.map((example) => <button key={example.name} type="button" onClick={() => chooseExample(example)}>{example.name}</button>)}</div>
            </div>
          </section>

          <section className="results-column" aria-live="polite">
            {!result ? (
              <div className="empty-state panel">
                <div className="empty-orbit"><div><ShieldCheck size={28} /></div><i /><i /><i /></div>
                <p className="eyebrow">02 / INVESTIGATION</p>
                <h2>{t.noResult}</h2>
                <p>{t.noResultHint}</p>
                <div className="empty-proof"><span><Check size={13} /> Explainable indicators</span><span><Check size={13} /> No link visits</span></div>
              </div>
            ) : (
              <motion.div className="result-stack" initial={{ opacity: 0, y: reducedMotion ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.3 }}>
                <section className={`risk-summary panel risk-${riskColor}`}>
                  <div className="result-topline"><p className="eyebrow">02 / INVESTIGATION RESULT</p><button className="text-button" type="button" onClick={clearInvestigation}>New scan <ArrowRight size={13} /></button></div>
                  <div className="risk-main">
                    <div className="risk-gauge" style={{ '--risk': `${result.riskScore}%` }} aria-label={`Estimated risk ${result.riskScore} out of 100`}>
                      <div><strong>{result.riskScore}</strong><span>/ 100</span></div>
                    </div>
                    <div className="risk-verdict">
                      <span className={`risk-pill ${riskColor}`}><i />{result.classification} risk</span>
                      <h2>{displayedCategory}</h2>
                      <p>{displayedSummary}</p>
                    </div>
                  </div>
                  <div className="result-foot">
                    <span><span className="mini-spark"><Sparkles size={14} /></span>{result.source === 'rules' ? t.local : t.hybrid}</span>
                    <span><CircleHelp size={14} /> A risk estimate is not a verified scam verdict or proof of safety.</span>
                  </div>
                  {result.recommendedActions.length > 0 && (
                    <div className="priority-action">
                      <ShieldCheck size={18} />
                      <div><span>SAFEST NEXT MOVE</span><strong>{safetyCopy[language][result.recommendedActions[0]] || safetyCopy.en[result.recommendedActions[0]]}</strong></div>
                    </div>
                  )}
                </section>

                {notice && <div className="notice-banner" role="status"><BadgeAlert size={15} />{notice}</div>}

                <div className="analysis-grid">
                  <section className="panel evidence-panel">
                    <div className="section-title"><div><p className="eyebrow">03 / ANATOMY</p><h2>{t.evidence}</h2></div><span className="count-badge">{result.indicators.length.toString().padStart(2, '0')} SIGNALS</span></div>
                    <div className="source-card">
                      <div className="source-label">
                        <span>{result.inputMode === 'email' ? <Mail size={15} /> : result.inputMode === 'conversation' ? <MessagesSquare size={15} /> : <MessageSquareText size={15} />}
                          {result.inputMode === 'email' ? 'SUPPLIED EMAIL DATA' : result.inputMode === 'conversation' ? `${result.messageCount} MESSAGES · IN ORDER` : 'SUBMITTED CONTENT'}
                        </span><span>PLAIN TEXT</span>
                      </div>
                      <HighlightedText text={result.sourceContent ?? content} indicators={result.indicators} selectedId={activeEvidence?.id} onSelect={setSelectedId} />
                    </div>
                    {activeEvidence ? (
                      <motion.div key={activeEvidence.id} className="evidence-detail" initial={{ opacity: 0, x: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="evidence-connector"><span /><i /><span /></div>
                        <div className="evidence-card" style={{ '--category-color': categoryColors[activeEvidence.category] || categoryColors.other }}>
                          <div className="evidence-meta"><span><i />{displayedEvidence.technique}</span><span>SEVERITY {activeEvidence.severity}/5</span></div>
                          <h3>“{activeEvidence.phrase}”</h3>
                          <p>{displayedEvidence.explanation}</p>
                          <div className="consequence"><ArrowRight size={13} /><span><b>Potential consequence</b>{displayedEvidence.consequence}</span></div>
                          {activeEvidence.source === 'ai' && <span className="ai-source-tag">AI-supported · phrase matched to your text</span>}
                        </div>
                      </motion.div>
                    ) : (
                      <div className="clean-result"><ShieldCheck size={17} /><span>{displayedSummary}</span></div>
                    )}
                    <div className="relationship-heading"><span><Network size={15} /> Evidence path</span><small>SELECT A PHRASE OR SIGNAL TO TRACE IT</small></div>
                    <EvidenceRelationship
                      evidence={displayedEvidence}
                      action={result.recommendedActions.length
                        ? safetyCopy[language][result.recommendedActions[0]] || safetyCopy.en[result.recommendedActions[0]]
                        : 'Verify independently before responding.'}
                      onSelect={setSelectedId}
                    />
                    {result.indicators.length > 1 && <div className="evidence-list">{result.indicators.map((item, index) => <button key={item.id} type="button" onClick={() => setSelectedId(item.id)} className={item.id === activeEvidence?.id ? 'active' : ''}><span>{String(index + 1).padStart(2, '0')}</span><span>{getLocalizedEvidence(language, item).technique || item.technique}</span><b>{item.severity}/5</b></button>)}</div>}
                  </section>
                  <section className="panel radar-panel">
                    <div className="section-title"><div><p className="eyebrow">04 / SIGNAL MAP</p><h2>{t.radar}</h2></div><Radar size={17} className="muted-icon" /></div>
                    <RiskRadar indicators={result.indicators} selectedId={activeEvidence?.id} onSelect={setSelectedId} />
                    <div className="radar-source"><span /> Score uses the strongest signal in each category; overlapping AI evidence counts once. URL checks are structural, not reputation checks.</div>
                  </section>
                </div>

                <section className="panel actions-panel">
                  <div className="section-title"><div><p className="eyebrow">05 / RESPONSE</p><h2>{t.actions}</h2></div>
                    <button className="audio-button" type="button" onClick={speakActions} aria-label={t.listen}><AudioLines size={16} /> {t.listen}</button>
                  </div>
                  <div className="action-list">
                    {result.recommendedActions.map((id, index) => (
                      <div className="action-row" key={id}><span className={`action-number ${index === 0 && result.riskScore >= 51 ? 'urgent' : ''}`}>0{index + 1}</span><p>{safetyCopy[language][id] || safetyCopy.en[id] || id}</p><Check size={14} /></div>
                    ))}
                  </div>
                  <div className="actions-footer">
                    <button type="button" className="report-button" onClick={async () => {
                      try {
                        await downloadReport(result, language)
                      } catch {
                        setNotice('The PDF report could not be generated. Your investigation results are still available in this page.')
                      }
                    }}><ArrowDownToLine size={15} />{t.download}</button>
                    <button type="button" className="report-button rescue-report" onClick={() => setRescueOpen(true)}><Siren size={15} />Need help now?</button>
                  </div>
                </section>
                <section className="limitations-row"><CircleHelp size={15} /><div><strong>{t.limitations}</strong><ul>{displayedLimitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul></div></section>
                <p className="privacy-footnote"><LockKeyhole size={12} /> Raw content is not stored by TRUSTLENS. If enabled, only a sanitized result summary is saved locally; AI consent sends the submitted content to Google Gemini. Reports use pattern-based redaction and should be reviewed before sharing.</p>
              </motion.div>
            )}
          </section>
        </div>

        {!embedded && <footer className="site-footer">
          <div><span className="footer-mark"><ScanLine size={15} /></span><span>TRUSTLENS AI</span><i>INDEPENDENT SAFETY TOOL</i></div>
          <p>See the deception. Understand the risk. Act safely.</p>
          <button type="button" onClick={() => setRescueOpen(true)}>Get help <ArrowRight size={13} /></button>
        </footer>}
      </MainElement>
      {rescueOpen && <RescueDialog language={language} onClose={() => setRescueOpen(false)} />}
    </div>
  )
}

export default InvestigationCenter
