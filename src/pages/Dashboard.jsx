import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudent } from '../context/useStudent'
import { useUI } from '../context/useUI'
import ErrorBoundary from '../components/ErrorBoundary'
import Enrollments from '../components/Enrollments'
import StudyNotes from '../components/StudyNotes'
import { Status } from '../components/Learning'
import { dateKey, progressFor, reminderStatus } from '../learning'

function Metrics() {
  const { enrolledCourses, courseProgress, studentNotes } = useStudent()
  let total = 0
  let done = 0
  for (const course of enrolledCourses) {
    const progress = progressFor(course, courseProgress)
    total += progress.total
    done += progress.done
  }
  const stats = [
    ['Enrolled Courses', enrolledCourses.length],
    ['Overall Progress', (total ? Math.round(done * 100 / total) : 0) + '%'],
    ['Active Study Notes', studentNotes.length],
    ['Pending Reminders', studentNotes.filter(note => note.dueDate).length],
  ]
  return (
    <dl className="study-metrics">
      {stats.map(([label, value]) => (
        <div key={label} className="card">
          <dt className="micro">{label}</dt>
          <dd className="tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const fields = { name: 'Name', program: 'Program', semester: 'Semester' }

function Profile() {
  const { studentProfile, updateProfile } = useStudent()
  const { showToast, viewRole } = useUI()
  const [draft, setDraft] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const { name, program, semester } = studentProfile

  function save(event) {
    event.preventDefault()
    setSubmitted(true)
    const values = Object.keys(fields).map(key => [key, draft[key].trim()])
    if (values.some(([, value]) => !value)) return
    updateProfile(Object.fromEntries(values))
    setDraft(null)
    showToast('Profile updated.', 'success')
  }

  return (
    <section className="panel study-panel">
      <div className="study-heading mb-4">
        <h2 className="h5 mb-0">Student Profile</h2>
        <button className="btn btn-sm btn-outline-primary" onClick={() => {
          setSubmitted(false)
          setDraft(draft ? null : studentProfile)
        }}>{draft ? 'Cancel' : 'Edit Profile'}</button>
      </div>
      {draft ? (
        <form className="study-form" onSubmit={save} noValidate>
          {Object.entries(fields).map(([key, label]) => {
            const invalid = submitted && !draft[key].trim()
            return (
              <div key={key}>
                <label htmlFor={'profile-' + key}>{label}</label>
                <input id={'profile-' + key} aria-describedby={invalid ? key + '-error' : undefined}
                  className="form-control" name={key} value={draft[key]} aria-invalid={invalid}
                  onChange={event => setDraft({ ...draft, [key]: event.target.value })} />
                {invalid && <span id={key + '-error'} role="alert" className="text-danger">Enter your {label.toLowerCase()}.</span>}
              </div>
            )
          })}
          <button className="btn btn-primary">Save Profile</button>
        </form>
      ) : (
        <>
          <div className="d-flex align-items-center gap-3 mb-3">
            <span className="avatar">{name.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}</span>
            <div><h3 className="h5 mb-1">{name}</h3><div className="text-body-secondary">{program}</div></div>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <span className="badge text-wrap">{semester}</span><span className="role-label rounded-pill">{viewRole}</span>
          </div>
        </>
      )}
    </section>
  )
}

function Feed({ today }) {
  const { enrolledCourses, courseProgress, studentNotes, noteDraft } = useStudent()
  const entries = studentNotes.filter(note => note.dueDate).map(note => ({
    title: note.title, date: note.dueDate, status: reminderStatus(note.dueDate, today),
    to: '/dashboard#note-' + note.id, priority: 0,
  }))
  if (noteDraft.title || noteDraft.content || noteDraft.dueDate) {
    entries.push({ title: noteDraft.title || 'Continue writing', status: 'Draft', to: '/dashboard#note-editor', priority: 1 })
  }
  for (const course of enrolledCourses) {
    const { percent } = progressFor(course, courseProgress)
    const complete = percent === 100
    entries.push({
      title: course.title, date: complete ? 'Ready for review' : percent + '% complete',
      status: complete ? 'Completed' : percent ? 'In Progress' : 'Enrolled',
      to: '/course/' + course.id + '?tab=syllabus', priority: complete ? 3 : 2,
    })
  }
  entries.sort((a, b) => a.priority - b.priority || (a.priority === 0 ? a.date.localeCompare(b.date) : 0))
  return (
    <section className="panel study-panel">
      <h2 className="h5 mb-3">Up next</h2>
      {!entries.length && <p className="study-empty">You’re all caught up. <Link to="/">Find your next course</Link></p>}
      <div className="study-feed">
        {entries.map(item => (
          <Link key={item.to} to={item.to}>
            <div>{item.title}<small className="d-block text-body-secondary tabular-nums">{item.date}</small></div>
            <Status>{item.status}</Status>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function Dashboard() {
  const [today, setToday] = useState(() => dateKey(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setToday(dateKey(new Date())), 60000)
    return () => clearInterval(timer)
  }, [])

  return (
    <main className="container">
      <h1 className="mb-4">My Dashboard</h1>
      <div className="study-grid">
        <ErrorBoundary><Metrics /></ErrorBoundary>
        <div className="study-pair">
          <ErrorBoundary><Profile /></ErrorBoundary>
          <ErrorBoundary><Feed today={today} /></ErrorBoundary>
        </div>
        <ErrorBoundary><Enrollments /></ErrorBoundary>
        <ErrorBoundary><StudyNotes today={today} /></ErrorBoundary>
      </div>
    </main>
  )
}
