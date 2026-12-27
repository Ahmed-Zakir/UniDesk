import { useState } from 'react'
import CourseCard from '../components/CourseCard'
import { useStudent } from '../context/StudentContext'

const SUBJECT_OPTIONS = [
  { value: 'computer_science', label: 'Computer Science' },
  { value: 'mathematics', label: 'Mathematics' },
  { value: 'physics', label: 'Physics' },
  { value: 'biology', label: 'Biology' },
  { value: 'history', label: 'History' },
  { value: 'literature', label: 'Literature' },
]

export default function Home() {
  const {
    studentProfile, courses, enrolledCourses, studentNotes,
    subject, setSubject, loading, error, refetchCourses,
  } = useStudent()
  const [searchQuery, setSearchQuery] = useState('')
  const query = searchQuery.trim().toLowerCase()
  const matches = courses.filter(({ title, author }) =>
    title.toLowerCase().includes(query) || author.toLowerCase().includes(query)
  )
  const stats = [
    { label: 'Loaded Resources', count: courses.length },
    { label: 'Enrolled Courses', count: enrolledCourses.length },
    { label: 'Study Notes', count: studentNotes.length },
  ]

  return (
    <main className="container py-4 py-lg-5">
      <header className="rounded-4 bg-primary-subtle p-3 p-md-4 mb-4">
        <div className="row align-items-center g-3">
          <div className="col-lg-5">
            <h1 className="h3 fw-bold text-primary-emphasis text-break">
              Welcome, {studentProfile.name}!
            </h1>
            <p className="mb-0">Explore books and courses by subject.</p>
          </div>
          <div className="col-lg-7">
            <div className="row row-cols-3 g-2">
              {stats.map(({ label, count }) => (
                <div className="col" key={label}>
                  <div className="card h-100 border-0 rounded-3 text-center py-3 px-1">
                    <strong className="fs-4 text-primary">{count}</strong>
                    <span className="small text-body-secondary text-break">{label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="row g-3 align-items-end mb-4" role="search">
        <div className="col-12 col-md">
          <label className="form-label fw-semibold" htmlFor="resource-search">Search resources</label>
          <input
            id="resource-search"
            className="form-control"
            type="search"
            placeholder="Search by title or author"
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
          />
        </div>
        <div className="col-12 col-sm col-md-4 col-lg-3">
          <label className="form-label fw-semibold" htmlFor="subject">Subject</label>
          <select
            id="subject"
            className="form-select"
            value={subject}
            onChange={event => setSubject(event.target.value)}
          >
            {SUBJECT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        {searchQuery && (
          <div className="col-auto">
            <button className="btn btn-outline-secondary" type="button" onClick={() => setSearchQuery('')}>
              Clear Search
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-5" role="status">
          <div className="spinner-border text-primary" aria-hidden="true" />
          <p className="mt-2">Loading resources…</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn-outline-danger" onClick={refetchCourses}>
            Try Again
          </button>
        </div>
      ) : matches.length === 0 ? (
        <div className="card p-5 text-center" role="status">
          <h2 className="h5">No resources found</h2>
          <p className="mb-0 text-body-secondary">
            {query ? 'Clear your search or try another title or author.' : 'Try a different subject.'}
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {matches.map(course => (
            <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={course.id}>
              <CourseCard course={course} />
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
