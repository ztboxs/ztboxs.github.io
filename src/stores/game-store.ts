import { create } from "zustand"
import { persist } from "zustand/middleware"

import {
  type Clue,
  type Line,
  needed,
  type PartId,
  type Skill,
  type Step,
  steps,
} from "@/content/story"
import type { KiteId, LoadId } from "@/content/story-later"

export const BAG_SIZE = 3

// Something within reach that E would act on.
export type Near = { id: string; label: string }

// Who came along when the castle left.
export type Passenger = "fan" | "lan"

type Saved = {
  step: Step
  // The furthest the story has ever got, which going back doesn't undo.
  far: Step
  bag: PartId[]
  // Where the apprentice was last seen.
  at: [number, number, number] | null
  // Which kite went up, what came off the castle, who is on board, and which
  // of the twelve pages have been found.
  kite: KiteId | null
  off: LoadId[]
  aboard: Passenger[]
  pages: number[]
  sound: boolean
}

// The bigger things to do with one's hands. Only one is open at a time.
export type Play =
  // Watching for the right moment, a few times over.
  | {
      kind: "spot"
      count: number
      total: number
      note: string | null
      hint: string
      button: string
      left: (n: number) => string
    }
  // How fast the talking box should turn.
  | { kind: "pace"; value: number }
  // Which two words on the paper tags belong together.
  | { kind: "words"; picked: string[] }
  // Aiming the telescope, then joining the stars.
  | {
      kind: "stars"
      aimed: boolean
      joined: number[]
      note: string | null
      stuck: boolean
    }
  // A drink of one's own.
  | {
      kind: "mix"
      strong: number
      sour: number
      sweet: number
      notes: string[]
    }

type GameState = Saved & {
  // The words on screen, and the answers to choose from.
  line: Line | null
  options: string[] | null
  // Something said in passing, while walking on.
  murmur: Line | null
  near: Near | null
  // A scene is running: no walking about.
  busy: boolean
  // A title over a dark screen, between days.
  curtain: { title: string; text: string } | null
  // Watching her cook, and what has been noticed so far.
  watching: { found: Clue[]; note: string | null } | null
  // Cooking: which side is down, and what has just been said.
  cooking: {
    side: number
    said: { text: string; mine: boolean } | null
    now: boolean
  } | null
  // Which of 阿拾's skills are switched on, while she makes up her mind.
  tuning: Record<Skill, boolean> | null
  play: Play | null
  // Paper tags caught so far.
  tags: number
  // What to do right now, where one step has several parts.
  goal: string | null
  driving: boolean
  sitting: boolean
  ended: boolean
  book: boolean
  // The list of chapters is open.
  picking: boolean
  // Which chapter the notebook opens at.
  bookAt: string | null
}

const fresh: Omit<Saved, "sound"> = {
  step: "arrive",
  far: "arrive",
  bag: [],
  at: null,
  kite: null,
  off: [],
  aboard: [],
  pages: [],
}
const quiet = {
  line: null,
  options: null,
  murmur: null,
  near: null,
  busy: false,
  curtain: null,
  watching: null,
  cooking: null,
  tuning: null,
  play: null,
  tags: 0,
  goal: null,
  driving: false,
  sitting: false,
  ended: false,
  book: false,
  picking: false,
  bookAt: null,
}

export const useGameStore = create<GameState>()(
  persist((): GameState => ({ ...fresh, ...quiet, sound: true }), {
    name: "castle-game",
    version: 1,
    partialize: ({ step, far, bag, at, kite, off, aboard, pages, sound }) => ({
      step,
      far,
      bag,
      at,
      kite,
      off,
      aboard,
      pages,
      sound,
    }),
  })
)

export const game = {
  get: useGameStore.getState,
  set: useGameStore.setState,
  // Clears whatever was on screen, but not how far the story has got.
  hush: () => useGameStore.setState(quiet),
  restart: () => useGameStore.setState({ ...fresh, ...quiet }),
}

// Reading something that lies over the island: the keys belong to that.
export const reading = () => game.get().book || game.get().picking

export const reached = (step: Step, now: Step) =>
  steps.indexOf(now) >= steps.indexOf(step)

// From one step up to, but not including, another.
export const between = (from: Step, to: Step, now: Step) =>
  reached(from, now) && !reached(to, now)

// 阿拾 has its ears and mouth from the moment they are fitted.
export const fitted = (step: Step) => reached("cook", step)

export const lacking = (bag: PartId[]) =>
  needed.filter((part) => !bag.includes(part))

const keepFar = ({ step, far }: GameState) => {
  if (!reached(far, step) || step === far) return
  useGameStore.setState({ far: step })
}
keepFar(useGameStore.getState())
useGameStore.subscribe(keepFar)
