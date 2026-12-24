import { Canvas } from "@react-three/fiber"
import {
  Bloom,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing"
import { BlendFunction } from "postprocessing"
import { useRef } from "react"

import { Arriving } from "./arriving"
import { Birds } from "./birds"
import { CameraRig } from "./camera-rig"
import { Castle } from "./castle"
import { Daylight } from "./daylight"
import { Grass } from "./foliage"
import { Hotspots } from "./hotspots"
import { Props } from "./props"
import { Sky } from "./sky"
import { Terrain } from "./terrain"
import { palette } from "./toon"
import { Town } from "./town"
import { Trees } from "./trees"

export default function WorldScene({ active = true }: { active?: boolean }) {
  const labels = useRef<HTMLDivElement>(null!)
  return (
    <>
      <Canvas
        className="absolute! inset-0"
        frameloop={active ? "always" : "never"}
        flat
        shadows="soft"
        dpr={[1, 1.75]}
        camera={{ position: [44, 14, 44], fov: 36, near: 0.5, far: 1000 }}
      >
        <fog attach="fog" args={[palette.skyHorizon, 110, 520]} />
        <Daylight />
        <Sky />
        <Terrain />
        <Grass />
        {/* The models take a moment to arrive; the island doesn't wait. */}
        <Arriving>
          <Trees />
        </Arriving>
        <Arriving>
          <Town />
        </Arriving>
        <Arriving>
          <Castle />
        </Arriving>
        <Props />
        <Birds />
        <Hotspots labels={labels} />
        <CameraRig />
        <EffectComposer multisampling={4}>
          <Bloom luminanceThreshold={0.92} intensity={0.35} mipmapBlur />
          <Vignette offset={0.32} darkness={0.42} />
          <Noise
            premultiply
            blendFunction={BlendFunction.SOFT_LIGHT}
            opacity={0.18}
          />
        </EffectComposer>
      </Canvas>
      <div
        ref={labels}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      />
    </>
  )
}
