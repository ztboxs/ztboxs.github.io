import type * as THREE from "three"

import type { Step } from "@/content/story"
import { between, type Passenger, reached } from "@/stores/game-store"

import { standBy } from "./aunt"
import { berthYaw, fanSeat, gifts, theatre, waiting, yard } from "./places"

// Where everyone is at each point of the story: for drawing them, for talking
// to them, and for not walking through them.

export type Place = { position: THREE.Vector3; yaw: number; seated?: boolean }
type Whose = (step: Step, aboard: Passenger[]) => Place | null

const byGift = (who: "fan" | "lan", side: number, front: number): Place => ({
  position: standBy(gifts[who].position, gifts[who].yaw, side, front),
  yaw: gifts[who].yaw,
})

export const fanAt: Whose = (step, aboard) => {
  if (!reached("fog", step)) return null
  if (between("offers", "drive", step)) return byGift("fan", 1.05, 0.75)
  if (reached("drive", step) && aboard.includes("fan")) return null
  if (step === "drive")
    return {
      position: waiting.fan.clone().setY(0.1),
      yaw: Math.PI,
      seated: true,
    }
  return { position: fanSeat, yaw: berthYaw + 0.55, seated: true }
}

export const lanAt: Whose = (step, aboard) => {
  if (!reached("wind", step)) return null
  if (step === "lamp" || step === "gone")
    return { position: theatre.at(2, 0, 2), yaw: theatre.yaw - 1.2 }
  if (between("offers", "drive", step)) return byGift("lan", 0.7, 0.8)
  if (reached("drive", step) && aboard.includes("lan")) return null
  if (step === "drive") return { position: waiting.lan, yaw: 2.4 }
  return { position: yard.at(0.1, 0, 1.2), yaw: yard.yaw }
}

export const hostAt: Whose = (step) =>
  step === "boats"
    ? { position: yard.at(-2.2, 0, 3.1), yaw: yard.yaw + 1.4 }
    : step === "show"
      ? { position: theatre.at(-1.9, 0, 0.7), yaw: theatre.yaw }
      : null
