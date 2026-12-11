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
      setError('برای ادامه یک نام وارد کنید.')
      inputRef.current?.focus()
      return
    }

    setError('')
    onSubmit(trimmedName)
  }

  return (
    <main className="auth-main">
      <div className="auth-panel">
        <p className="eyebrow">راه‌اندازی اولیه</p>
        <h1>شما را چه بنامیم؟</h1>
        <p className="auth-lede">
          برای شروع بارگذاری یک نام وارد کنید. رمز عبوری در کار نیست.
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span className="field-label">نام شما</span>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (error) setError('')
              }}
              className="text-input"
              dir="auto"
              placeholder="مثلاً سارا احمدی"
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
            ادامه
            <ArrowRightIcon size={16} className="icon-directional" />
          </button>
        </form>

        <p className="auth-note" id="name-note">
          پروفایل شما به اثر انگشت همین مرورگر گره خورده است. پاک کردن داده‌های
          سایت یا تغییر مرورگر، پروفایل تازه‌ای می‌سازد.
        </p>
      </div>
    </main>
  )
}
