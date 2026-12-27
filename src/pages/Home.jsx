import { useRef, useState } from 'react'
import { useStudent } from '../context/useStudent'
import ErrorBoundary from '../components/ErrorBoundary'
import Icon from '../components/Icon'
import CourseCard from '../components/CourseCard'
import CourseDrawer from '../components/CourseDrawer'
import CourseCardSkeleton from '../components/CourseCardSkeleton'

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
    studentProfile, courses, enrolledCourses, studentNotes, completedItems,
    subject, setSubject, loading, error, refetchCourses,
  } = useStudent()
  const [searchQuery, setSearchQuery] = useState('')
  const [preview, setPreview] = useState(null)
  const search = useRef(null)
  const subjectLabel = SUBJECT_OPTIONS.find(item => item.value === subject)?.label || subject
  const query = searchQuery.trim().toLowerCase()
  const matches = courses.filter(({ title, author }) =>
    title.toLowerCase().includes(query) || author.toLowerCase().includes(query)
  )
  const stats = [
    { icon: 'book', label: 'Loaded Resources', count: courses.length },
    { icon: 'student', label: 'Enrolled Courses', count: enrolledCourses.length },
    { icon: 'check', tone: 'success', label: 'Completed Checklist Items', count: completedItems.length },
    { icon: 'note', tone: 'info', label: 'Study Notes', count: studentNotes.length },
  ]

  function clearSearch() {
    setSearchQuery('')
    search.current.focus()
  }

  return (
    <main className="container catalog">
      <header>
        <div className="micro mb-2">Explore · {subjectLabel}</div>
        <h1 className="text-break">Welcome, {studentProfile.name}!</h1>
        <p className="text-body-secondary mb-4">Browse the collection and choose your next read.</p>
        <div className="row g-3 row-cols-2 row-cols-xl-4">
          {stats.map(({ icon, tone, label, count }) => (
            <div key={label} className="col">
              <div className="card stat h-100">
                <span className="stat-icon" data-tone={tone}><Icon name={icon} /></span>
                <div>
                  <strong className="tabular-nums">{count}</strong>
                  <span className="stat-label">{label}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </header>

      <div className="panel p-3 my-4" role="search">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-6">
            <div className="catalog-search">
              <Icon name="search" size={18} />
              <label className="visually-hidden" htmlFor="catalog-query">Search resources</label>
              <input id="catalog-query" ref={search} className="form-control" type="search"
                placeholder="Search by title or author" value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)} />
              {searchQuery && (
                <button className="icon-btn" aria-label="Clear Search" onClick={clearSearch}>
                  <Icon name="close" size={18} />
                </button>
              )}
            </div>
          </div>
          <div className="col-12 col-md-4">
            <label className="visually-hidden" htmlFor="catalog-subject">Subject</label>
            <select id="catalog-subject" className="form-select" value={subject}
              onChange={event => setSubject(event.target.value)}>
              {SUBJECT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-2 text-md-end">
            <span className="badge tabular-nums text-wrap" role="status">
              {loading ? 'Loading resources…' : 'Showing ' + matches.length + ' of ' + courses.length}
            </span>
          </div>
        </div>
      </div>

      <ErrorBoundary key={subject}>
        {loading ? (
          <div className="row g-4 catalog-grid" aria-busy="true" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => <div key={index}><CourseCardSkeleton /></div>)}
          </div>
        ) : error ? (
          <div className="alert alert-danger d-flex flex-wrap align-items-center gap-3" role="alert">
            <div className="me-auto">
              <strong>Couldn’t load {subjectLabel} resources from Open Library.</strong>
              <div className="small">{error}</div>
            </div>
            <button className="btn btn-outline-danger" onClick={refetchCourses}>Try Again</button>
          </div>
        ) : !matches.length ? (
          <div className="card py-5 px-3 align-items-center text-center">
            <svg width="96" height="76" viewBox="0 0 96 76" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary mb-3" aria-hidden="true">
              <circle cx="46" cy="36" r="34" fill="var(--ud-tint)" stroke="none" />
              <path d="M44 24Q31 17 16 21v32q15-4 28 3 13-7 27-3V21q-14-4-27 3v32M23 30l13 1m-13 6 10 1" />
              <circle cx="63" cy="42" r="13" fill="var(--ud-surface)" />
              <path d="M73 52l12 12" strokeWidth="4" />
            </svg>
            <h2 className="h5">{query ? 'No resources match your search' : 'No resources in this subject'}</h2>
            <p className="text-body-secondary">Try another title, author, or subject.</p>
            {searchQuery && <button className="btn btn-outline-primary" onClick={clearSearch}>Clear Search</button>}
          </div>
        ) : (
          <div className="row g-4 catalog-grid">
            {matches.map(course => (
              <div key={course.id}>
                <ErrorBoundary><CourseCard course={course} onPreview={setPreview} /></ErrorBoundary>
              </div>
            ))}
          </div>
        )}
      </ErrorBoundary>
      {preview && (
        <ErrorBoundary>
          <CourseDrawer course={preview} subject={subjectLabel} onClose={() => setPreview(null)} />
        </ErrorBoundary>
      )}
    </main>
  )
}
