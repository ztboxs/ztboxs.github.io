// Named by where the key is, not what it types, so they also work with a
// Chinese input method switched on.
export const keyMap = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "back", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },
  { name: "hurry", keys: ["ShiftLeft", "ShiftRight"] },
] as const satisfies { name: string; keys: string[] }[]

export type Keys = (typeof keyMap)[number]["name"]

// Leaving the window swallows the key-up, and the apprentice would walk on
// alone. Let go of everything instead.
export function releaseKeys() {
  for (const { keys } of keyMap)
    for (const code of keys)
      window.dispatchEvent(new KeyboardEvent("keyup", { code }))
}
