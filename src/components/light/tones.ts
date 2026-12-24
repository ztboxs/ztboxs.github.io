import type { DoorId } from "@/content/site"

// The grounds from src/index.css, for the shader.
export const grounds: Record<DoorId | "room", string> = {
  room: "#1f3a3e",
  harbor: "#d3e6e2",
  meadow: "#e6ecc6",
  hearth: "#2b1714",
  night: "#141a42",
}
