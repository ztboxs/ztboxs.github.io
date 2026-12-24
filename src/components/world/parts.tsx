import { Outlines } from "@react-three/drei"
import * as THREE from "three"

import { paintedToon } from "./toon"

// Paints for the small things built on the island, and the glass every window
// shares.
export const paint = {
  ironDark: paintedToon({ color: "#574843", brush: 0.14, brushScale: 1.6 }),
  brass: paintedToon({ color: "#b8904f", brush: 0.12, brushScale: 1.8 }),
  glass: paintedToon({ color: "#2f3a45", brush: 0.04 }),
  wood: paintedToon({ color: "#9b7451", brush: 0.14, brushScale: 2.2 }),
  woodDark: paintedToon({ color: "#6b4f3a", brush: 0.12, brushScale: 2.2 }),
  stone: paintedToon({ color: "#b3ab9c", brush: 0.14, brushScale: 1.2 }),
  glow: new THREE.MeshBasicMaterial({ color: "#ffd38a" }),
}

export const INK = "#2b211d"

type PartProps = {
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
  material: THREE.Material
  geometry?: THREE.BufferGeometry
  children?: React.ReactNode
  outline?: number
}

// One painted piece with an ink outline.
export function Part({
  material,
  children,
  outline = 2.2,
  ...props
}: PartProps) {
  return (
    <mesh {...props} material={material} castShadow receiveShadow>
      {children}
      {outline > 0 && <Outlines thickness={outline} color={INK} />}
    </mesh>
  )
}
