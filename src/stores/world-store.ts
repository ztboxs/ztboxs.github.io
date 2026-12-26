import { create } from "zustand"

import { doorAt, type DoorId } from "@/content/site"

type WorldState = {
  // "world" is the explorable island, "read" the plain page with every word.
  mode: "world" | "read"
  // The island is being played on instead of looked at. The address says so.
  playing: boolean
  // The door whose place the camera has flown to and whose page is open.
  focus: DoorId | null
  // The opening page beside the island. Folding it away leaves the view.
  intro: boolean
  // The island failed to load or stopped working, and the page took its place.
  broken: boolean
  setMode: (mode: WorldState["mode"]) => void
  setFocus: (door: DoorId | null) => void
  dismissIntro: () => void
  startGame: () => void
  giveUp: () => void
}

export const gameInAddress = () =>
  new URLSearchParams(location.search).has("game")

// An address that names a door opens it straight away.
const linked = doorAt(location.hash)?.id ?? null

// Coming from the reading page in the other language.
const reading = new URLSearchParams(location.search).has("read")

export const useWorldStore = create<WorldState>()((set) => ({
  mode: reading ? "read" : "world",
  playing: gameInAddress(),
  focus: linked,
  intro: !linked,
  broken: false,
  setMode: (mode) => set({ mode, focus: null, broken: false }),
  giveUp: () => set({ mode: "read", focus: null, broken: true }),
  setFocus: (focus) => set(focus ? { focus, intro: false } : { focus }),
  dismissIntro: () => set({ intro: false }),
  startGame: () => {
    history.pushState(null, "", `${import.meta.env.BASE_URL}?game=1`)
    set({ playing: true, focus: null })
  },
}))
