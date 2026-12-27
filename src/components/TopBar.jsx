import { Link, useLocation, useMatch } from 'react-router-dom'
import { useStudent } from '../context/useStudent'
import { useUI } from '../context/useUI'
import Icon from './Icon'

export default function TopBar({ onMenu, onSearch }) {
  const { theme, toggleTheme, viewRole } = useUI()
  const { studentProfile } = useStudent()
  const { pathname } = useLocation()
  const course = useMatch('/course/:id')
  const dashboard = useMatch('/dashboard')
  const current = course ? 'Course details' : dashboard ? 'My Dashboard' : pathname === '/' ? 'Explore' : 'Page not found'
  const initials = studentProfile.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl+K'

  return (
    <header className="topbar">
      <button className="icon-btn d-lg-none" onClick={onMenu} aria-label="Open menu" aria-haspopup="dialog">
        <Icon name="menu" />
      </button>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">{course ? 'Explore' : 'UniDesk'}</Link>
        <span aria-hidden="true">/</span>
        <strong aria-current="page">{current}</strong>
      </nav>
      <button className="search-trigger" onClick={onSearch} aria-label="Search portal" aria-haspopup="dialog"
        aria-keyshortcuts="Control+k Meta+k">
        <Icon name="search" size={17} /><span>Search…</span><kbd>{shortcut}</kbd>
      </button>
      <button className="icon-btn" onClick={toggleTheme} aria-label={theme === 'light' ? 'Use dark mode' : 'Use light mode'}>
        <Icon name={theme === 'light' ? 'moon' : 'sun'} />
      </button>
      <span className="role-label d-none d-md-inline">{viewRole}</span>
      <Link className="avatar" to="/dashboard" aria-label={studentProfile.name + ' dashboard'}>{initials}</Link>
    </header>
  )
}
