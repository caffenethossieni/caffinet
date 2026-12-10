const FINGERPRINT_KEY = 'fileroom.fingerprint.v1'
const SALT_KEY = 'fileroom.device-salt.v1'
const HEX_32 = /^[a-f0-9]{32}$/

function readStorage(key) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // The app still works for this page view if storage is blocked.
  }
}

function randomHex(byteLength) {
  const bytes = new Uint8Array(byteLength)

  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function getDeviceSalt() {
  const existing = readStorage(SALT_KEY)
  if (existing) return existing

  const salt = randomHex(16)
  writeStorage(SALT_KEY, salt)
  return salt
}

function canvasSignal() {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 280
    canvas.height = 60
    const context = canvas.getContext('2d')
    if (!context) return 'canvas-unavailable'

    context.textBaseline = 'alphabetic'
    context.fillStyle = '#f1efe8'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = '#173f31'
    context.font = '16px Arial'
    context.fillText('Fileroom fingerprint 0123456789', 8, 26)
    context.beginPath()
    context.arc(236, 30, 14, 0, Math.PI * 2)
    context.fillStyle = 'rgba(184, 91, 49, 0.6)'
    context.fill()
    context.strokeStyle = 'rgba(20, 40, 30, 0.4)'
    context.strokeRect(8, 36, 208, 12)

    return canvas.toDataURL()
  } catch {
    return 'canvas-error'
  }
}

function webglSignal() {
  try {
    const canvas = document.createElement('canvas')
    const context =
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')

    if (!context) return 'webgl-unavailable'

    const debugInfo = context.getExtension('WEBGL_debug_renderer_info')
    const vendor = debugInfo
      ? context.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)
      : context.getParameter(context.VENDOR)
    const renderer = debugInfo
      ? context.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      : context.getParameter(context.RENDERER)

    return `${vendor}::${renderer}`
  } catch {
    return 'webgl-error'
  }
}

async function sha256(value) {
  if (window.crypto?.subtle) {
    const buffer = await window.crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(value),
    )

    return Array.from(new Uint8Array(buffer), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('')
  }

  // A deterministic fallback for browsers without SubtleCrypto.
  let first = 0x811c9dc5
  let second = 0x9e3779b9

  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    first = Math.imul(first ^ code, 16777619)
    second = Math.imul(second ^ code, 2246822519)
    second ^= second >>> 13
  }

  return `${(first >>> 0).toString(16).padStart(8, '0')}${(second >>> 0)
    .toString(16)
    .padStart(8, '0')}`.repeat(2)
}

/**
 * Produces a stable, locally-salted browser fingerprint. The salt prevents
 * two identical browser installations from colliding while the cached value
 * keeps the identity stable through minor browser and display changes.
 */
export async function getBrowserFingerprint() {
  const cached = readStorage(FINGERPRINT_KEY)
  if (cached && HEX_32.test(cached)) return cached

  const signals = [
    navigator.userAgent ?? '',
    navigator.userAgentData?.platform ?? '',
    navigator.platform ?? '',
    navigator.language ?? '',
    (navigator.languages ?? []).join(','),
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? '',
    `${window.screen?.width ?? 0}x${window.screen?.height ?? 0}`,
    window.screen?.colorDepth ?? '',
    navigator.hardwareConcurrency ?? '',
    navigator.deviceMemory ?? '',
    navigator.maxTouchPoints ?? '',
    canvasSignal(),
    webglSignal(),
    getDeviceSalt(),
  ]

  const digest = await sha256(signals.join('|'))
  const fingerprint = digest.slice(0, 32)

  writeStorage(FINGERPRINT_KEY, fingerprint)
  return fingerprint
}
