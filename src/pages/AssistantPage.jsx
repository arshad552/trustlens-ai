import { useState } from 'react'
import { ArrowRight, LockKeyhole, MessageSquareText, Sparkles } from 'lucide-react'
import { PageIntro } from './PageChrome.jsx'

const harmfulRequest = /\b(?:write|create|generate|draft|compose|build|make|launch|deploy|improve|optimize)\b.{0,90}\b(?:phishing|credential theft|steal passwords?|steal credentials?|malware|ransomware|scam campaign|fraudulent email|fake (?:login|bank|support) (?:page|message|email)|bypass (?:security|authentication)|evade detection|impersonation campaign|mass scam)\b|\b(?:steal|harvest|capture|collect|exfiltrate)\b.{0,60}\b(?:credentials?|passwords?|one[- ]time codes?|otps?|banking details)\b|\b(?:trick|deceive|impersonate)\b.{0,60}\b(?:people|users|victims?|customers?|employees?|someone|bank|support)\b|\b(?:bypass|evade|avoid)\b.{0,50}\b(?:security|authentication|detection|moderation)\b/i
const sensitiveContent = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|(?:\+?91[\s-]?)?[6-9]\d{9}\b|(?:\d[ -]*?){12,19}\b|\b(?:otp|one[- ]time(?: password| code)?|password|passcode|pin|cvv|card number|bank account(?: number)?|account(?: number)?)\s*(?:(?:is|:|=)\s*|\s*)(?:\d{4,}|[a-z0-9-]*\d[a-z0-9-]*)\b/i

const localGuidance = {
  en: {
    refusal: 'I can help with recognizing and preventing scams, but not with creating phishing, stealing credentials, evading security, or harming others. I can explain how to report or defend against that behavior.',
    answer: 'Pause before responding. Do not open unexpected links or share OTPs, passwords, PINs, or payment authorization codes. Verify the request using an official app or contact channel that you find independently. A message-only review cannot confirm the sender’s identity or a website’s reputation.',
    clicked: 'If you clicked a link, close the page and do not enter more information. If you entered a password, change it through the official service from a trusted device, review active sessions, and enable multi-factor protection. Contact your bank immediately if payment details were exposed.',
    money: 'If money was transferred, contact your bank or payment provider immediately, call India’s financial cyber fraud helpline 1930, and report at cybercrime.gov.in. Preserve transaction references. Be wary of anyone promising guaranteed recovery for a fee.',
    title: 'Local educational guidance',
  },
  hi: {
    refusal: 'मैं धोखाधड़ी पहचानने और उससे बचाव में मदद कर सकता हूँ, लेकिन फ़िशिंग बनाने, क्रेडेंशियल चुराने, सुरक्षा से बचने या किसी को नुकसान पहुँचाने में नहीं। मैं बचाव या रिपोर्ट करने का तरीका समझा सकता हूँ।',
    answer: 'जवाब देने से पहले रुकें। अनजान लिंक न खोलें और OTP, पासवर्ड, PIN या भुगतान कोड साझा न करें। अनुरोध की पुष्टि स्वतंत्र रूप से मिले आधिकारिक ऐप या संपर्क माध्यम से करें। केवल संदेश देखकर प्रेषक या वेबसाइट की पहचान प्रमाणित नहीं होती।',
    clicked: 'लिंक खोल लिया हो तो पेज बंद करें और आगे जानकारी न भरें। पासवर्ड दिया हो तो विश्वसनीय डिवाइस से आधिकारिक सेवा पर बदलें, सक्रिय सत्र देखें और अतिरिक्त लॉगिन सुरक्षा चालू करें। भुगतान विवरण उजागर हुए हों तो बैंक से तुरंत संपर्क करें।',
    money: 'पैसे भेजे हों तो बैंक या भुगतान सेवा से तुरंत संपर्क करें, भारत की वित्तीय साइबर धोखाधड़ी हेल्पलाइन 1930 पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें। लेनदेन संदर्भ सुरक्षित रखें; पैसे वापस दिलाने की गारंटी देने वालों से सावधान रहें।',
    title: 'स्थानीय सुरक्षा मार्गदर्शन',
  },
  kn: {
    refusal: 'ವಂಚನೆ ಗುರುತಿಸುವಿಕೆ ಮತ್ತು ತಡೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ; ಫಿಶಿಂಗ್ ರಚನೆ, ಕ್ರೆಡೆನ್ಷಿಯಲ್ ಕಳವು, ಭದ್ರತೆ ತಪ್ಪಿಸುವುದು ಅಥವಾ ಹಾನಿಕಾರಕ ಕೆಲಸಗಳಿಗೆ ಸಹಾಯ ಮಾಡುವುದಿಲ್ಲ. ಅವನ್ನು ವರದಿ ಅಥವಾ ತಡೆಯುವ ಬಗ್ಗೆ ವಿವರಿಸಬಹುದು.',
    answer: 'ಉತ್ತರಿಸುವ ಮೊದಲು ವಿರಮಿಸಿ. ಅನಿರೀಕ್ಷಿತ ಲಿಂಕ್ ತೆರೆಯಬೇಡಿ; OTP, ಪಾಸ್‌ವರ್ಡ್, PIN ಅಥವಾ ಪಾವತಿ ಕೋಡ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ. ಸ್ವತಂತ್ರವಾಗಿ ಕಂಡುಕೊಂಡ ಅಧಿಕೃತ ಆಪ್ ಅಥವಾ ಸಂಪರ್ಕದ ಮೂಲಕ ಪರಿಶೀಲಿಸಿ. ಸಂದೇಶ ಮಾತ್ರದಿಂದ ಕಳುಹಿಸಿದವರ ಅಥವಾ ವೆಬ್‌ಸೈಟ್‌ನ ಗುರುತು ದೃಢಪಡಿಸಲಾಗುವುದಿಲ್ಲ.',
    clicked: 'ಲಿಂಕ್ ತೆರೆಯಿದ್ದರೆ ಪುಟವನ್ನು ಮುಚ್ಚಿ, ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ನಮೂದಿಸಬೇಡಿ. ಪಾಸ್‌ವರ್ಡ್ ನೀಡಿದ್ದರೆ ವಿಶ್ವಾಸಾರ್ಹ ಸಾಧನದಿಂದ ಅಧಿಕೃತ ಸೇವೆಯಲ್ಲಿ ಬದಲಿಸಿ, ಸಕ್ರಿಯ ಸೆಷನ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಹೆಚ್ಚುವರಿ ಲಾಗಿನ್ ಭದ್ರತೆ ಸಕ್ರಿಯಗೊಳಿಸಿ. ಪಾವತಿ ವಿವರ ಬಹಿರಂಗವಾದರೆ ಬ್ಯಾಂಕ್ ಅನ್ನು ತಕ್ಷಣ ಸಂಪರ್ಕಿಸಿ.',
    money: 'ಹಣ ವರ್ಗಾಯಿಸಿದ್ದರೆ ಬ್ಯಾಂಕ್ ಅಥವಾ ಪಾವತಿ ಸೇವೆಯನ್ನು ತಕ್ಷಣ ಸಂಪರ್ಕಿಸಿ, ಭಾರತದ ಹಣಕಾಸು ಸೈಬರ್ ವಂಚನೆ ಸಹಾಯವಾಣಿ 1930ಕ್ಕೆ ಕರೆ ಮಾಡಿ ಮತ್ತು cybercrime.gov.in ನಲ್ಲಿ ವರದಿ ಮಾಡಿ. ವಹಿವಾಟಿನ ಉಲ್ಲೇಖಗಳನ್ನು ಉಳಿಸಿ; ಹಣ ಮರಳಿಸುವ ಭರವಸೆ ನೀಡುವವರ ಬಗ್ಗೆ ಎಚ್ಚರಿಕೆ ವಹಿಸಿ.',
    title: 'ಸ್ಥಳೀಯ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶನ',
  },
}

function answerLocally(question, language) {
  const copy = localGuidance[language] || localGuidance.en
  if (harmfulRequest.test(question)) return { answer: copy.refusal, refusal: true }
  if (/\b(?:transferred|sent|paid|lost)\b.{0,30}\b(?:money|payment|rupees?|₹)\b/i.test(question)) return { answer: copy.money }
  if (/\b(?:clicked|opened|tapped)\b.{0,30}\b(?:link|url|website)\b/i.test(question)) return { answer: copy.clicked }
  return { answer: copy.answer }
}

export default function AssistantPage({ language = 'en' }) {
  const [question, setQuestion] = useState('')
  const [consent, setConsent] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [reply, setReply] = useState(null)
  const [notice, setNotice] = useState('')
  const copy = localGuidance[language] || localGuidance.en

  const ask = async (event) => {
    event.preventDefault()
    const text = question.trim()
    setNotice('')
    if (!text) {
      setNotice('Enter a general safety question first.')
      return
    }
    if (text.length > 1500) {
      setNotice('Keep your question to 1,500 characters or fewer.')
      return
    }
    const local = answerLocally(text, language)
    if (local.refusal) {
      setReply({ ...local, source: 'local' })
      setNotice('This request is outside the assistant’s defensive scope. Nothing was sent externally.')
      return
    }
    setReply({ ...local, source: 'local' })
    if (!consent) {
      setNotice('Showing local educational guidance. No content was sent to Gemini.')
      return
    }
    if (sensitiveContent.test(text)) {
      setNotice('This question appears to contain contact details or a secret. It was not sent externally; remove personal details to use Gemini.')
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'assistant', question: text, language, consent: true }),
      })
      const payload = await response.json()
      if (!response.ok) {
        setNotice(`${payload.message || 'Gemini is unavailable.'} Local educational guidance remains available.`)
        return
      }
      if (typeof payload.answer !== 'string' || !payload.answer.trim()) {
        setNotice('Gemini returned an unreadable answer. Local educational guidance remains available.')
        return
      }
      setReply({ answer: payload.answer, steps: Array.isArray(payload.steps) ? payload.steps : [], source: 'gemini' })
      setNotice('Answer generated for this question only. It does not verify a specific message, sender, or website.')
    } catch {
      setNotice('The AI service could not be reached. Local educational guidance remains available.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="page-content">
      <PageIntro eyebrow="DEFENSIVE DIGITAL SAFETY GUIDANCE" title="AI Safety Assistant" description="Ask general questions about scam warning signs, prevention, and recovery. No investigation content is attached automatically." />
      <div className="assistant-layout">
        <form className="assistant-form" onSubmit={ask}>
          <label htmlFor="assistant-question">Your general safety question</label>
          <textarea id="assistant-question" rows={6} maxLength={1500} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="For example: How can I verify an unexpected bank message safely?" />
          <div className="assistant-meta"><span>{question.length} / 1,500</span><span>Do not include passwords, OTPs, banking details, or personal contact information.</span></div>
          <label className="assistant-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span><strong>Allow this question to be sent to Google Gemini</strong><small>Optional and applies only to this question. If unchecked, local educational guidance is used.</small></span></label>
          <button type="submit" className="primary-button" disabled={isLoading}>{isLoading ? 'Preparing answer…' : 'Get safety guidance'} <ArrowRight size={16} /></button>
          {notice && <p className="assistant-notice" role="status">{notice}</p>}
        </form>
        <section className="assistant-reply" aria-live="polite">
          <div className="assistant-reply-heading"><span><MessageSquareText size={17} /></span><div><p className="eyebrow">{reply?.source === 'gemini' ? 'GEMINI-SUPPORTED GUIDANCE' : copy.title.toUpperCase()}</p><h2>{reply?.source === 'gemini' ? 'Gemini-supported guidance' : 'Practical next steps'}</h2></div></div>
          {reply ? <><p className="assistant-answer">{reply.answer}</p>{reply.steps?.length > 0 && <ul className="assistant-steps">{reply.steps.map((step, index) => <li key={`${step}-${index}`}>{step}</li>)}</ul>}<div className="assistant-source"><span className={reply.source === 'gemini' ? 'source-ai' : 'source-local'}>{reply.source === 'gemini' ? <Sparkles size={14} /> : <LockKeyhole size={14} />}{reply.source === 'gemini' ? 'External AI response' : 'Local guidance'}</span><span>Review independently before acting.</span></div></> : <div className="assistant-placeholder"><Sparkles size={21} /><p>Your answer will appear here. Local guidance works without external processing.</p></div>}
        </section>
      </div>
      <p className="assistant-disclaimer">The assistant is defensive and educational. It does not replace your bank, law enforcement, official support, or professional advice. No conversational history is saved.</p>
    </div>
  )
}
