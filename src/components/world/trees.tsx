import { useGLTF } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useLayoutEffect, useMemo, useRef } from "react"
import * as THREE from "three"

import {
  places,
  seeded,
  shoreOffset,
  terrainHeight,
  terrainSlope,
} from "./terrain-shape"

// Trees and bushes from Quaternius' Stylized Nature MegaKit (CC0), packed
// into one file. Leaf vertex colours are data: r is how open that leaf is to
// the sky (dark deep in the crown), g a random number per clump.
export const TREES_URL = "/models/trees.glb"

type Kind = "oak" | "sapling" | "pine" | "bush"
// The models come in different sizes; `scale` brings them to the island's.
const models: Record<Kind, { name: string; scale: number }[]> = {
  oak: [
    { name: "TwistedTree_1", scale: 0.36 },
    { name: "TwistedTree_3", scale: 0.36 },
    { name: "TwistedTree_5", scale: 0.36 },
  ],
  sapling: [
    { name: "CommonTree_1", scale: 0.5 },
    { name: "CommonTree_3", scale: 0.45 },
  ],
  pine: [
    { name: "Pine_4", scale: 0.55 },
    { name: "Pine_5", scale: 0.6 },
  ],
  bush: [
    { name: "Bush_Common", scale: 0.75 },
    { name: "Bush_Common_Flowers", scale: 0.75 },
  ],
}

// Trees stand in a few groves behind and beside the castle's walk. The side
// facing the opening shot has only bushes, so nothing hides the castle's legs.
const groves: {
  at: [number, number]
  radius: number
  plant: Partial<Record<Kind, number>>
}[] = [
  { at: [-21, -3], radius: 5, plant: { oak: 4, sapling: 3, bush: 5 } },
  { at: [0, -21], radius: 5, plant: { oak: 4, sapling: 3, bush: 5 } },
  { at: [-12, -16], radius: 10, plant: { pine: 9, bush: 3 } },
  { at: [20, 7], radius: 2, plant: { bush: 3 } },
  { at: [2, 22], radius: 3.5, plant: { oak: 2, sapling: 1, bush: 4 } },
  { at: [-22, 7], radius: 3, plant: { oak: 1, sapling: 1, bush: 3 } },
  { at: [18, 9], radius: 2.2, plant: { bush: 4 } },
  { at: [11, 20], radius: 2, plant: { bush: 3 } },
  { at: [17, 18], radius: 1, plant: { bush: 1 } },
]
const spacing: Record<Kind, number> = {
  oak: 1.9,
  sapling: 1.1,
  pine: 1.1,
  bush: 0.7,
}
const keepClear = [
  { at: places.meadow, radius: 7 },
  { at: places.lookout, radius: 3.2 },
  // The night door's view up to the telescope.
  { at: { x: -15.5, z: -18.5 }, radius: 5 },
  { at: { x: -20, z: -24 }, radius: 5 },
]

export function plant() {
  const random = seeded(23)
  const spots = new Map<string, THREE.Matrix4[]>()
  const taken: { x: number; z: number; room: number }[] = []
  const up = new THREE.Vector3(0, 1, 0)
  for (const grove of groves) {
    for (const kind of Object.keys(spacing) as Kind[]) {
      for (let n = grove.plant[kind] ?? 0, tries = 0; n > 0 && tries < 200;) {
        tries++
        const a = random() * Math.PI * 2
        const r = Math.sqrt(random()) * grove.radius
        const x = grove.at[0] + Math.cos(a) * r
        const z = grove.at[1] + Math.sin(a) * r
        const h = terrainHeight(x, z)
        const room = spacing[kind]
        if (Math.abs(shoreOffset(x, z)) < 5.5) continue
        if (h < 0.7 || terrainSlope(x, z) > 1.3) continue
        if (
          keepClear.some((c) => Math.hypot(x - c.at.x, z - c.at.z) < c.radius)
        )
          continue
        if (taken.some((t) => Math.hypot(x - t.x, z - t.z) < t.room + room))
          continue
        const choices = models[kind]
        const model = choices[Math.floor(random() * choices.length)]
        const matrix = new THREE.Matrix4().compose(
          new THREE.Vector3(x, h - 0.12, z),
          new THREE.Quaternion().setFromAxisAngle(up, random() * Math.PI * 2),
          new THREE.Vector3().setScalar(model.scale * (0.82 + random() * 0.36))
        )
        const list = spots.get(model.name)
        if (list) list.push(matrix)
        else spots.set(model.name, [matrix])
        taken.push({ x, z, room })
        n--
      }
    }
  }
  return spots
}

const wind = { value: 0 }

// Whatever hangs right in front of the camera thins out, grain by grain, so a
// walk through a grove never ends in a face full of leaves.
const thinned = `#include <clipping_planes_fragment>
float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
if (grain > smoothstep(0.7, 2.1, length(vViewPosition))) discard;`

function bark(material: THREE.MeshLambertMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <clipping_planes_fragment>",
      thinned
    )
  }
  material.customProgramCacheKey = () => "bark"
  return material
}

// Leaves in smooth light, like the castle: cool and deep inside the crown,
// warm where the sun reaches.
function leaves(source: THREE.MeshStandardMaterial) {
  const pine = source.name === "Leaves_Pine"
  const material = new THREE.MeshLambertMaterial({
    map: source.map,
    vertexColors: true,
    side: THREE.DoubleSide,
    alphaTest: 0.4,
  })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = wind
    shader.uniforms.uDeep = {
      value: new THREE.Color(pine ? "#1d4334" : "#26492b"),
    }
    shader.uniforms.uMid = {
      value: new THREE.Color(pine ? "#3f7748" : "#588a3c"),
    }
    shader.uniforms.uSunlit = {
      value: new THREE.Color(pine ? "#6c9c58" : "#93b552"),
    }
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uWind;\nvarying float vTree;"
      )
      .replace(
        "#include <project_vertex>",
        `vec4 mvPosition = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        vTree = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9, 78.2))) * 43758.5);
        float loose = vColor.r * 0.07;
        mvPosition.x += sin(uWind * 1.1 + mvPosition.x * 0.7 + mvPosition.y) * loose;
        mvPosition.z += cos(uWind * 0.8 + mvPosition.z * 0.7 + mvPosition.y) * loose;
        mvPosition = viewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec3 uDeep;
        uniform vec3 uMid;
        uniform vec3 uSunlit;
        varying float vTree;`
      )
      .replace("#include <clipping_planes_fragment>", thinned)
      .replace(
        "#include <color_fragment>",
        `vec3 top = mix(uMid, uSunlit, clamp(vColor.g * 0.55 + vTree * 0.35, 0.0, 1.0));
        diffuseColor.rgb = mix(uDeep, top, smoothstep(0.1, 0.62, vColor.r)) * 1.5;`
      )
      // The leaf normals already follow the crown; don't flip them on backs.
      .replace(
        "#include <normal_fragment_begin>",
        "vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;"
      )
  }
  material.customProgramCacheKey = () => "leaves"
  return material
}

function Grove({
  source,
  material,
  spots,
}: {
  source: THREE.Mesh
  material: THREE.Material
  spots: THREE.Matrix4[]
}) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const matrix = new THREE.Matrix4()
    spots.forEach((spot, i) =>
      mesh.setMatrixAt(i, matrix.multiplyMatrices(spot, source.matrixWorld))
    )
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [source, spots])
  return (
    <instancedMesh
      ref={ref}
      args={[source.geometry, material, spots.length]}
      castShadow
      receiveShadow={!material.alphaTest}
    />
  )
}

export function Trees() {
  const { scene } = useGLTF(TREES_URL, false, true)
  const parts = useMemo(() => {
    scene.updateMatrixWorld(true)
    const materials = new Map<string, THREE.Material>()
    return [...plant()].flatMap(([name, spots]) => {
      const meshes: THREE.Mesh[] = []
      scene.getObjectByName(name)?.traverse((object) => {
        if (object instanceof THREE.Mesh) meshes.push(object)
      })
      return meshes.map((source) => {
        const from = source.material as THREE.MeshStandardMaterial
        let material = materials.get(from.name)
        if (!material) {
          material = from.name.startsWith("Leaves")
            ? leaves(from)
            : bark(
                new THREE.MeshLambertMaterial({
                  map: from.map,
                  alphaTest: from.alphaTest,
                  side: from.side,
                  // The big trees' bark is painted almost black.
                  color: from.name.includes("Twisted")
                    ? new THREE.Color(2.6, 2.1, 1.7)
                    : undefined,
                })
              )
          materials.set(from.name, material)
        }
        return { key: source.uuid, source, material, spots }
      })
    })
  }, [scene])
  useFrame((state) => {
    wind.value = state.clock.elapsedTime
  })
  return parts.map(({ key, ...part }) => <Grove key={key} {...part} />)
}

useGLTF.preload(TREES_URL, false, true)
