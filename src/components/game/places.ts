import * as THREE from "three"

import { castleAt } from "@/components/world/places"
import { TELESCOPE } from "@/components/world/props"
import {
  places,
  QUAY_HEIGHT,
  seaward as seawardOf,
  shore,
  terrainHeight,
} from "@/components/world/terrain-shape"
import { fromQuay, street } from "@/components/world/town"
import type { PartId, Step } from "@/content/story"

import { CASTLE_STOP } from "./stage"

// Where the first chapter happens.

// 秋姨's kitchen stands on the quay in front of the inn. Its own +z looks out
// over the water; she cooks on the other side, with her back to the door.
const inn = street.find((house) => house.name === "inn")!
const seaward = new THREE.Vector3(Math.sin(inn.yaw), 0, Math.cos(inn.yaw))
export const stall = {
  position: inn.position
    .clone()
    .addScaledVector(seaward, 1.75 + 0.95)
    .setY(QUAY_HEIGHT),
  yaw: inn.yaw,
}
const up = new THREE.Vector3(0, 1, 0)
export const atStall = (x: number, y: number, z: number) =>
  new THREE.Vector3(x, y, z).applyAxisAngle(up, stall.yaw).add(stall.position)

// The castle, once it has stopped. `atCastle` counts ahead of it and out
// towards the shore, along the ground.
const stopped = castleAt(CASTLE_STOP)
export const castleSpot = stopped.position.clone()
const ahead = new THREE.Vector3(
  Math.cos(stopped.yaw),
  0,
  -Math.sin(stopped.yaw)
)
const outward = castleSpot.clone().setY(0).normalize()
export const atCastle = (forward: number, out: number) => {
  const spot = castleSpot
    .clone()
    .addScaledVector(ahead, forward)
    .addScaledVector(outward, out)
  return spot.setY(terrainHeight(spot.x, spot.z))
}

export const scrap = { position: atCastle(1.2, 5.6), yaw: 0.6 }
export const ashiFound = atCastle(2.3, 5.9)

export const partSpots: Record<
  PartId,
  { position: THREE.Vector3; yaw: number }
> = {
  horn: { position: atCastle(-0.6, 4.6), yaw: 2.2 },
  mouth: { position: atCastle(2.6, 4.2), yaw: 1.4 },
  clock: { position: atCastle(0.4, 1.2), yaw: 2.6 },
  mirror: { position: atCastle(-2.4, 5.6), yaw: 2.9 },
  plank: { position: atCastle(4.2, 5.2), yaw: 2.4 },
  chime: { position: atCastle(1.4, -1.2), yaw: 2.4 },
}

const ground = (x: number, z: number, lift = 0) =>
  new THREE.Vector3(x, terrainHeight(x, z) + lift, z)
// A spot of its own: `at` counts across and ahead of it, on the ground.
const corner = (x: number, z: number, yaw: number) => ({
  position: ground(x, z),
  yaw,
  at: (side: number, y: number, front: number) => {
    const spot = new THREE.Vector3(side, 0, front)
      .applyAxisAngle(up, yaw)
      .add(new THREE.Vector3(x, 0, z))
    return spot.setY(terrainHeight(spot.x, spot.z) + y)
  },
})

// --- 第二章: the end of the jetty, where 老帆 watches the lights. `away` counts
// out to sea, `across` towards the ship. ----------------------------------------

const DECK = 1.13
export const berth = (away: number, across: number, lift = 0) =>
  fromQuay(away, across).setY(DECK + lift)
const out = fromQuay(1, 0).sub(fromQuay(0, 0))
export const berthYaw = Math.atan2(out.x, out.z)
export const fanSeat = berth(8.72, -0.42)
export const stoolSpot = berth(8.6, -0.5)
export const boxSpot = berth(8.1, 0.72)
export const rigSpot = berth(7.25, 0.72)
export const eyePole = berth(9.02, 0.86)
// The rope that sounds like someone sighing.
export const rope = shore
  .getPointAt(0.9)
  .addScaledVector(seawardOf(0.9), 1.7)
  .setY(QUAY_HEIGHT)

// --- 第三章: the dyer's yard, the shadow stage and the beach. -------------------

export const yard = corner(-11.2, 10.2, 2.31)
export const wallSpot = { position: yard.at(-2.5, 0, 1.7), yaw: 2.31 + 0.85 }
// The red cloth the ship never came back for.
export const clothPile = { position: yard.at(-2.3, 0, 0.15), yaw: 2.6 }
export const theatre = corner(-5.5, 14.8, -0.64)
export const kiteHill = ground(-9.4, 18.8)
export const beach = [
  { x: -13.4, z: 23.4, yaw: 0.5 },
  { x: -10.2, z: 24.6, yaw: 0.2 },
  { x: -17, z: 21.6, yaw: 0.9 },
  { x: -6.6, z: 25.6, yaw: -0.1 },
]

// --- 第四章: the hilltop. -----------------------------------------------------------

export const telescope = ground(
  places.lookout.x + TELESCOPE[0],
  places.lookout.z + TELESCOPE[1]
)
export const logSpot = ground(places.lookout.x - 0.25, places.lookout.z - 1.15)

// --- 第五章: gifts round the castle, its one room, and the way out. --------------

// On level ground: anything this heavy looks wrong on a slope.
export const gifts = {
  aunt: { position: atCastle(7.7, -1.4), yaw: 0.55 },
  fan: { position: atCastle(-7.7, -4.7), yaw: 0.2 },
  lan: { position: atCastle(-2.2, -7.6), yaw: -0.4 },
}
export const hatch = atCastle(1.6, 3.4)
// High above everything, where its windows only show the sky.
export const ROOM = new THREE.Vector3(0, 140, 0)
export const inRoom = (x: number, y: number, z: number) =>
  new THREE.Vector3(x, y, z).add(ROOM)
export const waiting = {
  aunt: ground(4.6, 11.5),
  lan: ground(-8.4, 14.6),
  fan: new THREE.Vector3(-9.5, 0, 28.5),
}
export const parked = {
  at: new THREE.Vector3(-15, -2.1, 31),
  yaw: Math.atan2(-0.86, -0.5),
}
export const homecoming = ground(-9, 18.6)

// Always dry, always there: grass, not something that has to be downloaded.
export const dryLand = ground(7, -2)

// Where one stands when a chapter is picked from the list. On the quay, well
// clear of the kerb.
export const starts: Partial<Record<Step, THREE.Vector3>> = {
  called: atStall(-4, 0.1, 0.8),
  fog: atStall(-0.9, 0.1, 0.6),
  wind: ground(-4.5, 3),
  climb: ground(-7, 7),
  offers: atCastle(5.1, -7),
}

// --- 岛上的闲事. ---------------------------------------------------------------------

const quaySpot = (t: number, away: number) => ({
  position: shore
    .getPointAt(t)
    .addScaledVector(seawardOf(t), away)
    .setY(QUAY_HEIGHT),
  yaw: Math.atan2(seawardOf(t).x, seawardOf(t).z),
})
export const barSpot = quaySpot(0.345, 0.95)
const benchSpot = quaySpot(0.2, 1.7)
// Where one can sit down, and which way to look. `houses` stand close behind.
export const seats = [
  { ...benchSpot, lift: 0.3, bench: true, houses: true },
  {
    position: berth(9.05, -0.75),
    yaw: berthYaw,
    lift: 0,
    bench: false,
    houses: false,
  },
  {
    position: ground(places.lookout.x - 1.5, places.lookout.z - 1.2),
    yaw: -2.2,
    lift: 0.3,
    bench: true,
    houses: false,
  },
  {
    position: ground(-13.6, 18.6),
    yaw: -0.4,
    lift: 0.3,
    bench: true,
    houses: false,
  },
]

// The twelve loose pages of the log, in the order they were written.
export const pageSpots = [
  atCastle(-3.6, 2.2),
  ground(6.5, 4.5),
  berth(1.2, -0.7, 0.02),
  ground(-6.2, -3.4),
  ground(-14.6, 5.1),
  ground(-9.3, -10.4),
  ground(2.4, 16.8),
  quaySpot(0.06, 1.2).position,
  ground(12.4, 12.2),
  ground(-3.4, 6.4),
  ground(0.6, 0.4),
  ground(-15.6, 19.4),
]
