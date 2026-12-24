import { useGLTF } from "@react-three/drei"
import { createPortal, useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js"

import { terrainHeight } from "@/components/world/terrain-shape"

import { lit } from "./apprentice"
import { between, useGameStore } from "@/stores/game-store"

import { atStall, gifts, stall, waiting } from "./places"
import { stage } from "./stage"

// 秋姨, from the same free packs as the apprentice (aunt.mjs), with a long
// skirt, an apron and a kerchief of her own.
const MODEL_URL = "/models/aunt.glb"
useGLTF.preload(MODEL_URL, false, true)
const SCALE = 0.6

const { damp } = THREE.MathUtils

export const cloth = (color: string) =>
  lit(
    new THREE.MeshStandardMaterial({
      color,
      roughness: 1,
      side: THREE.DoubleSide,
    })
  )
const wool = cloth("#4f6168")
const linen = cloth("#e4d8bd")
const madder = cloth("#a5452f")

// Beside something, on the ground: so far to its side and to its front.
export function standBy(
  at: THREE.Vector3,
  yaw: number,
  side: number,
  front: number
) {
  const spot = new THREE.Vector3(side, 0, front)
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
    .add(at)
  return spot.setY(terrainHeight(spot.x, spot.z))
}

// Standing at ease, they put a foot forward, straight through a skirt. This
// keeps the legs together under it, near the way the model was built.
export function legs(model: THREE.Object3D) {
  const bones = ["thigh_l", "thigh_r", "calf_l", "calf_r"].flatMap((name) => {
    const bone = model.getObjectByName(name)
    return bone ? [{ bone, rest: bone.quaternion.clone() }] : []
  })
  return () => {
    for (const { bone, rest } of bones) bone.quaternion.slerp(rest, 0.85)
  }
}

// Cloth hanging in folds from the waist. `arc` leaves part of it open.
export function folds(
  waist: number,
  hem: number,
  length: number,
  depth: number,
  arc = Math.PI * 2
) {
  const geometry = new THREE.CylinderGeometry(
    waist,
    hem,
    length,
    72,
    8,
    true,
    -arc / 2,
    arc
  )
  const at = geometry.attributes.position
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i)
    const z = at.getZ(i)
    const down = 0.5 - at.getY(i) / length
    const around = Math.atan2(x, z)
    const fold = 1 + Math.cos(around * 13) * depth * down
    // Fuller over the hips, flatter front to back.
    const hips = 1 + Math.sin(Math.min(1, down * 2.4) * Math.PI * 0.5) * 0.14
    at.setXYZ(i, x * fold * hips, at.getY(i), z * fold * hips * 0.86)
  }
  geometry.computeVertexNormals()
  return geometry
}
const skirt = folds(0.165, 0.33, 0.8, 0.045)
const apron = folds(0.172, 0.325, 0.62, 0.03, 2)
const ties = new THREE.TorusGeometry(0.185, 0.016, 8, 40)
const kerchief = new THREE.SphereGeometry(
  0.128,
  32,
  20,
  0,
  Math.PI * 2,
  0,
  Math.PI * 0.56
)

const HEAD = "Head"

// Behind her stove, beside what she has brought to the castle, or on the
// beach, waving it off.
const atWork = { position: atStall(-0.1, 0, -0.6), yaw: stall.yaw }
const byGift = {
  position: standBy(gifts.aunt.position, gifts.aunt.yaw, 0.95, 0.35),
  yaw: gifts.aunt.yaw,
}
const onBeach = { position: waiting.aunt, yaw: -2.4 }

export function Aunt() {
  const { scene, animations } = useGLTF(MODEL_URL, false, true)
  const { model, mixer, actions, bones, together } = useMemo(() => {
    const model = clone(scene)
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.material = lit(object.material as THREE.MeshStandardMaterial)
      object.castShadow = true
      object.receiveShadow = true
      object.frustumCulled = false
    })
    const mixer = new THREE.AnimationMixer(model)
    const action = (name: string) =>
      mixer
        .clipAction(animations.find((clip) => clip.name === name)!)
        .setEffectiveWeight(name === "idle" ? 1 : 0)
    return {
      model,
      mixer,
      actions: { idle: action("idle"), talk: action("talk") },
      bones: {
        hips: model.getObjectByName("pelvis")!,
        chest: model.getObjectByName("spine_02")!,
        head: model.getObjectByName(HEAD)!,
      },
      together: legs(model),
    }
  }, [scene, animations])

  useEffect(() => {
    actions.idle.play()
    actions.talk.play()
    return () => void mixer.stopAllAction()
  }, [actions, mixer])

  const pose = useRef({ busy: 0, turn: 0, bend: 0, yaw: 0 })
  const root = useRef<THREE.Group>(null)
  const step = useGameStore((state) => state.step)
  const spot =
    step === "drive"
      ? onBeach
      : between("offers", "drive", step)
        ? byGift
        : atWork
  useFrame((_, frame) => {
    const delta = Math.min(frame, 0.1)
    const now = performance.now() / 1000
    const { act } = stage.aunt
    const cooking = act === "cook" || act === "look" || act === "start"
    const p = pose.current
    p.busy = damp(p.busy, act === "talk" || cooking ? 1 : 0, 6, delta)
    p.turn = damp(p.turn, act === "look" ? 1 : 0, 5, delta)
    p.bend = damp(p.bend, act === "start" ? 1.5 : cooking ? 1 : 0, 6, delta)
    actions.talk.setEffectiveWeight(p.busy)
    actions.idle.setEffectiveWeight(1 - p.busy)
    actions.talk.setEffectiveTimeScale(act === "talk" ? 1 : 0.55)
    mixer.update(delta)
    together()
    // On top of the borrowed movements: bent over the pan, or looking back at
    // the recipe with her whole upper body.
    bones.chest.rotateX(p.bend * 0.16)
    bones.chest.rotateY(-p.turn * 0.55)
    bones.head.rotateX(p.bend * 0.2 - p.turn * 0.15)
    bones.head.rotateY(-p.turn * 0.75)
    if (cooking && !p.turn) bones.chest.rotateY(Math.sin(now * 3.4) * 0.05)
    // Otherwise she faces whoever has come.
    if (root.current) {
      const at = stage.castle.pose?.at ?? stage.hero.at
      const { x, z } = root.current.position
      const far = Math.hypot(at.x - x, at.z - z)
      const near = far < (stage.castle.pose ? 40 : 4)
      const to = Math.atan2(at.x - x, at.z - z) - spot.yaw
      const off = Math.atan2(Math.sin(to), Math.cos(to))
      const wish = near && !cooking ? THREE.MathUtils.clamp(off, -0.9, 0.9) : 0
      p.yaw = damp(p.yaw, wish, 4, delta)
      root.current.rotation.y = spot.yaw + p.yaw
    }
  })

  return (
    <group ref={root} position={spot.position} scale={SCALE}>
      <primitive object={model} />
      {createPortal(
        <group>
          <mesh
            geometry={skirt}
            material={wool}
            position={[0, -0.32, 0]}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={apron}
            material={linen}
            position={[0, -0.235, 0.012]}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={ties}
            material={linen}
            position={[0, 0.075, 0]}
            rotation-x={Math.PI / 2}
            scale={[1, 0.86, 1]}
          />
        </group>,
        bones.hips
      )}
      {createPortal(
        <group position={[0, 0.085, 0.012]}>
          <mesh
            geometry={kerchief}
            material={madder}
            rotation-x={-0.5}
            scale={[0.96, 1.02, 1.12]}
            castShadow
          />
          <mesh
            material={madder}
            position={[0, -0.05, -0.135]}
            rotation-x={0.5}
            scale={[1, 1.5, 0.6]}
          >
            <coneGeometry args={[0.045, 0.1, 12]} />
          </mesh>
        </group>,
        bones.head
      )}
    </group>
  )
}
