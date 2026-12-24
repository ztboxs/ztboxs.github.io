import { ui } from "@/content/ui"

// When, in what role, and how far it got.
export function Facts({
  period,
  role,
  stage,
}: {
  period: string
  role?: string
  stage: string
}) {
  return (
    <dl className="mt-[1.5em] text-[15px] leading-[1.85] text-soft">
      <dt className="sr-only">{ui.period}</dt>
      <dd>{period}</dd>
      {role && (
        <>
          <dt className="sr-only">{ui.role}</dt>
          <dd>{role}</dd>
        </>
      )}
      <dt className="sr-only">{ui.stage}</dt>
      <dd>{stage}</dd>
    </dl>
  )
}

export function Paragraphs({ items }: { items: string[] }) {
  return items.map((paragraph) => (
    <p key={paragraph} className="max-w-[36em] not-first:mt-[1.05em]">
      {paragraph}
    </p>
  ))
}
