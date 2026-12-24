import * as THREE from "three"

import { places, terrainHeight } from "./terrain-shape"

// Where the lone cottage stands in the meadow, and the top of its chimney.
const x = places.meadow.x - 2.5
const z = places.meadow.z - 2.5
export const cottageSpot = {
  position: new THREE.Vector3(x, terrainHeight(x, z) - 0.08, z),
  yaw: -0.55,
}
export const cottageSmoke = new THREE.Vector3(-0.1, 5, -0.45)
  .applyAxisAngle(new THREE.Vector3(0, 1, 0), cottageSpot.yaw)
  .add(cottageSpot.position)
