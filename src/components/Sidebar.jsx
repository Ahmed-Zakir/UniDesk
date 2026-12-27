import { Link, NavLink } from 'react-router-dom'
import { useStudent } from '../context/useStudent'
import { useUI } from '../context/useUI'
import Icon from './Icon'

const navigation = [
  { to: '/', label: 'Explore', icon: 'explore', roles: ['student'] },
  { to: '/dashboard', label: 'My Dashboard', icon: 'dashboard', roles: ['student'] },
]

export default function Sidebar({ collapsed = false, onClose, onToggle }) {
  const { viewRole } = useUI()
  const { enrolledCourses } = useStudent()
  return (
    <aside className="rail">
      <div className="rail-heading">
        <Link to="/" className="wordmark" onClick={onClose} aria-label="UniDesk home">
          <span className="brand-mark"><Icon name="book" size={22} /></span>
          {!collapsed && 'UniDesk'}
        </Link>
        {onClose && <button className="icon-btn" onClick={onClose} aria-label="Close menu"><Icon name="close" /></button>}
      </div>
      <nav aria-label="Main" className="rail-nav">
        {!collapsed && <div className="micro">Workspace</div>}
        {navigation.filter(link => link.roles.includes(viewRole.toLowerCase())).map(link => (
          <NavLink key={link.to} to={link.to} end onClick={onClose} title={link.label} className="rail-link">
            <Icon name={link.icon} />
            <span className={collapsed ? 'visually-hidden' : ''}>{link.label}</span>
            {link.to === '/dashboard' && (
              <span className="count tabular-nums">{enrolledCourses.length}<span className="visually-hidden"> enrolled</span></span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="rail-bottom">
        {onToggle && (
          <button className="rail-link" onClick={onToggle} aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            <Icon name="panel" />
            <span className={collapsed ? 'visually-hidden' : ''}>{collapsed ? 'Expand' : 'Collapse'} sidebar</span>
          </button>
        )}
        <div className="role-card" title={viewRole}>
          <Icon name="student" />
          <span className={collapsed ? 'visually-hidden' : 'role-label'}>{viewRole}</span>
        </div>
      </div>
    </aside>
  )
}
