import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { UIContext } from './useUI'

function initialTheme() {
  try {
    return localStorage.getItem('unidesk.theme') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function UIProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme)
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme)
    try {
      localStorage.setItem('unidesk.theme', theme)
    } catch {
      // Theme changes still apply to this session.
    }
  }, [theme])

  function toggleTheme() {
    setTheme(current => current === 'light' ? 'dark' : 'light')
  }

  const showToast = useCallback((message, variant = 'info') => {
    const id = ++nextId.current
    setToasts(queue => [...queue, { id, message, variant }])
  }, [])

  const dismissToast = useCallback(id => {
    setToasts(queue => queue.filter(item => item.id !== id))
  }, [])

  return (
    <UIContext.Provider value={{ theme, toggleTheme, viewRole: 'Student', toasts, showToast, dismissToast }}>
      {children}
    </UIContext.Provider>
  )
}
