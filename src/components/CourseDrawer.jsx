import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudent } from '../context/useStudent'
import { CourseCover, EnrollmentButton } from './CourseControls'
import Icon from './Icon'
import Modal from './Modal'

export default function CourseDrawer({ course, subject, onClose }) {
  const { completedItems, setRead } = useStudent()
  const [description, setDescription] = useState(null)
  const { id } = course

  useEffect(() => {
    const controller = new AbortController()
    async function loadDescription() {
      try {
        const response = await fetch('https://openlibrary.org/works/' + encodeURIComponent(id) + '.json', {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Unable to load description')
        const { description: raw } = await response.json()
        const text = typeof raw === 'string' ? raw : raw?.value
        if (!controller.signal.aborted) {
          setDescription(typeof text === 'string' && text.trim() ? text.trim() : 'No description available.')
        }
      } catch {
        if (!controller.signal.aborted) setDescription('Open Library couldn’t load the description. Please try again later.')
      }
    }
    loadDescription()
    return () => controller.abort()
  }, [id])

  return (
    <Modal label={'Quick Preview of ' + course.title} className="course-drawer" onClose={onClose}>
      <div className="preview-panel">
        <header className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
          <strong>Quick Preview</strong>
          <button className="icon-btn" aria-label="Close preview" onClick={onClose}><Icon name="close" /></button>
        </header>
        <div className="preview-content p-4">
          <CourseCover course={course} />
          <div className="micro mt-4 mb-2">{subject}</div>
          <h2>{course.title}</h2>
          <p className="text-body-secondary">{course.author} · <span className="tabular-nums">{course.year}</span></p>
          <div className="d-flex flex-wrap gap-2">
            {[...new Set(course.topics)].map(topic => (
              <span key={topic} className="badge rounded-pill text-wrap text-break">{topic}</span>
            ))}
          </div>
          <label htmlFor="preview-read" className="d-flex align-items-center gap-2 my-4">
            <input id="preview-read" type="checkbox" checked={completedItems.some(item => item.id === id)}
              onChange={event => setRead(id, event.target.checked)} />
            Mark as read
          </label>
          <h3 className="h6">Description</h3>
          {description === null ? (
            <div role="status">
              <span className="visually-hidden">Loading description…</span>
              <div className="skeleton mb-2" /><div className="skeleton mb-2" /><div className="skeleton w-75" />
            </div>
          ) : <p className="preview-description">{description}</p>}
        </div>
        <div className="p-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-3">
          <EnrollmentButton course={course} preview />
          <Link to={'/course/' + id}>Open Full Course Page →</Link>
        </div>
      </div>
    </Modal>
  )
}
