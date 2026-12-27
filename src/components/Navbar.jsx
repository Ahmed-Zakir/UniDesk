import { Link, NavLink } from 'react-router-dom'
import { useStudent } from '../context/StudentContext'

export default function Navbar() {
  const { enrolledCourses } = useStudent()

  return (
    <nav className="navbar navbar-expand-lg bg-dark" data-bs-theme="dark" aria-label="Main">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">UniDesk</Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNav">
          <div className="navbar-nav ms-auto gap-lg-3">
            <NavLink className="nav-link" to="/" end>Explore</NavLink>
            <NavLink className="nav-link" to="/dashboard">
              My Dashboard
              <span className="badge rounded-pill text-bg-light ms-2">
                {enrolledCourses.length}
                <span className="visually-hidden"> enrolled courses</span>
              </span>
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  )
}
