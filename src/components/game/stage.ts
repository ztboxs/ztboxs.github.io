import * as THREE from "three"

import type { Speaker, Step } from "@/content/story"
import type { KiteId, LoadId } from "@/content/story-later"
import { reached } from "@/stores/game-store"

// What the story and the people in it tell each other sixty times a second.
// It lives outside React: nothing here is drawn by React itself.

export type Shot = { from: THREE.Vector3; to: THREE.Vector3 }

// The castle walks into view while the boat ties up, and stops with all four
// feet on the ground beside the far end of the street.
const STRIDE = 1.3
export const CASTLE_STOP = (Math.PI * 50.5) / STRIDE
export const CASTLE_START = CASTLE_STOP - 17

// The light and the weather, each from 0 to 1. `gust` is how hard it blows.
type Sky = { night: number; dusk: number; mist: number; gust: number }

// What time it is at each point of the story.
export function skyAt(step: Step): Sky {
  const sky = { night: 0, dusk: 0, mist: 0, gust: 0 }
  if (step === "fog") return { ...sky, dusk: 0.75, night: 0.3, mist: 1 }
  if (step === "gears") return { ...sky, dusk: 0.8, night: 0.4, mist: 0.35 }
  if (step === "sight") return { ...sky, night: 0.85, dusk: 0.15 }
  if (step === "seen") return { ...sky, dusk: 0.8 }
  if (step === "boats") return { ...sky, gust: 0.35 }
  if (step === "show" || step === "lamp") return { ...sky, night: 0.92 }
  if (step === "gone") return { ...sky, dusk: 0.6 }
  if (step === "drive") return { ...sky, night: 0.12, dusk: 0.9 }
  if (step === "free") return { ...sky, dusk: 0.5 }
  if (reached("offers", step)) return { ...sky, night: 0.62, dusk: 0.45 }
  if (reached("climb", step)) return { ...sky, night: 1 }
  if (reached("wind", step)) return { ...sky, dusk: 0.2, gust: 1 }
  return sky
}

export const stage = {
  // Where the light is heading; `inside` is the castle's own room, out of the
  // sun.
  sky: { night: 0, dusk: 0, mist: 0, gust: 0, inside: false, jump: true },
  speaking: null as Speaker | null,

  // Nothing moves until the island has finished loading.
  ready: false,
  // The quay and the jetty have arrived and can be stood on.
  solid: false,
  // The page is about to load again: nothing more is saved.
  leaving: false,
  // `dropped`: how far the scrap has fallen, 0 to 1.
  castle: {
    // Where the visitor pointed, while steering it with the mouse.
    heading: null as THREE.Vector3 | null,
    time: CASTLE_START,
    smoke: 1,
    dropped: 0,
    // Where it stands once it has left its circle.
    pose: null as { at: THREE.Vector3; yaw: number } | null,
    // How far each piece has come off, 0 to 1.
    off: {} as Partial<Record<LoadId, number>>,
    // How long its strides are.
    swing: 0.2,
    speed: 0,
    // How brightly its windows shine, and how far it has straightened up.
    lit: 0,
    rise: 0,
  },

  // The apprentice.
  hero: {
    at: new THREE.Vector3(),
    // Somewhere to walk to, and something to look at once there.
    walkTo: null as THREE.Vector3 | null,
    // Somewhere to be at once, while the screen is dark.
    warp: null as THREE.Vector3 | null,
    face: null as THREE.Vector3 | null,
    act: null as "fix" | "sit" | "rest" | null,
    hidden: false,
  },
  // Footprints for 阿拾 to follow.
  trail: [] as THREE.Vector3[],

  camera: {
    // A fixed view for a scene, or null for the one behind the apprentice.
    shot: null as Shot | null,
    // Something the visitor's own view should turn towards.
    gaze: null as THREE.Vector3 | null,
    // Take the shot at once, without flying over to it.
    cut: false,
    // Dragging during a drive looks round the castle.
    round: 0,
    // Which way the visitor is looking.
    heading: 0,
  },

  ashi: {
    // Where it stands when it isn't following.
    post: null as THREE.Vector3 | null,
    face: null as THREE.Vector3 | null,
    // The light: how many flashes are left, and when the present one began.
    flashes: 0,
    since: 0,
    long: false,
    steady: false,
  },

  aunt: {
    act: "idle" as "idle" | "talk" | "cook" | "look" | "start",
  },

  // 老帆's corner of the jetty: which wheel sits in the gap, how fast the
  // works turn, whether his mug is down, and what the lens is looking at.
  berth: {
    wheel: null as "small" | "middle" | "large" | null,
    turning: 0,
    mug: true,
    lens: null as THREE.Vector3 | null,
    // The leftmost light across the water: 1 is on.
    lamp: 1,
  },
  // The paper tags in the wind: where each is, and whether it is caught.
  tags: [] as { at: THREE.Vector3; caught: boolean }[],
  // The castle's footprints, seen through the telescope.
  ring: 0,
  // One lamp for wherever it is dark and people talk.
  lamp: { at: new THREE.Vector3(), power: 0, color: "#ffb765", reach: 6 },
  // The kite: which one, and how much line is out, 0 to 1.
  kite: { id: null as KiteId | null, out: 0 },
  // The shadow stage: what is on the cloth, and how full the seats are.
  show: { shape: null as string | null, since: 0, lamp: 0, crowd: 0 },
  // The fire in the castle: handfuls of coal, and whether it burns.
  hearth: { coals: 0, lit: 0 },

  // How big the recipe is, and whether the wind has got hold of it.
  board: 1,
  wind: false,

  pan: {
    // How far each side has cooked: 1 is golden, 1.25 starts to burn.
    done: [0, 0],
    side: 0,
    fish: false,
    heat: 0,
    // Seconds since the fish was turned over.
    turned: 9,
    lean: false,
  },
}

export function resetStage(castleStopped: boolean, step: Step = "arrive") {
  Object.assign(stage.sky, skyAt(step), { inside: false, jump: true })
  stage.speaking = null
  Object.assign(stage.castle, {
    pose: null,
    off: {},
    heading: null,
    swing: 0.2,
    speed: 0,
    lit: reached("drive", step) ? 1 : 0,
    rise: reached("fire", step) ? 1 : 0,
  })
  Object.assign(stage.berth, {
    wheel: reached("sight", step) ? "middle" : null,
    turning: reached("sight", step) ? 1 : 0,
    mug: true,
    lens: null,
    lamp: 1,
  })
  stage.tags = []
  stage.ring = 0
  stage.lamp.power = 0
  Object.assign(stage.kite, { id: null, out: 0 })
  Object.assign(stage.show, { shape: null, since: 0, lamp: 0, crowd: 0 })
  Object.assign(stage.hearth, { coals: 0, lit: 0 })
  stage.castle.time = castleStopped ? CASTLE_STOP : CASTLE_START
  stage.castle.smoke = castleStopped ? 0 : 1
  stage.castle.dropped = castleStopped ? 1 : 0
  stage.ready = false
  Object.assign(stage.hero, {
    walkTo: null,
    warp: null,
    face: null,
    act: null,
    hidden: false,
  })
  stage.trail.length = 0
  Object.assign(stage.camera, {
    shot: null,
    gaze: null,
    cut: false,
    round: 0,
  })
  Object.assign(stage.ashi, {
    post: null,
    face: null,
    flashes: 0,
    long: false,
    steady: false,
  })
  stage.aunt.act = "idle"
  stage.board = 1
  stage.wind = false
  Object.assign(stage.pan, {
    done: [0, 0],
    side: 0,
    fish: false,
    heat: 0,
    turned: 9,
    lean: false,
  })
}
