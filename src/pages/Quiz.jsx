import Icon from '../components/common/Icon'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import useCountdown from '../hooks/useCountdown'
import StatusBadge from '../components/common/StatusBadge'
import { formatDateTime } from '../components/submission/formatDateTime'
import './course.css'

function QuizContent({ quiz, courseName }) {
    const { label, urgent, overdue } = useCountdown(quiz.dueAt)

    return (
        <div className="detail-page">
            <Link to={`/courses/${quiz.courseId}`} className="page-back">
                <Icon name="arrow-left" /> Back to {courseName}
            </Link>

            <header className="detail-header">
                <h1>{quiz.title}</h1>
                <p className="detail-subject">
                    <Link to={`/courses/${quiz.courseId}`}>{courseName}</Link>
                </p>
            </header>

            <section className="card detail-section" aria-labelledby="quiz-details">
                <h2 id="quiz-details">Quiz details</h2>
                <dl className="detail-meta">
                    <dt>Due</dt>
                    <dd>
                        {formatDateTime(quiz.dueAt)}{' '}
                        <StatusBadge variant={overdue ? 'danger' : urgent ? 'warning' : 'neutral'}>
                            {label}
                        </StatusBadge>
                    </dd>

                    <dt>Items</dt>
                    <dd>{quiz.items}</dd>

                    <dt>Time limit</dt>
                    <dd>{quiz.timeLimit}</dd>

                    <dt>Attempts</dt>
                    <dd>{quiz.attempts}</dd>

                    <dt>Points</dt>
                    <dd>{quiz.points}</dd>
                </dl>
            </section>

            <section className="card detail-section" aria-labelledby="quiz-instructions">
                <h2 id="quiz-instructions">Instructions</h2>
                <p>{quiz.instructions}</p>
            </section>

            <section className="card detail-section" aria-labelledby="quiz-form">
                <h2 id="quiz-form">Take the quiz</h2>
                <p>This quiz is answered in an online form. It opens in a new tab.</p>
                <a
                    className="btn btn-primary"
                    href={quiz.formUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Open quiz form <Icon name="external" />
                    <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
                <p className="muted detail-note">
                    Sample link for the prototype. The real form link is set by the instructor.
                </p>
            </section>
        </div>
    )
}

export default function Quiz() {
    const { id } = useParams()
    const { assignments, courses } = useApp()

    const quiz = assignments.find((a) => a.id === id && a.type === 'quiz')

    if (!quiz) {
        return (
            <div className="detail-page">
                <h1>Quiz not found</h1>
                <p className="muted">We couldn't find that quiz.</p>
                <Link to="/" className="btn btn-secondary">
                    Back to Home
                </Link>
            </div>
        )
    }

    const courseName = courses.find((c) => c.id === quiz.courseId)?.name ?? 'Course'
    return <QuizContent quiz={quiz} courseName={courseName} />
}