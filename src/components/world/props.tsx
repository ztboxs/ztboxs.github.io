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

function Lamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Part material={paint.ironDark} position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.06, 0.09, 2.4, 6]} />
      </Part>
      <Part material={paint.glow} position={[0, 2.55, 0]} outline={1.6}>
        <boxGeometry args={[0.32, 0.4, 0.32]} />
      </Part>
      <Part material={paint.ironDark} position={[0, 2.85, 0]} outline={1.4}>
        <coneGeometry args={[0.28, 0.25, 4]} />
      </Part>
    </group>
  )
}

// Lamps and barrels along the quay's edge, by how far along the street.
const LAMPS = [0.14, 0.4, 0.66, 0.9]

function Harbour() {
  return (
    <>
      {LAMPS.map((t) => (
        <Lamp key={t} position={onQuay(t, 2)} />
      ))}
      {[0.3, 0.325, 0.312].map((t, i) => (
        <Part
          key={t}
          material={paint.wood}
          position={onQuay(t, i === 2 ? 1.15 : 1.7, 0.35)}
          outline={1.4}
        >
          <cylinderGeometry args={[0.28, 0.28, 0.7, 12]} />
        </Part>
      ))}
    </>
  )
}

// --- The meadow: a field of wildflowers, a fence, and the smoke curling from
// the cottage's chimney. --------------------------------------------------

const FLOWER_COLOURS = ["#fffaf0", "#ffe27a", "#9cc2ff", "#ffb6c9", "#ffffff"]

function Flowers({ count = 1400 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const material = useMemo(() => paintedToon({ brush: 0.05 }), [])
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const random = seeded(23)
    const matrix = new THREE.Matrix4()
    const colour = new THREE.Color()
    let placed = 0
    while (placed < count) {
      const r = Math.sqrt(random()) * 8.5
      const a = random() * Math.PI * 2
      const fx = places.meadow.x + Math.cos(a) * r
      const fz = places.meadow.z + Math.sin(a) * r
      // Flowers gather in drifts.
      if (noise2(fx * 0.35, fz * 0.35) < -0.2 && random() > 0.15) continue
      const scale = 0.7 + random() * 0.6
      matrix.makeScale(scale, scale * 0.6, scale)
      matrix.setPosition(fx, terrainHeight(fx, fz) + 0.45 + random() * 0.35, fz)
      mesh.setMatrixAt(placed, matrix)
      colour.set(FLOWER_COLOURS[Math.floor(random() * FLOWER_COLOURS.length)])
      mesh.setColorAt(placed, colour)
      placed++
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [count])
  return (
    <instancedMesh ref={ref} args={[undefined, material, count]}>
      <icosahedronGeometry args={[0.12, 1]} />
    </instancedMesh>
  )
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

function Meadow() {
  const { x, z } = places.meadow
  return (
    <>
      <Flowers />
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
      <Fence from={[x - 6, z + 1]} to={[x - 2, z + 5]} />
      <Fence from={[x - 2, z + 5]} to={[x + 3, z + 6]} />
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

function Lookout() {
  const { x, z } = places.lookout
  const top = at(x, z)
  return (
    <group position={top}>
      {PAVING.map(({ x, z, size, turn, lift }, i) => (
        <Part
          key={i}
          material={paint.stone}
          position={[x, lift, z]}
          rotation={[0, turn, 0]}
          scale={[size, 0.22, size * 0.8]}
          outline={1.2}
        >
          <dodecahedronGeometry args={[1, 0]} />
        </Part>
      ))}
      {/* Telescope on a tripod, pointed at the sky. */}
      <group position={[0.8, 0.2, -0.4]}>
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
      <group position={[-1.1, 0.2, 0.6]}>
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

export function Props() {
  return (
    <>
      <Harbour />
      <Meadow />
      <Lookout />
    </>
  )
}
