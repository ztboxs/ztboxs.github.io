import { useReducedMotion } from "motion/react"
import { useSyncExternalStore } from "react"

import { ExploreView } from "@/components/explore/explore-view"
import { ReadingPage } from "@/components/reading/reading-page"
import { useWorldStore } from "@/stores/world-store"

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(canvas.getContext("webgl2"))
  } catch {
    return false
  }
}

const noop = () => () => {}

export function App() {
  const mode = useWorldStore((state) => state.mode)
  const setMode = useWorldStore((state) => state.setMode)
  const webgl = useSyncExternalStore(noop, supportsWebGL, () => false)
  const reduceMotion = useReducedMotion()
  // The island needs WebGL 2 and motion; everyone else gets the plain page.
  const canExplore = webgl && !reduceMotion

  if (canExplore && mode === "world") return <ExploreView />
  const toIsland = () => {
    scrollTo({ top: 0, behavior: "instant" })
    history.replaceState(null, "", location.pathname + location.search)
    setMode("world")
  }
  return <ReadingPage onIsland={canExplore ? toIsland : undefined} />
}

export default App
