import { useReducedMotion } from "motion/react"
import { useSyncExternalStore } from "react"

import { ExploreView } from "@/components/explore/explore-view"
import { GameView } from "@/components/game/game-view"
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
    return game ? <GameView /> : <ExploreView />
  const toIsland = () => {
    scrollTo({ top: 0, behavior: "instant" })
    history.replaceState(null, "", location.pathname + location.search)
    setMode("world")
  }
  return <ReadingPage onIsland={canExplore ? toIsland : undefined} />
}

export default App
