import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeLocally, calculateRisk, classifyRisk, mergeAiAnalysis } from '../src/lib/analyze.js'
import { detectionCorpus } from './fixtures/detection-corpus.js'

test('benign text remains low risk without fabricated indicators', () => {
  const result = analyzeLocally('https://www.google.com')
  assert.equal(result.riskScore, 0)
  assert.equal(result.classification, 'Low')
  assert.equal(result.category, 'No significant warning signs detected')
  assert.equal(result.summary, 'No significant warning signs detected')
  assert.equal(result.indicators.length, 0)
  assert.deepEqual(result.recommendedActions, ['url_not_verified'])
})

test('ordinary HTTPS and reserved fictional domains do not create URL-risk evidence', () => {
  for (const url of ['https://www.google.com', 'https://example.invalid/path', 'https://example.test']) {
    const result = analyzeLocally(url)
    assert.equal(result.riskScore, 0, url)
    assert.equal(result.category, 'No significant warning signs detected', url)
    assert.equal(result.indicators.length, 0, url)
  }
  const suspiciousMessage = analyzeLocally('Your bank account will be blocked. Share your OTP at https://example.invalid/verify')
  assert.ok(suspiciousMessage.indicators.some(({ category }) => category === 'credentials'))
  assert.ok(!suspiciousMessage.indicators.some(({ category }) => category === 'url-warning'))
})

test('HTTP is reported only as an encryption observation, not a verified scam verdict', () => {
  const result = analyzeLocally('http://www.google.com')
  assert.equal(result.riskScore, 14)
  assert.equal(result.classification, 'Low')
  assert.equal(result.category, 'Suspicious link')
  assert.deepEqual(result.indicators.map(({ id }) => id), ['unencrypted-url'])
  assert.ok(result.recommendedActions.includes('do_not_click'))
  assert.match(result.indicators[0].explanation, /does not prove fraud/)
})

test('detects an OTP request, pressure, and an advance payment', () => {
  const result = analyzeLocally('Your bank account will be blocked. Share your OTP immediately and pay the verification fee.')
  assert.ok(result.indicators.some(({ id }) => id === 'credential-request'))
  assert.ok(result.indicators.some(({ id }) => id === 'urgency'))
  assert.ok(result.indicators.some(({ id }) => id === 'advance-payment'))
  assert.ok(result.riskScore >= 51)
})

test('flags malformed and shortened links without visiting them', () => {
  const malformed = analyzeLocally('Open https://%zz.invalid/ today')
  const shortened = analyzeLocally('Review https://bit.ly/offer')
  assert.ok(malformed.indicators.some(({ id }) => id === 'malformed-url'))
  assert.ok(shortened.indicators.some(({ id }) => id === 'shortened-url'))
})

test('inspects only supplied email fields and flags mismatched reply domains', () => {
  const suspicious = analyzeLocally('From: Billing <team@bank.example>\nReply-To: collect@other.example\n\nReview your account.')
  const benign = analyzeLocally('From: Billing <team@bank.example>\nReply-To: help@bank.example\n\nReview your account.')
  assert.ok(suspicious.indicators.some(({ id, phrase }) => id === 'reply-to-mismatch' && phrase.startsWith('Reply-To:')))
  assert.ok(!benign.indicators.some(({ id }) => id === 'reply-to-mismatch'))
})

test('analyzes a multi-message conversation as supplied text', () => {
  const result = analyzeLocally('Agent: Your account will be blocked today.\nAgent: Share your OTP immediately.')
  assert.ok(result.indicators.some(({ id }) => id === 'credential-request'))
  assert.ok(result.indicators.some(({ id }) => id === 'urgency'))
})

test('risk score is bounded and classification thresholds are stable', () => {
  assert.equal(calculateRisk(Array.from({ length: 30 }, () => ({ category: 'credentials', severity: 5 }))), 35)
  assert.equal(classifyRisk(51), 'High')
  assert.equal(classifyRisk(100), 'Critical')
})

test('AI cannot turn an ordinary URL into evidence or override the evidence-derived verdict', () => {
  const content = 'https://www.google.com'
  const local = analyzeLocally(content)
  const merged = mergeAiAnalysis(local, {
    summary: 'This website is suspicious.',
    category: 'Credential theft',
    indicators: [{
      phrase: 'https://www.google.com',
      category: 'url-warning',
      explanation: 'A URL is present.',
      technique: 'Suspicious link',
      consequence: 'Possible harm',
      severity: 1,
    }],
  }, content)
  assert.equal(merged.riskScore, 0)
  assert.equal(merged.category, 'No significant warning signs detected')
  assert.equal(merged.summary, 'No significant warning signs detected')
  assert.equal(merged.indicators.length, 0)
  assert.deepEqual(merged.recommendedActions, ['url_not_verified'])

  const protectiveText = 'Never share your OTP with anyone.'
  const protective = mergeAiAnalysis(analyzeLocally(protectiveText), {
    indicators: [{
      phrase: 'share your OTP',
      category: 'credentials',
      explanation: 'A credential request.',
      technique: 'Credential harvesting',
      consequence: 'Account access',
      severity: 5,
    }],
  }, protectiveText)
  assert.equal(protective.indicators.length, 0)
  assert.equal(protective.riskScore, 0)
})

test('overlapping local and AI evidence counts once and keeps the local explanation', () => {
  const content = 'Your bank account will be blocked today. Share your OTP immediately.'
  const local = analyzeLocally(content)
  const merged = mergeAiAnalysis(local, {
    summary: 'The OTP is suspicious.',
    category: 'Unrelated AI category',
    indicators: [
      { phrase: 'Share your OTP immediately', category: 'credentials', explanation: 'A request for a code.', technique: 'Credential request', consequence: 'Account access', severity: 5 },
      { phrase: 'today. Share your OTP', category: 'credentials', explanation: 'Overlapping quote.', technique: 'Another credential request', consequence: 'Account access', severity: 5 },
    ],
  }, content)
  assert.equal(merged.indicators.filter(({ category }) => category === 'credentials').length, 1)
  assert.equal(merged.indicators.find(({ category }) => category === 'credentials').source, 'rules')
  assert.equal(merged.riskScore, local.riskScore)
  assert.equal(merged.category, local.category)
})

test('novel quoted AI evidence contributes a capped, evidence-derived score', () => {
  const content = 'Forward the passcode to the caller.'
  const local = analyzeLocally(content)
  const merged = mergeAiAnalysis(local, {
    summary: 'This is a low-risk scheduling note.',
    category: 'Social engineering',
    indicators: [{
      phrase: 'Forward the passcode',
      category: 'credentials',
      explanation: 'A request to relay a credential could expose account access.',
      technique: 'Credential disclosure',
      consequence: 'The passcode could be misused',
      severity: 5,
    }],
  }, content)
  assert.equal(merged.indicators.length, 1)
  assert.equal(merged.indicators[0].source, 'ai')
  assert.equal(merged.indicators[0].severity, 3)
  assert.equal(merged.riskScore, 16)
  assert.equal(merged.classification, 'Low')
  assert.equal(merged.category, 'Credential theft')
  assert.notEqual(merged.summary, 'This is a low-risk scheduling note.')
})

test('curated detection corpus covers 36 benign and fictional suspicious examples', (t) => {
  const counts = { truePositive: 0, trueNegative: 0, falsePositive: 0, falseNegative: 0 }
  for (const item of detectionCorpus) {
    const result = analyzeLocally(item.content)
    const detected = result.indicators.length > 0
    assert.equal(result.riskScore, calculateRisk(result.indicators), item.content)
    assert.equal(result.classification, classifyRisk(result.riskScore), item.content)
    if (!detected) {
      assert.equal(result.category, 'No significant warning signs detected', item.content)
      assert.equal(result.summary, 'No significant warning signs detected', item.content)
      assert.ok(!result.recommendedActions.some((action) => ['do_not_click', 'never_share', 'do_not_pay'].includes(action)), item.content)
    }
    if (item.expected && detected) counts.truePositive += 1
    else if (!item.expected && !detected) counts.trueNegative += 1
    else if (detected) counts.falsePositive += 1
    else counts.falseNegative += 1
  }
  t.diagnostic(`Fixture results (${detectionCorpus.length} cases; EN/HI/KN): ${JSON.stringify(counts)}`)
  assert.equal(detectionCorpus.length, 36)
  assert.equal(new Set(detectionCorpus.map(({ language }) => language)).size, 3)
  assert.equal(counts.falsePositive, 0)
  assert.equal(counts.falseNegative, 0)
})

test('AI evidence must quote the submitted content before it is accepted', () => {
  const text = 'Send the OTP now'
  const local = analyzeLocally(text)
  const merged = mergeAiAnalysis(local, {
    summary: 'Check the request.',
    category: 'Credential theft',
    indicators: [
      { phrase: 'Send the OTP', category: 'credentials', explanation: 'Requests a one-time code.', severity: 5 },
      { phrase: 'your account is safe', category: 'other', explanation: 'Invented quote.', severity: 4 },
    ],
  }, text)
  assert.equal(merged.indicators.filter(({ source }) => source === 'ai').length, 0)
  assert.equal(merged.source, 'hybrid')
})

test('recommendations reflect the detected evidence rather than generic defaults', () => {
  const plainText = analyzeLocally('The library opens at nine on Monday.')
  const url = analyzeLocally('https://www.google.com')
  const credential = analyzeLocally('Share your OTP immediately.')
  const payment = analyzeLocally('Pay the processing fee today.')
  const reward = analyzeLocally('Congratulations, you won a prize.')
  assert.deepEqual(plainText.recommendedActions, ['no_specific_action'])
  assert.deepEqual(url.recommendedActions, ['url_not_verified'])
  assert.ok(credential.recommendedActions.includes('never_share'))
  assert.ok(!credential.recommendedActions.includes('do_not_pay'))
  assert.ok(payment.recommendedActions.includes('do_not_pay'))
  assert.ok(reward.recommendedActions.includes('pause_and_verify'))
  assert.ok(!reward.recommendedActions.includes('do_not_pay'))
})
