import Icon from '../common/Icon'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Button from '../common/Button'
import StatusBadge from '../common/StatusBadge'
import FilePreview from '../common/FilePreview'
import { formatFileSize } from '../../utils/validateFile'
import { formatDateTime } from './formatDateTime'

// Shown once the assignment has been submitted (also when coming back to the page later).
// focusOnMount = true right after submitting, so screen reader users hear the result.
export default function SubmissionConfirmation({ submission, focusOnMount, onRemove }) {
    const headingRef = useRef(null)

    useEffect(() => {
        if (focusOnMount) headingRef.current?.focus()
    }, [focusOnMount])

    return (
        <section className="card confirmation" aria-labelledby="confirmation-title">
            <h2 id="confirmation-title" ref={headingRef} tabIndex={-1}>
                <Icon name="check" size={20} /> Submission received
            </h2>

            <dl className="confirmation-details">
                <dt>Status</dt>
                <dd>
                    <StatusBadge variant="success">Submitted</StatusBadge> 
                </dd>

                <dt>File</dt>
                <dd className="confirmation-file">{submission.fileName}</dd>

                <dt>Size</dt>
                <dd>{formatFileSize(submission.fileSize)}</dd>

                <dt>Submitted</dt>
                <dd>{formatDateTime(submission.submittedAt)}</dd>
            </dl>

            <FilePreview submission={submission} />

            <p className="muted">
                Uploaded the wrong file? Remove this submission and upload a new one.
            </p>

            <div className="confirmation-actions">
                <Link to="/" className="btn btn-secondary">
                    Back to Home
                </Link>
                <Button variant="danger-link" onClick={onRemove}>
                    Remove submission
                </Button>
            </div>
        </section>
    )
}