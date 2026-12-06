import { useMemo, useState } from 'react'
import { AlertTriangle, Check, ExternalLink, Phone, Siren } from 'lucide-react'
import { rescueCopy } from '../lib/copy.js'
import { PageIntro } from './PageChrome.jsx'

const compromisedCopy = {
  en: {
    title: 'An account may be compromised',
    steps: ['Use the service’s official recovery page from a trusted device; do not follow recovery links sent by the contact.', 'Change the exposed password to a unique one and sign out other active sessions if the service allows it.', 'Secure the associated email account and review recovery methods and recent sign-ins.'],
  },
  hi: {
    title: 'खाता प्रभावित हो सकता है',
    steps: ['विश्वसनीय डिवाइस से सेवा का आधिकारिक रिकवरी पेज खोलें; भेजे गए रिकवरी लिंक का उपयोग न करें।', 'उजागर पासवर्ड बदलें और उपलब्ध हो तो अन्य सक्रिय सत्रों से साइन आउट करें।', 'जुड़े ईमेल खाते को सुरक्षित करें और रिकवरी विकल्प तथा हाल के लॉगिन देखें।'],
  },
  kn: {
    title: 'ಖಾತೆ ಅಪಾಯಕ್ಕೆ ಒಳಗಾಗಿರಬಹುದು',
    steps: ['ವಿಶ್ವಾಸಾರ್ಹ ಸಾಧನದಿಂದ ಸೇವೆಯ ಅಧಿಕೃತ ಮರುಪಡೆಯುವಿಕೆ ಪುಟವನ್ನು ತೆರೆಯಿರಿ; ಬಂದ ಲಿಂಕ್‌ಗಳನ್ನು ಅನುಸರಿಸಬೇಡಿ.', 'ಬಹಿರಂಗವಾದ ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ ಮತ್ತು ಸಾಧ್ಯವಾದರೆ ಇತರ ಸಕ್ರಿಯ ಸೆಷನ್‌ಗಳಿಂದ ಸೈನ್ ಔಟ್ ಮಾಡಿ.', 'ಸಂಬಂಧಿತ ಇಮೇಲ್ ಖಾತೆಯನ್ನು ಸುರಕ್ಷಿತಗೊಳಿಸಿ ಮತ್ತು ಮರುಪಡೆಯುವಿಕೆ ಆಯ್ಕೆಗಳು ಹಾಗೂ ಇತ್ತೀಚಿನ ಲಾಗಿನ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.'],
  },
}

export default function RescueCenter({ language = 'en' }) {
  const copy = rescueCopy[language] || rescueCopy.en
  const [selected, setSelected] = useState(0)
  const [done, setDone] = useState({})
  const incidents = useMemo(() => [
    { source: copy.steps[0], title: copy.steps[0][0] },
    { source: copy.steps[1], title: copy.steps[1][0] },
    { source: copy.steps[2], title: copy.steps[2][0] },
    { source: { 0: compromisedCopy[language]?.title, 1: compromisedCopy[language]?.steps }, title: compromisedCopy[language]?.title },
    { source: copy.steps[3], title: copy.steps[3][0] },
    { source: copy.steps[4], title: copy.steps[4][0] },
  ], [copy, language])
  const active = incidents[selected]
  const actions = active.source[1]
  const completed = actions.filter((_, index) => done[`${selected}-${index}`]).length

  return (
    <div className="page-content rescue-page">
      <PageIntro eyebrow="GUIDED RECOVERY · NO PRIVATE DETAILS REQUIRED" title="Emergency Rescue Center" description="Choose the closest situation for practical next steps. TRUSTLENS will never ask for your password, OTP, banking credentials, or payment details." />
      <div className="rescue-priority"><Siren size={20} /><div><strong>If money was transferred, contact your bank now.</strong><span>Call India’s financial cyber fraud helpline 1930 and report through the official portal.</span></div><a href="tel:1930"><Phone size={15} /> 1930</a></div>
      <div className="rescue-workspace">
        <nav className="incident-list" aria-label="Choose what happened">
          {incidents.map((incident, index) => <button key={`${index}-${incident.title}`} type="button" className={selected === index ? 'incident-active' : ''} onClick={() => { setSelected(index); setDone({}) }}><span>0{index + 1}</span>{incident.title}</button>)}
        </nav>
        <section className="recovery-panel" aria-live="polite">
          <div className="recovery-heading"><div><p className="eyebrow">RECOVERY TRACKER</p><h2>{active.title}</h2></div><span className="recovery-count">{completed}/{actions.length} done</span></div>
          <div className="recovery-progress" role="progressbar" aria-label="Recovery checklist progress" aria-valuemin="0" aria-valuemax={actions.length} aria-valuenow={completed}><i style={{ width: `${(completed / actions.length) * 100}%` }} /></div>
          <div className="recovery-checklist">
            {actions.map((action, index) => <label key={action} className={done[`${selected}-${index}`] ? 'recovery-done' : ''}><input type="checkbox" checked={Boolean(done[`${selected}-${index}`])} onChange={(event) => setDone((current) => ({ ...current, [`${selected}-${index}`]: event.target.checked }))} /><span><Check size={14} /></span><b>0{index + 1}</b>{action}</label>)}
          </div>
          {selected === 5 && <div className="urgent-callout"><AlertTriangle size={17} /><span>{copy.urgent}</span></div>}
          <div className="official-resources">
            <p>{copy.official}</p><a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in <ExternalLink size={14} /></a><a href="tel:1930">1930 <span>Financial cyber fraud helpline</span></a>
          </div>
          <p className="recovery-disclaimer">TRUSTLENS is not an emergency service and cannot recover funds. Report through official channels; be cautious of anyone promising guaranteed recovery for a fee.</p>
        </section>
      </div>
    </div>
  )
}
