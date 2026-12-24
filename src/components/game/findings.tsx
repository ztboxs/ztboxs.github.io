import { Sparkles } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import type * as THREE from "three"

import { needed, type PartId, parts } from "@/content/story"
import { reached, useGameStore } from "@/stores/game-store"

import { partSpots, scrap } from "./places"
import { stage } from "./stage"
import { useThing } from "./things"

// The heap that falls off the castle when it stops.
function Scrap() {
  const { thing } = useThing("scrap")
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    const { dropped } = stage.castle
    if (!ref.current) return
    ref.current.visible = dropped > 0
    // Falls, then settles with one small bounce.
    const fall = Math.min(1, dropped / 0.6)
    const bounce = Math.max(0, (dropped - 0.6) / 0.4)
    ref.current.position.y =
      scrap.position.y +
      (1 - fall * fall) * 5 +
      Math.sin(bounce * Math.PI) * 0.12
  })
  return (
    <group ref={ref} position={scrap.position} rotation-y={scrap.yaw}>
      <primitive object={thing} />
    </group>
  )
}

function Part({ id, glint }: { id: PartId; glint: boolean }) {
  const { thing } = useThing(`part_${id}`)
  const { position, yaw } = partSpots[id]
  return (
    <group position={position}>
      <primitive object={thing} rotation-y={yaw} />
      {glint && (
        <Sparkles
          count={7}
          scale={[0.5, 0.6, 0.5]}
          position-y={0.4}
          size={3}
          speed={0.35}
          color="#fff0b8"
        />
      )}
    </group>
  )
}

// What lies under the castle, less whatever has been picked up or built in.
export function Findings() {
  const step = useGameStore((state) => state.step)
  const bag = useGameStore((state) => state.bag)
  const used = reached("cook", step)
  return (
    <>
      <Scrap />
      {reached("called", step) &&
        (Object.keys(parts) as PartId[])
          .filter((id) => !bag.includes(id) && !(used && needed.includes(id)))
          .map((id) => <Part key={id} id={id} glint={step === "parts"} />)}
    </>
  )
}
