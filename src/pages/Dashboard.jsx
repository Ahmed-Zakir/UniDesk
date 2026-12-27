import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudent } from '../context/StudentContext'

const profileFields = [
  { name: 'name', label: 'Name' },
  { name: 'program', label: 'Program' },
  { name: 'semester', label: 'Semester' },
]

function ProfileCard() {
  const { studentProfile, updateProfile } = useStudent()
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')

  function handleProfileChange(event) {
    const { name, value } = event.target
    setDraft(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  function saveProfile(event) {
    event.preventDefault()
    const name = draft.name.trim()
    const program = draft.program.trim()
    const semester = draft.semester.trim()
    if (!name || !program || !semester) {
      setError('Enter your name, program, and semester.')
      return
    }
    updateProfile({ name, program, semester })
    setDraft(null)
  }

  return (
    <section className="bg-primary-subtle rounded-4 p-3 p-md-4">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <h2 className="h5 text-primary-emphasis mb-0">Student Profile</h2>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => {
            setError('')
            setDraft(draft ? null : studentProfile)
          }}
        >
          {draft ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>
      {draft ? (
        <form onSubmit={saveProfile} className="row g-3">
          {profileFields.map(({ name, label }) => (
            <label key={name} className="col-md-4">
              {label}
              <input className="form-control mt-1" name={name} value={draft[name]} onChange={handleProfileChange} />
            </label>
          ))}
          {error && <div className="text-danger-emphasis" role="alert">{error}</div>}
          <div><button className="btn btn-primary" type="submit">Save Profile</button></div>
        </form>
      ) : (
        <dl className="row g-3 mb-0">
          {profileFields.map(({ name, label }) => (
            <div key={name} className="col-md-4">
              <dt className="small fw-normal text-body-secondary">{label}</dt>
              <dd className="fw-semibold mb-0 text-break">{studentProfile[name]}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

function EnrolledCourse({ course, onDrop }) {
  const [coverFailed, setCoverFailed] = useState(false)
  return (
    <article className="list-group-item d-flex flex-wrap align-items-center gap-3 py-3">
      <div className="bg-primary-subtle rounded d-flex align-items-center justify-content-center"
        style={{ width: '3.5rem', height: '5rem' }}>
        {course.coverUrl && !coverFailed ? (
          <img className="w-100 h-100 object-fit-contain" src={course.coverUrl} alt=""
            loading="lazy" onError={() => setCoverFailed(true)} />
        ) : (
          <span className="fs-4 text-primary-emphasis" aria-hidden="true">{course.title.charAt(0)}</span>
        )}
      </div>
      <div className="col text-break">
        <h3 className="h6 mb-1">{course.title}</h3>
        <p className="text-body-secondary small mb-0">{course.author} · {course.year}</p>
      </div>
      <div className="d-flex gap-2 flex-wrap">
        <Link className="btn btn-sm btn-outline-primary" to={`/course/${course.id}`}>View Details</Link>
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onDrop}>Drop</button>
      </div>
    </article>
  )
}

export default function Dashboard() {
  const { enrolledCourses, dropCourse, studentNotes, addNote, deleteNote } = useStudent()
  const [title, setTitle] = useState('')
  const [courseTag, setCourseTag] = useState('General')
  const [content, setContent] = useState('')
  const [noteError, setNoteError] = useState('')

  function handleDrop(course) {
    dropCourse(course.id)
    if (courseTag === course.title) setCourseTag('General')
  }

  function saveNote(event) {
    event.preventDefault()
    if (!title.trim() || !content.trim()) {
      setNoteError('Enter a title and note content before saving.')
      return
    }
    addNote({
      id: Date.now(),
      title: title.trim(),
      courseTag,
      content: content.trim(),
      date: new Date().toLocaleDateString(),
    })
    setTitle('')
    setCourseTag('General')
    setContent('')
    setNoteError('')
  }

  return (
    <main className="container py-4 py-lg-5">
      <h1 className="h3 fw-bold mb-4">My Dashboard</h1>
      <ProfileCard />

      <section className="my-5">
        <h2 className="h4 mb-3">
          My Enrolled Courses <span className="badge text-bg-primary rounded-pill">{enrolledCourses.length}</span>
        </h2>
        {enrolledCourses.length === 0 ? (
          <div className="border rounded-3 p-4 text-center">
            <p>You haven’t enrolled in any courses yet.</p>
            <Link className="btn btn-outline-primary" to="/">Browse Resources</Link>
          </div>
        ) : (
          <div className="list-group">
            {enrolledCourses.map(course => (
              <EnrolledCourse key={course.id} course={course} onDrop={() => handleDrop(course)} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="h4 mb-3">My Study Notes</h2>
        <div className="row g-4">
          <div className="col-lg-5">
            <form className="card card-body gap-3 bg-body-tertiary" onSubmit={saveNote}>
              <label>Title
                <input type="text" className="form-control mt-1" value={title}
                  onChange={event => setTitle(event.target.value)} />
              </label>
              <label>Course
                <select className="form-select mt-1" value={courseTag}
                  onChange={event => setCourseTag(event.target.value)}>
                  <option value="General">General</option>
                  {enrolledCourses.map(course => (
                    <option key={course.id} value={course.title}>{course.title}</option>
                  ))}
                </select>
              </label>
              <label>Content
                <textarea className="form-control mt-1" rows={5} value={content}
                  onChange={event => setContent(event.target.value)} />
              </label>
              {noteError && <div className="text-danger small" role="alert">{noteError}</div>}
              <button className="btn btn-primary align-self-start" type="submit">Add Note</button>
            </form>
          </div>
          <div className="col-lg-7">
            {studentNotes.length === 0 ? (
              <p className="text-body-secondary text-center border rounded-3 p-4">
                No notes yet. Add your first study note to see it here.
              </p>
            ) : studentNotes.map(note => (
              <article key={note.id} className="card card-body mb-3 text-break">
                <div className="d-flex align-items-start justify-content-between gap-2">
                  <h3 className="h5">{note.title}</h3>
                  <button type="button" className="btn btn-sm btn-outline-danger"
                    onClick={() => deleteNote(note.id)}>Delete</button>
                </div>
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span className="badge text-bg-primary text-wrap">{note.courseTag || 'General'}</span>
                  <small className="text-body-secondary">{note.date}</small>
                </div>
                <p className="mt-3 mb-0" style={{ whiteSpace: 'pre-wrap' }}>{note.content}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
