export default function Footer() {
  return (
    <footer className="border-top bg-body-tertiary py-3">
      <div className="container d-flex flex-column flex-sm-row justify-content-between align-items-center gap-1 small">
        <span className="fw-semibold">UniDesk Student Portal</span>
        <span className="text-body-secondary">
          Book data from the <a href="https://openlibrary.org/developers/api">Open Library API</a>
        </span>
      </div>
    </footer>
  )
}
