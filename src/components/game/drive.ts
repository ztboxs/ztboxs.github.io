import * as THREE from "three"

import { castleAt } from "@/components/world/places"
import { places, shore, terrainHeight } from "@/components/world/terrain-shape"
import { street } from "@/components/world/town"
import { cottageSpot } from "@/components/world/town-plan"
import { plant } from "@/components/world/trees"
import { drive } from "@/content/story-later"

import { theatre, yard } from "./places"
import { murmur } from "./script"
import { play } from "./sound"
import { CASTLE_STOP, stage } from "./stage"

// The last walk: the visitor steers the castle.

const { damp, clamp, lerp } = THREE.MathUtils
const PACE = 2.9
const TURN = 0.6
// How deep it wades; its legs are just long enough.
const SEABED = -2.1
const STRIDE = 1.3

export function startDriving() {
  const { castle } = stage
  const { position, yaw } = castleAt(CASTLE_STOP)
  castle.pose = { at: position.clone(), yaw }
  castle.speed = 0
  stage.camera.round = 0
}
export const castlePose = () => {
  if (!stage.castle.pose) startDriving()
  return stage.castle.pose!
}

// What it goes round. Trees only nudge it; the town it keeps well away from.
type Round = { x: number; z: number; r: number; why: "town" | "tree" | null }
let around: Round[] | null = null
function obstacles() {
  if (around) return around
  const at = new THREE.Vector3()
  around = [
    ...street.map(({ position: { x, z } }) => ({
      x,
      z,
      r: 9,
      why: "town" as const,
    })),
    ...Array.from({ length: 9 }, (_, i) => {
      const { x, z } = shore.getPointAt(i / 8)
      return { x, z, r: 8.5, why: "town" as const }
    }),
    { x: cottageSpot.position.x, z: cottageSpot.position.z, r: 6.5, why: null },
    { x: yard.position.x, z: yard.position.z, r: 5.6, why: null },
    { x: theatre.position.x, z: theatre.position.z, r: 4.6, why: null },
    { x: places.lookout.x, z: places.lookout.z, r: 9.5, why: null },
  ]
  for (const [name, spots] of plant())
    if (!name.startsWith("Bush"))
      for (const spot of spots) {
        at.setFromMatrixPosition(spot)
        around.push({ x: at.x, z: at.z, r: 3.4, why: "tree" })
      }
  return around
}
let warned = -Infinity

type Keys = Record<"forward" | "back" | "left" | "right", boolean>

// Turns towards the spot that was clicked and walks there, unless a key says
// otherwise.
function towards(
  spot: THREE.Vector3,
  { at, yaw }: { at: THREE.Vector3; yaw: number }
) {
  const x = spot.x - at.x
  const z = spot.z - at.z
  if (Math.hypot(x, z) < 3) return null
  const want = Math.atan2(-z, x) - yaw
  const off = Math.atan2(Math.sin(want), Math.cos(want))
  return {
    forward: Math.abs(off) < 1.2,
    back: false,
    left: off > 0.06,
    right: off < -0.06,
  }
}

export function steer(delta: number, pressed: Keys | null) {
  const { castle, camera } = stage
  const { pose } = castle
  if (!pose) return
  let keys = pressed
  if (!pressed || Object.values(pressed).some(Boolean)) castle.heading = null
  if (castle.heading) {
    const led = towards(castle.heading, pose)
    if (led) keys = led
    else castle.heading = null
  }
  const ahead = keys ? Number(keys.forward) - Number(keys.back) * 0.45 : 0
  const turn = keys ? Number(keys.left) - Number(keys.right) : 0
  castle.speed = damp(castle.speed, ahead * PACE, keys ? 1.5 : 2.6, delta)
  const going = Math.abs(castle.speed) / PACE
  // Shuffling round on the spot is slow; walking, it turns more easily.
  pose.yaw += turn * TURN * (0.45 + going * 0.55) * delta
  const { at } = pose
  at.x += Math.cos(pose.yaw) * castle.speed * delta
  at.z -= Math.sin(pose.yaw) * castle.speed * delta
  if (keys)
    for (const { x, z, r, why } of obstacles()) {
      const dx = at.x - x
      const dz = at.z - z
      const far = Math.hypot(dx, dz) || 1e-3
      if (far > r) continue
      const push =
        (r - far) * (1 - Math.exp(-(why === "tree" ? 2.4 : 4) * delta))
      at.x += (dx / far) * push
      at.z += (dz / far) * push
      if (why && performance.now() - warned > 9000) {
        warned = performance.now()
        murmur(drive[why])
      }
    }
  at.y = damp(
    at.y,
    Math.max(SEABED, terrainHeight(at.x, at.z) - 0.05),
    3,
    delta
  )

  // The legs keep up: longer strides first, then quicker ones.
  const effort = Math.max(going, Math.abs(turn) * 0.3)
  castle.swing = damp(
    castle.swing,
    0.06 + 0.4 * Math.min(1, effort * 1.6),
    4,
    delta
  )
  const beat = castle.time * STRIDE
  if (effort > 0.06)
    castle.time += delta * effort * 3.4 * Math.sign(castle.speed || 1)
  // Standing still, it first puts its feet down.
  else if (Math.abs(Math.cos(beat)) > 0.08) castle.time += delta * 0.8
  if (
    Math.floor(beat / Math.PI) !== Math.floor((castle.time * STRIDE) / Math.PI)
  )
    play(
      "tread",
      0.65 * clamp(effort * 1.5, 0.3, 1),
      0.92 + Math.random() * 0.16
    )

  // Behind it and above the trees, unless a scene has its own view.
  if (!keys) return
  camera.round *= Math.exp(-(going > 0.4 ? 0.35 : 0) * delta)
  const look = pose.yaw + camera.round
  const back = lerp(23, 27, going)
  const x = at.x - Math.cos(look) * back
  const z = at.z + Math.sin(look) * back
  const up = Math.max(terrainHeight(x, z), 0) + 11.5
  if (!camera.shot)
    camera.shot = { from: new THREE.Vector3(), to: new THREE.Vector3() }
  camera.shot.from.set(x, up, z)
  camera.shot.to.set(
    at.x + Math.cos(pose.yaw) * 4,
    at.y + 7.2,
    at.z - Math.sin(pose.yaw) * 4
  )
}
