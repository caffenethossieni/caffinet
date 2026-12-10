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
