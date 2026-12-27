import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStudent } from '../context/StudentContext'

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
  const { courses, enrolledCourses, enrollCourse, dropCourse } = useStudent()
  const [detailLoading, setDetailLoading] = useState(true)
  const [detailError, setDetailError] = useState(null)
  const [workDetails, setWorkDetails] = useState(null)
  const [failedCover, setFailedCover] = useState(null)
  const enrolled = enrolledCourses.find((item) => item.id === id)
  const baseCourse = courses.find((item) => item.id === id) || enrolled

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
  const backLink = <Link to="/">Back to Explore</Link>
  const loadingMessage = (
    <div role="status" className="d-flex align-items-center gap-2">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      Loading course details…
    </div>
  )

  if (!course) {
    return (
      <main className="container py-5">
        {detailLoading ? loadingMessage : (
          <div className="alert alert-danger" role="alert">
            <p>{detailError || 'This resource is unavailable.'}</p>
            {backLink}
          </div>
        )}
      </main>
    )
  }

  const raw = workDetails?.description
  const description = typeof raw === 'string' ? raw : raw?.value

  return (
    <main className="container py-4 py-lg-5">
      <div className="row g-4 g-lg-5">
        <div className="col-md-4">
          <div className="bg-primary-subtle rounded-4 p-4 text-center">
            {course.coverUrl && failedCover !== course.coverUrl ? (
              <img
                className="img-fluid rounded shadow-sm"
                style={{ maxHeight: '26rem' }}
                src={course.coverUrl}
                alt={`Cover of ${course.title}`}
                onError={() => setFailedCover(course.coverUrl)}
              />
            ) : (
              <div className="py-5 text-primary-emphasis">No cover available</div>
            )}
          </div>
        </div>
        <div className="col-md-8 text-break">
          <h1 className="fw-bold">{course.title}</h1>
          <p className="text-body-secondary">{course.author} · First published {course.year}</p>
          <div className="d-flex flex-wrap gap-2 mb-4">
            {[...new Set(course.topics)].map(topic => (
              <span className="badge text-bg-light text-wrap" key={topic}>{topic}</span>
            ))}
          </div>
          <h2 className="h5">Description</h2>
          {detailLoading ? loadingMessage : detailError ? (
            <div className="alert alert-warning" role="alert">{detailError}</div>
          ) : (
            <p style={{ whiteSpace: 'pre-line' }}>
              {typeof description === 'string' && description.trim() || 'No description is available for this resource.'}
            </p>
          )}
          <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
            <button
              type="button"
              className={enrolled ? 'btn btn-outline-danger' : 'btn btn-primary'}
              onClick={() => enrolled ? dropCourse(id) : enrollCourse(course)}
            >
              {enrolled ? 'Drop Course' : 'Enroll'}
            </button>
            {backLink}
          </div>
        </div>
      </div>
    </main>
  )
}
