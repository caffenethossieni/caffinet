export function describeAuthError(error) {
  const code = Number(error?.code)
  const type = String(error?.type || '').toLowerCase()
  const message = String(error?.message || '')

  if (type === 'admin_not_configured') {
    return 'Admin access is not configured for this deployment.'
  }

  if (type === 'user_email_not_verified') {
    return 'Verify the admin email address in Appwrite before signing in.'
  }

  if (type === 'user_signup_disabled') {
    return 'Email/password sign-ups are disabled in Appwrite. Create the admin account in Appwrite → Auth → Users, or enable the email/password auth method.'
  }

  if (type === 'general_unauthorized_scope' || code === 404) {
    return 'Appwrite rejected this request. Check the project ID, the email/password auth method, and the Web platform hostname in Appwrite.'
  }

  if (type === 'user_unauthorized' || code === 403) {
    return 'This Appwrite account is not allowed to open the admin console.'
  }

  if (type === 'user_already_exists' || code === 409) {
    return 'The admin Appwrite account already exists with a different password. Reset it in Appwrite → Auth → Users.'
  }

  if (type === 'user_invalid_credentials' || code === 401) {
    return 'That username or password is not correct.'
  }

  if (type === 'user_password_reset_required') {
    return 'This Appwrite account must reset its password before signing in.'
  }

  if (type.includes('password')) {
    return 'Appwrite rejected this password. Use at least 8 characters that are not a common password.'
  }

  if (code === 429 || type === 'general_rate_limit_exceeded') {
    return 'Too many sign-in attempts. Wait a moment and try again.'
  }

  if (/failed to fetch|networkerror|load failed|network request failed/i.test(message)) {
    return 'Appwrite could not be reached. Check your internet connection and endpoint.'
  }

  return message || 'Sign-in failed. Please try again.'
}

export function describeError(error) {
  const code = Number(error?.code)
  const message = String(error?.message || '')

  if (code === 401 || code === 403) {
    return 'Appwrite denied this request. Check the bucket’s read and create permissions.'
  }

  if (code === 404) {
    return 'The storage bucket could not be found. Check the bucket ID in your environment variables.'
  }

  if (code === 413) {
    return 'This file is larger than the bucket’s maximum file size.'
  }

  if (code === 507) {
    return 'The Appwrite storage limit has been reached.'
  }

  if (/failed to fetch|networkerror|load failed|network request failed/i.test(message)) {
    return 'Appwrite could not be reached. Check your internet connection and endpoint.'
  }

  return message || 'Something went wrong. Please try again.'
}
