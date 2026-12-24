import type { Line } from "@/content/story"
import { game } from "@/stores/game-store"

import { stage } from "./stage"

// The story is told by plain functions that wait: for a line to be read, an
// answer, a few seconds. Leaving the game drops the run, and whatever was
// being waited for never happens.
let run = 0
let next: ((value: number) => void) | null = null

export function endRun() {
  run++
  next = null
}

function hold<T>(start: (done: (value: T) => void) => void) {
  const mine = run
  return new Promise<T>((resolve) =>
    start((value) => {
      if (mine === run) resolve(value)
    })
  )
}

export const wait = (seconds: number) =>
  hold<void>((done) => void setTimeout(done, seconds * 1000))

export const until = (test: () => boolean) =>
  hold<void>((done) => {
    const mine = run
    const look = setInterval(() => {
      if (mine !== run) return clearInterval(look)
      if (!test()) return
      clearInterval(look)
      done()
    }, 60)
  })

// Shows lines one after another, each until the visitor moves on.
export async function tell(lines: Line[]) {
  for (const line of lines) {
    stage.aunt.act =
      line.who === "aunt"
        ? "talk"
        : stage.aunt.act === "talk"
          ? "idle"
          : stage.aunt.act
    if (line.who === "ashi") flash(1)
    game.set({ line, options: null })
    await hold<number>((done) => (next = done))
  }
  if (stage.aunt.act === "talk") stage.aunt.act = "idle"
  game.set({ line: null })
}

// Offers answers under the last line and waits for one.
export async function ask(options: string[], line?: Line) {
  game.set({ options, ...(line && { line }) })
  const picked = await hold<number>((done) => (next = done))
  game.set({ options: null, line: null })
  return picked
}

export function advance() {
  if (!next || game.get().options) return
  const done = next
  next = null
  done(0)
}

export function choose(index: number) {
  if (!next || !game.get().options?.[index]) return
  const done = next
  next = null
  done(index)
}

// 阿拾's light: once for yes, twice for no, or one long glow.
export function flash(times: number, long = false) {
  Object.assign(stage.ashi, {
    flashes: times,
    long,
    since: performance.now() / 1000,
  })
}

export async function curtain(title: string, text: string, then: () => void) {
  game.set({ curtain: { title, text } })
  await wait(1)
  then()
  await wait(2)
  game.set({ curtain: null })
  await wait(0.7)
}
