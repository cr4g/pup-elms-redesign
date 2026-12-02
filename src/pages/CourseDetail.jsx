import Icon from '../components/common/Icon'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { initialCourses, enrollmentKeys } from '../data/courses'
import useCountdown from '../hooks/useCountdown'
import StatusBadge from '../components/common/StatusBadge'
import './course.css'

// Para kumpleto pa rin ang detalye kahit luma ang naka-save sa browser
const allCourseInfo = [...initialCourses, ...Object.values(enrollmentKeys)]

function CourseTask({ task, submitted }) {
    const { label, urgent, overdue } = useCountdown(task.dueAt)
    const isQuiz = task.type === 'quiz'
    const to = isQuiz ? `/quiz/${task.id}` : `/assignment/${task.id}`

    return (
        <Link
            to={to}
            className={`task-row ${!submitted && urgent ? 'task-row-urgent' : ''}`}
        >
            <div className="task-row-main">
                <strong>{task.title}</strong>
                <span className="muted">{isQuiz ? 'Quiz' : 'Assignment'}</span>
            </div>
            {submitted ? (
                <StatusBadge variant="success">Submitted</StatusBadge>
            ) : (
                <StatusBadge variant={overdue ? 'danger' : urgent ? 'warning' : 'neutral'}>
                    {label}
                </StatusBadge>
            )}
        </Link>
    )
}

export default function CourseDetail() {
    const { id } = useParams()
    const { courses, assignments, announcements, submissions } = useApp()

    const enrolled = courses.find((c) => c.id === id)

    if (!enrolled) {
        return (
            <div className="detail-page">
                <h1>Course not found</h1>
                <p className="muted">You are not enrolled in this course.</p>
                <Link to="/courses" className="btn btn-secondary">
                    Back to My Courses
                </Link>
            </div>
        )
    }

    const info = allCourseInfo.find((c) => c.id === id)
    const course = { ...info, ...enrolled }
    const isPast = course.semester === 'past'

    const tasks = assignments
        .filter((a) => a.courseId === id)
        .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt))
    const news = announcements.filter((n) => n.courseId === id)
    const materials = course.materials ?? []

    return (
        <div className="detail-page">
            <Link to="/courses" className="page-back">
                <Icon name="arrow-left" /> Back to My Courses
            </Link>

            <header className="detail-header">
                <h1>{course.name}</h1>
                <p className="detail-subject">
                    {course.section} · {course.year}
                    {course.instructor && <> · {course.instructor}</>}
                </p>
            </header>

            {isPast && (
                <p className="notice-past" role="note">
                    This course has ended. Content is read-only.
                </p>
            )}

            <section className="card detail-section" aria-labelledby="about-course">
                <h2 id="about-course">About this course</h2>
                <p>{course.description ?? 'No description yet.'}</p>
            </section>

            <section className="card detail-section" aria-labelledby="course-tasks">
                <h2 id="course-tasks">Tasks</h2>
                {tasks.length === 0 ? (
                    <p className="muted">No tasks in this course yet.</p>
                ) : (
                    <div className="task-rows">
                        {tasks.map((t) => (
                            <CourseTask key={t.id} task={t} submitted={Boolean(submissions[t.id])} />
                        ))}
                    </div>
                )}
            </section>

            <section className="card detail-section" aria-labelledby="course-news">
                <h2 id="course-news">Announcements</h2>
                {news.length === 0 ? (
                    <p className="muted">No announcements yet.</p>
                ) : (
                    <ul className="plain-list">
                        {news.map((n) => (
                            <li key={n.id}>
                                <strong>{n.title}</strong>
                                <p>{n.body}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="card detail-section" aria-labelledby="course-materials">
                <h2 id="course-materials">
                    Materials <span className="sample-tag">Sample only</span>
                </h2>
                {materials.length === 0 ? (
                    <p className="muted">No materials yet.</p>
                ) : (
                    <ul className="plain-list materials-list">
                        {materials.map((m) => (
                            <li key={m.id}>
                                <span className="file-tag">PDF</span> {m.name}
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    )
}