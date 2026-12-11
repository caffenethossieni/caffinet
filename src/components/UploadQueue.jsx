import { formatBytes } from '../lib/files'
import { AlertIcon, CheckIcon, CloseIcon, FileMarkIcon } from './Icons'

function statusLabel(upload) {
  if (upload.status === 'queued') return 'در انتظار'
  if (upload.status === 'uploading') return `${Math.round(upload.progress || 0)}٪`
  if (upload.status === 'success') return 'بارگذاری شد'
  return 'ناموفق'
}

export default function UploadQueue({ uploads, onDismiss, announcement }) {
  if (!uploads.length && !announcement) return null

  return (
    <div className="upload-queue">
      {uploads.length ? (
        <ul className="upload-list" aria-label="بارگذاری فایل‌ها">
          {uploads.map((upload) => {
            const isUploading = upload.status === 'uploading'
            const isSuccess = upload.status === 'success'
            const isError = upload.status === 'error'
            const canDismiss = isSuccess || isError

            return (
              <li
                className={`upload-item${isError ? ' is-error' : ''}${
                  isSuccess ? ' is-success' : ''
                }`}
                key={upload.id}
              >
                <span className="upload-file-icon">
                  <FileMarkIcon size={18} />
                </span>

                <div className="upload-body">
                  <div className="upload-line">
                    <span className="upload-name" title={upload.name} dir="auto">
                      {upload.name}
                    </span>
                    <span className="upload-size">
                      {formatBytes(upload.size)}
                    </span>
                  </div>

                  {isError ? (
                    <p className="upload-error">{upload.error}</p>
                  ) : (
                    <div className="progress-track" aria-hidden="true">
                      <span
                        className="progress-fill"
                        style={{ width: `${isSuccess ? 100 : upload.progress || 0}%` }}
                      />
                    </div>
                  )}
                </div>

                <span className={`upload-status${isError ? ' status-error' : ''}`}>
                  {isSuccess ? <CheckIcon size={13} /> : null}
                  {isError ? <AlertIcon size={13} /> : null}
                  {statusLabel(upload)}
                </span>

                {canDismiss ? (
                  <button
                    className="icon-button upload-dismiss"
                    type="button"
                    onClick={() => onDismiss(upload.id)}
                    aria-label={`بستن ${upload.name}`}
                  >
                    <CloseIcon size={13} />
                  </button>
                ) : isUploading ? (
                  <span className="upload-spinner" aria-hidden="true" />
                ) : (
                  <span className="upload-spinner-placeholder" aria-hidden="true" />
                )}
              </li>
            )
          })}
        </ul>
      ) : null}

      <p className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}
