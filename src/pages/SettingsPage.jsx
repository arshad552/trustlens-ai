import { useState } from 'react'
import { Check, LockKeyhole, Moon, Sun, Trash2, Volume2 } from 'lucide-react'
import { PageIntro } from './PageChrome.jsx'

export default function SettingsPage({ preferences, setPreferences, onClearLocalData }) {
  const [confirmClear, setConfirmClear] = useState(false)
  const update = (key, value) => setPreferences((current) => ({ ...current, [key]: value }))

  return (
    <div className="page-content">
      <PageIntro eyebrow="PREFERENCES & LOCAL DATA" title="Settings and Privacy" description="Choose how this browser presents TRUSTLENS and whether it keeps sanitized investigation summaries. Each external AI request requires separate consent." />
      <div className="settings-layout">
        <section className="settings-section">
          <div className="settings-section-heading"><span><Sun size={18} /></span><div><h2>Appearance</h2><p>Choose the display theme for this browser.</p></div></div>
          <div className="setting-choice-row">
            <label className={preferences.theme === 'dark' ? 'setting-choice-active' : ''}><input type="radio" name="theme" value="dark" checked={preferences.theme === 'dark'} onChange={() => update('theme', 'dark')} /><Moon size={17} /> Midnight</label>
            <label className={preferences.theme === 'light' ? 'setting-choice-active' : ''}><input type="radio" name="theme" value="light" checked={preferences.theme === 'light'} onChange={() => update('theme', 'light')} /><Sun size={17} /> Daylight</label>
          </div>
        </section>

        <section className="settings-section">
          <div className="settings-section-heading"><span><Volume2 size={18} /></span><div><h2>Language and accessibility</h2><p>Voice guidance uses the browser’s built-in speech synthesis when available.</p></div></div>
          <label className="setting-select">Explanation language<select value={preferences.language} onChange={(event) => update('language', event.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option><option value="kn">ಕನ್ನಡ</option></select></label>
          <label className="setting-switch"><span><strong>Voice explanations</strong><small>Allow the Investigation Center to speak safety recommendations on request.</small></span><input type="checkbox" checked={preferences.voiceEnabled} onChange={(event) => update('voiceEnabled', event.target.checked)} /><i><Check size={12} /></i></label>
          <p className="setting-note">If the selected language voice is unavailable, the browser may use a fallback voice or provide no speech. Voice is never automatic.</p>
        </section>

        <section className="settings-section">
          <div className="settings-section-heading"><span><LockKeyhole size={18} /></span><div><h2>Sanitized investigation history</h2><p>History is local to this browser and starts disabled.</p></div></div>
          <label className="setting-switch"><span><strong>Save sanitized summaries</strong><small>Keep only date, estimated score, safe category, and analysis source. Never save original content.</small></span><input type="checkbox" checked={preferences.historyEnabled} onChange={(event) => update('historyEnabled', event.target.checked)} /><i><Check size={12} /></i></label>
          <p className="setting-note">Turning history off deletes saved summaries. You can also remove individual entries in History.</p>
        </section>

        <section className="settings-section ai-privacy-section">
          <div className="settings-section-heading"><span><LockKeyhole size={18} /></span><div><h2>External AI processing</h2><p>Gemini is optional; local analysis remains available without it.</p></div></div>
          <p>For each investigation or assistant question, you decide whether to send that specific content to Google Gemini. The checkbox is not remembered as blanket consent. The request is sent through TRUSTLENS’ serverless API; the API key remains server-side. TRUSTLENS does not intentionally log or persist submitted content.</p>
          <p>Do not submit passwords, OTPs, banking credentials, or other secrets. Screenshot contents are also untrusted and may be sent only if you explicitly consent.</p>
        </section>
      </div>
      <section className="clear-data-section">
        <div><h2>Clear local TRUSTLENS data</h2><p>Remove saved history and reset theme, language, voice, and history preferences in this browser.</p></div>
        {!confirmClear ? <button type="button" className="danger-button" onClick={() => setConfirmClear(true)}><Trash2 size={15} /> Clear local data</button> : <div className="confirm-actions"><span>This cannot be undone.</span><button type="button" className="secondary-button" onClick={() => setConfirmClear(false)}>Cancel</button><button type="button" className="danger-button" onClick={() => { onClearLocalData(); setConfirmClear(false) }}>Confirm clear</button></div>}
      </section>
    </div>
  )
}
