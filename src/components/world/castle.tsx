import { Cloud, Clouds, useGLTF } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"

import { Arriving } from "./arriving"
import { SmokeMaterial } from "./daylight"
import { paint } from "./parts"
import { castleAt } from "./places"
import { LITE, weathered } from "./weathered"

type Vec3 = [number, number, number]

export const CASTLE_URL = LITE
  ? "/models/castle-lite.glb"
  : "/models/castle.glb"

// The walking castle is a downloaded model (cadnav.com, credited in
// `credits`), cut down for the web. In its own units it faces +x, stands on
// y = 0 and is about 9 tall. The body is one node; the tail fan and the thigh
// and shin of each leg are nodes of their own, with their origin on the joint
// they turn about.
export const CASTLE_SCALE = 1.8

// Chimney mouths on the model.
const CHIMNEYS: Vec3[] = [
  [-3.44, 9.08, 1.51],
  [-2.82, 8.82, 0.43],
  [-2.23, 7.86, -0.18],
]

// Diagonal pairs of legs step together. Speed and swing are matched to the
// castle's pace round the island, so the planted feet barely slide.
const STRIDE = 1.3
const SWING = 0.2
const LEGS = [
  { name: "leg_front_left", phase: 0 },
  { name: "leg_rear_right", phase: 0 },
  { name: "leg_front_right", phase: Math.PI },
  { name: "leg_rear_left", phase: Math.PI },
]

function useCastleModel() {
  // No Draco, and the Meshopt decoder is bundled, so nothing loads from a CDN.
  const { scene } = useGLTF(CASTLE_URL, false, true)
  return useMemo(() => {
    const model = scene.clone(true)
    // Swap the file's materials for weathered paint, keeping its textures.
    // Windows take the shared glass, which lights up after dark.
    const painted = new Map<string, THREE.Material>()
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const source = object.material as THREE.MeshStandardMaterial
      let material = painted.get(source.name)
      if (!material) {
        material =
          source.name === "window"
            ? paint.glass
            : weathered(source, {
                rust: source.name.startsWith("metal") ? 1 : 0,
                relief: !LITE,
              })
        painted.set(source.name, material)
      }
      object.material = material
      object.castShadow = true
      object.receiveShadow = true
    })
    const legs = LEGS.map(({ name, phase }) => {
      const thigh = model.getObjectByName(`${name}_thigh`)!
      const shin = model.getObjectByName(`${name}_shin`)!
      thigh.attach(shin)
      return { thigh, shin, phase, rest: thigh.position.y }
    })
    return { model, legs, fan: model.getObjectByName("fan")! }
  }, [scene])
}

useGLTF.preload(CASTLE_URL, false, true)

// `shinsRef` hands over the four lower legs, so the game can keep people from
// walking through them.
// `walk` lets the game decide how far the castle has walked, and how much
// smoke is left; without it the castle follows the clock.
export function Castle({
  shinsRef,
  walk,
}: {
  shinsRef?: RefObject<THREE.Object3D[]>
  walk?: { time: number; smoke: number }
}) {
  const root = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const smoke = useRef<THREE.Group>(null)
  const castle = useCastleModel()
  const moving = useRef(castle)
  useEffect(() => {
    if (shinsRef) shinsRef.current = castle.legs.map((leg) => leg.shin)
  }, [castle, shinsRef])

  useFrame((state) => {
    const t = walk ? walk.time : state.clock.elapsedTime
    if (walk)
      smoke.current?.children.forEach((cloud) =>
        cloud.scale.setScalar(Math.max(0.001, walk.smoke))
      )
    if (root.current) {
      root.current.rotation.y = castleAt(t, root.current.position).yaw
    }
    const step = t * STRIDE
    // The heap rides highest as the planted legs pass under it, and rolls a
    // little from side to side.
    if (body.current) {
      body.current.position.y = -0.05 * Math.sin(step) ** 2
      body.current.rotation.x = Math.sin(step) * 0.018
      body.current.rotation.z = Math.cos(step * 2) * 0.008
    }
    const { legs, fan } = moving.current
    for (const { thigh, shin, phase, rest } of legs) {
      const swing = step + phase
      // The foot is in the air while the leg swings forward.
      const lift = Math.max(0, Math.cos(swing))
      thigh.rotation.z = Math.sin(swing) * SWING
      thigh.position.y = rest + lift * 0.12
      shin.rotation.z = -lift * 0.4
    }
    fan.rotation.x = t * 0.7
  })

  return (
    <group ref={root} scale={CASTLE_SCALE}>
      <group ref={body}>
        <primitive object={castle.model} />
        {/* Calcifer's fire behind the teeth: dark by day, lit after dusk. */}
        <mesh
          material={paint.glass}
          position={[1.5, 3.05, 0]}
          scale={[0.8, 0.5, 0.9]}
        >
          <sphereGeometry args={[1, 20, 14]} />
        </mesh>
        <Arriving>
          <Clouds
            texture="/textures/cloud.png"
            limit={70}
            material={SmokeMaterial}
          >
            <group ref={smoke}>
              {CHIMNEYS.map(([x, y, z], i) => (
                <Cloud
                  key={i}
                  seed={3 + i * 5}
                  segments={12 - i * 3}
                  bounds={[0.5, 1.4, 0.5]}
                  volume={1.5 - i * 0.35}
                  growth={3}
                  speed={0.5}
                  opacity={0.8}
                  color="#f6f3ee"
                  position={[x, y + 1.3, z]}
                />
              ))}
            </group>
          </Clouds>
        </Arriving>
      </group>
    </group>
  )
}
