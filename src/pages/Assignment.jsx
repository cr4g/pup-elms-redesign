import Icon from '../components/common/Icon'
import { useId, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import useCountdown from '../hooks/useCountdown'
import useFileValidation from '../hooks/useFileValidation'
import Button from '../components/common/Button'
import Modal from '../components/common/Modal'
import StatusBadge from '../components/common/StatusBadge'
import FileDropzone from '../components/submission/FileDropzone'
import SelectedFile from '../components/submission/SelectedFile'
import SubmissionConfirmation from '../components/submission/SubmissionConfirmation'
import { formatDateTime } from '../components/submission/formatDateTime'
import '../components/submission/submission.css'

// /assignment/:id
export default function Assignment() {
  const { id } = useParams()
  const { assignments } = useApp()
  const assignment = assignments.find((a) => a.id === id)

  // Quizzes are display-only in this prototype, so they have no submission page
  if (!assignment || assignment.type !== 'assignment') {
    return (
      <>
        <h1 style={{ color: 'var(--maroon)' }}>Assignment not found</h1>
        <p>This assignment doesn't exist or can't be opened in this prototype.</p>
        <Link to="/">Back to Home</Link>
      </>
    )
  }

  // key: start with a clean form when navigating from one assignment to another
  return <AssignmentView key={assignment.id} assignment={assignment} />
}

function AssignmentView({ assignment }) {
  const { courses, submissions, submitAssignment, removeSubmission } = useApp()
  const submission = submissions[assignment.id]
  const { label, urgent, overdue } = useCountdown(assignment.dueAt)
  const { file, error, selectFiles, clear } = useFileValidation(assignment)

  const [justSubmitted, setJustSubmitted] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)
  const titleRef = useRef(null)
  const errorId = useId()

  const courseName = courses.find((c) => c.id === assignment.courseId)?.name ?? ''

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!file) return
    submitAssignment(assignment.id, file)
    clear()
    setJustSubmitted(true)
  }

  const handleRemoveSubmission = () => {
    removeSubmission(assignment.id)
    setConfirmRemove(false)
    setJustSubmitted(false)
    titleRef.current?.focus() // the confirmation card disappears, so keep focus somewhere sensible
  }

  let statusBadge
  if (submission) {
    statusBadge = <StatusBadge variant="success">Submitted</StatusBadge>
  } else if (overdue) {
    statusBadge = <StatusBadge variant="danger">Overdue</StatusBadge>
  } else {
    statusBadge = (
      <StatusBadge variant={urgent ? 'warning' : 'neutral'}>{label}</StatusBadge>
    )
  }

  return (
    <>
      <Link to="/" className="assignment-back">
        <Icon name="arrow-left" /> Back to Home
      </Link>
      <h1 className="assignment-title" ref={titleRef} tabIndex={-1}>
        {assignment.title}
      </h1>
      <div className="assignment-meta">
        <span>{courseName}</span>
        <span>Due {formatDateTime(assignment.dueAt)}</span>
        {statusBadge}
      </div>

      <div className="assignment-layout">
        <section className="card" aria-labelledby="instructions-title">
          <h2 id="instructions-title">Instructions</h2>
          <p className="assignment-instructions">{assignment.instructions}</p>
        </section>

        {submission ? (
          <SubmissionConfirmation
            submission={submission}
            focusOnMount={justSubmitted}
            onRemove={() => setConfirmRemove(true)}
          />
        ) : (
          <section className="card" aria-labelledby="upload-title">
            <h2 id="upload-title">Your submission</h2>

            {overdue && (
              <p className="late-note">
                This assignment is past its due date. You can still submit, but your
                instructor may mark it as late.
              </p>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {file ? (
                <SelectedFile file={file} onRemove={clear} />
              ) : (
                <FileDropzone
                  assignment={assignment}
                  onFiles={selectFiles}
                  invalid={Boolean(error)}
                  describedBy={errorId}
                />
              )}

              <div id={errorId}>
                {error && (
                  <p className="field-error" role="alert">
                    <Icon name="x" size={14} /> {error}
                  </p>
                )}
              </div>

              <div className="submit-row">
                <Button type="submit" disabled={!file}>
                  Submit assignment
                </Button>
              </div>
            </form>
          </section>
        )}
      </div>

      <Modal
        open={confirmRemove}
        title="Remove submission?"
        onClose={() => setConfirmRemove(false)}
      >
        <p>
          <strong>{submission?.fileName}</strong> will be removed and this assignment
          will go back to not submitted. You can upload a file again afterwards.
        </p>
        <div className="modal-actions">
          <Button variant="secondary" onClick={() => setConfirmRemove(false)}>
            Keep submission
          </Button>
          <Button onClick={handleRemoveSubmission}>Remove</Button>
        </div>
      </Modal>
    </>
  )
}