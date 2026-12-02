// variant: 'warning' | 'success' | 'danger' | 'neutral'
// Text lang. Ang mismong salita ang nagsasabi ng status, hindi lang kulay.
export default function StatusBadge({ variant = 'neutral', children }) {
  return <span className={`badge badge-${variant}`}>{children}</span>
}