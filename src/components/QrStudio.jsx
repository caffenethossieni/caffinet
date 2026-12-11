import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CONTENT_TYPES,
  FORMATS,
  FRAMES,
  MODULE_STYLES,
  PALETTES,
  buildPayload,
  buildQrMatrix,
  contrastRatio,
  formatById,
  hydrateDesign,
  payloadByteLength,
  renderQrDesign,
} from '../lib/qrDesign'
import { formatNumber } from '../lib/files'
import {
  AlertIcon,
  ContactIcon,
  CopyIcon,
  DownloadIcon,
  LinkIcon,
  RefreshIcon,
  TextIcon,
  WifiIcon,
} from './Icons'

const STORAGE_KEY = 'fileroom:qr-design:v1'

const CONTENT_ICONS = {
  text: TextIcon,
  url: LinkIcon,
  wifi: WifiIcon,
  contact: ContactIcon,
}

const CONTENT_NOTES = {
  text: 'پیام داخل کد جای می‌گیرد و اسکن، آن را مستقیم نشان می‌دهد — بدون هیچ تغییر مسیری.',
  url: 'اسکن، این نشانی را در مرورگر گوشی باز می‌کند. اگر https:// را ننویسید، خودکار اضافه می‌شود.',
  wifi: 'با اسکن، اتصال به شبکه پیشنهاد می‌شود. مشخصات داخل کد سفر می‌کند.',
  contact: 'با اسکن، ذخیرهٔ مخاطب پیشنهاد می‌شود. هیچ سروری در میان نیست.',
}

function readStoredDesign() {
  try {
    return hydrateDesign(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return hydrateDesign(null)
  }
}

function persistDesign(design) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(design))
  } catch {
    // Saving is a convenience; a blocked storage must not break the studio.
  }
}

function toBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/png')
  })
}

export default function QrStudio() {
  const [design, setDesign] = useState(readStoredDesign)
  const [feedback, setFeedback] = useState(null)
  const [fontsReady, setFontsReady] = useState(false)
  const canvasRef = useRef(null)

  const format = formatById(design.formatId)
  const monogram = design.monogram.trim().slice(0, 3).toUpperCase()
  const ecc = monogram ? 'H' : 'M'
  const payload = useMemo(() => buildPayload(design), [design])
  const bytes = useMemo(() => payloadByteLength(payload), [payload])

  const qr = useMemo(() => {
    if (!payload.trim()) {
      return {
        status: 'empty',
        matrix: null,
        message: 'برای ساختن کد، محتوا را وارد کنید.',
      }
    }

    try {
      return {
        status: 'ready',
        matrix: buildQrMatrix(payload, ecc).modules,
        message: '',
      }
    } catch {
      return {
        status: 'error',
        matrix: null,
        message:
          'این محتوا برای یک کد QR بسیار بلند است. آن را کوتاه کنید یا مونوگرام وسط را بردارید.',
      }
    }
  }, [payload, ecc])

  const contrast = contrastRatio(design.colors.ink, design.colors.card)
  const eyeContrast = design.accentEyes
    ? contrastRatio(design.colors.accent, design.colors.card)
    : Infinity
  const lowContrast = contrast < 4.5
  const lowEyeContrast = design.accentEyes && eyeContrast < 3

  const activePalette = PALETTES.find((palette) =>
    Object.entries(palette.colors).every(
      ([key, value]) => value === design.colors[key],
    ),
  )?.id

  const selectedFrame = FRAMES.find((frame) => frame.id === design.frame)

  useEffect(() => {
    persistDesign(design)
  }, [design])

  useEffect(() => {
    let active = true

    try {
      document.fonts?.load?.('600 16px Vazirmatn')
      document.fonts?.load?.('600 16px "Noto Naskh Arabic"')
    } catch {
      // The canvas already has safe fallbacks.
    }

    const ready = document.fonts?.ready

    if (ready?.then) {
      ready.then(() => {
        if (active) setFontsReady(true)
      })
    } else {
      setFontsReady(true)
    }

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    renderQrDesign(canvas, design, qr.matrix, {
      placeholder:
        qr.status === 'error' ? 'محتوا بیش از حد بلند است' : 'محتوا را وارد کنید',
    })
  }, [design, qr, fontsReady])

  useEffect(() => {
    if (!feedback) return undefined

    const timeout = window.setTimeout(() => setFeedback(null), 4500)
    return () => window.clearTimeout(timeout)
  }, [feedback])

  function update(patch) {
    setDesign((previous) => ({ ...previous, ...patch }))
  }

  function updateNested(key, patch) {
    setDesign((previous) => ({
      ...previous,
      [key]: { ...previous[key], ...patch },
    }))
  }

  function applyPalette(palette) {
    update({ colors: { ...palette.colors } })
  }

  function setColor(key, value) {
    setDesign((previous) => ({
      ...previous,
      colors: { ...previous.colors, [key]: value },
    }))
  }

  function exportCanvas() {
    const canvas = document.createElement('canvas')
    renderQrDesign(canvas, design, qr.matrix, { scale: design.scale })
    return canvas
  }

  async function handleDownload() {
    if (qr.status !== 'ready') return

    const canvas = exportCanvas()
    const blob = await toBlob(canvas)

    if (!blob) {
      setFeedback({ tone: 'error', message: 'مرورگر نتوانست PNG را بسازد.' })
      return
    }

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const stamp = new Date().toISOString().slice(0, 10)
    const width = format.width * design.scale
    const height = format.height * design.scale

    link.href = url
    link.download = `qr-${design.formatId}-${width}x${height}-${stamp}.png`
    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => URL.revokeObjectURL(url), 4000)
    setFeedback({
      tone: 'success',
      message: `PNG دانلود شد — ${formatNumber(width)} × ${formatNumber(
        height,
      )} پیکسل.`,
    })
  }

  async function handleCopy() {
    if (qr.status !== 'ready') return

    if (!navigator.clipboard?.write || typeof window.ClipboardItem === 'undefined') {
      setFeedback({
        tone: 'error',
        message:
          'کپی تصویر در این مرورگر پشتیبانی نمی‌شود. به‌جای آن PNG را دانلود کنید.',
      })
      return
    }

    try {
      const blob = await toBlob(exportCanvas())
      if (!blob) throw new Error('empty image')
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      setFeedback({ tone: 'success', message: 'PNG در کلیپ‌بورد کپی شد.' })
    } catch {
      setFeedback({
        tone: 'error',
        message: 'کلیپ‌بورد تصویر را نپذیرفت. به‌جای آن PNG را دانلود کنید.',
      })
    }
  }

  function handleReset() {
    if (!window.confirm('همهٔ انتخاب‌های طراحی به حالت پیش‌فرض برگردد؟')) return
    setDesign(hydrateDesign(null))
    setFeedback({ tone: 'success', message: 'طراحی به حالت پیش‌فرض بازگشت.' })
  }

  const dimensions = `${format.width * design.scale} × ${format.height * design.scale} px`

  return (
    <main className="page shell admin-page qr-page">
      <header className="page-header qr-header">
        <div className="page-heading">
          <p className="eyebrow">کنسول مدیریت · طراحی</p>
          <h1>استودیو QR.</h1>
          <p className="lede">
            کدی بسازید که محتوایش را همراه خود دارد — پیام، لینک، مشخصات
            وای‌فای یا کارت مخاطب. بوم و قاب را انتخاب کنید، ظاهر کد را تنظیم
            کنید، متن زیرش را بنویسید و یک PNG آمادهٔ چاپ بگیرید.
          </p>
        </div>

        <div className="qr-header-actions">
          <button
            className="button button-secondary button-compact"
            type="button"
            onClick={handleReset}
          >
            <RefreshIcon size={14} />
            بازنشانی طراحی
          </button>
        </div>
      </header>

      <div className="qr-layout">
        <section className="qr-preview" aria-label="پیش‌نمایش زنده">
          <div className="qr-stage">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`${format.label} — پیش‌نمایش طراحی QR`}
            />
          </div>

          <div className="qr-preview-meta">
            <span className="qr-meta-format">
              {format.label}
              <code dir="ltr">{dimensions}</code>
            </span>
            <span className={`qr-contrast ${lowContrast ? 'is-warn' : ''}`}>
              {lowContrast ? 'کنتراست کم' : 'کنتراست قابل اسکن'}
            </span>
          </div>

          <div className="qr-export-row">
            <div className="seg seg-small" role="group" aria-label="مقیاس خروجی">
              {[1, 2, 3].map((scale) => (
                <button
                  key={scale}
                  type="button"
                  className={design.scale === scale ? 'is-active' : ''}
                  aria-pressed={design.scale === scale}
                  onClick={() => update({ scale })}
                >
                  {scale}×
                </button>
              ))}
            </div>

            <button
              className="button button-primary qr-download"
              type="button"
              onClick={handleDownload}
              disabled={qr.status !== 'ready'}
            >
              <DownloadIcon size={16} />
              دانلود PNG
            </button>

            <button
              className="icon-button qr-copy"
              type="button"
              onClick={handleCopy}
              disabled={qr.status !== 'ready'}
              aria-label="کپی طرح به‌صورت PNG"
              title="کپی طرح به‌صورت PNG"
            >
              <CopyIcon size={16} />
            </button>
          </div>

          {qr.status !== 'ready' ? (
            <p className="qr-preview-note">{qr.message}</p>
          ) : null}

          {lowContrast || lowEyeContrast ? (
            <div className="notice notice-error qr-preview-warning" role="status">
              <AlertIcon size={15} />
              <p>
                {lowContrast
                  ? 'رنگ کد و پس‌زمینهٔ آن بیش از حد به هم نزدیک است. پیش از چاپ، رنگ کد را تیره‌تر یا کارت را روشن‌تر کنید.'
                  : 'گوشه‌های رنگی در برابر کارت کم‌رنگ‌اند. آن‌ها را خاموش کنید یا رنگ تأکیدی تیره‌تری برگزینید.'}
              </p>
            </div>
          ) : null}

          <p
            className={`qr-feedback ${
              feedback?.tone === 'error' ? 'is-error' : ''
            }`}
            role="status"
            aria-live="polite"
          >
            {feedback?.message || ''}
          </p>
        </section>

        <div className="qr-controls">
          <section className="qr-group" aria-labelledby="qr-content-title">
            <div className="qr-group-head">
              <div className="qr-group-title">
                <span className="qr-step">01</span>
                <h2 id="qr-content-title">چه چیزی حمل می‌کند؟</h2>
              </div>
              <span
                className={`qr-group-hint ${
                  qr.status === 'error' ? 'is-error' : ''
                }`}
              >
                {formatNumber(bytes)} بایت · ECC {ecc}
              </span>
            </div>

            <div className="seg is-block" role="group" aria-label="نوع محتوا">
              {CONTENT_TYPES.map((type) => {
                const TypeIcon = CONTENT_ICONS[type.id]
                return (
                  <button
                    key={type.id}
                    type="button"
                    className={design.contentType === type.id ? 'is-active' : ''}
                    aria-pressed={design.contentType === type.id}
                    onClick={() => update({ contentType: type.id })}
                  >
                    <TypeIcon size={14} />
                    {type.label}
                  </button>
                )
              })}
            </div>

            {design.contentType === 'text' ? (
              <div className="qr-fields">
                <label className="field">
                  <span className="field-label">پیام</span>
                  <textarea
                    className="text-input text-area"
                    dir="auto"
                    rows={4}
                    maxLength={2000}
                    value={design.text}
                    onChange={(event) => update({ text: event.target.value })}
                    placeholder="پیامی که کد باید حمل کند…"
                  />
                </label>
              </div>
            ) : null}

            {design.contentType === 'url' ? (
              <div className="qr-fields">
                <label className="field">
                  <span className="field-label">نشانی مقصد</span>
                  <input
                    className="text-input"
                    type="url"
                    dir="ltr"
                    inputMode="url"
                    autoComplete="url"
                    autoCapitalize="none"
                    spellCheck="false"
                    maxLength={500}
                    value={design.url}
                    onChange={(event) => update({ url: event.target.value })}
                    placeholder="https://example.com/menu"
                  />
                </label>
                {payload ? (
                  <p className="qr-url-preview">
                    اسکن این نشانی را باز می‌کند:{' '}
                    <code dir="ltr">{payload}</code>
                  </p>
                ) : null}
              </div>
            ) : null}

            {design.contentType === 'wifi' ? (
              <div className="qr-fields qr-fields-2">
                <label className="field">
                  <span className="field-label">نام شبکه</span>
                  <input
                    className="text-input"
                    type="text"
                    dir="auto"
                    maxLength={128}
                    value={design.wifi.ssid}
                    onChange={(event) =>
                      updateNested('wifi', { ssid: event.target.value })
                    }
                    placeholder="Kaffeenet-Guest"
                  />
                </label>

                <label className="field">
                  <span className="field-label">امنیت</span>
                  <select
                    className="text-input select-input"
                    value={design.wifi.security}
                    onChange={(event) =>
                      updateNested('wifi', { security: event.target.value })
                    }
                  >
                    <option value="WPA">WPA / WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">باز</option>
                  </select>
                </label>

                <label className="field span-2">
                  <span className="field-label">رمز عبور</span>
                  <input
                    className="text-input"
                    type="text"
                    dir="ltr"
                    autoComplete="off"
                    spellCheck="false"
                    maxLength={128}
                    value={design.wifi.password}
                    onChange={(event) =>
                      updateNested('wifi', { password: event.target.value })
                    }
                    placeholder={
                      design.wifi.security === 'nopass'
                        ? 'شبکهٔ باز رمز ندارد'
                        : '••••••••'
                    }
                    disabled={design.wifi.security === 'nopass'}
                  />
                </label>

                <label className="qr-check span-2">
                  <input
                    type="checkbox"
                    checked={design.wifi.hidden}
                    onChange={(event) =>
                      updateNested('wifi', { hidden: event.target.checked })
                    }
                  />
                  <span>شبکهٔ پنهان</span>
                </label>
              </div>
            ) : null}

            {design.contentType === 'contact' ? (
              <div className="qr-fields qr-fields-2">
                <label className="field">
                  <span className="field-label">نام و نام خانوادگی</span>
                  <input
                    className="text-input"
                    type="text"
                    dir="auto"
                    maxLength={160}
                    value={design.contact.name}
                    onChange={(event) =>
                      updateNested('contact', { name: event.target.value })
                    }
                    placeholder="ابوالفضل مشهدی"
                  />
                </label>

                <label className="field">
                  <span className="field-label">سازمان</span>
                  <input
                    className="text-input"
                    type="text"
                    dir="auto"
                    maxLength={160}
                    value={design.contact.organization}
                    onChange={(event) =>
                      updateNested('contact', { organization: event.target.value })
                    }
                    placeholder="کافه"
                  />
                </label>

                <label className="field">
                  <span className="field-label">تلفن</span>
                  <input
                    className="text-input"
                    type="tel"
                    dir="ltr"
                    maxLength={64}
                    value={design.contact.phone}
                    onChange={(event) =>
                      updateNested('contact', { phone: event.target.value })
                    }
                    placeholder="+98 21 0000 0000"
                  />
                </label>

                <label className="field">
                  <span className="field-label">ایمیل</span>
                  <input
                    className="text-input"
                    type="email"
                    dir="ltr"
                    maxLength={160}
                    value={design.contact.email}
                    onChange={(event) =>
                      updateNested('contact', { email: event.target.value })
                    }
                    placeholder="hello@example.com"
                  />
                </label>

                <label className="field span-2">
                  <span className="field-label">وب‌سایت</span>
                  <input
                    className="text-input"
                    type="text"
                    dir="ltr"
                    spellCheck="false"
                    maxLength={200}
                    value={design.contact.website}
                    onChange={(event) =>
                      updateNested('contact', { website: event.target.value })
                    }
                    placeholder="example.com"
                  />
                </label>
              </div>
            ) : null}

            <p className="qr-field-note">{CONTENT_NOTES[design.contentType]}</p>
          </section>

          <section className="qr-group" aria-labelledby="qr-format-title">
            <div className="qr-group-head">
              <div className="qr-group-title">
                <span className="qr-step">02</span>
                <h2 id="qr-format-title">بوم</h2>
              </div>
              <span className="qr-group-hint">{format.detail}</span>
            </div>

            <div className="qr-option-grid cols-2">
              {FORMATS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`qr-option qr-format-option ${
                    design.formatId === item.id ? 'is-active' : ''
                  }`}
                  aria-pressed={design.formatId === item.id}
                  onClick={() => update({ formatId: item.id })}
                >
                  <span className="qr-format-shape">
                    <span
                      style={{
                        aspectRatio: `${item.width} / ${item.height}`,
                        height: 26,
                      }}
                    />
                  </span>
                  <span className="qr-format-text">
                    <span className="qr-option-label">{item.label}</span>
                    <span className="qr-option-meta">
                      {item.detail} · {item.note}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="qr-group" aria-labelledby="qr-frame-title">
            <div className="qr-group-head">
              <div className="qr-group-title">
                <span className="qr-step">03</span>
                <h2 id="qr-frame-title">قاب</h2>
              </div>
              <span className="qr-group-hint">{selectedFrame?.hint}</span>
            </div>

            <div className="qr-option-grid cols-5">
              {FRAMES.map((frame) => (
                <button
                  key={frame.id}
                  type="button"
                  className={`qr-option qr-frame-option ${
                    design.frame === frame.id ? 'is-active' : ''
                  }`}
                  aria-pressed={design.frame === frame.id}
                  onClick={() => update({ frame: frame.id })}
                >
                  <span
                    className={`qr-frame-mini is-${frame.id}`}
                    aria-hidden="true"
                  >
                    <span className="qr-frame-mini-code" />
                  </span>
                  <span className="qr-option-label">{frame.label}</span>
                </button>
              ))}
            </div>

            {design.frame === 'ribbon' ? (
              <label className="field qr-frame-extra">
                <span className="field-label">متن روبان</span>
                <input
                  className="text-input"
                  type="text"
                  dir="auto"
                  maxLength={48}
                  value={design.ribbonLabel}
                  onChange={(event) =>
                    update({ ribbonLabel: event.target.value })
                  }
                  placeholder="اسکن · بنوش · تکرار"
                />
              </label>
            ) : null}
          </section>

          <section className="qr-group" aria-labelledby="qr-style-title">
            <div className="qr-group-head">
              <div className="qr-group-title">
                <span className="qr-step">04</span>
                <h2 id="qr-style-title">سبک کد</h2>
              </div>
              <span className="qr-group-hint">ماژول‌ها و رنگ</span>
            </div>

            <div className="qr-option-grid cols-3">
              {MODULE_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  className={`qr-option qr-module-option ${
                    design.moduleStyle === style.id ? 'is-active' : ''
                  }`}
                  aria-pressed={design.moduleStyle === style.id}
                  onClick={() => update({ moduleStyle: style.id })}
                >
                  <span
                    className={`qr-module-mini is-${style.id}`}
                    aria-hidden="true"
                  >
                    {Array.from({ length: 9 }, (_, index) => (
                      <span key={index} />
                    ))}
                  </span>
                  <span className="qr-option-label">{style.label}</span>
                </button>
              ))}
            </div>

            <div className="qr-sub-label">پالت</div>
            <div className="qr-palette-row">
              {PALETTES.map((palette) => (
                <button
                  key={palette.id}
                  type="button"
                  className={`qr-swatch-option ${
                    activePalette === palette.id ? 'is-active' : ''
                  }`}
                  aria-pressed={activePalette === palette.id}
                  title={`پالت ${palette.label}`}
                  onClick={() => applyPalette(palette)}
                >
                  <span
                    className="qr-swatch"
                    aria-hidden="true"
                    style={{
                      background: `linear-gradient(105deg, ${palette.colors.ink} 0 34%, ${palette.colors.accent} 34% 67%, ${palette.colors.card} 67% 100%)`,
                      boxShadow: `0 0 0 3px ${palette.colors.backdrop}`,
                    }}
                  />
                  <span className="qr-swatch-label">{palette.label}</span>
                </button>
              ))}
            </div>

            <div className="qr-color-grid">
              {[
                { key: 'ink', label: 'رنگ کد' },
                { key: 'accent', label: 'رنگ تأکیدی' },
                { key: 'card', label: 'کارت' },
                { key: 'backdrop', label: 'پس‌زمینه' },
              ].map((color) => (
                <label className="qr-color-field" key={color.key}>
                  <input
                    type="color"
                    value={design.colors[color.key]}
                    onChange={(event) =>
                      setColor(color.key, event.target.value)
                    }
                    aria-label={`انتخاب ${color.label}`}
                  />
                  <span className="qr-color-text">
                    <span>{color.label}</span>
                    <code>{design.colors[color.key]}</code>
                  </span>
                </label>
              ))}
            </div>

            <label className="qr-toggle">
              <span className="qr-toggle-text">
                گوشه‌های رنگی
                <small>
                  سه مربع بزرگ گوشه‌ها را با رنگ تأکیدی رنگ می‌کند.
                </small>
              </span>
              <input
                type="checkbox"
                checked={design.accentEyes}
                onChange={(event) =>
                  update({ accentEyes: event.target.checked })
                }
              />
              <span className="qr-switch" aria-hidden="true" />
            </label>

            <label className="field qr-monogram-field">
              <span className="field-label">مونوگرام مرکز</span>
              <input
                className="text-input"
                type="text"
                dir="auto"
                maxLength={3}
                value={design.monogram}
                onChange={(event) =>
                  update({ monogram: event.target.value.slice(0, 3) })
                }
                placeholder="مثلاً HK"
              />
            </label>
            <p className="qr-field-note">
              حروف اختیاری در وسط کد می‌نشینند. مونوگرام، تصحیح خطا را به H
              می‌رساند تا کد همچنان اسکن شود.
            </p>
          </section>

          <section className="qr-group" aria-labelledby="qr-text-title">
            <div className="qr-group-head">
              <div className="qr-group-title">
                <span className="qr-step">05</span>
                <h2 id="qr-text-title">متن زیر کد</h2>
              </div>
              <span className="qr-group-hint">زیر کد چاپ می‌شود</span>
            </div>

            <div className="seg is-block" role="group" aria-label="قلم متن">
              {[
                { id: 'serif', label: 'سریف' },
                { id: 'sans', label: 'سنس' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={design.typeface === option.id ? 'is-active' : ''}
                  aria-pressed={design.typeface === option.id}
                  onClick={() => update({ typeface: option.id })}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="qr-fields">
              <label className="field">
                <span className="field-label">عنوان</span>
                <input
                  className="text-input"
                  type="text"
                  dir="auto"
                  maxLength={160}
                  value={design.title}
                  onChange={(event) => update({ title: event.target.value })}
                  placeholder="برای دیدن منو اسکن کنید"
                />
              </label>

              <label className="field">
                <span className="field-label">توضیح</span>
                <textarea
                  className="text-input text-area text-area-small"
                  dir="auto"
                  rows={2}
                  maxLength={320}
                  value={design.caption}
                  onChange={(event) => update({ caption: event.target.value })}
                  placeholder="یک خط کوتاه بنویسید که مرحلهٔ بعد را توضیح دهد."
                />
              </label>

              <label className="field">
                <span className="field-label">متن پایانی</span>
                <input
                  className="text-input"
                  type="text"
                  dir="auto"
                  maxLength={120}
                  value={design.footer}
                  onChange={(event) => update({ footer: event.target.value })}
                  placeholder="کافه حسینی"
                />
              </label>
            </div>

            <p className="qr-field-note">
              هر فیلد را خالی بگذارید تا آن خط حذف شود. متن‌های بلند خودکار
              کوتاه می‌شوند تا کد شلوغ نشود.
            </p>
          </section>

          <p className="qr-summary">
            {format.label} · خروجی PNG با کیفیت، آمادهٔ چاپ یا انتشار.
          </p>
        </div>
      </div>
    </main>
  )
}
