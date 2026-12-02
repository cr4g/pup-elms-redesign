import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react'
import { initialCourses, enrollmentKeys } from '../data/courses'
import { assignments } from '../data/assignments'
import { announcements } from '../data/announcements'
import { grades } from '../data/grades'
import { services } from '../data/services'
import Toast from '../components/common/Toast'

const AppContext = createContext(null)
const STORAGE_KEY = 'pup-elms-state-v1'
const FILE_KEY_PREFIX = 'pup-elms-file-' // laman ng file, hiwalay na key bawat assignment

function load() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        return raw ? JSON.parse(raw) : null
    } catch {
        return null
    }
}

// Ibalik ang submissions kasama ang laman ng file (kung nakuha pa)
function loadSubmissions() {
    const saved = load()?.submissions ?? {}
    const result = {}
    for (const [id, sub] of Object.entries(saved)) {
        let fileData = null
        try {
            fileData = localStorage.getItem(FILE_KEY_PREFIX + id)
        } catch {
            /* ignore */
        }
        result[id] = { ...sub, fileData }
    }
    return result
}

function readAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(file)
    })
}

function removeFileData(assignmentId) {
    try {
        localStorage.removeItem(FILE_KEY_PREFIX + assignmentId)
    } catch {
        /* ignore */
    }
}

export function AppProvider({ children }) {
    const [user, setUser] = useState(() => load()?.user ?? null)
    const [courses, setCourses] = useState(() => load()?.courses ?? initialCourses)
    const [submissions, setSubmissions] = useState(loadSubmissions)
    const [toast, setToast] = useState(null)

    // Persist para di mawala pagka-refresh (walang laman ng file dito, nasa hiwalay na key)
    useEffect(() => {
        try {
            const light = {}
            for (const [id, sub] of Object.entries(submissions)) {
                light[id] = { ...sub, fileData: undefined }
            }
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({ user, courses, submissions: light }),
            )
        } catch {
            /* ignore */
        }
    }, [user, courses, submissions])

    // Auto-hide ng toast after 4 seconds
    useEffect(() => {
        if (!toast) return
        const timer = setTimeout(() => setToast(null), 4000)
        return () => clearTimeout(timer)
    }, [toast])

    const showToast = useCallback((message, type = 'success') => {
        setToast({ message, type, id: Date.now() })
    }, [])

    // info = result ng parseStudentNumber() na valid
    const login = (info) => {
        setUser({
            studentNumber: info.studentNumber,
            campusCode: info.campusCode,
            campus: info.campus,
            status: info.status,
        })
    }

    const logout = () => setUser(null)

    // Returns { ok: true, course } o { ok: false, message }
    const joinCourse = (rawKey) => {
        const key = rawKey.trim().toUpperCase()
        if (!key) return { ok: false, message: 'Please enter an enrollment key.' }

        const course = enrollmentKeys[key]
        if (!course) {
            return { ok: false, message: 'Key not recognized. Check it with your instructor.' }
        }
        if (courses.some((c) => c.id === course.id)) {
            return { ok: false, message: `You are already enrolled in ${course.name}.` }
        }

        setCourses((prev) => [course, ...prev])
        showToast(`You joined ${course.name}`)
        return { ok: true, course }
    }

    // file = File object galing sa input/drop.
    // Submission shape: { fileName, fileSize, fileType, submittedAt, fileData }
    // fileData = laman ng file bilang data URL (para sa preview). Pwedeng null.
    const submitAssignment = (assignmentId, file) => {
        const submittedAt = new Date().toISOString()
        removeFileData(assignmentId) // iwas lumang file na mapagkamalang bago

        // 1) Agad-agad ang record, para hindi maantala ang confirmation screen
        setSubmissions((prev) => ({
            ...prev,
            [assignmentId]: {
                fileName: file.name,
                fileSize: file.size,
                fileType: file.type || 'application/pdf',
                submittedAt,
                fileData: null,
            },
        }))
        showToast('Assignment submitted for grading')

        // 2) Tapos basahin ang laman ng file para sa preview
        readAsDataURL(file)
            .then((fileData) => {
                setSubmissions((prev) =>
                    prev[assignmentId]?.submittedAt === submittedAt
                        ? { ...prev, [assignmentId]: { ...prev[assignmentId], fileData } }
                        : prev,
                )
                try {
                    localStorage.setItem(FILE_KEY_PREFIX + assignmentId, fileData)
                } catch {
                    showToast(
                        'Submitted, but the file is too big to keep after a refresh. Preview works only until you reload.',
                        'error',
                    )
                }
            })
            .catch(() => {
                /* walang preview, pero naka-submit pa rin */
            })
    }

    const removeSubmission = (assignmentId) => {
        removeFileData(assignmentId)
        setSubmissions((prev) => {
            const next = { ...prev }
            delete next[assignmentId]
            return next
        })
        showToast('Submission removed')
    }

    // Para sa presentation: ibalik courses at submissions sa simula (hindi nila-log out)
    const resetDemo = () => {
        Object.keys(submissions).forEach(removeFileData)
        setCourses(initialCourses)
        setSubmissions({})
    }

    const value = {
        user,
        student: { name: 'Pabs', ...(user ?? {}) },
        courses,
        assignments,
        announcements,
        grades,
        services,
        submissions,
        login,
        logout,
        joinCourse,
        submitAssignment,
        removeSubmission,
        showToast,
        resetDemo,
    }

    return (
        <AppContext.Provider value={value}>
            {children}
            <Toast toast={toast} onClose={() => setToast(null)} />
        </AppContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
    const ctx = useContext(AppContext)
    if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
    return ctx
}