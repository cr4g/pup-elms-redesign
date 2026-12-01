import { useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import Button from '../components/common/Button'
import CourseCard from '../components/home/CourseCard'
import CourseTabs from '../components/courses/CourseTabs'
import JoinCourseModal from '../components/courses/JoinCourseModal'
import './courses.css'

export default function MyCourses() {
  const { courses, assignments, submissions } = useApp()
  const [tab, setTab] = useState('current')
  const [joinOpen, setJoinOpen] = useState(false)
  const joinBtnRef = useRef(null)

  const current = courses.filter((c) => c.semester === 'current')
  const past = courses.filter((c) => c.semester === 'past')
  const list = tab === 'current' ? current : past

  const tabs = [
    { id: 'current', label: 'Current', count: current.length },
    { id: 'past', label: 'Past', count: past.length },
  ]

  // Bilang ng hindi pa naipapasang tasks, kapareho ng sa Home
  const taskCount = (courseId) =>
    assignments.filter((a) => a.courseId === courseId && !submissions[a.id]).length

  const closeJoin = () => {
    setJoinOpen(false)
    // Ibalik ang focus sa "+ Join Course" button (keyboard / screen reader)
    joinBtnRef.current?.focus()
  }

  // Bagong course ay laging "current", kaya doon natin dadalhin ang student
  const handleJoined = () => setTab('current')

  return (
    <>
      <div className="courses-header">
        <h1>My Courses</h1>
        <Button ref={joinBtnRef} onClick={() => setJoinOpen(true)}>
          + Join Course
        </Button>
      </div>

      <CourseTabs tabs={tabs} active={tab} onChange={setTab} idPrefix="courses" />

      <div
        role="tabpanel"
        id={`courses-panel-${tab}`}
        aria-labelledby={`courses-tab-${tab}`}
        className={tab === 'past' ? 'course-past' : ''}
      >
        {list.length === 0 ? (
          <div className="card courses-empty">
            <p className="muted">
              {tab === 'current'
                ? 'You are not enrolled in any current course yet. Use + Join Course and enter your instructor’s key.'
                : 'No past courses.'}
            </p>
          </div>
        ) : (
          <div className="courses-grid">
            {list.map((c) => (
              <CourseCard
                key={c.id}
                course={c}
                taskCount={tab === 'current' ? taskCount(c.id) : 0}
              />
            ))}
          </div>
        )}
      </div>

      <JoinCourseModal open={joinOpen} onClose={closeJoin} onJoined={handleJoined} />
    </>
  )
}
