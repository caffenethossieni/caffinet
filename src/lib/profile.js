const PROFILE_PREFIX = 'fileroom.profile.v1.'

export function readProfileName(fingerprint) {
  if (!fingerprint) return ''

  try {
    return (window.localStorage.getItem(`${PROFILE_PREFIX}${fingerprint}`) || '').trim()
  } catch {
    return ''
  }
}

export function saveProfileName(fingerprint, name) {
  try {
    window.localStorage.setItem(`${PROFILE_PREFIX}${fingerprint}`, name.trim())
  } catch {
    // The current page can still continue if storage is blocked.
  }
}

export function initialsFor(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (words.length === 0) return '?'

  const first = Array.from(words[0])[0] || ''
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] || '' : ''

  return `${first}${last}`.toUpperCase()
}
