import type { Line } from "@/content/story"
import { ui } from "@/content/ui"
import { game, reading } from "@/stores/game-store"

import { chirp, getReady, hush, speak } from "./sound"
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

// Seconds gone by, not counting those spent in the notebook, in the list of
// chapters or in another tab. Ask often: a long silence counts as away.
export function stopwatch() {
  let spent = 0
  let last = performance.now()
  return () => {
    const now = performance.now()
    if (!reading()) spent += Math.min(0.2, (now - last) / 1000)
    last = now
    return spent
  }
}

// Out loud, or with a chirp where there is no voice.
export function utter(line: Line) {
  if (speak(line)) return true
  if (line.who === "ashi" || line.who === "box") chirp(line.who)
  return false
}

// Shows lines one after another, each until the visitor moves on.
export async function tell(lines: Line[]) {
  for (const [i, line] of lines.entries()) {
    stage.aunt.act =
      line.who === "aunt"
        ? "talk"
        : stage.aunt.act === "talk"
          ? "idle"
          : stage.aunt.act
    stage.speaking = line.who ?? null
    if (line.who === "ashi") flash(1)
    utter(line)
    getReady(lines[i + 1])
    game.set({ line, options: null })
    await hold<number>((done) => (next = done))
  }
  if (stage.aunt.act === "talk") stage.aunt.act = "idle"
  stage.speaking = null
  hush()
  game.set({ line: null })
}

// Offers answers under the last line and waits for one.
export async function ask(options: string[], line?: Line) {
  if (line) utter(line)
  game.set({ options, ...(line && { line }) })
  const picked = await hold<number>((done) => (next = done))
  hush()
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

// Said in passing: it stays for a few seconds and stops nobody.
let murmurs = 0
export function murmur(line: Line, seconds = 4) {
  const mine = ++murmurs
  if (line.who === "ashi") flash(1)
  // Not gone before it has been said.
  const long =
    line.who && utter(line)
      ? line.text.length * (ui.lang === "en" ? 0.075 : 0.26) + 1
      : 0
  game.set({ murmur: line })
  void wait(Math.max(seconds, long)).then(() => {
    if (mine === murmurs) game.set({ murmur: null })
  })
}

export async function curtain(title: string, text: string, then: () => void) {
  game.set({ curtain: { title, text } })
  await wait(title ? 1 : 0.8)
  then()
  await wait(title ? 2 : 0.7)
  game.set({ curtain: null })
  await wait(0.7)
}
