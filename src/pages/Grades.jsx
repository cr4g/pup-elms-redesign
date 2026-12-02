import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getCountdown } from '../hooks/useCountdown'
import StatusBadge from '../components/common/StatusBadge'
import { formatDateTime } from '../components/submission/formatDateTime'
import { gradebook } from '../data/gradebook'
import './Grades.css'

const STATUS_UI = {
    graded: { variant: 'success', text: 'Graded' },
    waiting: { variant: 'success', text: 'Submitted' },
    missing: { variant: 'danger', text: 'Missing – not submitted' },
    pending: { variant: 'neutral', text: 'Not submitted yet', plain: true },
}

// "2 days early" / "6 hours late"
function earlyLate(submittedAt, dueAt) {
    const diff = new Date(dueAt) - new Date(submittedAt)
    const mins = Math.round(Math.abs(diff) / 60000)
    let amount
    if (mins < 60) {
        amount = `${mins} min${mins === 1 ? '' : 's'}`
    } else if (mins < 1440) {
        const h = Math.round(mins / 60)
        amount = `${h} hour${h === 1 ? '' : 's'}`
    } else {
        const d = Math.round(mins / 1440)
        amount = `${d} day${d === 1 ? '' : 's'}`
    }
    return `${amount} ${diff >= 0 ? 'early' : 'late'}`
}

// Ginagawang row na pwedeng i-display (kinukuha ang live data kung kailangan)
function resolveRow(row, assignments, submissions) {
    if (row.kind === 'sample') return { ...row, action: null }

    const task = assignments.find((a) => a.id === row.taskId)
    if (!task) return null

    const to = task.type === 'quiz' ? `/quiz/${task.id}` : `/assignment/${task.id}`
    const sub = submissions[task.id]

    if (sub) {
        return {
            key: row.key,
            title: task.title,
            status: 'waiting',
            note: `Submitted ${earlyLate(sub.submittedAt, task.dueAt)} · ${formatDateTime(sub.submittedAt)}`,
            action: { to, label: 'View submission' },
        }
    }

    const { label, overdue } = getCountdown(task.dueAt)
    return {
        key: row.key,
        title: task.title,
        status: overdue ? 'missing' : 'pending',
        note: `${label} · ${formatDateTime(task.dueAt)}`,
        action: { to, label: 'Open task' },
    }
}

const percent = (r) => (r.score / r.max) * 100

function average(rows) {
    const graded = rows.filter((r) => r.status === 'graded')
    if (graded.length === 0) return null
    return Math.round(graded.reduce((sum, r) => sum + percent(r), 0) / graded.length)
}

export default function Grades() {
    const { assignments, submissions } = useApp()
    const [courseFilter, setCourseFilter] = useState('all')

    const courses = gradebook.map((c) => ({
        ...c,
        rows: c.rows
            .map((r) => resolveRow(r, assignments, submissions))
            .filter(Boolean),
    }))

    const allRows = courses.flatMap((c) => c.rows)
    const overall = average(allRows)
    const waiting = allRows.filter((r) => r.status === 'waiting').length
    const missing = allRows.filter((r) => r.status === 'missing').length

    const visible =
        courseFilter === 'all'
            ? courses
            : courses.filter((c) => c.courseId === courseFilter)

    return (
        <div className="gr-page">
            <h1>My Grades</h1>

            <div className="gr-summary">
                <div className="gr-overall">
                    <p className="gr-label">Overall average</p>
                    <p className="gr-big">{overall === null ? '—' : `${overall}%`}</p>
                </div>
                <div className="gr-stats">
                    <div className="gr-stat">
                        <p>Waiting for grade</p>
                        <strong>{waiting}</strong>
                    </div>
                    <div className="gr-stat">
                        <p>Missing work</p>
                        <strong>{missing}</strong>
                    </div>
                </div>
            </div>

            <div className="gr-filter">
                <label htmlFor="gr-course">Show course:</label>
                <select
                    id="gr-course"
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                >
                    <option value="all">All courses</option>
                    {courses.map((c) => (
                        <option key={c.courseId} value={c.courseId}>
                            {c.code} – {c.title}
                        </option>
                    ))}
                </select>
            </div>

            {visible.map((c) => {
                const avg = average(c.rows)
                const headingId = `gr-course-${c.courseId}`
                return (
                    <section key={c.courseId} className="gr-course" aria-labelledby={headingId}>
                        <header className="gr-course-head">
                            <h2 id={headingId}>
                                {c.code} – {c.title}
                            </h2>
                            <span className="gr-pill">
                                {avg === null ? 'No grades yet' : `Course average: ${avg}%`}
                            </span>
                        </header>

                        <div
                            className="gr-table-wrap"
                            role="region"
                            aria-label={`Grades for ${c.title}`}
                            tabIndex={0}
                        >
                            <table className="gr-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Task</th>
                                        <th scope="col">Status</th>
                                        <th scope="col">Grade</th>
                                        <th scope="col">
                                            <span className="gr-sr">Action</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {c.rows.map((r) => {
                                        const ui = STATUS_UI[r.status]
                                        return (
                                            <tr key={r.key}>
                                                <td>
                                                    <strong>{r.title}</strong>
                                                    <div className="gr-note">{r.note}</div>
                                                </td>
                                                <td>
                                                    {ui.plain ? <span className="gr-muted">{ui.text}</span> : <StatusBadge variant={ui.variant}>{ui.text}</StatusBadge>}
                                                </td>
                                                <td>
                                                    {r.status === 'graded' ? (
                                                        <>
                                                            <strong>
                                                                {r.score} / {r.max} ({Math.round(percent(r))}%)
                                                            </strong>
                                                            <div className="gr-bar" aria-hidden="true">
                                                                <span style={{ width: `${percent(r)}%` }} />
                                                            </div>
                                                            <div className="gr-remark">{r.remark}</div>
                                                            <div className="gr-feedback">
                                                                <strong>Feedback:</strong> {r.feedback}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <span className="gr-muted">Not graded yet</span>
                                                    )}
                                                </td>
                                                <td className="gr-action">
                                                    {r.action && <Link to={r.action.to}>{r.action.label}</Link>}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )
            })}
        </div>
    )
}