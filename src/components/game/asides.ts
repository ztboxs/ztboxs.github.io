import * as THREE from "three"

import type { Step } from "@/content/story"
import {
  bar,
  castleTalk,
  freeLines,
  logPages,
  pageWords,
  sit,
} from "@/content/story-later"
import { between, game, reached } from "@/stores/game-store"

import type { Offer } from "./later"
import {
  barSpot,
  castleSpot,
  homecoming,
  pageSpots,
  parked,
  seats,
} from "./places"
import { high, pressing, scene } from "./scenes"
import { ask, tell, until, wait } from "./script"
import { play } from "./sound"
import { stage } from "./stage"

// Things to do on the island that nobody asked for.

// --- The pages of the log. ----------------------------------------------------

const takePage = (i: number) => () =>
  scene(async () => {
    stage.hero.face = pageSpots[i]
    stage.hero.act = "fix"
    await wait(0.9)
    play("page", 0.8)
    const pages = [...game.get().pages, i].sort((a, b) => a - b)
    game.set({ pages })
    stage.hero.act = null
    await tell([{ text: pageWords.quote(logPages[i]) }])
    if (pages.length === logPages.length) await tell(pageWords.all)
  })

// --- The little bar. -----------------------------------------------------------------

export type Pour = "strong" | "sour" | "sweet"
export function tasteOf({ strong, sour, sweet }: Record<Pour, number>) {
  const { taste } = bar
  if (!strong && !sour && !sweet) return taste.empty
  if (strong === 4 || (!sour && !sweet)) return taste.strong
  if (strong < 2) return taste.weak
  if (sour - sweet > 1) return taste.sour
  if (sweet - sour > 1) return taste.sweet
  if (sweet > sour) return taste.flat
  if (sour > sweet) return taste.sharp
  return taste.good
}

let leaving = false
export const leaveBar = () => void (leaving = true)
const mix = () =>
  scene(async () => {
    const { position, yaw } = barSpot
    const front = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    const side = new THREE.Vector3(front.z, 0, -front.x)
    stage.hero.walkTo = position.clone().addScaledVector(front, 0.75)
    stage.hero.face = position
    stage.camera.shot = {
      from: high(position, 1.45)
        .addScaledVector(front, 1.7)
        .addScaledVector(side, 0.9),
      to: high(position, 0.75),
    }
    await tell(bar.start)
    let pours = { strong: 1, sour: 1, sweet: 1 }
    const notes: string[] = []
    leaving = false
    for (;;) {
      game.set({ play: { kind: "mix", ...pours, notes: [...notes] } })
      await pressing(() => leaving)
      const now = game.get().play
      if (now?.kind === "mix")
        pours = { strong: now.strong, sour: now.sour, sweet: now.sweet }
      game.set({ play: null })
      if (leaving) break
      play("glass", 0.6)
      const text = tasteOf(pours)
      await tell([{ text }])
      notes.push(bar.note(pours.strong, pours.sour, pours.sweet, text))
      if (text === bar.taste.good) {
        await tell(bar.done)
        break
      }
      if (notes.length === 3)
        await tell([new Set(notes).size === 1 ? bar.same : bar.ashi])
    }
  })

// --- Asking about the castle, and sitting down. ----------------------------------------

const askCastle = () =>
  scene(async () => {
    stage.hero.face = castleSpot
    const open = [...castleTalk.list]
    while (open.length) {
      const picked = await ask(
        [...open.map(({ name }) => name), castleTalk.leave],
        castleTalk.ask
      )
      if (picked === open.length) break
      await tell(open.splice(picked, 1)[0].lines)
    }
  })

const sitDown = (i: number) => () =>
  scene(async () => {
    const { position, yaw, lift, bench, houses } = seats[i]
    const ahead = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    const { hero, camera } = stage
    hero.walkTo = position.clone().addScaledVector(ahead, bench ? 0.45 : 0)
    hero.face = position.clone().addScaledVector(ahead, 30)
    await wait(1.1)
    hero.act = bench ? "sit" : "rest"
    game.set({ sitting: true })
    // The view draws back, slower and slower, for as long as one stays.
    const from = new THREE.Vector3()
    const to = new THREE.Vector3()
    const start = performance.now()
    const side = new THREE.Vector3(ahead.z, 0, -ahead.x)
    let up = false
    void pressing().then(() => (up = true))
    await until(() => {
      const far = 1 - Math.exp(-(performance.now() - start) / 26000)
      from
        .copy(position)
        // Along the street instead, where there are houses behind.
        .addScaledVector(ahead, houses ? -1.1 + far * 5 : -3.2 - far * 15)
        .addScaledVector(side, houses ? -3.2 - far * 12 : 1.2 + far * 5)
      from.y += 1.3 + lift + far * 8
      to.copy(position).addScaledVector(
        ahead,
        houses ? 0.9 + far * 6 : 4 + far * 14
      )
      to.y += 0.8 + far * 1.5
      camera.shot = { from, to }
      return up
    })
    hero.act = null
    game.set({ sitting: false })
    await wait(0.4)
  })

export function* asides(step: Step): Generator<Offer> {
  if (!reached("called", step) || step === "drive") return
  const { pages } = game.get()
  for (let i = 0; i < pageSpots.length; i++)
    if (!pages.includes(i))
      yield {
        id: `page-${i}`,
        label: pageWords.prompt,
        at: pageSpots[i],
        radius: 1.2,
        aside: true,
        act: takePage(i),
      }
  yield {
    id: "bar",
    label: bar.prompt,
    at: barSpot.position,
    radius: 1.7,
    aside: true,
    act: mix,
  }
  if (between("called", "offers", step))
    yield {
      id: "castle",
      label: castleTalk.prompt,
      at: castleSpot,
      radius: 4.6,
      aside: true,
      act: askCastle,
    }
  if (step === "free")
    yield {
      id: "castle",
      label: castleTalk.prompt,
      at: homecoming,
      radius: 2.6,
      aside: true,
      act: () =>
        scene(async () => {
          stage.hero.face = parked.at
          await tell([{ text: freeLines.castle }])
        }),
    }
  // The jetty's end is taken while 老帆 has things to say.
  for (let i = 0; i < seats.length; i++)
    if (i !== 1 || !between("fog", "seen", step))
      yield {
        id: `seat-${i}`,
        label: sit.prompt,
        at: seats[i].position,
        radius: 1.1,
        aside: true,
        act: sitDown(i),
      }
}
