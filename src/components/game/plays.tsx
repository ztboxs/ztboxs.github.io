import { Slider } from "@base-ui/react/slider"
import { useEffect, useRef, useState } from "react"

import {
  bar,
  doneWords,
  pace,
  stars,
  tagWords,
  words,
} from "@/content/story-later"
import { cn } from "@/lib/utils"
import { game, type Play, useGameStore } from "@/stores/game-store"

import { leaveBar, type Pour } from "./asides"
import { bigButton, Key, quietButton } from "./buttons"
import { aimStars, joinForMe, joinStar, together } from "./later"
import { press } from "./scenes"

// What the visitor does with their hands in the later chapters, laid over the
// foot of the screen like everything that is said.

type Of<K extends Play["kind"]> = Extract<Play, { kind: K }>

const set = (change: Partial<Play>) =>
  game.set(({ play }) => ({ play: play && ({ ...play, ...change } as Play) }))

export function PlayArea({ play }: { play: Play }) {
  switch (play.kind) {
    case "spot":
      return <Spot {...play} />
    case "pace":
      return <Pace {...play} />
    case "words":
      return <Words {...play} />
    case "mix":
      return <Mix {...play} />
    case "stars":
      return null
  }
}

function Spot({ button, hint, note, left, count, total }: Of<"spot">) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-6 text-[17px]">
      <button
        type="button"
        onClick={(event) => {
          event.currentTarget.blur()
          press()
        }}
        className={bigButton}
      >
        <Key>E</Key>
        {button}
      </button>
      <span aria-live="polite" className={note ? "text-strong" : "text-soft"}>
        {note ?? (count ? left(total - count) : hint)}
      </span>
    </div>
  )
}

// A line with a round handle; arrow keys work as well as the mouse.
function Dial({
  name,
  value,
  most,
  first = false,
  onChange,
}: {
  name: string
  value: number
  most: number
  first?: boolean
  onChange: (value: number) => void
}) {
  const thumb = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (first) thumb.current?.focus({ preventScroll: true })
  }, [first])
  return (
    <Slider.Root
      value={value}
      min={0}
      max={most}
      onValueChange={(next) => onChange(next as number)}
      className="pointer-events-auto grow"
    >
      <Slider.Control className="flex h-11 cursor-pointer touch-none items-center">
        <Slider.Track className="h-[3px] w-full bg-ink/30">
          <Slider.Indicator className="bg-strong" />
          <Slider.Thumb
            aria-label={name}
            inputRef={thumb}
            className="size-6 rounded-full bg-strong outline-offset-4 has-focus-visible:outline-2 has-focus-visible:outline-strong"
          />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  )
}

function Pace({ value }: Of<"pace">) {
  return (
    <>
      <p className="leading-[1.75]">{pace.ask}</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="text-soft">{pace.low}</span>
        <Dial
          name={pace.ask}
          value={value}
          most={4}
          first
          onChange={(value) => set({ value })}
        />
        <span className="ml-1 text-soft">{pace.high}</span>
        <button type="button" onClick={press} className={`${bigButton} ml-3`}>
          <Key>E</Key>
          {pace.try}
        </button>
      </div>
    </>
  )
}

const pickWord = (picked: string[], word: string) =>
  set({
    picked: picked.includes(word)
      ? picked.filter((one) => one !== word)
      : [...picked.slice(-1), word],
  })

function Words({ picked }: Of<"words">) {
  const count = picked.length === 2 ? together(picked) : 0
  const said =
    picked.length < 2 ? words.ask : count ? words.count(count) : words.none
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    list.current?.querySelector("button")?.focus({ preventScroll: true })
  }, [])
  return (
    <>
      <ul
        ref={list}
        className="grid w-max max-w-full grid-cols-2 gap-x-9 sm:grid-cols-4 [html:lang(en)_&]:grid-cols-2"
      >
        {tagWords.map((tag, i) => (
          <li
            key={i}
            className={cn(
              "whitespace-nowrap",
              picked.length === 2 && picked.every((word) => tag.includes(word))
                ? "text-ink"
                : "text-soft"
            )}
          >
            {tag.map((word) => (
              <button
                key={word}
                type="button"
                aria-pressed={picked.includes(word)}
                onClick={() => pickWord(picked, word)}
                className="pointer-events-auto mr-[0.7em] cursor-pointer leading-[2.1] hover:text-ink aria-pressed:font-semibold aria-pressed:text-strong"
              >
                {word}
              </button>
            ))}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex min-h-11 flex-wrap items-center gap-x-8 gap-y-2">
        <p aria-live="polite">{said}</p>
        {count > 0 && (
          <button
            type="button"
            onClick={press}
            className={`${bigButton} ml-auto`}
          >
            {doneWords.words}
          </button>
        )}
      </div>
    </>
  )
}

function Mix({ notes, ...pours }: Of<"mix">) {
  return (
    <>
      {notes.length > 0 && (
        <ul className="mb-3 text-[15px] leading-[1.8] text-soft">
          {notes.slice(-3).map((note, i) => (
            <li key={i}>{note}</li>
          ))}
        </ul>
      )}
      <p className="leading-[1.75]">{bar.ask}</p>
      <div className="mt-1 grid gap-x-10 sm:grid-cols-3">
        {(Object.keys(bar.parts) as Pour[]).map((id, i) => (
          <div key={id} className="flex items-center gap-4">
            <span className="whitespace-nowrap">
              {bar.parts[id]} {pours[id]}
            </span>
            <Dial
              name={bar.parts[id]}
              value={pours[id]}
              most={4}
              first={i === 0}
              onChange={(value) => set({ [id]: value })}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-8">
        <button type="button" onClick={press} className={bigButton}>
          <Key>E</Key>
          {bar.try}
        </button>
        <button type="button" onClick={leaveBar} className={quietButton}>
          {bar.leave}
        </button>
      </div>
    </>
  )
}

// --- Through the telescope. ----------------------------------------------------------

// In the order they rose. The last two stand close together.
const SKY = [
  { x: -58, y: 34 },
  { x: -30, y: -8 },
  { x: 8, y: 14 },
  { x: 44, y: -20 },
  { x: 57, y: -33 },
]
// The log's pages lie in no order at all.
const SHUFFLED = [3, 0, 4, 2, 1]
const FAINT = Array.from({ length: 70 }, (_, i) => ({
  x: ((i * 73) % 400) - 200,
  y: ((i * 137) % 400) - 200,
  r: 0.35 + ((i * 31) % 10) / 16,
}))
const START = { x: 96, y: -78 }

export function Eyepiece() {
  const play = useGameStore((state) => state.play)
  if (play?.kind !== "stars") return null
  return <Stars {...play} />
}

function Stars({ aimed, joined, note, stuck }: Of<"stars">) {
  const [off, setOff] = useState(aimed ? { x: 0, y: 0 } : START)
  const held = useRef(new Set<string>())
  const drag = useRef<{ x: number; y: number } | null>(null)
  const disc = useRef<SVGSVGElement>(null)
  const [lit, setLit] = useState<number | null>(null)
  const pages = useRef<HTMLUListElement>(null)
  useEffect(() => {
    if (aimed)
      pages.current?.querySelector("button")?.focus({ preventScroll: true })
  }, [aimed])

  useEffect(() => {
    if (aimed) return
    const keys: Record<string, [number, number]> = {
      ArrowLeft: [1, 0],
      KeyA: [1, 0],
      ArrowRight: [-1, 0],
      KeyD: [-1, 0],
      ArrowUp: [0, 1],
      KeyW: [0, 1],
      ArrowDown: [0, -1],
      KeyS: [0, -1],
    }
    const now = held.current
    const down = ({ code }: KeyboardEvent) =>
      void (code in keys && now.add(code))
    const up = ({ code }: KeyboardEvent) => void now.delete(code)
    const clear = () => now.clear()
    let last = performance.now()
    let frame = requestAnimationFrame(function turn(time) {
      const by = Math.min(50, time - last) * 0.06
      last = time
      if (now.size)
        setOff((from) => {
          let { x, y } = from
          for (const code of now) {
            x += keys[code][0] * by
            y += keys[code][1] * by
          }
          return within({ x, y })
        })
      frame = requestAnimationFrame(turn)
    })
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    window.addEventListener("blur", clear)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", clear)
      now.clear()
    }
  }, [aimed])
  // Close enough, and it settles by itself.
  useEffect(() => {
    if (aimed || Math.hypot(off.x, off.y) > 9) return
    aimStars()
  }, [aimed, off])

  const at = aimed ? { x: 0, y: 0 } : off
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-x-[5vw] gap-y-4 bg-ground/88 px-6 pt-16 pb-6 lg:flex-row">
      <svg
        ref={disc}
        viewBox="-100 -100 200 200"
        className="pointer-events-auto max-h-[78vh] w-[min(78vh,46vw)] min-w-[280px] cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(event) => {
          if (aimed) return
          drag.current = { x: event.clientX, y: event.clientY }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          const from = drag.current
          if (!from || aimed || !disc.current) return
          const by = 200 / disc.current.clientWidth
          const x = (event.clientX - from.x) * by
          const y = (event.clientY - from.y) * by
          drag.current = { x: event.clientX, y: event.clientY }
          setOff((now) => within({ x: now.x + x, y: now.y + y }))
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <defs>
          <radialGradient id="eyepiece">
            <stop offset="0" stopColor="#24335f" />
            <stop offset="0.8" stopColor="#141c3c" />
            <stop offset="1" stopColor="#090d1e" />
          </radialGradient>
          <clipPath id="eyepiece-edge">
            <circle r="96" />
          </clipPath>
        </defs>
        <circle r="96" fill="url(#eyepiece)" />
        <g clipPath="url(#eyepiece-edge)">
          <g
            style={{
              transform: `translate(${at.x}px, ${at.y}px)`,
              transition: aimed ? "transform 0.6s ease-out" : undefined,
            }}
          >
            {FAINT.map(({ x, y, r }, i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={r}
                fill="#dfe6ff"
                opacity="0.45"
              />
            ))}
            {joined.slice(1).map((i) => (
              <line
                key={i}
                x1={SKY[i - 1].x}
                y1={SKY[i - 1].y}
                x2={SKY[i].x}
                y2={SKY[i].y}
                stroke="#ffd98f"
                strokeWidth="0.9"
              />
            ))}
            {SKY.map(({ x, y }, i) => {
              const on = joined.includes(i)
              return (
                <g
                  key={i}
                  transform={`translate(${x} ${y})`}
                  className={aimed ? "cursor-pointer" : undefined}
                  onClick={() => aimed && joinStar(i)}
                  onPointerEnter={() => setLit(i)}
                  onPointerLeave={() => setLit(null)}
                >
                  <circle r="8" fill="transparent" />
                  {(lit === i || on) && (
                    <circle r={on ? 5 : 6} fill="#ffd98f" opacity="0.25" />
                  )}
                  <circle r={on ? 2.9 : 2.4} fill={on ? "#ffd98f" : "#fff"} />
                </g>
              )
            })}
          </g>
          {!aimed && (
            <circle
              r="34"
              fill="none"
              stroke="#ffd98f"
              strokeWidth="0.6"
              opacity="0.7"
            />
          )}
        </g>
        <circle r="96" fill="none" stroke="#7a5c33" strokeWidth="4" />
      </svg>
      <div className="max-w-[27em] text-[clamp(16px,1.25vw,19px)]">
        <p className="leading-[1.75]">{aimed ? stars.ask : stars.aim}</p>
        {aimed && (
          <>
            <ul ref={pages} className="mt-3">
              {SHUFFLED.map((i) => (
                <li key={i}>
                  <button
                    type="button"
                    // Not `disabled`, which would throw the keyboard off it.
                    aria-disabled={joined.includes(i)}
                    onClick={() => joinStar(i)}
                    onPointerEnter={() => setLit(i)}
                    onPointerLeave={() => setLit(null)}
                    onFocus={() => setLit(i)}
                    onBlur={() => setLit(null)}
                    className="pointer-events-auto cursor-pointer py-1.5 text-left leading-[1.6] text-soft hover:text-ink aria-disabled:cursor-default aria-disabled:text-strong data-lit:text-ink"
                    data-lit={lit === i || undefined}
                  >
                    {joined.includes(i) && (
                      <span className="mr-[0.6em] font-display">{i + 1}</span>
                    )}
                    {stars.list[i].text}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3 min-h-22">
              <p aria-live="polite" className="text-strong">
                {note}
              </p>
              {stuck && joined.length < 5 && (
                <>
                  <p className="text-soft">{stars.hint}</p>
                  <button
                    type="button"
                    onClick={() => void joinForMe()}
                    className={quietButton}
                  >
                    {stars.help}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
const within = ({ x, y }: { x: number; y: number }) => ({
  x: Math.min(130, Math.max(-130, x)),
  y: Math.min(130, Math.max(-130, y)),
})
