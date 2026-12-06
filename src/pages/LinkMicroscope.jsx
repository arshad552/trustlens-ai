import { useState } from 'react'
import { AlertTriangle, ArrowRight, EyeOff, ScanLine } from 'lucide-react'
import { inspectUrlStructure } from '../lib/url-inspection.js'
import { PageIntro } from './PageChrome.jsx'

export default function LinkMicroscope() {
  const [value, setValue] = useState('')
  const [inspection, setInspection] = useState(null)
  const [error, setError] = useState('')

  const inspect = (event) => {
    event.preventDefault()
    const next = inspectUrlStructure(value)
    if (!next.valid) {
      setInspection(null)
      setError(next.error)
      return
    }
    setError('')
    setInspection(next)
  }

  return (
    <div className="page-content">
      <PageIntro eyebrow="LOCAL URL STRUCTURE TOOL" title="Link Microscope" description="Read the parts of a URL before deciding what to do. Inspection happens in this browser; the address is never opened or fetched." />
      <section className="microscope-workbench">
        <form className="microscope-form" onSubmit={inspect}>
          <label htmlFor="microscope-url">URL or hostname</label>
          <div className="url-entry"><input id="microscope-url" type="text" inputMode="url" maxLength={4096} placeholder="https://example.com/path?source=message" value={value} onChange={(event) => setValue(event.target.value)} /><button type="submit"><ScanLine size={17} /> Inspect locally</button></div>
          <p>Do not paste a URL containing private access tokens. Sensitive-looking query values are masked in the result display.</p>
          {error && <p className="page-error" role="alert">{error}</p>}
        </form>

        {!inspection ? (
          <div className="microscope-empty"><EyeOff size={23} /><strong>No network lookup</strong><span>Protocol, hostname, path, query keys, encoded characters, and basic structural clues only.</span></div>
        ) : (
          <div className="microscope-result" aria-live="polite">
            <div className="url-map">
              <span className="url-map-part protocol"><small>PROTOCOL</small><b>{inspection.protocol}</b></span>
              <span className="url-map-part host"><small>HOSTNAME</small><b>{inspection.hostname}</b></span>
              <span className="url-map-part domain"><small>DOMAIN (APPROX.)</small><b>{inspection.domain}</b></span>
              <span className="url-map-part subdomain"><small>SUBDOMAIN</small><b>{inspection.subdomain}</b></span>
              <span className="url-map-part path"><small>PATH</small><b>{inspection.path}</b></span>
            </div>
            <div className="microscope-details">
              <section><h2>Query parameters</h2>{inspection.query.length ? <ul className="query-list">{inspection.query.map(({ key, value: queryValue }, index) => <li key={`${key}-${index}`}><code>{key}</code><span>{queryValue || '(empty)'}</span></li>)}</ul> : <p>No query parameters.</p>}</section>
              <section><h2>Encoded characters</h2>{inspection.encoded ? <p className="encoded-value"><code>{inspection.decoded}</code></p> : <p>No percent-encoded characters were found.</p>}</section>
              <section><h2>Hostname notes</h2>{inspection.warnings.length ? <ul className="warning-list">{inspection.warnings.map((warning) => <li key={warning}><AlertTriangle size={14} />{warning}</li>)}</ul> : <p>No basic structural warning was detected. This does not establish that the site is safe.</p>}</section>
            </div>
            <div className="url-caution"><AlertTriangle size={17} /><div><strong>Structure is not reputation</strong><p>A familiar-looking hostname or HTTPS lock does not prove who operates a site. This tool does not check ownership, live content, age, reputation, or blocklists.</p></div></div>
            <p className="microscope-limit">{inspection.notes.join(' ')}</p>
          </div>
        )}
        <div className="visual-sequence" aria-label="URL investigation sequence"><span className="sequence-active">01 · Parse locally</span><ArrowRight size={14} /><span>02 · Read structure</span><ArrowRight size={14} /><span>03 · Verify independently</span></div>
      </section>
    </div>
  )
}
