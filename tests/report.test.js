import test from 'node:test'
import assert from 'node:assert/strict'
import { createReportDocument, redactSensitiveText } from '../src/lib/report.js'

test('report redaction masks likely contact, credential, and card data', () => {
  const redacted = redactSensitiveText('Reach me at person@example.com or 9876543210. OTP: 123456. Card 4111 1111 1111 1111')
  assert.match(redacted, /\[REDACTED EMAIL\]/)
  assert.match(redacted, /\[REDACTED PHONE\]/)
  assert.match(redacted, /\[REDACTED CREDENTIAL\]/)
  assert.match(redacted, /\[REDACTED NUMBER\]/)
  assert.doesNotMatch(redacted, /person@example\.com|9876543210|4111 1111 1111 1111/)
})

test('investigation report builder returns a valid PDF document', async () => {
  const report = await createReportDocument({
    riskScore: 70,
    classification: 'High',
    category: 'Credential theft',
    source: 'rules',
    indicators: [{
      phrase: 'person@example.com',
      explanation: 'A credential request can put an account at risk.',
      technique: 'Credential harvesting',
      consequence: 'Account takeover',
    }],
    recommendedActions: ['never_share'],
    limitations: ['This is an estimate.'],
  })
  const bytes = report.output('arraybuffer')
  assert.ok(bytes.byteLength > 100)
  const contents = new TextDecoder().decode(bytes)
  assert.equal(contents.slice(0, 5), '%PDF-')
  assert.match(contents, /\[REDACTED EMAIL\]/)
  assert.doesNotMatch(contents, /person@example\.com/)
})
