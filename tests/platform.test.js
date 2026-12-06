import test from 'node:test'
import assert from 'node:assert/strict'
import { articleCategories, scamArticles } from '../src/data/articles.js'
import { simulationScenarios } from '../src/data/scenarios.js'
import { inspectUrlStructure } from '../src/lib/url-inspection.js'

test('URL microscope explains structure locally and masks sensitive query values', () => {
  const inspected = inspectUrlStructure('https://offers.example.co.in.shop.example/path/%2F?session=private-value&source=message')
  assert.equal(inspected.valid, true)
  assert.equal(inspected.protocol, 'https:')
  assert.equal(inspected.hostname, 'offers.example.co.in.shop.example')
  assert.equal(inspected.query[0].value, '[redacted in display]')
  assert.equal(inspected.query[1].value, 'message')
  assert.equal(inspected.encoded, true)
  assert.doesNotMatch(inspected.decoded, /private-value/)
  assert.match(inspected.notes.join(' '), /not opened or fetched/)
  assert.equal(inspectUrlStructure('https://%zz').valid, false)
  assert.equal(inspectUrlStructure('x'.repeat(2049)).valid, false)
})

test('URL microscope warns about user information without exposing credentials', () => {
  const inspected = inspectUrlStructure('https://trusted.example:super%2Dsecret@actual.example.com/path%2F?session=private%2Dtoken&source=message')
  const warning = inspected.warnings.find((item) => item.includes('user information'))

  assert.equal(inspected.hostname, 'actual.example.com')
  assert.match(warning, /actual destination is the parsed hostname: actual\.example\.com/)
  assert.match(warning, /does not by itself prove/)
  assert.doesNotMatch(JSON.stringify(inspected), /super(?:%2D|-)secret|private(?:%2D|-)token/i)
  assert.equal(inspected.query[0].value, '[redacted in display]')
  assert.equal(inspected.query[1].value, 'message')

  const reserved = inspectUrlStructure('https://user:password@service.example.invalid/path')
  assert.ok(reserved.warnings.some((item) => item.includes('user information')))

  const usernameOnly = inspectUrlStructure('https://user@actual.example.com/path')
  const passwordOnly = inspectUrlStructure('https://:private-password@actual.example.com/path')
  assert.ok(usernameOnly.warnings.some((item) => item.includes('user information')))
  assert.ok(passwordOnly.warnings.some((item) => item.includes('user information')))
  assert.doesNotMatch(JSON.stringify(passwordOnly), /private-password/)
})

test('URL microscope does not warn about URLs without user information', () => {
  const inspected = inspectUrlStructure('https://actual.example.com/path%2F?source=message')

  assert.equal(inspected.valid, true)
  assert.equal(inspected.hostname, 'actual.example.com')
  assert.deepEqual(inspected.warnings, [])
  assert.match(inspected.decoded, /actual\.example\.com\/path\//)
  assert.doesNotMatch(JSON.stringify(inspected), /user information|password/i)
})

test('URL microscope identifies reserved test domains without treating them as reputation findings', () => {
  const inspected = inspectUrlStructure('https://service.example.invalid/login')
  assert.equal(inspected.valid, true)
  assert.equal(inspected.reservedDomain, true)
  assert.deepEqual(inspected.warnings, [])
  assert.match(inspected.notes.join(' '), /reserved example or testing namespace/)
})

test('encyclopedia has twelve substantive guides with prevention and recovery guidance', () => {
  assert.equal(scamArticles.length, 12)
  assert.ok(articleCategories.length >= 8)
  for (const article of scamArticles) {
    assert.ok(article.description.length > 50)
    assert.ok(article.signs.length >= 3)
    assert.ok(article.example.toLocaleLowerCase().includes('fictional'))
    assert.ok(article.prevention.length >= 3)
    assert.ok(article.affected.length >= 2)
  }
})

test('simulation scenarios are fictional and each offers a safe response', () => {
  assert.equal(simulationScenarios.length, 6)
  for (const scenario of simulationScenarios) {
    assert.ok(scenario.prompt.length > 40)
    assert.ok(scenario.options.some((option) => option.safe))
    assert.ok(scenario.feedback.length > 50)
  }
})
