import * as THREE from "three"

// What the story and the people in it tell each other sixty times a second.
// It lives outside React: nothing here is drawn by React itself.

export type Shot = { from: THREE.Vector3; to: THREE.Vector3 }

// The castle walks into view while the boat ties up, and stops with all four
// feet on the ground beside the far end of the street.
const STRIDE = 1.3
export const CASTLE_STOP = (Math.PI * 50.5) / STRIDE
export const CASTLE_START = CASTLE_STOP - 17

export const stage = {
  // Nothing moves until the island has finished loading.
  ready: false,
  // `dropped`: how far the scrap has fallen, 0 to 1.
  castle: { time: CASTLE_START, smoke: 1, dropped: 0 },

  // The apprentice.
  hero: {
    at: new THREE.Vector3(),
    // Somewhere to walk to, and something to look at once there.
    walkTo: null as THREE.Vector3 | null,
    face: null as THREE.Vector3 | null,
    act: null as "fix" | null,
    hidden: false,
  },
  // Footprints for 阿拾 to follow.
  trail: [] as THREE.Vector3[],

  camera: {
    // A fixed view for a scene, or null for the one behind the apprentice.
    shot: null as Shot | null,
    // Something the visitor's own view should turn towards.
    gaze: null as THREE.Vector3 | null,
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

export function resetStage(castleStopped: boolean) {
  stage.castle.time = castleStopped ? CASTLE_STOP : CASTLE_START
  stage.castle.smoke = castleStopped ? 0 : 1
  stage.castle.dropped = castleStopped ? 1 : 0
  stage.ready = false
  Object.assign(stage.hero, {
    walkTo: null,
    face: null,
    act: null,
    hidden: false,
  })
  stage.trail.length = 0
  Object.assign(stage.camera, { shot: null, gaze: null })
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
