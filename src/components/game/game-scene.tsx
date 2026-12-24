import { KeyboardControls, PerformanceMonitor } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import {
  Bloom,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing"
import { Physics } from "@react-three/rapier"
import { BlendFunction } from "postprocessing"
import { Suspense, useEffect, useRef, useState } from "react"
import type * as THREE from "three"

import { Arriving } from "@/components/world/arriving"
import { Birds } from "@/components/world/birds"
import { Castle } from "@/components/world/castle"
import { Daylight } from "@/components/world/daylight"
import { Grass } from "@/components/world/foliage"
import { Props } from "@/components/world/props"
import { Sky } from "@/components/world/sky"
import { Terrain } from "@/components/world/terrain"
import { palette } from "@/components/world/toon"
import { Town } from "@/components/world/town"
import { Trees } from "@/components/world/trees"

import { Ashi } from "./ashi"
import { Director } from "./director"
import { Findings } from "./findings"
import { keyMap, releaseKeys } from "./keys"
import { Kitchen } from "./kitchen"
import { People } from "./people"
import {
  barSpot,
  gifts,
  logSpot,
  pageSpots,
  partSpots,
  scrap,
  seats,
  theatre,
  wallSpot,
  yard,
} from "./places"
import { Player } from "./player"
import { Lamp, Sets, Tags } from "./sets"
import {
  CastleSolids,
  type Foot,
  IslandSolids,
  TownSolids,
  TreeSolids,
} from "./solids"
import { stage } from "./stage"

// How many wildflowers, and how big.
const FLOWERS: [number, number] = [3200, 0.5]
// Small things on the ground would be lost in the grass.
const BARE = [
  { x: scrap.position.x, z: scrap.position.z, r: 1.5 },
  ...Object.values(partSpots).map(({ position: { x, z } }) => ({
    x,
    z,
    r: 0.55,
  })),
  ...pageSpots.map(({ x, z }) => ({ x, z, r: 0.5 })),
  ...seats.map(({ position: { x, z } }) => ({ x, z, r: 0.7 })),
  ...Object.values(gifts).map(({ position: { x, z } }) => ({ x, z, r: 1.1 })),
  { x: barSpot.position.x, z: barSpot.position.z, r: 0.9 },
  { x: logSpot.x, z: logSpot.z, r: 0.5 },
  { x: yard.position.x, z: yard.position.z, r: 2.1 },
  // Room to see the people in the yard and in front of the stage.
  ...[1.4, 3.4]
    .map((front) => ({ at: yard.at(0, 0, front), r: 1.6 }))
    .map(({ at: { x, z }, r }) => ({ x, z, r })),
  ...[0, 2, 4.2]
    .map((front) => theatre.at(0, 0, front))
    .map(({ x, z }) => ({ x, z, r: 2.2 })),
  { x: wallSpot.position.x, z: wallSpot.position.z, r: 1 },
]

// The same island as the one seen from the air, at a walker's height: shorter
// grass, sharper shadows, and solid ground.
export default function GameScene({ onHere }: { onHere: () => void }) {
  useEffect(onHere, [onHere])
  const blockers = useRef<THREE.Mesh[]>([])
  const shins = useRef<THREE.Object3D[]>([])
  const feet = useRef<Foot[]>([])
  // Slower machines draw fewer pixels until the walk is smooth.
  const [sharpness, setSharpness] = useState(1.75)

  useEffect(() => {
    window.addEventListener("blur", releaseKeys)
    return () => window.removeEventListener("blur", releaseKeys)
  }, [])

  return (
    <KeyboardControls map={[...keyMap]}>
      <Canvas
        className="absolute! inset-0 cursor-grab active:cursor-grabbing"
        flat
        shadows="soft"
        dpr={[Math.min(1, sharpness), sharpness]}
        camera={{ fov: 50, near: 0.12, far: 900 }}
      >
        <PerformanceMonitor
          bounds={() => [40, 55]}
          onDecline={() => setSharpness((now) => Math.max(0.7, now - 0.35))}
        />
        <fog attach="fog" args={[palette.skyHorizon, 60, 420]} />
        <Daylight shadows={4096} mood={stage.sky} />
        <Lamp />
        <Sky />
        <Terrain />
        <Grass count={52000} size={0.42} clear={BARE} />
        <Props flowers={FLOWERS} clear={BARE} />
        <Birds />
        <Arriving>
          <Trees />
        </Arriving>
        <Arriving>
          <Town />
        </Arriving>
        <Arriving>
          <Castle shinsRef={shins} walk={stage.castle} />
        </Arriving>
        <Arriving>
          <Kitchen />
        </Arriving>
        <Arriving>
          <Findings />
          <Ashi />
        </Arriving>
        <Sets />
        <Tags />
        <Arriving>
          <People />
        </Arriving>
        <Suspense fallback={null}>
          <Physics updatePriority={-3}>
            <IslandSolids />
            <Arriving>
              <TownSolids blockers={blockers} />
            </Arriving>
            <Arriving>
              <TreeSolids />
            </Arriving>
            <Arriving>
              <CastleSolids
                shinsRef={shins}
                feetRef={feet}
                blockers={blockers}
              />
            </Arriving>
            <Arriving>
              <Player blockers={blockers} feetRef={feet} />
              <Director />
            </Arriving>
          </Physics>
        </Suspense>
        <EffectComposer multisampling={4}>
          <Bloom luminanceThreshold={0.92} intensity={0.35} mipmapBlur />
          <Vignette offset={0.32} darkness={0.42} />
          <Noise
            premultiply
            blendFunction={BlendFunction.SOFT_LIGHT}
            opacity={0.08}
          />
        </EffectComposer>
      </Canvas>
    </KeyboardControls>
  )
}
