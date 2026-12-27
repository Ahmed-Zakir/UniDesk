import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudent } from '../context/useStudent'
import { useUI } from '../context/useUI'
import { subjectName, progressFor } from '../learning'
import { Progress, Status } from './Learning'
import { CourseCover } from './CourseControls'

function Choices({ label, options, value, onChange }) {
  return (
    <div className="study-choices" role="group" aria-label={label}>
      {options.map(option => (
        <button key={option} aria-pressed={value === option} onClick={() => onChange(option)}>{option}</button>
      ))}
    </div>
  )
}

const columns = ['Title', 'Author', 'Year', 'Progress']
// Small enrollment lists benefit from accessible paged rows without virtualization.
const pageSize = 8

export default function Enrollments() {
  const { enrolledCourses, courseProgress, dropCourse } = useStudent()
  const { showToast } = useUI()
  const [view, setView] = useState('Card Grid')
  const [density, setDensity] = useState('Comfortable')
  const [subject, setSubject] = useState('All subjects')
  const [status, setStatus] = useState('All statuses')
  const [sort, setSort] = useState({ key: 'title', order: 1 })
  const [page, setPage] = useState(1)
  const subjects = ['All subjects', ...new Set(enrolledCourses.map(subjectName))]
  const activeSubject = subjects.includes(subject) ? subject : subjects[0]
  const rows = enrolledCourses.map(course => {
    const { percent } = progressFor(course, courseProgress)
    return { ...course, progress: percent, category: subjectName(course),
      status: percent === 100 ? 'Completed' : percent ? 'In Progress' : 'Enrolled' }
  }).filter(row => (activeSubject === subjects[0] || row.category === activeSubject)
    && (status === 'All statuses' || row.status === status))
  rows.sort((a, b) => {
    const { key, order } = sort
    return order * String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true, sensitivity: 'base' })
  })
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, pages)
  const visible = rows.slice((current - 1) * pageSize, current * pageSize)

  function drop(row) {
    dropCourse(row.id)
    showToast('Dropped "' + row.title + '"', 'info')
  }

  function sortBy(key) {
    setSort({ key, order: sort.key === key ? -sort.order : 1 })
    setPage(1)
  }

  return (
    <section className="panel study-panel">
      <div className="study-heading mb-3">
        <h2 className="h5 mb-0">My Enrolled Courses <span className="badge">{enrolledCourses.length}</span></h2>
        <Choices label="View" options={['Card Grid', 'Table View']} value={view} onChange={setView} />
      </div>
      {!enrolledCourses.length ? (
        <div className="study-empty">Your course list is empty. <Link to="/">Browse Resources</Link></div>
      ) : (
        <>
          <div className="study-heading mb-3">
            <Choices label="Subject" options={subjects} value={activeSubject}
              onChange={value => { setSubject(value); setPage(1) }} />
            <Choices label="Status" options={['All statuses', 'Enrolled', 'In Progress', 'Completed']} value={status}
              onChange={value => { setStatus(value); setPage(1) }} />
            {view === 'Table View' && (
              <Choices label="Density" options={['Comfortable', 'Compact']} value={density} onChange={setDensity} />
            )}
          </div>
          {!rows.length ? <p className="study-empty">No courses match these filters.</p> : view === 'Card Grid' ? (
            <div className="enrollment-grid">
              {visible.map(row => (
                <article className="card overflow-hidden" key={row.id}>
                  <CourseCover course={row} />
                  <div className="p-3 d-flex flex-column gap-2 flex-grow-1 align-items-start">
                    <Status>{row.status}</Status>
                    <h3 className="h6 mb-0"><Link to={'/course/' + row.id}>{row.title}</Link></h3>
                    <small className="text-body-secondary tabular-nums">{row.author} · {row.year}</small>
                    <div className="w-100 mt-auto"><Progress value={row.progress} /></div>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => drop(row)}>Drop</button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="study-table table-responsive" tabIndex={0} role="region" aria-label="Enrolled courses">
              <table className={'table align-middle mb-0 ' + (density === 'Compact' ? 'table-sm' : '')}>
                <thead><tr>
                  {columns.map(column => {
                    const key = column.toLowerCase()
                    const active = key === sort.key
                    return (
                      <th key={key} scope="col" aria-sort={active ? (sort.order === 1 ? 'ascending' : 'descending') : 'none'}>
                        <button onClick={() => sortBy(key)}>{column} {active ? (sort.order === 1 ? '↑' : '↓') : '↕'}</button>
                      </th>
                    )
                  })}
                  <th scope="col">Status</th><th scope="col">Action</th>
                </tr></thead>
                <tbody>
                  {visible.map(row => (
                    <tr key={row.id}>
                      <td><Link to={'/course/' + row.id}>{row.title}</Link></td>
                      <td>{row.author}</td><td className="text-end">{row.year}</td>
                      <td className="text-end">{row.progress}%</td><td><Status>{row.status}</Status></td>
                      <td><button className="btn btn-sm btn-outline-danger" onClick={() => drop(row)}>Drop</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Course pages" className="study-heading mt-3 tabular-nums">
              <button className="btn btn-sm btn-outline-secondary" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
              <span>Page {current} of {pages}</span>
              <button className="btn btn-sm btn-outline-secondary" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
            </nav>
          )}
        </>
      )}
    </section>
  )
}
