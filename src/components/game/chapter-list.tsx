import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { XIcon } from "lucide-react"
import { useRef, useState } from "react"

import {
  Dialog,
  DialogClose,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog"
import { chapters, picker, unkept } from "@/content/story"
import { game, reached, useGameStore } from "@/stores/game-store"

import { startAt, startOver } from "./chapters"

// Every chapter can be started from here, played before or not.
export function ChapterList() {
  const open = useGameStore((state) => state.picking)
  const popup = useRef<HTMLDivElement>(null)
  return (
    <Dialog open={open} onOpenChange={(picking) => game.set({ picking })}>
      <DialogPortal>
        <DialogPrimitive.Popup
          ref={popup}
          initialFocus={popup}
          data-tone="room"
          className="fixed inset-y-0 right-0 z-50 flex w-[min(100%,460px)] flex-col overflow-y-auto bg-ground px-[clamp(20px,3vw,48px)] pt-6 pb-8 transition-[clip-path] duration-500 ease-door outline-none [clip-path:inset(0)] data-ending-style:[clip-path:inset(0_0_0_100%)] data-starting-style:[clip-path:inset(0_0_0_100%)]"
        >
          <List />
          <DialogClose
            aria-label={picker.close}
            className="absolute top-3.5 right-4 grid size-12 cursor-pointer place-items-center hover:text-strong"
          >
            <XIcon strokeWidth={1.6} />
          </DialogClose>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  )
}

function List() {
  const step = useGameStore((state) => state.step)
  const seen = useGameStore((state) => state.seen)
  const kept = useGameStore((state) => state.kept)
  // What has been clicked once. The second click means it.
  const [sure, setSure] = useState<string | null>(null)
  const now = chapters.findLast((chapter) => reached(chapter.from, step))
  return (
    <>
      <DialogTitle className="font-display text-[30px] leading-[1.3] font-normal">
        {picker.title}
      </DialogTitle>
      <div className="max-w-[25em] text-[15px] leading-[1.8] text-soft">
        {kept ? (
          <>
            <p>{picker.lost}</p>
            <p>{picker.kept}</p>
          </>
        ) : (
          <p>{unkept}</p>
        )}
      </div>
      <ul className="mt-7">
        {chapters.map((chapter) => (
          <li key={chapter.id}>
            <button
              type="button"
              aria-current={chapter === now}
              onClick={() =>
                sure === chapter.id
                  ? startAt(chapter.from)
                  : setSure(chapter.id)
              }
              // Starting there means loading the page again.
              disabled={!kept}
              className="group w-full cursor-pointer py-2.5 text-left hover:text-strong disabled:pointer-events-none aria-[current=true]:text-strong"
            >
              <span className="block font-display text-[24px] leading-[1.4]">
                {chapter.name}
              </span>
              <span
                aria-live="polite"
                className={
                  sure === chapter.id
                    ? "text-[15px] text-strong"
                    : "text-[15px] text-soft"
                }
              >
                {sure === chapter.id
                  ? picker.sure
                  : chapter === now
                    ? picker.now
                    : seen.includes(chapter.from)
                      ? picker.been
                      : picker.new}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => (sure === "all" ? startOver() : setSure("all"))}
        className="mt-auto cursor-pointer self-start pt-6 text-[15px] leading-9 hover:text-strong"
      >
        {sure === "all" ? picker.againSure : picker.again}
      </button>
    </>
  )
}
