import { useState } from 'react'
import { ArrowLeftIcon, ArrowRightIcon } from './Icons'

export default function AdminLogin({ configured, onLogin, onBack }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return

    setError('')
    setBusy(true)

    try {
      const result = await onLogin({ username: username.trim(), password })
      if (result) setError(result)
    } catch (loginError) {
      setError(loginError?.message || 'Sign-in failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-main">
      <div className="auth-panel">
        <p className="eyebrow">Admin access</p>
        <h1>Sign in to the console.</h1>
        <p className="auth-lede">
          View every profile and the documents they have uploaded.
        </p>

        {!configured ? (
          <p className="notice notice-error" role="alert">
            Admin access is not configured. Set the VITE_APPWRITE_* variables
            plus VITE_ADMIN_USERNAME (or VITE_ADMIN_EMAIL) before building the
            site.
          </p>
        ) : null}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={busy}
        >
          <label className="field">
            <span className="field-label">Username</span>
            <input
              className="text-input"
              type="text"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value)
                if (error) setError('')
              }}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              disabled={!configured || busy}
              autoFocus
            />
          </label>

          <label className="field">
            <span className="field-label">Password</span>
            <input
              className="text-input"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (error) setError('')
              }}
              autoComplete="current-password"
              disabled={!configured || busy}
            />
          </label>

          {error ? (
            <p className="field-error" role="alert">
              {error}
            </p>
          ) : null}

          <button
            className="button button-primary button-block"
            type="submit"
            disabled={!configured || busy}
          >
            {busy ? 'Signing in…' : 'Enter console'}
            <ArrowRightIcon size={16} />
          </button>
        </form>

        <button className="back-link auth-back" type="button" onClick={onBack}>
          <ArrowLeftIcon size={15} />
          Return to uploads
        </button>
      </div>
    </main>
  )
}
