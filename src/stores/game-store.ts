import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import {
  chapters,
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
  // Every step the story has been at, which going back doesn't undo. Steps
  // jumped over are not in it: the notebook would tell what happens there.
  seen: Step[]
  // The word beforehand, that this is a story, has been read.
  told: boolean
  // When the apprentice last did anything.
  when: number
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
  // The lines are spoken, while there is sound.
  voice: boolean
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
  // Someone goes on with the same game in another window.
  away: boolean
  // The browser lets progress be saved. If not, the visitor has been told.
  kept: boolean
  warned: boolean
}

const fresh: Omit<Saved, "sound" | "voice"> = {
  step: "arrive",
  seen: [],
  told: false,
  when: 0,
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

// Two windows with the same game would write over each other's progress, so
// only the one opened last may write. The others stop and say so.
const SAVE = "castle-game"
const OWNER = "castle-game-tab"
const me = `${Date.now()}-${Math.random()}`
const owner = () => {
  try {
    return localStorage.getItem(OWNER) ?? me
  } catch {
    return me
  }
}
// Where nothing can be saved, the game runs on what it remembers itself and
// says so. Told a moment later, because the store may not be there yet.
let lost = false
function lose() {
  if (lost) return
  lost = true
  queueMicrotask(() => useGameStore.setState({ kept: false }))
}
// A window that couldn't put its name down plays on by itself: it never writes
// and never gives way to a name that may be an old one.
let claimed = true
try {
  localStorage.setItem(OWNER, me)
} catch {
  claimed = false
  lose()
}

const storage = createJSONStorage(() => ({
  getItem: (key) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key, value) => {
    if (!claimed) return
    if (owner() !== me) return stepAside()
    try {
      localStorage.setItem(key, value)
    } catch {
      lose()
    }
  },
  // Asked for by the interface, never used.
  removeItem: () => {},
}))

// A save that makes no sense starts the story again rather than breaking it.
function tidy(saved: unknown): Partial<Saved> {
  const s = (saved ?? {}) as Partial<Saved>
  if (!steps.includes(s.step as Step)) return {}
  const list = <T>(value: T[] | undefined) =>
    Array.isArray(value) ? value : []
  const at = list(s.at as number[] | undefined)
  return {
    ...s,
    seen: list(s.seen),
    bag: list(s.bag),
    off: list(s.off),
    aboard: list(s.aboard),
    pages: list(s.pages),
    at: at.length === 3 && at.every(Number.isFinite) ? s.at : null,
  }
}

export const useGameStore = create<GameState>()(
  persist(
    (): GameState => ({
      ...fresh,
      ...quiet,
      sound: true,
      voice: true,
      away: false,
      kept: true,
      warned: false,
    }),
    {
      name: SAVE,
      version: 2,
      storage,
      partialize: (state): Saved => ({
        step: state.step,
        seen: state.seen,
        told: state.told,
        when: state.when,
        bag: state.bag,
        at: state.at,
        kite: state.kite,
        off: state.off,
        aboard: state.aboard,
        pages: state.pages,
        sound: state.sound,
        voice: state.voice,
      }),
      // Before, only the furthest step was kept, which may have been jumped to.
      // Sure are only the ways from the start of a chapter to where the story
      // is and to where it got furthest.
      migrate: (saved) => {
        const { far, ...old } = saved as Partial<Saved> & { far?: Step }
        const sure = [old.step, far].flatMap((step) => {
          const to = steps.indexOf(step ?? "arrive")
          const from = chapters
            .map((chapter) => steps.indexOf(chapter.from))
            .findLast((start) => start <= to)
          return steps.slice(from ?? 0, to + 1)
        })
        return { ...old, seen: [...new Set(sure)] } as Saved
      },
      merge: (saved, now) => ({ ...now, ...tidy(saved) }),
    }
  )
)

function stepAside() {
  if (!useGameStore.getState().away) useGameStore.setState({ away: true })
}
window.addEventListener("storage", ({ key }) => {
  if (claimed && key === OWNER && owner() !== me) stepAside()
})

export const game = {
  get: useGameStore.getState,
  set: useGameStore.setState,
  // Clears whatever was on screen, but not how far the story has got.
  hush: () => useGameStore.setState(quiet),
  restart: () => {
    useGameStore.setState({ ...fresh, ...quiet })
    // Where nothing can be written, the old save can still be taken away.
    if (lost)
      try {
        localStorage.removeItem(SAVE)
      } catch {
        // Then there was nothing to read either.
      }
  },
}

// Reading something that lies over the island: the keys belong to that.
export const reading = () => {
  const { book, picking, away, told } = game.get()
  return book || picking || away || !told
}

export const reached = (step: Step, now: Step) =>
  steps.indexOf(now) >= steps.indexOf(step)

// From one step up to, but not including, another.
export const between = (from: Step, to: Step, now: Step) =>
  reached(from, now) && !reached(to, now)

// 阿拾 has its ears and mouth from the moment they are fitted.
export const fitted = (step: Step) => reached("cook", step)

export const lacking = (bag: PartId[]) =>
  needed.filter((part) => !bag.includes(part))

const remember = ({ step, seen }: GameState) => {
  if (!seen.includes(step)) useGameStore.setState({ seen: [...seen, step] })
}
remember(useGameStore.getState())
useGameStore.subscribe(remember)
