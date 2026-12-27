import { Link, Route, Routes } from 'react-router-dom'
import { UIProvider } from './context/UIContext'
import AppShell from './components/AppShell'
import ErrorBoundary from './components/ErrorBoundary'
import ToastContainer from './components/ToastContainer'
import Home from './pages/Home'
import CourseDetails from './pages/CourseDetails'
import Dashboard from './pages/Dashboard'

function NotFound() {
  return (
    <main className="container py-5 text-center">
      <h1>Page not found</h1>
      <Link to="/">Back to Explore</Link>
    </main>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <UIProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="course/:id" element={<CourseDetails />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        <ErrorBoundary><ToastContainer /></ErrorBoundary>
      </UIProvider>
    </ErrorBoundary>
  )
}
