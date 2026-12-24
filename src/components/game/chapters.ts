import { useProgress } from "@react-three/drei"
import * as THREE from "three"

import * as story from "@/content/story"
import { again, freeLines } from "@/content/story-later"
import {
  BAG_SIZE,
  between,
  game,
  lacking,
  reached,
  reading,
} from "@/stores/game-store"

import { asides } from "./asides"
import { aimed, laterOffers, type Offer, resume } from "./later"
import type { Step } from "@/content/story"

import { ashiFound, atStall, castleSpot, partSpots, starts } from "./places"
import { high, justEnded, release, scene } from "./scenes"
import {
  advance,
  ask,
  curtain,
  endRun,
  flash,
  stopwatch,
  tell,
  until,
  utter,
  wait,
} from "./script"
import { play, startSound } from "./sound"
import { resetStage, stage } from "./stage"

// What happens, in order. Every step can be picked up again from its start,
// so that is all a saved game has to remember.

const counter = atStall(-0.1, 0.85, 0)
const guest = atStall(-0.75, 0.55, 0.95)
const besideGuest = atStall(0.75, 0, 0.8)

// Where people talk across the stove, seen from over the water.
const talkShot = {
  from: atStall(-2.3, 1.6, 2.5),
  to: atStall(0.05, 0.78, 0),
}
const watchShot = {
  from: atStall(0.95, 1.3, 1.55),
  to: atStall(-0.22, 0.8, -0.3),
}
// Over the pan, from where the cook stands.
const cookShot = {
  from: atStall(0.02, 1.28, -0.66),
  to: atStall(0.03, 0.62, 0.04),
}
export const leanShot = {
  from: atStall(-0.1, 0.92, -0.38),
  to: atStall(-0.14, 0.57, 0.02),
}
// Her side of the stove, where the clock can be read.
const clockShot = {
  from: atStall(0.62, 1.35, -0.9),
  to: atStall(-0.75, 0.72, 0.15),
}
const ashiOnStove = atStall(0.21, 0.545, 0)

function toStall() {
  stage.hero.walkTo = guest
  stage.hero.face = counter
  stage.ashi.post = besideGuest
  stage.ashi.face = counter
  stage.camera.shot = talkShot
}

// --- 序章. --------------------------------------------------------------------

async function arrive() {
  await until(() => stage.ready)
  await wait(1.2)
  await scene(async () => {
    await tell(story.arrive)
  })
  await until(() => stage.castle.dropped >= 1)
  await until(() => !game.get().busy)
  await scene(async () => {
    stage.camera.gaze = high(castleSpot, 7)
    await wait(0.8)
    await tell(story.stopped)
    game.set({ step: "pile" })
  })
}

const pile = () =>
  scene(async () => {
    stage.hero.face = ashiFound
    stage.ashi.face = stage.hero.at.clone()
    await tell(story.found.slice(0, 1))
    stage.hero.act = "fix"
    await wait(1.4)
    stage.ashi.post = ashiFound
    await wait(0.9)
    stage.hero.act = null
    await tell(story.found.slice(1))
    flash(1)
    await wait(0.9)
    await tell(story.foundAfter)

    const open = [...story.firstQuestions]
    const asked = new Set<string>()
    for (;;) {
      const now = open
        .filter((id) => !asked.has(id))
        .map((id) => story.questions.find((q) => q.id === id)!)
      const question = now[await ask(now.map((q) => q.text))]
      asked.add(question.id)
      flash(question.yes ? 1 : 2, question.id === "where")
      await wait(question.yes ? 0.8 : 1.4)
      await tell([{ text: question.after }])
      if (question.id === "where") break
      // The oldest questions make way, so there are never more than three.
      for (const id of question.opens ?? [])
        if (!open.includes(id)) open.push(id)
      const left = open.filter((id) => !asked.has(id))
      open.splice(0, open.length, ...left.slice(-3))
    }
    await tell(story.answered)
    game.set({ step: "called" })
  })

// --- 第一章. ------------------------------------------------------------------

const called = () =>
  scene(async () => {
    toStall()
    await tell(story.auntHello)
    const { make, watch } = story.auntChoice
    const picked = await ask([watch, make])
    stage.board = picked === 1 ? 1.45 : 1
    await tell(picked === 1 ? story.auntBoard : story.auntWatch)
    await watchHer()
    await tell(story.understood)
    const { helper, bigger } = story.plans
    if ((await ask([bigger, helper])) === 0) {
      flash(2)
      await tell(story.biggerPlan)
      await ask([helper])
    }
    await tell(story.helperPlan)
    game.set({ step: "parts" })
  })

// She cooks one fish after another. Three things go wrong each time, and the
// visitor has to say when.
const ROUND: { shows: story.Clue | null; text: string; lasts: number }[] = [
  { shows: null, text: story.calm.start, lasts: 2.6 },
  { shows: "hands", text: story.clues.hands.shows, lasts: 4.2 },
  { shows: null, text: story.calm.middle, lasts: 2.4 },
  { shows: "back", text: story.clues.back.shows, lasts: 4.2 },
  { shows: "late", text: story.clues.late.shows, lasts: 4.2 },
  { shows: null, text: story.calm.end, lasts: 2.6 },
]
let showing: story.Clue | null = null

async function watchHer() {
  stage.camera.shot = watchShot
  stage.hero.walkTo = atStall(-1.35, 0.55, 0.75)
  game.set({ watching: { found: [], note: null } })
  const found = () => game.get().watching?.found ?? []
  for (let round = 0; found().length < 3; round++) {
    stage.pan.done = [0, 0]
    stage.pan.side = 0
    stage.pan.fish = true
    for (const { shows, text, lasts } of ROUND) {
      if (found().length === 3) break
      showing = shows
      stage.pan.heat = shows === "late" ? 0.25 : 1
      stage.wind = shows === "hands"
      stage.pan.done[0] = { back: 1.05, late: 1.5 }[shows as string] ?? 0.3
      if (text === story.calm.end) {
        stage.pan.fish = false
        stage.pan.heat = 0
      }
      stage.aunt.act =
        shows === "back" ? "look" : shows === "late" ? "start" : "cook"
      game.set({ line: { text } })
      const news = shows !== null && !found().includes(shows)
      // From the second fish on, 阿拾 points out what was missed.
      if (round > 0 && news) {
        flash(1)
        note(story.watching.help)
      }
      const spent = stopwatch()
      await until(() => spent() > lasts || (news && found().includes(shows)))
      if (news && found().includes(shows)) await wait(1.6)
      note(null)
    }
  }
  showing = null
  stage.wind = false
  stage.pan.fish = false
  stage.pan.heat = 0
  game.set({ watching: null, line: null })
  stage.aunt.act = "idle"
  stage.camera.shot = talkShot
  stage.hero.walkTo = guest
}

const note = (text: string | null) =>
  game.set(({ watching }) => ({
    watching: watching && { ...watching, note: text },
  }))

export function notice() {
  const { watching } = game.get()
  if (!watching) return
  if (!showing) return note(story.watching.nothing)
  if (watching.found.includes(showing)) return
  game.set({
    watching: {
      found: [...watching.found, showing],
      note: story.clues[showing].note,
    },
  })
}

const pick = (id: story.PartId) =>
  scene(async () => {
    const { bag } = game.get()
    stage.hero.face = partSpots[id].position
    if (bag.length >= BAG_SIZE) return tell([{ text: story.bagFull }])
    stage.hero.act = "fix"
    await wait(1)
    play("pick", 0.6)
    game.set({ bag: [...bag, id] })
    stage.hero.act = null
    await tell([{ text: story.parts[id].found }])
  })

export const putBack = (id: story.PartId) => {
  if (game.get().step === "parts")
    game.set(({ bag }) => ({ bag: bag.filter((part) => part !== id) }))
}

const parts = () =>
  scene(async () => {
    toStall()
    const lacks = lacking(game.get().bag)
    if (!game.get().bag.length) return tell(story.auntBusy)
    if (lacks.length) {
      await tell(story.missing)
      flash(2)
      return tell(lacks.map((part) => ({ text: story.missingWhat[part] })))
    }
    stage.hero.walkTo = atStall(0.2, 0.55, 0.95)
    stage.hero.face = besideGuest
    stage.hero.act = "fix"
    await tell(story.fitting.slice(0, 1))
    game.set({ step: "cook", bag: [] })
    play("fit", 0.7)
    flash(3)
    await tell(story.fitting.slice(1, 2))
    stage.hero.act = null
    stage.hero.face = counter
    await tell(story.fitting.slice(2))
    await firstFish()
  })

const cook = () =>
  scene(async () => {
    toStall()
    await tell(story.fitting.slice(-1))
    await firstFish()
  })

// One side takes this long to turn golden.
const SIDE = 13
const GOLDEN = 0.86
const BURNT = 1.27
let wantsTurn = false
export const turnFish = () => void (wantsTurn = true)

type Says = { at: number; text?: string; note?: string }[][]
async function cookFish(says: Says = story.cooking.says) {
  stage.camera.shot = cookShot
  stage.hero.hidden = true
  stage.ashi.post = ashiOnStove
  stage.ashi.face = atStall(-0.1, 0, -0.5)
  await wait(1)
  for (let failed = 0; ; failed++) {
    let calls = false
    if (failed >= 2) {
      const { help, offer } = story.cooking
      const picked = await ask([help.yes, help.no, help.skip], {
        who: "ashi",
        text: offer,
      })
      if (picked === 2) {
        await tell(story.cooking.skipped)
        break
      }
      calls = picked === 0
    }
    if (await fry(calls, says)) break
    await tell(story.cooking.burnt)
  }
  game.set({ cooking: null })
  stage.pan.heat = 0
  stage.pan.lean = false
  stage.hero.hidden = false
  toStall()
  stage.pan.fish = false
  await wait(0.6)
}

async function firstFish() {
  await cookFish()
  await tell(story.cooked)
  await curtain(story.nextDay.title, story.nextDay.text, () => {
    release()
    stage.ashi.post = ashiOnStove
    stage.ashi.face = guest
    game.set({ step: "second" })
  })
}

// True when both sides came out golden, false when one burned.
async function fry(calls: boolean, says: Says) {
  const { pan } = stage
  Object.assign(pan, { done: [0, 0], side: 0, fish: true, heat: 1, turned: 9 })
  for (let side = 0; side < 2; side++) {
    pan.side = side
    wantsTurn = false
    const script = calls
      ? [{ at: 0.95, text: story.cooking.now }]
      : [...says[side]]
    game.set({ cooking: { side, said: null, now: false } })
    const spent = stopwatch()
    const from = pan.done[side]
    let burnt = false
    await until(() => {
      const done = (pan.done[side] = from + spent() / SIDE)
      pan.heat = clamp01(1.15 - Math.max(0, done - 0.72) * 2.6)
      if (script.length && done > script[0].at) {
        const line = script.shift()! as { text?: string; note?: string }
        if (line.text) flash(1)
        say(side, line.text ?? line.note!, !line.text, calls)
      }
      if (wantsTurn && done < GOLDEN) {
        wantsTurn = false
        say(side, story.cooking.early, true)
      }
      burnt = done > BURNT
      return wantsTurn || burnt
    })
    if (burnt) {
      game.set({ cooking: null })
      return false
    }
    pan.turned = 0
  }
  return true
}

const say = (side: number, text: string, mine: boolean, now = false) => {
  if (!mine) utter({ who: "ashi", text })
  game.set({ cooking: { side, said: { text, mine }, now } })
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

let tuningDone: ((tried: boolean) => void) | null = null
export const tryTuning = () => tuningDone?.(true)
export const toggleSkill = (skill: story.Skill) =>
  game.set(({ tuning }) => ({
    tuning: tuning && { ...tuning, [skill]: !tuning[skill] },
  }))

const second = () =>
  scene(async () => {
    toStall()
    stage.ashi.post = ashiOnStove
    stage.ashi.face = guest
    await tell(story.secondHello)
    game.set({ tuning: { listen: true, read: true, time: true } })
    for (let tries = 1; ; tries++) {
      let tried = false
      tuningDone = () => (tried = true)
      await until(() => tried)
      const { tuning } = game.get()
      const kept = (["listen", "read", "time"] as const).filter(
        (skill) => tuning?.[skill]
      )
      const answer = story.tuning.answers[kept.join()]
      if (!answer) break
      game.set({ tuning: null })
      stage.aunt.act = "cook"
      stage.pan.fish = true
      stage.pan.heat = 1
      await wait(1.4)
      stage.pan.fish = false
      stage.pan.heat = 0
      await tell([{ who: "aunt", text: answer }])
      if (tries >= 2) await tell([{ text: story.tuning.hint }])
      game.set({ tuning })
    }
    game.set({ tuning: null })
    stage.aunt.act = "cook"
    stage.pan.fish = true
    stage.pan.heat = 1
    await tell(story.tuned)
    stage.pan.fish = false
    await curtain(story.thirdDay.title, story.thirdDay.text, () => {
      release()
      game.set({ step: "third" })
      stage.ashi.post = besideGuest
    })
  })

const third = () =>
  scene(async () => {
    toStall()
    stage.camera.shot = clockShot
    await tell(story.thirdHello.slice(0, 3))
    stage.camera.shot = talkShot
    await tell(story.thirdHello.slice(3))
    game.set({ step: "done", ended: true })
  })

const chat = (lines: story.Line[]) => () =>
  scene(async () => {
    toStall()
    stage.ashi.post = null
    await tell(lines)
  })
const early = chat(story.auntEarly)

// She'll have another fish made, now that 阿拾 can see.
const more = () =>
  scene(async () => {
    toStall()
    const { ask: question, yes, no, says, good } = again
    if (await ask([yes, no], question)) return
    await cookFish(says)
    toStall()
    await tell(good)
  })

function auntScene() {
  const { step } = game.get()
  if (step === "called") return called()
  if (step === "parts") return parts()
  if (step === "cook") return cook()
  if (step === "second") return second()
  if (step === "third") return third()
  if (step === "free") return chat(freeLines.aunt)()
  if (reached("seen", step)) return more()
  return (reached("done", step) ? chat(story.idle) : early)()
}

// Where the story goes on.
export function ahead() {
  const { step, bag } = game.get()
  if (step === "arrive") return high(castleSpot, 5)
  if (step === "pile" || (step === "parts" && lacking(bag).length))
    return high(castleSpot, 1)
  return aimed(step) ?? counter
}

// Turns the visitor's own view towards it.
let turning = 0
export function lookThere() {
  if (game.get().busy) return
  if (story.chapterEnds[game.get().step]) return game.set({ ended: true })
  stage.camera.gaze = ahead()
  clearTimeout(turning)
  turning = window.setTimeout(() => {
    if (!game.get().busy) stage.camera.gaze = null
  }, 1600)
}

// Everything that can be reached for at this point of the story.
function* offered(): Generator<Offer> {
  const { step, bag } = game.get()
  if (step === "pile")
    yield {
      id: "ashi",
      label: story.prompts.ashi,
      at: ashiFound,
      radius: 1.5,
      act: pile,
    }
  if (step === "parts")
    for (const id of Object.keys(partSpots) as story.PartId[])
      if (!bag.includes(id))
        yield {
          id,
          label: story.prompts.part(story.parts[id].name),
          at: partSpots[id].position,
          radius: 1.25,
          act: () => pick(id),
        }
  if (!between("offers", "free", step))
    yield {
      id: "aunt",
      label: story.prompts.aunt,
      at: counter,
      radius: 2.2,
      act: auntScene,
    }
  yield* laterOffers(step)
  yield* asides(step)
}

// The nearest of them, measured against how near one has to be.
export function reachable(at: THREE.Vector3): Offer | null {
  let best: Offer | null = null
  let least = 1
  for (const offer of offered()) {
    if (Math.abs(at.y - offer.at.y) > 2) continue
    const far = Math.hypot(at.x - offer.at.x, at.z - offer.at.z) / offer.radius
    // What is only there for the curious gives way to the story.
    const share = offer.aside ? 0.5 + far / 2 : far * 0.5
    if (far < 1 && share < least) [best, least] = [offer, share]
  }
  return best
}

// --- What E does. ---------------------------------------------------------------

export function act(id: string) {
  if (game.get().busy || justEnded()) return
  for (const offer of offered()) if (offer.id === id) return void offer.act()
}

// Picks the story up where it was left; the way out drops it.
export function begin() {
  const { step } = game.get()
  game.hush()
  endRun()
  resetStage(step !== "arrive", step)
  // Not before everything has loaded and the word beforehand has been read.
  void until(() => !useProgress.getState().active && !reading()).then(
    () => (stage.ready = true)
  )
  if (step === "arrive") void arrive()
  if (step === "second") {
    stage.ashi.post = ashiOnStove
    stage.ashi.face = guest
  }
  resume(step)
  const quiet = startSound()
  return () => {
    quiet()
    endRun()
    game.hush()
  }
}

// Goes to the start of a chapter. The page loads again, so that nothing is
// left over from wherever the story was.
export function startAt(step: Step) {
  const at = starts[step]
  leave(() =>
    game.set({
      step,
      at: at ? [at.x, at.y + 0.65, at.z] : null,
      bag: [],
      kite: null,
      off: [],
      aboard: [],
    })
  )
}
export const startOver = () => leave(game.restart)
function leave(change: () => void) {
  endRun()
  stage.leaving = true
  change()
  location.reload()
}

export { advance }
