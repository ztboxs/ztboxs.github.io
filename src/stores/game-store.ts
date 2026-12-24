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

export const BAG_SIZE = 3

// Something within reach that E would act on.
export type Near = { id: string; label: string }

type Saved = {
  step: Step
  bag: PartId[]
  // Where the apprentice was last seen.
  at: [number, number, number] | null
}

type GameState = Saved & {
  // The words on screen, and the answers to choose from.
  line: Line | null
  options: string[] | null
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
  ended: boolean
  book: boolean
}

const fresh: Saved = { step: "arrive", bag: [], at: null }
const quiet = {
  line: null,
  options: null,
  near: null,
  busy: false,
  curtain: null,
  watching: null,
  cooking: null,
  tuning: null,
  ended: false,
  book: false,
}

export const useGameStore = create<GameState>()(
  persist((): GameState => ({ ...fresh, ...quiet }), {
    name: "castle-game",
    version: 1,
    partialize: ({ step, bag, at }) => ({ step, bag, at }),
  })
)

export const game = {
  get: useGameStore.getState,
  set: useGameStore.setState,
  // Clears whatever was on screen, but not how far the story has got.
  hush: () => useGameStore.setState(quiet),
  restart: () => useGameStore.setState({ ...fresh, ...quiet }),
}

export const reached = (step: Step, now: Step) =>
  steps.indexOf(now) >= steps.indexOf(step)

// 阿拾 has its ears and mouth from the moment they are fitted.
export const fitted = (step: Step) => reached("cook", step)

export const lacking = (bag: PartId[]) =>
  needed.filter((part) => !bag.includes(part))
