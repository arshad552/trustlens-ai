import { isReservedDomain } from './url-inspection.js'

const patterns = [
  {
    id: 'credential-request',
    category: 'credentials',
    expression: /\b(?:share|send|verify|confirm|provide|enter|update)\b.{0,45}\b(?:otp|password|pin|passcode|cvv|card number|bank details|login details)\b|\b(?:otp|password|pin|passcode|cvv)\b.{0,35}\b(?:share|send|verify|confirm|provide|enter)\b/i,
    explanation: 'A request for a password, OTP, PIN, or payment credential can give someone access to your accounts.',
    technique: 'Credential harvesting',
    consequence: 'Account takeover or unauthorized payments',
    severity: 5,
  },
  {
    id: 'impersonation',
    category: 'impersonation',
    expression: /\b(?:bank|RBI|income tax|customs|police|courier|government|support team|your employer)\b.{0,45}\b(?:suspended|blocked|verify|verification|KYC|legal action|arrest|payment required|parcel held|parcel delayed)\b|\b(?:official|security team|customer care)\b.{0,45}\b(?:verify|KYC|payment required|password|OTP)\b/i,
    explanation: 'The message invokes an organization or authority, but this message alone cannot verify who sent it.',
    technique: 'Authority impersonation',
    consequence: 'You may trust a fraudulent request or contact channel',
    severity: 3,
  },
  {
    id: 'urgency',
    category: 'urgency',
    expression: /\b(?:immediately|urgent|within \d+ (?:minutes?|hours?)|expires? today|act now|right now|final warning|last chance|will be blocked|will be suspended)\b/i,
    explanation: 'A short deadline or threat can pressure you to act before checking the request independently.',
    technique: 'Artificial urgency',
    consequence: 'A rushed click, disclosure, or payment',
    severity: 3,
  },
  {
    id: 'unrealistic-reward',
    category: 'financial-pressure',
    expression: /\b(?:you(?:'|’)ve)?\s*(?:won|selected|eligible for|claim your)\b.{0,50}\b(?:prize|reward|cash|gift|lottery|bonus|refund|₹|rupees?)\b|\b(?:guaranteed returns?|double your money|free gift)\b/i,
    explanation: 'An unexpected reward or unusually attractive return can be used to prompt unsafe engagement.',
    technique: 'Too-good-to-be-true lure',
    consequence: 'Payment, personal data, or account details may be requested',
    severity: 3,
  },
  {
    id: 'advance-payment',
    category: 'financial-pressure',
    expression: /\b(?:pay|transfer|send|deposit|recharge)\b.{0,45}\b(?:fee|tax|processing|advance|deposit|verification|delivery|activation)\b|\b(?:advance|processing|verification|delivery)\s+(?:fee|payment|charge)\b/i,
    explanation: 'An upfront payment tied to a reward, job, delivery, or account check warrants independent verification.',
    technique: 'Advance-fee request',
    consequence: 'Money may be transferred to an unverified recipient',
    severity: 4,
  },
  {
    id: 'financial-instruction',
    category: 'financial-pressure',
    expression: /\b(?:transfer|send|pay|wire)\b.{0,45}\b(?:new account|personal account|different account|UPI ID|wallet|crypto|gift card)\b|\b(?:install|open)\b.{0,30}\b(?:remote access|screen sharing)\b/i,
    explanation: 'Unusual payment destinations or remote-access requests can bypass normal safeguards.',
    technique: 'Payment redirection',
    consequence: 'Funds or device access could be lost',
    severity: 4,
  },
  {
    id: 'emotional-pressure',
    category: 'emotional-manipulation',
    expression: /\b(?:don't tell anyone|keep this secret|only you can help|family emergency|arrest warrant|legal action|you will be arrested|help me urgently)\b/i,
    explanation: 'Fear, secrecy, or an emotional emergency can make it harder to pause and verify.',
    technique: 'Emotional manipulation',
    consequence: 'You may act without checking with a trusted person',
    severity: 3,
  },
  {
    id: 'credential-request',
    locale: 'hi',
    category: 'credentials',
    expression: /(?:OTP|ओटीपी|पासवर्ड|पिन|पासकोड|सीवीवी).{0,45}(?:साझा\s*करें|भेजें|भेजो|बताएं|बताइए|दर्ज\s*करें|दे\s*दीजिए|दे\s*दो|लिखें|लिखिए)/i,
    explanation: 'A request for a password, OTP, PIN, or payment credential can give someone access to your accounts.',
    technique: 'Credential harvesting',
    consequence: 'Account takeover or unauthorized payments',
    severity: 5,
  },
  {
    id: 'impersonation',
    locale: 'hi',
    category: 'impersonation',
    expression: /(?:बैंक|आरबीआई|आयकर|पुलिस|कस्टम|सरकारी|खाता).{0,55}(?:बंद|ब्लॉक|निलंबित|केवाईसी|सत्यापित|अधिकारी|जमा)/i,
    explanation: 'The message invokes an organization or authority, but this message alone cannot verify who sent it.',
    technique: 'Authority impersonation',
    consequence: 'You may trust a fraudulent request or contact channel',
    severity: 3,
  },
  {
    id: 'urgency',
    locale: 'hi',
    category: 'urgency',
    expression: /(?:तुरंत|अभी|आज\s*ही|जल्दी|अंतिम\s*चेतावनी|समाप्त\s*हो|बंद\s*हो\s*जाएगा|निलंबित\s*हो\s*जाएगा)/i,
    explanation: 'A short deadline or threat can pressure you to act before checking the request independently.',
    technique: 'Artificial urgency',
    consequence: 'A rushed click, disclosure, or payment',
    severity: 3,
  },
  {
    id: 'unrealistic-reward',
    locale: 'hi',
    category: 'financial-pressure',
    expression: /(?:बधाई|मुबारक|आप\s+चुने\s+गए|चयनित|इनाम|पुरस्कार|लॉटरी|गारंटीड\s+लाभ|गारंटी\s+लाभ|दोगुना\s+पैसा)/i,
    explanation: 'An unexpected reward or unusually attractive return can be used to prompt unsafe engagement.',
    technique: 'Too-good-to-be-true lure',
    consequence: 'Payment, personal data, or account details may be requested',
    severity: 3,
  },
  {
    id: 'advance-payment',
    locale: 'hi',
    category: 'financial-pressure',
    expression: /(?:भुगतान|जमा|भेजें|भेजो|अदा\s+करें|देना).{0,55}(?:शुल्क|फीस|रुपये|पैसे|प्रोसेसिंग|प्रक्रिया)|(?:शुल्क|फीस|प्रोसेसिंग\s+फीस).{0,45}(?:भुगतान|जमा|भेजें|रुपये|पैसे|पहले)/i,
    explanation: 'An upfront payment tied to a reward, job, delivery, or account check warrants independent verification.',
    technique: 'Advance-fee request',
    consequence: 'Money may be transferred to an unverified recipient',
    severity: 4,
  },
  {
    id: 'emotional-pressure',
    locale: 'hi',
    category: 'emotional-manipulation',
    expression: /(?:किसी\s+को\s+मत\s+बताओ|किसी\s+से\s+मत\s+कहें|गुप्त\s+रखें|परिवार\s+की\s+आपात\s+स्थिति|गिरफ्तारी|पुलिस\s+कार्रवाई)/i,
    explanation: 'Fear, secrecy, or an emotional emergency can make it harder to pause and verify.',
    technique: 'Emotional manipulation',
    consequence: 'You may act without checking with a trusted person',
    severity: 3,
  },
  {
    id: 'credential-request',
    locale: 'kn',
    category: 'credentials',
    expression: /(?:OTP|ಒಟಿಪಿ|ಪಾಸ್‌ವರ್ಡ್|ಪಿನ್|ಪಾಸ್‌ಕೋಡ್|ಸಿವಿವಿ).{0,55}(?:ಹಂಚಿಕೊಳ್ಳಿ|ಕಳುಹಿಸಿ|ಹೇಳಿ|ನಮೂದಿಸಿ|ನೀಡಿ|ದಾಖಲಿಸಿ)/i,
    explanation: 'A request for a password, OTP, PIN, or payment credential can give someone access to your accounts.',
    technique: 'Credential harvesting',
    consequence: 'Account takeover or unauthorized payments',
    severity: 5,
  },
  {
    id: 'impersonation',
    locale: 'kn',
    category: 'impersonation',
    expression: /(?:ಬ್ಯಾಂಕ್|ಆರ್‌ಬಿಐ|ಆದಾಯ\s+ತೆರಿಗೆ|ಪೊಲೀಸ್|ಸರ್ಕಾರಿ|ಖಾತೆ).{0,60}(?:ನಿರ್ಬಂಧ|ಬ್ಲಾಕ್|ಮುಚ್ಚ|KYC|ಪರಿಶೀಲ|ಅಧಿಕಾರಿ|ಸ್ಥಗಿತ)/i,
    explanation: 'The message invokes an organization or authority, but this message alone cannot verify who sent it.',
    technique: 'Authority impersonation',
    consequence: 'You may trust a fraudulent request or contact channel',
    severity: 3,
  },
  {
    id: 'urgency',
    locale: 'kn',
    category: 'urgency',
    expression: /(?:ತಕ್ಷಣ|ಈಗಲೇ|ಇಂದೇ|ಕೊನೆಯ\s+ಎಚ್ಚರಿಕೆ|ಅವಧಿ\s+ಮುಗಿಯ|ನಿರ್ಬಂಧಿಸಲಾಗುತ್ತದೆ|ಮುಚ್ಚಲಾಗುತ್ತದೆ)/i,
    explanation: 'A short deadline or threat can pressure you to act before checking the request independently.',
    technique: 'Artificial urgency',
    consequence: 'A rushed click, disclosure, or payment',
    severity: 3,
  },
  {
    id: 'unrealistic-reward',
    locale: 'kn',
    category: 'financial-pressure',
    expression: /(?:ಅಭಿನಂದನೆಗಳು|ನೀವು\s+ಆಯ್ಕೆಯಾಗಿದ್ದೀರಿ|ಬಹುಮಾನ|ಲಾಟರಿ|ಖಚಿತ\s+ಲಾಭ|ಗ್ಯಾರಂಟಿ\s+ಲಾಭ|ಹಣ\s+ದ್ವಿಗುಣ)/i,
    explanation: 'An unexpected reward or unusually attractive return can be used to prompt unsafe engagement.',
    technique: 'Too-good-to-be-true lure',
    consequence: 'Payment, personal data, or account details may be requested',
    severity: 3,
  },
  {
    id: 'advance-payment',
    locale: 'kn',
    category: 'financial-pressure',
    expression: /(?:ಪಾವತಿಸಿ|ಪಾವತಿ|ಕಳುಹಿಸಿ|ವರ್ಗಾಯಿಸಿ|ಜಮಾ).{0,60}(?:ಶುಲ್ಕ|ಫೀ|ರೂಪಾಯಿ|ಹಣ|ನೋಂದಣಿ|ಪ್ರಕ್ರಿಯೆ)|(?:ಶುಲ್ಕ|ಫೀ|ನೋಂದಣಿ\s+ಶುಲ್ಕ).{0,50}(?:ಪಾವತಿಸಿ|ಕಳುಹಿಸಿ|ವರ್ಗಾಯಿಸಿ|ಮೊದಲು)/i,
    explanation: 'An upfront payment tied to a reward, job, delivery, or account check warrants independent verification.',
    technique: 'Advance-fee request',
    consequence: 'Money may be transferred to an unverified recipient',
    severity: 4,
  },
  {
    id: 'emotional-pressure',
    locale: 'kn',
    category: 'emotional-manipulation',
    expression: /(?:ಯಾರಿಗೂ\s+ಹೇಳಬೇಡಿ|ರಹಸ್ಯವಾಗಿ\s+ಇರಿಸಿ|ಕುಟುಂಬದ\s+ತುರ್ತು\s+ಪರಿಸ್ಥಿತಿ|ಬಂಧನ|ಪೊಲೀಸ್\s+ಕ್ರಮ)/i,
    explanation: 'Fear, secrecy, or an emotional emergency can make it harder to pause and verify.',
    technique: 'Emotional manipulation',
    consequence: 'You may act without checking with a trusted person',
    severity: 3,
  },
]

const suspiciousShorteners = new Set(['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'is.gd', 'rb.gy'])

function indicatorFromMatch(rule, phrase) {
  return {
    id: rule.locale ? `${rule.id}-${rule.locale}` : rule.id,
    category: rule.category,
    phrase,
    explanation: rule.explanation,
    technique: rule.technique,
    consequence: rule.consequence,
    severity: rule.severity,
    source: 'rules',
  }
}

function isProtectiveContext(text, match) {
  const before = text.slice(Math.max(0, match.index - 80), match.index)
  const after = text.slice(match.index + match[0].length, match.index + match[0].length + 40)
  return /^\s*(?:never|don't|do not|must not|should not|avoid)\b/i.test(match[0])
    || /\b(?:never|don't|do not|must not|should not|avoid)\b[\s\S]{0,55}$/i.test(before)
    || /^\s*(?:not|never|under no circumstances)\b/i.test(after)
    || /^\s*(?:न\s*(?:करें|करो|दें|दो)|मत\s*(?:करें|करो|दें|दो))/i.test(after)
    || /^\s*(?:ಬೇಡ|ಬೇಡಿ|ಬಾರದು|ಮಾಡಬೇಡಿ)/i.test(after)
}

function inspectUrls(text) {
  const found = []
  const urlExpression = /\b(?:https?:\/\/|www\.)[^\s<>"']+|\b[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(?:\/[^\s<>"']*)?/gi
  for (const match of text.matchAll(urlExpression)) {
    const raw = match[0].replace(/[),.!?]+$/, '')
    let parsed
    try {
      parsed = new URL(raw.startsWith('www.') ? `https://${raw}` : raw.includes('://') ? raw : `https://${raw}`)
    } catch {
      found.push(indicatorFromMatch({
        id: 'malformed-url',
        category: 'url-warning',
        explanation: 'This link does not have a recognizable web address format. Do not open it to find out where it leads.',
        technique: 'Deceptive or malformed link',
        consequence: 'The destination cannot be assessed from the text alone',
        severity: 3,
      }, raw))
      continue
    }

    const host = parsed.hostname.toLowerCase()
    if (isReservedDomain(host)) continue
    if (parsed.protocol === 'http:') {
      found.push(indicatorFromMatch({
        id: 'unencrypted-url',
        category: 'url-warning',
        explanation: 'This link uses HTTP rather than HTTPS. That alone does not prove fraud, but it does not provide an encrypted connection.',
        technique: 'Insecure link',
        consequence: 'Information entered on the site may not be protected in transit',
        severity: 2,
      }, raw))
    }
    if (host.startsWith('xn--') || host.split('.').some((label) => label.startsWith('xn--'))) {
      found.push(indicatorFromMatch({
        id: 'encoded-domain',
        category: 'url-warning',
        explanation: 'The domain contains an internationalized label that can resemble other characters. Check the address carefully.',
        technique: 'Potentially look-alike domain',
        consequence: 'A visually similar address could lead to an unintended site',
        severity: 3,
      }, raw))
    }
    if (suspiciousShorteners.has(host)) {
      found.push(indicatorFromMatch({
        id: 'shortened-url',
        category: 'url-warning',
        explanation: 'This is a shortened link, so its final destination is not visible here. No destination lookup was performed.',
        technique: 'Destination obscuring',
        consequence: 'You cannot confirm the destination from the shortened address alone',
        severity: 2,
      }, raw))
    }
    if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(host)) {
      found.push(indicatorFromMatch({
        id: 'ip-url',
        category: 'url-warning',
        explanation: 'The link uses a numeric IP address instead of a recognizable domain name.',
        technique: 'Unusual destination',
        consequence: 'The destination is harder to identify and independently verify',
        severity: 3,
      }, raw))
    }
  }
  return found
}

function inspectSuppliedEmailHeaders(text) {
  const from = text.match(/^\s*From:\s*(.+)$/im)
  const replyTo = text.match(/^\s*Reply-To:\s*(.+)$/im)
  if (!from || !replyTo) return []

  const domainOf = (value) => value.match(/[a-z0-9._%+-]+@([a-z0-9.-]+\.[a-z]{2,})/i)?.[1]?.toLowerCase()
  const fromDomain = domainOf(from[1])
  const replyDomain = domainOf(replyTo[1])
  if (!fromDomain || !replyDomain || fromDomain === replyDomain) return []

  return [indicatorFromMatch({
    id: 'reply-to-mismatch',
    category: 'impersonation',
    explanation: 'The supplied Reply-To domain differs from the From domain. This can be legitimate, but verify the sender using a separate official channel.',
    technique: 'Reply-address mismatch',
    consequence: 'A reply may be directed to an unrelated or unverified account',
    severity: 3,
  }, replyTo[0].trim())]
}

export function calculateRisk(indicators) {
  const strongestByCategory = new Map()
  for (const indicator of indicators) {
    if (!indicator || typeof indicator !== 'object') continue
    const severity = Number.isFinite(indicator.severity) ? Math.max(0, Math.min(5, indicator.severity)) : 0
    const baseWeight = severity * 7
    const contribution = indicator.source === 'ai' ? Math.round(baseWeight * 0.75) : baseWeight
    const category = typeof indicator.category === 'string' ? indicator.category : 'other'
    strongestByCategory.set(
      category,
      Math.max(strongestByCategory.get(category) ?? 0, contribution),
    )
  }
  return Math.min(98, [...strongestByCategory.values()].reduce((total, contribution) => total + contribution, 0))
}

export function classifyRisk(score) {
  if (score >= 76) return 'Critical'
  if (score >= 51) return 'High'
  if (score >= 26) return 'Elevated'
  return 'Low'
}

export function analyzeLocally(text) {
  const indicators = []
  for (const rule of patterns) {
    const match = text.match(rule.expression)
    if (match && !isProtectiveContext(text, match)) indicators.push(indicatorFromMatch(rule, match[0]))
  }
  indicators.push(...inspectUrls(text))
  indicators.push(...inspectSuppliedEmailHeaders(text))
  const riskScore = calculateRisk(indicators)
  return {
    riskScore,
    classification: classifyRisk(riskScore),
    category: inferCategory(indicators),
    summary: indicators.length
      ? 'This content contains signals worth checking before you respond, click, or pay.'
      : 'No significant warning signs detected',
    indicators,
    recommendedActions: recommendedActions(indicators, text),
    limitations: [
      'The score is an estimate based on available text, not a verified probability or a guarantee of safety.',
      'No suspicious URL was opened and no website reputation, domain age, or blacklist checks were performed.',
      'A message can be harmful even when automated checks do not detect a warning sign.',
    ],
    source: 'rules',
  }
}

function inferCategory(indicators) {
  if (!indicators.length) return 'No significant warning signs detected'
  if (indicators.some(({ category }) => category === 'credentials')) return 'Credential theft'
  if (indicators.some(({ category }) => category === 'url-warning')) return 'Suspicious link'
  if (indicators.some(({ category }) => category === 'financial-pressure')) return 'Payment or reward scam'
  if (indicators.some(({ category }) => category === 'impersonation')) return 'Possible impersonation'
  if (indicators.some(({ category }) => category === 'urgency')) return 'Social engineering'
  return 'Suspicious communication'
}

function recommendedActions(indicators, text) {
  if (!indicators.length) {
    return [/\b(?:https?:\/\/|www\.)|[a-z0-9][a-z0-9.-]*\.[a-z]{2,}/i.test(text) ? 'url_not_verified' : 'no_specific_action']
  }
  const categories = new Set(indicators.map(({ category }) => category))
  const ids = new Set(indicators.map(({ id }) => id.replace(/-(?:hi|kn)$/, '')))
  const actions = []
  if (categories.has('credentials')) actions.push('never_share')
  if (categories.has('url-warning')) actions.push('do_not_click')
  if (ids.has('advance-payment') || ids.has('financial-instruction')) actions.push('do_not_pay')
  const needsPause = ['impersonation', 'urgency', 'emotional-manipulation'].some((category) => categories.has(category))
    || (categories.has('financial-pressure') && !ids.has('advance-payment') && !ids.has('financial-instruction'))
  if (needsPause) actions.push('pause_and_verify')
  if (/\b(?:bank|banking|RBI|UPI)\b|बैंक|ಬ್ಯಾಂಕ್/i.test(text) && (categories.has('credentials') || categories.has('financial-pressure'))) actions.push('contact_bank')
  if (!actions.length) actions.push('verify_separately')
  return [...new Set(actions)]
}

const allowedCategories = new Set([
  'credentials',
  'impersonation',
  'urgency',
  'financial-pressure',
  'emotional-manipulation',
  'url-warning',
  'other',
])

function isUrlOnlyPhrase(phrase) {
  const value = phrase.trim().replace(/[),.!?]+$/, '')
  if (!/^(?:https?:\/\/|www\.)/i.test(value) && !/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(?:\/|$)/i.test(value)) return false
  try {
    const url = new URL(value.startsWith('www.') || !value.includes('://') ? `https://${value}` : value)
    return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname)
  } catch {
    return false
  }
}

function hasCategoryEvidenceCue(category, phrase) {
  const cues = {
    credentials: /(?:(?:otp|one[- ]time|password|passcode|pin|cvv|login details|credentials|ओटीपी|पासवर्ड|पिन|ಪಾಸ್‌ವರ್ಡ್|ಒಟಿಪಿ|ಪಿನ್).{0,55}(?:share|send|verify|confirm|provide|enter|update|tell|give|submit|forward|hand over|reveal|साझा|भेजें|भेजो|बताएं|बताइए|दर्ज|दे\s|ಹಂಚಿಕೊಳ್ಳಿ|ಕಳುಹಿಸಿ|ಹೇಳಿ|ನಮೂದಿಸಿ|ನೀಡಿ|ದಾಖಲಿಸಿ)|(?:share|send|verify|confirm|provide|enter|update|tell|give|submit|forward|hand over|reveal|साझा|भेजें|भेजೋ|बताएं|बताइए|दर्ज|ಹಂಚಿಕೊಳ್ಳಿ|ಕಳುಹಿಸಿ|ಹೇಳಿ|ನಮೂದಿಸಿ|ನೀಡಿ|ದಾಖಲಿಸಿ).{0,55}(?:otp|one[- ]time|password|passcode|pin|cvv|login details|credentials|ओटीपी|पासवर्ड|पिन|ಪಾಸ್‌ವರ್ಡ್|ಒಟಿಪಿ|ಪಿನ್))/i,
    impersonation: /(?:bank|banking|RBI|police|government|courier|support team|KYC|बैंक|आरबीआई|पुलिस|सरकारी|ಬ್ಯಾಂಕ್|ಆರ್‌ಬಿಐ|ಪೊಲೀಸ್|ಸರ್ಕಾರಿ|ಖಾತೆ).{0,60}(?:blocked|suspend|verify|payment required|KYC|बंद|ब्लॉक|निलंबित|सत्यापित|केवाईसी|ನಿರ್ಬಂಧ|ಬ್ಲಾಕ್|ಪರಿಶೀಲ)/i,
    urgency: /(?:urgent|immediately|last chance|final warning|expires? today|will be blocked|will be suspended|तुरंत|अभी|अंतिम चेतावनी|बंद हो जाएगा|ತಕ್ಷಣ|ಈಗಲೇ|ಕೊನೆಯ ಎಚ್ಚರಿಕೆ|ನಿರ್ಬಂಧಿಸಲಾಗುತ್ತದೆ)/i,
    'financial-pressure': /(?:\b(?:pay|payment|transfer|send money|deposit)\b.{0,55}\b(?:fee|tax|processing|advance|UPI|account|money)\b|\b(?:processing|advance|delivery|verification)\s+(?:fee|payment|charge)\b|\b(?:won|claim)\b.{0,45}\b(?:prize|reward|cash|gift|lottery)\b|guaranteed returns?|double your money|(?:₹|रुपये|रु\.?).{0,20}(?:शुल्क|फीस|भुगतान)|(?:शुल्क|फीस).{0,25}(?:जमा|भुगतान|भेजें|अभी)|(?:ಶುಲ್ಕ|ಫೀ).{0,30}(?:ಪಾವತಿಸಿ|ಕಳುಹಿಸಿ|ವರ್ಗಾಯಿಸಿ)|ಬಹುಮಾನ.{0,35}(?:ಪಡೆಯಲು|ಪಾವತಿಸಿ))/i,
    'emotional-manipulation': /(?:secret|don't tell|family emergency|arrest|legal action|only you can help|गुप्त|मत बताओ|आपात स्थिति|गिरफ्तारी|ರಹಸ್ಯ|ಯಾರಿಗೂ ಹೇಳಬೇಡಿ|ತುರ್ತು ಪರಿಸ್ಥಿತಿ|ಬಂಧನ)/i,
  }
  return cues[category]?.test(phrase) ?? false
}

export function mergeAiAnalysis(local, ai, originalText) {
  if (!ai || typeof ai !== 'object' || !Array.isArray(ai.indicators)) return local
  const indicators = [...local.indicators]
  for (const item of ai.indicators.slice(0, 8)) {
    if (!item || typeof item.phrase !== 'string' || typeof item.explanation !== 'string') continue
    const quote = item.phrase.trim()
    const originalLower = originalText.toLocaleLowerCase()
    const candidateStart = originalLower.indexOf(quote.toLocaleLowerCase())
    if (quote.length < 3 || candidateStart < 0) continue
    if (isProtectiveContext(originalText, { index: candidateStart, 0: quote })) continue
    if (!allowedCategories.has(item.category) || item.category === 'url-warning' || item.category === 'other') continue
    if (isUrlOnlyPhrase(quote) || !hasCategoryEvidenceCue(item.category, quote)) continue
    const rawSeverity = Number.isInteger(item.severity) ? item.severity : 2
    if (rawSeverity < 2) continue
    const candidate = {
      id: `ai-${indicators.filter(({ source }) => source === 'ai').length + 1}`,
      category: item.category,
      phrase: quote,
      explanation: item.explanation.slice(0, 320),
      technique: typeof item.technique === 'string' ? item.technique.slice(0, 100) : 'Potential manipulation',
      consequence: typeof item.consequence === 'string' ? item.consequence.slice(0, 160) : 'Possible financial or privacy harm',
      severity: Math.min(3, rawSeverity),
      source: 'ai',
    }
    const candidateEnd = candidateStart + quote.length
    const overlapsExistingEvidence = indicators.some((existing) => {
      const existingStart = originalLower.indexOf(existing.phrase.toLocaleLowerCase())
      if (existingStart < 0) return false
      const overlap = Math.max(0, Math.min(candidateEnd, existingStart + existing.phrase.length) - Math.max(candidateStart, existingStart))
      const overlapRatio = overlap / Math.min(quote.length, existing.phrase.length)
      return overlapRatio >= 0.5 && (existing.category === candidate.category || overlap === quote.length)
    })
    if (overlapsExistingEvidence) continue
    indicators.push({
      ...candidate,
    })
  }
  const riskScore = calculateRisk(indicators)
  return {
    ...local,
    riskScore,
    classification: classifyRisk(riskScore),
    category: inferCategory(indicators),
    summary: indicators.length
      ? 'This content contains signals worth checking before you respond, click, or pay.'
      : 'No significant warning signs detected',
    indicators,
    recommendedActions: recommendedActions(indicators, originalText),
    source: 'hybrid',
  }
}
