import { AnimatePresence, motion } from "motion/react"
import { lazy, Suspense, useCallback, useEffect, useState } from "react"

import { Loading } from "@/components/explore/loading"
import { FallbackBoundary } from "@/components/site/fallback-boundary"
import { LanguageLink } from "@/components/site/language-link"
import { book, chapters, controls, picker } from "@/content/story"
import { sound } from "@/content/story-later"
import { tally } from "@/content/tally"
import { ui } from "@/content/ui"
import { count } from "@/lib/tally"
import { game, reached, useGameStore } from "@/stores/game-store"
import { useWorldStore } from "@/stores/world-store"

import { ChapterList } from "./chapter-list"
import { Elsewhere, Preface, Recap, Unkept } from "./notices"
import { Notebook } from "./notebook"
import { plaque } from "./plaque"
import { Words } from "./words"

const GameScene = lazy(() => import("./game-scene"))

// The island as a game.
export function GameView() {
  const setMode = useWorldStore((state) => state.setMode)
  const giveUp = useWorldStore((state) => state.giveUp)
  // Until the scene is there, nothing has begun to load.
  const [here, setHere] = useState(false)
  useProgress()
  const arrived = useCallback(() => setHere(true), [])
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#d4e9f3] select-none">
      <FallbackBoundary onError={giveUp}>
        <Suspense fallback={null}>
          <GameScene onHere={arrived} />
        </Suspense>
      </FallbackBoundary>
      <div className="pointer-events-none absolute inset-0 z-30">
        <Loading waiting={!here} />
      </div>
      <header
        data-tone="room"
        className="pointer-events-none absolute inset-x-0 top-0 z-31 flex justify-between gap-3 p-5 text-[15px]"
      >
        <div className="flex gap-3">
          <a href={import.meta.env.BASE_URL} className={plaque}>
            {ui.leave}
          </a>
          <LanguageLink className={plaque} />
        </div>
        <div className="flex gap-3">
          <SoundButton />
          <button
            type="button"
            onClick={() => game.set({ picking: true })}
            className={plaque}
          >
            {picker.open}
          </button>
          <BookButton />
          <button
            type="button"
            onClick={() => setMode("read")}
            className={plaque}
          >
            {ui.read}
          </button>
        </div>
      </header>
      <Controls />
      <Words />
      <Notebook />
      <ChapterList />
      <Recap />
      <Unkept />
      <Preface />
      <Elsewhere />
    </div>
  )
}

// How far visitors get, once they have read the word beforehand.
function useProgress() {
  const step = useGameStore((state) => state.step)
  const told = useGameStore((state) => state.told)
  useEffect(() => {
    count(tally.game)
    if (!told) return
    const chapter = chapters.findLast(({ from }) => reached(from, step))
    if (chapter) count(tally.chapter(chapter.id))
    if (step === "free") count(tally.ending)
  }, [step, told])
}

function SoundButton() {
  const on = useGameStore((state) => state.sound)
  const voice = useGameStore((state) => state.voice)
  return (
    <button
      type="button"
      onClick={(event) => {
        event.currentTarget.blur()
        game.set({ sound: !on || voice, voice: !on || !voice })
      }}
      className={plaque}
    >
      {!on ? sound.off : voice ? sound.on : sound.voiceless}
    </button>
  )
}

function BookButton() {
  // Not in the middle of something that needs both hands.
  const busy = useGameStore(
    (state) => !!(state.cooking || state.watching || state.play)
  )
  if (busy) return null
  return (
    <button
      type="button"
      onClick={() => game.set({ book: true })}
      className={plaque}
    >
      {book.open}
      <kbd className="ml-[0.7em] font-sans text-soft">J</kbd>
    </button>
  )
}

// How to walk, until the visitor has clearly got the hang of it.
function Controls() {
  const [shown, setShown] = useState(true)
  const busy = useGameStore(
    (state) => state.busy || state.ended || state.step === "parts"
  )
  useEffect(() => {
    if (busy) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const start = () => (timer ??= setTimeout(() => setShown(false), 7000))
    window.addEventListener("keydown", start)
    window.addEventListener("pointerdown", start)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("keydown", start)
      window.removeEventListener("pointerdown", start)
    }
  }, [busy])
  // The same strip of screen is used for what is said in passing.
  const taken = useGameStore(
    (state) =>
      state.busy ||
      state.driving ||
      state.ended ||
      Boolean(state.sitting || state.murmur)
  )
  return (
    <AnimatePresence>
      {shown && !taken && (
        <motion.p
          data-tone="room"
          className="pointer-events-none absolute inset-x-0 bottom-8 z-20 mx-auto w-fit max-w-[90vw] rounded-[3px] bg-ground px-5 py-2 text-center leading-7"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ delay: 0.4 }}
        >
          {controls}
        </motion.p>
      )}
    </AnimatePresence>
  )
}
