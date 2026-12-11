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
      setError(loginError?.message || 'ورود ناموفق بود. دوباره تلاش کنید.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-main">
      <div className="auth-panel">
        <p className="eyebrow">دسترسی مدیریت</p>
        <h1>به کنسول وارد شوید.</h1>
        <p className="auth-lede">
          همهٔ پروفایل‌ها و اسنادی را که بارگذاری کرده‌اند ببینید.
        </p>

        {!configured ? (
          <p className="notice notice-error" role="alert">
            دسترسی مدیریت پیکربندی نشده است. پیش از ساخت سایت، متغیرهای
            VITE_APPWRITE_* و VITE_ADMIN_USERNAME (یا VITE_ADMIN_EMAIL) را تنظیم
            کنید.
          </p>
        ) : null}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={busy}
        >
          <label className="field">
            <span className="field-label">نام کاربری</span>
            <input
              className="text-input"
              type="text"
              dir="ltr"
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
            <span className="field-label">رمز عبور</span>
            <input
              className="text-input"
              type="password"
              dir="ltr"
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
            {busy ? 'در حال ورود…' : 'ورود به کنسول'}
            <ArrowRightIcon size={16} className="icon-directional" />
          </button>
        </form>

        <button className="back-link auth-back" type="button" onClick={onBack}>
          <ArrowLeftIcon size={15} className="icon-directional" />
          بازگشت به بارگذاری
        </button>
      </div>
    </main>
  )
}
