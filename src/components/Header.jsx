import { initialsFor } from '../lib/profile'
import { FileMarkIcon } from './Icons'

export default function Header({
  view,
  profileName,
  adminUnlocked,
  onNavigate,
  onAdminSignOut,
}) {
  const isAdminView = view === 'admin'

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <button
          className="brand"
          type="button"
          onClick={() => onNavigate('user')}
          aria-label="Fileroom home"
        >
          <span className="brand-mark">
            <FileMarkIcon size={21} />
          </span>
          <span className="brand-name">Fileroom</span>
        </button>

        <div className="header-actions">
          {isAdminView ? (
            <>
              <span className="admin-badge">
                <span className="status-dot" />
                Admin
              </span>
              <button
                className="text-link"
                type="button"
                onClick={() => onNavigate('user')}
              >
                Uploads
              </button>
              {adminUnlocked ? (
                <button
                  className="text-link"
                  type="button"
                  onClick={onAdminSignOut}
                >
                  Sign out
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
