import qrcode from 'qrcode-generator'

/**
 * QR Studio: design model, payload builders and a canvas renderer.
 *
 * The QR code carries its content directly (text, Wi-Fi credentials or a
 * contact card), so scanning never redirects anywhere. Everything is drawn on
 * a single canvas, which is also what gets exported as a PNG.
 */

const textEncoder = new TextEncoder()

// qrcode-generator ships with a latin-1 byte encoder. Replace it with UTF-8 so
// Persian, Arabic and emoji survive the trip into the QR payload.
qrcode.stringToBytes = (value) => Array.from(textEncoder.encode(String(value)))

const STORAGE_VERSION = 1

export const FORMATS = [
  {
    id: 'square',
    label: 'مربع',
    detail: '1080 × 1080',
    note: 'پست شبکهٔ اجتماعی',
    width: 1080,
    height: 1080,
  },
  {
    id: 'card',
    label: 'کارت اعتباری',
    detail: '85.6 × 54 mm',
    note: 'اندازهٔ کیف پول',
    width: 1080,
    height: 681,
  },
  {
    id: 'a4',
    label: 'چاپ A4',
    detail: '210 × 297 mm',
    note: 'تابلوی میز',
    width: 1240,
    height: 1754,
  },
  {
    id: 'story',
    label: 'استوری',
    detail: '1080 × 1920',
    note: 'صفحهٔ عمودی',
    width: 1080,
    height: 1920,
  },
]

export const FRAMES = [
  { id: 'none', label: 'بدون قاب', hint: 'پس‌زمینهٔ تمام‌صفحه' },
  { id: 'card', label: 'کارت', hint: 'سایهٔ ملایم و گوشهٔ گرد' },
  { id: 'ticket', label: 'بلیت', hint: 'بریدگی و خط برش' },
  { id: 'ribbon', label: 'روبان', hint: 'نوار رنگی در بالای کارت' },
  { id: 'classic', label: 'کلاسیک', hint: 'خطوط نازک و گوشه‌های تزئینی' },
]

export const MODULE_STYLES = [
  { id: 'square', label: 'مربع', hint: 'ماژول‌های شارپ' },
  { id: 'rounded', label: 'گرد', hint: 'ماژول‌های نرم' },
  { id: 'dots', label: 'نقطه‌ای', hint: 'ماژول‌های دایره‌ای' },
]

export const CONTENT_TYPES = [
  { id: 'text', label: 'متن' },
  { id: 'url', label: 'لینک' },
  { id: 'wifi', label: 'وای‌فای' },
  { id: 'contact', label: 'مخاطب' },
]

export const PALETTES = [
  {
    id: 'paper',
    label: 'کاغذ',
    colors: { ink: '#1b1b18', accent: '#1d5a43', card: '#fffdf8', backdrop: '#e4ddcc' },
  },
  {
    id: 'espresso',
    label: 'اسپرسو',
    colors: { ink: '#241c16', accent: '#8a5a35', card: '#f8efe1', backdrop: '#d6c4ac' },
  },
  {
    id: 'forest',
    label: 'جنگل',
    colors: { ink: '#143f2f', accent: '#2f6b4f', card: '#f7f5e9', backdrop: '#c8d6c4' },
  },
  {
    id: 'clay',
    label: 'خاکی',
    colors: { ink: '#3a211a', accent: '#9e3d2d', card: '#fff8ef', backdrop: '#e6d1be' },
  },
  {
    id: 'night',
    label: 'شب',
    colors: { ink: '#151b26', accent: '#3f6f5c', card: '#f4f1e8', backdrop: '#2a3140' },
  },
]

export const DEFAULT_DESIGN = {
  version: STORAGE_VERSION,
  formatId: 'square',
  frame: 'card',
  moduleStyle: 'rounded',
  typeface: 'serif',
  accentEyes: true,
  monogram: '',
  scale: 2,
  contentType: 'text',
  text: 'به کافه خوش آمدید. دربارهٔ پیشنهادهای امروز از بار بپرسید — همهٔ اطلاعات داخل همین کد ذخیره شده است.',
  url: '',
  wifi: { ssid: '', password: '', security: 'WPA', hidden: false },
  contact: { name: '', organization: '', phone: '', email: '', website: '' },
  title: 'برای دیدن منو اسکن کنید',
  caption: 'دوربین گوشی را روی کد بگیرید؛ پیام داخل خود کد است.',
  footer: 'کافه حسینی',
  ribbonLabel: 'اسکن · بنوش · تکرار',
  colors: { ...PALETTES[0].colors },
}

const HEX_PATTERN = /^#[0-9a-f]{6}$/i

export function normalizeColor(value, fallback) {
  const candidate = String(value || '').trim().toLowerCase()
  return HEX_PATTERN.test(candidate) ? candidate : fallback
}

function hexToRgb(hex) {
  const value = normalizeColor(hex, '#000000').slice(1)
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  }
}

function toHex(value) {
  return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0')
}

/** Mix two hex colours. `amount` is how much of `b` ends up in the result. */
export function mixHex(a, b, amount) {
  const first = hexToRgb(a)
  const second = hexToRgb(b)
  const ratio = Math.max(0, Math.min(1, amount))
  return `#${toHex(first.r + (second.r - first.r) * ratio)}${toHex(
    first.g + (second.g - first.g) * ratio,
  )}${toHex(first.b + (second.b - first.b) * ratio)}`
}

function channelLuminance(value) {
  const channel = value / 255
  return channel <= 0.03928
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4
}

export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex)
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  )
}

export function contrastRatio(a, b) {
  const first = luminance(a)
  const second = luminance(b)
  const light = Math.max(first, second)
  const dark = Math.min(first, second)
  return (light + 0.05) / (dark + 0.05)
}

export function formatById(id) {
  return FORMATS.find((format) => format.id === id) || FORMATS[0]
}

function asText(value, fallback, maxLength) {
  if (typeof value !== 'string') return fallback
  return value.slice(0, maxLength)
}

function asOneOf(value, options, fallback) {
  return options.some((option) => option.id === value) ? value : fallback
}

/**
 * Merge persisted (or partial) state into a complete, trustworthy design.
 * Accepts a JSON string, an object, or nothing at all.
 */
export function hydrateDesign(input) {
  let raw = input

  if (typeof input === 'string') {
    try {
      raw = JSON.parse(input)
    } catch {
      raw = null
    }
  }

  if (!raw || typeof raw !== 'object') raw = {}

  const colors = raw.colors && typeof raw.colors === 'object' ? raw.colors : {}
  const wifi = raw.wifi && typeof raw.wifi === 'object' ? raw.wifi : {}
  const contact = raw.contact && typeof raw.contact === 'object' ? raw.contact : {}

  return {
    version: STORAGE_VERSION,
    formatId: asOneOf(raw.formatId, FORMATS, DEFAULT_DESIGN.formatId),
    frame: asOneOf(raw.frame, FRAMES, DEFAULT_DESIGN.frame),
    moduleStyle: asOneOf(raw.moduleStyle, MODULE_STYLES, DEFAULT_DESIGN.moduleStyle),
    typeface: raw.typeface === 'sans' ? 'sans' : 'serif',
    accentEyes: raw.accentEyes !== false,
    monogram: asText(raw.monogram, DEFAULT_DESIGN.monogram, 3).trimStart(),
    scale: [1, 2, 3].includes(Number(raw.scale)) ? Number(raw.scale) : DEFAULT_DESIGN.scale,
    contentType: asOneOf(raw.contentType, CONTENT_TYPES, DEFAULT_DESIGN.contentType),
    text: asText(raw.text, DEFAULT_DESIGN.text, 2000),
    url: asText(raw.url, '', 500),
    wifi: {
      ssid: asText(wifi.ssid, '', 128),
      password: asText(wifi.password, '', 128),
      security: ['WPA', 'WEP', 'nopass'].includes(wifi.security) ? wifi.security : 'WPA',
      hidden: wifi.hidden === true,
    },
    contact: {
      name: asText(contact.name, '', 160),
      organization: asText(contact.organization, '', 160),
      phone: asText(contact.phone, '', 64),
      email: asText(contact.email, '', 160),
      website: asText(contact.website, '', 200),
    },
    title: asText(raw.title, DEFAULT_DESIGN.title, 160),
    caption: asText(raw.caption, DEFAULT_DESIGN.caption, 320),
    footer: asText(raw.footer, DEFAULT_DESIGN.footer, 120),
    ribbonLabel: asText(raw.ribbonLabel, DEFAULT_DESIGN.ribbonLabel, 48),
    colors: {
      ink: normalizeColor(colors.ink, DEFAULT_DESIGN.colors.ink),
      accent: normalizeColor(colors.accent, DEFAULT_DESIGN.colors.accent),
      card: normalizeColor(colors.card, DEFAULT_DESIGN.colors.card),
      backdrop: normalizeColor(colors.backdrop, DEFAULT_DESIGN.colors.backdrop),
    },
  }
}

function escapeWifiValue(value) {
  return String(value || '').replace(/([\\;,":])/g, '\\$1')
}

function escapeVCardValue(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

/** Add a scheme so a bare domain still opens in the browser when scanned. */
export function normalizeUrl(value) {
  const url = String(value || '').trim()
  if (!url) return ''
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return url
  return `https://${url.replace(/^\/+/, '')}`
}

/** Build the exact bytes that will be encoded inside the code. */
export function buildPayload(design) {
  if (design.contentType === 'url') {
    return normalizeUrl(design.url)
  }

  if (design.contentType === 'wifi') {
    const ssid = design.wifi.ssid.trim()
    if (!ssid) return ''

    const security = design.wifi.security
    const fields = [`T:${security}`, `S:${escapeWifiValue(ssid)}`]

    if (security !== 'nopass' && design.wifi.password) {
      fields.push(`P:${escapeWifiValue(design.wifi.password)}`)
    }
    if (design.wifi.hidden) fields.push('H:true')

    return `WIFI:${fields.join(';')};;`
  }

  if (design.contentType === 'contact') {
    const { name, organization, phone, email, website } = design.contact
    const trimmedName = name.trim()

    if (!trimmedName && !phone.trim() && !email.trim()) return ''

    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `N:${escapeVCardValue(trimmedName)};;;;`,
      `FN:${escapeVCardValue(trimmedName || organization)}`,
    ]

    if (organization.trim()) lines.push(`ORG:${escapeVCardValue(organization.trim())}`)
    if (phone.trim()) lines.push(`TEL;TYPE=CELL:${escapeVCardValue(phone.trim())}`)
    if (email.trim()) lines.push(`EMAIL:${escapeVCardValue(email.trim())}`)
    if (website.trim()) lines.push(`URL:${escapeVCardValue(website.trim())}`)
    lines.push('END:VCARD')

    return lines.join('\n')
  }

  return design.text.trim()
}

export function payloadByteLength(payload) {
  if (!payload) return 0
  return textEncoder.encode(payload).length
}

/** Build a boolean matrix for the payload. Throws when the data is too large. */
export function buildQrMatrix(payload, errorCorrection = 'M') {
  const qr = qrcode(0, errorCorrection)
  qr.addData(payload)
  qr.make()

  const count = qr.getModuleCount()
  const modules = Array.from({ length: count }, (_, row) =>
    Array.from({ length: count }, (_, column) => qr.isDark(row, column)),
  )

  return { count, modules }
}

/* ------------------------------------------------------------------ *
 * Rendering
 * ------------------------------------------------------------------ */

const SANS_STACK =
  'Vazirmatn, "Avenir Next", Avenir, "Segoe UI", system-ui, -apple-system, sans-serif'
const SERIF_STACK =
  '"Iowan Old Style", "Noto Naskh Arabic", Vazirmatn, "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif'
const MONO_STACK =
  '"SFMono-Regular", Menlo, Consolas, "Liberation Mono", Vazirmatn, monospace'

// Arabic-script text must not be letter-spaced: tracking breaks the joins.
const RTL_SCRIPT =
  /[֐-׿؀-ۿ܀-ݏހ-޿ࢠ-ࣿיִ-﷿ﹰ-﻿]/

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = clamp(radius, 0, Math.min(width, height) / 2)

  ctx.beginPath()

  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, width, height, r)
    return
  }

  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

/**
 * Wrap text into lines that fit `maxWidth`. Long unbroken words are broken at
 * the character level, and the result is capped with an ellipsis.
 */
function wrapText(ctx, text, maxWidth, maxLines) {
  const source = String(text || '').replace(/\r\n?/g, '\n').trim()
  if (!source || maxWidth <= 0) return []

  const lines = []
  const paragraphs = source.split('\n')

  const pushBrokenWord = (word) => {
    let chunk = ''

    for (const character of Array.from(word)) {
      const candidate = chunk + character

      if (chunk && ctx.measureText(candidate).width > maxWidth) {
        lines.push(chunk)
        chunk = character
      } else {
        chunk = candidate
      }
    }

    return chunk
  }

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean)
    if (!words.length) continue

    let line = ''

    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word

      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate
        continue
      }

      if (line) lines.push(line)
      line = ctx.measureText(word).width > maxWidth ? pushBrokenWord(word) : word
    }

    if (line) lines.push(line)
  }

  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines)
    let last = kept[kept.length - 1] || ''

    while (last && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1)
    }

    kept[kept.length - 1] = `${last.trimEnd()}…`
    return kept
  }

  return lines
}

function drawTrackedText(ctx, text, centerX, centerY, tracking) {
  if (RTL_SCRIPT.test(text)) {
    const previousAlign = ctx.textAlign
    ctx.textAlign = 'center'
    ctx.fillText(text, centerX, centerY)
    ctx.textAlign = previousAlign
    return
  }

  const characters = Array.from(text)
  const widths = characters.map((character) => ctx.measureText(character).width)
  const total =
    widths.reduce((sum, width) => sum + width, 0) +
    tracking * Math.max(0, characters.length - 1)

  const previousAlign = ctx.textAlign
  ctx.textAlign = 'left'

  let x = centerX - total / 2
  characters.forEach((character, index) => {
    ctx.fillText(character, x, centerY)
    x += widths[index] + tracking
  })

  ctx.textAlign = previousAlign
}

function drawFitTrackedText(
  ctx,
  text,
  centerX,
  centerY,
  maxWidth,
  fontSize,
  fontFamily,
  trackingRatio,
  color,
) {
  if (RTL_SCRIPT.test(text)) {
    let size = fontSize

    for (let attempt = 0; attempt < 10; attempt += 1) {
      ctx.font = `600 ${size}px ${fontFamily}`
      const width = ctx.measureText(text).width
      if (width <= maxWidth || size <= 8) break
      size = Math.max(8, size * (maxWidth / width))
    }

    const previousAlign = ctx.textAlign
    ctx.textAlign = 'center'
    ctx.fillStyle = color
    ctx.fillText(text, centerX, centerY)
    ctx.textAlign = previousAlign
    return
  }

  let size = fontSize
  let tracking = size * trackingRatio

  for (let attempt = 0; attempt < 10; attempt += 1) {
    ctx.font = `600 ${size}px ${fontFamily}`
    const characters = Array.from(text)
    const widths = characters.map((character) => ctx.measureText(character).width)
    const total =
      widths.reduce((sum, width) => sum + width, 0) +
      tracking * Math.max(0, characters.length - 1)

    if (total <= maxWidth || size <= 8) {
      ctx.fillStyle = color
      drawTrackedText(ctx, text, centerX, centerY, tracking)
      return
    }

    const ratio = maxWidth / total
    size = Math.max(8, size * ratio)
    tracking = size * trackingRatio
  }
}

function drawFinderEye(ctx, x, y, cell, style, color, background) {
  if (style === 'dots') {
    const centerX = x + cell * 3.5
    const centerY = y + cell * 3.5

    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(centerX, centerY, cell * 3.5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = background
    ctx.beginPath()
    ctx.arc(centerX, centerY, cell * 2.5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(centerX, centerY, cell * 1.45, 0, Math.PI * 2)
    ctx.fill()
    return
  }

  const outerRadius =
    style === 'rounded' ? cell * 2.2 : cell * 0.55
  const innerRadius =
    style === 'rounded' ? cell * 0.95 : cell * 0.3

  ctx.strokeStyle = color
  ctx.lineWidth = cell
  roundedRectPath(
    ctx,
    x + cell / 2,
    y + cell / 2,
    cell * 6,
    cell * 6,
    Math.max(0, outerRadius - cell / 2),
  )
  ctx.stroke()

  ctx.fillStyle = color
  roundedRectPath(
    ctx,
    x + cell * 2,
    y + cell * 2,
    cell * 3,
    cell * 3,
    Math.max(0, innerRadius),
  )
  ctx.fill()
}

function drawQrModules(
  ctx,
  matrix,
  { x, y, size, style, ink, accent, accentEyes, monogram, monogramFont, background },
) {
  const count = matrix.length
  const cell = size / count
  const eyeColor = accentEyes ? accent : ink

  const inFinder = (row, column) =>
    (row < 7 && column < 7) ||
    (row < 7 && column >= count - 7) ||
    (row >= count - 7 && column < 7)

  const monogramSize = monogram ? size * 0.22 : 0
  const monogramLeft = x + (size - monogramSize) / 2
  const monogramTop = y + (size - monogramSize) / 2

  const underMonogram = (px, py) =>
    monogramSize > 0 &&
    px >= monogramLeft &&
    px <= monogramLeft + monogramSize &&
    py >= monogramTop &&
    py <= monogramTop + monogramSize

  ctx.fillStyle = ink

  for (let row = 0; row < count; row += 1) {
    for (let column = 0; column < count; column += 1) {
      if (!matrix[row][column] || inFinder(row, column)) continue

      const px = x + column * cell
      const py = y + row * cell

      if (underMonogram(px + cell / 2, py + cell / 2)) continue

      if (style === 'dots') {
        ctx.beginPath()
        ctx.arc(px + cell / 2, py + cell / 2, cell * 0.45, 0, Math.PI * 2)
        ctx.fill()
        continue
      }

      if (style === 'rounded') {
        const inset = cell * 0.06
        roundedRectPath(
          ctx,
          px + inset,
          py + inset,
          cell - inset * 2,
          cell - inset * 2,
          cell * 0.24,
        )
        ctx.fill()
        continue
      }

      ctx.fillRect(px, py, cell + 0.2, cell + 0.2)
    }
  }

  drawFinderEye(ctx, x, y, cell, style, eyeColor, background)
  drawFinderEye(ctx, x + (count - 7) * cell, y, cell, style, eyeColor, background)
  drawFinderEye(ctx, x, y + (count - 7) * cell, cell, style, eyeColor, background)

  if (monogramSize > 0) {
    ctx.save()
    ctx.fillStyle = monogramFont.background
    roundedRectPath(
      ctx,
      monogramLeft,
      monogramTop,
      monogramSize,
      monogramSize,
      monogramSize * 0.24,
    )
    ctx.fill()

    ctx.strokeStyle = monogramFont.border
    ctx.lineWidth = Math.max(1, size * 0.0016)
    ctx.stroke()

    ctx.fillStyle = monogramFont.color
    ctx.font = `600 ${monogramSize * 0.42}px ${monogramFont.family}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(monogram, x + size / 2, y + size / 2 + monogramSize * 0.02)
    ctx.restore()
  }
}

/**
 * Render the whole design onto a canvas. The canvas is resized to
 * format size × scale, so previews and exports go through the same routine.
 */
export function renderQrDesign(canvas, design, matrix, options = {}) {
  const scale = clamp(Number(options.scale) || 1, 1, 4)
  const format = formatById(design.formatId)
  const width = format.width
  const height = format.height

  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const colors = {
    ink: normalizeColor(design.colors?.ink, DEFAULT_DESIGN.colors.ink),
    accent: normalizeColor(design.colors?.accent, DEFAULT_DESIGN.colors.accent),
    card: normalizeColor(design.colors?.card, DEFAULT_DESIGN.colors.card),
    backdrop: normalizeColor(design.colors?.backdrop, DEFAULT_DESIGN.colors.backdrop),
  }

  const framed = design.frame !== 'none'
  const short = Math.min(width, height)
  const monogram = (design.monogram || '').trim().slice(0, 3).toUpperCase()

  ctx.save()
  ctx.scale(scale, scale)

  /* Backdrop ------------------------------------------------------------ */

  ctx.fillStyle = framed ? colors.backdrop : colors.card
  ctx.fillRect(0, 0, width, height)

  const margin = framed
    ? Math.round(short * (format.id === 'a4' ? 0.062 : 0.056))
    : 0
  const cardX = margin
  const cardY = margin
  const cardWidth = width - margin * 2
  const cardHeight = height - margin * 2
  const cardRadius = framed ? Math.round(short * 0.026) : 0
  const cardPad = Math.round(Math.min(cardWidth, cardHeight) * 0.085)

  if (framed) {
    ctx.save()
    ctx.shadowColor = 'rgba(18, 22, 18, 0.16)'
    ctx.shadowBlur = short * 0.026
    ctx.shadowOffsetY = short * 0.012
    ctx.fillStyle = colors.card
    roundedRectPath(ctx, cardX, cardY, cardWidth, cardHeight, cardRadius)
    ctx.fill()
    ctx.restore()

    ctx.strokeStyle = mixHex(colors.accent, colors.card, 0.78)
    ctx.lineWidth = Math.max(1, short * 0.0016)
    roundedRectPath(
      ctx,
      cardX + 0.5,
      cardY + 0.5,
      cardWidth - 1,
      cardHeight - 1,
      cardRadius,
    )
    ctx.stroke()
  }

  /* Frame-specific ornament -------------------------------------------- */

  let ribbonHeight = 0

  if (design.frame === 'ribbon') {
    ribbonHeight = Math.round(
      Math.min(cardHeight * 0.14, cardPad * 1.2),
    )

    ctx.save()
    roundedRectPath(ctx, cardX, cardY, cardWidth, cardHeight, cardRadius)
    ctx.clip()
    ctx.fillStyle = colors.accent
    ctx.fillRect(cardX, cardY, cardWidth, ribbonHeight)
    ctx.restore()

    const label = (design.ribbonLabel || '').trim()
    if (label) {
      ctx.textBaseline = 'middle'
      drawFitTrackedText(
        ctx,
        label.toUpperCase(),
        cardX + cardWidth / 2,
        cardY + ribbonHeight / 2,
        cardWidth * 0.82,
        Math.round(ribbonHeight * 0.26),
        MONO_STACK,
        0.18,
        colors.card,
      )
    }
  }

  if (design.frame === 'classic') {
    const inset = Math.round(Math.min(cardWidth, cardHeight) * 0.042)

    ctx.strokeStyle = mixHex(colors.accent, colors.card, 0.55)
    ctx.lineWidth = Math.max(1, short * 0.0016)
    roundedRectPath(
      ctx,
      cardX + inset,
      cardY + inset,
      cardWidth - inset * 2,
      cardHeight - inset * 2,
      Math.max(2, cardRadius - inset * 0.35),
    )
    ctx.stroke()

    const tick = Math.round(inset * 1.5)
    ctx.strokeStyle = colors.accent
    ctx.lineWidth = Math.max(2, short * 0.003)
    ctx.lineCap = 'square'

    const corners = [
      { x: cardX + inset, y: cardY + inset, dx: 1, dy: 1 },
      { x: cardX + cardWidth - inset, y: cardY + inset, dx: -1, dy: 1 },
      { x: cardX + inset, y: cardY + cardHeight - inset, dx: 1, dy: -1 },
      { x: cardX + cardWidth - inset, y: cardY + cardHeight - inset, dx: -1, dy: -1 },
    ]

    corners.forEach(({ x, y, dx, dy }) => {
      ctx.beginPath()
      ctx.moveTo(x + tick * dx, y)
      ctx.lineTo(x, y)
      ctx.lineTo(x, y + tick * dy)
      ctx.stroke()
    })
    ctx.lineCap = 'butt'
  }

  /* Layout -------------------------------------------------------------- */

  const isCard = format.id === 'card'
  const typeBase = isCard ? short : width
  const titleSize = Math.round(typeBase * (isCard ? 0.066 : 0.06))
  const captionSize = Math.round(typeBase * (isCard ? 0.032 : 0.028))
  const footerSize = Math.round(typeBase * (isCard ? 0.022 : 0.019))
  const titleLineHeight = Math.round(titleSize * 1.25)
  const captionLineHeight = Math.round(captionSize * 1.42)

  const innerWidth = cardWidth - cardPad * 2
  const contentTop = cardY + ribbonHeight + cardPad
  const innerHeight = cardHeight - ribbonHeight - cardPad * 2
  const textMaxWidth = Math.max(120, Math.min(innerWidth * 0.92, cardWidth * 0.84))

  const titleFontFamily = design.typeface === 'sans' ? SANS_STACK : SERIF_STACK
  const titleFont = `600 ${titleSize}px ${titleFontFamily}`
  const captionFont = `400 ${captionSize}px ${SANS_STACK}`

  const title = (design.title || '').trim()
  const caption = (design.caption || '').trim()
  const footer = (design.footer || '').trim()

  ctx.font = titleFont
  const titleLines = title ? wrapText(ctx, title, textMaxWidth, 3) : []

  ctx.font = captionFont
  const captionLines = caption ? wrapText(ctx, caption, textMaxWidth, 3) : []

  const gapAfterTitle =
    titleLines.length && (captionLines.length || footer)
      ? Math.round(titleSize * 0.32)
      : 0
  const gapAfterCaption =
    captionLines.length && footer ? Math.round(captionSize * 0.62) : 0

  const textHeight =
    titleLines.length * titleLineHeight +
    gapAfterTitle +
    captionLines.length * captionLineHeight +
    gapAfterCaption +
    (footer ? Math.round(footerSize * 1.45) : 0)

  // Leave room for the quiet-zone plate as well as the text itself.
  const gapEstimate = textHeight > 0 ? Math.round(short * 0.072) : 0
  const qrShare =
    format.id === 'a4' ? 0.7 : format.id === 'card' ? 0.62 : 0.68
  const qrAvailableHeight = Math.max(
    80,
    innerHeight - textHeight - gapEstimate,
  )
  const qrSize = Math.floor(
    Math.min(innerWidth * qrShare, qrAvailableHeight),
  )

  const platePadding = Math.max(
    Math.round(qrSize * 0.055),
    matrix ? Math.round((qrSize / matrix.length) * 3) : 16,
  )
  const gapToText = textHeight > 0
    ? platePadding + Math.round(short * 0.018)
    : 0

  const blockHeight = qrSize + gapToText + textHeight
  const blockTop =
    contentTop + Math.max(0, (innerHeight - blockHeight) / 2)
  const qrLeft = cardX + (cardWidth - qrSize) / 2
  const qrTop = blockTop
  const qrBottom = qrTop + qrSize

  /* QR plate ------------------------------------------------------------ */

  ctx.save()
  ctx.fillStyle = colors.card
  roundedRectPath(
    ctx,
    qrLeft - platePadding,
    qrTop - platePadding,
    qrSize + platePadding * 2,
    qrSize + platePadding * 2,
    Math.min(short * 0.018, qrSize * 0.06),
  )
  ctx.fill()
  ctx.strokeStyle = mixHex(colors.ink, colors.card, 0.84)
  ctx.lineWidth = Math.max(1, short * 0.0012)
  ctx.stroke()
  ctx.restore()

  if (matrix) {
    drawQrModules(ctx, matrix, {
      x: qrLeft,
      y: qrTop,
      size: qrSize,
      style: design.moduleStyle,
      ink: colors.ink,
      accent: colors.accent,
      accentEyes: design.accentEyes,
      monogram,
      background: colors.card,
      monogramFont: {
        family: titleFontFamily,
        background: colors.card,
        border: mixHex(colors.accent, colors.card, 0.6),
        color: colors.accent,
      },
    })
  } else {
    ctx.save()
    roundedRectPath(
      ctx,
      qrLeft,
      qrTop,
      qrSize,
      qrSize,
      Math.max(2, qrSize * 0.02),
    )
    ctx.clip()

    const step = Math.max(8, qrSize / 15)
    ctx.strokeStyle = mixHex(colors.ink, colors.card, 0.88)
    ctx.lineWidth = Math.max(1, qrSize * 0.004)

    for (let offset = -qrSize; offset < qrSize * 2; offset += step) {
      ctx.beginPath()
      ctx.moveTo(qrLeft + offset, qrTop)
      ctx.lineTo(qrLeft + offset + qrSize, qrTop + qrSize)
      ctx.stroke()
    }
    ctx.restore()

    const label = options.placeholder || 'افزودن محتوا'
    let labelSize = Math.round(qrSize * 0.048)
    let labelWidth = 0

    do {
      ctx.font = `600 ${labelSize}px ${MONO_STACK}`
      labelWidth = ctx.measureText(label.toUpperCase()).width
      if (labelWidth <= qrSize * 0.84 || labelSize <= 9) break
      labelSize -= 1
    } while (labelSize > 9)

    ctx.fillStyle = mixHex(colors.ink, colors.card, 0.48)
    ctx.textBaseline = 'middle'
    drawTrackedText(
      ctx,
      label.toUpperCase(),
      qrLeft + qrSize / 2,
      qrTop + qrSize / 2,
      labelSize * 0.12,
    )
  }

  /* Text below the code -------------------------------------------------- */

  let cursorY = qrBottom + gapToText

  if (titleLines.length) {
    ctx.font = titleFont
    ctx.fillStyle = colors.ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    titleLines.forEach((line) => {
      ctx.fillText(line, cardX + cardWidth / 2, cursorY + titleLineHeight / 2)
      cursorY += titleLineHeight
    })

    cursorY += gapAfterTitle
  }

  if (captionLines.length) {
    ctx.font = captionFont
    ctx.fillStyle = mixHex(colors.ink, colors.card, 0.56)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    captionLines.forEach((line) => {
      ctx.fillText(
        line,
        cardX + cardWidth / 2,
        cursorY + captionLineHeight / 2,
      )
      cursorY += captionLineHeight
    })

    cursorY += gapAfterCaption
  }

  if (footer) {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    drawFitTrackedText(
      ctx,
      footer,
      cardX + cardWidth / 2,
      cursorY + (footerSize * 1.45) / 2,
      textMaxWidth,
      footerSize,
      MONO_STACK,
      0.16,
      colors.accent,
    )
  }

  /* Ticket notches ------------------------------------------------------- */

  if (design.frame === 'ticket') {
    const notchRadius = Math.max(8, Math.round(short * 0.022))
    const tearY =
      qrBottom + (gapToText || Math.round(cardPad * 0.8)) / 2

    ctx.fillStyle = colors.backdrop
    ctx.beginPath()
    ctx.arc(cardX, tearY, notchRadius, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(cardX + cardWidth, tearY, notchRadius, 0, Math.PI * 2)
    ctx.fill()

    ctx.save()
    roundedRectPath(ctx, cardX, cardY, cardWidth, cardHeight, cardRadius)
    ctx.clip()
    ctx.strokeStyle = mixHex(colors.accent, colors.card, 0.55)
    ctx.lineWidth = Math.max(1.2, short * 0.0017)
    ctx.setLineDash([short * 0.011, short * 0.011])
    ctx.beginPath()
    ctx.moveTo(cardX + notchRadius * 1.7, tearY)
    ctx.lineTo(cardX + cardWidth - notchRadius * 1.7, tearY)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
  }

  ctx.restore()
}

export { STORAGE_VERSION }
