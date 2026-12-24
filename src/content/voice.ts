import type { Line } from "./story"

// Which file in public/voices a line is spoken in, worked out from its words:
// change a word and the line is silent until it has been recorded again.
export function voiceOf({ who, text }: Line) {
  let hash = 0x811c9dc5
  for (const letter of `${who}|${text}`)
    hash = Math.imul(hash ^ letter.codePointAt(0)!, 0x01000193)
  return (hash >>> 0).toString(36)
}
