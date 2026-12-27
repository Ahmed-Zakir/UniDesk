import { useEffect, useState } from 'react'
import { emptyDraft } from '../learning'
import { StudentContext } from './useStudent'

const defaultProfile = {
  name: 'Student User',
  program: 'Computer Science',
  semester: '1st Semester',
}

function readStored(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(fallback)) {
      return Array.isArray(saved) && saved.every(item => item?.id != null)
        ? saved
        : fallback
    }
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      return { ...fallback, ...saved }
    }
  } catch {
    // Invalid JSON or unavailable storage. Start with the defaults.
  }
  return fallback
}

function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => readStored(key, fallback))

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Keep the current session usable when storage is blocked or full.
    }
  }, [key, value])

  return [value, setValue]
}

export function StudentProvider({ children }) {
  const [enrolledCourses, setEnrolledCourses] = useStoredState('enrolledCourses', [])
  const [studentNotes, setStudentNotes] = useStoredState('studentNotes', [])
  const [courseProgress, setCourseProgress] = useStoredState('courseProgress', {})
  const [noteDraft, updateDraft] = useState(() => readStored('noteDraft', emptyDraft))
  const [draftSaved, setDraftSaved] = useState(true)

  function setNoteDraft(draft) {
    updateDraft(draft)
    try {
      localStorage.setItem('noteDraft', JSON.stringify(draft))
      setDraftSaved(true)
    } catch {
      setDraftSaved(false)
    }
  }

  function toggleModuleComplete(courseId, moduleId) {
    setCourseProgress(prev => {
      const modules = prev[courseId] || {}
      return { ...prev, [courseId]: { ...modules, [moduleId]: !modules[moduleId] } }
    })
  }

  const [completedItems, setCompletedItems] = useStoredState('unidesk.completedItems', [])

  function setRead(id, checked) {
    setCompletedItems(prev => {
      if (!checked) return prev.filter(item => item.id !== id)
      return prev.some(item => item.id === id) ? prev : [...prev, { id }]
    })
  }
  const [studentProfile, setStudentProfile] = useStoredState('studentProfile', defaultProfile)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [subject, setSubject] = useState('computer_science')
  const [retryCount, setRetryCount] = useState(0)

  function refetchCourses() {
    setRetryCount(prev => prev + 1)
  }

  useEffect(() => {
    let isCancelled = false

    async function fetchCourses() {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch(`https://openlibrary.org/subjects/${subject}.json?limit=24`)
        if (!response.ok) {
          throw new Error(`Could not load courses from Open Library (HTTP ${response.status}).`)
        }

        const data = await response.json()
        if (isCancelled) return

        setCourses(data.works.map(work => ({
          id: work.key.split('/').pop(),
          subject,
          title: work.title || 'Untitled Resource',
          author: work.authors?.[0]?.name || 'Unknown Author',
          year: work.first_publish_year || 'N/A',
          topics: Array.isArray(work.subject) ? work.subject.slice(0, 3) : [],
          coverUrl: work.cover_id
            ? `https://covers.openlibrary.org/b/id/${work.cover_id}-M.jpg`
            : null,
        })))
      } catch (err) {
        if (!isCancelled) {
          setCourses([])
          setError(err.message || 'Could not load courses from Open Library.')
        }
      } finally {
        if (!isCancelled) setLoading(false)
      }
    }

    fetchCourses()
    return () => {
      isCancelled = true
    }
  }, [subject, retryCount])

  function enrollCourse(course) {
    setEnrolledCourses(prev => {
      if (prev.find(item => item.id === course.id)) return prev
      return [...prev, course]
    })
  }

  function dropCourse(courseId) {
    setEnrolledCourses(prev => prev.filter(course => course.id !== courseId))
  }

  function addNote({ id = crypto.randomUUID(), title, courseTag = 'General', courseId = '', content,
    date = new Date().toLocaleDateString(), dueDate = '' }) {
    const note = { id, title, courseTag, courseId, content, date, dueDate }
    // Confirm persistence before allowing the editor to discard its draft.
    try {
      localStorage.setItem('studentNotes', JSON.stringify([note, ...studentNotes]))
    } catch {
      return false
    }
    setStudentNotes(prev => [note, ...prev])
    return true
  }

  function dismissReminder(id) {
    setStudentNotes(prev => prev.map(note => note.id === id ? { ...note, dueDate: '' } : note))
  }

  function deleteNote(noteId) {
    setStudentNotes(prev => prev.filter(note => note.id !== noteId))
  }

  function updateProfile(updates) {
    setStudentProfile(prev => ({ ...prev, ...updates }))
  }

  return (
    <StudentContext.Provider value={{
      courses, loading, error, subject, setSubject, refetchCourses,
      studentProfile, updateProfile,
      completedItems, setRead, courseProgress, toggleModuleComplete,
      noteDraft, setNoteDraft, draftSaved, dismissReminder,
      enrolledCourses, studentNotes, enrollCourse, dropCourse, addNote, deleteNote,
    }}>
      {children}
    </StudentContext.Provider>
  )
}

