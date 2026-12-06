import { categoryCopy, localizedLimitations, safetyCopy } from './copy.js'

export function redactSensitiveText(value) {
  return String(value)
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED EMAIL]')
    .replace(/(?:\+?91[\s-]?)?[6-9]\d{9}\b/g, '[REDACTED PHONE]')
    .replace(/\b(?:\d[ -]*?){12,19}\b/g, '[REDACTED NUMBER]')
    .replace(/\b(?:otp|pin|password|passcode)\s*[:=-]?\s*\d{4,8}\b/gi, '[REDACTED CREDENTIAL]')
}

export async function createReportDocument(result, language = 'en') {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  const margin = 18
  const pageWidth = pdf.internal.pageSize.getWidth()
  let y = 22
  const write = (text, size = 10, gap = 6, color = [47, 57, 72]) => {
    pdf.setFontSize(size)
    pdf.setTextColor(...color)
    const lines = pdf.splitTextToSize(redactSensitiveText(text), pageWidth - margin * 2)
    if (y + lines.length * (size * 0.48) > 278) {
      pdf.addPage()
      y = 20
    }
    pdf.text(lines, margin, y)
    y += lines.length * (size * 0.48) + gap
  }

  pdf.setFillColor(7, 18, 30)
  pdf.rect(0, 0, pageWidth, 42, 'F')
  pdf.setTextColor(229, 248, 255)
  pdf.setFontSize(18)
  pdf.text('TRUSTLENS AI', margin, 19)
  pdf.setFontSize(9)
  pdf.setTextColor(111, 214, 231)
  pdf.text('DIGITAL SAFETY INVESTIGATION', margin, 30)
  y = 54
  write(`Investigation date: ${new Date().toLocaleString()}`)
  write(`Risk estimate: ${result.riskScore}/100 — ${result.classification}`, 15, 8, [16, 117, 106])
  write(`Suspected category: ${categoryCopy[language]?.[result.category] || result.category}`, 11)
  write(`Analysis mode: ${result.source === 'rules' ? 'Local rules-based analysis' : 'Hybrid rules and AI analysis'}`)
  write('Detected indicators', 13, 7, [11, 40, 61])
  if (!result.indicators.length) write('No indicators were identified by this analysis.')
  for (const item of result.indicators) {
    write(`• ${redactSensitiveText(item.phrase)} — ${item.explanation}`, 10, 4)
    write(`  Technique: ${item.technique}. Potential consequence: ${item.consequence}.`, 9, 6, [90, 101, 114])
  }
  write('Recommended safety actions', 13, 7, [11, 40, 61])
  for (const action of result.recommendedActions) {
    write(`• ${safetyCopy[language]?.[action] || safetyCopy.en[action] || action.replaceAll('_', ' ')}`, 10, 3)
  }
  write('Limitations', 13, 7, [11, 40, 61])
  for (const limitation of localizedLimitations[language] || result.limitations) write(`• ${limitation}`, 9, 4)
  write(`Language preference: ${language.toUpperCase()}`, 8, 2, [100, 110, 125])
  return pdf
}

export async function downloadReport(result, language = 'en') {
  const pdf = await createReportDocument(result, language)
  pdf.save('trustlens-investigation-report.pdf')
}
