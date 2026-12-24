import { LanguageLink } from "@/components/site/language-link"
import { doors, profile, type DoorId } from "@/content/site"
import { ui } from "@/content/ui"
import { cn } from "@/lib/utils"

import type { Whereabouts } from "./stage"

// Shows once the visitor has stepped out of the room, in the ink of whatever
// place it is over.
export function TopBar({
  at,
  linkTo,
  onIsland,
}: {
  at: Whereabouts
  linkTo: (door: DoorId) => React.ComponentProps<"a">
  onIsland?: () => void
}) {
  return (
    <header
      data-tone={at.door}
      inert={!at.outside}
      className={cn(
        "fixed inset-x-0 top-0 z-20 flex items-center justify-between px-page py-2.5 transition-opacity duration-400",
        "before:absolute before:inset-x-0 before:top-0 before:-bottom-4.5 before:-z-10 before:bg-linear-to-b before:from-ground before:from-55% before:to-transparent before:transition-opacity before:duration-400",
        !at.outside && "opacity-0",
        !at.onGround && "before:opacity-0"
      )}
    >
      <button
        type="button"
        onClick={() => scrollTo({ top: 0, behavior: "instant" })}
        aria-label={ui.toTop}
        className="cursor-pointer font-display text-[26px] leading-11 max-md:hidden"
      >
        {profile.name}
      </button>
      <nav
        aria-label={ui.sections}
        className="flex gap-x-[clamp(14px,2.4vw,34px)] text-[15px] leading-11 max-md:w-full max-md:justify-between"
      >
        {doors.map((door) => (
          <a
            key={door.id}
            {...linkTo(door.id)}
            aria-current={door.id === at.door ? "true" : undefined}
            className="whitespace-nowrap opacity-85 transition-opacity hover:opacity-100 aria-[current]:font-semibold aria-[current]:opacity-100"
          >
            {door.label}
          </a>
        ))}
        {onIsland && (
          <button
            type="button"
            onClick={onIsland}
            className="cursor-pointer opacity-85 transition-opacity hover:opacity-100 max-md:hidden"
          >
            {ui.toIsland}
          </button>
        )}
        <LanguageLink className="opacity-85 transition-opacity hover:opacity-100 max-md:hidden" />
      </nav>
    </header>
  )
}
