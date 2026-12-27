import { useState } from 'react'
import { useStudent } from '../context/useStudent'
import { useUI } from '../context/useUI'

export function CourseCover({ course }) {
  const [failed, setFailed] = useState(null)
  const initials = course.title.trim().split(/\s+/).slice(0, 2).map(word => word.charAt(0)).join('')
  return (
    <div className="resource-cover" aria-hidden="true">
      {course.coverUrl && failed !== course.coverUrl ? (
        <img alt="" loading="lazy" src={course.coverUrl}
          onLoad={event => { if (event.currentTarget.naturalWidth <= 1) setFailed(course.coverUrl) }}
          onError={() => setFailed(course.coverUrl)} />
      ) : <span className="monogram">{initials.toUpperCase()}</span>}
    </div>
  )
}

export function EnrollmentButton({ course, preview = false }) {
  const { enrolledCourses, enrollCourse, dropCourse } = useStudent()
  const { showToast } = useUI()
  const enrolled = enrolledCourses.some(item => item.id === course.id)
  function toggle() {
    if (enrolled) dropCourse(course.id)
    else enrollCourse(course)
    showToast((enrolled ? 'Dropped "' : 'Enrolled in "') + course.title + '"', enrolled ? 'info' : 'success')
  }

  return (
    <button className={'btn btn-sm ' + (enrolled ? (preview ? 'btn-outline-danger' : 'btn-success') : 'btn-primary')}
      onClick={toggle} aria-pressed={enrolled} title={enrolled ? 'Drop course' : 'Enroll'}>
      {enrolled ? (preview ? 'Drop Course' : 'Enrolled') : 'Enroll'}
    </button>
  )
}
