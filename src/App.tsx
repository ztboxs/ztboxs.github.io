import { useReducedMotion } from "motion/react"
import { lazy, Suspense, useEffect, useSyncExternalStore } from "react"

import { ExploreView } from "@/components/explore/explore-view"
import { Cover } from "@/components/explore/cover"
import { ReadingPage } from "@/components/reading/reading-page"
import { FallbackBoundary } from "@/components/site/fallback-boundary"
import { gameInAddress, useWorldStore } from "@/stores/world-store"

// Brings in three.js, which the reading page has no use for.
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
export function App() {
  const mode = useWorldStore((state) => state.mode)
  const playing = useWorldStore((state) => state.playing)
  const setMode = useWorldStore((state) => state.setMode)
  const webgl = useSyncExternalStore(noop, supportsWebGL, () => false)
  const reduceMotion = useReducedMotion()
  // The island needs WebGL 2, a mouse and motion; everyone else gets the
  // plain page.
  const canExplore = webgl && !reduceMotion && !touchOnly

  // Going back or forward in the browser. The game leaves the light and the
  // weather behind on the island, so the page starts afresh.
  useEffect(() => {
    const move = () => {
      if (gameInAddress() !== playing) location.reload()
    }
    window.addEventListener("popstate", move)
    return () => window.removeEventListener("popstate", move)
  }, [playing])

  if (canExplore && mode === "world")
    return playing ? (
      <FallbackBoundary onError={() => setMode("read")}>
        <Suspense fallback={<Cover />}>
          <GameView />
        </Suspense>
      </FallbackBoundary>
    ) : (
      <ExploreView />
    )
  const toIsland = () => {
    scrollTo({ top: 0, behavior: "instant" })
    history.replaceState(null, "", location.pathname + location.search)
    setMode("world")
  }
  return <ReadingPage onIsland={canExplore ? toIsland : undefined} />
}

export default App
