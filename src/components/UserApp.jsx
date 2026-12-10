import { useMemo, useState } from 'react'
import { uploadBucketFile } from '../lib/appwrite'
import { describeError } from '../lib/errors'
import {
  buildStorageName,
  filesForFingerprint,
  formatBytes,
  shortFingerprint,
} from '../lib/files'
import Dropzone from './Dropzone'
import ErrorNotice from './ErrorNotice'
import FileList from './FileList'
import { RefreshIcon } from './Icons'
import UploadQueue from './UploadQueue'

function createUploadId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export default function UserApp({
  fingerprint,
  name,
  rawFiles,
  filesStatus,
  filesError,
  onRefresh,
}) {
  const [uploads, setUploads] = useState([])
  const [announcement, setAnnouncement] = useState('')

  const files = useMemo(
    () => filesForFingerprint(rawFiles, fingerprint),
    [rawFiles, fingerprint],
  )

  const totalSize = useMemo(
    () => files.reduce((sum, file) => sum + file.size, 0),
    [files],
  )

  const initialLoading =
    (filesStatus === 'loading' || filesStatus === 'idle') && rawFiles.length === 0

  function updateUpload(id, patch) {
    setUploads((current) =>
      current.map((upload) =>
        upload.id === id ? { ...upload, ...patch } : upload,
      ),
    )
  }

  function dismissUpload(id) {
    setUploads((current) => current.filter((upload) => upload.id !== id))
  }

  async function handleFiles(selectedFiles) {
    const validFiles = selectedFiles.filter((file) => file?.name)
    if (!validFiles.length) return

    const queued = validFiles.map((file) => ({
      id: createUploadId(),
      file,
      name: file.name,
      size: file.size,
      progress: 0,
      status: 'queued',
      error: '',
    }))

    setUploads((current) => [...current, ...queued])

    for (const upload of queued) {
      updateUpload(upload.id, { status: 'uploading', progress: 0 })

      try {
        const storageName = buildStorageName(name, fingerprint, upload.file.name)
        const uploadFile = new File([upload.file], storageName, {
          type: upload.file.type || 'application/octet-stream',
          lastModified: upload.file.lastModified,
        })

        await uploadBucketFile(uploadFile, (progress) => {
          updateUpload(upload.id, { progress })
        })

        updateUpload(upload.id, { status: 'success', progress: 100 })
        setAnnouncement(`${upload.name} uploaded.`)
        window.setTimeout(() => dismissUpload(upload.id), 5000)
      } catch (error) {
        updateUpload(upload.id, {
          status: 'error',
          error: describeError(error),
        })
        setAnnouncement(`${upload.name} failed to upload.`)
      }
    }

    await onRefresh()
  }

  function handleRefresh() {
    onRefresh()
  }

  return (
    <main className="page shell user-page">
      <header className="page-header">
        <div className="page-heading">
          <p className="eyebrow">Your documents</p>
          <h1>Your files.</h1>
          <p className="lede">
            Upload any document. Everything here is linked to this browser.
          </p>
        </div>

        <div className="profile-summary">
          <span className="meta-label">Profile</span>
          <span className="meta-name">{name}</span>
          <span className="meta-key" title={fingerprint}>
            ID {shortFingerprint(fingerprint, 10)}
          </span>
        </div>
      </header>

      <section className="upload-section" aria-label="Upload files">
        <Dropzone onFiles={handleFiles} />
        <UploadQueue
          uploads={uploads}
          onDismiss={dismissUpload}
          announcement={announcement}
        />
      </section>

      <section className="files-section" aria-labelledby="your-files-title">
        <div className="section-heading">
          <div className="section-title">
            <h2 id="your-files-title">Files</h2>
            <span className="count">{files.length}</span>
          </div>

          <div className="section-tools">
            {totalSize > 0 ? (
              <span className="section-meta">{formatBytes(totalSize)}</span>
            ) : null}
            <button
              className="text-button refresh-button"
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

        {initialLoading ? (
          <FileList files={[]} loading />
        ) : filesStatus === 'error' && rawFiles.length === 0 ? null : (
          <FileList
            files={files}
            emptyTitle="No files yet."
            emptyText="Upload a document above and it will appear here."
          />
        )}
      </section>
    </main>
  )
}
