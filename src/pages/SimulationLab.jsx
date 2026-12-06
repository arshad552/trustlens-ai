import { useMemo, useState } from 'react'
import { ArrowRight, Check, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react'
import { simulationScenarios } from '../data/scenarios.js'
import { PageIntro } from './PageChrome.jsx'

export default function SimulationLab() {
  const [answers, setAnswers] = useState({})
  const [step, setStep] = useState(0)
  const scenario = simulationScenarios[step]
  const answer = answers[scenario?.id]
  const finished = step >= simulationScenarios.length
  const score = useMemo(() => Math.round((Object.values(answers).filter((choice) => choice.safe).length / simulationScenarios.length) * 100), [answers])

  const replay = () => {
    setAnswers({})
    setStep(0)
  }

  return (
    <div className="page-content">
      <PageIntro eyebrow="FICTIONAL, INTERACTIVE LEARNING" title="Scam Simulation Lab" description="Practice pausing and verifying with short scenarios. These examples are intentionally fictional and are not message templates." />
      <section className="simulation-lab">
        <div className="simulation-topline"><span>SCENARIO {Math.min(step + 1, simulationScenarios.length)} / {simulationScenarios.length}</span><span>{Object.keys(answers).length} completed</span></div>
        <div className="simulation-progress" role="progressbar" aria-label="Simulation progress" aria-valuemin="0" aria-valuemax={simulationScenarios.length} aria-valuenow={Math.min(step, simulationScenarios.length)}><i style={{ width: `${(Math.min(step, simulationScenarios.length) / simulationScenarios.length) * 100}%` }} /></div>
        {!finished ? (
          <div className="scenario-body" key={scenario.id}>
            <p className="scenario-category">{scenario.category}</p><h2>{scenario.title}</h2><p className="scenario-prompt">{scenario.prompt}</p>
            <fieldset className="scenario-choices"><legend>What is the safest next step?</legend>
              {scenario.options.map((option, index) => {
                const chosen = answer?.label === option.label
                return <button type="button" key={option.label} className={`scenario-choice ${chosen ? (option.safe ? 'choice-safe' : 'choice-unsafe') : ''}`} onClick={() => !answer && setAnswers((current) => ({ ...current, [scenario.id]: option }))} disabled={Boolean(answer)}>
                  <span>{String.fromCharCode(65 + index)}</span>{option.label}{chosen && (option.safe ? <Check size={17} /> : <ShieldAlert size={17} />)}
                </button>
              })}
            </fieldset>
            {answer && <div className={`scenario-feedback ${answer.safe ? 'feedback-safe' : 'feedback-review'}`} role="status"><span>{answer.safe ? <ShieldCheck size={19} /> : <ShieldAlert size={19} />}</span><div><strong>{answer.safe ? 'Safer choice' : 'A moment to reconsider'}</strong><p>{scenario.feedback}</p></div></div>}
            <div className="simulation-controls"><span>{answer ? 'Your selection is not saved outside this page.' : 'Choose one response to see the explanation.'}</span><button type="button" className="primary-button" disabled={!answer} onClick={() => setStep((current) => current + 1)}>{step === simulationScenarios.length - 1 ? 'View learning summary' : 'Next scenario'} <ArrowRight size={16} /></button></div>
          </div>
        ) : (
          <div className="simulation-complete">
            <div className="score-seal"><strong>{score}</strong><span>LEARNING SCORE</span></div>
            <p className="eyebrow">SIMULATION COMPLETE</p><h2>Make room to verify.</h2>
            <p>You selected a safer response in {Object.values(answers).filter((choice) => choice.safe).length} of {simulationScenarios.length} scenarios. This score reflects choices in this fictional exercise only; it is not a security rating.</p>
            <ul><li>Pause when a message creates urgency or secrecy.</li><li>Use an independently found official channel.</li><li>Never share OTPs, passwords, or payment authorization codes.</li></ul>
            <button type="button" className="primary-button" onClick={replay}><RotateCcw size={16} /> Replay the lab</button>
          </div>
        )}
      </section>
      <p className="simulation-disclaimer">No real account, payment, recipient, or website is involved. Scenario choices remain in memory and disappear when you leave or refresh this page.</p>
    </div>
  )
}
