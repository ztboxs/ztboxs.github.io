import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { XIcon } from "lucide-react"
import { useRef, useState } from "react"

import {
  Dialog,
  DialogClose,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { Media } from "@/content/site"
import { ui } from "@/content/ui"
import { cn } from "@/lib/utils"

const words = ui.material
const plainLabel = (media: Media) => media.label.replace(words.prefix, "")

// The real screenshots and recordings of a piece of work, one at a time in a
// dark room of their own. Whatever isn't there yet says so.
export function MaterialViewer({
  name,
  media,
}: {
  name: string
  media: Media[]
}) {
  const [index, setIndex] = useState(0)
  const shelf = useRef<HTMLUListElement>(null)
  const ready = media.filter((item) => item.src).length

  const step = (event: React.KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ]
    // Arrow keys belong to the player while a video has the focus.
    if (!by || event.target instanceof HTMLVideoElement) return
    event.preventDefault()
    const next = (index + by + media.length) % media.length
    setIndex(next)
    shelf.current?.querySelectorAll("button")[next]?.focus()
  }

  return (
    <Dialog onOpenChange={(open) => open && setIndex(0)}>
      {/* The strong button is kept for when there is something to see. */}
      <DialogTrigger
        className={cn(
          "cursor-pointer text-base leading-12 font-semibold",
          ready
            ? "rounded-[3px] bg-strong px-5.5 text-on-strong transition-[filter] hover:brightness-115"
            : "text-soft transition-colors hover:text-strong"
        )}
      >
        {words.open}
        <span className="ml-[0.6em] text-sm font-normal opacity-85">
          {ready ? words.ready(ready) : words.pending}
        </span>
      </DialogTrigger>
      <DialogPortal>
        <DialogPrimitive.Popup
          data-tone="room"
          data-material-viewer
          onKeyDown={step}
          className="fixed inset-0 z-50 grid overflow-y-auto bg-[#152a2e] transition-[clip-path] duration-500 ease-door outline-none [clip-path:inset(0)] data-ending-style:[clip-path:inset(0_49.8%)] data-starting-style:[clip-path:inset(0_49.8%)] max-md:grid-rows-[minmax(46dvh,auto)_auto] md:grid-cols-[minmax(0,1fr)_minmax(250px,23vw)]"
        >
          <div className="grid place-items-center bg-ground p-[clamp(20px,4vw,60px)] max-md:pt-18">
            <Exhibit key={index} name={name} media={media[index]} />
          </div>
          <div className="px-[clamp(20px,2.4vw,40px)] pt-6.5 pb-10 md:pt-[clamp(64px,11vh,110px)]">
            <DialogTitle className="mb-[0.8em] font-display text-[32px] leading-[1.2] font-normal">
              {name}
            </DialogTitle>
            <ul ref={shelf}>
              {media.map((item, i) => (
                <li key={item.label}>
                  <button
                    type="button"
                    aria-current={i === index}
                    onClick={() => setIndex(i)}
                    className="block w-full cursor-pointer py-2.75 text-left leading-[1.6] text-soft transition-colors hover:text-ink aria-[current=true]:font-semibold aria-[current=true]:text-ink"
                  >
                    {plainLabel(item)}
                    <span className="block text-[13px] font-normal opacity-85">
                      {words.kinds[item.kind]}
                      {!item.src && ui.comma + words.pending}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <DialogClose
            aria-label={words.close}
            className="fixed top-3.5 right-4 grid size-12 cursor-pointer place-items-center hover:text-strong"
          >
            <XIcon strokeWidth={1.6} />
          </DialogClose>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  )
}

function Exhibit({ name, media }: { name: string; media: Media }) {
  const label = plainLabel(media)
  if (!media.src)
    return (
      <div className="w-full max-w-[27em]">
        <p className="mb-[0.6em] font-display text-[clamp(28px,3.4vw,46px)] leading-[1.3]">
          {words.absent(label)}
        </p>
        <p className="text-soft">
          {words.missing(name, media.kind === "video", media.note)}
        </p>
      </div>
    )
  const fit =
    "block max-h-[80dvh] max-w-full shadow-[0_30px_80px_rgb(0_0_0/0.45)]"
  return (
    <figure>
      {media.kind === "video" ? (
        <video
          src={media.src}
          poster={media.poster}
          controls
          preload="metadata"
          className={fit}
        />
      ) : (
        <img src={media.src} alt={media.alt ?? label} className={fit} />
      )}
      <figcaption className="mt-3.5 text-sm text-soft">
        {words.caption(label, media.note)}
      </figcaption>
    </figure>
  )
}
