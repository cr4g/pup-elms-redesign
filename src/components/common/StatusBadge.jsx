import Icon from './Icon'

// variant: 'warning' | 'success' | 'danger' | 'neutral'
// May icon + text para hindi lang kulay ang nagsasabi ng status (accessibility)
const ICONS = {
  warning: 'clock',
  success: 'check',
  danger: 'alert',
  neutral: 'dot',
}

export default function StatusBadge({ variant = 'neutral', children }) {
  return (
    <span className={`badge badge-${variant}`}>
      <Icon name={ICONS[variant]} size={14} /> {children}
    </span>
  )
}