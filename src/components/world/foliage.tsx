import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import * as THREE from "three"

import {
  groundColour,
  ISLAND_RADIUS,
  noise2,
  places,
  seeded,
  shoreOffset,
  terrainHeight,
  terrainSlope,
} from "./terrain-shape"
import { tint } from "./daylight"

// How hard it blows, 0 to 1. Only the game stirs it.
export const gust = { value: 0 }

const grassVertex = /* glsl */ `
#include <fog_pars_vertex>
attribute vec3 aOffset;
attribute float aScale;
attribute float aAngle;
attribute vec3 aTint;
uniform float uTime;
uniform float uSize;
uniform float uGust;
varying float vHeight;
varying vec3 vTint;
void main() {
  vec3 p = position;
  float h = p.y;
  p.x *= 1.0 - h * 0.9;
  p *= aScale * uSize;
  float c = cos(aAngle);
  float s = sin(aAngle);
  p.xz = mat2(c, -s, s, c) * p.xz;
  float gust = sin(uTime * 1.3 + aOffset.x * 0.22 + aOffset.z * 0.17);
  float flutter = sin(uTime * 3.1 + aOffset.x * 1.7 + aOffset.z * 1.3) * 0.3;
  float bend = (gust * 0.7 + flutter) * h * h;
  p.x += bend * 0.32 * uSize;
  p.z += bend * 0.12 * uSize;
  // A strong wind off the sea lays the whole meadow over, in waves.
  float wave = 0.6 + 0.4 * sin(uTime * 2.4 - aOffset.x * 0.35 + aOffset.z * 0.45);
  p.xz += vec2(0.75, -0.95) * uGust * wave * h * h * uSize;
  p.y -= uGust * wave * h * h * 0.28 * uSize;
  vHeight = h;
  vTint = aTint;
  vec4 mvPosition = viewMatrix * vec4(p + aOffset, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`

const grassFragment = /* glsl */ `
#include <fog_pars_fragment>
uniform vec3 uTint;
varying float vHeight;
varying vec3 vTint;
void main() {
  // Three flat bands from the shaded root to the sunlit tip.
  float band = floor(vHeight * 3.0) / 2.0;
  vec3 colour = vTint * mix(0.72, 1.18, band) * uTint;
  gl_FragColor = vec4(colour, 1.0);
  #include <fog_fragment>
}
`

const nowhere: { x: number; z: number; r: number }[] = []

// `size` shrinks the blades: from the air they need to be big to be seen, but
// someone walking the island would be lost in them.
export function Grass({
  count = 26000,
  size = 1,
  clear = nowhere,
}: {
  count?: number
  size?: number
  // Round spots to leave bare. Keep the same array between renders.
  clear?: { x: number; z: number; r: number }[]
}) {
  const geometry = useMemo(() => {
    const blade = new THREE.PlaneGeometry(0.11, 1, 1, 3)
    blade.translate(0, 0.5, 0)
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.index = blade.index
    geometry.attributes.position = blade.attributes.position
    const random = seeded(5)
    const offsets: number[] = []
    const scales: number[] = []
    const angles: number[] = []
    const tints: number[] = []
    let placed = 0
    let tries = 0
    while (placed < count && tries < count * 8) {
      tries++
      const r = Math.sqrt(random()) * ISLAND_RADIUS * 0.9
      const a = random() * Math.PI * 2
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r
      const h = terrainHeight(x, z)
      const slope = terrainSlope(x, z)
      if (h < 0.5 || slope > 1) continue
      if (Math.abs(shoreOffset(x, z)) < 3) continue
      if (clear.some((spot) => Math.hypot(x - spot.x, z - spot.z) < spot.r))
        continue
      // Grass grows in tufts and drifts, leaving bare patches between.
      const patch =
        noise2(x * 0.18 + 11, z * 0.18) + noise2(x * 0.6, z * 0.6) * 0.35
      const meadow = Math.hypot(x - places.meadow.x, z - places.meadow.z) < 9
      if (patch < (meadow ? -0.6 : 0.05)) continue
      offsets.push(x, h - 0.05, z)
      scales.push((meadow ? 0.75 : 0.45) + random() * 0.45)
      angles.push(random() * Math.PI)
      const tint = groundColour(x, z, h).multiplyScalar(0.92 + random() * 0.16)
      tints.push(tint.r, tint.g, tint.b)
      placed++
    }
    geometry.setAttribute(
      "aOffset",
      new THREE.InstancedBufferAttribute(new Float32Array(offsets), 3)
    )
    geometry.setAttribute(
      "aScale",
      new THREE.InstancedBufferAttribute(new Float32Array(scales), 1)
    )
    geometry.setAttribute(
      "aAngle",
      new THREE.InstancedBufferAttribute(new Float32Array(angles), 1)
    )
    geometry.setAttribute(
      "aTint",
      new THREE.InstancedBufferAttribute(new Float32Array(tints), 3)
    )
    geometry.instanceCount = placed
    geometry.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(),
      ISLAND_RADIUS + 2
    )
    return geometry
  }, [count, clear])

  const material = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      vertexShader: grassVertex,
      fragmentShader: grassFragment,
      side: THREE.DoubleSide,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        { uTime: { value: 0 }, uSize: { value: size } },
      ]),
    })
    material.uniforms.uTint = tint
    material.uniforms.uGust = gust
    return material
  }, [size])
  const ref =
    useRef<THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>>(null)
  useFrame((state) => {
    if (ref.current) {
      ref.current.material.uniforms.uTime.value = state.clock.elapsedTime
    }
  })
  return (
    <mesh
      ref={ref}
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  )
}
