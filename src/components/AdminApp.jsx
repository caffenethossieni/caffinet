import { useEffect, useMemo, useState } from 'react'
import {
  fileCountLabel,
  formatBytes,
  formatDate,
  formatNumber,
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
    <div className="profile-skeleton" role="status" aria-label="در حال بارگذاری پروفایل‌ها">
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
          <ArrowLeftIcon size={15} className="icon-directional" />
          همهٔ پروفایل‌ها
        </button>

        <header className="profile-detail-header">
          <div className="profile-detail-identity">
            <span className="avatar avatar-large">
              {initialsFor(selectedProfile.name)}
            </span>
            <div>
              <p className="eyebrow">پروفایل</p>
              <h1 dir="auto">{selectedProfile.name}</h1>
              <p className="fingerprint-line">
                <span>اثر انگشت</span>
                <code dir="ltr">{selectedProfile.fingerprint}</code>
              </p>
            </div>
          </div>

          <div className="profile-facts">
            <span>{fileCountLabel(selectedProfile.files.length)}</span>
            <span>{formatBytes(selectedProfile.totalSize)}</span>
            <span>آخرین بارگذاری {formatDate(selectedProfile.latestAt)}</span>
          </div>
        </header>

        <section className="files-section" aria-labelledby="profile-files-title">
          <div className="section-heading">
            <div className="section-title">
              <h2 id="profile-files-title">اسناد</h2>
            </div>
            <div className="section-tools">
              <button
                className="text-button"
                type="button"
                onClick={handleRefresh}
                disabled={filesStatus === 'loading'}
              >
                <RefreshIcon size={14} />
                {filesStatus === 'loading' ? 'در حال به‌روزرسانی' : 'به‌روزرسانی'}
              </button>
            </div>
          </div>

          {filesError ? (
            <ErrorNotice message={filesError} onRetry={handleRefresh} />
          ) : null}

          <FileList
            files={selectedProfile.files}
            emptyTitle="فایلی از این پروفایل نیست."
            emptyText="اسناد بارگذاری‌شده اینجا نمایش داده می‌شوند."
          />
        </section>
      </main>
    )
  }

  return (
    <main className="page shell admin-page">
      <header className="page-header">
        <div className="page-heading">
          <p className="eyebrow">کنسول مدیریت</p>
          <h1>فایل‌های بارگذاری‌شده.</h1>
          <p className="lede">
            یک پروفایل را انتخاب کنید تا اسنادش را ببینید، یا فایلی را مستقیم
            دانلود کنید.
          </p>
        </div>
      </header>

      <div className="toolbar">
        <label className="search-field">
          <SearchIcon size={16} />
          <span className="visually-hidden">جستجوی پروفایل‌ها</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجوی کاربران با نام، اثر انگشت یا فایل"
          />
        </label>

        <div className="toolbar-actions">
          <span className="toolbar-count">
            {normalizedQuery
              ? `${formatNumber(visibleProfiles.length)} از ${formatNumber(
                  profiles.length,
                )} پروفایل`
              : `${formatNumber(profiles.length)} پروفایل · ${fileCountLabel(
                  totalFiles,
                )}`}
          </span>
          <button
            className="button button-secondary button-compact"
            type="button"
            onClick={handleRefresh}
            disabled={filesStatus === 'loading'}
          >
            <RefreshIcon size={14} />
            {filesStatus === 'loading' ? 'در حال به‌روزرسانی' : 'به‌روزرسانی'}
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
            <span>پروفایل</span>
            <span>اثر انگشت</span>
            <span>فایل‌ها</span>
            <span>آخرین بارگذاری</span>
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
                        <span className="profile-name" dir="auto">{profile.name}</span>
                        <span className="profile-mobile-meta">
                          {fileCountLabel(profile.files.length)} ·{' '}
                          {formatDate(profile.latestAt)}
                        </span>
                      </span>
                    </span>

                    <code className="profile-fingerprint" dir="ltr">
                      {profile.fingerprint.slice(0, 12)}…
                    </code>

                    <span
                      className="profile-file-count"
                      aria-label={fileCountLabel(profile.files.length)}
                    >
                      {formatNumber(profile.files.length)}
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
                <p className="empty-title">پروفایلی پیدا نشد.</p>
                <p className="empty-text">
                  نام دیگری، بخشی از اثر انگشت یا نام یک فایل را امتحان کنید.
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
            <p className="empty-title">هنوز بارگذاری‌ای نیست.</p>
            <p className="empty-text">
              پروفایل‌ها و اسنادشان پس از نخستین بارگذاری اینجا نمایش داده
              می‌شوند.
            </p>
          </div>
        </div>
      ) : null}
    </main>
  )
}
