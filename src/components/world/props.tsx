import { Cloud, Clouds } from "@react-three/drei"
import { useLayoutEffect, useMemo, useRef } from "react"
import * as THREE from "three"

import { Arriving } from "./arriving"
import { SmokeMaterial } from "./daylight"
import { paint, Part } from "./parts"
import {
  noise2,
  places,
  QUAY_HEIGHT,
  seaward,
  seeded,
  shore,
  terrainHeight,
} from "./terrain-shape"
import { paintedToon } from "./toon"
import { cottageSmoke } from "./town-plan"

const at = (x: number, z: number, lift = 0): [number, number, number] => [
  x,
  terrainHeight(x, z) + lift,
  z,
]

// --- The harbour's lamps and barrels. The houses, jetty and boats are in
// town.tsx. -----------------------------------------------------------------

const onQuay = (t: number, out: number, lift = 0) =>
  shore
    .getPointAt(t)
    .addScaledVector(seaward(t), out)
    .setY(QUAY_HEIGHT + lift)
    .toArray()

// A slim post with a glazed lantern: four panes in an iron frame.
function Lamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Part material={paint.ironDark} position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.09, 0.13, 0.28, 10]} />
      </Part>
      <Part material={paint.ironDark} position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.035, 0.055, 2.2, 10]} />
      </Part>
      <Part material={paint.ironDark} position={[0, 2.31, 0]}>
        <cylinderGeometry args={[0.13, 0.05, 0.1, 4, 1, false, Math.PI / 4]} />
      </Part>
      <mesh material={paint.glow} position={[0, 2.52, 0]}>
        <cylinderGeometry args={[0.15, 0.1, 0.3, 4, 1, false, Math.PI / 4]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation-y={(i * Math.PI) / 2 + Math.PI / 4}>
          <mesh
            material={paint.ironDark}
            position={[0.13, 2.52, 0]}
            rotation-z={-0.17}
          >
            <boxGeometry args={[0.022, 0.32, 0.022]} />
          </mesh>
        </group>
      ))}
      <Part material={paint.ironDark} position={[0, 2.74, 0]}>
        <cylinderGeometry args={[0.05, 0.2, 0.14, 4, 1, false, Math.PI / 4]} />
      </Part>
      <mesh material={paint.ironDark} position={[0, 2.84, 0]}>
        <sphereGeometry args={[0.035, 10, 8]} />
      </mesh>
    </group>
  )
}

const BARREL = [
  [0, -0.35],
  [0.23, -0.35],
  [0.28, -0.16],
  [0.295, 0],
  [0.28, 0.16],
  [0.23, 0.35],
  [0.21, 0.35],
  [0.21, 0.31],
  [0, 0.31],
].map(([x, y]) => new THREE.Vector2(x, y))

function Barrel({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Part material={paint.wood}>
        <latheGeometry args={[BARREL, 20]} />
      </Part>
      {[-0.24, -0.1, 0.1, 0.24].map((y) => (
        <mesh
          key={y}
          material={paint.ironDark}
          position={[0, y, 0]}
          rotation-x={Math.PI / 2}
          castShadow
        >
          <torusGeometry
            args={[Math.abs(y) > 0.2 ? 0.262 : 0.29, 0.014, 6, 24]}
          />
        </mesh>
      ))}
    </group>
  )
}

// Lamps and barrels along the quay's edge, by how far along the street.
const LAMPS = [0.14, 0.44, 0.78, 0.97]

// Where they stand, for the game to walk round.
export const lampPosts = LAMPS.map((t) => onQuay(t, 2.45))
export const barrels = [0.29, 0.313, 0.336].map((t) => onQuay(t, 1.9, 0.35))

function Harbour() {
  return (
    <>
      {lampPosts.map((position, i) => (
        <Lamp key={i} position={position} />
      ))}
      {barrels.map((position, i) => (
        <Barrel key={i} position={position} />
      ))}
    </>
  )
}

// --- The meadow: a field of wildflowers, a fence, and the smoke curling from
// the cottage's chimney. --------------------------------------------------

const FLOWER_COLOURS = ["#fffaf0", "#ffe27a", "#9cc2ff", "#ffb6c9", "#ffffff"]

// One wildflower, a unit tall: a thin stem and six petals cupped round a
// button. Each blossom's own colour multiplies the vertex colours.
function wildflower() {
  const spots: number[] = []
  const colours: number[] = []
  const add = (colour: number[], ...points: number[][]) => {
    for (const point of points) {
      spots.push(...point)
      colours.push(...colour)
    }
  }
  const petal = [1, 1, 1]
  const fold = [0.84, 0.84, 0.86]
  for (let i = 0; i < 6; i++) {
    const at = (turn: number, r: number, y: number) => {
      const a = ((i + turn) / 6) * Math.PI * 2
      return [Math.cos(a) * r, 1 + y, Math.sin(a) * r]
    }
    const root = [0, 0.98, 0]
    const left = at(-0.42, 0.15, 0.03)
    const right = at(0.42, 0.15, 0.03)
    const tip = at(0, 0.26, 0.055)
    const vein = at(0, 0.14, 0.012)
    add(petal, root, left, vein, vein, left, tip)
    add(fold, root, vein, right, vein, tip, right)
    // The button in the middle.
    const button = [1, 0.72, 0.22]
    add(button, [0, 1.075, 0], at(0.5, 0.062, 0.03), at(-0.5, 0.062, 0.03))
    if (i % 2) continue
    const stem = [0.3, 0.5, 0.2]
    const l = at(0, 0.014, 0)
    const r = at(2, 0.014, 0)
    const foot = (p: number[]) => [p[0], 0, p[2]]
    add(stem, l, r, foot(l), r, foot(r), foot(l))
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3))
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3))
  geometry.computeVertexNormals()
  return geometry
}

type Spots = { x: number; z: number; r: number }[]
const nowhere: Spots = []

function Flowers({
  count = 1400,
  size,
  clear,
}: {
  count?: number
  size: number
  clear: Spots
}) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(() => wildflower(), [])
  const material = useMemo(() => {
    const material = paintedToon({ vertexColors: true, brush: 0.05 })
    material.side = THREE.DoubleSide
    return material
  }, [])
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const random = seeded(23)
    const flower = new THREE.Object3D()
    const colour = new THREE.Color()
    let placed = 0
    while (placed < count) {
      const r = Math.sqrt(random()) * 8.5
      const a = random() * Math.PI * 2
      const fx = places.meadow.x + Math.cos(a) * r
      const fz = places.meadow.z + Math.sin(a) * r
      if (clear.some(({ x, z, r }) => Math.hypot(fx - x, fz - z) < r)) continue
      // Flowers gather in drifts.
      if (noise2(fx * 0.35, fz * 0.35) < -0.2 && random() > 0.15) continue
      flower.position.set(fx, terrainHeight(fx, fz) - 0.03, fz)
      flower.rotation.set(
        (random() - 0.5) * 0.5,
        random() * 6.3,
        (random() - 0.5) * 0.5
      )
      flower.scale.setScalar((0.5 + random() * 0.4) * size)
      flower.updateMatrix()
      mesh.setMatrixAt(placed, flower.matrix)
      colour.set(FLOWER_COLOURS[Math.floor(random() * FLOWER_COLOURS.length)])
      mesh.setColorAt(placed, colour)
      placed++
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [count, size, clear])
  return <instancedMesh ref={ref} args={[geometry, material, count]} />
}

function Fence({ from, to }: { from: [number, number]; to: [number, number] }) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1])
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0])
  const posts = Math.ceil(length / 1.4)
  return (
    <>
      {Array.from({ length: posts + 1 }, (_, i) => {
        const t = i / posts
        const x = from[0] + (to[0] - from[0]) * t
        const z = from[1] + (to[1] - from[1]) * t
        return (
          <group key={i} position={at(x, z)} rotation-y={yaw}>
            <Part
              material={paint.woodDark}
              position={[0, 0.45, 0]}
              outline={1.3}
            >
              <boxGeometry args={[0.1, 0.9, 0.1]} />
            </Part>
            {i < posts && (
              <Part
                material={paint.wood}
                position={[length / posts / 2, 0.62, 0]}
                outline={1.1}
              >
                <boxGeometry args={[length / posts, 0.07, 0.05]} />
              </Part>
            )}
          </group>
        )
      })}
    </>
  )
}

const meadow = places.meadow
export const fences: { from: [number, number]; to: [number, number] }[] = [
  { from: [meadow.x - 6, meadow.z + 1], to: [meadow.x - 2, meadow.z + 5] },
  { from: [meadow.x - 2, meadow.z + 5], to: [meadow.x + 3, meadow.z + 6] },
]

function Meadow({
  flowers,
  clear,
}: {
  flowers: [count: number, size: number]
  clear: Spots
}) {
  return (
    <>
      <Flowers count={flowers[0]} size={flowers[1]} clear={clear} />
      <Arriving>
        <Clouds
          texture="/textures/cloud.png"
          limit={20}
          material={SmokeMaterial}
        >
          <Cloud
            seed={12}
            segments={8}
            bounds={[0.4, 1, 0.4]}
            volume={0.9}
            growth={2}
            speed={0.4}
            opacity={0.6}
            color="#f4f1ea"
            position={cottageSmoke}
          />
        </Clouds>
      </Arriving>
      {fences.map((fence, i) => (
        <Fence key={i} {...fence} />
      ))}
    </>
  )
}

// --- The lookout: a ring of flat stones on the hilltop with a brass
// telescope and a signpost painted in the four door colours. ----------------

// Flat stones laid in a rough ring round the hilltop, a few in the middle.
const PAVING = (() => {
  const random = seeded(7)
  const stones: {
    x: number
    z: number
    size: number
    turn: number
    lift: number
  }[] = []
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + random() * 0.2
    const r = 1.9 + random() * 0.5
    stones.push({
      x: Math.cos(a) * r,
      z: Math.sin(a) * r,
      size: 0.45 + random() * 0.2,
      turn: random() * Math.PI,
      lift: 0.02 + random() * 0.06,
    })
  }
  for (let i = 0; i < 9; i++) {
    const a = random() * Math.PI * 2
    const r = Math.sqrt(random()) * 1.4
    stones.push({
      x: Math.cos(a) * r,
      z: Math.sin(a) * r,
      size: 0.5 + random() * 0.25,
      turn: random() * Math.PI,
      lift: random() * 0.04,
    })
  }
  return stones
})()

const SIGN_COLOURS = ["#3f6fd1", "#c4473a", "#4f9b4a", "#2a2b3a"]

// How far the hill has dropped at a spot beside the top.
function drop(dx: number, dz: number) {
  const { x, z } = places.lookout
  return terrainHeight(x + dx, z + dz) - terrainHeight(x, z)
}
export const TELESCOPE = [0.8, -0.4] as const
export const SIGNPOST = [-1.1, 0.6] as const

function Lookout() {
  const { x, z } = places.lookout
  const top = at(x, z)
  return (
    <group position={top}>
      {PAVING.map(({ x, z, size, turn, lift }, i) => (
        <Part
          key={i}
          material={paint.stone}
          position={[x, drop(x, z) + lift - 0.13, z]}
          rotation={[0, turn, 0]}
          scale={[size, 0.22, size * 0.8]}
          outline={1.2}
        >
          <dodecahedronGeometry args={[1, 0]} />
        </Part>
      ))}
      {/* Telescope on a tripod, pointed at the sky. */}
      <group position={[TELESCOPE[0], drop(...TELESCOPE) + 0.05, TELESCOPE[1]]}>
        {[0, 2.1, 4.2].map((angle) => (
          <Part
            key={angle}
            material={paint.woodDark}
            position={[Math.cos(angle) * 0.3, 0.6, Math.sin(angle) * 0.3]}
            rotation={[Math.sin(angle) * 0.3, 0, -Math.cos(angle) * 0.3]}
            outline={1.3}
          >
            <cylinderGeometry args={[0.04, 0.05, 1.3, 5]} />
          </Part>
        ))}
        <group position={[0, 1.3, 0]} rotation={[0.3, 0.4, 0.9]}>
          <Part material={paint.brass}>
            <cylinderGeometry args={[0.13, 0.11, 1.0, 14]} />
          </Part>
          <Part material={paint.brass} position={[0, -0.7, 0]}>
            <cylinderGeometry args={[0.09, 0.08, 0.5, 12]} />
          </Part>
          <Part material={paint.ironDark} position={[0, -0.98, 0]} outline={1}>
            <cylinderGeometry args={[0.05, 0.05, 0.1, 8]} />
          </Part>
          {[0.5, 0.05, -0.45].map((y) => (
            <Part
              key={y}
              material={paint.ironDark}
              position={[0, y, 0]}
              outline={1}
            >
              <cylinderGeometry args={[0.15, 0.15, 0.07, 14]} />
            </Part>
          ))}
          <Part material={paint.glass} position={[0, 0.54, 0]} outline={0}>
            <cylinderGeometry args={[0.11, 0.11, 0.02, 14]} />
          </Part>
        </group>
      </group>
      {/* Signpost: one arm for each door. */}
      <group position={[SIGNPOST[0], drop(...SIGNPOST), SIGNPOST[1]]}>
        <Part material={paint.woodDark} position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.07, 0.08, 2.4, 6]} />
        </Part>
        {SIGN_COLOURS.map((colour, i) => (
          <Part
            key={colour}
            material={signPaint(colour)}
            position={[0, 2.1 - i * 0.32, 0]}
            rotation={[0, i * 1.4 + 0.3, 0]}
            outline={1.3}
          >
            <boxGeometry args={[1.0, 0.2, 0.05]} />
          </Part>
        ))}
      </group>
    </group>
  )
}

const signPaints = new Map<string, THREE.Material>()
function signPaint(colour: string) {
  let material = signPaints.get(colour)
  if (!material) {
    material = paintedToon({ color: colour, brush: 0.1, brushScale: 2 })
    signPaints.set(colour, material)
  }
  return material
}

// `flowers` is how many and how big: from the air they are few and large.
// `clear` lists round spots where none should grow; keep the same array
// between renders.
export function Props({
  flowers = [1400, 1.25],
  clear = nowhere,
}: {
  flowers?: [count: number, size: number]
  clear?: Spots
}) {
  return (
    <>
      <Harbour />
      <Meadow flowers={flowers} clear={clear} />
      <Lookout />
    </>
  )
}
