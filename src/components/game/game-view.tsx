import { AnimatePresence, motion } from "motion/react"
import { lazy, Suspense, useEffect, useState } from "react"

import { Loading } from "@/components/explore/loading"
import { FallbackBoundary } from "@/components/site/fallback-boundary"
import { useWorldStore } from "@/stores/world-store"

const GameScene = lazy(() => import("./game-scene"))

const plaque =
  "pointer-events-auto cursor-pointer rounded-[3px] bg-ground px-4 leading-11 transition-colors hover:text-strong"

// The island as a game. So far it can only be walked, and only from the
// address with ?game in it.
export function GameView() {
  const setMode = useWorldStore((state) => state.setMode)
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#d4e9f3] select-none">
      <FallbackBoundary onError={() => setMode("read")}>
        <Suspense fallback={null}>
          <GameScene />
        </Suspense>
      </FallbackBoundary>
      <Loading />
      <header
        data-tone="room"
        className="pointer-events-none absolute inset-x-0 top-0 z-31 flex justify-between gap-3 p-5 text-[15px]"
      >
        <a href="/" className={plaque}>
          离开
        </a>
        <button
          type="button"
          onClick={() => setMode("read")}
          className={plaque}
        >
          阅读模式
        </button>
      </header>
      <Controls />
    </div>
  )
}

// How to walk, until the visitor has clearly got the hang of it.
function Controls() {
  const [shown, setShown] = useState(true)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const start = () => (timer ??= setTimeout(() => setShown(false), 7000))
    window.addEventListener("keydown", start)
    window.addEventListener("pointerdown", start)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("keydown", start)
      window.removeEventListener("pointerdown", start)
    }
  }, [])
  return (
    <AnimatePresence>
      {shown && (
        <motion.p
          data-tone="room"
          className="pointer-events-none absolute inset-x-0 bottom-8 z-20 mx-auto w-fit max-w-[90vw] rounded-[3px] bg-ground px-5 py-2 text-center leading-7"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ delay: 0.4 }}
        >
          按 W A S D 走路，按住 Shift
          跑，拖动鼠标看四周，往上拖就能抬头。点一下地面，也会走过去。
        </motion.p>
      )}
    </AnimatePresence>
  )
}
