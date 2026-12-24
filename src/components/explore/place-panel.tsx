import { XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useRef } from "react"

import { DirectContact } from "@/components/sections/contact"
import { DoorPage } from "@/components/sections/door-page"
import { LanguageLink } from "@/components/site/language-link"
import { doors, type Door } from "@/content/site"
import { ui } from "@/content/ui"
import { useWorldStore } from "@/stores/world-store"

const open = "inset(0% 0% 0% 0%)"

// The page behind a door, on the same ground as in the reading page. It opens
// like a door beside the island on wide screens and from the bottom on
// phones, leaving the place itself in view.
export function PlacePanel() {
  const focus = useWorldStore((state) => state.focus)
  const door = doors.find((candidate) => candidate.id === focus)
  return <AnimatePresence>{door && <Panel door={door} />}</AnimatePresence>
}

function Panel({ door }: { door: Door }) {
  const setFocus = useWorldStore((state) => state.setFocus)
  const shut = matchMedia("(min-width: 768px)").matches
    ? "inset(0% 0% 0% 100%)"
    : "inset(100% 0% 0% 0%)"

  // The keyboard comes along, and goes back to where it was afterwards.
  const shutter = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    return () => {
      // The names on the island need a moment to come back.
      setTimeout(() => {
        if (document.activeElement === document.body)
          before?.focus({ preventScroll: true })
      }, 300)
    }
  }, [])
  useEffect(() => shutter.current?.focus({ preventScroll: true }), [door.id])

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      // Escape closes the material viewer first when that is open on top.
      if (document.querySelector("[data-material-viewer]")) return
      if (event.key === "Escape") setFocus(null)
    }
    // Capture, to look before the viewer has closed itself.
    window.addEventListener("keydown", close, true)
    return () => window.removeEventListener("keydown", close, true)
  }, [setFocus])

  return (
    <motion.aside
      data-tone={door.id}
      data-cover
      role="dialog"
      aria-label={door.title}
      className="fixed inset-x-0 top-[34svh] bottom-0 z-40 bg-ground transition-colors duration-500 [--gutter:clamp(20px,3.4vw,52px)] md:top-0 md:left-auto md:w-[min(47rem,54vw)]"
      initial={{ clipPath: shut }}
      animate={{ clipPath: open }}
      exit={{ clipPath: shut }}
      transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {/* A new door starts at the top of its page. */}
      <div key={door.id} className="h-full overflow-y-auto overscroll-contain">
        <div className="sticky top-0 z-10 flex items-center justify-between bg-ground px-page pt-4 pb-2 md:pt-5.5">
          <h2 className="text-[clamp(32px,3.6vw,50px)] leading-[1.1]">
            {door.title}
          </h2>
          <button
            ref={shutter}
            type="button"
            onClick={() => setFocus(null)}
            aria-label={ui.shutDoor}
            className="-mr-3 grid size-12 cursor-pointer place-items-center hover:text-strong"
          >
            <XIcon strokeWidth={1.6} />
          </button>
        </div>
        <nav
          aria-label={ui.otherDoors}
          className="flex flex-wrap gap-x-5 px-page pb-8 text-[15px] leading-11 text-soft"
        >
          {doors.map((other) => (
            <button
              key={other.id}
              type="button"
              aria-current={other.id === door.id ? "true" : undefined}
              onClick={() => setFocus(other.id)}
              className="cursor-pointer transition-colors hover:text-ink aria-[current]:font-semibold aria-[current]:text-ink"
            >
              {other.label}
            </button>
          ))}
          <LanguageLink className="ml-auto transition-colors hover:text-ink" />
        </nav>
        <div className="px-page pb-22">
          {door.id === "night" && (
            <div className="-mt-4 mb-10">
              <DirectContact />
            </div>
          )}
          <DoorPage door={door.id} />
        </div>
      </div>
    </motion.aside>
  )
}
