import { AnimatePresence, motion } from "motion/react"
import { lazy, Suspense, useEffect, useState } from "react"

import { FallbackBoundary } from "@/components/site/fallback-boundary"
import { LanguageLink } from "@/components/site/language-link"
import { doorAt, doors, hero, profile } from "@/content/site"
import { tally } from "@/content/tally"
import { ui } from "@/content/ui"
import { count } from "@/lib/tally"
import { useWorldStore } from "@/stores/world-store"

import { Cover } from "./cover"
import { DialFace } from "./dial-face"
import { PlacePanel } from "./place-panel"

// Both bring in three.js. The words don't wait for it.
const WorldScene = lazy(() => import("@/components/world/world-scene"))
const Loading = lazy(() =>
  import("./loading").then((m) => ({ default: m.Loading }))
)

const ease = [0.2, 0.8, 0.2, 1] as const
const wide = () => matchMedia("(min-width: 768px)").matches

// The castle on its island, to walk around and open doors in.
export function ExploreView() {
  const intro = useWorldStore((state) => state.intro)
  const focus = useWorldStore((state) => state.focus)
  const giveUp = useWorldStore((state) => state.giveUp)
  useAddress()
  // The door that opens with the download stands in what the words leave free.
  const beside = intro
    ? "max-md:pb-[72svh] md:pl-[min(33rem,42vw)]"
    : focus && "max-md:pb-[66svh] md:pr-[min(47rem,54vw)]"
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#d4e9f3]">
      {/* Without the island there is still the page with every word. */}
      <FallbackBoundary onError={giveUp}>
        <Suspense fallback={null}>
          <WorldScene />
        </Suspense>
      </FallbackBoundary>
      <div className="pointer-events-none absolute inset-0 z-30">
        <Suspense fallback={<Cover className={beside || undefined} />}>
          <Loading className={beside || undefined} />
        </Suspense>
      </div>
      <TopBar />
      <AnimatePresence>{intro && <IntroCard key="intro" />}</AnimatePresence>
      {!intro && !focus && <Hint />}
      <WorldDial />
      <PlacePanel />
    </div>
  )
}

// The open door is in the address, so that it can be passed on.
function useAddress() {
  const focus = useWorldStore((state) => state.focus)
  const setFocus = useWorldStore((state) => state.setFocus)
  useEffect(() => {
    const target = doors.find(({ id }) => id === focus)?.target
    if (focus) count(tally.door[focus])
    const hash = target ? `#${target}` : ""
    if (location.hash !== hash)
      history.replaceState(null, "", location.pathname + location.search + hash)
  }, [focus])
  useEffect(() => {
    const follow = () => setFocus(doorAt(location.hash)?.id ?? null)
    window.addEventListener("hashchange", follow)
    return () => window.removeEventListener("hashchange", follow)
  }, [setFocus])
}

function TopBar() {
  const intro = useWorldStore((state) => state.intro)
  const focus = useWorldStore((state) => state.focus)
  const setMode = useWorldStore((state) => state.setMode)
  const setFocus = useWorldStore((state) => state.setFocus)
  const startGame = useWorldStore((state) => state.startGame)
  const plaque =
    "pointer-events-auto cursor-pointer rounded-[3px] bg-ground px-4 leading-11 transition-colors hover:text-strong"
  return (
    <header
      data-tone="room"
      className="pointer-events-none absolute inset-x-0 top-0 z-31 flex items-start justify-between gap-3 p-4 text-[15px] md:p-5"
    >
      {!intro && (
        <button
          type="button"
          onClick={() => {
            setFocus(null)
            useWorldStore.setState({ intro: true })
          }}
          className={plaque}
        >
          <span className="font-display text-xl">{profile.name}</span>
          <span className="ml-3 text-soft max-sm:hidden">
            {hero.identity[0]}
          </span>
        </button>
      )}
      {/* On wide screens the page behind an open door lies over these. */}
      <div
        className="ml-auto flex gap-3 data-[covered=true]:md:invisible"
        data-covered={focus !== null}
      >
        <LanguageLink className={plaque} />
        {!intro && (
          <button type="button" onClick={startGame} className={plaque}>
            {ui.start}
          </button>
        )}
        <button
          type="button"
          onClick={() => setMode("read")}
          className={plaque}
        >
          {ui.read}
        </button>
      </div>
    </header>
  )
}

// The opening page beside the island: who this is, and where to go.
function IntroCard() {
  const dismissIntro = useWorldStore((state) => state.dismissIntro)
  const startGame = useWorldStore((state) => state.startGame)
  const setFocus = useWorldStore((state) => state.setFocus)
  const setMode = useWorldStore((state) => state.setMode)
  const shut = wide() ? "inset(0% 100% 0% 0%)" : "inset(100% 0% 0% 0%)"
  return (
    <motion.section
      data-tone="room"
      data-cover
      aria-labelledby="intro-title"
      className="absolute inset-x-0 bottom-0 z-32 max-h-[72svh] overflow-y-auto bg-ground p-5 pb-7 md:inset-y-0 md:right-auto md:flex md:max-h-none md:w-[min(33rem,42vw)] md:flex-col md:justify-center-safe md:px-[clamp(28px,3.4vw,52px)] md:pt-16 md:pb-8 md:[@media(max-height:680px)]:pt-14 md:[@media(max-height:680px)]:pb-4"
      initial={{ clipPath: shut }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: shut }}
      transition={{ duration: 0.8, ease }}
    >
      <button
        type="button"
        onClick={dismissIntro}
        className="cursor-pointer text-[15px] leading-11 text-soft transition-colors hover:text-strong max-md:float-right max-md:-mt-2.5 md:absolute md:top-5 md:right-[clamp(20px,2.4vw,36px)]"
      >
        {ui.fold}
      </button>
      <p className="flex flex-wrap items-baseline gap-x-[0.9em] text-[15px] text-soft">
        <span className="font-display text-[28px] leading-none text-ink">
          {profile.name}
        </span>
        {hero.identity.join(ui.and)}
      </p>
      <h1
        id="intro-title"
        className="mt-5 mb-[0.6em] text-[clamp(30px,8.4vw,42px)] leading-[1.18] tracking-[-0.01em] md:mt-[5vh] md:text-[clamp(32px,3.3vw,50px)]"
      >
        {hero.title.map((line) => (
          <span key={line} className="block whitespace-nowrap">
            {line}
          </span>
        ))}
      </h1>
      <p className="text-[15px] leading-[1.8] text-soft md:text-base md:leading-[1.9] md:[@media(max-height:680px)]:text-[15px] md:[@media(max-height:680px)]:leading-[1.7]">
        {hero.intro}
      </p>
      <p className="mt-[0.8em] text-[15px] leading-[1.8] md:text-base md:leading-[1.9] md:[@media(max-height:680px)]:text-[15px] md:[@media(max-height:680px)]:leading-[1.7]">
        {hero.intent}
      </p>
      <nav
        aria-label={ui.where}
        className="mt-2 flex flex-wrap gap-x-5 md:mt-[4vh] md:[@media(max-height:680px)]:mt-2 md:[@media(max-height:680px)]:gap-x-4"
      >
        {doors.map((door) => (
          <button
            key={door.id}
            type="button"
            onClick={() => setFocus(door.id)}
            className="cursor-pointer font-display text-[22px] leading-11 transition-colors hover:text-strong md:leading-12 md:[@media(max-height:680px)]:text-[19px]"
          >
            {door.label}
          </button>
        ))}
      </nav>
      <div className="mt-2 flex flex-wrap items-center gap-x-7 gap-y-2 md:mt-[3vh] md:[@media(max-height:680px)]:mt-1">
        <button
          type="button"
          onClick={startGame}
          className="cursor-pointer rounded-[3px] bg-strong px-5.5 text-base leading-12 font-semibold text-on-strong transition-[filter] hover:brightness-110"
        >
          {ui.start}
        </button>
        <button
          type="button"
          onClick={() => setMode("read")}
          className="cursor-pointer text-base leading-12 font-semibold text-strong"
        >
          {ui.readAll}
        </button>
        <a
          href={`mailto:${profile.email}`}
          className="text-base leading-12 text-soft transition-colors hover:text-strong"
        >
          {profile.email}
        </a>
      </div>
    </motion.section>
  )
}

function Hint() {
  const [shown, setShown] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setShown(false), 9000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <AnimatePresence>
      {shown && (
        <motion.p
          data-tone="room"
          className="pointer-events-none absolute inset-x-0 top-20 z-20 mx-auto w-fit rounded-[3px] bg-ground px-4 py-1.5 text-center text-sm md:top-auto md:bottom-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ delay: 0.6 }}
        >
          {ui.hint}
        </motion.p>
      )}
    </AnimatePresence>
  )
}

function WorldDial() {
  const focus = useWorldStore((state) => state.focus)
  const intro = useWorldStore((state) => state.intro)
  const setFocus = useWorldStore((state) => state.setFocus)
  return (
    <nav
      aria-label={ui.castleDoor}
      className="absolute right-3 bottom-3 z-30 data-[hidden=true]:hidden md:right-auto md:bottom-6 md:left-6"
      // The opening page and an open door have the same links in words.
      data-hidden={focus !== null || intro}
    >
      <DialFace
        active={focus}
        className="size-20 md:size-28"
        link={(door) => ({
          href: `#${door.target}`,
          "aria-label": ui.door(door.name, door.label),
          onClick: (event) => {
            event.preventDefault()
            setFocus(focus === door.id ? null : door.id)
          },
        })}
        hint={(door) => door.label}
      />
    </nav>
  )
}
