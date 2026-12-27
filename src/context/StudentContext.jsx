import { createContext, useContext, useEffect, useState } from 'react'

const StudentContext = createContext(null)

const defaultProfile = {
  name: 'Student User',
  program: 'Computer Science',
  semester: '1st Semester',
}

function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => {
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
  })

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

  function addNote({ id = crypto.randomUUID(), title, courseTag = '', content, date = new Date().toISOString() }) {
    const note = { id, title, courseTag, content, date }
    setStudentNotes(prev => [note, ...prev])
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
      enrolledCourses, studentNotes, enrollCourse, dropCourse, addNote, deleteNote,
    }}>
      {children}
    </StudentContext.Provider>
  )
}

export function useStudent() {
  const student = useContext(StudentContext)
  if (!student) throw new Error('useStudent must be used within StudentProvider')
  return student
}
