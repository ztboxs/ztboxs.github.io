import { lazy, Suspense, useEffect } from "react"

import { ExploreView } from "@/components/explore/explore-view"
import { Cover } from "@/components/explore/cover"
import { ReadingPage } from "@/components/reading/reading-page"
import { FallbackBoundary } from "@/components/site/fallback-boundary"
import { tally } from "@/content/tally"
import { ui } from "@/content/ui"
import { count } from "@/lib/tally"
import { gameInAddress, useWorldStore } from "@/stores/world-store"

// Brings in three.js, which the reading page has no use for.
const GameView = lazy(() =>
  import("@/components/game/game-view").then((m) => ({ default: m.GameView }))
)

// Phones and tablets: no keyboard, and too much to download. A computer with a
// touch screen isn't one of them, whatever it says about its pointer, and an
// iPad calls itself a Mac.
const { userAgent, maxTouchPoints } = navigator
const handheld =
  !/Windows/.test(userAgent) &&
  (/Android|iPhone|iPad|iPod|Mobile|Tablet/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && maxTouchPoints > 1) ||
    matchMedia("(hover: none) and (pointer: coarse)").matches)

// Asked once: every answer takes one of the few contexts a page may have.
const webgl =
  !handheld && Boolean(document.createElement("canvas").getContext("webgl2"))

export function App() {
  const mode = useWorldStore((state) => state.mode)
  const playing = useWorldStore((state) => state.playing)
  const setMode = useWorldStore((state) => state.setMode)
  const broken = useWorldStore((state) => state.broken)
  const giveUp = useWorldStore((state) => state.giveUp)

  // Going back or forward in the browser. The game leaves the light and the
  // weather behind on the island, so the page starts afresh.
  useEffect(() => {
    const move = () => {
      if (gameInAddress() !== playing) location.reload()
    }
    window.addEventListener("popstate", move)
    return () => window.removeEventListener("popstate", move)
  }, [playing])

  useEffect(() => {
    if (!handheld && !webgl) count(tally.noIsland)
    else if (broken) count(tally.brokenIsland)
  }, [broken])

  if (webgl && mode === "world")
    return playing ? (
      <FallbackBoundary onError={giveUp}>
        <Suspense fallback={<Cover />}>
          <GameView />
        </Suspense>
      </FallbackBoundary>
    ) : (
      <ExploreView />
    )
  const toIsland = () => {
    scrollTo({ top: 0, behavior: "instant" })
    history.replaceState(null, "", location.pathname)
    setMode("world")
  }
  // On a computer nobody should have to guess where the game has gone.
  const missing = handheld
    ? undefined
    : !webgl
      ? ui.noIsland
      : broken
        ? ui.brokenIsland
        : undefined
  return (
    <ReadingPage onIsland={webgl ? toIsland : undefined} missing={missing} />
  )
}

export default App
