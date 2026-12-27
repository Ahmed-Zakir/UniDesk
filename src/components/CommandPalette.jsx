import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStudent } from '../context/useStudent'
import { useUI } from '../context/useUI'
import Icon from './Icon'
import Modal from './Modal'

export default function CommandPalette({ onClose }) {
  const { courses, enrolledCourses, studentNotes } = useStudent()
  const { toggleTheme } = useUI()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const selected = useRef(null)
  const resources = new Map([...courses, ...enrolledCourses].map(course => [course.id, course]))
  const results = [
    { title: 'Go to Explore', icon: 'explore', to: '/' },
    { title: 'Go to Dashboard', icon: 'dashboard', to: '/dashboard' },
    { title: 'Toggle Dark Mode', icon: 'moon', run: toggleTheme },
    ...Array.from(resources.values(), course => ({
      title: course.title, detail: course.author, icon: 'book', to: '/course/' + course.id,
    })),
    ...studentNotes.map(note => ({
      title: note.title, detail: note.courseTag, keywords: note.content, icon: 'note',
      to: '/dashboard#note-' + note.id,
    })),
  ].filter(item => [item.title, item.detail, item.keywords].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const active = Math.min(index, results.length - 1)

  useEffect(() => {
    selected.current?.scrollIntoView({ block: 'nearest' })
  }, [active, query])

  function choose(item) {
    onClose()
    if (item.run) item.run()
    else navigate(item.to)
  }

  function handleKey(event) {
    if (!results.length || event.nativeEvent.isComposing) return
    if (event.key === 'Enter') choose(results[active])
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setIndex((active + step + results.length) % results.length)
    }
  }

  return (
    <Modal label="Search portal" className="palette" onClose={onClose}>
      <div>
        <div className="palette-input">
          <Icon name="search" />
          <label className="visually-hidden" htmlFor="portal-query">Search portal</label>
          <input id="portal-query" role="combobox" aria-expanded="true" aria-controls="results"
            aria-activedescendant={active >= 0 ? 'result-' + active : undefined}
            placeholder="Find courses, notes or actions…" value={query} onKeyDown={handleKey}
            onChange={event => { setQuery(event.target.value); setIndex(0) }} />
          <button className="icon-btn" aria-label="Close search" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div role="listbox" aria-label="Search results" id="results">
          {results.map((item, i) => (
            <div key={item.to || item.title} id={'result-' + i} role="option" aria-selected={active === i}
              ref={i === active ? selected : null} onClick={() => choose(item)}>
              <Icon name={item.icon} />
              <span>{item.title}{item.detail && <small>{item.detail}</small>}</span>
            </div>
          ))}
        </div>
        {!results.length && <p className="p-3 text-center" role="status">No matches found.</p>}
        <div className="palette-help">↑ ↓ Navigate · Enter Select · Esc Close</div>
      </div>
    </Modal>
  )
}
