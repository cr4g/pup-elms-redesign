import { Link } from 'react-router-dom'
import useCountdown from '../../hooks/useCountdown'

export default function DueSoonCard({ assignment, courseName }) {
  const { label, urgent } = useCountdown(assignment.dueAt)

  const to =
    assignment.type === 'quiz'
      ? `/quiz/${assignment.id}`
      : `/assignment/${assignment.id}`

  return (
    <Link to={to} className={`task-card ${urgent ? 'task-urgent' : ''}`}>
      <div className="task-top">
        <strong>{assignment.title}</strong>
        <span className="task-due">{label}</span>
      </div>
      <div className="task-course">{courseName}</div>
    </Link>
  )
}