import { useGLTF, useTexture } from "@react-three/drei"
import { Component, type ReactNode, Suspense } from "react"

// How long to wait before each new try, in milliseconds. The first is short
// enough to stay behind the loading screen.
const RETRIES = [250, 2000, 6000]

// A failed download stays in the loader's cache; forget it so it can be
// fetched again. The message is react-three-fiber's: "Could not load <url>: …".
function forget(error: Error) {
  const url = /^Could not load (\S+): /.exec(error.message)?.[1]
  if (!url) return
  if (url.endsWith(".glb")) useGLTF.clear(url)
  else useTexture.clear(url)
}

// Wraps anything on the island that needs a file. The island doesn't wait for
// it, a dropped download is tried again, and if it never comes only that one
// thing is missing.
export class Arriving extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  tries = 0
  timer: ReturnType<typeof setTimeout> | undefined

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    forget(error)
    if (this.tries >= RETRIES.length) return
    clearTimeout(this.timer)
    this.timer = setTimeout(
      () => this.setState({ failed: false }),
      RETRIES[this.tries++]
    )
  }

  componentWillUnmount() {
    clearTimeout(this.timer)
  }

  render() {
    if (this.state.failed) return null
    return <Suspense fallback={null}>{this.props.children}</Suspense>
  }
}
