import { useId, useRef, useState } from 'react'
import Button from '../common/Button'

// Drag-and-drop area with a "Choose file" button (the button is the keyboard-friendly way in).
// Single file only: AppContext.submitAssignment takes one File.
// onFiles(filesArray) is called with whatever the student picked or dropped.
// describedBy = id of the error message (so screen readers read it with the button)
export default function FileDropzone({ assignment, onFiles, invalid, describedBy }) {
  const { acceptedTypes, acceptedLabel, maxSizeMB, maxFiles = 1 } = assignment
  const inputRef = useRef(null)
  const hintId = useId()
  const [dragging, setDragging] = useState(false)

  const hint = [
    acceptedLabel && `${acceptedLabel} only`,
    maxSizeMB && `up to ${maxSizeMB} MB`,
    `${maxFiles} file${maxFiles === 1 ? '' : 's'}`,
  ]
    .filter(Boolean)
    .join(' · ')

  const handleChange = (e) => {
    // Copy first: resetting input.value empties the live FileList in some browsers
    const files = Array.from(e.target.files)
    e.target.value = '' // so picking the same file again still fires onChange
    onFiles(files)
  }

  const handleDragOver = (e) => {
    e.preventDefault() // required, otherwise the browser won't allow a drop
    setDragging(true)
  }

  const handleDragLeave = (e) => {
    // dragleave also fires when moving over a child element, ignore those
    if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault() // otherwise the browser opens the file in the tab
    setDragging(false)
    onFiles(Array.from(e.dataTransfer.files))
  }

  const className = [
    'dropzone',
    dragging && 'dragging',
    invalid && 'invalid',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={className}
      onDragEnter={handleDragOver}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <p className="dropzone-title">
        {dragging ? 'Drop your file to upload' : 'Drag and drop your file here'}
      </p>
      <p className="dropzone-or">or</p>

      <Button
        variant="secondary"
        onClick={() => inputRef.current?.click()}
        aria-describedby={[hintId, describedBy].filter(Boolean).join(' ')}
      >
        Choose file
      </Button>

      <p id={hintId} className="dropzone-hint">
        {hint}
      </p>

      <input
        ref={inputRef}
        type="file"
        hidden
        accept={acceptedTypes?.join(',')}
        onChange={handleChange}
      />
    </div>
  )
}