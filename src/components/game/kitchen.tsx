import { useTexture } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"

import { stoveNote } from "@/content/story"
import { reached, useGameStore } from "@/stores/game-store"

import { Aunt } from "./aunt"
import { stall } from "./places"
import { stage } from "./stage"
import { useThing } from "./things"

const { damp, clamp, lerp, smoothstep } = THREE.MathUtils

// Where the pan sits on the stove, and how big things in it are made so they
// can be read from where the cook stands.
const PAN = new THREE.Vector3(-0.14, 0.547, 0)

const raw = new THREE.Color("#a9b8bf")
const golden = new THREE.Color("#f0a13c")
const black = new THREE.Color("#2a1b14")

// What a side looks like at a given doneness.
function browned(done: number, into: THREE.Color) {
  into.lerpColors(raw, golden, smoothstep(done, 0.15, 0.95))
  return into.lerp(black, smoothstep(done, 1.12, 1.45))
}

// The upper side stays raw but browns along its edge as the lower side cooks.
function edged(material: THREE.MeshStandardMaterial): THREE.Color {
  // React may run the effect twice; the shader can only be changed once.
  if (material.userData.edge) return material.userData.edge
  const edge = { value: new THREE.Color() }
  const before = material.onBeforeCompile.bind(material)
  material.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer)
    shader.uniforms.uEdge = edge
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vHigh;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvHigh = normal.y;"
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform vec3 uEdge;\nvarying float vHigh;"
      )
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\ndiffuseColor.rgb = mix(uEdge * vColor.r, diffuseColor.rgb, smoothstep(0.35, 0.95, abs(vHigh)));"
      )
  }
  material.customProgramCacheKey = () => "edged"
  return (material.userData.edge = edge.value)
}

function Fish() {
  const { thing, paint } = useThing("fish", "fishtop fishbottom")
  const ref = useRef<THREE.Group>(null)
  const skins = useRef([paint("fishbottom"), paint("fishtop")])
  const edges = useRef<THREE.Color[]>([])
  useEffect(() => {
    edges.current = skins.current.map((skin) => edged(skin))
    skins.current.forEach((skin) => (skin.needsUpdate = true))
  }, [])
  const spare = useRef(new THREE.Color())
  useFrame((_, delta) => {
    const group = ref.current
    if (!group) return
    const { pan } = stage
    group.visible = pan.fish
    // Side 0 is the one that goes down first.
    skins.current.forEach((skin, i) => {
      browned(pan.done[i], skin.color)
      browned(pan.done[1 - i], spare.current)
      edges.current[i]?.copy(spare.current)
    })
    pan.turned = Math.min(9, pan.turned + delta)
    const over = clamp(pan.turned / 0.55, 0, 1)
    const from = pan.turned < 9 ? 1 : 0
    const turn = pan.side - from * (1 - over) * (pan.side ? 1 : 0)
    group.rotation.set(turn * Math.PI, 0.35, 0, "YXZ")
    const shake = pan.heat * 0.0012
    group.position.set(
      Math.sin(performance.now() / 31) * shake,
      0.03 + Math.sin(over * Math.PI) * 0.2 * from,
      Math.cos(performance.now() / 27) * shake
    )
  })
  return (
    <group ref={ref}>
      <primitive object={thing} />
    </group>
  )
}

function Oil() {
  return (
    <mesh position-y={0.0135} rotation-x={-Math.PI / 2}>
      <circleGeometry args={[0.118, 48]} />
      <meshStandardMaterial
        color="#d9962c"
        roughness={0.12}
        transparent
        opacity={0.5}
      />
    </mesh>
  )
}

// Oil spitting round the fish: lively at first, still when it has gone dry.
const DROPS = 46
function Bubbles() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const drops = useMemo(
    () =>
      Array.from({ length: DROPS }, (_, i) => {
        const around = i * 2.4
        const out = 0.055 + ((i * 37) % 60) / 1000
        return {
          x: Math.cos(around) * out * 1.25,
          z: Math.sin(around) * out,
          pace: 1.6 + ((i * 13) % 10) / 6,
          start: ((i * 29) % 100) / 100,
        }
      }),
    []
  )
  const matrix = useRef(new THREE.Matrix4())
  useFrame(() => {
    const mesh = ref.current
    if (!mesh) return
    const now = performance.now() / 1000
    const { heat, fish } = stage.pan
    mesh.visible = fish
    drops.forEach(({ x, z, pace, start }, i) => {
      const life = (now * pace + start) % 1
      const size = i / DROPS < heat ? Math.sin(life * Math.PI) : 0
      matrix.current
        .makeScale(size, size * 0.7, size)
        .setPosition(x, 0.013 + life * 0.008 * heat, z)
      mesh.setMatrixAt(i, matrix.current)
    })
    mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, DROPS]}>
      <sphereGeometry args={[0.0095, 10, 8]} />
      <meshStandardMaterial
        color="#ffe9a8"
        roughness={0.15}
        transparent
        opacity={0.8}
      />
    </instancedMesh>
  )
}

// Steam while it fries, brown smoke once it burns.
const PUFFS = 9
const white = new THREE.Color("#fffaf0")
const brown = new THREE.Color("#4c3a30")
function Steam() {
  const texture = useTexture("/textures/cloud.png")
  const group = useRef<THREE.Group>(null)
  const materials = useMemo(
    () =>
      Array.from(
        { length: PUFFS },
        () =>
          new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            depthWrite: false,
          })
      ),
    [texture]
  )
  const thick = useRef(0)
  const paints = useRef(materials)
  useFrame((state, delta) => {
    const now = performance.now() / 1000
    const { fish, heat, done, side } = stage.pan
    const burnt = fish ? smoothstep(done[side], 1.0, 1.4) : 0
    // Thinner when someone stands behind it.
    const thin = stage.hero.hidden ? 1 : 0.55
    const wish = fish ? (0.1 + heat * 0.1 + burnt * 0.5) * thin : 0
    thick.current = damp(thick.current, wish, 3, delta)
    group.current?.children.forEach((puff, i) => {
      const life = (now * 0.42 + i / PUFFS) % 1
      puff.position.set(
        Math.sin(i * 9.1 + now * 0.7) * 0.05 - life * 0.22,
        0.06 + life * 0.62,
        Math.cos(i * 5.3) * 0.05
      )
      puff.scale.setScalar(0.12 + life * 0.34)
      puff.quaternion.copy(state.camera.quaternion)
      // It sits inside a turned group; undo that first.
      puff.quaternion.premultiply(unturn)
      const material = paints.current[i]
      material.color.lerpColors(white, brown, burnt)
      material.opacity = Math.sin(life * Math.PI) * thick.current
    })
  })
  return (
    <group ref={group}>
      {materials.map((material, i) => (
        <mesh key={i} material={material} renderOrder={3}>
          <planeGeometry />
        </mesh>
      ))}
    </group>
  )
}
const unturn = new THREE.Quaternion()
  .setFromAxisAngle(new THREE.Vector3(0, 1, 0), stall.yaw)
  .invert()

function Sign() {
  const { thing, part } = useThing("sign")
  const fish = useRef(part("sign_fish"))
  useFrame(() => {
    const now = performance.now() / 1000
    fish.current.rotation.x = Math.sin(now * 1.3) * 0.1
    fish.current.rotation.z = Math.sin(now * 0.9) * 0.03
  })
  return <primitive object={thing} position={[1.55, 0, 0.1]} />
}

// The clock 秋姨 keeps, running at the visitor's own time.
export function Clock() {
  const { thing, part } = useThing("part_clock")
  const hands = useRef([part("clock_hour"), part("clock_minute")])
  useFrame(() => {
    const date = new Date()
    const minutes = date.getMinutes() + date.getSeconds() / 60
    hands.current[0].rotation.z =
      (-(date.getHours() % 12) / 12 - minutes / 720) * Math.PI * 2
    hands.current[1].rotation.z = (-minutes / 60) * Math.PI * 2
  })
  return <primitive object={thing} />
}

function ClockShelf() {
  const { thing } = useThing("shelf")
  return (
    <group position={[-0.72, 0, 0.02]} rotation-y={Math.PI - 0.5}>
      <primitive object={thing} />
      <group position={[0, 0.635, 0]}>
        <Clock />
      </group>
      <Note />
    </group>
  )
}

// The recipe, copied out by hand, that did better than all of 阿拾's skills.
function Note() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 256
    canvas.height = 300
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    const write = () => {
      const pen = canvas.getContext("2d")!
      pen.fillStyle = "#f4e8c8"
      pen.fillRect(0, 0, 256, 300)
      pen.fillStyle = "#3a2c22"
      pen.font = '33px "Zhuque Fangsong", serif'
      stoveNote.forEach((line, i) => {
        pen.save()
        pen.translate(18, 74 + i * 82)
        pen.rotate([-0.03, 0.02, -0.015][i])
        pen.fillText(line, 0, 0, 224)
        pen.restore()
      })
      map.needsUpdate = true
    }
    write()
    // Once more in the right hand, when the typeface has come.
    void document.fonts
      .load('33px "Zhuque Fangsong"', stoveNote.join(""))
      .then(write, () => {})
    return map
  }, [])
  return (
    <group position={[0.02, 0.52, 0.16]} rotation-z={0.05}>
      <mesh castShadow>
        <planeGeometry args={[0.2, 0.235]} />
        <meshStandardMaterial map={texture} roughness={1} />
      </mesh>
      <mesh rotation-y={Math.PI}>
        <planeGeometry args={[0.2, 0.235]} />
        <meshStandardMaterial color="#e6d8b4" roughness={1} />
      </mesh>
    </group>
  )
}

// 秋姨's kitchen on the quay: stove, table, recipe and sign.
export function Kitchen() {
  const step = useGameStore((state) => state.step)
  const stove = useThing("stove")
  const pan = useThing("pan")
  const board = useThing("board")
  const spatula = useThing("spatula")
  const tool = useRef<THREE.Group>(null)
  const stand = useRef<THREE.Group>(null)
  const sheet = useRef(board.part("board_sheet"))
  const lid = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    // The pan rocks a little in her hands while something is frying.
    const now = performance.now() / 1000
    const busy = stage.aunt.act === "cook" && stage.pan.fish ? 1 : 0
    if (lid.current) {
      lid.current.rotation.x = Math.sin(now * 6.2) * 0.04 * busy
      lid.current.position.x = PAN.x + Math.sin(now * 3.1) * 0.012 * busy
    }
    if (stand.current)
      stand.current.scale.setScalar(
        damp(stand.current.scale.x, stage.board, 5, delta)
      )
    sheet.current.rotation.x =
      -0.1 + (stage.wind ? Math.sin(now * 9) * 0.16 + 0.1 : 0)
    if (tool.current)
      tool.current.position.y = damp(
        tool.current.position.y,
        lerp(0.56, 0.6, busy),
        6,
        delta
      )
  })
  return (
    <>
      <group position={stall.position} rotation-y={stall.yaw}>
        <primitive object={stove.thing} />
        <group ref={lid} position={PAN}>
          <primitive object={pan.thing} rotation-y={Math.PI - 0.25} />
          <Fish />
          <Oil />
          <Bubbles />
          <Steam />
        </group>
        <group ref={tool} position={[0.6, 0.56, -0.02]} rotation-y={1.9}>
          <primitive object={spatula.thing} />
        </group>
        <group ref={stand} position={[-0.95, 0, -0.4]} rotation-y={0.5}>
          <primitive object={board.thing} />
        </group>
        <Sign />
        {reached("third", step) && <ClockShelf />}
      </group>
      <Aunt />
    </>
  )
}
