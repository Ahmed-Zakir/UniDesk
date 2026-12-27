import { useEffect } from 'react'
import { useUI } from '../context/useUI'
import Icon from './Icon'

function Toast({ item }) {
  const { dismissToast } = useUI()
  useEffect(() => {
    const timer = setTimeout(() => dismissToast(item.id), 5000)
    return () => clearTimeout(timer)
  }, [item, dismissToast])

  return (
    <div className="ud-toast" data-tone={item.variant}>
      <span>{item.message}</span>
      <button className="icon-btn" aria-label="Dismiss notification" onClick={() => dismissToast(item.id)}>
        <Icon name="close" />
      </button>
    </div>
  )
}

export default function ToastContainer() {
  const { toasts } = useUI()
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.slice(0, 3).map(item => <Toast key={item.id} item={item} />)}
    </div>
  )
}
