import { Link } from 'react-router-dom'
import { useStudent } from '../context/useStudent'
import { CourseCover, EnrollmentButton } from './CourseControls'

export default function CourseCard({ course, onPreview }) {
  const { enrolledCourses } = useStudent()
  const enrolled = enrolledCourses.some(item => item.id === course.id)
  return (
    <article className="card resource-card h-100 d-flex flex-column">
      <CourseCover course={course} />
      <div className="resource-body">
        <span className={'availability' + (enrolled ? ' enrolled' : '')}>
          {enrolled ? 'Enrolled' : 'Available'}
        </span>
        <h2 className="card-title" title={course.title}>{course.title}</h2>
        <p className="resource-meta">
          <span className="text-truncate" title={course.author}>{course.author}</span>
          <span className="tabular-nums">· {course.year}</span>
        </p>
        <div className="resource-tags">
          {[...new Set(course.topics)].slice(0, 2).map(topic => (
            <span className="badge rounded-pill text-truncate" title={topic} key={topic}>{topic}</span>
          ))}
        </div>
      </div>
      <div className="resource-actions mt-auto">
        <button className="quick-preview" aria-haspopup="dialog" onClick={() => onPreview(course)}>Quick Preview</button>
        <Link to={'/course/' + course.id} className="icon-btn" aria-label={'View details for ' + course.title} title="View Details">
          <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M4 16 16 4M5 4h11v11" />
          </svg>
        </Link>
        <EnrollmentButton course={course} />
      </div>
    </article>
  )
}
