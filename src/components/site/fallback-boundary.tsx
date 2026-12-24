import { Component, type ReactNode } from "react"

type Props = {
  children: ReactNode
  fallback?: ReactNode
  onError?: () => void
}

// Shows the fallback when something inside breaks, so that a 3D scene that
// fails to load never takes the words on the page down with it.
export class FallbackBoundary extends Component<Props, { broken: boolean }> {
  state = { broken: false }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  componentDidCatch() {
    this.props.onError?.()
  }

  render() {
    return this.state.broken
      ? (this.props.fallback ?? null)
      : this.props.children
  }
}
