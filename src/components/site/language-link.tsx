import { ui } from "@/content/ui"
import { useWorldStore } from "@/stores/world-store"

// The same place in the other language: the same door, page or game.
export function LanguageLink({ className }: { className?: string }) {
  const { label, lang, home } = ui.other
  const follow = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const { playing, mode } = useWorldStore.getState()
    const how = playing ? "?game=1" : mode === "read" ? "?read=1" : ""
    event.currentTarget.href = home + how + location.hash
  }
  return (
    <a
      href={home}
      lang={lang}
      hrefLang={lang}
      onClick={follow}
      className={className}
    >
      {label}
    </a>
  )
}
