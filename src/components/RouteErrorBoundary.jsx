import React from 'react'

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Notifications route failed to render:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <section role="alert" style={{
          maxWidth: '720px',
          margin: '32px auto',
          padding: '24px',
          borderRadius: '12px',
          background: '#fff7ed',
          border: '1px solid #fdba74',
          color: '#7c2d12'
        }}>
          <h2 style={{ marginTop: 0 }}>Notifications could not load</h2>
          <p>The rest of the app is still available. The page reported this error:</p>
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {this.state.error.message || String(this.state.error)}
          </pre>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ padding: '10px 16px', border: 0, borderRadius: '8px', cursor: 'pointer' }}
          >
            Reload app
          </button>
        </section>
      )
    }

    return this.props.children
  }
}

export default RouteErrorBoundary
