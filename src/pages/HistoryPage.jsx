import { ArrowRight, Clock3, Trash2 } from 'lucide-react'
import { PageIntro } from './PageChrome.jsx'

export default function HistoryPage({ entries, enabled, onDelete, onClear, navigate }) {
  return (
    <div className="page-content">
      <PageIntro eyebrow="OPTIONAL · THIS BROWSER ONLY" title="Investigation History" description="Only sanitized result summaries, dates, risk categories, and analysis source are kept. Original text, screenshots, full URLs, and personal details are never stored here." actions={enabled && entries.length > 0 ? <button className="secondary-button" type="button" onClick={onClear}><Trash2 size={15} /> Clear history</button> : null} />
      {!enabled ? (
        <div className="history-empty"><Clock3 size={22} /><h2>History is off</h2><p>Enable sanitized history in Settings if you want to keep a local record of future investigation summaries.</p><button type="button" className="primary-button" onClick={() => navigate('/settings')}>Open privacy settings <ArrowRight size={15} /></button></div>
      ) : entries.length ? (
        <div className="history-list">{entries.map((entry) => (
          <article className="history-row" key={entry.id}>
            <div className={`history-score history-${entry.classification.toLowerCase()}`}><strong>{entry.riskScore}</strong><span>/100</span></div>
            <div className="history-description"><span>{new Date(entry.date).toLocaleString()}</span><h2>{entry.category}</h2><p>{entry.classification} estimated risk · {entry.source === 'hybrid' ? 'Hybrid rules + Gemini' : 'Local rules-based'}</p></div>
            <button type="button" className="icon-action" aria-label={`Delete ${entry.category} history item`} onClick={() => onDelete(entry.id)}><Trash2 size={16} /></button>
          </article>
        ))}</div>
      ) : (
        <div className="history-empty"><Clock3 size={22} /><h2>No saved investigations</h2><p>When enabled, only a sanitized result summary is saved after an analysis. The submitted content is not retained.</p><button type="button" className="primary-button" onClick={() => navigate('/investigate')}>Start an investigation <ArrowRight size={15} /></button></div>
      )}
      <p className="history-footnote">History can be disabled or cleared at any time in Settings. It is not synced between devices.</p>
    </div>
  )
}
