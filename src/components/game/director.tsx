import { useKeyboardControls } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"

import { gust } from "@/components/world/foliage"
import { shoreOffset } from "@/components/world/terrain-shape"
import type { Step } from "@/content/story"
import { between, game, reached, reading } from "@/stores/game-store"

import { begin, reachable } from "./chapters"
import { steer } from "./drive"
import type { Keys } from "./keys"
import { berth, stall } from "./places"
import { listen, type Loop, type Music, play } from "./sound"
import { CASTLE_STOP, stage } from "./stage"

const musicFor = (step: Step): Music =>
  between("drive", "free", step) || step === "free"
    ? "leaving"
    : between("climb", "drive", step)
      ? "hill"
      : between("fog", "wind", step) || between("show", "climb", step)
        ? "dusk"
        : "morning"

const jettyEnd = berth(8, 0)

// How loud everything is that is always there, from where the visitor stands.
function levels(): Record<Loop, number> {
  const { hero, sky, castle, pan, berth: corner, hearth } = stage
  const at =
    castle.pose && game.get().step === "drive" ? castle.pose.at : hero.at
  const inside = sky.inside
  const near = (x: number, z: number, reach: number) =>
    Math.max(0, 1 - Math.hypot(hero.at.x - x, hero.at.z - z) / reach)
  // Distance to open water: the rim of the island, or the quay.
  const rim = 27 - Math.hypot(at.x, at.z)
  const water = Math.min(
    Math.max(0, rim),
    Math.max(0, -shoreOffset(at.x, at.z))
  )
  const { x, z } = stall.position
  const stove = near(x, z, 6)
  return {
    sea: inside ? 0.05 : 0.22 + 0.78 * Math.exp(-water / 6),
    wind: inside
      ? 0
      : Math.min(1, sky.gust * 0.8 + Math.max(0, at.y - 3) * 0.12),
    night: inside ? 0 : sky.night * Math.min(1, water / 6 + 0.25),
    fire: inside ? hearth.lit : stove * 0.5,
    fry: pan.fish ? pan.heat * Math.max(stove, hero.hidden ? 1 : 0) : 0,
    works: corner.turning * 0.6 * near(jettyEnd.x, jettyEnd.z, 6),
  }
}

// Starts the story, walks the castle to where it stops, and keeps an eye on
// what the apprentice could reach.
export function Director() {
  const [, keys] = useKeyboardControls<Keys>()
  useEffect(() => begin(), [])
  const gull = useRef(12)
  // Ahead of everything that asks where the castle is.
  useFrame((_, frame) => {
    const delta = Math.min(frame, 0.1)
    const { castle, hero, sky } = stage
    const { busy, near, step, driving } = game.get()
    gust.value += (sky.gust - gust.value) * (1 - Math.exp(-1.6 * delta))
    if (castle.pose) steer(delta, driving && !reading() ? keys() : null)
    else if (stage.ready) {
      const before = castle.dropped
      castle.time = Math.min(CASTLE_STOP, castle.time + delta)
      if (castle.time === CASTLE_STOP) {
        const lit = castle.lit > 0
        if (!lit) castle.smoke = Math.max(0, castle.smoke - delta / 2.5)
        castle.dropped = Math.min(1, castle.dropped + delta / 1.1)
        if (before < 0.6 && castle.dropped >= 0.6) play("fall", 0.9)
      }
    }
    // Whatever has been let go of comes down by itself.
    for (const id of Object.keys(castle.off) as (keyof typeof castle.off)[])
      castle.off[id] = Math.min(1, castle.off[id]! + delta / 2.8)

    listen(levels(), stage.ready ? musicFor(step) : null)
    gull.current -= delta
    if (gull.current < 0) {
      gull.current = 14 + Math.random() * 22
      if (sky.night < 0.4 && !sky.inside)
        play(`gull${1 + Math.floor(Math.random() * 3)}`, 0.22)
    }

    const next = busy || !reached("pile", step) ? null : reachable(hero.at)
    if (next?.id !== near?.id || next?.label !== near?.label)
      game.set({ near: next && { id: next.id, label: next.label } })
  }, -5)
  // The light has caught up by now.
  useFrame(() => void (stage.sky.jump = false), 2)
  return null
}
