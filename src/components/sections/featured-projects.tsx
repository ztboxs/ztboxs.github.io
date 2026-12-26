import { ChevronDownIcon } from "lucide-react"
import { useRef, useState } from "react"

import { Facts, Paragraphs } from "@/components/site/facts"
import { MaterialViewer, VisitLink } from "@/components/site/material-viewer"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  featuredProjects,
  type DetailBlock,
  type FeaturedProject,
} from "@/content/site"
import { ui } from "@/content/ui"
import { cn } from "@/lib/utils"

export function FeaturedProjects() {
  return (
    <div className="flex flex-col gap-27 @min-[52rem]/page:gap-[clamp(110px,20vh,210px)]">
      <Overview />
      {featuredProjects.map((project) => (
        <Project key={project.id} project={project} />
      ))}
    </div>
  )
}

// All of them at a glance, for those with a minute. A name leads to the rest.
function Overview() {
  const list = useRef<HTMLUListElement>(null)
  const goTo = (index: number) => {
    const page = list.current?.parentElement
    const project = page?.querySelectorAll("article")[index]
    project?.scrollIntoView({ block: "start" })
    project?.focus({ preventScroll: true })
  }
  return (
    <ul ref={list} aria-label={ui.glance} className="flex flex-col gap-6">
      {featuredProjects.map((project, i) => (
        <li key={project.id} className="two-columns gap-y-0.5">
          <button
            type="button"
            onClick={() => goTo(i)}
            className="cursor-pointer justify-self-start text-left font-display text-[24px] leading-[1.45] transition-colors hover:text-strong"
          >
            {project.name}
          </button>
          <p className="text-base leading-[1.75]">
            {project.role}
            <span className="block text-soft">
              {project.stage.join(ui.comma)}
            </span>
          </p>
        </li>
      ))}
    </ul>
  )
}

// The name stays beside the reader while the words go by.
export function Project({
  project,
  unfolded = false,
}: {
  project: FeaturedProject
  unfolded?: boolean
}) {
  const [open, setOpen] = useState(unfolded)
  // Several words, or Chinese, need more room than a single name.
  const long = /[一-龥\s]/.test(project.name)

  return (
    <article
      tabIndex={-1}
      className="two-columns scroll-mt-23 gap-y-6.5 outline-none"
    >
      <header className="self-start @min-[52rem]/page:sticky @min-[52rem]/page:top-23">
        <h3
          className={cn(
            "-ml-[0.04em] tracking-[-0.02em]",
            long
              ? "text-[clamp(34px,8.6cqw,52px)] leading-[1.12] @min-[52rem]/page:text-[clamp(36px,4.9cqw,62px)]"
              : "text-[clamp(42px,11cqw,64px)] leading-none @min-[52rem]/page:text-[clamp(40px,6.4cqw,82px)]"
          )}
        >
          {project.name}
        </h3>
        <p className="mt-[0.8em] text-[19px] leading-[1.7]">
          {project.subtitle}
        </p>
        <Facts
          period={project.period}
          role={project.role}
          stage={project.stage.join(ui.comma)}
        />
      </header>
      <Collapsible open={open} onOpenChange={setOpen}>
        <Paragraphs items={project.summary} />
        <div className="mt-[2em] flex flex-wrap items-center gap-x-7.5 gap-y-3">
          {project.media && (
            <MaterialViewer
              id={project.id}
              name={project.name}
              media={project.media}
            />
          )}
          {project.visit && <VisitLink visit={project.visit} />}
          <CollapsibleTrigger className="group flex cursor-pointer items-center gap-2 text-base leading-12 font-semibold text-strong">
            {open ? ui.foldUp : ui.unfold}
            <ChevronDownIcon className="size-4 transition-transform duration-400 ease-door group-aria-expanded:rotate-180" />
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-500 ease-door data-ending-style:h-0 data-starting-style:h-0">
          {project.details.map((block) => (
            <Part key={block.title} block={block} />
          ))}
          {project.companyMilestone && (
            <section className="pt-[2.9em] text-soft">
              <PartTitle>{project.companyMilestone.title}</PartTitle>
              <Paragraphs items={[project.companyMilestone.body]} />
            </section>
          )}
        </CollapsibleContent>
      </Collapsible>
    </article>
  )
}

function PartTitle({ children }: { children: React.ReactNode }) {
  return <h4 className="mb-[0.55em] text-[26px] leading-[1.35]">{children}</h4>
}

function Part({ block }: { block: DetailBlock }) {
  return (
    <section className="pt-[2.9em]">
      <PartTitle>{block.title}</PartTitle>
      {block.kind === "list" ? (
        <ul>
          {block.items.map((item) => (
            <li key={item} className="max-w-[36em] not-first:mt-[0.55em]">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <>
          {block.kind === "case" && (
            <p className="mb-[1.05em] font-semibold">{block.caseTitle}</p>
          )}
          <Paragraphs items={block.body} />
        </>
      )}
    </section>
  )
}
