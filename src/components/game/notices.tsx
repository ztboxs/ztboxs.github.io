import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { AnimatePresence, motion } from "motion/react"
import { type ReactNode, useRef, useState } from "react"

import { Dialog, DialogPortal } from "@/components/ui/dialog"
import {
  chapters,
  elsewhere,
  goals,
  preface,
  recap,
  title,
  unkept,
} from "@/content/story"
import { game, useGameStore } from "@/stores/game-store"

import { bigButton, quietButton } from "./buttons"

// What is said about the game rather than in it.

// Over everything, with one button to go on. Nothing behind it can be reached,
// and only the button closes it.
function Notice({
  open,
  children,
  button,
  onGo,
}: {
  open: boolean
  children: ReactNode
  button: string
  onGo: () => void
}) {
  const go = useRef<HTMLButtonElement>(null)
  return (
    <Dialog open={open}>
      <DialogPortal>
        <DialogPrimitive.Popup
          initialFocus={go}
          data-tone="room"
          aria-label={title}
          className="fixed inset-0 z-60 grid place-content-center bg-ground px-6 transition-opacity duration-600 outline-none data-ending-style:opacity-0"
        >
          <div className="max-w-[27em] text-[clamp(18px,1.5vw,22px)] leading-[1.95]">
            {children}
            <button
              ref={go}
              type="button"
              onClick={onGo}
              className={`${bigButton} mt-[1.6em]`}
            >
              {button}
            </button>
          </div>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  )
}

// Before the story starts, once: what is made up in it and what isn't.
export function Preface() {
  const told = useGameStore((state) => state.told)
  const kept = useGameStore((state) => state.kept)
  const lines = kept ? preface.text : [...preface.text, unkept]
  return (
    <Notice
      open={!told}
      button={preface.start}
      onGo={() => game.set({ told: true, warned: !kept })}
    >
      {lines.map((line) => (
        <p key={line} className="not-first:mt-[0.8em]">
          {line}
        </p>
      ))}
    </Notice>
  )
}

// The same game is being played in another window.
export function Elsewhere() {
  const away = useGameStore((state) => state.away)
  return (
    <Notice open={away} button={elsewhere.here} onGo={() => location.reload()}>
      <p>{elsewhere.text}</p>
    </Notice>
  )
}

// Saving has stopped working while the story was already going.
export function Unkept() {
  const shown = useGameStore(
    (state) => state.told && !state.kept && !state.warned
  )
  if (!shown) return null
  return (
    <aside
      data-tone="room"
      role="alert"
      className="absolute top-20 right-5 z-20 max-w-[23em] rounded-[3px] bg-ground px-5 pt-4 pb-2"
    >
      <p>{unkept}</p>
      <button
        type="button"
        onClick={() => game.set({ warned: true })}
        className={quietButton}
      >
        {recap.close}
      </button>
    </aside>
  )
}

const LONG = 30 * 60 * 1000

// Back after a while: where the story was, and what comes next.
export function Recap() {
  const [last, setLast] = useState(() => {
    const { when, step, told } = game.get()
    if (!told || !when || Date.now() - when < LONG) return null
    const notes = chapters.flatMap((chapter) => Object.entries(chapter.notes))
    return notes.find(([at]) => at === step)?.[1] ?? null
  })
  const step = useGameStore((state) => state.step)
  // A chapter that has just ended says all this itself.
  const hidden = useGameStore((state) => state.busy || state.ended)
  return (
    <AnimatePresence>
      {last && !hidden && (
        <motion.aside
          data-tone="room"
          className="absolute top-36 left-5 z-20 max-w-[23em] rounded-[3px] bg-ground px-5 pt-4 pb-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <p className="text-[15px] text-soft">{recap.last}</p>
          <p>{last}</p>
          <p className="mt-2 text-[15px] text-soft">{recap.next}</p>
          <p>{goals[step]}</p>
          <button
            type="button"
            onClick={() => setLast(null)}
            className={quietButton}
          >
            {recap.close}
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
