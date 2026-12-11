import { useCallback, useEffect, useState } from 'react'
import AdminApp from './components/AdminApp'
import AdminLogin from './components/AdminLogin'
import ErrorNotice from './components/ErrorNotice'
import Footer from './components/Footer'
import Header from './components/Header'
import { FileMarkIcon } from './components/Icons'
import NameGate from './components/NameGate'
import QrStudio from './components/QrStudio'
import UserApp from './components/UserApp'
import {
  refreshAdminSession,
  signInAdmin,
  signOutAdmin,
} from './lib/adminAuth'
import { fetchAllBucketFiles } from './lib/appwrite'
import { isAdminConfigured, isAppwriteConfigured } from './lib/config'
import { describeAuthError, describeError } from './lib/errors'
import { getBrowserFingerprint } from './lib/fingerprint'
import { readProfileName, saveProfileName } from './lib/profile'
import {appwriteHealthCheck} from './lib/appwrite'
function getViewFromUrl() {
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase()
  const hash = window.location.hash.replace('#', '').toLowerCase()

  // The panel intentionally has no link in the public interface.
  if (
    /\/(panel|admin)\/qr$/.test(pathname) ||
    hash === 'panel/qr' ||
    hash === 'admin/qr'
  ) {
    return 'admin-qr'
  }

  return /\/(panel|admin)$/.test(pathname) || hash === 'panel' || hash === 'admin'
    ? 'admin'
    : 'user'
}

export default function App() {
    useEffect(() => {
    appwriteHealthCheck();
  }, []);
  const [bootStatus, setBootStatus] = useState(
    isAppwriteConfigured ? 'loading' : 'config-error',
  )
  const [bootError, setBootError] = useState('')
  const [fingerprint, setFingerprint] = useState('')
  const [profileName, setProfileName] = useState('')
  const [view, setView] = useState(getViewFromUrl)
  // null = the Appwrite session is still being checked.
  const [adminUnlocked, setAdminUnlocked] = useState(null)

  const [rawFiles, setRawFiles] = useState([])
  const [filesStatus, setFilesStatus] = useState('idle')
  const [filesError, setFilesError] = useState('')

  useEffect(() => {
    if (!isAppwriteConfigured) return undefined

    let active = true

    getBrowserFingerprint()
      .then((value) => {
        if (!active) return
        setFingerprint(value)
        setProfileName(readProfileName(value))
        setBootStatus('ready')
      })
      .catch((error) => {
        if (!active) return
        setBootError(describeError(error))
        setBootStatus('error')
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!isAdminConfigured) {
      setAdminUnlocked(false)
      return undefined
    }

    let active = true

    refreshAdminSession()
      .then(({ authorized }) => {
        if (active) setAdminUnlocked(authorized)
      })
      .catch(() => {
        // A failed check simply means the sign-in form is shown.
        if (active) setAdminUnlocked(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    function handleHistoryChange() {
      setView(getViewFromUrl())
    }

    window.addEventListener('popstate', handleHistoryChange)
    window.addEventListener('hashchange', handleHistoryChange)

    return () => {
      window.removeEventListener('popstate', handleHistoryChange)
      window.removeEventListener('hashchange', handleHistoryChange)
    }
  }, [])

  useEffect(() => {
    if (view === 'admin-qr') {
      document.title = 'استودیو QR · فیلم‌روم'
    } else if (view === 'admin') {
      document.title = 'مدیریت · فیلم‌روم'
    } else if (profileName) {
      document.title = `${profileName} · فیلم‌روم`
    } else {
      document.title = 'فیلم‌روم'
    }
  }, [view, profileName])

  const loadFiles = useCallback(async (options = {}) => {
    setFilesError('')
    if (!options.silent) setFilesStatus('loading')

    try {
      const files = await fetchAllBucketFiles()
      setRawFiles(files)
      setFilesStatus('ready')
      return files
    } catch (error) {
      setFilesStatus('error')
      setFilesError(describeError(error))
      throw error
    }
  }, [])

  const refreshFiles = useCallback(async () => {
    try {
      await loadFiles({ silent: true })
    } catch {
      // The error is already shown in the view.
    }
  }, [loadFiles])

  const shouldLoadFiles =
    Boolean(fingerprint) &&
    (view === 'admin'
      ? adminUnlocked === true
      : view === 'admin-qr'
        ? false
        : Boolean(profileName))

  useEffect(() => {
    if (!shouldLoadFiles) return
    loadFiles().catch(() => {
      // The error is already shown in the view.
    })
  }, [shouldLoadFiles, loadFiles])

  function navigate(nextView) {
    const { pathname, search } = window.location
    const userPath =
      pathname.replace(/\/+(?:panel|admin)(?:\/qr)?\/?$/i, '/') || '/'
    const panelRoot = userPath.replace(/\/$/, '')

    const nextUrl =
      nextView === 'admin'
        ? `${panelRoot}/panel`
        : nextView === 'admin-qr'
          ? `${panelRoot}/panel/qr`
          : `${userPath}${search}`

    window.history.pushState({ view: nextView }, '', nextUrl)
    setView(nextView)
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }

  function handleNameSubmit(name) {
    saveProfileName(fingerprint, name)
    setProfileName(name)
  }

  async function handleAdminLogin({ username, password }) {
    if (!isAdminConfigured) {
      return 'Admin access is not configured for this deployment.'
    }

    try {
      await signInAdmin({ username, password })
      setAdminUnlocked(true)
      return ''
    } catch (error) {
      return describeAuthError(error)
    }
  }

  async function handleAdminSignOut() {
    await signOutAdmin()
    setAdminUnlocked(false)
    navigate('user')
  }

  if (bootStatus === 'config-error') {
    return (
      <div className="app">
        <header className="site-header">
          <div className="shell header-inner">
            <span className="brand">
              <span className="brand-mark">
                <FileMarkIcon size={21} />
              </span>
              <span className="brand-name">فیلم‌روم</span>
            </span>
          </div>
        </header>

        <main className="auth-main">
          <div className="auth-panel">
            <p className="eyebrow">پیکربندی</p>
            <h1>Appwrite متصل نیست.</h1>
            <p className="auth-lede">
              این متغیرهای محیطی را اضافه کنید و سپس سایت را دوباره بسازید.
            </p>
            <ul className="env-list">
              <li>
                <code>VITE_APPWRITE_ENDPOINT</code>
              </li>
              <li>
                <code>VITE_APPWRITE_PROJECT_ID</code>
              </li>
              <li>
                <code>VITE_APPWRITE_BUCKET_ID</code>
              </li>
            </ul>
          </div>
        </main>
      </div>
    )
  }

  if (bootStatus === 'loading') {
    return (
      <div className="boot-screen" role="status" aria-live="polite">
        <span className="brand-mark brand-mark-large">
          <FileMarkIcon size={28} />
        </span>
        <p className="boot-label">در حال آماده‌سازی این مرورگر</p>
        <span className="boot-loader" aria-hidden="true" />
      </div>
    )
  }

  if (bootStatus === 'error') {
    return (
      <div className="app">
        <header className="site-header">
          <div className="shell header-inner">
            <span className="brand">
              <span className="brand-mark">
                <FileMarkIcon size={21} />
              </span>
              <span className="brand-name">فیلم‌روم</span>
            </span>
          </div>
        </header>

        <main className="auth-main">
          <div className="auth-panel">
            <p className="eyebrow">خطای راه‌اندازی</p>
            <h1>این مرورگر باز نشد.</h1>
            <ErrorNotice
              message={bootError}
              onRetry={() => window.location.reload()}
            />
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      <Header
        view={view}
        profileName={profileName}
        adminUnlocked={adminUnlocked === true}
        onNavigate={navigate}
        onAdminSignOut={handleAdminSignOut}
      />

      {view === 'admin' || view === 'admin-qr' ? (
        adminUnlocked === true ? (
          view === 'admin-qr' ? (
            <QrStudio />
          ) : (
            <AdminApp
              rawFiles={rawFiles}
              filesStatus={filesStatus}
              filesError={filesError}
              onRefresh={refreshFiles}
            />
          )
        ) : adminUnlocked === null ? (
          <main className="auth-main">
            <div className="auth-panel" role="status" aria-live="polite">
              <p className="eyebrow">دسترسی مدیریت</p>
              <h1>در حال بررسی نشست شما…</h1>
              <span className="boot-loader" aria-hidden="true" />
            </div>
          </main>
        ) : (
          <AdminLogin
            configured={isAdminConfigured}
            onLogin={handleAdminLogin}
            onBack={() => navigate('user')}
          />
        )
      ) : profileName ? (
        <UserApp
          fingerprint={fingerprint}
          name={profileName}
          rawFiles={rawFiles}
          filesStatus={filesStatus}
          filesError={filesError}
          onRefresh={refreshFiles}
        />
      ) : (
        <NameGate onSubmit={handleNameSubmit} />
      )}

      <Footer />
    </div>
  )
}
