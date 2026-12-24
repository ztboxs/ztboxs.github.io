import { useGLTF } from "@react-three/drei"
import { createPortal, useFrame } from "@react-three/fiber"
import { type ReactNode, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js"

import type { Speaker } from "@/content/story"
import { between, reached, useGameStore } from "@/stores/game-store"

import { lit } from "./apprentice"
import { cloth, folds, standBy } from "./aunt"
import { berthYaw, fanSeat, gifts, theatre, waiting, yard } from "./places"
import { stage } from "./stage"
import { Thing } from "./things"

// The other three people on the island, from the same free packs (people.mjs).
const SCALE = 0.6
const { damp, clamp } = THREE.MathUtils
const MODELS = {
  fan: "/models/fan.glb",
  lan: "/models/lan.glb",
  host: "/models/host.glb",
}
Object.values(MODELS).forEach((url) => useGLTF.preload(url, false, true))

type Place = { position: THREE.Vector3; yaw: number; seated?: boolean }

function Person({
  who,
  place,
  hips,
  head,
  hand,
}: {
  who: keyof typeof MODELS & Speaker
  place: Place
  // Things worn or held, hung on their bones.
  hips?: ReactNode
  head?: ReactNode
  hand?: ReactNode
}) {
  const { scene, animations } = useGLTF(MODELS[who], false, true)
  const { model, mixer, actions, bones } = useMemo(() => {
    const model = clone(scene)
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.material = lit(object.material as THREE.MeshStandardMaterial)
      object.castShadow = true
      object.receiveShadow = true
      object.frustumCulled = false
    })
    const mixer = new THREE.AnimationMixer(model)
    const action = (name: string) => {
      const clip = animations.find((clip) => clip.name === name)
      return clip && mixer.clipAction(clip).setEffectiveWeight(0)
    }
    return {
      model,
      mixer,
      actions: {
        idle: action("idle"),
        talk: action("talk"),
        sit: action("sit"),
        sitTalk: action("sit-talk"),
      },
      bones: {
        hips: model.getObjectByName("pelvis")!,
        head: model.getObjectByName("Head")!,
        hand: model.getObjectByName("hand_r")!,
      },
    }
  }, [scene, animations])
  useEffect(() => {
    Object.values(actions).forEach((action) => action?.play())
    return () => void mixer.stopAllAction()
  }, [actions, mixer])

  const root = useRef<THREE.Group>(null)
  const pose = useRef({ talk: 0, yaw: 0 })
  useFrame((_, frame) => {
    const delta = Math.min(frame, 0.1)
    const p = pose.current
    p.talk = damp(p.talk, stage.speaking === who ? 1 : 0, 6, delta)
    const [still, moving] = place.seated
      ? [actions.sit, actions.sitTalk]
      : [actions.idle, actions.talk]
    for (const action of Object.values(actions))
      action?.setEffectiveWeight(
        action === moving ? p.talk : action === still ? 1 - p.talk : 0
      )
    mixer.update(delta)
    // Turning towards whoever has come: all of someone standing, only the
    // head of someone sitting.
    const at = stage.castle.pose?.at ?? stage.hero.at
    const { x, z } = place.position
    const to = Math.atan2(at.x - x, at.z - z) - place.yaw
    const off = Math.atan2(Math.sin(to), Math.cos(to))
    const near = Math.hypot(at.x - x, at.z - z) < (stage.castle.pose ? 40 : 4.5)
    const most = place.seated ? 1.1 : 1.6
    const wish =
      near && (!place.seated || stage.speaking) ? clamp(off, -most, most) : 0
    p.yaw = damp(p.yaw, wish, 4, delta)
    if (place.seated) bones.head.rotateY(p.yaw * 0.75)
    if (root.current)
      root.current.rotation.y = place.yaw + (place.seated ? 0 : p.yaw)
  })

  return (
    <group ref={root} position={place.position} scale={SCALE}>
      <primitive object={model} />
      {hips && createPortal(hips, bones.hips)}
      {head && createPortal(head, bones.head)}
      {hand && createPortal(hand, bones.hand)}
    </group>
  )
}

// --- 老帆: a sailor's cap, and a mug he puts down when he has something to say.
const navy = cloth("#2f4257")
const brass = cloth("#b98f45")
const crown = new THREE.SphereGeometry(0.122, 30, 14, 0, Math.PI * 2, 0, 1.35)
const band = new THREE.CylinderGeometry(0.121, 0.123, 0.045, 32, 1, true)
const peak = new THREE.CylinderGeometry(
  0.1,
  0.112,
  0.012,
  24,
  1,
  false,
  -1.25,
  2.5
)

function Cap() {
  return (
    <group position={[0, 0.115, 0.014]} rotation-x={-0.1}>
      <mesh
        geometry={crown}
        material={navy}
        scale={[1, 0.62, 1.1]}
        castShadow
      />
      <mesh geometry={band} material={navy} scale={[1, 1, 1.1]} />
      <mesh
        geometry={peak}
        material={navy}
        position={[0, -0.016, 0.052]}
        rotation-x={0.22}
        castShadow
      />
      <mesh position={[0, 0.006, 0.136]} material={brass}>
        <sphereGeometry args={[0.012, 10, 8]} />
      </mesh>
    </group>
  )
}

function HeldMug() {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    if (ref.current) ref.current.visible = !stage.berth.mug
  })
  return (
    <group ref={ref} position={[0, 0.09, 0.05]} scale={1 / SCALE}>
      <Thing name="mug" />
    </group>
  )
}

const cap = <Cap />
const mug = <HeldMug />

function Fan() {
  const step = useGameStore((state) => state.step)
  const aboard = useGameStore((state) => state.aboard)
  const place: Place | null = !reached("fog", step)
    ? null
    : between("offers", "drive", step)
      ? {
          position: standBy(gifts.fan.position, gifts.fan.yaw, 1.05, 0.75),
          yaw: gifts.fan.yaw,
        }
      : step === "drive"
        ? aboard.includes("fan")
          ? null
          : {
              position: waiting.fan.clone().setY(0.12),
              yaw: Math.PI,
              seated: true,
            }
        : step === "free" && aboard.includes("fan")
          ? null
          : { position: fanSeat, yaw: berthYaw + 0.55, seated: true }
  if (!place) return null
  return <Person who="fan" place={place} head={cap} hand={mug} />
}

// --- 阿蓝: a long apron stained with every colour she has mixed. ------------------
const indigo = cloth("#33527f")
const linen = cloth("#d9cdb4")
const skirt = folds(0.15, 0.3, 0.72, 0.045)
const apron = folds(0.158, 0.3, 0.6, 0.03, 2.1)
const stains = [
  { at: [0.07, -0.2, 0.262], size: 0.035, paint: cloth("#a5452f") },
  { at: [-0.06, -0.33, 0.268], size: 0.045, paint: indigo },
  { at: [0.02, -0.42, 0.272], size: 0.026, paint: cloth("#c9942e") },
] as const
const dress = (
  <group>
    <mesh
      geometry={skirt}
      material={indigo}
      position={[0, -0.27, 0]}
      castShadow
      receiveShadow
    />
    <mesh
      geometry={apron}
      material={linen}
      position={[0, -0.21, 0.012]}
      castShadow
      receiveShadow
    />
    {stains.map(({ at, size, paint }) => (
      <mesh
        key={size}
        position={[at[0], at[1], at[2] * (0.62 - at[1] * 0.75)]}
        rotation-x={-0.18}
        scale={[1, 1.3, 0.25]}
        material={paint}
      >
        <sphereGeometry args={[size, 14, 10]} />
      </mesh>
    ))}
  </group>
)

function Lan() {
  const step = useGameStore((state) => state.step)
  const aboard = useGameStore((state) => state.aboard)
  if (!reached("wind", step)) return null
  if ((step === "drive" || step === "free") && aboard.includes("lan"))
    return null
  const place: Place =
    step === "lamp" || step === "gone"
      ? { position: theatre.at(2, 0, 2), yaw: theatre.yaw - 1.2 }
      : between("offers", "drive", step)
        ? {
            position: standBy(gifts.lan.position, gifts.lan.yaw, 0.7, 0.8),
            yaw: gifts.lan.yaw,
          }
        : step === "drive"
          ? { position: waiting.lan, yaw: 2.4 }
          : { position: yard.at(0.1, 0, 1.2), yaw: yard.yaw }
  return <Person who="lan" place={place} hips={dress} />
}

// --- 班主. ----------------------------------------------------------------------------
function Host() {
  const step = useGameStore((state) => state.step)
  const place = useMemo(
    () =>
      step === "boats"
        ? { position: yard.at(-2.2, 0, 3.1), yaw: yard.yaw + 1.4 }
        : { position: theatre.at(-1.9, 0, 0.7), yaw: theatre.yaw },
    [step]
  )
  if (step !== "boats" && step !== "show") return null
  return <Person who="host" place={place} />
}

export function People() {
  return (
    <>
      <Fan />
      <Lan />
      <Host />
    </>
  )
}
