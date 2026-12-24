export const bigButton =
  "pointer-events-auto cursor-pointer rounded-[3px] bg-strong px-5 text-[17px] leading-11 font-semibold text-on-strong transition-[filter] hover:brightness-110"
export const quietButton =
  "pointer-events-auto cursor-pointer text-[17px] leading-11 font-semibold text-ink transition-colors hover:text-strong"

export function Key({ children }: { children: string }) {
  return <kbd className="mr-[0.6em] font-sans opacity-75">{children}</kbd>
}
