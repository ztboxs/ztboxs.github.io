import { useGLTF } from "@react-three/drei"
import type { ThreeElements } from "@react-three/fiber"
import { useMemo } from "react"
import * as THREE from "three"

import { weathered } from "@/components/world/weathered"

// 阿拾, 秋姨's kitchen and the parts under the castle, built by things.mjs.
const FIRST = /^(ashi|part_\w+|scrap|stove|pan|fish|spatula|board|sign|shelf)$/
// Every named piece stands on y = 0 and faces +z, in the island's units.
const THINGS_URL = "/models/things.glb"
// What the later chapters need, built the same way by more.mjs.
const MORE_URL = "/models/more.glb"
useGLTF.preload(THINGS_URL, false, true)
useGLTF.preload(MORE_URL, false, true)

// Lit from inside: 阿拾's lamp, and the fire in the stove. The lamp's vertex
// colours say how near the flame each spot is.
function glowing(source: THREE.MeshStandardMaterial, light: string) {
  const material = new THREE.MeshStandardMaterial({
    color: source.color,
    vertexColors: true,
    side: THREE.DoubleSide,
    emissive: light,
  })
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "totalEmissiveRadiance *= vColor.r;"
    )
  }
  return material
}

const painted = new Map<string, THREE.Material>()
function paintFor(source: THREE.MeshStandardMaterial) {
  let material = painted.get(source.name)
  if (!material) {
    material =
      source.name === "glass"
        ? glowing(source, "#ffc257")
        : source.name === "ember"
          ? glowing(source, "#ff7a22")
          : source.name === "pane"
            ? new THREE.MeshBasicMaterial({ color: "#3a4666" })
            : weathered(source, {
                rust: /copper|iron/.test(source.name) ? 0.35 : 0,
                relief: false,
              })
    painted.set(source.name, material)
  }
  return material
}

// A piece of its own to place and move. `own` names materials it shouldn't
// share with other pieces, because they change.
export function useThing(name: string, own?: string) {
  // Only the file it is in, so that the other one failing doesn't matter.
  const { scene } = useGLTF(
    FIRST.test(name) ? THINGS_URL : MORE_URL,
    false,
    true
  )
  return useMemo(() => {
    const thing = scene.getObjectByName(name)!.clone(true)
    thing.position.set(0, 0, 0)
    const mine = new Map<string, THREE.MeshStandardMaterial>()
    thing.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const source = object.material as THREE.MeshStandardMaterial
      let material = paintFor(source) as THREE.MeshStandardMaterial
      if (own?.split(" ").includes(source.name)) {
        const shared = material
        material = mine.get(source.name) ?? shared.clone()
        material.onBeforeCompile = shared.onBeforeCompile
        mine.set(source.name, material)
      }
      object.material = material
      object.castShadow = source.name !== "glass"
      object.receiveShadow = true
    })
    const part = (child: string) => thing.getObjectByName(child)!
    return { thing, part, paint: (skin: string) => mine.get(skin)! }
  }, [scene, name, own])
}

// One that only stands there.
export function Thing({
  name,
  ...place
}: { name: string } & ThreeElements["group"]) {
  const { thing } = useThing(name)
  return (
    <group {...place}>
      <primitive object={thing} />
    </group>
  )
}
