import { Cloud, Clouds } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useLayoutEffect, useMemo, useRef } from "react"
import * as THREE from "three"

import { SmokeMaterial } from "./daylight"
import { Chimney, Cottage, paint, Part } from "./parts"
import {
  noise2,
  places,
  seeded,
  terrainHeight,
  WATER_LEVEL,
} from "./terrain-shape"
import { paintedToon } from "./toon"

const at = (x: number, z: number, lift = 0): [number, number, number] => [
  x,
  terrainHeight(x, z) + lift,
  z,
]

// --- The harbour: a jetty running out into the bay, a moored sailboat and
// a boathouse with a lamp. ---------------------------------------------------

const JETTY_START = new THREE.Vector3(places.harbor.x - 1, 0, places.harbor.z)
const JETTY_DIRECTION = new THREE.Vector3(3, 0, -1).normalize()
const JETTY_LENGTH = 9
const JETTY_YAW = Math.atan2(-JETTY_DIRECTION.z, JETTY_DIRECTION.x)

function Jetty() {
  const deck = WATER_LEVEL + 0.55
  const posts = Array.from({ length: 7 }, (_, i) => (i / 6) * JETTY_LENGTH)
  return (
    <group
      position={[JETTY_START.x, deck, JETTY_START.z]}
      rotation-y={JETTY_YAW}
    >
      <Part material={paint.wood} position={[JETTY_LENGTH / 2, 0, 0]}>
        <boxGeometry args={[JETTY_LENGTH, 0.14, 1.5]} />
      </Part>
      {posts.flatMap((x) =>
        [-0.68, 0.68].map((z) => (
          <Part
            key={`${x}${z}`}
            material={paint.woodDark}
            position={[x, -0.6, z]}
            outline={1.4}
          >
            <cylinderGeometry args={[0.09, 0.1, 1.5, 6]} />
          </Part>
        ))
      )}
      {/* Mooring posts at the far end. */}
      {[-0.68, 0.68].map((z) => (
        <Part
          key={z}
          material={paint.woodDark}
          position={[JETTY_LENGTH - 0.2, 0.35, z]}
          outline={1.4}
        >
          <cylinderGeometry args={[0.1, 0.1, 0.6, 6]} />
        </Part>
      ))}
    </group>
  )
}

// A triangular sail between three corners (tack, clew, head), finely
// divided and bellied out sideways as if the wind had filled it.
function sail(
  tack: [number, number],
  clew: [number, number],
  head: [number, number],
  belly: number
) {
  const steps = 10
  const positions: number[] = []
  const index: number[] = []
  const row: number[] = []
  for (let i = 0; i <= steps; i++) {
    row.push(positions.length / 3)
    for (let j = 0; j <= steps - i; j++) {
      const s = j / steps
      const t = i / steps
      const x = tack[0] + s * (clew[0] - tack[0]) + t * (head[0] - tack[0])
      const y = tack[1] + s * (clew[1] - tack[1]) + t * (head[1] - tack[1])
      // Deepest in the middle of the sail, flatter towards the head.
      const z =
        Math.sin(Math.PI * Math.min(1, s / Math.max(1e-3, 1 - t))) *
        belly *
        (1 - t * 0.7)
      positions.push(x, y, z)
    }
  }
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < steps - i; j++) {
      const a = row[i] + j
      const b = row[i] + j + 1
      const c = row[i + 1] + j
      index.push(a, b, c)
      if (j < steps - i - 1) index.push(b, row[i + 1] + j + 1, c)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

// The mainsail runs from the mast back along the boom; the jib from the
// masthead down to the bow.
const mainsail = sail([0, 0.05], [-1.55, 0.05], [0, 3.25], 0.24)
const jib = sail([0.12, 0.2], [1.95, 0.1], [0.12, 3.0], 0.16)

// A small boat's hull lying along x, bow at +x: round in section, pointed
// at the bow and fuller at the stern, its deck edge sweeping up towards the
// bow. Painted white above a red stripe and a blue bottom. Returns the
// hull shell and the deck that closes it.
function hull(length: number, beam: number, depth: number) {
  const stations = 24
  const around = 12
  const halfBeam = (t: number) =>
    (beam / 2) * (t > 0 ? 1 - t ** 1.6 : 1 - Math.abs(t) ** 2.6)
  const sheer = (t: number) => 0.18 * t * t + 0.08 * t
  const white = new THREE.Color("#f3ead6")
  const stripe = new THREE.Color("#b5452f")
  const bottom = new THREE.Color("#3f6f95")
  const shell: number[] = []
  const colours: number[] = []
  const deck: number[] = []
  for (let i = 0; i <= stations; i++) {
    const t = (i / stations) * 2 - 1
    const x = (t * length) / 2
    const b = Math.max(halfBeam(t), 0.001)
    const top = sheer(t)
    const d = depth * (1 - 0.35 * t * t)
    for (let j = 0; j <= around; j++) {
      const a = (j / around - 0.5) * Math.PI
      const y = top - d * Math.cos(a)
      shell.push(x, y, b * Math.sin(a))
      const below = top - y
      const colour =
        below > d * 0.62 ? bottom : below > d * 0.48 ? stripe : white
      colours.push(colour.r, colour.g, colour.b)
    }
    deck.push(x, top - 0.04, -b * 0.96, x, top - 0.04, b * 0.96)
  }
  const index: number[] = []
  for (let i = 0; i < stations; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * (around + 1) + j
      const c = a + around + 1
      index.push(a, c, a + 1, a + 1, c, c + 1)
    }
  }
  const shellGeometry = new THREE.BufferGeometry()
  shellGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(shell, 3)
  )
  shellGeometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(colours, 3)
  )
  shellGeometry.setIndex(index)
  shellGeometry.computeVertexNormals()
  const deckIndex: number[] = []
  for (let i = 0; i < stations; i++) {
    const a = i * 2
    deckIndex.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }
  const deckGeometry = new THREE.BufferGeometry()
  deckGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(deck, 3)
  )
  deckGeometry.setIndex(deckIndex)
  deckGeometry.computeVertexNormals()
  return { shell: shellGeometry, deck: deckGeometry }
}

const boatHull = hull(4.4, 1.7, 0.75)
const hullPaint = paintedToon({
  vertexColors: true,
  brush: 0.06,
  side: THREE.DoubleSide,
})

function Sailboat() {
  const boat = useRef<THREE.Group>(null)
  const mooring = JETTY_START.clone()
    .addScaledVector(JETTY_DIRECTION, JETTY_LENGTH - 2)
    .add(
      new THREE.Vector3(
        JETTY_DIRECTION.z,
        0,
        -JETTY_DIRECTION.x
      ).multiplyScalar(-2)
    )
  useFrame((state) => {
    if (!boat.current) return
    const t = state.clock.elapsedTime
    boat.current.position.y = WATER_LEVEL + 0.15 + Math.sin(t * 1.1) * 0.08
    boat.current.rotation.z = Math.sin(t * 0.9) * 0.04
    boat.current.rotation.x = Math.sin(t * 0.7 + 1) * 0.03
  })
  return (
    <group position={[mooring.x, 0, mooring.z]} rotation-y={JETTY_YAW}>
      <group ref={boat}>
        <Part material={hullPaint} geometry={boatHull.shell} />
        <Part material={paint.wood} geometry={boatHull.deck} outline={0} />
        {/* A small cabin roof behind the mast. */}
        <Part material={paint.woodDark} position={[-0.75, 0.12, 0]}>
          <boxGeometry args={[0.8, 0.25, 0.8]} />
        </Part>
        <Part material={paint.woodDark} position={[0.2, 1.8, 0]}>
          <cylinderGeometry args={[0.06, 0.07, 3.7, 6]} />
        </Part>
        <Part
          material={paint.woodDark}
          position={[-0.55, 0.55, 0]}
          rotation={[0, 0, Math.PI / 2]}
          outline={1.4}
        >
          <cylinderGeometry args={[0.04, 0.04, 1.6, 6]} />
        </Part>
        <Part
          material={paint.sail}
          geometry={mainsail}
          position={[0.12, 0.5, 0]}
          outline={1.4}
        />
        <Part
          material={paint.sail}
          geometry={jib}
          position={[0.22, 0.5, 0]}
          outline={1.4}
        />
        <Part
          material={paint.tile}
          position={[0.2, 3.75, 0]}
          rotation={[0, 0, -Math.PI / 2]}
          outline={1.2}
        >
          <coneGeometry args={[0.12, 0.6, 3]} />
        </Part>
      </group>
    </group>
  )
}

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

function Harbour() {
  const { x, z } = places.harbor
  return (
    <>
      <Jetty />
      <Sailboat />
      <Cottage
        position={at(x - 3.5, z + 2.5, 1)}
        size={[2.4, 2, 2]}
        rotation={0.4}
      />
      <Cottage
        position={at(x - 5.5, z - 1, 0.8)}
        size={[1.8, 1.6, 1.6]}
        rotation={-0.3}
        roof={paint.slate}
      />
      <Lamp position={at(JETTY_START.x - 0.6, JETTY_START.z + 1.2)} />
      {[0, 1, 2].map((i) => (
        <Part
          key={i}
          material={paint.wood}
          position={at(x - 1.8 + i * 0.7, z + 0.9 + (i % 2) * 0.5, 0.35)}
          outline={1.4}
        >
          <cylinderGeometry args={[0.32, 0.32, 0.7, 10]} />
        </Part>
      ))}
    </>
  )
}

// --- The meadow: a field of wildflowers around a small cottage with smoke
// curling from its chimney. --------------------------------------------------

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
  const cottage = at(x - 2.5, z - 2.5, 1.05)
  return (
    <>
      <Flowers />
      <Cottage position={cottage} size={[2.6, 2.1, 2.1]} rotation={-0.6} />
      <Chimney
        position={[cottage[0] - 0.6, cottage[1] + 1.3, cottage[2] + 0.3]}
        height={1.2}
        radius={0.18}
      />
      <Clouds texture="/textures/cloud.png" limit={20} material={SmokeMaterial}>
        <Cloud
          seed={12}
          segments={8}
          bounds={[0.4, 1, 0.4]}
          volume={0.9}
          growth={2}
          speed={0.4}
          opacity={0.6}
          color="#f4f1ea"
          position={[cottage[0] - 0.6, cottage[1] + 3.6, cottage[2] + 0.3]}
        />
      </Clouds>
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
