import { useGLTF } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import * as THREE from "three"

import { paint } from "./parts"
import { QUAY_HEIGHT, seaward, shore, WATER_LEVEL } from "./terrain-shape"
import { cottageSpot } from "./town-plan"
import { LITE, weathered } from "./weathered"

// Houses, jetty and boats downloaded from Sketchfab (CC BY, credited in
// src/content/art.ts), brought to one size and palette in one file. Every
// house stands on y = 0 with its front towards +z; `quay` is already in the
// island's coordinates.
export const TOWN_URL = LITE ? "/models/town-lite.glb" : "/models/town.glb"

// The street from the open lake inwards: each house and its width and depth.
const STREET = [
  { name: "manor", width: 5.5, depth: 5.6 },
  { name: "shop", width: 4.4, depth: 5.5 },
  { name: "townhouse", width: 4.6, depth: 3.4 },
  { name: "inn", width: 3.2, depth: 3.5 },
  { name: "mill", width: 6.1, depth: 3 },
]
// How far each house front stands from the street's line, towards the water.
const FRONT = 0.5

export type Placed = { name: string; position: THREE.Vector3; yaw: number }

const facing = (out: THREE.Vector3) => Math.atan2(out.x, out.z)

export const street: Placed[] = (() => {
  const length = shore.getLength()
  const total = STREET.reduce((sum, house) => sum + house.width, 0)
  const gap = (length - total) / (STREET.length + 1)
  let along = gap
  return STREET.map(({ name, width, depth }) => {
    const t = (along + width / 2) / length
    along += width + gap
    const out = seaward(t)
    return {
      name,
      yaw: facing(out),
      position: shore
        .getPointAt(t)
        .addScaledVector(out, FRONT - depth / 2)
        .setY(QUAY_HEIGHT - 0.03),
    }
  })
})()

// The jetty runs out from the middle of the quay; the ship lies along one
// side of it and the rowing boat along the other.
export const JETTY_AT = 0.56
export const JETTY_LENGTH = 9.4
const out = seaward(JETTY_AT)
const side = new THREE.Vector3(out.z, 0, -out.x)
export const fromQuay = (away: number, across: number) =>
  shore
    .getPointAt(JETTY_AT)
    .addScaledVector(out, 2.5 + away)
    .addScaledVector(side, across)
export const jetty: Placed = {
  name: "jetty",
  yaw: facing(out),
  position: fromQuay(JETTY_LENGTH / 2, 0).setY(QUAY_HEIGHT - 2.05),
}
export const ship = {
  yaw: facing(out) + Math.PI / 2,
  position: fromQuay(6.2, 3.1),
}
const rowboat = { yaw: facing(out) + 0.25, position: fromQuay(3, -2.2) }

// The file spreads its pieces out; bring one back to its own origin.
export function atOrigin(child: THREE.Object3D) {
  const piece = child.clone()
  piece.position.x -= Math.round(piece.position.x / 60) * 60
  return piece
}

function useTown() {
  const { scene } = useGLTF(TOWN_URL, false, true)
  return useMemo(() => {
    const painted = new Map<string, THREE.Material>()
    const pieces = new Map<string, THREE.Object3D>()
    for (const child of scene.children) {
      const piece = atOrigin(child)
      piece.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return
        const source = object.material as THREE.MeshStandardMaterial
        let material = painted.get(source.name)
        if (!material) {
          material =
            source.name === "window"
              ? paint.glass
              : weathered(source, {
                  rust: 0,
                  relief: !LITE,
                  lamps: paint.glass.emissive,
                })
          painted.set(source.name, material)
        }
        object.material = material
        object.castShadow = true
        // Thin sails would catch their own shadow as ripples.
        object.receiveShadow = child.name !== "ship"
      })
      pieces.set(child.name, piece)
    }
    return pieces
  }, [scene])
}

function Afloat({
  piece,
  position,
  yaw,
  draught,
  sway,
}: {
  piece: THREE.Object3D
  position: THREE.Vector3
  yaw: number
  draught: number
  sway: number
}) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime + sway * 40
    ref.current.position.y = WATER_LEVEL - draught + Math.sin(t * 1.1) * 0.05
    ref.current.rotation.z = Math.sin(t * 0.9) * sway
    ref.current.rotation.x = Math.sin(t * 0.7 + 1) * sway
  })
  return (
    <group position={[position.x, 0, position.z]} rotation-y={yaw}>
      <group ref={ref}>
        <primitive object={piece} />
      </group>
    </group>
  )
}

export function Town() {
  const pieces = useTown()
  const get = (name: string) => pieces.get(name) ?? new THREE.Group()
  return (
    <>
      <primitive object={get("quay")} />
      {[...street, jetty, { name: "cottage", ...cottageSpot }].map(
        ({ name, position, yaw }) => (
          <group key={name} position={position} rotation-y={yaw}>
            <primitive object={get(name)} />
          </group>
        )
      )}
      <Afloat piece={get("ship")} {...ship} draught={0.6} sway={0.025} />
      <Afloat piece={get("rowboat")} {...rowboat} draught={0.16} sway={0.04} />
    </>
  )
}

useGLTF.preload(TOWN_URL, false, true)
