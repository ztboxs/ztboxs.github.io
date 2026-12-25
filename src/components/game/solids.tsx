import { useGLTF } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import {
  ConvexHullCollider,
  CuboidCollider,
  CylinderCollider,
  HeightfieldCollider,
  RigidBody,
  TrimeshCollider,
} from "@react-three/rapier"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js"

import { CASTLE_SCALE, CASTLE_URL } from "@/components/world/castle"
import { castleAt } from "@/components/world/places"
import {
  barrels,
  fences,
  lampPosts,
  SIGNPOST,
  TELESCOPE,
} from "@/components/world/props"
import {
  ISLAND_RADIUS,
  pastStreet,
  places,
  QUAY_EDGE,
  QUAY_HEIGHT,
  shoreOffset,
  terrainHeight,
} from "@/components/world/terrain-shape"
import {
  atOrigin,
  JETTY_LENGTH,
  jetty,
  ship,
  street,
  TOWN_URL,
} from "@/components/world/town"
import { cottageSpot } from "@/components/world/town-plan"
import { plant, TREES_URL } from "@/components/world/trees"

import { between, reached, useGameStore } from "@/stores/game-store"

import {
  barSpot,
  berthYaw,
  boxSpot,
  clothPile,
  gifts,
  rigSpot,
  ROOM,
  seats,
  stall,
  theatre,
  wallSpot,
  yard,
} from "./places"
import { stage } from "./stage"
import { fanAt, hostAt, lanAt } from "./whereabouts"

// Everything the apprentice can stand on or bump into. None of it is drawn.
// `blockers` collects plain meshes that also keep the camera from passing
// through walls.
type Blockers = RefObject<THREE.Mesh[]>

const EXTENT = ISLAND_RADIUS + 6

// The ground's surface as a square grid, `cells` cells to a side.
function groundGrid(cells: number) {
  const heights: number[] = []
  for (let i = 0; i <= cells; i++) {
    for (let j = 0; j <= cells; j++) {
      const x = (i / cells - 0.5) * EXTENT * 2
      const z = (j / cells - 0.5) * EXTENT * 2
      heights.push(terrainHeight(x, z))
    }
  }
  return heights
}

function Blocker({
  geometry,
  blockers,
  ...place
}: {
  geometry: THREE.BufferGeometry
  blockers: Blockers
  position?: THREE.Vector3
  yaw?: number
}) {
  const ref = useRef<THREE.Mesh>(null)
  useEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const list = blockers.current
    list.push(mesh)
    return () => void list.splice(list.indexOf(mesh), 1)
  }, [blockers])
  return (
    <mesh
      ref={ref}
      geometry={geometry}
      position={place.position}
      rotation-y={place.yaw ?? 0}
      visible={false}
    />
  )
}

const GROUND_CELLS = 220

function Ground() {
  const heights = useMemo(() => groundGrid(GROUND_CELLS), [])
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <HeightfieldCollider
          args={[
            GROUND_CELLS,
            GROUND_CELLS,
            heights,
            { x: EXTENT * 2, y: 1, z: EXTENT * 2 },
          ]}
        />
      </RigidBody>
    </>
  )
}

// --- The water's edge. ------------------------------------------------------

// How deep someone can wade before the shore turns them back.
const WADE = -0.32
// Half the width of the jetty's deck, inside its posts.
const DECK = 1.1

const jettyOut = new THREE.Vector3(Math.sin(jetty.yaw), 0, Math.cos(jetty.yaw))
const jettySide = new THREE.Vector3(jettyOut.z, 0, -jettyOut.x)

// Where a point lies on the jetty: how far along it from its middle, and how
// far to the side.
function onJetty(x: number, z: number) {
  const dx = x - jetty.position.x
  const dz = z - jetty.position.z
  const along = dx * jettyOut.x + dz * jettyOut.z
  const across = dx * jettySide.x + dz * jettySide.z
  return { along, across }
}

// An unseen wall standing where the water gets too deep, all the way round
// the island and along the quay, open only where the jetty begins. It is
// traced over a grid of ground heights, one cell at a time. Along the quay it
// follows the outside of the kerb: the ground drops away further in, and a wall
// there would leave a ledge behind it that nobody gets back from.
function shoreWall() {
  const cells = 144
  const size = (EXTENT * 2) / cells
  const at = (i: number) => i * size - EXTENT
  const height = groundGrid(cells).map((ground, k) => {
    const x = at(Math.floor(k / (cells + 1)))
    const z = at(k % (cells + 1))
    if (pastStreet(x, z) > 0) return ground
    return Math.max(ground, WADE + QUAY_EDGE - shoreOffset(x, z))
  })
  const h = (i: number, j: number) => height[i * (cells + 1) + j]
  const vertices: number[] = []
  const wall = (a: number[], b: number[]) => {
    const middle = onJetty((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    // The jetty's near end overlaps the quay's edge.
    const mouth = Math.abs(middle.across) < DECK + 0.1
    if (mouth && Math.abs(middle.along) < JETTY_LENGTH / 2 + 1) return
    const [ax, az] = a
    const [bx, bz] = b
    vertices.push(ax, -3, az, bx, -3, bz, bx, 4, bz)
    vertices.push(ax, -3, az, bx, 4, bz, ax, 4, az)
  }
  for (let i = 0; i < cells; i++) {
    for (let j = 0; j < cells; j++) {
      const corners = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ]
      const crossings: number[][] = []
      corners.forEach(([ai, aj], k) => {
        const [bi, bj] = corners[(k + 1) % 4]
        const a = h(ai, aj)
        const b = h(bi, bj)
        if (a < WADE === b < WADE) return
        const t = (WADE - a) / (b - a)
        crossings.push([at(ai + (bi - ai) * t), at(aj + (bj - aj) * t)])
      })
      for (let k = 0; k + 1 < crossings.length; k += 2)
        wall(crossings[k], crossings[k + 1])
    }
  }
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint32Array(vertices.length / 3).map((_, i) => i),
  }
}

function Shore() {
  const { vertices, indices } = useMemo(() => shoreWall(), [])
  const rail = JETTY_LENGTH / 2 + 0.5
  return (
    <RigidBody type="fixed" colliders={false} userData={{ unseen: true }}>
      <TrimeshCollider args={[vertices, indices]} />
      <group position={jetty.position} rotation-y={jetty.yaw}>
        {[-1, 1].map((side) => (
          <CuboidCollider
            key={side}
            args={[0.1, 2, rail - 0.4]}
            position={[side * (DECK + 0.1), 3.4, 0.4]}
          />
        ))}
        <CuboidCollider
          args={[DECK, 2, 0.1]}
          position={[0, 3.4, JETTY_LENGTH / 2 - 0.05]}
        />
      </group>
    </RigidBody>
  )
}

// --- Houses, the quay and trees, taken from their own models. ---------------

// The outline of a model at the height of someone walking past, pulled up
// into a smooth-sided block. Eaves, steps and carvings don't catch on it.
function footprint(
  model: THREE.Object3D,
  from: number,
  to: number,
  tall: number
) {
  model.updateMatrixWorld(true)
  const seen = new Map<string, THREE.Vector2>()
  const at = new THREE.Vector3()
  model.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return
    const points = mesh.geometry.attributes.position
    for (let i = 0; i < points.count; i++) {
      at.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld)
      if (at.y < from || at.y > to) continue
      const key = `${Math.round(at.x * 20)},${Math.round(at.z * 20)}`
      if (!seen.has(key)) seen.set(key, new THREE.Vector2(at.x, at.z))
    }
  })
  return new ConvexGeometry(
    [...seen.values()].flatMap(({ x, y }) => [
      new THREE.Vector3(x, -0.5, y),
      new THREE.Vector3(x, tall, y),
    ])
  )
}

const pointsOf = (geometry: THREE.BufferGeometry) =>
  geometry.attributes.position.array as Float32Array

// The ship from keel to mast, so the camera on the jetty stays out of its sails.
const hull = new THREE.BoxGeometry(6.4, 7, 3.1)

export function TownSolids({ blockers }: { blockers: Blockers }) {
  const { scene } = useGLTF(TOWN_URL, false, true)
  useEffect(() => {
    stage.solid = true
    return () => void (stage.solid = false)
  }, [])
  const { houses, quay } = useMemo(() => {
    const piece = (name: string) =>
      atOrigin(scene.children.find((child) => child.name === name)!)
    const houses = [...street, { name: "cottage", ...cottageSpot }].map(
      (house) => ({
        ...house,
        block: footprint(piece(house.name), 0.12, 1.3, 3.6),
      })
    )
    const vertices: number[] = []
    const at = new THREE.Vector3()
    const model = piece("quay")
    model.updateMatrixWorld(true)
    model.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh)) return
      const flat = mesh.geometry.index
        ? mesh.geometry.toNonIndexed()
        : mesh.geometry
      const points = flat.attributes.position
      for (let i = 0; i < points.count; i++)
        at.fromBufferAttribute(points, i)
          .applyMatrix4(mesh.matrixWorld)
          .toArray(vertices, vertices.length)
    })
    return {
      houses,
      quay: {
        vertices: new Float32Array(vertices),
        indices: new Uint32Array(vertices.length / 3).map((_, i) => i),
      },
    }
  }, [scene])
  return (
    <>
      <Blocker geometry={hull} {...ship} blockers={blockers} />
      <RigidBody type="fixed" colliders={false}>
        <TrimeshCollider args={[quay.vertices, quay.indices]} />
        {/* The jetty's planks, as one flat board. */}
        <CuboidCollider
          args={[1.5, 0.15, JETTY_LENGTH / 2]}
          position={jetty.position.clone().setY(jetty.position.y + 2.03)}
          rotation={[0, jetty.yaw, 0]}
        />
        {houses.map(({ name, position, yaw, block }) => (
          <ConvexHullCollider
            key={name}
            args={[pointsOf(block)]}
            position={position}
            rotation={[0, yaw, 0]}
          />
        ))}
      </RigidBody>
      {houses.map(({ name, position, yaw, block }) => (
        <Blocker
          key={name}
          geometry={block}
          position={position}
          yaw={yaw}
          blockers={blockers}
        />
      ))}
    </>
  )
}

// How thick a trunk is and where it stands in its model, from the wood just
// above the ground. The middle value, so roots and low branches don't count.
function trunkOf(tree: THREE.Object3D, from: number, to: number) {
  tree.updateMatrixWorld(true)
  const wood: THREE.Vector2[] = []
  const at = new THREE.Vector3()
  tree.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return
    if ((mesh.material as THREE.Material).name.startsWith("Leaves")) return
    const points = mesh.geometry.attributes.position
    for (let i = 0; i < points.count; i++) {
      at.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld)
      if (at.y > from && at.y < to) wood.push(new THREE.Vector2(at.x, at.z))
    }
  })
  const middle = (values: number[]) =>
    values.sort((a, b) => a - b)[values.length >> 1] ?? 0
  const x = middle(wood.map((point) => point.x))
  const z = middle(wood.map((point) => point.y))
  const radius = middle(wood.map((p) => Math.hypot(p.x - x, p.y - z)))
  return { x, z, radius }
}

// Trunks only: bushes give way.
export function TreeSolids() {
  const { scene } = useGLTF(TREES_URL, false, true)
  const trunks = useMemo(() => {
    const at = new THREE.Vector3()
    const turn = new THREE.Quaternion()
    const size = new THREE.Vector3()
    return [...plant()].flatMap(([name, spots]) => {
      const model = scene.getObjectByName(name)?.clone()
      if (!model || name.startsWith("Bush")) return []
      model.position.set(0, 0, 0)
      spots[0].decompose(at, turn, size)
      const { x, z, radius } = trunkOf(model, 0.2 / size.y, 0.9 / size.y)
      return spots.map((spot) => {
        spot.decompose(at, turn, size)
        return {
          at: new THREE.Vector3(x, 0, z).applyMatrix4(spot),
          radius: Math.max(0.1, radius * size.x),
        }
      })
    })
  }, [scene])
  return (
    <RigidBody type="fixed" colliders={false}>
      {trunks.map(({ at, radius }, i) => (
        <CylinderCollider
          key={i}
          args={[2, radius]}
          position={[at.x, at.y + 1.5, at.z]}
        />
      ))}
    </RigidBody>
  )
}

const lookoutThing = ([dx, dz]: readonly [number, number]) => {
  const x = places.lookout.x + dx
  const z = places.lookout.z + dz
  return [x, terrainHeight(x, z) + 1, z] as const
}

function SmallThings() {
  return (
    <RigidBody type="fixed" colliders={false}>
      {lampPosts.map(([x, , z], i) => (
        <CylinderCollider
          key={i}
          args={[1.4, 0.12]}
          position={[x, QUAY_HEIGHT + 1.4, z]}
        />
      ))}
      {barrels.map((position, i) => (
        <CylinderCollider key={i} args={[0.7, 0.3]} position={position} />
      ))}
      <CylinderCollider args={[1, 0.45]} position={lookoutThing(TELESCOPE)} />
      <CylinderCollider args={[1.4, 0.12]} position={lookoutThing(SIGNPOST)} />
      {fences.map(({ from, to }, i) => {
        const x = (from[0] + to[0]) / 2
        const z = (from[1] + to[1]) / 2
        const length = Math.hypot(to[0] - from[0], to[1] - from[1])
        return (
          <CuboidCollider
            key={i}
            args={[length / 2, 1.6, 0.06]}
            position={[x, terrainHeight(x, z), z]}
            rotation={[0, Math.atan2(from[1] - to[1], to[0] - from[0]), 0]}
          />
        )
      })}
    </RigidBody>
  )
}

// --- The castle. ------------------------------------------------------------

// One foot of the castle, seen from above.
export type Foot = { x: number; z: number; radius: number }

// Its feet push people aside (`feetRef`, read by the player). The heap above
// clears a walker's head, so people can pass between its legs, but the camera
// has to stay out of it.
export function CastleSolids({
  shinsRef,
  feetRef,
  blockers,
}: {
  shinsRef: RefObject<THREE.Object3D[]>
  feetRef: RefObject<Foot[]>
  blockers: Blockers
}) {
  const { scene } = useGLTF(CASTLE_URL, false, true)
  const heap = useRef<THREE.Group>(null)
  const hull = useMemo(() => {
    const body = scene.getObjectByName("body")!
    body.updateWorldMatrix(true, true)
    const points: THREE.Vector3[] = []
    body.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh)) return
      const at = mesh.geometry.attributes.position
      const step = Math.ceil(at.count / 1500)
      for (let i = 0; i < at.count; i += step) {
        const point = new THREE.Vector3()
          .fromBufferAttribute(at, i)
          .applyMatrix4(mesh.matrixWorld)
        if (point.y > 0.95) points.push(point)
      }
    })
    return new ConvexGeometry(points)
  }, [scene])

  // The middle of each shin, in its own coordinates.
  const middles = useRef<THREE.Vector3[]>([])
  const at = useRef(new THREE.Vector3())
  useFrame(() => {
    if (heap.current) {
      const { pose, time } = stage.castle
      if (pose) heap.current.position.copy(pose.at)
      heap.current.rotation.y = pose
        ? pose.yaw
        : castleAt(time, heap.current.position).yaw
    }
    shinsRef.current.forEach((shin, i) => {
      if (!middles.current[i]) {
        shin.updateWorldMatrix(true, true)
        const box = new THREE.Box3().setFromObject(shin, true)
        const middle = box.getCenter(new THREE.Vector3())
        middles.current[i] = shin.worldToLocal(middle)
      }
      const { x, z } = at.current
        .copy(middles.current[i])
        .applyMatrix4(shin.matrixWorld)
      feetRef.current[i] = { x, z, radius: 0.8 }
    })
  }, -4)

  return (
    <group ref={heap} scale={CASTLE_SCALE}>
      <Blocker geometry={hull} blockers={blockers} />
    </group>
  )
}

// What the later chapters put in the way, while it is there.
function Later() {
  const step = useGameStore((state) => state.step)
  const aboard = useGameStore((state) => state.aboard)
  const block = (
    key: string,
    { x, y, z }: THREE.Vector3,
    size: [number, number, number],
    yaw = 0
  ) => (
    <CuboidCollider
      key={key}
      args={size}
      position={[x, y + size[1], z]}
      rotation={[0, yaw, 0]}
    />
  )
  const round = (key: string, { x, y, z }: THREE.Vector3, radius: number) => (
    <CylinderCollider
      key={key}
      args={[0.7, radius]}
      position={[x, y + 0.7, z]}
    />
  )
  const solids = [
    block("bar", barSpot.position, [0.65, 0.5, 0.25], barSpot.yaw),
    ...seats.flatMap(({ position, yaw, bench }, i) =>
      bench ? [block(`bench${i}`, position, [0.57, 0.17, 0.16], yaw)] : []
    ),
  ]
  if (reached("fog", step)) {
    solids.push(
      block("box", boxSpot, [0.32, 0.6, 0.27], berthYaw),
      block("rig", rigSpot, [0.27, 0.6, 0.32], berthYaw)
    )
  }
  if (reached("wind", step)) {
    for (const [i, x, z] of [
      [0, -1.05, 0.1],
      [1, 0, -0.35],
      [2, 1.1, 0.15],
    ])
      solids.push(round(`vat${i}`, yard.at(x, 0, z), 0.38))
    solids.push(
      block("cloth", clothPile.position, [0.47, 0.35, 0.22], clothPile.yaw)
    )
    solids.push(block("wall", wallSpot.position, [1, 0.9, 0.12], wallSpot.yaw))
  }
  if (between("show", "climb", step))
    solids.push(
      block("stage", theatre.at(0, 0, -0.3), [1.28, 0.9, 0.5], theatre.yaw)
    )
  if (between("offers", "drive", step))
    solids.push(
      block("stove", gifts.aunt.position, [0.57, 0.9, 0.45], gifts.aunt.yaw),
      block("boiler", gifts.fan.position, [0.85, 0.7, 0.55], gifts.fan.yaw),
      block("pipe", gifts.lan.position, [1.9, 0.27, 0.28], gifts.lan.yaw)
    )
  // Nobody can be walked through. Those sitting in a boat are out of reach.
  for (const [who, at] of Object.entries({
    fan: step === "drive" ? null : fanAt(step, aboard),
    lan: lanAt(step, aboard),
    host: hostAt(step, aboard),
  }))
    if (at) solids.push(round(`${who}-${at.yaw}`, at.position, 0.26))
  // Remade whenever something comes or goes.
  return (
    <RigidBody
      key={solids.map(({ key }) => key).join()}
      type="fixed"
      colliders={false}
    >
      {solids}
      {/* The floor of the room in the castle. */}
      <CuboidCollider
        args={[3, 0.2, 3]}
        position={[ROOM.x, ROOM.y - 0.2, ROOM.z]}
      />
    </RigidBody>
  )
}

// 秋姨's stove and table, her sign, the recipe stand and 秋姨 herself.
function Kitchen() {
  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={stall.position}
      rotation={[0, stall.yaw, 0]}
    >
      <CuboidCollider args={[0.45, 0.6, 0.3]} position={[0, 0.6, 0]} />
      <CuboidCollider args={[0.37, 0.6, 0.26]} position={[0.86, 0.6, 0]} />
      <CylinderCollider args={[1, 0.08]} position={[1.55, 1, 0.1]} />
      <CylinderCollider args={[0.6, 0.2]} position={[-0.95, 0.6, -0.4]} />
      <CylinderCollider args={[0.6, 0.24]} position={[-0.1, 0.6, -0.58]} />
    </RigidBody>
  )
}

export function IslandSolids() {
  return (
    <>
      <Kitchen />
      <Later />
      <Ground />
      <Shore />
      <SmallThings />
    </>
  )
}
