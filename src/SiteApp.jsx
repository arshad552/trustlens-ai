import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight, BookOpenText, ChevronDown, Compass, Home, LockKeyhole, Menu,
  Moon, ScanLine, Settings2, ShieldCheck, Siren, Sun, X,
} from 'lucide-react'
import { InternalLink } from './pages/PageChrome.jsx'
import './site.css'

const InvestigationCenter = lazy(() => import('./App.jsx').then((module) => ({ default: module.InvestigationCenter })))
const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const SimulationLab = lazy(() => import('./pages/SimulationLab.jsx'))
const ScamEncyclopedia = lazy(() => import('./pages/ScamEncyclopedia.jsx'))
const LinkMicroscope = lazy(() => import('./pages/LinkMicroscope.jsx'))
const SafetyAssessment = lazy(() => import('./pages/SafetyAssessment.jsx'))
const AssistantPage = lazy(() => import('./pages/AssistantPage.jsx'))
const RescueCenter = lazy(() => import('./pages/RescueCenter.jsx'))
const HistoryPage = lazy(() => import('./pages/HistoryPage.jsx'))
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage.jsx'))

const PREFERENCES_KEY = 'trustlens.preferences.v1'
const HISTORY_KEY = 'trustlens.history.v1'
const DEFAULT_PREFERENCES = { theme: 'dark', language: 'en', voiceEnabled: true, historyEnabled: false }
const routeTitles = {
  '/': 'Home',
  '/investigate': 'Investigation Center',
  '/simulation': 'Simulation Lab',
  '/encyclopedia': 'Scam Encyclopedia',
  '/microscope': 'Link Microscope',
  '/assessment': 'Safety Assessment',
  '/assistant': 'AI Safety Assistant',
  '/rescue': 'Emergency Rescue Center',
  '/history': 'Investigation History',
  '/settings': 'Settings and Privacy',
  '/privacy': 'Privacy at TRUSTLENS',
}
const allowedCategories = new Set([
  'Credential requests', 'Possible impersonation', 'Payment pressure', 'Suspicious links',
  'Emotional pressure', 'Artificial urgency', 'General communication',
])

function readPreferences(value) {
  if (!value || typeof value !== 'object') return DEFAULT_PREFERENCES
  return {
    theme: value.theme === 'light' ? 'light' : 'dark',
    language: ['en', 'hi', 'kn'].includes(value.language) ? value.language : 'en',
    voiceEnabled: value.voiceEnabled !== false,
    historyEnabled: value.historyEnabled === true,
  }
}

function safeHistory(entries) {
  if (!Array.isArray(entries)) return []
  return entries.flatMap((entry) => {
    if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string' || !/^[a-z0-9-]{1,80}$/i.test(entry.id)) return []
    const date = typeof entry.date === 'string' && !Number.isNaN(Date.parse(entry.date)) ? new Date(entry.date).toISOString() : null
    const score = Number.isFinite(entry.riskScore) ? Math.max(0, Math.min(100, Math.round(entry.riskScore))) : null
    if (!date || score === null || !allowedCategories.has(entry.category) || !['rules', 'hybrid'].includes(entry.source)) return []
    const classification = score >= 76 ? 'Critical' : score >= 51 ? 'High' : score >= 26 ? 'Elevated' : 'Low'
    return [{ id: entry.id, date, riskScore: score, classification, category: entry.category, source: entry.source }]
  }).slice(0, 30)
}

function safeCategory(result) {
  const categories = new Set((Array.isArray(result?.indicators) ? result.indicators : []).map((item) => item?.category))
  if (categories.has('credentials')) return 'Credential requests'
  if (categories.has('impersonation')) return 'Possible impersonation'
  if (categories.has('financial-pressure')) return 'Payment pressure'
  if (categories.has('url-warning')) return 'Suspicious links'
  if (categories.has('emotional-manipulation')) return 'Emotional pressure'
  if (categories.has('urgency')) return 'Artificial urgency'
  return 'General communication'
}

function routeFromLocation() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  return Object.prototype.hasOwnProperty.call(routeTitles, pathname) ? pathname : '/not-found'
}

function loadStoredState() {
  try {
    const storedPreferences = window.localStorage.getItem(PREFERENCES_KEY)
    const preferences = storedPreferences ? readPreferences(JSON.parse(storedPreferences)) : DEFAULT_PREFERENCES
    const storedHistory = preferences.historyEnabled ? window.localStorage.getItem(HISTORY_KEY) : null
    return {
      preferences,
      history: storedHistory ? safeHistory(JSON.parse(storedHistory)) : [],
      storageNotice: '',
    }
  } catch {
    return {
      preferences: DEFAULT_PREFERENCES,
      history: [],
      storageNotice: 'Local storage is unavailable or contains invalid data. TRUSTLENS is using in-memory preferences for this session.',
    }
  }
}

function NavLink({ to, children, navigate, currentPath, onNavigate, className = '', ...attributes }) {
  return (
    <InternalLink
      to={to}
      navigate={(path) => { navigate(path); onNavigate?.() }}
      className={`${className} ${currentPath === to ? 'nav-current' : ''}`.trim()}
      aria-current={currentPath === to ? 'page' : undefined}
      {...attributes}
    >{children}</InternalLink>
  )
}

function Brand({ navigate }) {
  return (
    <InternalLink to="/" navigate={navigate} className="site-brand" aria-label="TRUSTLENS AI home">
      <span className="site-brand-mark"><ShieldCheck size={21} strokeWidth={1.7} /></span>
      <span className="site-brand-word">TRUSTLENS<span>AI</span><small>SEE CLEARLY. ACT SAFELY.</small></span>
    </InternalLink>
  )
}

function SiteNavigation({ pathname, navigate, mobileOpen, setMobileOpen }) {
  const close = () => {
    setMobileOpen(false)
    document.querySelectorAll('.site-nav details[open]').forEach((details) => { details.open = false })
  }
  const isLearn = ['/simulation', '/encyclopedia'].includes(pathname)
  const isTools = ['/microscope', '/assessment', '/assistant'].includes(pathname)
  const isMore = ['/history', '/settings', '/privacy'].includes(pathname)
  return (
    <>
      <button className="mobile-menu-toggle" type="button" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
      <nav className={`site-nav ${mobileOpen ? 'site-nav-open' : ''}`} aria-label="Main navigation">
        <NavLink to="/" navigate={navigate} currentPath={pathname} onNavigate={close}><Home size={15} />Home</NavLink>
        <NavLink to="/investigate" navigate={navigate} currentPath={pathname} onNavigate={close}><ScanLine size={15} />Investigate</NavLink>
        <details className={`nav-group ${isLearn ? 'nav-current' : ''}`}>
          <summary aria-label="Learning pages" aria-current={isLearn ? 'page' : undefined}>Learn <ChevronDown size={14} /></summary>
          <div className="nav-menu"><NavLink to="/simulation" navigate={navigate} currentPath={pathname} onNavigate={close}>Simulation Lab</NavLink><NavLink to="/encyclopedia" navigate={navigate} currentPath={pathname} onNavigate={close}>Scam Encyclopedia</NavLink></div>
        </details>
        <details className={`nav-group ${isTools ? 'nav-current' : ''}`}>
          <summary aria-label="Safety tools" aria-current={isTools ? 'page' : undefined}>Tools <ChevronDown size={14} /></summary>
          <div className="nav-menu"><NavLink to="/microscope" navigate={navigate} currentPath={pathname} onNavigate={close}>Link Microscope</NavLink><NavLink to="/assessment" navigate={navigate} currentPath={pathname} onNavigate={close}>Safety Assessment</NavLink><NavLink to="/assistant" navigate={navigate} currentPath={pathname} onNavigate={close}>AI Safety Assistant</NavLink></div>
        </details>
        <NavLink className="nav-rescue" to="/rescue" navigate={navigate} currentPath={pathname} onNavigate={close}><Siren size={15} />Rescue</NavLink>
        <details className={`nav-group ${isMore ? 'nav-current' : ''}`}>
          <summary aria-label="More pages" aria-current={isMore ? 'page' : undefined}>More <ChevronDown size={14} /></summary>
          <div className="nav-menu nav-menu-right"><NavLink to="/history" navigate={navigate} currentPath={pathname} onNavigate={close}>History</NavLink><NavLink to="/settings" navigate={navigate} currentPath={pathname} onNavigate={close}>Settings</NavLink><NavLink to="/privacy" navigate={navigate} currentPath={pathname} onNavigate={close}>Privacy</NavLink></div>
        </details>
      </nav>
    </>
  )
}

function SiteFooter({ navigate }) {
  return (
    <footer className="global-footer">
      <div className="footer-main">
        <div className="footer-brand"><Brand navigate={navigate} /><p>See the deception. Understand the risk. Act safely.</p><span>Explainable digital-safety awareness; not a verified threat verdict.</span></div>
        <div className="footer-links"><strong>Explore</strong><NavLink to="/investigate" navigate={navigate} currentPath="">Investigation Center</NavLink><NavLink to="/simulation" navigate={navigate} currentPath="">Simulation Lab</NavLink><NavLink to="/encyclopedia" navigate={navigate} currentPath="">Scam Encyclopedia</NavLink></div>
        <div className="footer-links"><strong>Safety</strong><NavLink to="/rescue" navigate={navigate} currentPath="">Rescue Center</NavLink><NavLink to="/settings" navigate={navigate} currentPath="">Settings</NavLink><NavLink to="/privacy" navigate={navigate} currentPath="">Privacy policy</NavLink></div>
        <div className="footer-links official-footer"><strong>Official reporting</strong><a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in <ArrowRight size={13} /></a><a href="tel:1930">Call 1930</a><span>For financial cyber fraud in India</span></div>
      </div>
      <div className="footer-bottom"><span>TRUSTLENS AI · DIGITAL SAFETY EDUCATION</span><span><LockKeyhole size={13} /> Your choices. Your next step.</span></div>
    </footer>
  )
}

function NotFound({ navigate }) {
  return <section className="not-found"><p className="eyebrow">404 / PAGE NOT FOUND</p><h1>This path is not in the investigation map.</h1><p>Use the navigation to return to a TRUSTLENS section.</p><InternalLink to="/" navigate={navigate} className="primary-button">Go to Home <ArrowRight size={15} /></InternalLink></section>
}

export default function SiteApp() {
  const [pathname, setPathname] = useState(routeFromLocation)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [initialState] = useState(loadStoredState)
  const [preferences, setPreferences] = useState(initialState.preferences)
  const [history, setHistory] = useState(initialState.history)
  const [storageNotice, setStorageNotice] = useState(initialState.storageNotice)
  const [selectedExample, setSelectedExample] = useState(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const onPopState = () => {
      setPathname(routeFromLocation())
      setMobileOpen(false)
      setSelectedExample(null)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme
    document.documentElement.lang = preferences.language
  }, [preferences.theme, preferences.language])

  useEffect(() => {
    document.title = `${routeTitles[pathname] || 'Page not found'} — TRUSTLENS AI`
  }, [pathname])

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences))
    } catch {
      queueMicrotask(() => setStorageNotice('Preferences could not be saved in this browser. Current choices remain active until you leave.'))
    }
  }, [preferences])

  useEffect(() => {
    try {
      if (preferences.historyEnabled) window.localStorage.setItem(HISTORY_KEY, JSON.stringify(safeHistory(history)))
      else window.localStorage.removeItem(HISTORY_KEY)
    } catch {
      queueMicrotask(() => setStorageNotice('History could not be saved or removed in this browser. Do not rely on it as a permanent record.'))
    }
  }, [history, preferences.historyEnabled])

  const navigate = useCallback((path, options = {}) => {
    if (!options.preserveDemo) setSelectedExample(null)
    if (path !== window.location.pathname) window.history.pushState({}, '', path)
    setPathname(path)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [reducedMotion])

  const updatePreferences = (nextValue) => {
    const next = typeof nextValue === 'function' ? nextValue(preferences) : nextValue
    setPreferences(next)
    if (preferences.historyEnabled && !next.historyEnabled) setHistory([])
  }
  const setTheme = (nextTheme) => updatePreferences({ ...preferences, theme: typeof nextTheme === 'function' ? nextTheme(preferences.theme) : nextTheme })
  const setLanguage = (nextLanguage) => updatePreferences({ ...preferences, language: typeof nextLanguage === 'function' ? nextLanguage(preferences.language) : nextLanguage })

  const saveInvestigation = useCallback((result) => {
    if (!preferences.historyEnabled || !result) return
    const score = Number.isFinite(result.riskScore) ? Math.max(0, Math.min(100, Math.round(result.riskScore))) : 0
    const entry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      date: new Date().toISOString(),
      riskScore: score,
      classification: score >= 76 ? 'Critical' : score >= 51 ? 'High' : score >= 26 ? 'Elevated' : 'Low',
      category: safeCategory(result),
      source: result.source === 'rules' ? 'rules' : 'hybrid',
    }
    setHistory((current) => [entry, ...current.filter((item) => item.id !== entry.id)].slice(0, 30))
  }, [preferences.historyEnabled])

  const clearLocalData = () => {
    setHistory([])
    setPreferences(DEFAULT_PREFERENCES)
    try {
      window.localStorage.removeItem(HISTORY_KEY)
      window.localStorage.removeItem(PREFERENCES_KEY)
      setStorageNotice('Saved local history was cleared and preferences were reset.')
    } catch {
      setStorageNotice('The in-memory history and preferences were reset, but browser storage could not be cleared.')
    }
  }

  const startExample = (example) => {
    setSelectedExample(example)
    navigate('/investigate', { preserveDemo: true })
  }

  const page = (() => {
    switch (pathname) {
      case '/':
        return <HomePage navigate={navigate} onStartExample={startExample} />
      case '/investigate':
        return <InvestigationCenter embedded theme={preferences.theme} setTheme={setTheme} language={preferences.language} setLanguage={setLanguage} voiceEnabled={preferences.voiceEnabled} onHistorySave={saveInvestigation} initialExample={selectedExample} />
      case '/simulation':
        return <SimulationLab />
      case '/encyclopedia':
        return <ScamEncyclopedia />
      case '/microscope':
        return <LinkMicroscope />
      case '/assessment':
        return <SafetyAssessment />
      case '/assistant':
        return <AssistantPage language={preferences.language} />
      case '/rescue':
        return <RescueCenter language={preferences.language} />
      case '/history':
        return <HistoryPage entries={history} enabled={preferences.historyEnabled} onDelete={(id) => setHistory((current) => current.filter((entry) => entry.id !== id))} onClear={() => setHistory([])} navigate={navigate} />
      case '/settings':
        return <SettingsPage preferences={preferences} setPreferences={updatePreferences} onClearLocalData={clearLocalData} />
      case '/privacy':
        return <PrivacyPage />
      default:
        return <NotFound navigate={navigate} />
    }
  })()

  const isLearnActive = ['/simulation', '/encyclopedia'].includes(pathname)
  const isToolsActive = ['/microscope', '/assessment', '/assistant'].includes(pathname)
  const isMoreActive = ['/history', '/settings', '/privacy'].includes(pathname)

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="global-header">
        <Brand navigate={navigate} />
        <SiteNavigation pathname={pathname} navigate={navigate} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
        <div className="header-controls">
          <button type="button" className="header-theme-toggle" aria-label={`Switch to ${preferences.theme === 'dark' ? 'light' : 'dark'} theme`} aria-pressed={preferences.theme === 'light'} onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}>{preferences.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
          <NavLink className="header-settings" to="/settings" navigate={navigate} currentPath={pathname} onNavigate={() => setMobileOpen(false)} aria-label="Settings"><Settings2 size={17} /></NavLink>
        </div>
      </header>
      {mobileOpen && <button className="mobile-nav-backdrop" type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <div className={`route-context ${pathname === '/' ? 'route-context-home' : ''}`} aria-label="Current section"><span><Compass size={14} /> {routeTitles[pathname] || 'Page not found'}</span><span>{isLearnActive ? <BookOpenText size={14} /> : isToolsActive ? <ScanLine size={14} /> : isMoreActive ? <Settings2 size={14} /> : <LockKeyhole size={14} />} TRUSTLENS AI</span></div>
      {storageNotice && <p className="storage-global-notice" role="status">{storageNotice}</p>}
      <main id="main-content" className="route-main">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={pathname} className="route-page" initial={{ opacity: 0, y: reducedMotion ? 0 : 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reducedMotion ? 0 : -5 }} transition={{ duration: reducedMotion ? 0 : 0.18 }}>
            <Suspense fallback={<div className="page-loading" role="status">Opening this safety section…</div>}>
              {page}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <SiteFooter navigate={navigate} />
    </div>
  )
}
