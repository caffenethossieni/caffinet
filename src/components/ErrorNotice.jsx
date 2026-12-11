import { AlertIcon, RefreshIcon } from './Icons'

export default function ErrorNotice({ message, onRetry }) {
  return (
    <div className="notice notice-error notice-row" role="alert">
      <AlertIcon size={18} />
      <p>{message}</p>
      {onRetry ? (
        <button className="notice-action" type="button" onClick={onRetry}>
          <RefreshIcon size={14} />
          تلاش دوباره
        </button>
      ) : null}
    </div>
  )
}
