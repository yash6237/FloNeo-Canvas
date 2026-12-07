import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unknown error' }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[canvas] render error', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-ink px-6 text-center text-paper">
          <div className="max-w-md">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">Canvas</div>
            <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight">
              Something broke while rendering.
            </h1>
            <p className="mt-3 text-[13px] leading-relaxed text-white/50">
              Your draft is still saved in this browser. Reload to pick up where you left off.
            </p>
            <p className="mt-2 break-words rounded border border-white/10 bg-white/[0.03] p-2 font-mono text-[10px] text-white/35">
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-accent px-4 py-2.5 text-[13px] font-semibold text-black transition hover:brightness-110"
            >
              Reload Canvas
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
