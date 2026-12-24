import type { Line } from "@/content/story"
import { voiceOf } from "@/content/voice"
import { voiced } from "@/content/voiced"
import { game, useGameStore } from "@/stores/game-store"

// The game's sounds, mixed by sounds.mjs from CC0 recordings and plain
// synthesis. Browsers stay silent until the visitor has pressed something, so
// nothing is fetched before then either. Everything heard can also be seen.

const LOOPS = {
  sea: 0.5,
  wind: 0.5,
  night: 0.35,
  fire: 0.5,
  fry: 0.5,
  works: 0.4,
}
export type Loop = keyof typeof LOOPS
export type Music = "morning" | "dusk" | "hill" | "leaving"

type Piece = { name: Music; gain: GainNode; source?: AudioBufferSourceNode }

const MUSIC = 0.32
// Seconds two copies of a loop overlap, and the quiet after a piece of music.
const OVERLAP = 2.2
const REST = 38

let context: AudioContext | null = null
let master: GainNode | null = null
// Everything that goes on in the background, turned down while someone speaks.
let backdrop: GainNode | null = null
const buffers = new Map<string, Promise<AudioBuffer | null>>()

function load(name: string) {
  let buffer = buffers.get(name)
  if (!buffer) {
    buffer = fetched(`/sounds/${name}.m4a`)
    buffers.set(name, buffer)
  }
  return buffer
}
const fetched = (url: string) =>
  fetch(url)
    .then((file) => file.arrayBuffer())
    .then((data) => context!.decodeAudioData(data))
    // A sound that doesn't arrive is simply not heard.
    .catch(() => null)

// One sound, now. `volume` and `rate` are 1 for as recorded.
export function play(name: string, volume = 1, rate = 1) {
  const at = context
  if (!at || at.state !== "running" || !game.get().sound) return
  const asked = at.currentTime
  void load(name).then((buffer) => {
    // Too late is worse than not at all.
    if (!buffer || at.currentTime - asked > 0.4) return
    const source = at.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = rate
    const gain = at.createGain()
    gain.gain.value = volume
    source.connect(gain).connect(master!)
    source.start()
  })
}

const any = (count: number) => 1 + Math.floor(Math.random() * count)

export const chirp = (who: "ashi" | "box") =>
  play(
    `ashi${any(3)}`,
    0.55,
    who === "box" ? 0.62 : 0.94 + Math.random() * 0.12
  )

export const footstep = (ground: "stone" | "wood" | "grass", hurry: boolean) =>
  play(
    `${ground}${any(ground === "wood" ? 3 : 4)}`,
    (ground === "grass" ? 0.28 : 0.36) * (hurry ? 1.25 : 1),
    0.92 + Math.random() * 0.16
  )

// --- The voices. -------------------------------------------------------------------

const VOICE = 1
const recorded = new Set(voiced)
// Only the line being said and the one after it are kept.
const lines = new Map<string, Promise<AudioBuffer | null>>()
let speaking = null as { source?: AudioBufferSourceNode; gain: GainNode } | null

const canSpeak = (line: Line) => {
  const { sound, voice } = game.get()
  return (
    context?.state === "running" &&
    sound &&
    voice &&
    recorded.has(voiceOf(line))
  )
}
export function getReady(line: Line | undefined) {
  if (!line?.who || !canSpeak(line)) return
  const id = voiceOf(line)
  if (!lines.has(id)) lines.set(id, fetched(`/voices/${id}.m4a`))
}

// Says a line, and stops whoever was speaking. False if it can't be said.
export function speak(line: Line) {
  hush()
  if (!line.who || !canSpeak(line)) return false
  const at = context!
  getReady(line)
  const id = voiceOf(line)
  const gain = at.createGain()
  gain.gain.value = VOICE
  gain.connect(master!)
  const mine: NonNullable<typeof speaking> = { gain }
  speaking = mine
  void lines.get(id)!.then((buffer) => {
    lines.delete(id)
    if (!buffer || speaking !== mine) return
    mine.source = at.createBufferSource()
    mine.source.buffer = buffer
    mine.source.connect(gain)
    mine.source.start()
    backdrop?.gain.setTargetAtTime(0.5, at.currentTime, 0.12)
    mine.source.onended = () => {
      if (speaking === mine) hush()
    }
  })
  return true
}
export function hush() {
  if (!speaking || !context) return
  const { source, gain } = speaking
  speaking = null
  const now = context.currentTime
  gain.gain.setTargetAtTime(0, now, 0.03)
  source?.stop(now + 0.2)
  backdrop?.gain.setTargetAtTime(1, now, 0.5)
}

// --- What is always there. -------------------------------------------------------

type Track = { gain: GainNode; next: number }
const tracks = new Map<Loop, Track>()

function keepLooping(name: Loop, level: number) {
  const at = context!
  let track = tracks.get(name)
  if (!track) {
    if (level < 0.01) return
    const gain = at.createGain()
    gain.gain.value = 0
    gain.connect(backdrop!)
    track = { gain, next: 0 }
    tracks.set(name, track)
  }
  track.gain.gain.setTargetAtTime(level * LOOPS[name], at.currentTime, 0.5)
  if (level < 0.01 || at.currentTime < track.next) return
  // Booked before the file is here, so that it isn't started twice.
  track.next = at.currentTime + 1
  void load(name).then((buffer) => {
    if (!buffer) return
    const start = at.currentTime
    const end = start + buffer.duration
    const fade = at.createGain()
    fade.gain.setValueAtTime(0, start)
    fade.gain.linearRampToValueAtTime(1, start + OVERLAP)
    fade.gain.setValueAtTime(1, end - OVERLAP)
    fade.gain.linearRampToValueAtTime(0, end)
    const source = at.createBufferSource()
    source.buffer = buffer
    source.connect(fade).connect(track.gain)
    source.start(start)
    track.next = end - OVERLAP - 0.1
  })
}

let piece = null as Piece | null
let rested = 0

function keepPlaying(name: Music | null) {
  const at = context!
  if (piece && piece.name !== name) {
    const { gain, source } = piece
    gain.gain.setTargetAtTime(0, at.currentTime, 1.4)
    source?.stop(at.currentTime + 7)
    piece = null
    rested = at.currentTime + 4
  }
  if (!name || piece || at.currentTime < rested) return
  const gain = at.createGain()
  gain.gain.value = MUSIC
  gain.connect(backdrop!)
  const mine: Piece = { name, gain }
  piece = mine
  void load(name).then((buffer) => {
    if (!buffer || piece !== mine) return
    mine.source = at.createBufferSource()
    mine.source.buffer = buffer
    mine.source.connect(gain)
    mine.source.start()
    mine.source.onended = () => {
      if (piece !== mine) return
      piece = null
      rested = at.currentTime + REST
    }
  })
}

let heard = 0
// Called with every picture; does its work a few times a second.
export function listen(levels: Record<Loop, number>, music: Music | null) {
  const now = performance.now()
  if (!context || context.state !== "running" || now - heard < 180) return
  heard = now
  for (const name of Object.keys(LOOPS) as Loop[])
    keepLooping(name, levels[name])
  keepPlaying(music)
}

// --- On and off. -------------------------------------------------------------------

function follow() {
  if (!context) return
  const on = useGameStore.getState().sound && !document.hidden
  if (on) void context.resume()
  else void context.suspend()
}

// Waits for the first press, then plays until the game is left.
export function startSound() {
  const wake = () => {
    if (!context) {
      context = new AudioContext()
      master = context.createGain()
      master.gain.value = 0.9
      master.connect(context.destination)
      backdrop = context.createGain()
      backdrop.connect(master)
    }
    follow()
  }
  const forget = useGameStore.subscribe((now, before) => {
    if (now.sound !== before.sound) follow()
    if (!now.voice && before.voice) hush()
  })
  window.addEventListener("pointerdown", wake)
  window.addEventListener("keydown", wake)
  document.addEventListener("visibilitychange", follow)
  return () => {
    forget()
    window.removeEventListener("pointerdown", wake)
    window.removeEventListener("keydown", wake)
    document.removeEventListener("visibilitychange", follow)
    void context?.close()
    context = master = backdrop = null
    piece = speaking = null
    lines.clear()
    rested = 0
    tracks.clear()
    buffers.clear()
  }
}
