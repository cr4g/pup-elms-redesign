// "Dec 1, 2026, 7:07 AM". Local to the submission feature so it doesn't touch utils/formatDate.js.
export function formatDateTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })
}