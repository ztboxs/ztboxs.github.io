import { ui } from "@/content/ui"
import { cn } from "@/lib/utils"

// A door that opens as far as the island has loaded.
export function Cover({
  progress = 0,
  className,
}: {
  progress?: number
  className?: string
}) {
  return (
    <div
      data-tone="room"
      className={cn(
        "absolute inset-0 flex flex-col items-center justify-center gap-7 bg-ground",
        className
      )}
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
      <p className="text-soft">{ui.loading(Math.round(progress))}</p>
    </div>
  )
}
