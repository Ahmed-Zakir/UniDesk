const tones = {
  'Due Soon': 'warning', 'In Progress': 'warning', Draft: 'warning',
  Completed: 'success', Enrolled: 'success', Overdue: 'danger',
}

export function Status({ children }) {
  return <span className="badge study-status" data-tone={tones[children] || 'info'}>{children}</span>
}

export function Progress({ value }) {
  return (
    <div className="study-progress tabular-nums">
      <progress aria-label="Course completion" value={value} max="100" />
      <strong>{value}%</strong>
    </div>
  )
}
