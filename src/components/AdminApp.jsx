import { useEffect, useMemo, useState } from 'react'
import {
  fileCountLabel,
  formatBytes,
  formatDate,
  groupFilesByProfile,
} from '../lib/files'
import { initialsFor } from '../lib/profile'
import ErrorNotice from './ErrorNotice'
import FileList from './FileList'
import {
  ArrowLeftIcon,
  ChevronRightIcon,
  FileMarkIcon,
  RefreshIcon,
  SearchIcon,
} from './Icons'

function AdminListSkeleton() {
  return (
    <div className="profile-skeleton" role="status" aria-label="Loading profiles">
      {[0, 1, 2].map((row) => (
        <div className="profile-skeleton-row" key={row}>
          <span className="skeleton-avatar" />
          <span className="skeleton-line skeleton-line-name" />
          <span className="skeleton-line skeleton-line-fingerprint" />
          <span className="skeleton-line skeleton-line-small" />
        </div>
      ))}
    </div>
  )
}

export default function AdminApp({
  rawFiles,
  filesStatus,
  filesError,
  onRefresh,
}) {
  const [selectedFingerprint, setSelectedFingerprint] = useState(null)
  const [query, setQuery] = useState('')

  const profiles = useMemo(() => groupFilesByProfile(rawFiles), [rawFiles])
  const totalFiles = useMemo(
    () => profiles.reduce((sum, profile) => sum + profile.files.length, 0),
    [profiles],
  )

  const selectedProfile = profiles.find(
    (profile) => profile.fingerprint === selectedFingerprint,
  )

  const initialLoading =
    (filesStatus === 'loading' || filesStatus === 'idle') && rawFiles.length === 0

  const normalizedQuery = query.trim().toLowerCase()
  const visibleProfiles = normalizedQuery
    ? profiles.filter(
        (profile) =>
          profile.name.toLowerCase().includes(normalizedQuery) ||
          profile.fingerprint.includes(normalizedQuery) ||
          profile.files.some((file) =>
            file.originalName.toLowerCase().includes(normalizedQuery),
          ),
      )
    : profiles

  useEffect(() => {
    if (!selectedFingerprint) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') setSelectedFingerprint(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedFingerprint])

  useEffect(() => {
    if (selectedFingerprint && !profiles.some((p) => p.fingerprint === selectedFingerprint)) {
      setSelectedFingerprint(null)
    }
  }, [profiles, selectedFingerprint])

  function handleRefresh() {
    onRefresh()
  }

  if (selectedProfile) {
    return (
      <main className="page shell admin-page">
        <button
          className="back-link"
          type="button"
          onClick={() => setSelectedFingerprint(null)}
        >
          <ArrowLeftIcon size={15} />
          All profiles
        </button>

        <header className="profile-detail-header">
          <div className="profile-detail-identity">
            <span className="avatar avatar-large">
              {initialsFor(selectedProfile.name)}
            </span>
            <div>
              <p className="eyebrow">Profile</p>
              <h1>{selectedProfile.name}</h1>
              <p className="fingerprint-line">
                <span>Fingerprint</span>
                <code>{selectedProfile.fingerprint}</code>
              </p>
            </div>
          </div>

          <div className="profile-facts">
            <span>{fileCountLabel(selectedProfile.files.length)}</span>
            <span>{formatBytes(selectedProfile.totalSize)}</span>
            <span>Last upload {formatDate(selectedProfile.latestAt)}</span>
          </div>
        </header>

        <section className="files-section" aria-labelledby="profile-files-title">
          <div className="section-heading">
            <div className="section-title">
              <h2 id="profile-files-title">Documents</h2>
            </div>
            <div className="section-tools">
              <button
                className="text-button"
                type="button"
                onClick={handleRefresh}
                disabled={filesStatus === 'loading'}
              >
                <RefreshIcon size={14} />
                {filesStatus === 'loading' ? 'Refreshing' : 'Refresh'}
              </button>
            </div>
          </div>

          {filesError ? (
            <ErrorNotice message={filesError} onRetry={handleRefresh} />
          ) : null}

          <FileList
            files={selectedProfile.files}
            emptyTitle="No files from this profile."
            emptyText="The uploaded documents will appear here."
          />
        </section>
      </main>
    )
  }

  return (
    <main className="page shell admin-page">
      <header className="page-header">
        <div className="page-heading">
          <p className="eyebrow">Admin console</p>
          <h1>Uploaded files.</h1>
          <p className="lede">
            Select a profile to review its documents, or download a file
            directly.
          </p>
        </div>
      </header>

      <div className="toolbar">
        <label className="search-field">
          <SearchIcon size={16} />
          <span className="visually-hidden">Search profiles</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search users by name, fingerprint, or file"
          />
        </label>

        <div className="toolbar-actions">
          <span className="toolbar-count">
            {normalizedQuery
              ? `${visibleProfiles.length} of ${profiles.length} profiles`
              : `${profiles.length} ${
                  profiles.length === 1 ? 'profile' : 'profiles'
                } · ${fileCountLabel(totalFiles)}`}
          </span>
          <button
            className="button button-secondary button-compact"
            type="button"
            onClick={handleRefresh}
            disabled={filesStatus === 'loading'}
          >
            <RefreshIcon size={14} />
            {filesStatus === 'loading' ? 'Refreshing' : 'Refresh'}
          </button>
        </div>
      </div>

      {filesError ? (
        <ErrorNotice message={filesError} onRetry={handleRefresh} />
      ) : null}

      {initialLoading ? <AdminListSkeleton /> : null}

      {!initialLoading && profiles.length > 0 ? (
        <>
          <div className="profile-list-header" aria-hidden="true">
            <span>Profile</span>
            <span>Fingerprint</span>
            <span>Files</span>
            <span>Last upload</span>
            <span />
          </div>

          {visibleProfiles.length ? (
            <ul className="profile-list">
              {visibleProfiles.map((profile) => (
                <li key={profile.fingerprint}>
                  <button
                    className="profile-row"
                    type="button"
                    onClick={() => setSelectedFingerprint(profile.fingerprint)}
                  >
                    <span className="profile-identity">
                      <span className="avatar">
                        {initialsFor(profile.name)}
                      </span>
                      <span className="profile-identity-text">
                        <span className="profile-name">{profile.name}</span>
                        <span className="profile-mobile-meta">
                          {fileCountLabel(profile.files.length)} ·{' '}
                          {formatDate(profile.latestAt)}
                        </span>
                      </span>
                    </span>

                    <code className="profile-fingerprint">
                      {profile.fingerprint.slice(0, 12)}…
                    </code>

                    <span
                      className="profile-file-count"
                      aria-label={fileCountLabel(profile.files.length)}
                    >
                      {profile.files.length}
                    </span>

                    <span className="profile-date">
                      {formatDate(profile.latestAt)}
                    </span>

                    <ChevronRightIcon className="profile-chevron" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">
                <SearchIcon size={20} />
              </span>
              <div>
                <p className="empty-title">No matching profiles.</p>
                <p className="empty-text">
                  Try a different name, part of a fingerprint, or a file name.
                </p>
              </div>
            </div>
          )}
        </>
      ) : null}

      {!initialLoading && profiles.length === 0 && !filesError ? (
        <div className="empty-state">
          <span className="empty-icon">
            <FileMarkIcon size={22} />
          </span>
          <div>
            <p className="empty-title">No uploads yet.</p>
            <p className="empty-text">
              Profiles and their documents will appear here after the first
              upload.
            </p>
          </div>
        </div>
      ) : null}
    </main>
  )
}
