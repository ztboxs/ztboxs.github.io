import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import * as THREE from "three"

import { useWorldStore } from "@/stores/world-store"

import { paint } from "./parts"
import { palette } from "./toon"

export const SUN_DIRECTION = new THREE.Vector3(0.55, 0.62, 0.35).normalize()

// Shared by every hand-written shader on the island. `night` runs from 0 at
// midday to 1 under the stars; `tint` is the colour unlit paint (grass,
// leaves, water, distant hills) is multiplied by.
export const night = { value: 0 }
// The same, for a low red sun and for sea fog. Only the game has them.
export const dusk = { value: 0 }
export const mist = { value: 0 }
export const tint = { value: new THREE.Color(1, 1, 1) }

// Unlit paint for chimney smoke: pale by day, but its colour is the shared
// night tint so it greys out after dark instead of glowing.
export class SmokeMaterial extends THREE.MeshBasicMaterial {
  constructor() {
    super()
    this.color = tint.value
  }
}

const day = {
  fog: new THREE.Color(palette.skyHorizon),
  sun: new THREE.Color("#fff3dc"),
  sky: new THREE.Color("#b9d3f5"),
  ground: new THREE.Color("#8e9a66"),
  tint: new THREE.Color(1, 1, 1),
}
const dark = {
  fog: new THREE.Color("#1f2a52"),
  sun: new THREE.Color("#a9bcff"),
  sky: new THREE.Color("#3a4c82"),
  ground: new THREE.Color("#1c2236"),
  tint: new THREE.Color(0.36, 0.44, 0.7),
}
const evening = {
  fog: new THREE.Color("#e9b38f"),
  sun: new THREE.Color("#ff9c5b"),
  sky: new THREE.Color("#c39cc0"),
  ground: new THREE.Color("#8a6a58"),
  tint: new THREE.Color(1.02, 0.78, 0.66),
}
const haze = new THREE.Color("#b9c2c8")
const windowLight = new THREE.Color("#ffc46b")
const black = new THREE.Color(0, 0, 0)
const spare = new THREE.Color()
// How far off things start to pale on a clear day, and where they are gone.
export const FOG = [60, 420] as const

// Sun and sky light, and the slow turn from day to night when the night
// door is opened.
//
// `mood` lets the game set the hour and the weather itself.
export type Mood = {
  night: number
  dusk: number
  mist: number
  // Inside the castle: no sun at all.
  inside: boolean
  // Be there at once instead of slowly. Whoever sets it also clears it.
  jump: boolean
}

export function Daylight({
  shadows = 2048,
  mood,
}: {
  shadows?: number
  mood?: Mood
}) {
  const sun = useRef<THREE.DirectionalLight>(null)
  const sky = useRef<THREE.HemisphereLight>(null)
  const focus = useWorldStore((state) => state.focus)

  useFrame(({ scene }, delta) => {
    const target = mood ? mood.night : focus === "night" ? 1 : 0
    const reach = (from: number, to: number) =>
      mood?.jump ? to : THREE.MathUtils.damp(from, to, 1.6, delta)
    const n = (night.value = reach(night.value, target))
    const d = (dusk.value = reach(dusk.value, mood?.dusk ?? 0))
    const m = (mist.value = reach(mist.value, mood?.mist ?? 0))
    // The evening colours over the day's, and the night over both.
    const blend = (
      into: THREE.Color,
      part: "fog" | "sun" | "sky" | "ground" | "tint"
    ) => into.copy(day[part]).lerp(evening[part], d).lerp(dark[part], n)
    blend(tint.value, "tint")
    if (scene.fog instanceof THREE.Fog) {
      blend(scene.fog.color, "fog").lerp(
        spare.copy(haze).multiplyScalar(1 - n * 0.55),
        m * 0.8
      )
      scene.fog.near = THREE.MathUtils.lerp(FOG[0], 1.5, m)
      scene.fog.far = THREE.MathUtils.lerp(FOG[1], 15, m ** 0.4)
    }
    if (sun.current) {
      blend(sun.current.color, "sun")
      sun.current.intensity = mood?.inside
        ? 0
        : THREE.MathUtils.lerp(2.7, 0.7, n) * (1 - m * 0.6)
    }
    if (sky.current) {
      blend(sky.current.color, "sky")
      blend(sky.current.groundColor, "ground")
      sky.current.intensity = mood?.inside
        ? 0.4
        : THREE.MathUtils.lerp(0.8, 0.9, n)
    }
    // Lamps come on in the cottage windows.
    paint.glass.emissive.lerpColors(black, windowLight, Math.max(n, d * 0.6))
  })

  return (
    <>
      <hemisphereLight ref={sky} args={[day.sky, day.ground, 0.8]} />
      <directionalLight
        ref={sun}
        position={SUN_DIRECTION.clone().multiplyScalar(60)}
        intensity={2.7}
        color={day.sun}
        castShadow
        shadow-mapSize={[shadows, shadows]}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={10}
        shadow-camera-far={140}
        shadow-bias={-0.0006}
        shadow-normalBias={0.04}
      />
    </>
  )
}
