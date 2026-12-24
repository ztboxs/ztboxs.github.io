import * as THREE from "three"

import { castleAt } from "@/components/world/places"
import { QUAY_HEIGHT, terrainHeight } from "@/components/world/terrain-shape"
import { street } from "@/components/world/town"
import type { PartId } from "@/content/story"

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
const atCastle = (forward: number, out: number) => {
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
