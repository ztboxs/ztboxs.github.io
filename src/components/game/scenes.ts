import * as THREE from "three"

import type { Line, Step } from "@/content/story"
import { game } from "@/stores/game-store"

import { curtain, flash, stopwatch, tell, until, wait } from "./script"
import { play } from "./sound"
import { skyAt, stage } from "./stage"

// What every scene is made of, whichever chapter it belongs to.

export const high = (point: THREE.Vector3, by: number) =>
  point.clone().add(new THREE.Vector3(0, by, 0))

export function release() {
  Object.assign(stage.hero, {
    walkTo: null,
    face: null,
    act: null,
    hidden: false,
  })
  Object.assign(stage.ashi, { post: null, face: null, steady: false })
  stage.camera.shot = null
  stage.camera.gaze = null
  stage.aunt.act = "idle"
  Object.assign(stage.pan, { fish: false, heat: 0, lean: false })
}

// One scene at a time; walking stops while it runs.
let ended = 0
export async function scene(play: () => Promise<void>) {
  if (game.get().busy) return
  game.set({ busy: true, near: null, murmur: null })
  await play()
  release()
  game.set({ busy: false, line: null, options: null, play: null })
  ended = performance.now()
}
// Whoever is still pressing E to read on shouldn't start all over again.
export const justEnded = () => performance.now() - ended < 600

// The story moves on, and the hour with it.
export function go(step: Step) {
  game.set({ step, goal: null })
  Object.assign(stage.sky, skyAt(step))
}
// The same, behind a dark screen.
export function cutTo(step: Step) {
  go(step)
  stage.sky.jump = true
}
export const fade = (then: () => void) => curtain("", "", then)

export const talk = (lines: Line[], before?: () => void) => () =>
  scene(async () => {
    before?.()
    await tell(lines)
  })

// --- Things to do with one's hands. ----------------------------------------------

// What the visitor has just pressed, whatever it means at the moment.
let pressed = false
export const press = () => void (pressed = true)
// Until then, or until `enough` says there is no more need to wait.
export async function pressing(enough = () => false) {
  pressed = false
  await until(() => pressed || enough())
}

type Watched = {
  rounds: { text: string; cue?: boolean; note?: string }[]
  hint: string
  button: string
  early: string
  missed: string
  help: string
  left: (n: number) => string
}
// Little things happen one after another; some of them are the sign to act
// on. Whatever is missed comes round again, and from the third time on the
// lantern says when.
export async function spot(
  words: Watched,
  show: (cue: boolean) => void,
  caught: (count: number) => void
) {
  const { rounds, hint, button, left } = words
  const cues = rounds.filter((round) => round.cue)
  const total = cues.length
  const done = new Set<number>()
  const say = (note: string | null) =>
    game.set({
      play: { kind: "spot", count: done.size, total, note, hint, button, left },
    })
  let misses = 0
  for (let i = 0; done.size < total; i = (i + 1) % rounds.length) {
    if (done.has(i)) continue
    const { text, cue = false } = rounds[i]
    const helped = cue && misses >= 2
    pressed = false
    show(cue)
    game.set({ line: { text } })
    say(null)
    if (helped) {
      flash(1)
      say(words.help)
    }
    const spent = stopwatch()
    const lasts = helped ? Infinity : cue ? 2.9 : 2.7
    await until(() => {
      if (pressed && cue) return true
      if (pressed) say(words.early)
      pressed = false
      return spent() > lasts
    })
    if (!cue) continue
    if (pressed) {
      done.add(i)
      play("ding", 0.5)
      caught(done.size)
      // The remarks follow how many were caught, not which.
      say(cues[done.size - 1].note ?? null)
      await wait(2.1)
    } else {
      misses++
      say(words.missed)
      await wait(1.7)
    }
  }
  game.set({ play: null, line: null })
}
