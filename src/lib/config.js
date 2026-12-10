const env = import.meta.env

const adminUsername = (env.VITE_ADMIN_USERNAME || '').trim()

export const config = {
  endpoint: (env.VITE_APPWRITE_ENDPOINT || '').trim(),
  projectId: (env.VITE_APPWRITE_PROJECT_ID || '').trim(),
  bucketId: (env.VITE_APPWRITE_BUCKET_ID || '').trim(),
  adminUsername,
  // Development-only bootstrap password. It is never compared locally; it is
  // only used to create the Appwrite admin account the first time it signs in.
  adminPassword: env.VITE_ADMIN_PASSWORD || '',
  // Appwrite signs accounts in with an email address, so the admin username is
  // mapped to this mailbox. Override it with VITE_ADMIN_EMAIL when needed.
  adminEmail:
    (env.VITE_ADMIN_EMAIL || '').trim() ||
    (adminUsername ? `${adminUsername}@fileroom.local` : ''),
  // Optional: when set, only members of this Appwrite team are administrators.
  adminTeamId: (env.VITE_ADMIN_TEAM_ID || '').trim(),
}

export const isAppwriteConfigured = Boolean(
  config.endpoint && config.projectId && config.bucketId,
)

export const isAdminConfigured = Boolean(
  isAppwriteConfigured && config.adminUsername && config.adminEmail,
)
