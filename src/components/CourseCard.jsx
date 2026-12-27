import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudent } from '../context/StudentContext'

export default function CourseCard({ course }) {
  const { enrolledCourses, enrollCourse, dropCourse } = useStudent()
  const enrolled = enrolledCourses.find((item) => item.id === course.id)
  const [failedCover, setFailedCover] = useState(null)
  const initials = course.title.trim().split(/\s+/).slice(0, 2)
    .map(word => word.charAt(0)).join('').toUpperCase()
  const topics = [...new Set(course.topics)].slice(0, 3)

  function toggleEnrollment() {
    if (enrolled) dropCourse(course.id)
    else enrollCourse(course)
  }

  return (
    <article className="card h-100 d-flex flex-column shadow-sm overflow-hidden">
      <div
        className="d-flex align-items-center justify-content-center bg-primary-subtle text-primary-emphasis"
        style={{ height: '13rem' }}
      >
        {course.coverUrl && course.coverUrl !== failedCover ? (
          <img
            src={course.coverUrl}
            alt=""
            loading="lazy"
            className="w-100 h-100 object-fit-contain"
            onError={() => setFailedCover(course.coverUrl)}
          />
        ) : (
          <span className="display-4 fw-semibold" aria-hidden="true">{initials}</span>
        )}
      </div>
      <div className="card-body d-flex flex-column">
        <h2 className="card-title h5">{course.title}</h2>
        <p className="text-body-secondary">{course.author} · {course.year}</p>
        <div className="d-flex flex-wrap gap-2 mb-3">
          {topics.map(topic => (
            <span className="badge text-bg-light text-wrap text-break" key={topic}>{topic}</span>
          ))}
        </div>
        <div className="mt-auto d-flex flex-wrap gap-2">
          <Link className="btn btn-outline-primary flex-grow-1" to={`/course/${course.id}`}>
            View Details
          </Link>
          <button
            type="button"
            className={`btn flex-grow-1 ${enrolled ? 'btn-success' : 'btn-primary'}`}
            onClick={toggleEnrollment}
            aria-pressed={Boolean(enrolled)}
            aria-label={enrolled ? `Drop ${course.title}` : `Enroll in ${course.title}`}
          >
            {enrolled ? 'Enrolled' : 'Enroll'}
          </button>
        </div>
      </div>
    </article>
  )
}
