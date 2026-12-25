import * as THREE from "three"
import { SimplexNoise } from "three/examples/jsm/math/SimplexNoise.js"

import { palette } from "./toon"

// Small seeded generator so the island looks the same on every visit.
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const simplex = new SimplexNoise({ random: seeded(7) })

export const ISLAND_RADIUS = 30
export const WATER_LEVEL = 0

// Where each place sits on the island, in world units (y is filled in from
// the terrain). The castle walks a loop around the middle.
export const places = {
  harbor: new THREE.Vector3(17, 0, -9),
  meadow: new THREE.Vector3(-13, 0, 11),
  lookout: new THREE.Vector3(-11, 0, -13),
  castle: new THREE.Vector3(0, 0, 0),
} as const

export const CASTLE_LOOP_RADIUS = 8

const smoothstep = THREE.MathUtils.smoothstep

// The harbour town's street follows this line along the bay: houses on the
// land side, a stone quay on the other. The quay itself is modelled from the
// same points (town.mjs), so rebuild public/models/town*.glb if they change.
const SHORE = [
  [23.4, 1.6],
  [21.5, -0.8],
  [18.9, -3.7],
  [16.6, -7.2],
  [14.4, -10.9],
  [12.3, -14.7],
  [9.2, -18],
]
export const shore = new THREE.CatmullRomCurve3(
  SHORE.map(([x, z]) => new THREE.Vector3(x, 0, z))
)
export const QUAY_HEIGHT = 1
// Where the quay ends, counted out from the street's line: the far side of its
// raised kerb.
export const QUAY_EDGE = 2.9

// Which way the water lies from a point t (0 to 1) along the street.
export function seaward(t: number) {
  const along = shore.getTangentAt(t)
  return new THREE.Vector3(-along.z, 0, along.x)
}

const shoreSamples = Array.from({ length: 41 }, (_, i) => ({
  at: shore.getPointAt(i / 40),
  out: seaward(i / 40),
}))

// How far (x, z) lies beyond the nearer end of the street, 0 alongside it.
export function pastStreet(x: number, z: number) {
  const before = shore.points[0]
  const after = shore.points[shore.points.length - 1]
  const start = shoreSamples[0].out
  const end = shoreSamples[shoreSamples.length - 1].out
  return Math.max(
    0,
    -((x - before.x) * start.z - (z - before.z) * start.x),
    (x - after.x) * end.z - (z - after.z) * end.x
  )
}

// Distance from the street's line, positive towards the water.
export function shoreOffset(x: number, z: number) {
  let best = Infinity
  let side = 1
  for (const { at, out } of shoreSamples) {
    const dx = x - at.x
    const dz = z - at.z
    const d = dx * dx + dz * dz
    if (d < best) {
      best = d
      side = dx * out.x + dz * out.z < 0 ? -1 : 1
    }
  }
  return Math.sqrt(best) * side
}

// The same spot, or if it lies on the quay's kerb or just beyond, the nearest
// one from which the street can be reached.
export function offKerb(x: number, z: number): [number, number] {
  const off = shoreOffset(x, z)
  const clear = QUAY_EDGE - 0.4
  if (off <= clear || off > QUAY_EDGE + 0.5 || pastStreet(x, z) > 0)
    return [x, z]
  const spot = new THREE.Vector3(x, 0, z)
  const { out } = shoreSamples.reduce((a, b) =>
    b.at.distanceToSquared(spot) < a.at.distanceToSquared(spot) ? b : a
  )
  return [x + out.x * (clear - off), z + out.z * (clear - off)]
}

function bump(x: number, z: number, cx: number, cz: number, radius: number) {
  const d2 = ((x - cx) ** 2 + (z - cz) ** 2) / (radius * radius)
  return Math.exp(-d2)
}

// Height of the ground at (x, z). Rolling hills that sink into the lake at
// the rim, a hill for the lookout, a low shore for the harbour and a flat
// meadow.
export function terrainHeight(x: number, z: number) {
  const r = Math.hypot(x, z) / ISLAND_RADIUS
  // 1 in the interior, falling to 0 at the shoreline and below it.
  const land = 1 - smoothstep(r, 0.62, 1.0)
  const rolling =
    (simplex.noise(x * 0.045, z * 0.045) * 0.5 + 0.5) * 3.2 +
    simplex.noise(x * 0.13, z * 0.13) * 0.55
  let h = 0.6 + rolling * land - (1 - land) * 4.2

  h += bump(x, z, places.lookout.x, places.lookout.z, 7) * 6.5
  // Keep the meadow gentle and the castle's walk fairly level.
  const meadow = bump(x, z, places.meadow.x, places.meadow.z, 8)
  h = THREE.MathUtils.lerp(h, 1.4 + rolling * 0.15, meadow * 0.85)
  const centre = 1 - smoothstep(Math.hypot(x, z), CASTLE_LOOP_RADIUS + 2, 17)
  h = THREE.MathUtils.lerp(h, 1.8 + rolling * 0.2, centre * 0.8)
  // A bay where the harbour's jetty runs into the water.
  h -= bump(x, z, places.harbor.x + 3, places.harbor.z - 1, 6) * 2.6
  // Level ground under the town, dropping straight into the water at the quay.
  const natural = h
  const offset = shoreOffset(x, z)
  if (offset < 0) {
    const level = 1 - smoothstep(-offset, 3.2, 6)
    h = THREE.MathUtils.lerp(h, QUAY_HEIGHT - 0.12, level)
  } else if (offset < 7) {
    const quay = 1 - smoothstep(offset, 2.2, 2.7)
    const deep = Math.min(h, -1.2)
    h = THREE.MathUtils.lerp(h, deep, 1 - smoothstep(offset, 4, 7))
    h = THREE.MathUtils.lerp(h, QUAY_HEIGHT - 0.12, quay)
  }
  // Past either end of the street the shore goes back to its own shape.
  h = THREE.MathUtils.lerp(h, natural, smoothstep(pastStreet(x, z), 0.2, 3.5))
  return h
}

export function groundAt(position: THREE.Vector3) {
  return position.clone().setY(terrainHeight(position.x, position.z))
}

// Steepness at (x, z), 0 for flat ground.
export function terrainSlope(x: number, z: number) {
  const e = 0.4
  const dx = terrainHeight(x + e, z) - terrainHeight(x - e, z)
  const dz = terrainHeight(x, z + e) - terrainHeight(x, z - e)
  return Math.hypot(dx, dz) / (2 * e)
}

export function noise2(x: number, z: number) {
  return simplex.noise(x, z)
}

// Colour of the ground at (x, z): grass of varying depth, a paler meadow
// and sand along the waterline.
export function groundColour(x: number, z: number, h: number) {
  const grass = new THREE.Color(palette.grass).lerp(
    new THREE.Color(palette.grassDeep),
    THREE.MathUtils.clamp(noise2(x * 0.08, z * 0.08) * 0.5 + 0.45, 0, 1)
  )
  const meadow = Math.exp(
    -((x - places.meadow.x) ** 2 + (z - places.meadow.z) ** 2) / 70
  )
  grass.lerp(new THREE.Color(palette.meadow), meadow * 0.8)
  const colour = grass
  // Sand along the waterline.
  colour.lerp(
    new THREE.Color(palette.sand),
    1 - THREE.MathUtils.smoothstep(h, 0.15, 0.55)
  )
  return colour
}
