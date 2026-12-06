import { useMemo, useState } from 'react'
import { Check, RotateCcw, ShieldCheck } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { PageIntro } from './PageChrome.jsx'

const questions = [
  {
    id: 'verify',
    prompt: 'An unexpected message asks you to act on an account. What do you usually do first?',
    options: [
      { text: 'Open the official app or contact the organization using details I find independently.', points: 2, advice: 'Keep verifying unexpected account messages through a separate official channel.' },
      { text: 'Check the sender and message carefully, then decide.', points: 1, advice: 'A display name can be copied. Verify the request outside the message thread.' },
      { text: 'Use the link or number in the message to save time.', points: 0, advice: 'Avoid links and phone numbers in unexpected messages; navigate independently instead.' },
    ],
  },
  {
    id: 'codes',
    prompt: 'Someone claiming to be support asks for a one-time passcode.',
    options: [
      { text: 'I never share OTPs or login codes, including with support callers.', points: 2, advice: 'Continue keeping OTPs and account recovery codes private.' },
      { text: 'I would share it only if the caller knows my name.', points: 0, advice: 'Personal details do not verify identity. Never disclose a one-time code.' },
      { text: 'I would ask what the code is for before deciding.', points: 1, advice: 'A legitimate reason does not make it safe to share a code sent only to you.' },
    ],
  },
  {
    id: 'payments',
    prompt: 'A payment request arrives unexpectedly, with a short deadline.',
    options: [
      { text: 'Pause and verify the amount and recipient in my own payment app.', points: 2, advice: 'Keep checking the recipient and amount in your own payment interface before approval.' },
      { text: 'Ask the sender in the same chat whether it is real.', points: 1, advice: 'For a high-pressure payment, confirm through a previously known separate channel.' },
      { text: 'Approve quickly to avoid a penalty or missed reward.', points: 0, advice: 'Urgency is a reason to pause. Do not approve unverified payment requests.' },
    ],
  },
  {
    id: 'passwords',
    prompt: 'How do you manage passwords for important accounts?',
    options: [
      { text: 'Use unique passwords and a trusted password manager where possible.', points: 2, advice: 'Keep unique passwords for important accounts and protect the password manager itself.' },
      { text: 'Use a few variations that are easy for me to remember.', points: 1, advice: 'Unique passwords limit the effect if one service is compromised.' },
      { text: 'Reuse one memorable password for most accounts.', points: 0, advice: 'Start by changing reused passwords on email, banking, and recovery accounts.' },
    ],
  },
  {
    id: 'mfa',
    prompt: 'For accounts that offer additional sign-in protection, what do you do?',
    options: [
      { text: 'Enable a suitable multi-factor method and review recovery settings.', points: 2, advice: 'Periodically review recovery email, phone, and sign-in sessions.' },
      { text: 'Use it only for my most important account.', points: 1, advice: 'Consider enabling stronger sign-in protection on email and other recovery-critical accounts.' },
      { text: 'Skip it because passwords are enough.', points: 0, advice: 'Enable an available second factor for important accounts, especially email and financial services.' },
    ],
  },
  {
    id: 'updates',
    prompt: 'How do you handle device and app updates?',
    options: [
      { text: 'Install updates through device settings or official app stores.', points: 2, advice: 'Keep automatic updates enabled where practical and install apps from official stores.' },
      { text: 'Update when I remember or when something stops working.', points: 1, advice: 'Set a routine to review pending updates and use official update channels.' },
      { text: 'Use links sent by support callers to install tools or updates.', points: 0, advice: 'Do not install remote-access or update tools at an unexpected caller’s direction.' },
    ],
  },
]

export default function SafetyAssessment() {
  const [answers, setAnswers] = useState({})
  const [checked, setChecked] = useState({})
  const reducedMotion = useReducedMotion()
  const finished = Object.keys(answers).length === questions.length
  const score = useMemo(() => Math.round((questions.reduce((sum, question) => sum + (answers[question.id]?.points || 0), 0) / (questions.length * 2)) * 100), [answers])
  const recommendations = questions.filter((question) => answers[question.id]?.points < 2).map((question) => question.options.find((option) => option.points === 2).advice)
  const completedAdvice = recommendations.filter((_, index) => checked[index]).length

  const reset = () => {
    setAnswers({})
    setChecked({})
  }

  return (
    <div className="page-content">
      <PageIntro eyebrow="PRIVATE, LOCAL SELF-CHECK" title="Personal Safety Assessment" description="Reflect on everyday digital habits and get practical suggestions. Answers are calculated in this page and are not sent to an AI service or saved." />
      <section className="assessment-wrap">
        <div className="assessment-progress"><span>{Object.keys(answers).length} of {questions.length} answered</span><div><i style={{ width: `${(Object.keys(answers).length / questions.length) * 100}%` }} /></div></div>
        <div className="assessment-questions">
          {questions.map((question, index) => (
            <fieldset className="assessment-question" key={question.id}>
              <legend><span>0{index + 1}</span>{question.prompt}</legend>
              <div>{question.options.map((option) => (
                <label key={option.text} className={answers[question.id]?.text === option.text ? 'answer-selected' : ''}>
                  <input type="radio" name={question.id} checked={answers[question.id]?.text === option.text} onChange={() => setAnswers((current) => ({ ...current, [question.id]: option }))} />
                  <span className="radio-mark" /><span>{option.text}</span>
                </label>
              ))}</div>
            </fieldset>
          ))}
        </div>
        {finished && (
          <section className="assessment-result" aria-live="polite">
            <div className="assessment-score"><motion.strong key={score} initial={reducedMotion ? false : { opacity: 0, y: 7, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reducedMotion ? 0 : 0.32, ease: 'easeOut' }}>{score}</motion.strong><span>EDUCATIONAL AWARENESS SCORE</span></div>
            <div><p className="eyebrow">YOUR NEXT PRACTICAL STEPS</p><h2>{recommendations.length ? 'Small habits make a useful difference.' : 'You report several helpful safety habits.'}</h2><p>This is a self-reported learning snapshot, not a security certification or an assessment of your devices.</p></div>
            {recommendations.length ? <div className="recommendation-checklist"><div className="checklist-progress">{completedAdvice} / {recommendations.length} recommendations checked</div>{recommendations.map((recommendation, index) => <label key={recommendation} className={checked[index] ? 'recommendation-done' : ''}><input type="checkbox" checked={Boolean(checked[index])} onChange={(event) => setChecked((current) => ({ ...current, [index]: event.target.checked }))} /><span><Check size={14} /></span><span className="recommendation-copy">{recommendation}</span></label>)}</div> : <p className="positive-note"><ShieldCheck size={17} />Keep reviewing account recovery options and verify high-impact requests independently.</p>}
            <button type="button" className="secondary-button" onClick={reset}><RotateCcw size={15} /> Retake assessment</button>
          </section>
        )}
      </section>
      <p className="assessment-note">No answers are collected by TRUSTLENS. If you navigate away or refresh, the assessment starts over.</p>
    </div>
  )
}
