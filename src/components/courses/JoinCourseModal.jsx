import Icon from '../common/Icon'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import Modal from '../common/Modal'
import Button from '../common/Button'
import './courses.css'

// Form ang nasa loob ng Modal. Kapag sarado ang Modal, hindi siya naka-mount,
// kaya automatic na nare-reset ang input at error tuwing bubuksan.
function JoinForm({ onClose, onJoined }) {
  const { joinCourse } = useApp()
  const [key, setKey] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setKey(e.target.value)
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const result = joinCourse(key)
    if (!result.ok) {
      setError(result.message)
      return
    }
    // Toast ay galing na sa joinCourse()
    onJoined?.(result.course)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="muted join-intro">
        Enter the enrollment key from your instructor to join a course.
      </p>

      <label htmlFor="enrollment-key" className="join-label">
        Enrollment key
      </label>
      <input
        id="enrollment-key"
        className={`field-input join-input ${error ? 'invalid' : ''}`}
        type="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck="false"
        autoFocus
        value={key}
        onChange={handleChange}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby="enrollment-key-error"
      />
      <div id="enrollment-key-error">
        {error && (
          <p className="field-error" role="alert">
            <Icon name="x" size={14} /> {error}
          </p>
        )}
      </div>

      <div className="modal-actions">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!key.trim()}>
          Join Course
        </Button>
      </div>
    </form>
  )
}

export default function JoinCourseModal({ open, onClose, onJoined }) {
  return (
    <Modal open={open} title="Join a Course" onClose={onClose}>
      <JoinForm onClose={onClose} onJoined={onJoined} />
    </Modal>
  )
}
