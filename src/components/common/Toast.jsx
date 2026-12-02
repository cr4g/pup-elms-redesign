import Icon from './Icon'

export default function Toast({ toast, onClose }) {
  if (!toast) return null

  return (
    <div
      className={`toast toast-${toast.type}`}
      role="status"
      aria-live="polite"
    >
      <Icon name={toast.type === 'error' ? 'alert' : 'check'} size={18} />
      <span>{toast.message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss message">
        <Icon name="x" size={18} />
      </button>
    </div>
  )
}