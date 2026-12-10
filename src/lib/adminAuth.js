import { ID } from 'appwrite'
import { account, teams } from './appwrite'
import { config, isAdminConfigured } from './config'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const APPWRITE_MIN_PASSWORD_LENGTH = 8

function authError(message, type, code) {
  return Object.assign(new Error(message), { type, code })
}

function isUnauthenticated(error) {
  return Number(error?.code) === 401
}

/**
 * Appwrite enforces a minimum password length of 8 characters. Development
 * credentials such as "admin" are expanded deterministically, so the short
 * password can still be typed into the sign-in form.
 */
function appwritePasswordFor(password) {
  const value = String(password || '')
  if (value.length >= APPWRITE_MIN_PASSWORD_LENGTH) return value
  return `${value}-fileroom`
}

/**
 * The login form accepts the configured username (for example "admin") or an
 * email address. Appwrite performs the actual authentication.
 */
function loginEmailFor(identifier) {
  const value = String(identifier || '').trim().toLowerCase()
  if (!value) return ''

  if (config.adminUsername && value === config.adminUsername.toLowerCase()) {
    return config.adminEmail.toLowerCase()
  }

  if (EMAIL_PATTERN.test(value)) return value
  return ''
}

async function getCurrentUser() {
  try {
    return await account.get()
  } catch (error) {
    if (isUnauthenticated(error)) return null
    throw error
  }
}

async function clearSession() {
  try {
    await account.deleteSession({ sessionId: 'current' })
  } catch {
    // There may be no session to delete.
  }
}

export async function isAuthorizedAdmin(user) {
  if (!user) return false

  if (config.adminTeamId) {
    try {
      const membership = await teams.list()
      return membership.teams.some((team) => team.$id === config.adminTeamId)
    } catch {
      return false
    }
  }

  return (
    Boolean(config.adminEmail) &&
    String(user.email || '').toLowerCase() === config.adminEmail.toLowerCase()
  )
}

/**
 * Reads the Appwrite session that the SDK persists between page loads and
 * confirms that the signed-in account is an administrator.
 */
export async function refreshAdminSession() {
  if (!isAdminConfigured) return { user: null, authorized: false }

  const user = await getCurrentUser()
  if (!user) return { user: null, authorized: false }

  const authorized = await isAuthorizedAdmin(user)

  return { user: authorized ? user : null, authorized }
}

function isSessionAlreadyActive(error) {
  const type = String(error?.type || '').toLowerCase()
  const message = String(error?.message || '')
  return (
    type === 'user_session_already_exists' ||
    /session already (exists|active)|already (has|have) an active session/i.test(
      message,
    )
  )
}

/**
 * A 401 that is not one of these means "no such email/password pair", which is
 * the signal used to create the development admin account on first sign-in.
 */
const BLOCKING_UNAUTHENTICATED_TYPES = new Set([
  'user_session_already_exists',
  'user_email_not_verified',
  'user_unauthorized',
  'user_blocked',
  'user_password_reset_required',
  'general_rate_limit_exceeded',
])

function isInvalidCredentials(error) {
  if (!isUnauthenticated(error)) return false
  const type = String(error?.type || '').toLowerCase()
  return !BLOCKING_UNAUTHENTICATED_TYPES.has(type)
}

async function openEmailSession(email, password) {
  try {
    await account.createEmailPasswordSession({ email, password })
  } catch (error) {
    if (!isSessionAlreadyActive(error)) throw error
    await clearSession()
    await account.createEmailPasswordSession({ email, password })
  }
}

/**
 * Creates the Appwrite admin account the first time the configured development
 * username and password are used. Disabled automatically when
 * VITE_ADMIN_PASSWORD is not set.
 */
async function createDevAdminAccount({ email, typedPassword, appwritePassword }) {
  if (
    !config.adminPassword ||
    typedPassword !== config.adminPassword ||
    email !== config.adminEmail.toLowerCase()
  ) {
    return false
  }

  try {
    await account.create({
      userId: ID.unique(),
      email,
      password: appwritePassword,
      name: config.adminUsername,
    })
  } catch (error) {
    if (Number(error?.code) === 409) {
      throw authError(
        'The admin Appwrite account already exists with a different password. Reset it in Appwrite → Auth → Users.',
        'user_already_exists',
        409,
      )
    }
    throw error
  }

  return true
}

export async function signInAdmin({ username, password }) {
  if (!isAdminConfigured) {
    throw authError(
      'Admin access is not configured for this deployment.',
      'admin_not_configured',
      400,
    )
  }

  const email = loginEmailFor(username)
  const typedPassword = String(password || '')

  if (!email || !typedPassword) {
    throw authError(
      'That username or password is not correct.',
      'user_invalid_credentials',
      401,
    )
  }

  // Always authenticate the typed password against Appwrite. Any stale
  // session on this origin is replaced by the new one.
  if (await getCurrentUser()) await clearSession()

  const appwritePassword = appwritePasswordFor(typedPassword)

  try {
    await openEmailSession(email, appwritePassword)
  } catch (error) {
    if (!isInvalidCredentials(error)) throw error

    const created = await createDevAdminAccount({
      email,
      typedPassword,
      appwritePassword,
    })
    if (!created) throw error

    await openEmailSession(email, appwritePassword)
  }

  const user = await account.get()

  if (!(await isAuthorizedAdmin(user))) {
    await clearSession()
    throw authError(
      'This Appwrite account is not an administrator.',
      'user_unauthorized',
      403,
    )
  }

  return user
}

export async function signOutAdmin() {
  if (!isAdminConfigured) return
  await clearSession()
}
