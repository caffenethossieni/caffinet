import { initialsFor } from '../lib/profile'
import { FileMarkIcon } from './Icons'

export default function Header({
  view,
  profileName,
  adminUnlocked,
  onNavigate,
  onAdminSignOut,
}) {
  const isAdminView = view === 'admin' || view === 'admin-qr'

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <button
          className="brand"
          type="button"
          onClick={() => onNavigate('user')}
          aria-label="خانهٔ فیلم‌روم"
        >
          <span className="brand-mark">
            <FileMarkIcon size={21} />
          </span>
          <span className="brand-name">فیلم‌روم</span>
        </button>

        <div className="header-actions">
          {isAdminView ? (
            <>
              <span className="admin-badge">
                <span className="status-dot" />
                مدیر
              </span>

              {adminUnlocked ? (
                <nav className="admin-nav" aria-label="بخش‌های مدیریت">
                  <button
                    className={`admin-nav-link ${
                      view === 'admin' ? 'is-active' : ''
                    }`}
                    type="button"
                    aria-current={view === 'admin' ? 'page' : undefined}
                    onClick={() => onNavigate('admin')}
                  >
                    فایل‌ها
                  </button>
                  <button
                    className={`admin-nav-link ${
                      view === 'admin-qr' ? 'is-active' : ''
                    }`}
                    type="button"
                    aria-current={view === 'admin-qr' ? 'page' : undefined}
                    onClick={() => onNavigate('admin-qr')}
                  >
                    استودیو QR
                  </button>
                </nav>
              ) : (
                <button
                  className="text-link"
                  type="button"
                  onClick={() => onNavigate('user')}
                >
                  صفحهٔ بارگذاری
                </button>
              )}

              {adminUnlocked ? (
                <button
                  className="text-link"
                  type="button"
                  onClick={onAdminSignOut}
                >
                  خروج
                </button>
              ) : null}
            </>
          ) : profileName ? (
            <span className="profile-chip">
              <span className="avatar avatar-small">
                {initialsFor(profileName)}
              </span>
              <span className="profile-chip-name">{profileName}</span>
            </span>
          ) : null}
        </div>
      </div>
    </header>
  )
}
