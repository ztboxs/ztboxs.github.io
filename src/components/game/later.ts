import * as THREE from "three"

import { terrainHeight } from "@/components/world/terrain-shape"
import { chapterEnds, type Line, type Step } from "@/content/story"
import * as story from "@/content/story-later"
import { ui } from "@/content/ui"
import {
  between,
  game,
  type Passenger,
  reached,
  reading,
} from "@/stores/game-store"

import { castlePose, startDriving } from "./drive"
import {
  atCastle,
  atStall,
  beach,
  berth,
  boxSpot,
  castleSpot,
  eyePole,
  fanSeat,
  gifts,
  hatch,
  homecoming,
  inRoom,
  kiteHill,
  parked,
  rigSpot,
  rope,
  starts,
  telescope,
  theatre,
  waiting,
  wallSpot,
  yard,
} from "./places"
import {
  cutTo,
  fade,
  go,
  high,
  justEnded,
  pressing,
  press,
  release,
  scene,
  spot,
  talk,
} from "./scenes"
import { ask, curtain, flash, murmur, tell, until, wait } from "./script"
import { play } from "./sound"
import { type Shot, stage } from "./stage"
import { hostAt, lanAt } from "./whereabouts"

// 第二章 to 第五章, told the same way as the first.

export type Offer = {
  id: string
  label: string
  at: THREE.Vector3
  radius: number
  act: () => unknown
  // Nothing to do with the story.
  aside?: boolean
}

const shot = (from: THREE.Vector3, to: THREE.Vector3, cut = false) => {
  stage.camera.shot = { from, to }
  stage.camera.cut = cut
}
const stand = (
  hero: THREE.Vector3,
  ashi: THREE.Vector3,
  face: THREE.Vector3
) => {
  stage.hero.walkTo = hero
  stage.hero.face = face
  stage.ashi.post = ashi
  stage.ashi.face = face
}
const lamp = (at: THREE.Vector3, power: number, color = "#ffb765", reach = 6) =>
  Object.assign(stage.lamp, { at, power, color, reach })

// Which way something lies, seen from where the visitor is looking.
function sideOf(spot: THREE.Vector3) {
  const { at } = stage.hero
  const way = Math.atan2(spot.x - at.x, spot.z - at.z) - stage.camera.heading
  const turn = Math.atan2(Math.sin(way), Math.cos(way))
  const { ahead, left, right, behind } = story.fog.sides
  if (Math.abs(turn) < 0.75) return ahead
  if (Math.abs(turn) > 2.4) return behind
  return turn > 0 ? left : right
}
// The sound comes over the water, but the way there is along the jetty.
const jettyFoot = berth(0.4, 0)
const wayToFan = () =>
  farFrom(jettyFoot) < 1.6 || farFrom(fanSeat) < 7.8 ? fanSeat : jettyFoot
const farFrom = (spot: THREE.Vector3) =>
  Math.hypot(spot.x - stage.hero.at.x, spot.z - stage.hero.at.z)

// --- 第二章 看见。 -------------------------------------------------------------

const atBerth = berth(7.75, -0.1)
const beside = berth(7.35, -0.72)
const berthShot: Shot = {
  from: berth(10.9, 0.15, 1.15),
  to: berth(8.2, 0.05, 0.5),
}
const rigShot: Shot = {
  from: berth(7.3, -0.42, 1.28),
  to: berth(7.25, 0.72, 0.62),
}
function toBerth() {
  stand(atBerth, beside, fanSeat)
  shot(berthShot.from, berthShot.to)
  lamp(berth(8.5, 0.3, 1.5), 3.2)
}

let ropeHeard = false
async function listenInFog() {
  ropeHeard = false
  await until(() => stage.ready)
  await wait(1)
  await scene(() => tell(story.fog.start))
  for (;;) {
    if (game.get().step !== "fog") return
    if (!game.get().busy && !reading()) {
      const spot = ropeHeard ? wayToFan() : rope
      const far = farFrom(ropeHeard ? fanSeat : rope)
      const { sure } = story.fog
      const level = far > 20 ? 0 : far > 12 ? 1 : far > 6 ? 2 : 3
      murmur({
        who: "ashi",
        text: story.fog.hint(sideOf(spot), sure[level]),
      })
    }
    await wait(5.5)
  }
}

const hearRope = () =>
  scene(async () => {
    stage.hero.face = rope
    play("creak", 0.7)
    ropeHeard = true
    await tell(story.fog.wrong)
  })

const meetFan = () =>
  scene(async () => {
    toBerth()
    await tell(story.fanHello)
    const { watch, loud } = story.fanChoice
    if ((await ask([loud, watch])) === 0) {
      await tell(story.fanLoud)
      await ask([watch])
    }
    await tell(story.fanTrouble)
    go("gears")
    await mend()
  })

const gears = () => scene(mend)

// Three joints between what the lens sees and what the box says.
async function mend() {
  const { berth: corner, hero } = stage
  stand(atBerth, beside, rigSpot)
  lamp(berth(7.3, 0.1, 1.3), 3.2)
  shot(rigShot.from, rigShot.to)
  await wait(0.9)
  hero.hidden = true
  const { options } = story.wheels
  const open: ("small" | "large" | "middle")[] = ["small", "large", "middle"]
  for (;;) {
    // What has been tried stays out.
    const [id] = open.splice(
      await ask(
        open.map((id) => options[id]),
        story.wheels.ask
      ),
      1
    )
    corner.wheel = id
    play("fit", 0.7)
    corner.turning = id === "middle" ? 1 : 0.4
    await wait(0.9)
    await tell(story.wheels[id])
    if (id === "middle") break
  }

  const { answers, good, hint, first } = story.pace
  const pace = (value: number) => [0.25, 0.6, 1, 2, 3.4][value]
  corner.turning = pace(4)
  await tell(first)
  let value = 4
  for (let tries = 1; ; tries++) {
    game.set({ play: { kind: "pace", value } })
    await pressing()
    const now = game.get().play
    if (now?.kind === "pace") value = now.value
    game.set({ play: null })
    corner.turning = pace(value)
    await tell(answers[value])
    if (value === good) break
    if (tries >= 2) await tell(hint)
  }

  hero.hidden = false
  toBerth()
  shot(berth(10.1, -0.15, 0.95), berth(8.3, 0.05, 0.5))
  await tell(story.hush.start)
  await spot(
    story.hush,
    (cue) => {
      corner.mug = cue
      if (cue) play("pick", 0.5)
    },
    () => {}
  )
  corner.mug = true
  await tell(story.hush.done)
  go("sight")
  await watchLights()
}

// Nothing to solve: turn the lens and listen to the two of them.
const lookouts: Record<string, { at: THREE.Vector3; shot: Shot }> = {
  lights: {
    at: berth(60, 0, 3),
    shot: { from: berth(9.4, 0.9, 1.35), to: berth(60, 2, 6) },
  },
  castle: {
    at: high(castleSpot, 6),
    shot: { from: atCastle(13, -16).setY(5), to: high(castleSpot, 6.5) },
  },
  kitchen: {
    at: atStall(0, 1, 0),
    shot: { from: atStall(-2.3, 1.7, 3.6), to: atStall(0.1, 0.75, -0.3) },
  },
  hill: {
    at: high(telescope, 1),
    shot: {
      from: telescope.clone().add(new THREE.Vector3(3.6, 1.6, 2.6)),
      to: high(telescope, 1.1),
    },
  },
  self: {
    at: fanSeat,
    shot: { from: berth(10.05, 0.35, 0.95), to: berth(8.6, -0.35, 0.62) },
  },
}
async function watchLights() {
  toBerth()
  await tell(story.sight.start)
  const { views, enough } = story.sight
  const open = Object.keys(views)
  for (let seen = 0; open.length; seen++) {
    const names = open.map((id) => views[id].name)
    const picked = await ask(seen ? [...names, enough] : names, story.sight.ask)
    if (picked === open.length) break
    const [id] = open.splice(picked, 1)
    const { at, shot: view } = lookouts[id]
    stage.berth.lens = at
    await wait(0.7)
    shot(view.from, view.to, true)
    await wait(id === "lights" ? 1.4 : 0.6)
    if (id === "lights") stage.berth.lamp = 0
    await wait(0.6)
    await tell(views[id].lines)
    shot(berthShot.from, berthShot.to, true)
    stage.berth.lens = null
  }
  const { title, text } = story.calmDay
  await curtain(title, text, () => {
    Object.assign(stage.sky, { dusk: 0.8, night: 0.1, mist: 0, jump: true })
    stage.berth.lamp = 1
  })
  await tell(story.calmHello.slice(0, 5))
  go("seen")
  play("fit", 0.6)
  flash(1, true)
  shot(
    beside
      .clone()
      .add(new THREE.Vector3(0, 0.62, 0))
      .add(towards(beside, atBerth, 1.5)),
    high(beside, 0.32)
  )
  await tell(story.calmHello.slice(5))
  game.set({ ended: true })
}
const towards = (from: THREE.Vector3, to: THREE.Vector3, far: number) =>
  to.clone().sub(from).setY(0).setLength(far)

// --- 第三章 风里的标签。 -------------------------------------------------------

const lanSpot = yard.at(0.1, 0, 1.2)
const toLan = yard.at(-0.75, 0, 2.6)
const lanShot: Shot = {
  from: yard.at(1.9, 1.5, 4.3),
  to: yard.at(-0.35, 0.75, 1),
}
function toYard() {
  stand(toLan, yard.at(-1.5, 0, 2.3), lanSpot)
  shot(lanShot.from, lanShot.to)
}

const meetLan = () =>
  scene(async () => {
    toYard()
    await tell(story.lanHello)
    const { ask: who, brighter } = story.lanChoice
    if ((await ask([brighter, who])) === 0) {
      await tell(story.lanBrighter)
      await ask([who])
    }
    await tell(story.lanWho)
    go("tags")
    void chase()
  })

// Eight tags on the wind. They only have to be walked into.
async function chase() {
  const all = story.tagWords.length
  stage.tags = story.tagWords.map((_, i) => {
    const around = (i / all) * Math.PI * 2 + 0.5
    const out = 5 + ((i * 7) % 5)
    const x = yard.position.x + 2 + Math.cos(around) * out
    const z = yard.position.z + 2 + Math.sin(around) * out
    return {
      at: new THREE.Vector3(x, terrainHeight(x, z) + 1, z),
      caught: false,
    }
  })
  game.set({ tags: 0, goal: story.tags.goal(0, all) })
  murmur({ text: story.tags.start }, 6)
  let last = 0
  let quietSince = performance.now()
  let wrong = false
  while (game.get().step === "tags") {
    await wait(0.25)
    const { tags } = game.get()
    if (tags === all) break
    if (tags !== last) {
      last = tags
      quietSince = performance.now()
    }
    if (performance.now() - quietSince < 9000 || game.get().busy) continue
    quietSince = performance.now()
    const next = stage.tags
      .filter((tag) => !tag.caught)
      .sort((a, b) => farFrom(a.at) - farFrom(b.at))[0]
    const text =
      tags >= 3 && !wrong
        ? story.tags.wrong
        : story.tags.far(
            sideOf(next.at),
            story.fog.sure[farFrom(next.at) > 8 ? 1 : 3]
          )
    if (tags >= 3) wrong = true
    murmur({ who: "ashi", text })
  }
  if (game.get().step !== "tags") return
  await wait(1.6)
  await until(() => !game.get().busy)
  await scene(async () => {
    await tell(story.tags.all)
    go("words")
  })
}
export function catchTag(i: number) {
  const tag = stage.tags[i]
  if (tag.caught || game.get().busy) return
  tag.caught = true
  play("page", 0.8, 1.2)
  const tags = game.get().tags + 1
  game.set({ tags, goal: story.tags.goal(tags, stage.tags.length) })
  murmur({ text: story.tags.got(story.tagWords[i].join(ui.comma)) })
}

export const together = (picked: string[]) =>
  story.tagWords.filter((tag) => picked.every((word) => tag.includes(word)))
    .length
const pinUp = () =>
  scene(async () => {
    const { position, yaw } = wallSpot
    const front = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    const before = position.clone().addScaledVector(front, 1.5)
    stand(before, yard.at(-1.4, 0, 2.6), position)
    shot(high(position, 1.25).addScaledVector(front, 2.7), high(position, 0.62))
    await wait(0.8)
    stage.hero.hidden = true
    let picked: string[] = []
    for (let tries = 1; ; tries++) {
      game.set({ play: { kind: "words", picked } })
      await pressing()
      const now = game.get().play
      picked = now?.kind === "words" ? now.picked : []
      game.set({ play: null })
      const count = picked.length === 2 ? together(picked) : 0
      if (count === 4) break
      await tell(count === 3 ? story.words.near : story.words.few)
      if (tries >= 2) await tell(story.words.hint)
      picked = []
    }
    stage.hero.hidden = false
    toYard()
    await tell(story.words.found)
    go("kite")
  })

const flyKite = () =>
  scene(async () => {
    toYard()
    const ids = ["big", "bird", "plain"] as const
    const { options } = story.kites
    const id =
      ids[
        await ask(
          ids.map((id) => options[id]),
          story.kites.ask
        )
      ]
    Object.assign(stage.kite, { id, out: 0 })
    const sea = new THREE.Vector3(-0.1, 0, 1).normalize()
    stand(
      kiteHill,
      kiteHill.clone().add(new THREE.Vector3(0.9, 0, -0.3)),
      kiteHill.clone().addScaledVector(sea, 20)
    )
    shot(
      kiteHill.clone().add(new THREE.Vector3(1.5, 1.9, -4.2)),
      kiteHill.clone().add(new THREE.Vector3(-0.4, 2.5, 8))
    )
    await wait(2.4)
    await spot(
      story.kites,
      (cue) => {
        stage.sky.gust = cue ? 1 : 0.1
        if (cue) play("whoosh", 0.8)
      },
      (count) => {
        stage.kite.out = count / 3
        play("cloth", 0.5)
      }
    )
    await tell(story.kites.away)
    const { title, text } = story.boatsDay
    await curtain(title, text, () => {
      release()
      stage.kite.id = null
      game.set({ kite: id })
      cutTo("boats")
    })
  })

const beachShot: Shot = {
  from: new THREE.Vector3(-12.5, 4.2, 14),
  to: new THREE.Vector3(beach[0].x + 1, 0, beach[0].z),
}
const askBoats = () =>
  scene(async () => {
    const kite = game.get().kite ?? "plain"
    toYard()
    shot(beachShot.from, beachShot.to)
    await wait(1.6)
    await tell(story.firstBoat)
    await tell(story.boats[kite].slice(0, 1))
    shot(lanShot.from, lanShot.to)
    await tell(story.boats[kite].slice(1))
    if (kite !== "plain") {
      await tell(story.boatsAgain.slice(0, 1))
      await fade(() => game.set({ kite: "plain" }))
      await tell(story.boatsAgain.slice(1))
    }
    // Round to where the 班主 has come up.
    shot(yard.at(1.9, 1.35, 5.4), yard.at(-1.1, 0.7, 2.4))
    await tell(story.hostHello)
    const { title, text } = story.showNight
    await curtain(title, text, () => {
      release()
      cutTo("show")
      stage.show.lamp = 1
    })
  })

const seatsShot: Shot = {
  from: theatre.at(0.35, 1.6, 4.9),
  to: theatre.at(0, 0.95, 0),
}
const putOnShow = () =>
  scene(async () => {
    // Backstage at once: the 班主 and the stage leave no way through.
    await fade(() => {
      const behind = theatre.at(-1.1, 0, -1.6)
      stage.hero.warp = behind.clone()
      stand(behind, theatre.at(1.75, 0, 0.5), theatre.at(0, 0, 4))
      shot(seatsShot.from, seatsShot.to, true)
    })
    stage.show.lamp = 1
    shot(seatsShot.from, seatsShot.to)
    lamp(theatre.at(0, 1.2, 1.4), 2.4, "#ffc98a", 7)
    stage.show.crowd = 1
    await tell(story.show.start)
    const { shapes } = story.show
    const open = Object.keys(shapes)
    for (const question of story.show.ask) {
      const [id] = open.splice(
        await ask(
          open.map((id) => shapes[id].name),
          question
        ),
        1
      )
      Object.assign(stage.show, { shape: id, since: performance.now() })
      play("cloth", 0.6)
      await wait(2.2)
      await tell(shapes[id].lines)
    }
    await tell(story.show.end)
    const { title, text } = story.after
    await curtain(title, text, () => {
      Object.assign(stage.show, { shape: null, crowd: 0 })
      cutTo("lamp")
    })
    await tell(story.gone)
  })

const lastLamp = theatre.at(0.6, 0, 0.75)
const lampOff = () =>
  scene(async () => {
    stand(theatre.at(0.5, 0, 1.7), theatre.at(-0.5, 0, 1.6), lastLamp)
    shot(theatre.at(-1.9, 1.5, 4.3), theatre.at(0.2, 0.7, 0.4))
    stage.hero.act = "fix"
    await wait(1.6)
    stage.show.lamp = 0
    stage.lamp.power = 0
    play("pick", 0.5)
    await wait(1)
    stage.hero.act = null
    stage.hero.face = theatre.at(1.9, 0, 1.9)
    await tell(story.lampOut.lines)
    go("gone")
    game.set({ ended: true })
  })

// She stays by the stage until the next chapter.
function besideStage() {
  stand(theatre.at(1, 0, 3.1), theatre.at(0.3, 0, 2.6), theatre.at(2, 0, 2))
  shot(theatre.at(3.3, 1.35, 4.3), theatre.at(1.45, 0.75, 2.5))
}

// --- 第四章 山顶。 -------------------------------------------------------------

const hillShot: Shot = {
  from: telescope.clone().add(new THREE.Vector3(2.9, 1.7, 2.5)),
  to: high(telescope, 0.95),
}
function toTelescope() {
  const { x, z } = telescope
  const by = (dx: number, dz: number) =>
    new THREE.Vector3(x + dx, terrainHeight(x + dx, z + dz), z + dz)
  stand(by(0.55, 0.75), by(-0.55, 0.75), telescope)
  shot(hillShot.from, hillShot.to)
  lamp(high(by(0, 1.3), 1.1), 2.2)
}

const reachTop = () =>
  scene(async () => {
    toTelescope()
    await tell(story.climb.top)
    go("stars")
    await joinStars()
  })

const joinStars = async () => {
  toTelescope()
  await wait(0.5)
  game.set({
    play: { kind: "stars", aimed: false, joined: [], note: null, stuck: false },
  })
  await until(() => {
    const { play } = game.get()
    return (
      play?.kind === "stars" && play.joined.length === story.stars.list.length
    )
  })
  play("ding", 0.6)
  await wait(2.4)
  game.set({ play: null })
  await tell(story.stars.done)
  go("ground")
  await lookDown()
}
let slips = 0
export const aimStars = () => {
  slips = 0
  play("fit", 0.4)
  game.set(({ play }) => ({
    play: play?.kind === "stars" ? { ...play, aimed: true } : play,
  }))
}
export function joinStar(i: number) {
  const now = game.get().play
  if (now?.kind !== "stars" || now.joined.includes(i)) return
  const { joined } = now
  if (i === joined.length) {
    play("ding", 0.35, 1 + i * 0.12)
    return game.set({ play: { ...now, joined: [...joined, i], note: null } })
  }
  const { wrong, close } = story.stars
  const note = joined.length === 3 && i === 4 ? close : wrong
  game.set({ play: { ...now, note, stuck: ++slips >= 2 } })
}
export async function joinForMe() {
  for (;;) {
    const now = game.get().play
    if (now?.kind !== "stars" || now.joined.length >= 5) return
    joinStar(now.joined.length)
    await wait(0.6)
  }
}

async function lookDown() {
  toTelescope()
  await tell(story.ground.slice(0, 1))
  stage.ring = 1
  shot(new THREE.Vector3(-9.5, 27, -10.5), new THREE.Vector3(0.2, 1, 0.6))
  await wait(2)
  await tell(story.ground.slice(1, 5))
  toTelescope()
  stage.ring = 0
  await tell(story.ground.slice(5))
  // The lamp goes out, once, before it says what it knows.
  flash(1, true)
  shot(
    high(telescope, 1.05).add(new THREE.Vector3(1.3, 0, 2.3)),
    high(telescope, 0.55).add(new THREE.Vector3(-0.3, 0, 0.6))
  )
  await wait(1.6)
  await tell(story.confess)
  go("round")
  game.set({ ended: true })
}

// --- 第五章 点火。 -------------------------------------------------------------

let looked = new Set<string>()
const GIFTS = ["aunt", "fan", "lan"] as const
const look = (who: (typeof GIFTS)[number]) => () =>
  scene(async () => {
    const { position, yaw } = gifts[who]
    const front = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    const side = new THREE.Vector3(front.z, 0, -front.x)
    const by = (across: number, ahead: number, up = 0) => {
      const spot = position
        .clone()
        .addScaledVector(side, across)
        .addScaledVector(front, ahead)
      return spot.setY(terrainHeight(spot.x, spot.z) + up)
    }
    stand(by(0.3, 2.1), by(-0.6, 2.1), by(0.6, 0.6))
    shot(by(-2.2, 4.3, 1.8), by(0.35, 0.5, 0.8))
    lamp(by(0.2, 1.6, 1.7), 3.2)
    await tell(story.offers[who])
    looked.add(who)
    if (looked.size < 3) return
    await tell(story.offers.all)
    await intoRoom()
    await tell(story.room)
    await outOfRoom(() => cutTo("strip"))
    await tell(story.strip.start)
    await takeOff()
  })

const furnace = inRoom(0, 0.62, -1.5)
const roomShot: Shot = {
  from: inRoom(-0.15, 1.62, 1.82),
  to: inRoom(0.22, 0.86, -1.2),
}
const seat = inRoom(1.12, 0.935, -1.25)
const intoRoom = () =>
  fade(() => {
    release()
    stage.sky.inside = true
    stage.sky.jump = true
    stage.hero.warp = inRoom(-0.72, 0.02, 0.05)
    stage.hero.face = furnace
    stage.ashi.post = inRoom(0.5, 0, -0.1)
    stage.ashi.face = furnace
    shot(roomShot.from, roomShot.to, true)
    lamp(inRoom(0.35, 1.5, 0.35), stage.hearth.lit ? 0 : 3.4)
  })
const outOfRoom = (then: () => void) =>
  fade(() => {
    release()
    stage.sky.inside = false
    stage.sky.jump = true
    stage.lamp.power = 0
    stage.hero.warp = hatch.clone()
    stand(hatch, atCastle(2.6, 3.7), castleSpot)
    then()
    shot(castleShot.from, castleShot.to, true)
  })

const castleShot: Shot = {
  from: atCastle(12, -18).setY(6.5),
  to: high(castleSpot, 7.2),
}
// Three of the six come off; which three is the visitor's own business.
async function takeOff() {
  const { loads, strip } = story
  stand(hatch, atCastle(2.6, 3.7), castleSpot)
  shot(castleShot.from, castleShot.to)
  for (;;) {
    const { off } = game.get()
    if (off.length >= 3) break
    const open = (Object.keys(loads) as story.LoadId[]).filter(
      (id) => !off.includes(id)
    )
    const id =
      open[
        await ask(
          open.map((id) => loads[id].name),
          strip.ask(3 - off.length)
        )
      ]
    await tell([{ text: loads[id].log }])
    play("creak", 0.8)
    stage.castle.off[id] = 0.0001
    await wait(3)
    play("fall", 0.7)
    game.set({ off: [...off, id] })
    await tell([{ text: loads[id].off }])
  }
  stage.castle.rise = 1
  play("tread", 0.8)
  await wait(1.2)
  await tell(strip.done)
  go("fire")
}
const strip = () =>
  scene(async () => {
    if (!game.get().off.length) await tell(story.strip.start)
    await takeOff()
  })

const light = () =>
  scene(async () => {
    Object.assign(stage.hearth, { coals: 0, lit: 0 })
    await intoRoom()
    const { coals } = story.fire
    await tell(story.fire.start)
    const open = Object.keys(coals) as (keyof typeof coals)[]
    while (open.length) {
      const [id] = open.splice(
        await ask(
          open.map((id) => coals[id].name),
          story.fire.ask
        ),
        1
      )
      stage.hero.act = "fix"
      await wait(0.8)
      stage.hearth.coals++
      play("fall", 0.3, 1.5)
      await tell([{ text: coals[id].text }])
      stage.hero.act = null
    }
    stage.hearth.lit = 1
    play("ignite", 0.9)
    lamp(inRoom(0, 0.95, -0.95), 9, "#ff9a4a", 8)
    await wait(1.4)
    await tell(story.fire.lit)
    const { back, wait: sure, stay } = story.fire.ask2
    const answers = [stay, sure, back]
    for (;;) {
      const [picked] = answers.splice(await ask([...answers]), 1)
      if (picked === back) break
      await tell(picked === stay ? story.fire.stay : story.fire.wait)
    }
    stage.ashi.post = seat
    stage.ashi.face = inRoom(0.1, 0, 1.6)
    shot(inRoom(-0.2, 1.4, 1), inRoom(0.68, 1, -1.25))
    await wait(1.4)
    play("fit", 0.8)
    stage.ashi.steady = true
    await tell(story.fire.back.slice(0, 1))
    // Outside, one window after another.
    await fade(() => {
      stage.sky.inside = false
      stage.sky.jump = true
      shot(atCastle(14, -14).setY(4.5), high(castleSpot, 8), true)
    })
    stage.castle.lit = 1
    stage.castle.smoke = 1
    await tell(story.fire.back.slice(1))
    cutTo("drive")
    await setOut()
  })

const PICKUPS: { who: "aunt" | Passenger; near: number }[] = [
  { who: "aunt", near: 8.5 },
  { who: "lan", near: 8.5 },
  { who: "fan", near: 9 },
]
const drive = () => scene(setOut)
async function setOut() {
  const { castle } = stage
  const { goals } = story.drive
  game.set({ line: null })
  castle.lit = 1
  castle.smoke = 1
  startDriving()
  stage.hero.hidden = true
  const goal = (text: string) => {
    if (game.get().goal !== text) game.set({ goal: text })
  }
  // Those who came aboard before the page was loaded again stay.
  const met = new Set<string>(game.get().aboard)
  const { at } = castlePose()
  const from = (x: number, z: number) => Math.hypot(at.x - x, at.z - z)
  game.set({ driving: true })
  goal(goals.out)
  let out = false
  let wet = false
  let deep = false
  for (;;) {
    await wait(0.15)
    const far = from(0, 0)
    if (!out && far > 11.2) {
      out = true
      murmur(story.drive.out, 5)
    }
    if (!wet && at.y < -0.9) {
      wet = true
      murmur(story.drive.sea)
    }
    if (!deep && far > 47) {
      deep = true
      murmur(story.drive.deep, 5)
    }
    if (far > 62) break
    stage.sky.mist = 0.5 * THREE.MathUtils.smoothstep(far, 34, 60)
    const next = PICKUPS.find(
      ({ who, near }) =>
        !met.has(who) && from(waiting[who].x, waiting[who].z) < near
    )
    if (next && out) {
      const { who } = next
      met.add(who)
      await pickUp(who)
    }
    const wanted = PICKUPS.find(({ who }) => !met.has(who))
    goal(
      !out
        ? goals.out
        : deep || far > 37
          ? goals.away
          : wanted
            ? goals[wanted.who]
            : wet
              ? goals.away
              : goals.sea
    )
  }
  await arrival()
}

// The castle stops and lowers its head to whoever is waiting.
async function pickUp(who: "aunt" | Passenger) {
  game.set({ driving: false })
  await until(() => Math.abs(stage.castle.speed) < 0.15)
  const spot = waiting[who]
  const { at } = castlePose()
  const back = towards(at, spot, 4.4)
  const side = new THREE.Vector3(back.z, 0, -back.x).multiplyScalar(0.55)
  shot(
    spot
      .clone()
      .add(back)
      .add(side)
      .setY(
        Math.max(
          terrainHeight(spot.x + back.x + side.x, spot.z + back.z + side.z),
          0
        ) + 1.5
      ),
    high(spot, 1.7).sub(back.multiplyScalar(0.3))
  )
  lamp(high(spot, 2).sub(back), 3)
  await wait(0.8)
  await tell(story.drive[who])
  if (who !== "aunt") game.set({ aboard: [...game.get().aboard, who] })
  stage.lamp.power = 0
  play("whistle", 0.5)
  stage.camera.shot = null
  game.set({ driving: true })
}

async function arrival() {
  game.set({ driving: false, goal: null })
  const { at, yaw } = castlePose()
  const ahead = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw))
  const side = new THREE.Vector3(ahead.z, 0, -ahead.x)
  const by = (front: number, across: number, up: number) =>
    at
      .clone()
      .addScaledVector(ahead, front)
      .addScaledVector(side, across)
      .setY(up)
  // Back at the island first, then at the castle's face.
  shot(by(17, 9, 7), by(-14, -3, 6))
  await wait(1.4)
  await tell(story.last.slice(0, 1))
  shot(by(20, 5, 5), by(0, 0, 7.5))
  await tell(story.last.slice(1, 4))
  await tell(story.lastWords)
  if (game.get().pages.length === story.logPages.length)
    await tell(story.lastOld)
  shot(by(-26, 6, 10), by(16, 0, 6))
  await wait(1.2)
  go("free")
  // The picture stays as it was until the visitor turns away from it.
  Object.assign(stage.sky, { night: 0.12, dusk: 0.9, mist: 0.4 })
  game.set({ ended: true, line: null })
  await until(() => !game.get().ended && !reading())
  await fade(ashore)
}
function ashore() {
  release()
  game.set({ driving: false })
  stage.castle.pose = { at: parked.at.clone(), yaw: parked.yaw }
  stage.castle.speed = 0
  stage.castle.lit = 1
  stage.castle.smoke = 0.6
  stage.sky.inside = false
  stage.hero.warp = homecoming.clone()
  cutTo("free")
}

// --- From one chapter to the next. -------------------------------------------------

const openings: Partial<Record<Step, { title: string; text: string }>> = {
  fog: story.dusk,
  wind: story.windy,
  climb: story.nightfall,
  offers: story.beforeDawn,
}
export const goOn = () => {
  const next = chapterEnds[game.get().step]
  // Nor for whoever is still pressing Enter to read on.
  if (!next || game.get().busy || justEnded()) return
  const { title, text } = openings[next]!
  game.set({ ended: false })
  void scene(async () => {
    await curtain(title, text, () => {
      release()
      cutTo(next)
      if (next === "fog") stage.hero.warp = starts.fog!.clone()
      if (next === "offers") stage.hero.warp = atCastle(4, 8.5)
    })
  }).then(() => resume(next))
}

// What goes on by itself in a step, also after coming back to it.
export function resume(step: Step) {
  looked = new Set()
  if (chapterEnds[step]) game.set({ ended: true })
  if (step === "fog") void listenInFog()
  if (step === "tags") void until(() => stage.ready).then(chase)
  if (step === "show" || step === "lamp") stage.show.lamp = 1
  if (step === "climb")
    void until(() => stage.ready)
      .then(() => wait(0.8))
      .then(() => scene(() => tell(story.climb.start)))
  if (reached("strip", step))
    for (const id of game.get().off) stage.castle.off[id] = 1
  if (step === "drive")
    void until(() => stage.ready)
      .then(() => wait(0.6))
      .then(drive)
  if (step === "free") ashore()
}

// Where Q turns the view.
export function aimed(step: Step): THREE.Vector3 | null {
  if (step === "fog") return ropeHeard ? wayToFan() : rope
  if (step === "gears" || step === "sight") return fanSeat
  if (step === "tags") {
    const left = stage.tags.filter((tag) => !tag.caught)
    left.sort((a, b) => farFrom(a.at) - farFrom(b.at))
    return left[0]?.at ?? yard.position
  }
  if (step === "words") return wallSpot.position
  if (step === "show") return high(hostAt(step, [])!.position, 1)
  if (step === "lamp") return high(lastLamp, 0.6)
  if (between("wind", "gone", step)) return high(yard.position, 1)
  if (between("climb", "round", step)) return high(telescope, 1)
  if (step === "offers")
    return high(
      gifts[GIFTS.find((who) => !looked.has(who)) ?? "aunt"].position,
      0.8
    )
  if (step === "strip" || step === "fire") return high(castleSpot, 4)
  if (step === "free") return high(parked.at, 6)
  return null
}

const chat = (lines: Line[], before: () => void) => talk(lines, before)

export function* laterOffers(step: Step): Generator<Offer> {
  const { laterPrompts: say } = story
  const { aboard } = game.get()
  if (step === "fog") {
    if (!ropeHeard)
      yield {
        id: "rope",
        label: say.rope,
        at: rope,
        radius: 1.6,
        act: hearRope,
      }
    yield {
      id: "fan",
      label: say.fanFirst,
      at: fanSeat,
      radius: 2.2,
      act: meetFan,
    }
  }
  if (step === "gears")
    yield { id: "rig", label: say.rig, at: atBerth, radius: 1.8, act: gears }
  if (step === "sight")
    yield {
      id: "fan",
      label: say.fan,
      at: fanSeat,
      radius: 2.2,
      act: () => scene(watchLights),
    }
  if (
    between("seen", "offers", step) ||
    (step === "free" && !aboard.includes("fan"))
  )
    yield {
      id: "fan",
      label: say.fan,
      at: fanSeat,
      radius: 1.9,
      aside: true,
      act: chat(story.fanIdle, toBerth),
    }
  const lan = (act: () => unknown, aside = false): Offer => ({
    id: "lan",
    label: say.lan,
    at: lanAt(step, aboard)?.position ?? lanSpot,
    radius: 2.4,
    aside,
    act,
  })
  if (step === "wind") yield lan(meetLan)
  if (step === "words")
    yield {
      id: "wall",
      label: say.wall,
      at: wallSpot.position,
      radius: 2.6,
      act: pinUp,
    }
  if (step === "kite") yield lan(flyKite)
  if (step === "boats") yield lan(askBoats)
  if (
    between("gone", "offers", step) ||
    (step === "free" && !aboard.includes("lan"))
  )
    yield lan(
      step === "gone"
        ? chat(story.lanGone, besideStage)
        : chat(story.lanIdle, toYard),
      true
    )
  if (step === "show")
    yield {
      id: "host",
      label: say.host,
      at: hostAt(step, aboard)!.position,
      radius: 3.4,
      act: putOnShow,
    }
  if (step === "lamp")
    yield {
      id: "lamp",
      label: story.lampOut.prompt,
      at: lastLamp,
      radius: 2,
      act: lampOff,
    }
  if (between("climb", "round", step))
    yield {
      id: "telescope",
      label: say.telescope,
      at: telescope,
      radius: 2,
      act:
        step === "climb"
          ? reachTop
          : () => scene(step === "stars" ? joinStars : lookDown),
    }
  if (step === "offers")
    for (const who of GIFTS)
      yield {
        id: `gift-${who}`,
        label: story.offers.prompts[who],
        at: gifts[who].position,
        radius: looked.has(who) ? 1.6 : 2.6,
        act: look(who),
      }
  if (step === "strip")
    yield { id: "hatch", label: say.castle, at: hatch, radius: 3.2, act: strip }
  if (step === "fire")
    yield {
      id: "hatch",
      label: say.climbIn,
      at: hatch,
      radius: 3.2,
      act: light,
    }
}

export { boxSpot, eyePole, press }
