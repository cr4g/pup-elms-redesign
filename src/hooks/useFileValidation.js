import { useCallback, useState } from 'react'
import { validateFiles } from '../utils/validateFile'

// Holds the file the student picked + the validation error (if any).
// rules = the assignment object (acceptedTypes, acceptedLabel, maxSizeMB, maxFiles)
export default function useFileValidation(rules) {
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')

  // files = array (or FileList) from the file input or a drag-and-drop
  const selectFiles = useCallback(
    (files) => {
      const list = Array.from(files ?? [])
      if (list.length === 0) return

      const result = validateFiles(list, rules)
      if (result.valid) {
        setFile(list[0])
        setError('')
      } else {
        setFile(null)
        setError(result.error)
      }
    },
    [rules],
  )

  const clear = useCallback(() => {
    setFile(null)
    setError('')
  }, [])

  return { file, error, selectFiles, clear }
}