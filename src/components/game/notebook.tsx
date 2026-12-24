import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { XIcon } from "lucide-react"
import { type ReactNode, useRef, useState } from "react"

import { About } from "@/components/sections/about"
import { Contact } from "@/components/sections/contact"
import { Explorations } from "@/components/sections/explorations"
import { Project } from "@/components/sections/featured-projects"
import { Timeline } from "@/components/sections/timeline"
import {
  Dialog,
  DialogClose,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog"
import { featuredProjects } from "@/content/site"
import { book, type Chapter, chapters, type Step, title } from "@/content/story"
import { logPages, pageWords } from "@/content/story-later"
import { game, reached, useGameStore } from "@/stores/game-store"

const project = (id: string) => (
  <Project project={featuredProjects.find((p) => p.id === id)!} unfolded />
)

// The right-hand page: the site's own words, on the ground of their own place.
const real: Record<Chapter["real"], { tone: string; page: ReactNode }> = {
  about: { tone: "hearth", page: <About /> },
  nomacook: { tone: "harbor", page: project("nomacook") },
  companion: { tone: "harbor", page: project("companion") },
  growth: {
    tone: "meadow",
    page: (
      <div className="flex flex-col gap-27">
        {project("hashtagswall")}
        <Explorations />
      </div>
    ),
  },
  road: { tone: "night", page: <Timeline /> },
  contact: {
    tone: "night",
    page: (
      <div className="[&>div]:mt-0">
        <Contact />
      </div>
    ),
  },
}

// Two pages side by side: what happened in the game, and what 艾伦 really did.
// Everything on the right can be read from the start.
export function Notebook() {
  const open = useGameStore((state) => state.book)
  const popup = useRef<HTMLDivElement>(null)
  return (
    <Dialog
      open={open}
      onOpenChange={(book) => game.set({ book, bookAt: null })}
    >
      <DialogPortal>
        <DialogPrimitive.Popup
          ref={popup}
          initialFocus={popup}
          data-tone="room"
          className="fixed inset-0 z-50 grid bg-ground transition-[clip-path] duration-500 ease-door outline-none [clip-path:inset(0)] data-ending-style:[clip-path:inset(0_49.8%)] data-starting-style:[clip-path:inset(0_49.8%)] max-md:overflow-y-auto md:grid-cols-[minmax(300px,2fr)_minmax(0,5fr)]"
        >
          <Pages />
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  )
}

function Pages() {
  const step = useGameStore((state) => state.step)
  // Open at the chapter the story has got to, unless something else is asked
  // for.
  const [id, setId] = useState(
    () =>
      game.get().bookAt ??
      [...chapters]
        .reverse()
        .find((c) => reached(Object.keys(c.notes)[0] as Step, step))?.id ??
      chapters[0].id
  )
  const chapter = chapters.find((c) => c.id === id)!
  const { tone, page } = real[chapter.real]
  return (
    <>
      <div className="flex flex-col px-[clamp(20px,2.6vw,48px)] pt-6 pb-8 md:overflow-y-auto">
        <DialogTitle className="font-display text-[30px] leading-[1.3] font-normal">
          {title}
        </DialogTitle>
        <nav aria-label={book.open} className="mt-5">
          <ul>
            {chapters.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={c.id === id}
                  onClick={() => setId(c.id)}
                  className="cursor-pointer py-1 text-left leading-[1.8] text-soft transition-colors hover:text-ink aria-[current=true]:font-semibold aria-[current=true]:text-strong"
                >
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <h2 className="mt-10 mb-3 text-[24px] leading-[1.4]">{book.left}</h2>
        <Story chapter={chapter} step={step} />
        <Log />
        <Again />
      </div>
      <div
        key={id}
        data-tone={tone}
        className="bg-ground px-[clamp(20px,4.5vw,84px)] pt-6 pb-24 md:overflow-y-auto"
      >
        <h2 className="mb-[1.4em] text-[24px] leading-[1.4] text-soft">
          {book.right}
        </h2>
        <div className="@container/page">{page}</div>
      </div>
      <DialogClose
        aria-label={book.close}
        data-tone={tone}
        className="fixed top-3.5 right-4 grid size-12 cursor-pointer place-items-center bg-ground hover:text-strong"
      >
        <XIcon strokeWidth={1.6} />
      </DialogClose>
    </>
  )
}

function Story({ chapter, step }: { chapter: Chapter; step: Step }) {
  const notes = Object.entries(chapter.notes).filter(([at]) =>
    reached(at as Step, step)
  )
  if (!notes.length) return <p className="text-soft">{book.later}</p>
  return notes.map(([at, note]) => (
    <p key={at} className="max-w-[24em] not-first-of-type:mt-[0.8em]">
      {note}
    </p>
  ))
}

// The old builder's log, as far as its pages have turned up.
function Log() {
  const pages = useGameStore((state) => state.pages)
  if (!pages.length) return null
  return (
    <>
      <h2 className="mt-10 mb-3 text-[24px] leading-[1.4]">
        {pageWords.title}
        <span className="ml-[0.6em] text-[15px] text-soft">
          {pages.length} / {logPages.length}
        </span>
      </h2>
      <ol>
        {pages.map((i) => (
          <li key={i} className="mt-[0.5em] flex max-w-[25em] gap-[0.8em]">
            <span className="min-w-[1.4em] text-soft">{i + 1}</span>
            {logPages[i]}
          </li>
        ))}
      </ol>
    </>
  )
}

function Again() {
  const [sure, setSure] = useState(false)
  return (
    <button
      type="button"
      onBlur={() => setSure(false)}
      onClick={() => {
        if (!sure) return setSure(true)
        game.restart()
        location.reload()
      }}
      className="mt-auto cursor-pointer self-start pt-12 text-[15px] text-soft hover:text-ink"
    >
      {sure ? book.sure : book.again}
    </button>
  )
}
