import type { DoorId } from "@/content/site"

import { fragment } from "./shader"

// The shader's number for each place.
const places: Record<DoorId, number> = {
  harbor: 0,
  meadow: 1,
  hearth: 2,
  night: 3,
}

// Everything in CSS pixels.
export type Frame = {
  time: number
  place: DoorId
  // The doorway: left, top, right, bottom.
  door: [number, number, number, number]
  // 0 shut, about 1 open.
  swing: number
  // Whether the room is still in view, or only the place outside.
  room: boolean
  // Where the place gives way to the ground above and below it.
  edge: [number, number]
  above: string
  below: string
  // Pointer offset from the middle, -0.5 to 0.5.
  look: [number, number]
  // Horizontal centre of the place outside.
  eye: number
}

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [
    number,
    number,
    number,
  ]

// Returns null where WebGL is missing; the page then falls back to gradients.
export function createPaintedLight(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false })
  const program = gl?.createProgram()
  if (!gl || !program) return null
  const attach = (type: number, source: string) => {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  attach(
    gl.VERTEX_SHADER,
    "attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }"
  )
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )
  const corner = gl.getAttribLocation(program, "p")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const u = {
    size: at("uSize"),
    time: at("uTime"),
    place: at("uPlace"),
    door: at("uDoor"),
    swing: at("uSwing"),
    edge: at("uEdge"),
    above: at("uAbove"),
    below: at("uBelow"),
    room: at("uRoom"),
    look: at("uLook"),
    unit: at("uUnit"),
    eye: at("uEye"),
  }
  let scale = 1

  return {
    resize(width: number, height: number) {
      // Brush strokes don't need every pixel of a dense screen.
      scale = Math.min(
        devicePixelRatio,
        1.5,
        Math.sqrt(1.7e6 / (width * height))
      )
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)
      const brush = Math.max(0.7, Math.min(1.15, width / 1300))
      gl.uniform1f(u.unit, scale * brush)
      gl.uniform2f(u.size, canvas.width, canvas.height)
    },
    draw(frame: Frame) {
      const [left, top, right, bottom] = frame.door
      gl.uniform1f(u.time, frame.time)
      gl.uniform1f(u.place, places[frame.place])
      gl.uniform4f(
        u.door,
        left * scale,
        top * scale,
        right * scale,
        bottom * scale
      )
      gl.uniform1f(u.swing, frame.swing)
      gl.uniform2f(u.edge, frame.edge[0] * scale, frame.edge[1] * scale)
      gl.uniform3f(u.above, ...rgb(frame.above))
      gl.uniform3f(u.below, ...rgb(frame.below))
      gl.uniform1f(u.room, frame.room ? 1 : 0)
      gl.uniform2f(u.look, ...frame.look)
      gl.uniform1f(u.eye, frame.eye * scale)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
