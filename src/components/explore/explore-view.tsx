import { useProgress } from "@react-three/drei"
import { AnimatePresence, motion } from "motion/react"
import { lazy, Suspense, useEffect, useState } from "react"

import { titleLines } from "@/components/sections/hero"
import { FallbackBoundary } from "@/components/site/fallback-boundary"
import { doors, hero, profile } from "@/content/site"
import { useWorldStore } from "@/stores/world-store"

import { DialFace } from "./dial-face"
import { PlacePanel } from "./place-panel"

const WorldScene = lazy(() => import("@/components/world/world-scene"))

const ease = [0.2, 0.8, 0.2, 1] as const
const wide = () => matchMedia("(min-width: 768px)").matches

// The castle on its island, to walk around and open doors in.
export function ExploreView() {
  const intro = useWorldStore((state) => state.intro)
  const focus = useWorldStore((state) => state.focus)
  const setMode = useWorldStore((state) => state.setMode)
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#d4e9f3]">
      {/* Without the island there is still the page with every word. */}
      <FallbackBoundary onError={() => setMode("read")}>
        <Suspense fallback={null}>
          <WorldScene />
        </Suspense>
      </FallbackBoundary>
      <Loading />
      <TopBar />
      <AnimatePresence>{intro && <IntroCard key="intro" />}</AnimatePresence>
      {!intro && !focus && <Hint />}
      <WorldDial />
      <PlacePanel />
    </div>
  )
}

// A door that opens as far as the island has loaded.
function Loading() {
  const { active, progress } = useProgress()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!active && progress === 100) {
      const timer = setTimeout(() => setReady(true), 400)
      return () => clearTimeout(timer)
    }
  }, [active, progress])
  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          data-tone="room"
          className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-7 bg-ground"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div
            data-tone="harbor"
            className="flex h-44 w-24 justify-start overflow-hidden bg-[#14282b]"
          >
            <div
              className="h-full bg-(image:--view) transition-[width] duration-500 ease-door"
              style={{ width: `${Math.max(3, progress)}%` }}
            />
          </div>
          <p className="text-soft">城堡正在走过来，{Math.round(progress)}%</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function TopBar() {
  const intro = useWorldStore((state) => state.intro)
  const setMode = useWorldStore((state) => state.setMode)
  const setFocus = useWorldStore((state) => state.setFocus)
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
      <button
        type="button"
        onClick={() => setMode("read")}
        className={`${plaque} ml-auto`}
      >
        阅读模式
      </button>
    </header>
  )
}

// The opening page beside the island: who this is, and where to go.
function IntroCard() {
  const dismissIntro = useWorldStore((state) => state.dismissIntro)
  const setFocus = useWorldStore((state) => state.setFocus)
  const setMode = useWorldStore((state) => state.setMode)
  const shut = wide() ? "inset(0% 100% 0% 0%)" : "inset(100% 0% 0% 0%)"
  return (
    <motion.section
      data-tone="room"
      aria-labelledby="intro-title"
      className="absolute inset-x-0 bottom-0 z-32 max-h-[72svh] overflow-y-auto bg-ground p-5 pb-7 md:inset-y-0 md:right-auto md:flex md:max-h-none md:w-[min(33rem,42vw)] md:flex-col md:justify-center md:px-[clamp(28px,3.4vw,52px)] md:py-10"
      initial={{ clipPath: shut }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: shut }}
      transition={{ duration: 0.8, ease }}
    >
      <p className="flex flex-wrap items-baseline gap-x-[0.9em] text-[15px] text-soft">
        <span className="font-display text-[28px] leading-none text-ink">
          {profile.name}
        </span>
        {hero.identity.join("、")}
      </p>
      <h1
        id="intro-title"
        className="mt-5 mb-[0.6em] text-[clamp(30px,8.4vw,42px)] leading-[1.18] tracking-[-0.01em] md:mt-[5vh] md:text-[clamp(32px,3.3vw,50px)]"
      >
        {titleLines.map((line) => (
          <span key={line} className="block whitespace-nowrap">
            {line}
          </span>
        ))}
      </h1>
      <p className="text-[15px] leading-[1.8] text-soft md:text-base md:leading-[1.9]">
        {hero.intro}
      </p>
      <p className="mt-[0.8em] text-[15px] leading-[1.8] md:text-base md:leading-[1.9]">
        {hero.intent}
      </p>
      <nav
        aria-label="去哪里"
        className="mt-2 flex flex-wrap gap-x-5 md:mt-[4vh]"
      >
        {doors.map((door) => (
          <button
            key={door.id}
            type="button"
            onClick={() => setFocus(door.id)}
            className="cursor-pointer font-display text-[22px] leading-11 transition-colors hover:text-strong md:leading-12"
          >
            {door.label}
          </button>
        ))}
      </nav>
      <div className="mt-2 flex flex-wrap items-center gap-x-7 gap-y-2 md:mt-[3vh]">
        <button
          type="button"
          onClick={dismissIntro}
          className="cursor-pointer rounded-[3px] bg-strong px-5.5 text-base leading-12 font-semibold text-on-strong transition-[filter] hover:brightness-110"
        >
          在岛上走走
        </button>
        <button
          type="button"
          onClick={() => setMode("read")}
          className="cursor-pointer text-base leading-12 font-semibold text-strong"
        >
          直接阅读全文
        </button>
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
          拖动环顾，滚轮或双指缩放，点击发光的灯笼开门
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
      aria-label="城堡之门"
      className="absolute right-3 bottom-3 z-30 data-[hidden=true]:hidden md:right-auto md:bottom-6 md:left-6"
      // The opening page and an open door have the same links in words.
      data-hidden={focus !== null || intro}
    >
      <DialFace
        active={focus}
        className="size-20 md:size-28"
        link={(door) => ({
          href: `#${door.target}`,
          "aria-label": `${door.name}之门，前往${door.label}`,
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
