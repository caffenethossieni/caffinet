import { useRef, useState } from 'react'
import { UploadIcon } from './Icons'

export default function Dropzone({ onFiles }) {
  const inputRef = useRef(null)
  const dragDepth = useRef(0)
  const [isDragging, setIsDragging] = useState(false)

  function openPicker() {
    inputRef.current?.click()
  }

  function handleInputChange(event) {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (files.length) onFiles(files)
  }

  function handleDragEnter(event) {
    event.preventDefault()
    dragDepth.current += 1
    setIsDragging(true)
  }

  function handleDragOver(event) {
    event.preventDefault()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  }

  function handleDragLeave(event) {
    event.preventDefault()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setIsDragging(false)
  }

  function handleDrop(event) {
    event.preventDefault()
    dragDepth.current = 0
    setIsDragging(false)

    const files = Array.from(event.dataTransfer?.files || [])
    if (files.length) onFiles(files)
  }

  return (
    <div className="dropzone-wrap">
      <input
        ref={inputRef}
        className="visually-hidden"
        type="file"
        multiple
        onChange={handleInputChange}
        tabIndex={-1}
        aria-hidden="true"
      />

      <button
        className={`dropzone${isDragging ? ' is-dragging' : ''}`}
        type="button"
        onClick={openPicker}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <span className="dropzone-icon">
          <UploadIcon size={21} />
        </span>
        <span className="dropzone-title">
          {isDragging ? 'برای بارگذاری رها کنید' : 'فایل‌ها را برای بارگذاری رها کنید'}
        </span>
        <span className="dropzone-sub">
          یا برای انتخاب از این دستگاه کلیک کنید
        </span>
        <span className="dropzone-meta">هر نوع فایلی · چند فایل</span>
      </button>
    </div>
  )
}
