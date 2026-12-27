import { CourseCover, EnrollmentButton } from '../components/CourseControls'
import { Progress, Status } from '../components/Learning'
import StudyNotes from '../components/StudyNotes'
import ErrorBoundary from '../components/ErrorBoundary'
import { progressFor, subjectName } from '../learning'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useStudent } from '../context/useStudent'

function courseFromWork(id, work) {
  const coverId = work.covers?.[0]
  return {
    id,
    title: work.title || 'Untitled Resource',
    author: work.authors?.[0]?.name || work.authors?.[0]?.author?.name || 'Unknown Author',
    year: work.first_publish_year || work.first_publish_date?.match(/\b\d{4}\b/)?.[0] || 'N/A',
    topics: Array.isArray(work.subjects) ? work.subjects.slice(0, 6) : [],
    coverUrl: coverId > 0 ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : null,
  }
}

export default function CourseDetails() {
  const { id } = useParams()
  return <CourseView key={id} id={id} />
}

function CourseView({ id }) {
  const { courses, enrolledCourses, courseProgress } = useStudent()
  const [params] = useSearchParams()
  const [tab, setTab] = useState(params.get('tab') === 'syllabus' ? 1 : 0)
  const [detailLoading, setDetailLoading] = useState(true)
  const [detailError, setDetailError] = useState(null)
  const [workDetails, setWorkDetails] = useState(null)
  const enrolled = enrolledCourses.find((item) => item.id === id)
  const baseCourse = enrolled || courses.find(item => item.id === id)

  useEffect(() => {
    let isCancelled = false

    async function loadDetails() {
      try {
        const response = await fetch(`https://openlibrary.org/works/${encodeURIComponent(id)}.json`)
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const work = await response.json()
        if (!isCancelled) setWorkDetails(work)
      } catch {
        if (!isCancelled) setDetailError('We couldn’t load the details for this resource. Please try again later.')
      } finally {
        if (!isCancelled) setDetailLoading(false)
      }
    }

    loadDetails()
    return () => {
      isCancelled = true
    }
  }, [id])

  const course = baseCourse || (workDetails && courseFromWork(id, workDetails))
  if (!course && detailLoading) {
    return (
      <main className="container" role="status">
        <span className="visually-hidden">Loading course details…</span>
        <div className="skeleton w-50 mb-4" />
        <div className="panel study-panel course-hero mb-4">
          <div className="resource-cover skeleton" />
          <div><div className="skeleton w-25 mb-3" /><div className="skeleton py-4" /><TextSkeleton /></div>
        </div>
        <TextSkeleton />
      </main>
    )
  }
  if (!course) {
    return (
      <main className="container">
        <div role="alert" className="alert alert-danger">
          <p>{detailError || 'This resource is unavailable.'}</p>
          <Link to="/">Back to Explore</Link>
        </div>
      </main>
    )
  }

  const raw = workDetails?.description
  const description = typeof raw === 'string' ? raw : raw?.value
  const progress = progressFor(course, courseProgress)
  const tabs = ['Overview', 'Syllabus & Microlearning', 'Course Notes']
  const status = progress.percent === 100 ? 'Completed' : progress.done ? 'In Progress' : enrolled ? 'Enrolled' : 'Available'

  function moveTab(event) {
    const targets = { ArrowLeft: (tab + 2) % 3, ArrowRight: (tab + 1) % 3, Home: 0, End: 2 }
    const index = targets[event.key]
    if (index === undefined) return
    event.preventDefault()
    setTab(index)
    event.currentTarget.children[index].focus()
  }

  return (
    <main className="container">
      <div className="study-heading mb-4">
        <nav aria-label="Course breadcrumb" className="text-break">
          <Link to="/">Explore</Link> / <span aria-current="page">{course.title}</span>
        </nav>
        <Link className="btn btn-sm btn-outline-secondary" to="/">← Back to Explore</Link>
      </div>
      <header className="panel study-panel course-hero">
        <div>
          <CourseCover course={course} />
          <div className="study-heading mt-2 small text-body-secondary tabular-nums">
            <span>{course.id}</span><span>Published {course.year}</span>
          </div>
        </div>
        <div>
          <Status>{status}</Status>
          <h1 className="mt-3">{course.title}</h1>
          <p className="text-body-secondary">{course.author}</p>
          <div className="micro tabular-nums">{progress.done} of {progress.total} modules complete</div>
          <Progress value={progress.percent} />
          <div className="d-flex gap-2 flex-wrap mt-3">
            <EnrollmentButton course={course} preview />
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setTab(1)}>View syllabus</button>
          </div>
        </div>
      </header>
      <div role="tablist" aria-label="Course sections" className="study-tabs" onKeyDown={moveTab}>
        {tabs.map((label, index) => (
          <button key={label} role="tab" id={'tab-' + index} aria-selected={tab === index}
            aria-controls={'panel-' + index} tabIndex={tab === index ? 0 : -1}
            onClick={() => setTab(index)}>{label}</button>
        ))}
      </div>
      <div role="tabpanel" id="panel-0" aria-labelledby="tab-0" hidden={tab !== 0} className="panel study-panel">
        <h2 className="h5">Overview</h2>
        {detailLoading ? <TextSkeleton /> : detailError ? (
          <div className="alert alert-warning" role="alert">{detailError}</div>
        ) : (
          <p className="study-copy">
            {typeof description === 'string' && description.trim() ? description.trim() : 'No description is available for this resource.'}
          </p>
        )}
        <div className="d-flex flex-wrap gap-2">
          {course.subject && <span className="badge">{subjectName(course)}</span>}
          {[...new Set(course.topics)].map(topic => <span className="badge text-wrap" key={topic}>{topic}</span>)}
        </div>
        <p className="small text-body-secondary mt-3 mb-0 tabular-nums">Open Library · {course.id} · {course.year}</p>
      </div>
      <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" hidden={tab !== 1}>
        <ErrorBoundary><Syllabus course={course} progress={progress} /></ErrorBoundary>
      </div>
      <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden={tab !== 2}>
        <ErrorBoundary><StudyNotes course={course} /></ErrorBoundary>
      </div>
    </main>
  )
}

function TextSkeleton() {
  return (
    <div className="my-4" role="status">
      <span className="visually-hidden">Loading description…</span>
      <div className="skeleton mb-2" /><div className="skeleton mb-2" /><div className="skeleton w-75" />
    </div>
  )
}

function Syllabus({ course, progress }) {
  const { toggleModuleComplete } = useStudent()
  const [expanded, setExpanded] = useState(0)
  return (
    <section className="panel study-panel">
      <h2 className="h5 mb-3">Syllabus &amp; Microlearning</h2>
      {progress.groups.map(({ title, tasks }, index) => {
        const open = expanded === index
        const done = tasks.filter(([id]) => progress.checked[id] === true).length
        return (
          <div className="study-unit" key={title}>
            <h3 className="h6 mb-0">
              <button aria-expanded={open} aria-controls={'unit-' + index}
                onClick={() => setExpanded(open ? -1 : index)}>
                <span>{title}</span>
                <span className="tabular-nums">{done}/{tasks.length} {open ? '−' : '+'}</span>
              </button>
            </h3>
            <div id={'unit-' + index} hidden={!open}>
              {tasks.map(([id, label], taskIndex) => (
                <label key={id} htmlFor={`module-${index}-${taskIndex}`}>
                  <input id={`module-${index}-${taskIndex}`} type="checkbox" checked={progress.checked[id] === true}
                    onChange={() => toggleModuleComplete(course.id, id)} />
                  {label}
                </label>
              ))}
            </div>
          </div>
        )
      })}
    </section>
  )
}
