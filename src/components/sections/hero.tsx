import { LanguageLink } from "@/components/site/language-link"
import { doors, hero, profile, type DoorId } from "@/content/site"
import { ui } from "@/content/ui"
import { cn } from "@/lib/utils"

type HeroProps = {
  ref: React.Ref<HTMLElement>
  words: React.Ref<HTMLDivElement>
  doorway: React.Ref<HTMLDivElement>
  painted: boolean
  // The place the door is open onto.
  lit: DoorId
  onLook: (door: DoorId) => void
  linkTo: (door: DoorId) => React.ComponentProps<"a">
  onIsland?: () => void
  missing?: string
}

// The room: who this is, and four places the one door can open onto.
export function Hero({
  ref,
  words,
  doorway,
  painted,
  lit,
  onLook,
  linkTo,
  onIsland,
  missing,
}: HeroProps) {
  return (
    <section
      ref={ref}
      id="home"
      data-tone="room"
      className="relative flex min-h-svh px-page max-md:pt-[calc(35svh+14px)] max-md:pb-10 md:items-center md:py-[7vh]"
    >
      <div
        ref={words}
        className="w-full max-w-148 max-md:flex max-md:flex-col md:max-w-[min(37rem,50vw)]"
      >
        <p className="mb-[clamp(20px,5vh,52px)] flex items-baseline gap-x-[0.9em] text-[15px] text-soft max-md:absolute max-md:top-3.5 max-md:left-5 max-md:mb-0 max-md:block">
          <span className="font-display text-[28px] leading-none text-ink max-md:block">
            {profile.name}
          </span>
          {hero.identity.join(ui.and)}
        </p>
        <h1 className="mb-[0.55em] text-[clamp(32px,9.4vw,52px)] leading-[1.16] tracking-[-0.01em] md:text-[clamp(38px,4.9vw,74px)]">
          {hero.title.map((line) => (
            <span key={line} className="block whitespace-nowrap">
              {line}
            </span>
          ))}
        </h1>
        <p className="max-w-[33em] text-base leading-[1.95] text-soft">
          {hero.intro}
        </p>
        <p className="mt-[1em] max-w-[33em] text-base leading-[1.95] max-md:order-1">
          {hero.intent}
        </p>
        <nav
          aria-label={ui.where}
          className="mt-[clamp(18px,4.5vh,46px)] flex flex-wrap gap-x-[clamp(18px,2.2vw,34px)] gap-y-1"
        >
          {doors.map((door) => (
            <a
              key={door.id}
              {...linkTo(door.id)}
              onPointerEnter={() => onLook(door.id)}
              onFocus={() => onLook(door.id)}
              className={cn(
                "font-display text-[clamp(22px,1.9vw,28px)] leading-12 text-soft transition-colors duration-300 hover:text-strong",
                door.id === lit && "text-strong"
              )}
            >
              {door.label}
            </a>
          ))}
        </nav>
        {missing && (
          <p className="mt-4 max-w-[33em] text-[15px] leading-[1.8]">
            {missing}
          </p>
        )}
        {onIsland && (
          <button
            type="button"
            onClick={onIsland}
            className="mt-2 cursor-pointer text-base leading-11 font-semibold text-soft transition-colors hover:text-strong max-md:order-2 max-md:self-start"
          >
            {ui.toIsland}
          </button>
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-1.5 flex justify-end px-page md:top-2.5">
        <LanguageLink className="pointer-events-auto text-[15px] leading-11 text-soft transition-colors hover:text-strong" />
      </div>
      {/* The painted door takes its place and size from this box. */}
      <div
        ref={doorway}
        aria-hidden
        data-tone={painted ? undefined : lit}
        className={cn(
          "absolute max-md:top-[9svh] max-md:left-[calc(50%-8svh)] max-md:h-[23svh] max-md:w-[16svh] md:top-[13vh] md:right-[max(13vw,120px)] md:h-[66vh] md:w-[min(23vw,44vh)]",
          !painted && "bg-(image:--view)"
        )}
      />
    </section>
  )
}
