import { useFrame } from "@react-three/fiber"
import { useEffect } from "react"

import { game } from "@/stores/game-store"

import { begin, reachable } from "./chapters"
import { CASTLE_STOP, stage } from "./stage"

// Starts the story, walks the castle to where it stops, and keeps an eye on
// what the apprentice could reach.
export function Director() {
  useEffect(() => begin(), [])
  // Ahead of everything that asks where the castle is.
  useFrame((_, frame) => {
    const delta = Math.min(frame, 0.1)
    const { castle, hero } = stage
    if (stage.ready) {
      castle.time = Math.min(CASTLE_STOP, castle.time + delta)
      if (castle.time === CASTLE_STOP) {
        castle.smoke = Math.max(0, castle.smoke - delta / 2.5)
        castle.dropped = Math.min(1, castle.dropped + delta / 1.1)
      }
    }
    const { busy, near } = game.get()
    const next = busy ? null : reachable(hero.at)
    if (next?.id !== near?.id) game.set({ near: next })
  }, -5)
  return null
}
