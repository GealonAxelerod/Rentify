import { Component } from 'react'
import PropTypes from 'prop-types'
import { RotateCcw, ShieldAlert } from 'lucide-react'

// Last-resort guard: any uncaught render error in the route tree shows a
// recovery screen instead of a white screen. The demo should keep working
// no matter how corrupt local data gets.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // Demo only — log for the user's own debugging, no telemetry.
    console.error('Rentify render error:', error, info?.componentStack)
  }

  handleReload = () => {
    // Keep the app shell: re-mount the children with a fresh key.
    this.setState({ error: null, resetKey: (this.state.resetKey || 0) + 1 })
  }

  render() {
    if (!this.state.error) {
      // The resetKey re-mounts the whole tree on "Try again".
      return <div key={this.state.resetKey || 0}>{this.props.children}</div>
    }
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg, #0B1020)',
          color: 'var(--ink, #E2E8F0)',
          fontFamily: 'inherit',
          padding: 24,
        }}
      >
        <div style={{ maxWidth: 420, textAlign: 'center' }}>
          <ShieldAlert size={40} style={{ color: '#F59E0B', marginBottom: 12 }} />
          <h1 style={{ fontSize: 20, margin: '0 0 8px' }}>Something went wrong on this page</h1>
          <p style={{ margin: '0 0 20px', opacity: 0.75, fontSize: 14 }}>
            The rest of Rentify is still fine — reload this view to keep going with the demo.
          </p>
          <button
            onClick={this.handleReload}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 10,
              border: 'none',
              cursor: 'pointer',
              background: 'var(--accent, #6366F1)',
              color: '#fff',
              fontSize: 14,
            }}
          >
            <RotateCcw size={15} />
            Try again
          </button>
        </div>
      </div>
    )
  }
}

ErrorBoundary.propTypes = { children: PropTypes.node }
