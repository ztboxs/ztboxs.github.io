import * as THREE from "three"

// Shadow puppets, cut from paper: drawn once each and thrown on the cloth.

const W = 512
const H = 288
type Pen = CanvasRenderingContext2D
const cut = (pen: Pen, draw: () => void) => {
  pen.globalCompositeOperation = "destination-out"
  draw()
  pen.globalCompositeOperation = "source-over"
}
const dot = (pen: Pen, x: number, y: number, r: number) => {
  pen.beginPath()
  pen.arc(x, y, r, 0, Math.PI * 2)
  pen.fill()
}
const path = (pen: Pen, d: string) => pen.fill(new Path2D(d))
const stick = (pen: Pen, x: number, from: number) =>
  pen.fillRect(x - 1.5, from, 3, H - from)

const puppets: Record<string, (pen: Pen) => void> = {
  whale(pen) {
    path(
      pen,
      "M70 150C90 80 220 62 320 98C372 116 402 132 428 118C424 92 440 74 470 66C462 92 466 108 446 128C468 140 476 158 474 182C450 172 432 158 422 142C392 172 340 208 236 208C140 208 74 196 70 150Z"
    )
    path(pen, "M210 196C222 226 254 244 282 240C270 224 262 208 262 194Z")
    cut(pen, () => {
      dot(pen, 128, 138, 7)
      for (let i = 0; i < 6; i++) pen.fillRect(96 + i * 20, 172 + i * 2, 13, 4)
    })
    stick(pen, 250, 200)
  },
  boat(pen) {
    path(
      pen,
      "M96 186L416 186C404 226 372 240 340 240L172 240C138 240 108 222 96 186Z"
    )
    pen.fillRect(248, 44, 7, 146)
    path(pen, "M262 52C318 84 342 128 340 174L262 174Z")
    path(pen, "M242 66C204 98 178 136 172 174L242 174Z")
    path(pen, "M255 44L296 34L255 26Z")
    cut(pen, () => {
      for (let i = 0; i < 4; i++) dot(pen, 190 + i * 44, 208, 7)
    })
  },
  lantern(pen) {
    pen.lineWidth = 8
    pen.beginPath()
    pen.arc(256, 62, 24, 0, Math.PI * 2)
    pen.stroke()
    path(pen, "M206 92L306 92L322 112L190 112Z")
    pen.fillRect(202, 112, 108, 88)
    path(pen, "M194 200L318 200L306 214L206 214Z")
    path(pen, "M222 212L236 212L230 240L246 262L206 262L214 240Z")
    path(pen, "M276 212L292 212L304 236L326 250L290 258L288 238Z")
    path(pen, "M190 130L150 106L146 172L190 152Z")
    path(pen, "M322 130L362 106L366 172L322 152Z")
    cut(pen, () => {
      for (const x of [214, 262]) pen.fillRect(x, 122, 38, 68)
    })
    dot(pen, 256, 164, 15)
    path(pen, "M242 162L256 128L270 162Z")
  },
  bird(pen) {
    const one = (x: number, y: number, s: number) => {
      pen.save()
      pen.translate(x, y)
      pen.scale(s, s)
      path(
        pen,
        "M0 0C-18 -34 -58 -46 -92 -34C-62 -30 -40 -14 -26 8C-14 20 16 24 44 14L62 18L52 4C40 -10 18 -8 8 -2C22 -30 56 -52 90 -46C62 -66 18 -48 0 0Z"
      )
      pen.restore()
    }
    one(250, 110, 1.15)
    one(120, 160, 0.72)
    one(386, 172, 0.78)
    one(150, 66, 0.5)
    one(390, 66, 0.46)
    one(268, 214, 0.55)
  },
  castle(pen) {
    path(
      pen,
      "M150 176L142 122L176 118L170 84L214 90L218 58L262 66L272 40L306 58L300 88L348 82L346 118L378 124L366 178Z"
    )
    for (const [x, y, w, h] of [
      [228, 26, 14, 40],
      [286, 18, 12, 42],
      [330, 48, 12, 40],
    ])
      pen.fillRect(x, y, w, h)
    for (const [x, lean] of [
      [176, -12],
      [226, 10],
      [298, -10],
      [342, 12],
    ]) {
      path(
        pen,
        `M${x - 9} 174L${x + 9} 174L${x + lean + 7} 214L${x + lean * 0.4 + 5} 250L${x + lean * 0.4 + 22} 260L${x + lean * 0.4 - 18} 260L${x + lean * 0.4 - 7} 250L${x + lean - 7} 214Z`
      )
    }
    cut(pen, () => {
      dot(pen, 336, 128, 9)
      pen.fillRect(316, 152, 40, 5)
      for (const [x, y] of [
        [196, 112],
        [226, 128],
        [250, 92],
        [286, 112],
        [186, 148],
        [262, 146],
      ])
        pen.fillRect(x, y, 11, 14)
    })
  },
}

export function silhouettes() {
  const made: Record<string, THREE.Texture> = {}
  for (const [name, draw] of Object.entries(puppets)) {
    const canvas = document.createElement("canvas")
    canvas.width = W * 2
    canvas.height = H * 2
    const pen = canvas.getContext("2d")!
    pen.scale(2, 2)
    pen.fillStyle = pen.strokeStyle = "#fff"
    draw(pen)
    const texture = new THREE.CanvasTexture(canvas)
    texture.anisotropy = 4
    made[name] = texture
  }
  return made
}
