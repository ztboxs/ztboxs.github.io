import { createPaintedLight } from "@/components/light/painted-light"
import { grounds } from "@/components/light/tones"
import type { DoorId } from "@/content/site"

export type View = { door: DoorId; element: HTMLElement }

type Parts = {
  canvas: HTMLCanvasElement
  // The first screen, the words in it, and the box the doorway fills.
  room: HTMLElement
  words: HTMLElement
  doorway: HTMLElement
  // One stretch of open view per door, in page order.
  views: View[]
}

export type Whereabouts = {
  door: DoorId
  // Out of the room, so the top bar shows.
  outside: boolean
  // Over the reading ground rather than the painted view.
  onGround: boolean
}

type Events = {
  // Which place the door is turning to.
  onTurn: (door: DoorId) => void
  onMove: (at: Whereabouts) => void
  // The backdrop can't be painted here.
  onUnpainted: () => void
}

const OPEN = 0.95
const FRAME_MS = 24
const LEAP_MS = 850

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ease = (n: number) => n * n * (3 - 2 * n)

// Runs the reading page's backdrop: which place the door opens onto, how far
// the visitor has walked through it, and where each view meets the ground.
export function startStage(parts: Parts, events: Events) {
  const { canvas, room, words, doorway, views } = parts
  const first = views[0]
  const firstTitle = first.element.firstElementChild as HTMLElement
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const light = createPaintedLight(canvas)
  if (!light) events.onUnpainted()

  let shown: DoorId = first.door
  let wanted: DoorId = first.door
  let swing = still.matches || !light ? OPEN : 0
  let look: [number, number] = [0, 0]
  let aim: [number, number] = [0, 0]
  // Walking through the door by choice instead of by scrolling.
  let leap: { from: number; arrive: () => void } | null = null
  let last = 0
  let request = 0
  let where = ""

  function turnTo(door: DoorId) {
    if (door === wanted) return
    wanted = door
    events.onTurn(door)
  }

  function measure(now: number) {
    const height = innerHeight
    // On phones the words are taller than the screen; the door waits until
    // they have been scrolled through.
    const spare = Math.max(0, room.offsetHeight - height)
    const lift = Math.min(scrollY, spare)
    const past = scrollY - spare
    const grow = leap
      ? ease(clamp((now - leap.from) / LEAP_MS))
      : ease(clamp(past / (height * 0.85)))
    const box = [
      doorway.offsetLeft,
      doorway.offsetTop - lift,
      doorway.offsetLeft + doorway.offsetWidth,
      doorway.offsetTop - lift + doorway.offsetHeight,
    ]
    const full = [-60, -60, innerWidth + 60, height + 60]
    const door = box.map((n, i) => n + (full[i] - n) * grow) as [
      number,
      number,
      number,
      number,
    ]
    const middle = (box[0] + box[2]) / 2
    return {
      past,
      grow,
      door,
      eye: middle + (innerWidth / 2 - middle) * grow,
    }
  }

  function frame(now: number) {
    request = requestAnimationFrame(frame)
    if (now - last < FRAME_MS) return
    const delta = Math.min(0.05, (now - last) / 1000)
    last = now

    if (leap && now - leap.from > LEAP_MS) {
      const { arrive } = leap
      leap = null
      arrive()
    }
    const { past, grow, door, eye } = measure(now)
    words.style.opacity = String(1 - clamp(grow * 3.2))
    words.style.pointerEvents = grow > 0.3 ? "none" : ""
    // The first title waits for the open sky before it shows.
    const titleTop = firstTitle.getBoundingClientRect().top / innerHeight
    firstTitle.style.opacity = String(clamp((0.42 - titleTop) * 4))

    // Walking on always leads to the first place.
    if (past > 8 && !leap) turnTo(first.door)
    const inRoom = grow < 1
    if (still.matches || !inRoom) {
      shown = wanted
      swing = OPEN
    } else if (shown !== wanted) {
      // Another place means shutting the door first.
      swing -= delta / 0.3
      if (swing <= 0) {
        swing = 0
        shown = wanted
      }
    } else {
      swing += (OPEN - swing) * Math.min(1, delta * 3.4)
    }
    look = [
      look[0] + (aim[0] - look[0]) * 0.06,
      look[1] + (aim[1] - look[1]) * 0.06,
    ]

    const at = inRoom
      ? -1
      : views.findIndex(({ element }) => {
          const { top, bottom } = element.getBoundingClientRect()
          return top < innerHeight && bottom > -40
        })
    // Over plain ground there is nothing to paint.
    if (!light || (!inRoom && at < 0)) return
    const time = still.matches ? 8 : now / 1000
    if (at < 0) {
      light.draw({
        time,
        place: shown,
        door,
        swing,
        room: true,
        edge: [-9999, 99999],
        above: grounds.room,
        below: grounds.room,
        look,
        eye,
      })
      return
    }
    const view = views[at]
    const { top, bottom } = view.element.getBoundingClientRect()
    light.draw({
      time,
      place: view.door,
      door,
      swing,
      room: false,
      edge: [at === 0 ? -9999 : top + 40, bottom - 40],
      above: grounds[at === 0 ? "room" : views[at - 1].door],
      below: grounds[view.door],
      look,
      eye,
    })
  }

  function report() {
    let door = first.door
    let onGround = false
    for (const view of views) {
      const { top, bottom } = view.element.getBoundingClientRect()
      if (top >= 40) break
      door = view.door
      onGround = bottom < 50
    }
    const outside = measure(performance.now()).past > innerHeight * 0.8
    const key = `${door} ${outside} ${onGround}`
    if (key === where) return
    where = key
    events.onMove({ door, outside, onGround })
  }

  function arriveAt(door: DoorId) {
    const view = views.find((candidate) => candidate.door === door)
    if (!view) return
    const top = view.element.getBoundingClientRect().top + scrollY
    scrollTo({
      top: top + (view === first ? innerHeight * 0.76 : 100),
      behavior: "instant",
    })
    report()
  }

  // Through the door when still in the room, straight there after that.
  function walkTo(door: DoorId, done?: () => void) {
    const arrive = () => {
      arriveAt(door)
      done?.()
    }
    if (!light || still.matches || scrollY > innerHeight * 0.4) return arrive()
    turnTo(door)
    shown = door
    swing = Math.max(swing, 0.6)
    leap = { from: performance.now(), arrive }
  }

  const resize = () => {
    light?.resize(innerWidth, innerHeight)
    report()
  }
  const point = (event: PointerEvent) => {
    if (still.matches) return
    aim = [event.clientX / innerWidth - 0.5, 0.5 - event.clientY / innerHeight]
  }
  const lose = () => events.onUnpainted()
  addEventListener("resize", resize)
  addEventListener("scroll", report, { passive: true })
  addEventListener("pointermove", point)
  canvas.addEventListener("webglcontextlost", lose)
  resize()
  request = requestAnimationFrame(frame)

  return {
    turnTo,
    walkTo,
    arriveAt,
    stop() {
      cancelAnimationFrame(request)
      removeEventListener("resize", resize)
      removeEventListener("scroll", report)
      removeEventListener("pointermove", point)
      canvas.removeEventListener("webglcontextlost", lose)
    },
  }
}

export type Stage = ReturnType<typeof startStage>
