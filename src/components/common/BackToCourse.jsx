import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'

// Link pabalik sa course ng assignment, halimbawa "Back to Human Computer Interaction".
// Kung walang makitang course, sa Home ang balik.
export default function BackToCourse({ className = '' }) {
  const { id } = useParams()
  const { assignments, courses } = useApp()

  const task = assignments.find((a) => a.id === id)
  const course = task ? courses.find((c) => c.id === task.courseId) : null

  if (!course) {
    return (
      <Link to="/" className={className}>
        <span aria-hidden="true">{'\u2190'}</span> Back to Home
      </Link>
    )
  }

  return (
    <Link to={`/courses/${course.id}`} className={className}>
      <span aria-hidden="true">{'\u2190'}</span> Back to {course.name}
    </Link>
  )
}