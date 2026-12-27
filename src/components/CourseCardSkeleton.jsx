export default function CourseCardSkeleton() {
  return (
    <div className="card resource-card h-100 d-flex flex-column">
      <div className="resource-cover skeleton" />
      <div className="resource-body">
        <span className="availability skeleton" />
        <div className="card-title"><div className="skeleton" /><div className="skeleton w-75" /></div>
        <div className="resource-meta skeleton w-75" />
        <div className="resource-tags"><span className="skeleton w-50" /></div>
      </div>
      <div className="resource-actions mt-auto">
        <span className="skeleton w-50" /><span className="skeleton w-25 ms-auto" />
      </div>
    </div>
  )
}
