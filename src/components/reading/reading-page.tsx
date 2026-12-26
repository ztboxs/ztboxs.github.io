import { useEffect, useRef, useState } from "react"

import { DirectContact } from "@/components/sections/contact"
import { DoorPage } from "@/components/sections/door-page"
import { Hero } from "@/components/sections/hero"
import { doors, type DoorId } from "@/content/site"
import { tally } from "@/content/tally"
import { count } from "@/lib/tally"
import { cn } from "@/lib/utils"

import { startStage, type Stage, type Whereabouts } from "./stage"
import { TopBar } from "./top-bar"

// Every word on one scrolling page. It starts in a dark room with one door
// ajar; scrolling walks out through it, and each page is written on the light
// of the place it belongs to.
export function ReadingPage({
  onIsland,
  missing,
}: {
  onIsland?: () => void
  // Why the island isn't here, for those who could have seen it.
  missing?: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const room = useRef<HTMLElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const doorway = useRef<HTMLDivElement>(null)
  const views = useRef(new Map<DoorId, HTMLElement>())
  const stage = useRef<Stage>(null)
  const [lit, setLit] = useState<DoorId>(doors[0].id)
  const [painted, setPainted] = useState(true)
  const [at, setAt] = useState<Whereabouts>({
    door: doors[0].id,
    outside: false,
    onGround: false,
  })

  useEffect(() => {
    if (!canvas.current || !room.current || !words.current || !doorway.current)
      return
    const running = startStage(
      {
        canvas: canvas.current,
        room: room.current,
        words: words.current,
        doorway: doorway.current,
        views: doors.flatMap(({ id }) => {
          const element = views.current.get(id)
          return element ? [{ door: id, element }] : []
        }),
      },
      { onTurn: setLit, onMove: setAt, onUnpainted: () => setPainted(false) }
    )
    stage.current = running
    const linked = doors.find(({ target }) => `#${target}` === location.hash)
    if (linked) running.arriveAt(linked.id)
    return () => running.stop()
  }, [])

  // Far enough in to be reading, not only passing by the view.
  useEffect(() => {
    if (at.onGround) count(tally.door[at.door])
  }, [at.onGround, at.door])

  // Props for a link to a door's page; the plain href keeps it a real link.
  const linkTo = (id: DoorId) => {
    const door = doors.find((candidate) => candidate.id === id)!
    return {
      href: `#${door.target}`,
      onClick: (event: React.MouseEvent) => {
        event.preventDefault()
        stage.current?.walkTo(id, () => {
          history.replaceState(null, "", `#${door.target}`)
          // The keyboard and screen readers go along.
          document
            .getElementById(`${door.target}-title`)
            ?.focus({ preventScroll: true })
        })
      },
    }
  }

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden
        className={cn("fixed inset-0 -z-10 size-full", !painted && "hidden")}
      />
      <TopBar at={at} linkTo={linkTo} onIsland={onIsland} />
      <main>
        <Hero
          ref={room}
          words={words}
          doorway={doorway}
          painted={painted}
          lit={lit}
          onLook={(door) => stage.current?.turnTo(door)}
          linkTo={linkTo}
          onIsland={onIsland}
          missing={missing}
        />
        {doors.map((door, i) => (
          <section
            key={door.id}
            id={door.target}
            data-tone={door.id}
            aria-labelledby={`${door.target}-title`}
          >
            {/* A stretch of open view before the ground to read on. */}
            <div
              ref={(element) => {
                if (element) views.current.set(door.id, element)
                return () => void views.current.delete(door.id)
              }}
              className={cn(
                "relative",
                i === 0 ? "h-[178vh] md:h-[215vh]" : "h-[112vh] md:h-[175vh]",
                !painted &&
                  "bg-[linear-gradient(transparent_82%,var(--ground)),var(--view)]"
              )}
            >
              <div
                className={cn(
                  "sticky top-0 h-screen px-page pt-[max(17vh,110px)] text-(--title)",
                  i === 0 && "mt-[75vh]"
                )}
              >
                <h2
                  id={`${door.target}-title`}
                  tabIndex={-1}
                  className="text-[clamp(54px,9.5vw,148px)] leading-[1.05] tracking-[-0.02em] text-balance outline-none"
                >
                  {door.title}
                </h2>
                {/* Those who only came to write needn't read on. */}
                {door.id === "night" && (
                  <div className="mt-6">
                    <DirectContact />
                  </div>
                )}
              </div>
            </div>
            {/* Taller than the screen, so only one view shows at a time. */}
            <div className="min-h-[106vh] bg-ground px-page pt-[7vh] pb-[22vh] in-data-[tone=hearth]:bg-[radial-gradient(120vw_70vh_at_50%_100%,#6b2a18,#43201a_42%,transparent_78%)]">
              <DoorPage door={door.id} />
            </div>
          </section>
        ))}
      </main>
    </>
  )
}
