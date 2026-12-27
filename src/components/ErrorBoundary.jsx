import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="card p-3 m-2" role="alert">
        <p>We couldn’t display this section.</p>
        <button className="btn btn-outline-primary" onClick={() => this.setState({ failed: false })}>
          Retry / Reload Section
        </button>
      </div>
    )
  }
}
