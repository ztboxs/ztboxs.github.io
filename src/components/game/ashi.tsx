import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import * as THREE from "three"

import { fitted, reached, useGameStore } from "@/stores/game-store"

import { ashiFound } from "./places"
import { stage } from "./stage"
import { useThing } from "./things"

const { damp, clamp } = THREE.MathUtils

// How far behind the apprentice it keeps, and how fast it can run.
const BEHIND = 1.05
const FASTEST = 5.4
// Ground covered by one pair of steps.
const STEP = 0.34

const FLASH = 0.62
const LONG = 2.6

// How bright the lamp is: a low flicker, and clear flashes for yes and no.
function light(now: number, found: boolean) {
  const { ashi } = stage
  const idle = ashi.steady
    ? 1.5
    : (found ? 1 : 0.75) +
      Math.sin(now * 2.1) * 0.05 +
      Math.sin(now * 13.7) * Math.sin(now * 3.3) * (found ? 0.03 : 0.3)
  const since = now - ashi.since
  if (ashi.long && ashi.flashes)
    return since < LONG
      ? idle + 2 * Math.sin((since / LONG) * Math.PI) ** 0.5
      : idle
  const beat = since / FLASH
  if (beat >= ashi.flashes) return idle
  // Dark, then bright: a flash has to be seen against the lamp's own light.
  return beat % 1 < 0.4 ? 0.03 : 2.8
}

// 阿拾: a ship's lantern on two legs, following along. It walks in the
// apprentice's footprints, so it never has to find its own way round a house.
export function Ashi() {
  const step = useGameStore((state) => state.step)
  const { thing, part, paint } = useThing("ashi", "glass")
  const root = useRef<THREE.Group>(null)
  const pieces = useRef(
    (["l", "r"] as const).map((side) => ({
      thigh: part(`ashi_thigh_${side}`),
      shin: part(`ashi_shin_${side}`),
      foot: part(`ashi_foot_${side}`),
      horn: part(`ashi_horn_${side}`),
      lens: part(`ashi_lens_${side}`),
    }))
  )
  const body = useRef(part("ashi_body"))
  const ring = useRef(part("ashi_ring"))
  const grille = useRef(part("ashi_grille"))
  const lamp = useRef(paint("glass"))
  const rest = useRef(part("ashi_body").position.y)
  const walk = useRef({ beat: 0, speed: 0, hop: 0, lean: 0 })
  const spare = useRef(new THREE.Vector3())

  useFrame((_, frame) => {
    const group = root.current
    if (!group) return
    const delta = Math.min(frame, 0.1)
    // From the last chapter on it is back in the castle.
    group.visible =
      stage.castle.dropped > 0.5 &&
      (!reached("drive", step) || stage.sky.inside)
    const now = performance.now() / 1000
    const found = reached("called", step)
    const { post, face } = stage.ashi
    const at = group.position
    const move = walk.current
    lamp.current.emissiveIntensity = damp(
      lamp.current.emissiveIntensity,
      light(now, found),
      24,
      delta
    )
    const whole = fitted(step)
    const sees = reached("seen", step)
    pieces.current.forEach(({ horn, lens }, i) => {
      horn.visible = whole
      lens.visible = sees && i === 0
    })
    grille.current.visible = whole

    // Lying in the scrap until someone picks it up.
    if (!found && !post) {
      at.copy(ashiFound)
      group.rotation.set(0.25, 0.9, 1.25)
      at.y += 0.13
      return
    }
    group.rotation.x = damp(group.rotation.x, 0, 6, delta)
    group.rotation.z = damp(group.rotation.z, 0, 6, delta)

    // Where to: its post, or the footprint a little way behind.
    const target = spare.current
    let far: number
    if (post) {
      target.copy(post)
      far = Math.hypot(target.x - at.x, target.z - at.z)
    } else {
      target.copy(stage.hero.at)
      let left = BEHIND
      for (let i = stage.trail.length - 1; i > 0 && left > 0; i--) {
        const a = stage.trail[i]
        const b = stage.trail[i - 1]
        left -= a.distanceTo(b)
        target.copy(b)
      }
      far = Math.hypot(target.x - at.x, target.z - at.z)
      // Close enough already: stay put rather than back away.
      const gap = Math.hypot(stage.hero.at.x - at.x, stage.hero.at.z - at.z)
      if (gap < BEHIND * 1.15) far = 0
    }
    // Just loaded, or left far behind: turn up on the inland side.
    if (far > 9) {
      at.copy(target)
      const inland = post ? 0 : 0.95 / Math.max(1, Math.hypot(at.x, at.z))
      at.x -= at.x * inland
      at.z -= at.z * inland
      far = 0
    }
    const wanted = far < 0.05 ? 0 : clamp(far * 3.2, 0.5, FASTEST)
    move.speed = damp(move.speed, wanted, 10, delta)
    const go = Math.min(far, move.speed * delta)
    let turn: number
    if (far > 0.05) {
      const dx = (target.x - at.x) / far
      const dz = (target.z - at.z) / far
      at.x += dx * go
      at.z += dz * go
      turn = Math.atan2(dx, dz) - group.rotation.y
    } else {
      const look = face ?? stage.hero.at
      turn = Math.atan2(look.x - at.x, look.z - at.z) - group.rotation.y
    }
    group.rotation.y +=
      Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-9 * delta))
    // Up on the table it goes in a hop.
    const climb = target.y - at.y
    if (Math.abs(climb) > 0.25 && far < 0.6) move.hop = 1
    move.hop = Math.max(0, move.hop - delta * 2.4)
    at.y = damp(at.y, target.y, far < 0.6 || !post ? 14 : 3, delta)

    // Two legs, knees to the back, a bob and a swaying ring.
    move.beat += (go / STEP) * Math.PI * 2
    const stride = clamp(move.speed / 1.6, 0, 1)
    pieces.current.forEach(({ thigh, shin, foot }, i) => {
      const beat = move.beat + i * Math.PI
      const swing = Math.sin(beat) * 0.62 * stride
      const lift = Math.max(0, Math.cos(beat)) * stride + move.hop * 0.4
      thigh.rotation.x = -swing - lift * 0.35
      shin.rotation.x = lift * 0.95
      foot.rotation.x = -(thigh.rotation.x + shin.rotation.x)
    })
    move.lean = damp(move.lean, stride * 0.12, 8, delta)
    const { position, rotation } = body.current
    position.y =
      rest.current +
      Math.abs(Math.sin(move.beat)) * 0.012 * stride +
      Math.sin(now * 1.9) * 0.0025 +
      Math.sin(move.hop * Math.PI) * 0.12
    rotation.x = move.lean
    rotation.z = Math.sin(move.beat) * 0.05 * stride
    ring.current.rotation.x =
      -move.lean * 2 + Math.sin(move.beat * 2) * 0.12 * stride
  })

  return (
    <group ref={root} position={ashiFound}>
      <primitive object={thing} />
    </group>
  )
}
