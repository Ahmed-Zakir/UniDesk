import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudent } from '../context/useStudent'
import { useUI } from '../context/useUI'
import { emptyDraft, reminderStatus, dateKey } from '../learning'
import { Status } from './Learning'

function belongsTo(note, course) {
  return note.courseId ? note.courseId === course.id : note.courseTag === course.title
}

function NoteEditor({ course }) {
  const { enrolledCourses, noteDraft, setNoteDraft, draftSaved, addNote } = useStudent()
  const { showToast } = useUI()
  const [submitted, setSubmitted] = useState(false)
  const [failure, setFailure] = useState('')
  const [undo, setUndo] = useState(null)
  const { title, content, courseTag, courseId, dueDate } = noteDraft
  const dirty = Boolean(title || content || dueDate || courseId || courseTag !== 'General')

  if (course && dirty && !belongsTo(noteDraft, course)) {
    return (
      <div className="panel p-3">
        <Status>Draft</Status>
        <p className="mt-2">Finish your existing draft before starting another note.</p>
        <Link to="/dashboard#note-editor">Open draft</Link>
      </div>
    )
  }

  function change(fields) {
    setFailure('')
    setUndo(null)
    setNoteDraft({ ...noteDraft, ...fields, ...(course && { courseId: course.id, courseTag: course.title }) })
  }

  function submit(event) {
    event.preventDefault()
    setSubmitted(true)
    if (!title.trim() || !content.trim()) return
    if (!addNote({ ...noteDraft, title: title.trim(), content: content.trim() })) {
      setFailure('Couldn’t save this note. Check browser storage and try again. Your draft is still here.')
      return
    }
    setNoteDraft(emptyDraft)
    setSubmitted(false)
    setUndo(null)
    setFailure('')
    showToast('Study note added.', 'success')
  }

  function clearDraft() {
    setUndo(noteDraft)
    setNoteDraft(emptyDraft)
    setSubmitted(false)
    setFailure('')
  }

  const titleInvalid = submitted && !title.trim()
  const contentInvalid = submitted && !content.trim()
  return (
    <form className="study-form" id="note-editor" tabIndex={-1} onSubmit={submit} noValidate>
      <div className="study-heading">
        <h3 className="h6 mb-0">New note</h3>
        <small role="status" className="text-body-secondary">
          {!draftSaved ? 'Storage unavailable' : dirty && 'Draft saved'}
        </small>
      </div>
      <div>
        <label htmlFor="note-field-title">Title</label>
        <input id="note-field-title" className="form-control" value={title} aria-invalid={titleInvalid} aria-describedby={titleInvalid ? 'title-error' : undefined}
          onChange={event => change({ title: event.target.value })} />
        {titleInvalid && <span id="title-error" role="alert" className="text-danger">Enter a title.</span>}
      </div>
      {!course && (
        <div>
          <label htmlFor="note-field-course">Course</label>
          <select id="note-field-course" className="form-select" value={courseId} onChange={event => {
            const selected = enrolledCourses.find(item => item.id === event.target.value)
            change({ courseId: selected?.id || '', courseTag: selected?.title || 'General' })
          }}>
            <option value="">General</option>
            {courseId && !enrolledCourses.some(item => item.id === courseId) &&
              <option value={courseId}>{courseTag}</option>}
            {enrolledCourses.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="note-field-due">Due date (optional)</label>
        <input id="note-field-due" className="form-control" type="date" value={dueDate}
          onChange={event => change({ dueDate: event.target.value })} />
      </div>
      <div>
        <label htmlFor="note-field-content">Content</label>
        <textarea id="note-field-content" className="form-control" rows={5} value={content} aria-invalid={contentInvalid} aria-describedby={contentInvalid ? 'content-error' : undefined}
          onChange={event => change({ content: event.target.value })} />
        {contentInvalid && <span id="content-error" role="alert" className="text-danger">Enter your study notes.</span>}
      </div>
      {failure && <p role="alert" className="text-danger">{failure}</p>}
      <div className="d-flex gap-2 flex-wrap">
        <button className="btn btn-primary">Add Note</button>
        {undo ? (
          <button type="button" className="btn btn-outline-secondary" onClick={() => change(undo)}>Undo Clear</button>
        ) : (
          <button type="button" className="btn btn-outline-secondary" disabled={!dirty} onClick={clearDraft}>Clear Draft</button>
        )}
      </div>
    </form>
  )
}

export default function StudyNotes({ course, today }) {
  const [openedOn] = useState(() => dateKey(new Date()))
  const { studentNotes, deleteNote, dismissReminder } = useStudent()
  const { showToast } = useUI()
  const notes = course ? studentNotes.filter(note => belongsTo(note, course)) : studentNotes
  return (
    <section className="panel study-panel">
      <h2 className="h5 mb-4">{course ? 'Course Notes' : 'My Study Notes'} <span className="badge">{notes.length}</span></h2>
      <div className="row g-4">
        <div className="col-xl-5"><NoteEditor course={course} /></div>
        <div className="col-xl-7">
          {!notes.length && <p className="study-empty">No notes yet. Save an idea or set a reminder here.</p>}
          {notes.map(note => (
            <article id={'note-' + note.id} key={note.id} tabIndex={-1} className="card p-3 mb-3 text-break">
              <div className="study-heading">
                <h3 className="h6 mb-0">{note.title}</h3>
                <button className="btn btn-sm btn-outline-danger" onClick={() => {
                  deleteNote(note.id)
                  showToast('Study note deleted.', 'info')
                }}>Delete</button>
              </div>
              <div className="d-flex gap-2 flex-wrap align-items-center mt-2">
                <span className="badge text-wrap">{note.courseTag || 'General'}</span>
                <small className="text-body-secondary tabular-nums">{note.date}</small>
              </div>
              <p className="study-copy">{note.content}</p>
              {note.dueDate && (
                <div className="study-heading">
                  <Status>{reminderStatus(note.dueDate, today || openedOn)}</Status>
                  <time>{note.dueDate}</time>
                  <button className="btn btn-sm btn-outline-secondary" onClick={() => dismissReminder(note.id)}>Clear reminder</button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
