import { AnimatePresence, motion } from "motion/react"
import { type ReactNode, useEffect, useRef } from "react"

import {
  bagWords,
  cooking as cookingWords,
  ending,
  goals,
  type Line,
  parts,
  prompts,
  type Skill,
  skills,
  speakers,
  tuning as tuningWords,
  watching as watchingWords,
} from "@/content/story"
import { BAG_SIZE, game, useGameStore } from "@/stores/game-store"

import {
  act,
  lookThere,
  notice,
  putBack,
  toggleSkill,
  tryTuning,
  turnFish,
} from "./chapters"
import { plaque } from "./plaque"
import { advance, choose } from "./script"
import { stage } from "./stage"

// Everything the game says and asks, laid straight over the picture. Only the
// foot of the screen darkens, so the words can be read in any light.
export function Words() {
  useKeys()
  return (
    <div data-tone="room" className="pointer-events-none absolute inset-0 z-20">
      <Goal />
      <Scene />
      <Prompt />
      <Bag />
      <Ending />
      <Curtain />
    </div>
  )
}

const bigButton =
  "pointer-events-auto cursor-pointer rounded-[3px] bg-strong px-5 text-[17px] leading-11 font-semibold text-on-strong transition-[filter] hover:brightness-110"
const quietButton =
  "pointer-events-auto cursor-pointer text-[17px] leading-11 font-semibold text-ink transition-colors hover:text-strong"

function Key({ children }: { children: string }) {
  return <kbd className="mr-[0.6em] font-sans opacity-75">{children}</kbd>
}

const lean = (on: boolean) => {
  stage.pan.lean = on && game.get().cooking !== null
}

function useKeys() {
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const { book, options, line, near, busy, ...now } = game.get()
      if (book || event.metaKey || event.ctrlKey || event.altKey) return
      const { code } = event
      if (code === "Tab") {
        event.preventDefault()
        if (!now.cooking && !now.watching && !now.curtain && !event.repeat)
          game.set({ book: true })
        return
      }
      if (now.cooking && code === "Space") {
        event.preventDefault()
        lean(true)
        return
      }
      if (options) {
        const buttons = [
          ...document.querySelectorAll<HTMLButtonElement>("[data-option]"),
        ]
        const at = buttons.findIndex((b) => b === document.activeElement)
        const by = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[code]
        if (by) {
          event.preventDefault()
          buttons[(at + by + buttons.length) % buttons.length]?.focus()
        } else if (code === "KeyE" && !event.repeat) choose(Math.max(0, at))
        else if (/^Digit[1-9]$/.test(code)) choose(Number(code[5]) - 1)
        return
      }
      if (event.repeat) return
      if (code === "KeyQ") return lookThere()
      const go = code === "KeyE" || code === "Space" || code === "Enter"
      if (!go) return
      // Enter and space already press whichever button has the focus.
      if (code !== "KeyE" && event.target instanceof HTMLButtonElement) return
      event.preventDefault()
      if (now.watching) notice()
      else if (now.cooking) turnFish()
      else if (now.tuning) return
      else if (line) advance()
      else if (near && !busy && !now.ended) act(near.id)
    }
    const up = (event: KeyboardEvent) => {
      if (event.code === "Space") lean(false)
    }
    const drop = () => lean(false)
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    window.addEventListener("blur", drop)
    window.addEventListener("pointerup", drop)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", drop)
      window.removeEventListener("pointerup", drop)
    }
  }, [])
}

// What to do now. Pressing it turns the view that way.
function Goal() {
  const step = useGameStore((state) => state.step)
  const hidden = useGameStore((state) => state.busy || state.ended)
  if (hidden) return null
  return (
    <button
      type="button"
      onClick={lookThere}
      title={prompts.goal}
      className={`${plaque} absolute top-5 left-1/2 -translate-x-1/2 text-[15px] whitespace-nowrap max-lg:top-18`}
    >
      {goals[step]}
      <span className="ml-[1em] text-soft">
        <Key>Q</Key>
        {prompts.goal}
      </span>
    </button>
  )
}

function Prompt() {
  const near = useGameStore((state) => state.near)
  const hidden = useGameStore((state) => state.busy || state.ended)
  if (!near || hidden) return null
  return (
    <div className="absolute inset-x-0 bottom-[16vh] text-center">
      <button
        type="button"
        className={`${plaque} text-[17px]`}
        onClick={(event) => {
          event.currentTarget.blur()
          act(near.id)
        }}
      >
        <Key>E</Key>
        {near.label}
      </button>
    </div>
  )
}

function Foot({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ground via-ground/80 to-transparent px-6 pt-28 pb-[clamp(28px,6vh,64px)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="mx-auto min-h-[4.8em] max-w-[36em] text-[clamp(18px,1.5vw,22px)]">
        {children}
      </div>
    </motion.div>
  )
}

function Said({ line }: { line: Line }) {
  return (
    <motion.p
      key={line.text}
      aria-live="polite"
      className="leading-[1.75]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {line.who && (
        <span className="block font-display text-[0.86em] text-strong">
          {speakers[line.who]}
        </span>
      )}
      {line.text}
    </motion.p>
  )
}

// The one thing being said or asked at the foot of the screen.
function Scene() {
  const line = useGameStore((state) => state.line)
  const options = useGameStore((state) => state.options)
  const watching = useGameStore((state) => state.watching)
  const cooking = useGameStore((state) => state.cooking)
  const tuning = useGameStore((state) => state.tuning)
  const shown = line || options || cooking || tuning
  return (
    <AnimatePresence>
      {shown && (
        <Foot key="foot">
          {cooking ? (
            <Cooking {...cooking} />
          ) : tuning ? (
            <Tuning tuning={tuning} />
          ) : (
            <>
              {line && <Said line={line} />}
              {watching && <Watching {...watching} />}
              {options && <Options options={options} />}
              {line && !options && !watching && (
                <button
                  type="button"
                  onClick={advance}
                  className="pointer-events-auto mt-1 cursor-pointer text-[15px] leading-9 text-soft hover:text-ink"
                >
                  <Key>E</Key>
                  {prompts.next}
                </button>
              )}
            </>
          )}
        </Foot>
      )}
    </AnimatePresence>
  )
}

function Options({ options }: { options: string[] }) {
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    list.current?.querySelector("button")?.focus({ preventScroll: true })
  }, [options])
  return (
    <ul ref={list} className="mt-1">
      {options.map((option, i) => (
        <li key={option}>
          <button
            type="button"
            data-option
            onClick={() => choose(i)}
            className="group pointer-events-auto cursor-pointer text-left leading-[2] text-soft outline-none hover:text-strong focus:text-strong"
          >
            <span className="mr-[0.7em] font-display opacity-75">{i + 1}</span>
            {option}
          </button>
        </li>
      ))}
    </ul>
  )
}

function Watching({ found, note }: { found: string[]; note: string | null }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-6 text-[17px]">
      <button type="button" onClick={notice} className={bigButton}>
        <Key>E</Key>
        {prompts.note}
      </button>
      <span aria-live="polite" className={note ? "text-strong" : "text-soft"}>
        {note ??
          (found.length
            ? watchingWords.left(3 - found.length)
            : watchingWords.hint)}
      </span>
    </div>
  )
}

function Cooking({
  side,
  said,
}: {
  side: number
  said: { text: string; mine: boolean } | null
}) {
  return (
    <>
      <div className="min-h-[3.6em]">
        <Said
          line={
            said
              ? { who: said.mine ? undefined : "ashi", text: said.text }
              : { text: side ? cookingWords.sides[1] : cookingWords.hint }
          }
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-8 gap-y-2">
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.blur()
            turnFish()
          }}
          className={bigButton}
        >
          <Key>E</Key>
          {side ? cookingWords.serve : cookingWords.flip}
        </button>
        <button
          type="button"
          onPointerDown={() => lean(true)}
          className={quietButton}
        >
          <Key>空格</Key>
          {cookingWords.lean}
        </button>
        <span className="ml-auto text-[15px] text-soft">
          {cookingWords.sides[side]}
        </span>
      </div>
    </>
  )
}

function Tuning({ tuning }: { tuning: Record<Skill, boolean> }) {
  return (
    <>
      <p className="leading-[1.75]">{tuningWords.ask}</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-9 gap-y-2">
        {(Object.keys(skills) as Skill[]).map((skill) => (
          <button
            key={skill}
            type="button"
            aria-pressed={tuning[skill]}
            onClick={() => toggleSkill(skill)}
            className="pointer-events-auto cursor-pointer text-left leading-[1.5] text-soft transition-colors hover:text-ink aria-pressed:text-strong"
          >
            {skills[skill]}
            <span className="block text-[14px]">
              {tuning[skill] ? tuningWords.on : tuningWords.off}
            </span>
          </button>
        ))}
        <button
          type="button"
          onClick={tryTuning}
          className={`${bigButton} ml-auto`}
        >
          {tuningWords.try}
        </button>
      </div>
    </>
  )
}

// Three places, and a way to change one's mind.
function Bag() {
  const step = useGameStore((state) => state.step)
  const bag = useGameStore((state) => state.bag)
  const busy = useGameStore((state) => state.busy)
  if (step !== "parts" || busy) return null
  return (
    <div className="absolute bottom-6 left-5 rounded-[3px] bg-ground px-4 py-3 text-[15px] leading-8">
      <p className="text-soft">{bagWords.name}</p>
      <ul>
        {Array.from({ length: BAG_SIZE }, (_, i) => bag[i]).map((id, i) => (
          <li key={id ?? i}>
            {id ? (
              <button
                type="button"
                onClick={() => putBack(id)}
                className="group pointer-events-auto cursor-pointer hover:text-strong"
              >
                {parts[id].name}
                <span className="ml-[0.8em] text-[13px] text-soft opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {bagWords.back}
                </span>
              </button>
            ) : (
              <span className="text-soft opacity-60">{bagWords.empty}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Ending() {
  const ended = useGameStore((state) => state.ended && !state.busy)
  return (
    <AnimatePresence>
      {ended && (
        <Foot key="ending">
          <h2 className="font-display text-[clamp(30px,3.6vw,52px)] leading-[1.3]">
            {ending.title}
          </h2>
          <p className="mt-2 text-soft">{ending.text}</p>
          <div className="mt-4 flex items-center gap-8">
            <button
              type="button"
              className={bigButton}
              onClick={() => game.set({ ended: false, book: true })}
            >
              {ending.book}
            </button>
            <button
              type="button"
              className={quietButton}
              onClick={() => game.set({ ended: false })}
            >
              {ending.walk}
            </button>
          </div>
        </Foot>
      )}
    </AnimatePresence>
  )
}

function Curtain() {
  const curtain = useGameStore((state) => state.curtain)
  return (
    <AnimatePresence>
      {curtain && (
        <motion.div
          className="absolute inset-0 grid place-content-center gap-3 bg-ground text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
        >
          <p className="font-display text-[clamp(38px,5vw,72px)] leading-[1.2]">
            {curtain.title}
          </p>
          <p className="text-soft">{curtain.text}</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
