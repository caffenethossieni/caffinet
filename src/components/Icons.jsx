function Icon({ children, size = 18, className = '', ...props }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  )
}

export function FileMarkIcon({ size = 24, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="M6 2.75h8l4 4v14.5H6z" />
      <path d="M14 2.75v4.5h4" />
    </Icon>
  )
}

export function UploadIcon({ size = 18, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="M12 15.5V4" />
      <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
      <path d="M4.5 15v4.5h15V15" />
    </Icon>
  )
}

export function DownloadIcon({ size = 17, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="M12 4v11.5" />
      <path d="m7.5 11 4.5 4.5L16.5 11" />
      <path d="M4.5 20h15" />
    </Icon>
  )
}

export function ArrowLeftIcon({ size = 16, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="M19 12H5" />
      <path d="m10.5 6.5-5.5 5.5 5.5 5.5" />
    </Icon>
  )
}

export function ArrowRightIcon({ size = 17, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="M5 12h14" />
      <path d="m13.5 6.5 5.5 5.5-5.5 5.5" />
    </Icon>
  )
}

export function ChevronRightIcon({ size = 17, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="m9 5 7 7-7 7" />
    </Icon>
  )
}

export function SearchIcon({ size = 17, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4 4" />
    </Icon>
  )
}

export function RefreshIcon({ size = 16, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="M19.5 10.5A7.5 7.5 0 1 0 18 16.2" />
      <path d="M19.5 4.5v6h-6" />
    </Icon>
  )
}

export function CheckIcon({ size = 16, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </Icon>
  )
}

export function AlertIcon({ size = 17, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5" />
      <path d="M12 16.5h.01" />
    </Icon>
  )
}

export function CloseIcon({ size = 15, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </Icon>
  )
}

export function QrIcon({ size = 18, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
      <path d="M14 14h2.5v2.5H14z" />
      <path d="M18 18h2.5v2.5H18z" />
      <path d="M14 20.5h2" />
      <path d="M20.5 14v2" />
    </Icon>
  )
}

export function CopyIcon({ size = 16, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <rect x="9" y="9" width="11.5" height="11.5" rx="2" />
      <path d="M15 9V5.5A2 2 0 0 0 13 3.5H5.5a2 2 0 0 0-2 2V13a2 2 0 0 0 2 2H9" />
    </Icon>
  )
}

export function TextIcon({ size = 16, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="M4 6h16" />
      <path d="M4 11h12" />
      <path d="M4 16h8" />
      <path d="M4 20h5" />
    </Icon>
  )
}

export function WifiIcon({ size = 16, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="M3.5 9.5a13 13 0 0 1 17 0" />
      <path d="M6.5 13a8.5 8.5 0 0 1 11 0" />
      <path d="M9.5 16.4a4 4 0 0 1 5 0" />
      <path d="M12 20h.01" />
    </Icon>
  )
}

export function LinkIcon({ size = 16, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <path d="M10.2 13.8a4.25 4.25 0 0 0 6 0l2.1-2.1a4.25 4.25 0 1 0-6-6L11 7" />
      <path d="M13.8 10.2a4.25 4.25 0 0 0-6 0l-2.1 2.1a4.25 4.25 0 1 0 6 6L13 17" />
    </Icon>
  )
}

export function ContactIcon({ size = 16, className = '' }) {
  return (
    <Icon size={size} className={className}>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <circle cx="9" cy="10.5" r="2.3" />
      <path d="M5.8 16.2c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4" />
      <path d="M15 9.5h3" />
      <path d="M15 13h3" />
    </Icon>
  )
}
