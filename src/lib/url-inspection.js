const commonCompoundSuffixes = new Set([
  'co.in', 'com.in', 'net.in', 'org.in', 'co.uk', 'org.uk', 'com.au', 'net.au',
  'co.nz', 'com.sg', 'com.br', 'co.jp',
])

const sensitiveQueryKey = /(?:token|secret|auth|session|password|passwd|otp|code|key|credential)/i
const reservedDomains = ['example', 'invalid', 'test', 'localhost', 'example.com', 'example.net', 'example.org']

export function isReservedDomain(hostname) {
  const host = String(hostname ?? '').toLowerCase().replace(/\.$/, '')
  return reservedDomains.some((domain) => host === domain || host.endsWith(`.${domain}`))
}

export function inspectUrlStructure(input) {
  const raw = String(input ?? '').trim()
  if (!raw) return { valid: false, error: 'Enter a URL or hostname to inspect.' }
  if (raw.length > 2048) return { valid: false, error: 'This URL is longer than the 2,048-character local inspection limit.' }

  let url
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`)
  } catch {
    return { valid: false, error: 'This is not a recognizable URL. No network request was made.' }
  }
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    return { valid: false, error: 'Only HTTP and HTTPS web addresses can be inspected.' }
  }

  const hostname = url.hostname.toLowerCase()
  const reservedDomain = isReservedDomain(hostname)
  const labels = hostname.split('.').filter(Boolean)
  const lastTwo = labels.slice(-2).join('.')
  const suffixLength = commonCompoundSuffixes.has(lastTwo) ? 2 : 1
  const domainLength = Math.min(labels.length, suffixLength + 1)
  const domain = labels.slice(-domainLength).join('.')
  const subdomain = labels.slice(0, -domainLength).join('.') || '(none)'
  const encoded = /%[0-9a-f]{2}/i.test(raw)
  let decoded = ''
  if (encoded) {
    const displayUrl = new URL(url.href)
    if (displayUrl.username) displayUrl.username = '[redacted]'
    if (displayUrl.password) displayUrl.password = '[redacted]'
    const displayQuery = new URLSearchParams()
    for (const [key, value] of displayUrl.searchParams) {
      displayQuery.append(key, sensitiveQueryKey.test(key) ? '[redacted in display]' : value)
    }
    displayUrl.search = displayQuery.toString()
    try {
      decoded = decodeURIComponent(displayUrl.href)
    } catch {
      decoded = 'Some percent-encoded characters could not be decoded.'
    }
  }

  const query = [...url.searchParams.entries()].map(([key, value]) => ({
    key,
    value: sensitiveQueryKey.test(key) ? '[redacted in display]' : value,
  }))
  const warnings = []
  if (url.username || url.password) {
    warnings.push(`Contains non-empty URL user information before the hostname. The actual destination is the parsed hostname: ${hostname}. This can be misleading, but does not by itself prove that the URL is malicious.`)
  }
  if (!reservedDomain) {
    if (url.protocol === 'http:') warnings.push('Uses HTTP rather than HTTPS. This does not by itself prove a site is fraudulent.')
    if (hostname.split('.').some((label) => label.startsWith('xn--'))) warnings.push('Contains an internationalized (punycode) hostname label; inspect it carefully.')
    if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname)) warnings.push('Uses a numeric IPv4 hostname rather than a familiar domain name.')
    if (hostname.length > 60) warnings.push('The hostname is unusually long and may be difficult to read accurately.')
    if (url.port) warnings.push(`Uses a non-default port (${url.port}). This is a structural observation, not a verdict.`)
  }

  return {
    valid: true,
    reservedDomain,
    protocol: url.protocol,
    hostname,
    domain,
    subdomain,
    path: url.pathname || '/',
    query,
    fragment: url.hash || '(none)',
    encoded,
    decoded,
    warnings,
    notes: [
      'Inspection is performed locally from the text you entered. The URL was not opened or fetched.',
      ...(reservedDomain ? ['This hostname uses a reserved example or testing namespace; its appearance is not evidence of a live or malicious website.'] : []),
      'The domain split is a best-effort display aid; public-suffix rules can make some boundaries ambiguous.',
      'This structural view does not check website content, ownership, reputation, domain age, or blacklist status.',
    ],
  }
}
