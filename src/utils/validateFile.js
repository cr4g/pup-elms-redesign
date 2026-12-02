// Validation rules come straight from the assignment object (data/assignments.js):
//   { acceptedTypes: ['application/pdf'], acceptedLabel: 'PDF', maxSizeMB: 2, maxFiles: 1 }
//
// NOTE: this only checks what the browser tells us (MIME type, extension, size).
// It is a convenience for the student, not security. A real backend must re-check.

export const BYTES_PER_MB = 1024 * 1024

// MIME type -> allowed extensions. Some browsers/OSes report an empty or odd
// MIME type for a file, so the extension is accepted as a fallback.
const EXTENSIONS = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.ms-powerpoint': ['.ppt'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'application/zip': ['.zip'],
  'text/plain': ['.txt'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
}

// 1536 -> "1.5 KB", 2097153 -> "2 MB"
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < BYTES_PER_MB) return `${Number((bytes / 1024).toFixed(1))} KB`
  return `${Number((bytes / BYTES_PER_MB).toFixed(2))} MB`
}

function getExtension(name) {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot).toLowerCase()
}

function isTypeAllowed(file, acceptedTypes) {
  if (!acceptedTypes || acceptedTypes.length === 0) return true
  if (acceptedTypes.includes(file.type)) return true
  const ext = getExtension(file.name)
  return acceptedTypes.some((type) => EXTENSIONS[type]?.includes(ext))
}

// Returns { valid: true } or { valid: false, error: 'message for the student' }
export function validateFile(file, rules = {}) {
  const { acceptedTypes, acceptedLabel = 'the required', maxSizeMB } = rules

  if (!isTypeAllowed(file, acceptedTypes)) {
    return {
      valid: false,
      error: `"${file.name}" is not a ${acceptedLabel} file. Only ${acceptedLabel} files are accepted.`,
    }
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: `"${file.name}" is empty. Choose a file that has content.`,
    }
  }

  if (maxSizeMB && file.size > maxSizeMB * BYTES_PER_MB) {
    return {
      valid: false,
      error: `"${file.name}" is ${formatFileSize(file.size)}. The maximum size is ${maxSizeMB} MB.`,
    }
  }

  return { valid: true }
}

// files = array of File objects (from the input or a drop)
export function validateFiles(files, rules = {}) {
  const { maxFiles = 1 } = rules

  if (files.length === 0) {
    return { valid: false, error: 'No file selected.' }
  }

  if (files.length > maxFiles) {
    return {
      valid: false,
      error: `You can only upload ${maxFiles} file${maxFiles === 1 ? '' : 's'} for this assignment.`,
    }
  }

  for (const file of files) {
    const result = validateFile(file, rules)
    if (!result.valid) return result
  }

  return { valid: true }
}