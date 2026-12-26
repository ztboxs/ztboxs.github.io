import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { PlayIcon, XIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  Dialog,
  DialogClose,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { Media, Visit } from "@/content/site"
import { tally } from "@/content/tally"
import { ui } from "@/content/ui"
import { count } from "@/lib/tally"

const words = ui.material
const strong =
  "cursor-pointer rounded-[3px] bg-strong px-5.5 text-base leading-12 font-semibold text-on-strong transition-[filter] hover:brightness-115"

export function VisitLink({ visit }: { visit: Visit }) {
  return (
    <a href={visit.href} target="_blank" rel="noreferrer" className={strong}>
      {visit.label}
    </a>
  )
}

// What there is to see of a piece of work, in a dark room of its own: one
// picture, or one film with its chapters.
export function MaterialViewer({
  id,
  name,
  media,
}: {
  id: string
  name: string
  media: Media
}) {
  const [large, setLarge] = useState(false)
  return (
    <Dialog
      onOpenChange={(open, details) => {
        // Closing an enlarged picture leads back to the room first.
        if (!open && large) details.cancel()
        setLarge(false)
        if (open) count(tally.open(id))
      }}
    >
      <DialogTrigger className={strong}>
        {media.open}
        {media.film && (
          <span className="ml-[0.6em] text-sm font-normal opacity-85">
            {media.film.length}
          </span>
        )}
      </DialogTrigger>
      <DialogPortal>
        <DialogPrimitive.Popup
          data-tone="room"
          data-material-viewer
          className="fixed inset-0 z-50 grid overflow-y-auto bg-[#152a2e] transition-[clip-path] duration-500 ease-door outline-none [clip-path:inset(0)] data-ending-style:[clip-path:inset(0_49.8%)] data-starting-style:[clip-path:inset(0_49.8%)] max-md:grid-rows-[auto_1fr] md:grid-cols-[minmax(0,1fr)_minmax(270px,25vw)]"
        >
          {media.film ? (
            <Film id={id} name={name} media={media} film={media.film} />
          ) : (
            <>
              <Stage>
                <Picture media={media} large={large} setLarge={setLarge} />
              </Stage>
              <Words name={name} media={media} />
            </>
          )}
          <DialogClose
            aria-label={large ? words.shrink : words.close}
            className="fixed top-3.5 right-4 z-20 grid size-12 cursor-pointer place-items-center rounded-full bg-[#152a2e]/70 hover:text-strong"
          >
            <XIcon strokeWidth={1.6} />
          </DialogClose>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  )
}

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid place-items-center bg-ground p-[clamp(20px,4vw,60px)] max-md:px-0 max-md:pt-18 max-md:pb-0">
      {children}
    </div>
  )
}

function Words({
  name,
  media,
  children,
}: {
  name: string
  media: Media
  children?: React.ReactNode
}) {
  return (
    <div className="px-[clamp(20px,2.4vw,40px)] pt-6.5 pb-10 md:pt-[clamp(64px,11vh,110px)]">
      <DialogTitle className="font-display text-[32px] leading-[1.2] font-normal">
        {name}
      </DialogTitle>
      <p className="mt-[0.7em] font-semibold">{media.label}</p>
      {media.note.map((line) => (
        <p key={line} className="mt-[0.6em] text-[15px] leading-[1.75]">
          {line}
        </p>
      ))}
      {children}
    </div>
  )
}

function Picture({
  media: { picture, alt },
  large,
  setLarge,
}: {
  media: Media
  large: boolean
  setLarge: (large: boolean) => void
}) {
  const room = useRef<HTMLDivElement>(null)
  // The spot that was clicked comes to the middle of the screen.
  const enlarge = (event: React.MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const byKey = event.detail === 0
    const x = byKey ? 0 : (event.clientX - box.left) / box.width
    const y = byKey ? 0 : (event.clientY - box.top) / box.height
    setLarge(true)
    requestAnimationFrame(() => {
      const view = room.current
      view?.scrollTo(
        x * view.scrollWidth - view.clientWidth / 2,
        y * view.scrollHeight - view.clientHeight / 2
      )
      view?.focus()
    })
  }
  return (
    <>
      <button
        type="button"
        aria-label={`${words.enlarge}${ui.comma}${alt}`}
        onClick={enlarge}
        className="cursor-zoom-in"
      >
        <img {...picture} alt="" className="h-auto max-h-[80dvh] w-auto" />
      </button>
      {large && (
        <div
          ref={room}
          tabIndex={0}
          role="region"
          aria-label={alt}
          onClick={() => setLarge(false)}
          className="fixed inset-0 z-10 cursor-zoom-out overflow-auto bg-[#152a2e] outline-none"
        >
          <img
            {...picture}
            alt={alt}
            className="mx-auto max-w-none"
            style={{ width: picture.width }}
          />
        </div>
      )}
    </>
  )
}

type Film = NonNullable<Media["film"]>

const player = "https://www.youtube-nocookie.com"
const clock = (at: number) =>
  [at / 60, at % 60]
    .map((part) => String(Math.floor(part)).padStart(2, "0"))
    .join(":")
const chapterAt = ({ chapters = [] }: Film, time: number) =>
  chapters.filter(({ at }) => at <= time).length - 1

// The film stays on YouTube, and nothing of it is fetched before the cover or
// a chapter is clicked. Its player is spoken to by messages, so that a chapter
// can be reached without loading it again.
function Film({
  id,
  name,
  media,
  film,
}: {
  id: string
  name: string
  media: Media
  film: Film
}) {
  const [from, setFrom] = useState<number>()
  const [chapter, setChapter] = useState(-1)
  const screen = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const ready = useRef(false)

  const send = (message: object) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify(message), player)

  useEffect(() => {
    const hear = ({ origin, source, data }: MessageEvent) => {
      if (origin !== player || source !== frame.current?.contentWindow) return
      if (typeof data !== "string") return
      ready.current = true
      const time = JSON.parse(data).info?.currentTime
      if (typeof time === "number") setChapter(chapterAt(film, time))
    }
    window.addEventListener("message", hear)
    return () => window.removeEventListener("message", hear)
  }, [film])

  const play = (at: number) => {
    count(tally.play(id))
    if (ready.current) {
      send({ event: "command", func: "seekTo", args: [at, true] })
      send({ event: "command", func: "playVideo", args: [] })
    } else setFrom(at)
    setChapter(chapterAt(film, at))
    screen.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }

  const address = new URLSearchParams({
    autoplay: "1",
    enablejsapi: "1",
    hl: ui.lang,
    origin: location.origin,
    playsinline: "1",
    rel: "0",
    start: String(from),
  })
  return (
    <>
      <Stage>
        <div
          ref={screen}
          className="relative aspect-square w-full max-w-[min(100%,80dvh)] scroll-mt-18 bg-[#121417]"
        >
          {from === undefined ? (
            <button
              type="button"
              aria-label={words.play(name, film.length)}
              onClick={() => play(0)}
              className="group absolute inset-0 cursor-pointer"
            >
              <img {...media.picture} alt={media.alt} className="size-full" />
              <span className="absolute inset-0 m-auto grid size-20 place-items-center rounded-full bg-strong text-on-strong transition-[filter] group-hover:brightness-115">
                <PlayIcon className="ml-1 size-8 fill-current" />
              </span>
            </button>
          ) : (
            <iframe
              ref={frame}
              src={`${player}/embed/${film.youtube}?${address}`}
              title={`${name}${ui.comma}${media.label}`}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() =>
                send({ event: "listening", id: 1, channel: "widget" })
              }
              className="absolute inset-0 size-full"
            />
          )}
        </div>
      </Stage>
      <Words name={name} media={media}>
        {film.chapters && (
          <ol aria-label={words.chapters} className="mt-[1.4em]">
            {film.chapters.map(({ at, label }, i) => (
              <li key={at}>
                <button
                  type="button"
                  aria-current={i === chapter}
                  onClick={() => play(at)}
                  className="grid w-full cursor-pointer grid-cols-[3.4em_1fr] py-2 text-left text-[15px] leading-[1.6] text-soft transition-colors hover:text-ink aria-[current=true]:font-semibold aria-[current=true]:text-ink"
                >
                  <span className="tabular-nums">{clock(at)}</span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-[1.6em] text-sm leading-[1.7] text-soft">
          {words.blocked}
          <a
            href={`https://youtu.be/${film.youtube}`}
            target="_blank"
            rel="noreferrer"
            className="block py-1.5 font-semibold text-strong hover:brightness-115"
          >
            {words.elsewhere}
          </a>
        </p>
      </Words>
    </>
  )
}
