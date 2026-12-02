import { useEffect, useState } from 'react'
import Modal from './Modal'
import Button from './Button'
import './file-preview.css'

// Gamit: <FilePreview submission={submissions[assignment.id]} />
export default function FilePreview({ submission }) {
    const [open, setOpen] = useState(false)
    const [url, setUrl] = useState(null)

    const fileData = submission?.fileData

    // Gawing blob URL ang data URL kapag binuksan ang preview (mas maaasahan sa browser)
    useEffect(() => {
        if (!open || !fileData) return
        let objectUrl = null
        let cancelled = false

        fetch(fileData)
            .then((res) => res.blob())
            .then((blob) => {
                if (cancelled) return
                objectUrl = URL.createObjectURL(blob)
                setUrl(objectUrl)
            })
            .catch(() => { })

        return () => {
            cancelled = true
            if (objectUrl) URL.revokeObjectURL(objectUrl)
            setUrl(null)
        }
    }, [open, fileData])

    if (!submission) return null

    if (!fileData) {
        return (
            <p className="file-preview-note">
                Preview isn't available for this file. Remove the submission and submit again to enable it.
            </p>
        )
    }

    return (
        <>
            <Button variant="secondary" onClick={() => setOpen(true)}>
                Preview file
            </Button>

            <Modal
                open={open}
                title={`Preview: ${submission.fileName}`}
                onClose={() => setOpen(false)}
                className="modal-wide"
            >
                {url ? (
                    <iframe
                        className="file-preview-frame"
                        src={url}
                        title={`Preview of ${submission.fileName}`}
                    />
                ) : (
                    <p className="file-preview-note">Loading preview…</p>
                )}

                {url && (
                    <p className="file-preview-note">
                        Can't see the preview on your phone?{' '}
                        <a href={url} target="_blank" rel="noopener noreferrer">
                            Open in a new tab
                        </a>
                    </p>
                )}

                <div className="modal-actions">
                    {url && (
                        <a className="btn btn-secondary" href={url} download={submission.fileName}>
                            Download
                        </a>
                    )}
                    <Button onClick={() => setOpen(false)}>Close</Button>
                </div>
            </Modal>
        </>
    )
}