// Date helpers for the PUP eLMS redesign. All output uses Philippine time.
const TZ = 'Asia/Manila';
const MS_HOUR = 3600 * 1000;
const MS_DAY = 24 * MS_HOUR;

const toDate = (v) => (v instanceof Date ? v : new Date(v));
const valid = (d) => d instanceof Date && !Number.isNaN(d.getTime());

function span(ms) {
  const abs = Math.abs(ms);
  const [n, u] = abs >= MS_DAY ? [Math.floor(abs / MS_DAY), 'day']
    : abs >= MS_HOUR ? [Math.floor(abs / MS_HOUR), 'hour']
    : [Math.max(1, Math.floor(abs / 60000)), 'minute'];
  return `${n} ${u}${n === 1 ? '' : 's'}`;
}

/** "Dec 5, 2026" */
export function formatDate(value) {
  const d = toDate(value);
  if (!valid(d)) return '—';
  return new Intl.DateTimeFormat('en-PH', { timeZone: TZ, month: 'short', day: 'numeric', year: 'numeric' }).format(d);
}

/** "Dec 5, 2026, 11:42 PM" */
export function formatDateTime(value) {
  const d = toDate(value);
  if (!valid(d)) return '—';
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: TZ, month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(d);
}

/** Plain-language deadline: "Due in 2 days", "Overdue by 3 hours". */
export function formatRelativeDeadline(due, now = new Date()) {
  const d = toDate(due);
  if (!valid(d)) return '—';
  const diff = d.getTime() - toDate(now).getTime();
  return diff < 0 ? `Overdue by ${span(diff)}` : `Due in ${span(diff)}`;
}

/** "Submitted 2 days early" / "Submitted 3 hours late" / "Submitted on time". */
export function formatSubmissionTiming(submittedAt, due) {
  const s = toDate(submittedAt), d = toDate(due);
  if (!valid(s) || !valid(d)) return '';
  const diff = d.getTime() - s.getTime();
  if (Math.abs(diff) < 60000) return 'Submitted on time';
  return `Submitted ${span(diff)} ${diff > 0 ? 'early' : 'late'}`;
}
