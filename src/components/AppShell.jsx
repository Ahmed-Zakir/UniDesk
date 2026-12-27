import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import Modal from './Modal'
import CommandPalette from './CommandPalette'
import ErrorBoundary from './ErrorBoundary'
import Footer from './Footer'

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false)
  const [overlay, setOverlay] = useState(null)
  const { pathname, hash, key } = useLocation()
  const close = () => setOverlay(null)

  useEffect(() => {
    function shortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOverlay('search')
      }
    }
    const desktop = window.matchMedia('(min-width: 992px)')
    function resize() {
      if (desktop.matches) setOverlay(prev => prev === 'menu' ? null : prev)
    }
    window.addEventListener('keydown', shortcut)
    function closeOnHistoryChange() {
      setOverlay(null)
    }
    window.addEventListener('popstate', closeOnHistoryChange)
    desktop.addEventListener('change', resize)
    return () => {
      window.removeEventListener('keydown', shortcut)
      window.removeEventListener('popstate', closeOnHistoryChange)
      desktop.removeEventListener('change', resize)
    }
  }, [])

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) {
      target.focus()
      target.scrollIntoView({ block: 'center' })
    } else {
      window.scrollTo(0, 0)
    }
  }, [key, hash])

  return (
    <div className={collapsed ? 'shell compact' : 'shell'}>
      <a className="visually-hidden-focusable skip" href="#page">Skip to content</a>
      <div className="desktop-rail">
        <ErrorBoundary><Sidebar collapsed={collapsed} onToggle={() => setCollapsed(value => !value)} /></ErrorBoundary>
      </div>
      <div className="workspace">
        <ErrorBoundary><TopBar onMenu={() => setOverlay('menu')} onSearch={() => setOverlay('search')} /></ErrorBoundary>
        <div id="page" tabIndex={-1}>
          <ErrorBoundary key={pathname}><Outlet /></ErrorBoundary>
        </div>
        <Footer />
      </div>
      {overlay && (
        <ErrorBoundary>
          {overlay === 'menu' ? (
            <Modal className="drawer" label="Navigation" onClose={close}>
              <Sidebar onClose={close} />
            </Modal>
          ) : <CommandPalette onClose={close} />}
        </ErrorBoundary>
      )}
    </div>
  )
}
