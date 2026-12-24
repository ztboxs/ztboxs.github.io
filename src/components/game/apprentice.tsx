import { RoundedBox, useGLTF } from "@react-three/drei"
import { createPortal, useFrame } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js"

import { stage } from "./stage"

// The apprentice repairer: Quaternius' free character, outfit and animation
// packs (CC0), put together and reshaped into a youngster by hero.mjs.
const MODEL_URL = "/models/apprentice.glb"

// The model stands about 1.8 tall; on the island people are 1.1.
const SCALE = 0.61

// Each gait with the ground speed at which its feet don't slide, and the
// speed at which it is the only one playing.
const GAITS = [
  { name: "idle", stride: 0, at: 0 },
  { name: "walk", stride: 0.6, at: 0.9 },
  { name: "jog", stride: 3.2, at: 2.4 },
  { name: "sprint", stride: 5.4, at: 4.4 },
]

const cloth = (color: string) =>
  new THREE.MeshStandardMaterial({ color, roughness: 1 })
const canvas = cloth("#8a6a43")
const leather = cloth("#4a3022")
const wool = cloth("#a8432f")
const brass = new THREE.MeshStandardMaterial({
  color: "#b98f45",
  roughness: 0.45,
})

// As much light from the sky as the houses get, so a face in the shade can
// still be read.
export function lit(source: THREE.MeshStandardMaterial) {
  const material = source.clone()
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_fragment_end>",
      `#include <lights_fragment_end>
      reflectedLight.indirectDiffuse *= 1.75;`
    )
  }
  return material
}

// A tool pack with a rolled blanket: from behind, it is what people see.
function Pack() {
  return (
    <group position={[0, 0.02, -0.2]} rotation-x={0.06}>
      <RoundedBox
        args={[0.3, 0.34, 0.15]}
        radius={0.045}
        material={canvas}
        castShadow
      />
      <RoundedBox
        args={[0.31, 0.15, 0.165]}
        radius={0.04}
        position={[0, 0.11, -0.004]}
        material={leather}
        castShadow
      />
      <mesh
        position={[0, 0.235, 0]}
        rotation-z={Math.PI / 2}
        material={wool}
        castShadow
      >
        <capsuleGeometry args={[0.068, 0.3, 6, 14]} />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <mesh
          key={x}
          position={[x, 0.235, 0]}
          rotation-y={Math.PI / 2}
          material={leather}
        >
          <torusGeometry args={[0.071, 0.01, 6, 18]} />
        </mesh>
      ))}
      <mesh position={[0.185, 0.02, 0]} rotation-z={0.12} material={brass}>
        <cylinderGeometry args={[0.014, 0.014, 0.3, 8]} />
      </mesh>
      <mesh position={[0.166, 0.18, 0]} material={brass}>
        <torusGeometry args={[0.034, 0.014, 8, 14, 4.6]} />
      </mesh>
      {[-0.115, 0.115].map((x) => (
        <mesh
          key={x}
          position={[x, 0.01, 0.17]}
          rotation-y={Math.PI / 2}
          scale={[1.06, 1.3, 1.6]}
          material={leather}
        >
          <torusGeometry args={[0.145, 0.013, 6, 24]} />
        </mesh>
      ))}
    </group>
  )
}

export function Apprentice({ speed }: { speed: RefObject<number> }) {
  const { scene, animations } = useGLTF(MODEL_URL, false, true)
  const { model, mixer, actions, fix, sit, back } = useMemo(() => {
    const model = clone(scene)
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.material = lit(object.material as THREE.MeshStandardMaterial)
      object.castShadow = true
      object.receiveShadow = true
      // The box round a skinned mesh doesn't follow its bones.
      object.frustumCulled = false
    })
    const mixer = new THREE.AnimationMixer(model)
    const actions = GAITS.map(({ name }) => {
      const clip = animations.find((clip) => clip.name === name)!
      return mixer.clipAction(clip).setEffectiveWeight(name === "idle" ? 1 : 0)
    })
    const fix = mixer
      .clipAction(animations.find((clip) => clip.name === "fix")!)
      .setEffectiveWeight(0)
    const sit = mixer
      .clipAction(animations.find((clip) => clip.name === "sit")!)
      .setEffectiveWeight(0)
    return {
      model,
      mixer,
      actions,
      fix,
      sit,
      back: model.getObjectByName("spine_03")!,
    }
  }, [scene, animations])

  useEffect(() => {
    actions.forEach((action) => action.play())
    fix.play()
    sit.play()
    return () => void mixer.stopAllAction()
  }, [actions, fix, sit, mixer])
  const root = useRef<THREE.Group>(null)
  const grounded = useRef(0)

  useFrame((_, delta) => {
    const now = speed.current
    // Down on one knee to work on something, once standing still.
    const kneel = THREE.MathUtils.damp(
      fix.getEffectiveWeight(),
      stage.hero.act === "fix" && now < 0.3 ? 1 : 0,
      7,
      delta
    )
    fix.setEffectiveWeight(kneel)
    const { act } = stage.hero
    const down = act === "sit" || act === "rest"
    const seated = THREE.MathUtils.damp(
      sit.getEffectiveWeight(),
      down && now < 0.3 ? 1 : 0,
      6,
      delta
    )
    sit.setEffectiveWeight(seated)
    // On a bench, back onto it; without one, right down on the ground.
    if (root.current) {
      if (down) grounded.current = act === "rest" ? 1 : 0
      root.current.position.set(
        0,
        -0.27 * grounded.current * seated,
        -0.42 * (1 - grounded.current) * seated
      )
    }
    const above = GAITS.findIndex((gait) => gait.at > now)
    const high = above < 0 ? GAITS.length - 1 : Math.max(1, above)
    const low = high - 1
    const share = THREE.MathUtils.clamp(
      (now - GAITS[low].at) / (GAITS[high].at - GAITS[low].at),
      0,
      1
    )
    actions.forEach((action, i) => {
      const target =
        (i === high ? share : i === low ? 1 - share : 0) *
        (1 - Math.max(kneel, seated))
      const weight = THREE.MathUtils.damp(
        action.getEffectiveWeight(),
        target,
        12,
        delta
      )
      action.setEffectiveWeight(weight)
      const { stride } = GAITS[i]
      if (stride)
        action.setEffectiveTimeScale(
          THREE.MathUtils.clamp(now / stride, 0.7, 1.6)
        )
    })
    // Keep both feet of every gait in step, so blends don't shuffle.
    const lead = actions[now > GAITS[2].at ? 2 : 1]
    const beat = lead.time / lead.getClip().duration
    for (const action of actions.slice(1))
      if (action !== lead) action.time = beat * action.getClip().duration
    mixer.update(Math.min(delta, 0.1))
  })

  return (
    <group ref={root} scale={SCALE}>
      <primitive object={model} />
      {createPortal(<Pack />, back)}
    </group>
  )
}

useGLTF.preload(MODEL_URL, false, true)
