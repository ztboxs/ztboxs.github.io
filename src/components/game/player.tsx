import {
  CameraControls,
  useKeyboardControls,
  useProgress,
} from "@react-three/drei"
import { useFrame, useThree } from "@react-three/fiber"
import {
  CapsuleCollider,
  type RapierCollider,
  type RapierRigidBody,
  RigidBody,
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier"
import { type RefObject, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"

import {
  offKerb,
  QUAY_HEIGHT,
  shoreOffset,
  terrainHeight,
} from "@/components/world/terrain-shape"
import { Arriving } from "@/components/world/arriving"
import { fromQuay } from "@/components/world/town"

import { game, reached, reading } from "@/stores/game-store"

import { Apprentice } from "./apprentice"
import { ahead, leanShot } from "./chapters"
import { press } from "./scenes"
import { advance } from "./script"
import type { Keys } from "./keys"
import { dryLand } from "./places"
import type { Foot } from "./solids"
import { footstep } from "./sound"
import { stage } from "./stage"

const PACE = 2.6
const HURRY = 4.6
const FALL = 14
// Seconds to get up to speed, or to a stop.
const GET_GOING = 0.09
const STOP = 0.07
// The body is an upright capsule, kept a hair away from everything.
const HALF_HEIGHT = 0.27
const RADIUS = 0.26
const SKIN = 0.02
const FEET = HALF_HEIGHT + RADIUS + SKIN
// Feet lower than this are in water one can't walk out of.
const WET = -0.5

// The boat lets the apprentice off at the far end of the jetty, facing land.
// ?at=x,z starts somewhere else, for checking a place.
const dry = () => dryLand.clone().setY(dryLand.y + FEET + 0.1)
// Worked out anew each time: the reading page may have been in between.
function land() {
  const at = new URLSearchParams(location.search).get("at")
  // A saved game goes on where it was left.
  const saved = game.get()
  if (!at && saved.at && reached("pile", saved.step)) {
    const y = saved.at[1]
    // Nor in the lake.
    if (y - FEET < WET) return dry()
    // Older saves may lie on the kerb, which used to be a trap.
    const [x, z] = offKerb(saved.at[0], saved.at[2])
    // Never inside a hill, should the island have changed since.
    return new THREE.Vector3(
      x,
      Math.max(y, terrainHeight(x, z) + FEET + 0.1),
      z
    )
  }
  if (!at) return fromQuay(7.6, 0).setY(1.13 + FEET)
  const [x, z] = at.split(",").map(Number)
  return new THREE.Vector3(x, terrainHeight(x, z) + FEET + 0.3, z)
}
const inland = fromQuay(0, 0).sub(fromQuay(1, 0))
// Off the boat one looks inland, later on towards whatever comes next.
function outlook(from: THREE.Vector3) {
  const { step, at } = game.get()
  const way = inland.clone()
  if (at && reached("pile", step)) way.copy(ahead()).sub(from).setY(0)
  return way.lengthSq() > 1 ? way.normalize() : inland.clone()
}

const EYES = 0.4
const CLOSEST = 1.6
const FARTHEST = 9
// How far the view tips, measured from straight down. The camera itself goes no
// lower than LEVEL, or it would be in the ground; past that it stays where it
// is and only the view lifts, nearly to straight overhead.
const LOOK_DOWN = 0.35
const LEVEL = 1.62
const LOOK_UP = Math.PI / 2 + 1.3

const { damp, clamp, smoothstep } = THREE.MathUtils

function underfoot({ x, y, z }: THREE.Vector3) {
  if (y > 100) return "wood"
  const off = shoreOffset(x, z)
  if (off > 2.4 && y > FEET + 0.8) return "wood"
  return off > -4 && off <= 2.4 && Math.abs(y - FEET - QUAY_HEIGHT) < 0.25
    ? "stone"
    : "grass"
}

// Should the apprentice's own model never arrive, the story still goes on.
function StandIn() {
  return (
    <>
      <mesh position-y={0.42} castShadow>
        <capsuleGeometry args={[0.17, 0.46, 6, 18]} />
        <meshStandardMaterial color="#8a6a43" roughness={1} />
      </mesh>
      <mesh position-y={0.96} castShadow>
        <sphereGeometry args={[0.13, 20, 16]} />
        <meshStandardMaterial color="#e0b48c" roughness={1} />
      </mesh>
    </>
  )
}

// Someone to walk the island as: keys or a click on the ground to walk, drag
// to look round, the wheel to come closer.
export function Player({
  blockers,
  feetRef,
}: {
  blockers: RefObject<THREE.Mesh[]>
  feetRef: RefObject<Foot[]>
}) {
  const body = useRef<RapierRigidBody>(null)
  const capsule = useRef<RapierCollider>(null)
  const figure = useRef<THREE.Group>(null)
  const rig = useRef<CameraControls>(null)
  const speed = useRef(0)
  const [{ landing, way: facing }] = useState(() => {
    const landing = land()
    return { landing, way: outlook(landing) }
  })
  const [, keys] = useKeyboardControls<Keys>()
  const { world, rapier } = useRapier()
  const canvas = useThree((state) => state.gl.domElement)
  const camera = useThree((state) => state.camera)

  const goal = useRef<{ at: THREE.Vector3; best: number; since: number }>(null)
  const mark = useRef<THREE.Mesh>(null)
  const safe = useRef({ at: landing.clone(), next: 0 })
  const dragging = useRef(false)
  const lastDrag = useRef(-Infinity)
  // Where the visitor wants to look, and where the view has got to.
  const tilt = useRef({ wanted: 1.5, now: 1.5 })
  const eyes = useRef(landing.y + EYES)
  // Where to go and how fast, set for every picture and used by every step of
  // the physics.
  const wish = useRef(new THREE.Vector3())
  const velocity = useRef(new THREE.Vector3())
  const grounded = useRef(false)
  const treading = useRef(0)
  // Steps of the physics since there was something to stand on, how long that
  // has taken, and when the walker was last pulled out of the lake.
  const settled = useRef(0)
  const waited = useRef(0)
  const rescued = useRef(-Infinity)
  const spare = useMemo(
    () => ({
      look: new THREE.Vector3(),
      way: new THREE.Vector3(),
      at: new THREE.Vector3(),
    }),
    []
  )

  useEffect(() => {
    const controls = rig.current
    if (!controls) return
    controls.colliderMeshes = blockers.current
    controls.mouseButtons.right = controls.mouseButtons.left
    controls.mouseButtons.middle = 0
    controls.setLookAt(
      landing.x - facing.x * 4.6 + facing.z * 0.8,
      landing.y + 0.75,
      landing.z - facing.z * 4.6 - facing.x * 0.8,
      landing.x,
      landing.y + EYES,
      landing.z,
      false
    )
  }, [blockers, landing, facing])

  // Dragging up and down tips the view. Going round is left to the controls.
  useEffect(() => {
    let last: number | null = null
    let across = 0
    const down = (event: PointerEvent) => {
      if (event.button === 1) return
      last = event.clientY
      across = event.clientX
    }
    const move = (event: PointerEvent) => {
      if (last === null) return
      const turn =
        ((last - event.clientY) / canvas.clientHeight) * Math.PI * 1.4
      last = event.clientY
      if (game.get().driving)
        stage.camera.round -=
          ((event.clientX - across) / canvas.clientWidth) * 4
      across = event.clientX
      tilt.current.wanted = clamp(
        tilt.current.wanted + turn,
        LOOK_DOWN,
        LOOK_UP
      )
    }
    const up = () => (last = null)
    canvas.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    window.addEventListener("blur", up)
    return () => {
      canvas.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      window.removeEventListener("blur", up)
    }
  }, [canvas])

  // A press that didn't turn into a drag picks a spot to walk to.
  useEffect(() => {
    let from: { x: number; y: number; at: number } | null = null
    const caster = new THREE.Raycaster()
    const down = (event: PointerEvent) => {
      from =
        event.button === 0
          ? { x: event.clientX, y: event.clientY, at: event.timeStamp }
          : null
    }
    const up = (event: PointerEvent) => {
      if (!from || !body.current) return
      const moved = Math.hypot(event.clientX - from.x, event.clientY - from.y)
      const held = event.timeStamp - from.at
      from = null
      if (moved > 6 || held > 500) return
      // During a scene a click means: go on.
      const { busy, driving, line, sitting } = game.get()
      if (sitting) return press()
      if (busy && (!driving || line)) return advance()
      const box = canvas.getBoundingClientRect()
      caster.setFromCamera(
        new THREE.Vector2(
          ((event.clientX - box.left) / box.width) * 2 - 1,
          1 - ((event.clientY - box.top) / box.height) * 2
        ),
        camera
      )
      const { origin, direction } = caster.ray
      if (driving) {
        // The castle goes where one points, on land or at sea.
        const far = direction.y < 0 ? Math.min(90, -origin.y / direction.y) : 90
        stage.castle.heading = caster.ray.at(far, new THREE.Vector3())
        return
      }
      const hit = world.castRay(
        new rapier.Ray(origin, direction),
        120,
        true,
        undefined,
        undefined,
        undefined,
        body.current,
        // The unseen wall in the water is not something to click on.
        (collider) => !collider.parent()?.userData
      )
      if (!hit) return
      goal.current = {
        at: caster.ray.at(hit.timeOfImpact, new THREE.Vector3()),
        best: Infinity,
        since: 0,
      }
    }
    canvas.addEventListener("pointerdown", down)
    canvas.addEventListener("pointerup", up)
    return () => {
      canvas.removeEventListener("pointerdown", down)
      canvas.removeEventListener("pointerup", up)
    }
  }, [canvas, camera, world, rapier])

  // Rapier's own way of walking a shape through the world: it slides along
  // walls, climbs steps and slopes and stays on the ground going downhill.
  const controller = useRef<ReturnType<
    typeof world.createCharacterController
  > | null>(null)
  useEffect(() => {
    const walk = world.createCharacterController(SKIN)
    walk.enableAutostep(0.32, 0.12, false)
    walk.enableSnapToGround(0.35)
    walk.setMaxSlopeClimbAngle(1.22)
    walk.setMinSlopeSlideAngle(1.22)
    controller.current = walk
    return () => {
      controller.current = null
      world.removeCharacterController(walk)
    }
  }, [world])

  // Sixty times a second, however fast or slow the pictures come.
  useBeforePhysicsStep(() => {
    const walk = controller.current
    if (!walk || !body.current || !capsule.current) return
    // The quay is downloaded: until it is there, stay put instead of falling
    // through where it will be.
    if (!stage.solid) settled.current = 0
    else settled.current++
    if (settled.current < 4) return
    const dt = world.timestep
    const v = velocity.current
    const ease =
      1 - Math.exp(-dt / (wish.current.lengthSq() ? GET_GOING : STOP))
    v.x += (wish.current.x - v.x) * ease
    v.z += (wish.current.z - v.z) * ease
    v.y = grounded.current ? -0.2 : Math.max(-12, v.y - FALL * dt)

    const at = body.current.translation()
    const step = { x: v.x * dt, y: v.y * dt, z: v.z * dt }
    // The castle doesn't look where it treads: its feet shove people aside.
    for (const foot of feetRef.current) {
      const dx = at.x - foot.x
      const dz = at.z - foot.z
      const gap = Math.hypot(dx, dz) || 1e-3
      const push = Math.min(foot.radius + RADIUS - gap, 3 * dt)
      if (push <= 0) continue
      step.x += (dx / gap) * push
      step.z += (dz / gap) * push
    }
    walk.computeColliderMovement(capsule.current, step)
    const moved = walk.computedMovement()
    grounded.current = walk.computedGrounded()
    // Walking into a wall is standing still, for the legs as well. Going up a
    // steep hill is only slow.
    const got = Math.hypot(moved.x, moved.z) / dt
    if (got < Math.hypot(v.x, v.z) * 0.15) {
      v.x = moved.x / dt
      v.z = moved.z / dt
    }
    body.current.setNextKinematicTranslation({
      x: at.x + moved.x,
      y: at.y + moved.y,
      z: at.z + moved.z,
    })
  })

  // Runs after the physics has moved the body and before the camera controls
  // update, so the two never drift a frame apart.
  useFrame((state, delta) => {
    const controls = rig.current
    if (!body.current || !figure.current || !controls) return
    const now = state.clock.elapsedTime
    // Where the figure is drawn, which is smoother than the physics' steps.
    const at = figure.current.parent!.getWorldPosition(spare.at)
    const pressed = keys()
    const { busy } = game.get()
    const { hero } = stage
    const v = velocity.current
    const steering =
      !busy &&
      !reading() &&
      (pressed.forward || pressed.back || pressed.left || pressed.right)
    if (hero.warp) {
      const { x, y, z } = hero.warp
      body.current.setTranslation({ x, y: y + FEET + 0.03, z }, true)
      at.copy(hero.warp).y += FEET
      safe.current.at.copy(at).y += 0.1
      safe.current.next = now + 0.5
      stage.trail.length = 0
      v.set(0, 0, 0)
      goal.current = null
      eyes.current = at.y + EYES
      hero.warp = null
      hero.at.copy(at).y -= FEET
      return
    }
    if (hero.walkTo) {
      goal.current = { at: hero.walkTo.clone(), best: Infinity, since: 0 }
      hero.walkTo = null
    }
    hero.at.copy(at).y -= FEET
    // Footprints, for whoever follows.
    const last = stage.trail[stage.trail.length - 1]
    if (!last || last.distanceToSquared(hero.at) > 0.015) {
      stage.trail.push(hero.at.clone())
      if (stage.trail.length > 90) stage.trail.shift()
    }

    camera.getWorldDirection(spare.look).setY(0).normalize()
    const { look, way } = spare
    way.set(0, 0, 0)
    let hurry = pressed.hurry && !busy
    // Walk to the clicked spot, unless a key takes over or something is in
    // the way for too long.
    if (steering) goal.current = null
    const walk = goal.current
    if (steering) {
      const ahead = Number(pressed.forward) - Number(pressed.back)
      const across = Number(pressed.right) - Number(pressed.left)
      way.set(
        look.x * ahead - look.z * across,
        0,
        look.z * ahead + look.x * across
      )
    } else if (walk) {
      way.set(walk.at.x - at.x, 0, walk.at.z - at.z)
      const far = way.length()
      hurry ||= far > 7
      walk.since += delta
      if (far < walk.best - 0.12) {
        walk.best = far
        walk.since = 0
      }
      if (far < 0.2 || walk.since > 0.7) {
        goal.current = null
        way.set(0, 0, 0)
      }
    }
    way.normalize()
    wish.current.copy(way).multiplyScalar(hurry ? HURRY : PACE)
    if (mark.current) {
      const shown = Boolean(goal.current)
      mark.current.visible = shown
      if (shown && walk) {
        mark.current.position.copy(walk.at).y += 0.06
        mark.current.scale.setScalar(1 + Math.sin(now * 5) * 0.08)
      }
    }

    // Footsteps, on whatever is underfoot.
    const pace = Math.hypot(v.x, v.z)
    if (grounded.current && pace > 0.6) {
      treading.current += pace * delta
      if (treading.current > (pace > 3.4 ? 1.05 : 0.68)) {
        treading.current = 0
        footstep(underfoot(at), pace > 3.4)
      }
    }
    speed.current = damp(speed.current, Math.hypot(v.x, v.z), 14, delta)
    // Standing still in a scene, look at whatever it is about.
    if (busy && !way.lengthSq() && hero.face)
      way.set(hero.face.x - at.x, 0, hero.face.z - at.z)
    if (way.lengthSq() > 0) {
      const facing = figure.current.rotation
      const turn = Math.atan2(way.x, way.z) - facing.y
      const short = Math.atan2(Math.sin(turn), Math.cos(turn))
      facing.y += short * (1 - Math.exp(-13 * delta))
    }

    // Remember dry ground, and go back there after a fall into the lake.
    if (grounded.current && now > safe.current.next && at.y - FEET > -0.32) {
      safe.current.at.copy(at).y += 0.1
      safe.current.next = now + 1
      if (!busy && !stage.leaving && !reading())
        game.set({ at: [at.x, at.y + 0.1, at.z], when: Date.now() })
    }
    stage.camera.heading = Math.atan2(look.x, look.z)
    const under = at.y < terrainHeight(at.x, at.z) - 0.1
    // It never came: go on without it, on the grass.
    waited.current =
      stage.solid || useProgress.getState().active ? 0 : waited.current + delta
    const without = waited.current > 12
    if (without) stage.solid = true
    if (without || (settled.current > 4 && (at.y - FEET < WET || under))) {
      // Back to where it was dry. If that didn't hold either, to the grass.
      if (without || now - rescued.current < 4) safe.current.at.copy(dry())
      rescued.current = now
      body.current.setTranslation(safe.current.at, true)
      v.set(0, 0, 0)
      goal.current = null
      return
    }

    // The camera keeps up with the walker but glides over bumps and steps.
    eyes.current = damp(eyes.current, at.y + EYES, 10, delta)
    controls.moveTo(at.x, eyes.current, at.z, false)
    // Left alone, it slowly comes round behind whoever is walking.
    if (dragging.current) lastDrag.current = now
    if (speed.current > 1 && now - lastDrag.current > 1.5) {
      const behind = Math.atan2(-v.x, -v.z)
      const off = behind - controls.azimuthAngle
      controls.rotate(Math.sin(off) * 0.8 * clamp(delta, 0, 0.05), 0, false)
      // Nobody walks for long with their head thrown back.
      const { wanted } = tilt.current
      if (wanted > LEVEL) tilt.current.wanted = damp(wanted, LEVEL, 0.9, delta)
    }
    const { gaze } = stage.camera
    if (gaze) {
      const off =
        Math.atan2(at.x - gaze.x, at.z - gaze.z) - controls.azimuthAngle
      const turn = Math.atan2(Math.sin(off), Math.cos(off))
      controls.rotate(turn * (1 - Math.exp(-2.6 * delta)), 0, false)
      const rise = Math.atan2(gaze.y - at.y, gaze.distanceTo(at))
      tilt.current.wanted = damp(
        tilt.current.wanted,
        Math.min(LOOK_UP, Math.PI / 2 + rise * 0.6),
        2.6,
        delta
      )
    }
    // On a hillside the camera climbs over the slope behind the apprentice,
    // and comes back down to where the visitor had it once there is room.
    const view = tilt.current
    view.now = damp(view.now, view.wanted, 18, delta)
    let clear = Math.min(view.now, LEVEL)
    for (const share of [0.3, 0.6, 1]) {
      const reach = controls.distance * share + 0.3
      const hill = terrainHeight(
        at.x + Math.sin(controls.azimuthAngle) * reach,
        at.z + Math.cos(controls.azimuthAngle) * reach
      )
      const over = hill + 0.55 - eyes.current
      clear = Math.min(clear, Math.PI / 2 - Math.atan2(over, reach))
    }
    controls.rotatePolarTo(
      damp(controls.polarAngle, Math.max(LOOK_DOWN, clear), 7, delta),
      false
    )
    // Squeezed up against a wall, look out from the apprentice's own eyes
    // rather than at the back of a head.
    const near = camera.position.distanceTo(
      spare.look.copy(at).setY(eyes.current)
    )
    figure.current.visible = stage.camera.shot ? !hero.hidden : near > 0.85
  }, -2)

  // Once the controls have placed the camera, lift the view the rest of the way,
  // or carry it over to a scene's own view and back.
  const scene = useRef({
    share: 0,
    from: new THREE.Vector3(),
    to: new THREE.Vector3(),
    turn: new THREE.Quaternion(),
    turned: new THREE.Matrix4(),
  })
  useFrame((_, delta) => {
    const controls = rig.current
    if (!controls) return
    const { now } = tilt.current
    const lift = (now - controls.polarAngle) * smoothstep(now, 1.5, 1.8)
    if (lift > 0) camera.rotateX(lift)

    const { shot } = stage.camera
    const view = scene.current
    if (shot) {
      const { from, to } = stage.pan.lean ? leanShot : shot
      const cut = stage.camera.cut || view.share < 0.02
      const ease = cut ? 1 : 1 - Math.exp(-4 * delta)
      if (stage.camera.cut) view.share = 1
      stage.camera.cut = false
      view.from.lerp(from, ease)
      view.to.lerp(to, ease)
    }
    view.share = damp(view.share, shot ? 1 : 0, 3.6, delta)
    if (view.share < 0.004) return void (view.share = 0)
    view.turned.lookAt(view.from, view.to, camera.up)
    view.turn.setFromRotationMatrix(view.turned)
    const share = smoothstep(view.share, 0, 0.97)
    camera.position.lerp(view.from, share)
    camera.quaternion.slerp(view.turn, share)
  }, -0.5)

  return (
    <>
      <CameraControls
        ref={rig}
        makeDefault
        minDistance={CLOSEST}
        maxDistance={FARTHEST}
        minPolarAngle={LOOK_DOWN}
        maxPolarAngle={LEVEL}
        polarRotateSpeed={0}
        dollySpeed={0.5}
        smoothTime={0.18}
        draggingSmoothTime={0.06}
        onStart={() => (dragging.current = true)}
        onEnd={() => (dragging.current = false)}
      />
      <RigidBody
        ref={body}
        type="kinematicPosition"
        colliders={false}
        position={landing}
      >
        <CapsuleCollider ref={capsule} args={[HALF_HEIGHT, RADIUS]} />
        <group
          ref={figure}
          position-y={-FEET}
          rotation-y={Math.atan2(facing.x, facing.z)}
        >
          <Arriving instead={<StandIn />}>
            <Apprentice speed={speed} />
          </Arriving>
        </group>
      </RigidBody>
      <mesh ref={mark} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.16, 0.21, 32]} />
        <meshBasicMaterial color="#fffaf0" transparent opacity={0.85} />
      </mesh>
    </>
  )
}
