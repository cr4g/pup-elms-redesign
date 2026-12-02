import Icon from '../components/common/Icon'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import useCountdown from '../hooks/useCountdown'
import StatusBadge from '../components/common/StatusBadge'
import { formatDateTime } from '../components/submission/formatDateTime'
import {
    semesters,
    eventTypes,
    typeLabels,
    CALENDAR_SOURCE,
} from '../data/calendar'
import './Calendar.css'

const DAY = 24 * 60 * 60 * 1000

const toDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number)
    return new Date(y, m - 1, d)
}

const startOfToday = () => {
    const n = new Date()
    return new Date(n.getFullYear(), n.getMonth(), n.getDate())
}

const monthShort = (d) => d.toLocaleDateString('en-US', { month: 'short' })

function formatRange(startIso, endIso) {
    const s = toDate(startIso)
    if (!endIso || endIso === startIso) return `${monthShort(s)} ${s.getDate()}`
    const e = toDate(endIso)
    if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
        return `${monthShort(s)} ${s.getDate()}–${e.getDate()}`
    }
    return `${monthShort(s)} ${s.getDate()} – ${monthShort(e)} ${e.getDate()}`
}

function getStatus(event, today) {
    const start = toDate(event.start)
    const end = toDate(event.end ?? event.start)
    if (end < today) return { state: 'past' }
    if (start <= today) return { state: 'now' }
    return { state: 'upcoming', days: Math.round((start - today) / DAY) }
}

const byDate = (a, b) =>
    a.start.localeCompare(b.start) ||
    (a.end ?? a.start).localeCompare(b.end ?? b.start)

const allEvents = semesters.flatMap((s) => s.events)

function EventStatus({ status }) {
    if (status.state === 'now') {
        return <StatusBadge variant="success">Happening now</StatusBadge>
    }
    if (status.state === 'past') {
        return <StatusBadge variant="neutral">Done</StatusBadge>
    }
    if (status.days <= 30) {
        return (
            <StatusBadge variant="warning">
                {status.days === 1 ? 'Tomorrow' : `In ${status.days} days`}
            </StatusBadge>
        )
    }
    return null
}

function EventRow({ event, status }) {
    return (
        <li className={`cal-event ${status.state === 'past' ? 'cal-event-past' : ''}`}>
            <div className="cal-date">{formatRange(event.start, event.end)}</div>
            <div className="cal-body">
                <span className="cal-title">{event.title}</span>
                <span className={`cal-type cal-type-${event.type}`}>
                    {typeLabels[event.type]}
                </span>
            </div>
            <div className="cal-status">
                <EventStatus status={status} />
            </div>
        </li>
    )
}

function DeadlineRow({ task, courseName, submitted }) {
    const { label, urgent, overdue } = useCountdown(task.dueAt)
    const to = task.type === 'quiz' ? `/quiz/${task.id}` : `/assignment/${task.id}`

    return (
        <li>
            <Link
                to={to}
                className={`cal-deadline ${!submitted && urgent ? 'cal-deadline-urgent' : ''}`}
            >
                <div>
                    <strong>{task.title}</strong>
                    <div className="muted">
                        {courseName} · {formatDateTime(task.dueAt)}
                    </div>
                </div>
                {submitted ? (
                    <StatusBadge variant="success">Submitted</StatusBadge>
                ) : (
                    <StatusBadge variant={overdue ? 'danger' : urgent ? 'warning' : 'neutral'}>
                        {label}
                    </StatusBadge>
                )}
            </Link>
        </li>
    )
}

export default function Calendar() {
    const { assignments, courses, submissions } = useApp()
    const today = startOfToday()

    // Default: unang term na may hindi pa tapos na event
    const [termId, setTermId] = useState(() => {
        const now = startOfToday()
        const current = semesters.find((s) =>
            s.events.some((e) => getStatus(e, now).state !== 'past'),
        )
        return (current ?? semesters[0]).id
    })
    const [type, setType] = useState('all')
    const [showPast, setShowPast] = useState(true)

    const term = semesters.find((s) => s.id === termId)

    // Susunod na 3 event sa lahat ng term
    const comingUp = allEvents
        .map((event) => ({ event, status: getStatus(event, today) }))
        .filter((x) => x.status.state !== 'past')
        .sort((a, b) => byDate(a.event, b.event))
        .slice(0, 3)

    // Events ng napiling term, naka-filter, naka-group by buwan
    const visible = [...term.events]
        .sort(byDate)
        .map((event) => ({ event, status: getStatus(event, today) }))
        .filter(
            ({ event, status }) =>
                (type === 'all' || event.type === type) &&
                (showPast || status.state !== 'past'),
        )

    const groups = []
    visible.forEach((item) => {
        const key = item.event.start.slice(0, 7)
        let group = groups.find((g) => g.key === key)
        if (!group) {
            group = { key, items: [] }
            groups.push(group)
        }
        group.items.push(item)
    })

    const tasks = [...assignments].sort(
        (a, b) => new Date(a.dueAt) - new Date(b.dueAt),
    )
    const courseName = (id) => courses.find((c) => c.id === id)?.name ?? ''

    return (
        <div className="cal-page">
            <h1>Calendar</h1>
            <p className="cal-sub">
                Academic Year {CALENDAR_SOURCE.academicYear} · PUP University Calendar
            </p>

            <section className="card cal-section" aria-labelledby="cal-deadlines">
                <h2 id="cal-deadlines">Your task deadlines</h2>
                {tasks.length === 0 ? (
                    <p className="muted">No tasks yet.</p>
                ) : (
                    <ul className="cal-list">
                        {tasks.map((t) => (
                            <DeadlineRow
                                key={t.id}
                                task={t}
                                courseName={courseName(t.courseId)}
                                submitted={Boolean(submissions[t.id])}
                            />
                        ))}
                    </ul>
                )}
            </section>

            <section className="card cal-section" aria-labelledby="cal-next">
                <h2 id="cal-next">Coming up at PUP</h2>
                {comingUp.length === 0 ? (
                    <p className="muted">No upcoming events in this calendar.</p>
                ) : (
                    <ul className="cal-list">
                        {comingUp.map(({ event, status }, i) => (
                            <EventRow key={`${event.start}-${i}`} event={event} status={status} />
                        ))}
                    </ul>
                )}
            </section>

            <section className="cal-section" aria-labelledby="cal-all">
                <h2 id="cal-all">Academic calendar</h2>

                <div className="cal-controls">
                    <div className="cal-control">
                        <label htmlFor="cal-term">Term:</label>
                        <select
                            id="cal-term"
                            value={termId}
                            onChange={(e) => setTermId(e.target.value)}
                        >
                            {semesters.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div role="group" aria-label="Filter by event type" className="cal-chips">
                        {eventTypes.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                className={`cal-chip ${type === t.id ? 'cal-chip-active' : ''}`}
                                aria-pressed={type === t.id}
                                onClick={() => setType(t.id)}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <label className="cal-check">
                        <input
                            type="checkbox"
                            checked={showPast}
                            onChange={(e) => setShowPast(e.target.checked)}
                        />
                        Show past events
                    </label>
                </div>

                {groups.length === 0 ? (
                    <p className="muted">
                        No events to show. Try another term or filter, or turn on past events.
                    </p>
                ) : (
                    groups.map((g) => (
                        <div key={g.key} className="card cal-month">
                            <h3>
                                {toDate(`${g.key}-01`).toLocaleDateString('en-US', {
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </h3>
                            <ul className="cal-list">
                                {g.items.map(({ event, status }, i) => (
                                    <EventRow key={`${event.start}-${i}`} event={event} status={status} />
                                ))}
                            </ul>
                        </div>
                    ))
                )}

                <p className="muted cal-source">
                    Source: PUP University Calendar (as of {CALENDAR_SOURCE.asOf}). Dates may
                    change, so check the{' '}
                    <a href={CALENDAR_SOURCE.url} target="_blank" rel="noopener noreferrer">
                        official calendar <Icon name="external" size={14} />
                        <span className="cal-sr"> (opens in a new tab)</span>
                    </a>
                    .
                </p>
            </section>
        </div>
    )
}