const MAX_ENCODED_NAME = 80
const MAX_ORIGINAL_NAME = 120
const STORAGE_NAME_PATTERN = /^([\s\S]+)_([a-f0-9]{32})__([\s\S]*)$/

function encodeWithinLength(value, maxLength) {
  const encoded = encodeURIComponent(value)
  if (encoded.length <= maxLength) return encoded

  let partial = ''

  for (const character of Array.from(value)) {
    const next = partial + character
    if (encodeURIComponent(next).length > maxLength) break
    partial = next
  }

  return encodeURIComponent(partial) || 'user'
}

function cleanOriginalName(name) {
  const cleaned = String(name || 'file')
    .replace(/[/\\\u0000-\u001f\u007f]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()

  if (cleaned.length <= MAX_ORIGINAL_NAME) return cleaned || 'file'

  const dot = cleaned.lastIndexOf('.')
  if (dot > 0 && cleaned.length - dot <= 12) {
    const extension = cleaned.slice(dot)
    return `${cleaned.slice(0, MAX_ORIGINAL_NAME - extension.length)}${extension}`
  }

  return cleaned.slice(0, MAX_ORIGINAL_NAME)
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function buildStorageName(name, fingerprint, originalName) {
  const cleanName = String(name || 'user')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  const encodedName = encodeWithinLength(cleanName || 'user', MAX_ENCODED_NAME)
  const safeOriginalName = cleanOriginalName(originalName)

  return `${encodedName}_${fingerprint}__${safeOriginalName}`
}

export function extensionFor(fileName) {
  const name = String(fileName || '')
  const dot = name.lastIndexOf('.')
  if (dot <= 0 || dot === name.length - 1) return 'FILE'
  return name.slice(dot + 1).toUpperCase().slice(0, 4)
}

export function parseBucketFile(file) {
  const match = String(file.name || '').match(STORAGE_NAME_PATTERN)
  const originalName = (match?.[3] || file.name || 'فایل بی‌نام').trim()
  const ownerName = match ? safeDecode(match[1]).trim() : ''

  return {
    file,
    fingerprint: match?.[2] || 'unknown',
    ownerName: ownerName || 'پروفایل بی‌نام',
    originalName: originalName || 'فایل بی‌نام',
    extension: extensionFor(originalName),
    createdAt: file.$createdAt,
    size: file.sizeOriginal ?? 0,
    recognized: Boolean(match),
  }
}

export function filesForFingerprint(rawFiles, fingerprint) {
  if (!fingerprint) return []

  return rawFiles
    .map(parseBucketFile)
    .filter((file) => file.recognized && file.fingerprint === fingerprint)
}

export function groupFilesByProfile(rawFiles) {
  const groups = new Map()

  for (const rawFile of rawFiles) {
    const file = parseBucketFile(rawFile)
    if (!file.recognized) continue

    let profile = groups.get(file.fingerprint)

    if (!profile) {
      profile = {
        fingerprint: file.fingerprint,
        name: file.ownerName,
        files: [],
        totalSize: 0,
        latestAt: file.createdAt,
      }
      groups.set(file.fingerprint, profile)
    }

    profile.files.push(file)
    profile.totalSize += file.size

    if (new Date(file.createdAt).getTime() > new Date(profile.latestAt).getTime()) {
      profile.latestAt = file.createdAt
      profile.name = file.ownerName
    }
  }

  const profiles = Array.from(groups.values())

  for (const profile of profiles) {
    profile.files.sort(
      (left, right) => new Date(right.createdAt) - new Date(left.createdAt),
    )
  }

  return profiles.sort(
    (left, right) => new Date(right.latestAt) - new Date(left.latestAt),
  )
}

const numberFormatter = new Intl.NumberFormat('fa-IR')

export function formatNumber(value) {
  return numberFormatter.format(Number(value) || 0)
}

const byteFormatter = new Intl.NumberFormat('fa-IR', {
  maximumFractionDigits: 1,
})

export function formatBytes(bytes) {
  const value = Number(bytes) || 0
  if (value <= 0) return '۰ بایت'

  const units = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت']
  const unitIndex = Math.min(
    Math.floor(Math.log(value) / Math.log(1024)),
    units.length - 1,
  )
  const amount = value / 1024 ** unitIndex
  const digits = unitIndex === 0 || amount >= 10 ? 0 : 1

  return `${new Intl.NumberFormat('fa-IR', {
    maximumFractionDigits: digits,
  }).format(amount)} ${units[unitIndex]}`
}

export function formatFileSize(bytes) {
  return `${byteFormatter.format(Number(bytes) || 0)}`
}

const dateFormatter = new Intl.DateTimeFormat('fa-IR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return dateFormatter.format(date)
}

export function shortFingerprint(fingerprint, length = 8) {
  return String(fingerprint || '').slice(0, length)
}

export function fileCountLabel(count) {
  return `${formatNumber(count)} فایل`
}
