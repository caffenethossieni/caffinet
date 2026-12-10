import { useRef, useState } from 'react'
import { ArrowRightIcon } from './Icons'

export default function NameGate({ onSubmit }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Enter a name to continue.')
      inputRef.current?.focus()
      return
    }

    setError('')
    onSubmit(trimmedName)
  }

  return (
    <main className="auth-main">
      <div className="auth-panel">
        <p className="eyebrow">One-time setup</p>
        <h1>What should we call you?</h1>
        <p className="auth-lede">
          Enter a name to start uploading. There is no password.
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span className="field-label">Your name</span>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (error) setError('')
              }}
              className="text-input"
              placeholder="e.g. Sara Ahmed"
              autoComplete="name"
              autoCapitalize="words"
              maxLength={60}
              autoFocus
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'name-error name-note' : 'name-note'}
            />
          </label>

          {error ? (
            <p className="field-error" id="name-error" role="alert">
              {error}
            </p>
          ) : null}

          <button className="button button-primary button-block" type="submit">
            Continue
            <ArrowRightIcon size={16} />
          </button>
        </form>

        <p className="auth-note" id="name-note">
          Your profile is tied to this browser’s fingerprint. Clearing site
          data or switching browsers starts a new profile.
        </p>
      </div>
    </main>
  )
}
