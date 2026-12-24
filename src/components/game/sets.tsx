import { useGLTF, useTexture } from "@react-three/drei"
import { type ThreeElements, useFrame } from "@react-three/fiber"
import { type ReactNode, useLayoutEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

import { gust } from "@/components/world/foliage"
import { dusk, mist, night } from "@/components/world/daylight"
import {
  CASTLE_LOOP_RADIUS,
  seeded,
  terrainHeight,
} from "@/components/world/terrain-shape"
import { Arriving } from "@/components/world/arriving"
import { atOrigin, keepDry, TOWN_URL } from "@/components/world/town"
import { weathered } from "@/components/world/weathered"
import { between, reached, useGameStore } from "@/stores/game-store"

import { cloth } from "./aunt"
import { catchTag } from "./later"
import {
  barSpot,
  beach,
  berth,
  berthYaw,
  boxSpot,
  clothPile,
  eyePole,
  stoolSpot,
  gifts,
  kiteHill,
  logSpot,
  pageSpots,
  rigSpot,
  ROOM,
  seats,
  theatre,
  waiting,
  wallSpot,
  yard,
} from "./places"
import { silhouettes } from "./shadows"
import { stage } from "./stage"
import { Thing, useThing } from "./things"

const { damp, clamp, lerp, smoothstep } = THREE.MathUtils

// One lamp, moved to wherever it is needed. It is always there, because
// adding a light makes every surface on the island be prepared again.
export function Lamp() {
  const ref = useRef<THREE.PointLight>(null)
  useFrame((state, delta) => {
    const light = ref.current
    if (!light) return
    const { at, power, color, reach } = stage.lamp
    light.position.copy(at)
    light.color.set(color)
    light.distance = reach
    const flicker = 1 + Math.sin(state.clock.elapsedTime * 11) * 0.03
    // By day there is no need of it.
    const dark = stage.sky.inside ? 1 : Math.max(night.value, dusk.value * 0.5)
    light.intensity = damp(light.intensity, power * dark, 4, delta) * flicker
  })
  return <pointLight ref={ref} intensity={0} decay={1.6} />
}

// --- 第二章: the end of the jetty. -----------------------------------------------

const AXLES = [-0.2, 0, 0.2]
function Gears() {
  const ref = useRef<THREE.Group>(null)
  const turned = useRef(0)
  const speed = useRef(0)
  useFrame((_, delta) => {
    if (!ref.current) return
    const { wheel, turning } = stage.berth
    speed.current = damp(speed.current, turning, 5, delta)
    turned.current += speed.current * delta * 1.6
    const [lens, small, middle, large, box] = ref.current.children
    lens.rotation.z = turned.current
    small.visible = wheel === "small"
    middle.visible = wheel === "middle"
    large.visible = wheel === "large"
    small.rotation.z = -turned.current * (0.09 / 0.07)
    middle.rotation.z = -turned.current * (0.09 / 0.105) + 0.15
    // Only the one that fits passes it on.
    if (wheel === "middle") box.rotation.z = turned.current * (0.09 / 0.095)
  })
  const at = (i: number, y = 0.25): [number, number, number] => [
    AXLES[i],
    y,
    0.012,
  ]
  return (
    <group ref={ref}>
      <Thing name="wheel_lens" position={at(0)} />
      <Thing name="wheel_small" position={at(1)} />
      <Thing name="wheel_middle" position={at(1)} />
      {/* Too big to go in: it leans against the other two. */}
      <Thing
        name="wheel_large"
        position={[0, 0.29, 0.055]}
        rotation-x={-0.12}
      />
      <Thing name="wheel_box" position={at(2)} />
    </group>
  )
}

function Eye({ steady = false }: { steady?: boolean }) {
  const { thing, part } = useThing("eye")
  const head = useRef(part("eye_head"))
  const root = useRef<THREE.Group>(null)
  const turn = useRef({ yaw: 0, tip: 0 })
  const spare = useRef(new THREE.Vector3())
  useFrame((state, delta) => {
    if (steady || !root.current) return
    const { lens } = stage.berth
    const t = state.clock.elapsedTime
    root.current.parent!.getWorldPosition(spare.current)
    const from = spare.current
    let yaw = berthYaw + Math.sin(t * 0.3) * 0.25
    let tip = 0
    if (lens) {
      yaw = Math.atan2(lens.x - from.x, lens.z - from.z)
      tip = -Math.atan2(
        lens.y - from.y,
        Math.hypot(lens.x - from.x, lens.z - from.z)
      )
    }
    const off = yaw - turn.current.yaw
    turn.current.yaw +=
      Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-3 * delta))
    turn.current.tip = damp(turn.current.tip, tip, 3, delta)
    root.current.rotation.y = turn.current.yaw
    head.current.rotation.x = turn.current.tip
  })
  return (
    <group ref={root}>
      <primitive object={thing} />
    </group>
  )
}

const inwards = berthYaw - Math.PI / 2
function Berth() {
  const step = useGameStore((state) => state.step)
  const mug = useRef<THREE.Group>(null)
  useFrame(() => {
    if (mug.current) mug.current.visible = stage.berth.mug
  })
  if (!reached("fog", step)) return null
  const mounted = reached("gears", step)
  return (
    <>
      <Thing name="stool" position={stoolSpot} scale={[0.72, 0.86, 0.72]} />
      <Thing name="crate" position={boxSpot} rotation-y={berthYaw - 0.1} />
      <Thing
        name="box"
        position={boxSpot.clone().add(new THREE.Vector3(0, 0.425, 0))}
        rotation-y={berthYaw - 1.35}
      />
      <group ref={mug} position={berth(8.34, 0.52, 0.425)} rotation-y={0.6}>
        <Thing name="mug" />
      </group>
      {mounted && (
        <>
          <Thing name="crate" position={rigSpot} rotation-y={inwards} />
          <group
            position={rigSpot.clone().add(new THREE.Vector3(0, 0.425, 0))}
            rotation-y={inwards}
          >
            <Thing name="rig" />
            <Gears />
          </group>
          <Thing name="pole" position={eyePole} scale={[1.2, 0.62, 1.2]} />
          <group position={eyePole.clone().add(new THREE.Vector3(0, 1.1, 0))}>
            <Eye />
          </group>
        </>
      )}
      {/* The other lens, before 阿拾 gets it. */}
      {!reached("seen", step) && (
        <group
          position={berth(7.86, 0.86, 0.425)}
          rotation={[0, inwards, 0]}
          scale={0.6}
        >
          <Eye steady />
        </group>
      )}
    </>
  )
}

// Seven lit windows on the far shore.
const FAR = [-34, -19, -9, 3, 12, 27, 39].map((across, i) => {
  const to = new THREE.Vector3(Math.sin(berthYaw), 0, Math.cos(berthYaw))
  const side = new THREE.Vector3(to.z, 0, -to.x)
  // Facing the sea, left is the other way from `side`.
  return berth(168 + ((i * 13) % 9), 0)
    .addScaledVector(side, -across)
    .setY(5.5 + ((i * 5) % 7) * 0.9)
})
function FarLights() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 64
    const pen = canvas.getContext("2d")!
    const glow = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
    glow.addColorStop(0, "rgba(255,244,214,1)")
    glow.addColorStop(0.14, "rgba(255,206,120,0.95)")
    glow.addColorStop(0.4, "rgba(255,170,80,0.22)")
    glow.addColorStop(1, "rgba(255,160,70,0)")
    pen.fillStyle = glow
    pen.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(canvas)
  }, [])
  const ref = useRef<THREE.Group>(null)
  const last = useRef(1)
  useFrame((state, delta) => {
    last.current = damp(last.current, stage.berth.lamp, 2.5, delta)
    const dark = Math.max(night.value, dusk.value * 0.75) * (1 - mist.value)
    ref.current?.children.forEach((light, i) => {
      const { material } = light as THREE.Sprite
      const twinkle = 0.9 + Math.sin(state.clock.elapsedTime * 2 + i * 3) * 0.1
      material.opacity = dark * twinkle * (i === leftmost ? last.current : 1)
    })
  })
  return (
    <group ref={ref}>
      {FAR.map((at, i) => (
        <sprite key={i} position={at} scale={9}>
          <spriteMaterial
            map={texture}
            transparent
            depthWrite={false}
            fog={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  )
}
// Which of them lies furthest to the left for someone on the jetty.
const leftmost = (() => {
  const from = berth(9, 0)
  const bearing = FAR.map((at) => {
    const off = Math.atan2(at.x - from.x, at.z - from.z) - berthYaw
    return Math.atan2(Math.sin(off), Math.cos(off))
  })
  return bearing.indexOf(Math.max(...bearing))
})()

// --- 第三章: the dyer's yard. ----------------------------------------------------------

const dyes = ["#a63a2b", "#d29a2e", "#2d5a94", "#b5562f", "#3b7a86", "#c9b48a"]
// Cloth on a line. It hangs in folds and swings out when the wind comes.
function Washing({
  from,
  to,
  colours,
}: {
  from: THREE.Vector3
  to: THREE.Vector3
  colours: string[]
}) {
  const across = to.clone().sub(from)
  const length = Math.hypot(across.x, across.z)
  const yaw = Math.atan2(-across.z, across.x)
  const width = (length - 0.3) / colours.length
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uGust: gust }), [])
  const sheets = useMemo(
    () =>
      colours.map((colour, i) => {
        const geometry = new THREE.PlaneGeometry(width * 0.9, 1.12, 18, 14)
        geometry.translate(0, -0.56, 0)
        const material = cloth(colour)
        const before = material.onBeforeCompile.bind(material)
        material.onBeforeCompile = (shader, renderer) => {
          before(shader, renderer)
          Object.assign(shader.uniforms, uniforms, {
            uSeed: { value: i * 1.7 + length },
          })
          shader.vertexShader = shader.vertexShader
            .replace(
              "#include <common>",
              "#include <common>\nuniform float uTime, uGust, uSeed;"
            )
            .replace(
              "#include <beginnormal_vertex>",
              `float down = -position.y / 1.12;
              float ripple = position.x * 9.0 + uSeed + uTime * (1.2 + uGust * 3.5) - down * 3.0;
              float amount = (0.02 + 0.075 * uGust) * down;
              vec3 objectNormal = normalize(vec3(-cos(ripple) * amount * 9.0, uGust * 0.6 * down, 1.0));`
            )
            .replace(
              "#include <begin_vertex>",
              `vec3 transformed = position;
              transformed.z += sin(ripple) * amount;
              float lift = down * down * uGust * (0.55 + 0.18 * sin(uTime * 2.3 + uSeed));
              transformed.z += lift * 0.95;
              transformed.y += lift * 0.42;`
            )
        }
        material.customProgramCacheKey = () => "washing"
        return { geometry, material, x: 0.15 + width * (i + 0.5) }
      }),
    [colours, width, length, uniforms]
  )
  const clock = useRef(uniforms.uTime)
  useFrame((state) => {
    clock.current.value = state.clock.elapsedTime
  })
  return (
    <group position={from.clone().setY(from.y + 1.6)} rotation-y={yaw}>
      <mesh
        position={[length / 2, (to.y - from.y) / 2, 0]}
        rotation-z={Math.PI / 2 + Math.atan2(to.y - from.y, length)}
      >
        <cylinderGeometry args={[0.008, 0.008, length, 6]} />
        <meshStandardMaterial color="#8d7a58" />
      </mesh>
      {sheets.map(({ geometry, material, x }, i) => (
        <mesh
          key={i}
          geometry={geometry}
          material={material}
          position={[x, ((to.y - from.y) * x) / length, 0]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  )
}

const LINES = [
  {
    from: yard.at(-2.3, 0, -1.5),
    to: yard.at(2.3, 0, -1.7),
    colours: dyes.slice(0, 4),
  },
  {
    from: yard.at(2.7, 0, -0.7),
    to: yard.at(3.1, 0, 2.2),
    colours: dyes.slice(2, 5),
  },
  {
    from: yard.at(-2.9, 0, -2.8),
    to: yard.at(1.5, 0, -3.1),
    colours: [dyes[5], dyes[2], dyes[0], dyes[1]],
  },
]
// Thirty folded bolts of red that nobody came back for.
const madder = cloth("#8a3328")
function RedCloth() {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const random = seeded(30)
    const at = new THREE.Object3D()
    for (let i = 0; i < 30; i++) {
      at.position.set(
        ((i % 3) - 1) * 0.31 + (random() - 0.5) * 0.02,
        0.035 + Math.floor(i / 3) * 0.066,
        (random() - 0.5) * 0.03
      )
      at.rotation.y = (random() - 0.5) * 0.09
      at.updateMatrix()
      ref.current?.setMatrixAt(i, at.matrix)
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh
      ref={ref}
      args={[bolt, madder, 30]}
      position={clothPile.position}
      rotation-y={clothPile.yaw}
      castShadow
      receiveShadow
    />
  )
}
const bolt = new RoundedBoxGeometry(0.29, 0.062, 0.42, 3, 0.026)

const pinned = (() => {
  const random = seeded(12)
  return Array.from({ length: 8 }, (_, i) => ({
    x: -0.68 + (i % 4) * 0.45 + (random() - 0.5) * 0.1,
    y: 1.22 - Math.floor(i / 4) * 0.42 + (random() - 0.5) * 0.06,
    turn: (random() - 0.5) * 0.3,
  }))
})()
// What stands in the way is there even when its model never comes.
const plain = cloth("#7a5a3c")
const VAT: [number, number, number] = [0.72, 0.6, 0]
function Standing({
  name,
  size: [w, h, d],
  ...place
}: { name: string; size: [number, number, number] } & ThreeElements["group"]) {
  return (
    <Arriving
      instead={
        <group {...place}>
          <mesh material={plain} position-y={h / 2} castShadow>
            {d ? (
              <boxGeometry args={[w, h, d]} />
            ) : (
              <cylinderGeometry args={[w / 2, w / 2, h, 24]} />
            )}
          </mesh>
        </group>
      }
    >
      <Thing name={name} {...place} />
    </Arriving>
  )
}

function Yard() {
  const step = useGameStore((state) => state.step)
  if (!reached("wind", step)) return null
  return (
    <>
      <Standing
        size={VAT}
        name="vat_red"
        position={yard.at(-1.05, 0, 0.1)}
        rotation-y={0.4}
      />
      <Standing
        size={VAT}
        name="vat_yellow"
        position={yard.at(0, 0, -0.35)}
        rotation-y={2.1}
      />
      <Standing
        size={VAT}
        name="vat_blue"
        position={yard.at(1.1, 0, 0.15)}
        rotation-y={4}
      />
      {LINES.flatMap(({ from, to }) => [from, to]).map((at, i) => (
        <Standing key={i} size={[0.07, 1.9, 0]} name="pole" position={at} />
      ))}
      {LINES.map((line, i) => (
        <Washing key={i} {...line} />
      ))}
      <RedCloth />
      <group position={wallSpot.position} rotation-y={wallSpot.yaw}>
        <Standing size={[2, 1.4, 0.08]} name="wall" />
        {reached("words", step) &&
          pinned.map(({ x, y, turn }, i) => (
            <Arriving key={i}>
              <Thing
                name="tag"
                position={[x, y - 0.1, 0.026]}
                rotation-z={turn}
                scale={1.25}
              />
            </Arriving>
          ))}
      </group>
    </>
  )
}

// Paper tags tumbling over the meadow. When the wind drops they come down.
export function Tags() {
  const step = useGameStore((state) => state.step)
  const ref = useRef<THREE.Group>(null)
  useFrame((state, frame) => {
    if (!ref.current || step !== "tags") return
    const delta = Math.min(frame, 0.1)
    const t = state.clock.elapsedTime
    // Six seconds of wind, five of calm.
    const blow = smoothstep(
      Math.sin((t / 11) * Math.PI * 2) + 0.15,
      -0.25,
      0.35
    )
    stage.sky.gust = blow
    const { at: hero } = stage.hero
    ref.current.children.forEach((child, i) => {
      const tag = stage.tags[i]
      child.visible = Boolean(tag) && !tag.caught
      if (!child.visible) return
      const { at } = tag
      const seed = i * 2.3
      // Round and round the yard rather than out to sea.
      const dx = at.x - yard.position.x - 2
      const dz = at.z - yard.position.z - 2
      const out = Math.hypot(dx, dz) || 1
      const go = blow * (0.9 + 0.5 * Math.sin(t * 0.7 + seed)) * delta
      at.x += (-dz / out) * go * 1.5 + (dx / out) * (7 - out) * go * 0.12
      at.z += (dx / out) * go * 1.5 + (dz / out) * (7 - out) * go * 0.12
      const low = terrainHeight(at.x, at.z)
      const high = blow * (0.75 + 0.45 * Math.sin(t * 1.9 + seed))
      at.y = damp(at.y, low + 0.05 + high, 3, delta)
      child.position.copy(at)
      const up = clamp((at.y - low - 0.05) * 3, 0, 1)
      child.rotation.set(
        lerp(-1.25, Math.sin(t * 5 + seed) * 0.9, up),
        seed + t * 1.7 * up,
        Math.cos(t * 4 + seed) * 0.8 * up
      )
      if (Math.hypot(hero.x - at.x, hero.z - at.z) < 0.85) catchTag(i)
    })
  })
  if (step !== "tags") return null
  return (
    <group ref={ref}>
      {pinned.map((_, i) => (
        <group key={i}>
          <Arriving instead={<Slip />}>
            <Thing name="tag" scale={2.1} />
          </Arriving>
        </group>
      ))}
    </group>
  )
}

// A plain slip of paper, for when the drawn ones don't arrive: the story
// can't go on without something to catch.
const Slip = () => (
  <mesh position-y={0.1}>
    <planeGeometry args={[0.2, 0.28]} />
    <meshBasicMaterial color="#fff6dc" side={THREE.DoubleSide} />
  </mesh>
)

// The kite, its line running back to the apprentice's hands.
const LINE_POINTS = 24
function Kite() {
  const ref = useRef<THREE.Group>(null)
  const now = useRef(0)
  const line = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(LINE_POINTS * 3), 3)
    )
    const line = new THREE.Line(
      geometry,
      new THREE.LineBasicMaterial({ color: "#f3ead6" })
    )
    line.frustumCulled = false
    return line
  }, [])
  const string = useRef(line)
  const hand = useRef(new THREE.Vector3())
  useFrame((state, delta) => {
    const group = ref.current
    if (!group) return
    const { id, out } = stage.kite
    group.visible = string.current.visible = id !== null
    if (!id) return void (now.current = 0)
    now.current = damp(now.current, 0.12 + out, 0.9, delta)
    const t = state.clock.elapsedTime
    const far = now.current
    const calm = 1 - gust.value
    group.position.set(
      kiteHill.x - far * 7 + Math.sin(t * 0.8) * (0.3 + far),
      kiteHill.y + 1.5 + far * 11 - calm * 0.5 * far + Math.sin(t * 1.3) * 0.25,
      kiteHill.z + 2.2 + far * 26
    )
    group.rotation.set(0.45, Math.PI + 0.1, Math.sin(t * 1.7) * 0.14)
    group.scale.setScalar(1 + far * 2.2)
    group.children.forEach((child, i) => {
      child.visible = (["big", "bird", "plain"] as const)[i] === id
    })
    const points = string.current.geometry.attributes
      .position as THREE.BufferAttribute
    hand.current.copy(stage.hero.at).y += 0.62
    for (let i = 0; i < LINE_POINTS; i++) {
      const s = i / (LINE_POINTS - 1)
      const sag = Math.sin(s * Math.PI) * (0.3 + calm * 1.2) * far
      points.setXYZ(
        i,
        lerp(hand.current.x, group.position.x, s),
        lerp(hand.current.y, group.position.y, s) - sag,
        lerp(hand.current.z, group.position.z, s)
      )
    }
    points.needsUpdate = true
  })
  return (
    <>
      <group ref={ref} visible={false}>
        <Thing name="kite_big" />
        <Thing name="kite_bird" />
        <Thing name="kite_plain" />
      </group>
      <primitive object={line} />
    </>
  )
}

// The rowing boat from the harbour again, drawn up on the beach.
function useBoat() {
  const { scene } = useGLTF(TOWN_URL, false, true)
  return useMemo(() => {
    const boat = atOrigin(
      scene.children.find((child) => child.name === "rowboat")!
    )
    boat.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.material = weathered(
        object.material as THREE.MeshStandardMaterial,
        {
          rust: 0,
          relief: false,
        }
      )
      object.castShadow = true
    })
    keepDry(boat)
    return boat
  }, [scene])
}
function Boats() {
  const step = useGameStore((state) => state.step)
  const kite = useGameStore((state) => state.kite)
  const aboard = useGameStore((state) => state.aboard)
  const boat = useBoat()
  const boats = useMemo(() => beach.map(() => boat.clone()), [boat])
  const count =
    step === "boats" ? (kite === "big" ? 2 : 4) : step === "show" ? 1 : 0
  // In a group each, as the model brings a height of its own.
  return (
    <>
      {boats.slice(0, count).map((boat, i) => (
        <group
          key={i}
          position={[
            beach[i].x,
            Math.max(-0.1, terrainHeight(beach[i].x, beach[i].z) - 0.04),
            beach[i].z,
          ]}
          rotation={[0, beach[i].yaw, 0.04]}
        >
          <primitive object={boat} />
        </group>
      ))}
      {step === "drive" && !aboard.includes("fan") && (
        <group position={waiting.fan.clone().setY(-0.1)} rotation-y={0.35}>
          <primitive object={boats[3]} />
        </group>
      )}
    </>
  )
}

// --- The shadow stage. ----------------------------------------------------------------------

const CLOTH = { w: 2.16, h: 1.12, y: 0.99 }
function Theatre() {
  const step = useGameStore((state) => state.step)
  const lamp = useThing("footlamp", "ember")
  const flame = useRef(lamp.paint("ember"))
  const screen = useRef<THREE.MeshBasicMaterial>(null)
  const shape = useRef<THREE.Mesh>(null)
  const crowd = useRef<THREE.Group>(null)
  const glow = useRef(0)
  const textures = useMemo(() => silhouettes(), [])
  const shown = useRef<string | null>(null)
  useFrame((state, delta) => {
    const { show } = stage
    const t = state.clock.elapsedTime
    glow.current = damp(glow.current, show.lamp, 4, delta)
    const flicker = 1 + Math.sin(t * 9) * 0.02 + Math.sin(t * 23) * 0.015
    flame.current.emissiveIntensity = glow.current * 1.6 * flicker
    screen.current?.color
      .setRGB(1, 0.8, 0.52)
      .multiplyScalar(0.12 + glow.current * 0.86 * flicker)
    if (shape.current) {
      const material = shape.current.material as THREE.MeshBasicMaterial
      if (shown.current !== show.shape) {
        shown.current = show.shape
        material.map = show.shape ? textures[show.shape] : null
        material.needsUpdate = true
      }
      const since = (performance.now() - show.since) / 1000
      shape.current.visible = show.shape !== null
      material.opacity = Math.min(1, since / 0.8) * 0.9 * glow.current
      // Comes on from the side, and is never quite still.
      shape.current.position.x =
        (1 - Math.min(1, since / 2.4)) ** 2 * -0.8 + Math.sin(t * 0.7) * 0.05
      shape.current.position.y = CLOTH.y + Math.sin(t * 1.6) * 0.018
      shape.current.rotation.z = Math.sin(t * 1.1) * 0.03
    }
    if (crowd.current) {
      crowd.current.visible = show.crowd > 0
      crowd.current.children.forEach((one, i) => {
        one.rotation.z = Math.sin(t * 0.9 + i * 2.1) * 0.05
      })
    }
  })
  if (step !== "show" && step !== "lamp" && step !== "gone") return null
  return (
    <group position={theatre.position} rotation-y={theatre.yaw}>
      <Thing name="stage" />
      <mesh position={[0, CLOTH.y, 0.13]}>
        <planeGeometry args={[CLOTH.w, CLOTH.h]} />
        <meshBasicMaterial ref={screen} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={shape} position={[0, CLOTH.y, 0.137]}>
        <planeGeometry args={[CLOTH.w * 0.86, CLOTH.h * 0.92]} />
        <meshBasicMaterial transparent depthWrite={false} color="#2a1408" />
      </mesh>
      <group position={[0.6, 0, 0.75]} rotation-y={Math.PI}>
        <primitive object={lamp.thing} />
      </group>
      <group ref={crowd}>
        {audience.map(({ x, y, z, size }, i) => (
          <group key={i} position={[x, y, z]} scale={size}>
            <mesh position-y={0.28} material={dark}>
              <capsuleGeometry args={[0.17, 0.26, 6, 14]} />
            </mesh>
            <mesh position-y={0.68} material={dark}>
              <sphereGeometry args={[0.115, 16, 12]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
const dark = cloth("#2c2a33")
// On the ground, wherever that is in front of the stage.
const audience = (() => {
  const random = seeded(3)
  return [-1.7, -1.05, -0.3, 0.5, 1.15, 1.8, -1.4, -0.7, 0.85, 1.5].map(
    (across, i) => {
      const x = across + (random() - 0.5) * 0.2
      const z = (i < 6 ? 2.35 : 3.05) + (random() - 0.5) * 0.25
      return {
        x,
        y: theatre.at(x, 0, z).y - theatre.position.y - 0.06,
        z,
        size: i % 4 === 1 ? 0.72 : 0.95 + random() * 0.12,
      }
    }
  )
})()

// --- 第四章: where the castle has been. --------------------------------------------------------

const PRINTS = 56
function Footprints() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const glow = useRef(0)
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 64
    const pen = canvas.getContext("2d")!
    const soft = pen.createRadialGradient(32, 32, 8, 32, 32, 31)
    soft.addColorStop(0, "rgba(255,255,255,1)")
    soft.addColorStop(0.65, "rgba(255,255,255,0.85)")
    soft.addColorStop(1, "rgba(255,255,255,0)")
    pen.fillStyle = soft
    pen.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(canvas)
  }, [])
  const matrices = useMemo(
    () =>
      Array.from({ length: PRINTS }, (_, i) => {
        const around = (i / PRINTS) * Math.PI * 2
        const r = CASTLE_LOOP_RADIUS + (i % 2 ? 1.75 : -1.75)
        const x = Math.cos(around) * r
        const z = Math.sin(around) * r
        return new THREE.Matrix4()
          .makeRotationY(-around)
          .setPosition(x, terrainHeight(x, z) + 0.28, z)
      }),
    []
  )
  useFrame((_, delta) => {
    const mesh = ref.current
    if (!mesh) return
    glow.current = damp(glow.current, stage.ring, 1.4, delta)
    mesh.visible = glow.current > 0.01
    ;(mesh.material as THREE.MeshBasicMaterial).opacity = glow.current * 0.55
    if (!mesh.userData.set) {
      matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
      mesh.instanceMatrix.needsUpdate = true
      mesh.userData.set = true
    }
  })
  return (
    <instancedMesh
      ref={ref}
      args={[flat, undefined, PRINTS]}
      frustumCulled={false}
    >
      <meshBasicMaterial
        map={texture}
        color="#cfe0ff"
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  )
}
const flat = new THREE.PlaneGeometry(1.5, 1.15).rotateX(-Math.PI / 2)

// --- 第五章: gifts, and the one room in the castle. ---------------------------------------------

function Gifts() {
  const step = useGameStore((state) => state.step)
  if (!between("offers", "drive", step)) return null
  return (
    <>
      <Thing name="gift_stove" {...rest(gifts.aunt)} />
      <Thing name="gift_boiler" {...rest(gifts.fan)} />
      <Thing name="gift_chimney" {...rest(gifts.lan)} />
    </>
  )
}
// Set down flat on the slope, whichever way it runs.
const rest = ({ position, yaw }: { position: THREE.Vector3; yaw: number }) => {
  const { x, z } = position
  const e = 0.45
  const rise = (dx: number, dz: number) =>
    (terrainHeight(x + dx, z + dz) - terrainHeight(x - dx, z - dz)) / (2 * e)
  const up = new THREE.Vector3(-rise(e, 0), 1, -rise(0, e)).normalize()
  const quaternion = new THREE.Quaternion()
    .setFromUnitVectors(new THREE.Vector3(0, 1, 0), up)
    .multiply(
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
    )
  return { position: position.clone().setY(position.y - 0.03), quaternion }
}

const soot = new THREE.MeshBasicMaterial({
  color: "#17110e",
  side: THREE.BackSide,
})
function Firebox() {
  const coals = useRef<THREE.Group>(null)
  const flames = useRef<THREE.Group>(null)
  const embers = useThing("coals", "ember")
  const tongues = useThing("flames", "ember")
  const heat = useRef([embers.paint("ember"), tongues.paint("ember")])
  const now = useRef({ coals: 0, lit: 0 })
  useFrame((state, delta) => {
    if (!coals.current || !flames.current) return
    const { hearth } = stage
    const t = state.clock.elapsedTime
    const n = now.current
    n.coals = damp(n.coals, hearth.coals, 5, delta)
    n.lit = damp(n.lit, hearth.lit, 1.6, delta)
    const heap = 0.45 + n.coals * 0.2
    coals.current.scale.set(heap * 1.05, heap, heap)
    flames.current.visible = n.lit > 0.02
    flames.current.scale.set(
      1.15 * n.lit,
      n.lit * (1.05 + Math.sin(t * 9) * 0.07 + Math.sin(t * 17) * 0.05),
      1.15 * n.lit
    )
    flames.current.rotation.z = Math.sin(t * 5) * 0.03
    heat.current[0].emissiveIntensity = n.lit * (1.3 + Math.sin(t * 3) * 0.2)
    heat.current[1].emissiveIntensity = 1.35 + Math.sin(t * 12) * 0.12
  })
  return (
    <group position={ROOM}>
      <Thing name="room" />
      {/* Nothing of the sky through the cracks. */}
      <mesh material={soot} position-y={1.1}>
        <cylinderGeometry args={[2.3, 2.3, 4.6, 32]} />
      </mesh>
      <group ref={coals} position={[0, 0.29, -1.56]}>
        <primitive object={embers.thing} />
      </group>
      <group ref={flames} position={[0, 0.34, -1.56]}>
        <primitive object={tongues.thing} />
      </group>
      <Thing name="sack" position={[-0.92, 0, -0.75]} />
      <Thing name="sack" position={[-1.22, 0, -0.42]} rotation-y={1.4} />
      <Thing
        name="sack"
        position={[-1.3, 0, -0.85]}
        rotation-y={2.6}
        scale={0.9}
      />
    </group>
  )
}

// --- 岛上的闲事. -----------------------------------------------------------------------------------

function Pages() {
  const step = useGameStore((state) => state.step)
  const found = useGameStore((state) => state.pages)
  const ref = useRef<THREE.Group>(null)
  const texture = useTexture("/textures/cloud.png")
  useFrame((state) => {
    const t = state.clock.elapsedTime
    ref.current?.children.forEach((page, i) => {
      page.rotation.z = Math.sin(t * 2.2 + i) * 0.05
      const glint = page.children[1] as THREE.Sprite
      glint.material.opacity = 0.16 + Math.sin(t * 1.8 + i * 2) * 0.1
    })
  })
  if (!reached("called", step) || step === "drive") return null
  return (
    <group ref={ref}>
      {pageSpots.map((at, i) =>
        found.includes(i) ? null : (
          <group key={i} position={at}>
            <Thing
              name="page"
              position-y={0.05}
              rotation-y={i * 1.3}
              scale={1.25}
            />
            <sprite position-y={0.14} scale={0.55}>
              <spriteMaterial
                map={texture}
                color="#fff3cf"
                transparent
                depthWrite={false}
              />
            </sprite>
          </group>
        )
      )}
    </group>
  )
}

// Everything the later chapters put on the island. Each waits for its own
// download, so that one that fails takes nothing else with it.
export function Sets() {
  const step = useGameStore((state) => state.step)
  const pieces: Record<string, ReactNode> = {
    berth: <Berth />,
    lights: <FarLights />,
    yard: <Yard />,
    kite: <Kite />,
    boats: <Boats />,
    theatre: <Theatre />,
    footprints: <Footprints />,
    gifts: <Gifts />,
    firebox: between("offers", "free", step) && <Firebox />,
    log: reached("climb", step) && (
      <Thing name="log" position={logSpot} rotation-y={0.7} />
    ),
    pages: <Pages />,
    bar: (
      <Thing name="bar" position={barSpot.position} rotation-y={barSpot.yaw} />
    ),
    seats: seats.map(
      ({ position, yaw, bench }, i) =>
        bench && (
          <Thing key={i} name="bench" position={position} rotation-y={yaw} />
        )
    ),
  }
  return Object.entries(pieces).map(([name, piece]) => (
    <Arriving key={name}>{piece}</Arriving>
  ))
}
