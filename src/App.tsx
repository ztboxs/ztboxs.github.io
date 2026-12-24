import { useReducedMotion } from "motion/react"
import { lazy, Suspense, useSyncExternalStore } from "react"

import { ReadingPage } from "@/components/reading/reading-page"
import { useWorldStore } from "@/stores/world-store"

// Both bring in three.js, which the reading page has no use for.
const ExploreView = lazy(() =>
  import("@/components/explore/explore-view").then((m) => ({
    default: m.ExploreView,
  }))
)
const GameView = lazy(() =>
  import("@/components/game/game-view").then((m) => ({ default: m.GameView }))
)

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(canvas.getContext("webgl2"))
  } catch {
    return false
  }
}

const noop = () => () => {}

// Phones and tablets: no mouse, no keyboard, and too much to download.
const touchOnly = matchMedia("(hover: none) and (pointer: coarse)").matches
// The game is only for those who know the address, for now.
const game = new URLSearchParams(location.search).has("game")

export function App() {
  const mode = useWorldStore((state) => state.mode)
  const setMode = useWorldStore((state) => state.setMode)
  const webgl = useSyncExternalStore(noop, supportsWebGL, () => false)
  const reduceMotion = useReducedMotion()
  // The island needs WebGL 2, a mouse and motion; everyone else gets the
  // plain page.
  const canExplore = webgl && !reduceMotion && !touchOnly

  if (canExplore && mode === "world")
    return (
      <Suspense fallback={null}>
        {game ? <GameView /> : <ExploreView />}
      </Suspense>
    )
  const toIsland = () => {
    scrollTo({ top: 0, behavior: "instant" })
    history.replaceState(null, "", location.pathname + location.search)
    setMode("world")
  }
  return <ReadingPage onIsland={canExplore ? toIsland : undefined} />
}

export default App
