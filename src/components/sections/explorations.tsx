import { Facts, Paragraphs } from "@/components/site/facts"
import { MaterialViewer } from "@/components/site/material-viewer"
import { explorations } from "@/content/site"

export function Explorations() {
  return (
    <div className="grid gap-x-[clamp(36px,8cqw,120px)] gap-y-21 @min-[52rem]/page:grid-cols-2">
      {explorations.map((item) => (
        <article key={item.id}>
          <h3 className="-ml-[0.03em] text-[clamp(38px,8cqw,56px)] leading-[1.08] tracking-[-0.02em] @min-[52rem]/page:text-[clamp(38px,5cqw,64px)]">
            {item.name}
          </h3>
          <p className="mt-[0.8em] text-[19px] leading-[1.7]">
            {item.subtitle}
          </p>
          <Facts period={item.period} role={item.role} stage={item.status} />
          <div className="mt-[1.6em]">
            <Paragraphs items={item.body} />
          </div>
          {item.media && (
            <div className="mt-[2em]">
              <MaterialViewer
                id={item.id}
                name={item.name}
                media={item.media}
              />
            </div>
          )}
        </article>
      ))}
    </div>
  )
}
