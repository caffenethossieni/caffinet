import { useState } from 'react'
import { getDownloadUrl } from '../lib/appwrite'
import { formatBytes, formatDate } from '../lib/files'
import { DownloadIcon, FileMarkIcon } from './Icons'

function FileSkeleton() {
  return (
    <div className="file-skeleton" role="status" aria-label="در حال بارگذاری فایل‌ها">
      {[0, 1, 2].map((row) => (
        <div className="skeleton-row" key={row}>
          <span className="skeleton-glyph" />
          <span className="skeleton-line skeleton-line-name" />
          <span className="skeleton-line skeleton-line-small" />
          <span className="skeleton-line skeleton-line-date" />
        </div>
      ))}
    </div>
  )
}

export default function FileList({
  files,
  loading = false,
  emptyTitle = 'هنوز فایلی نیست.',
  emptyText = 'یک سند بارگذاری کنید تا اینجا نمایش داده شود.',
}) {
  const [downloadingId, setDownloadingId] = useState(null)
  const [downloadError, setDownloadError] = useState('')

  if (loading) return <FileSkeleton />

  if (!files.length) {
    return (
      <div className="empty-state">
        <span className="empty-icon">
          <FileMarkIcon size={22} />
        </span>
        <div>
          <p className="empty-title">{emptyTitle}</p>
          <p className="empty-text">{emptyText}</p>
        </div>
      </div>
    )
  }

  async function handleDownload(file) {
    if (downloadingId) return

    setDownloadingId(file.file.$id)
    setDownloadError('')

    const url = getDownloadUrl(file.file.$id)

    try {
      const response = await fetch(url)

      if (!response.ok) throw new Error('درخواست دانلود ناموفق بود.')

      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')

      anchor.href = objectUrl
      anchor.download = file.originalName || file.file.name || 'فایل'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()

      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000)
    } catch {
      // Fall back to Appwrite's attachment response if the blob request fails.
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.rel = 'noopener noreferrer'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      setDownloadError(
        'مرورگر نتوانست فایل را آماده کند؛ به‌جای آن، دانلود مستقیم باز شد.',
      )
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <>
      {downloadError ? (
        <p className="download-note" role="alert">
          {downloadError}
        </p>
      ) : null}

      <table className="file-table">
        <thead>
          <tr>
            <th scope="col">نام</th>
            <th scope="col" className="col-size">
              حجم
            </th>
            <th scope="col" className="col-date">
              تاریخ
            </th>
            <th scope="col" className="col-action">
              <span className="visually-hidden">دانلود</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => {
            const isDownloading = downloadingId === file.file.$id

            return (
              <tr key={file.file.$id}>
                <td>
                  <div className="file-name-cell">
                    <span className="file-glyph" aria-hidden="true">
                      {file.extension}
                    </span>
                    <div className="file-name-body">
                      <span className="file-name" title={file.originalName} dir="auto">
                        {file.originalName}
                      </span>
                      <span className="file-meta-mobile">
                        {formatBytes(file.size)} · {formatDate(file.createdAt)}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="col-size file-muted">{formatBytes(file.size)}</td>
                <td className="col-date file-muted">{formatDate(file.createdAt)}</td>
                <td className="col-action">
                  <button
                    className="icon-button"
                    type="button"
                    onClick={() => handleDownload(file)}
                    disabled={Boolean(downloadingId)}
                    aria-label={`دانلود ${file.originalName}`}
                    aria-busy={isDownloading}
                    title="دانلود"
                  >
                    {isDownloading ? (
                      <span className="button-spinner" aria-hidden="true" />
                    ) : (
                      <DownloadIcon size={17} />
                    )}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </>
  )
}
