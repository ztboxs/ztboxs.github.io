import { Chapter } from "@/components/site/chapter"
import { Paragraphs } from "@/components/site/facts"
import { about, collaboration, workMethods } from "@/content/site"
import { ui } from "@/content/ui"

export function About() {
  const [greeting, ...rest] = about.paragraphs
  return (
    <>
      <Chapter
        title={greeting.split(/(?<=，)/).map((phrase) => (
          <span key={phrase} className="inline-block">
            {phrase}
          </span>
        ))}
      >
        <Paragraphs items={rest} />
      </Chapter>
      <Chapter title={ui.methods}>
        <div className="grid gap-x-[clamp(28px,4cqw,56px)] gap-y-8.5 text-base leading-[1.95] md:text-[17px] @min-[36rem]/page:grid-cols-2 @min-[36rem]/page:gap-y-11.5">
          {workMethods.map((method) => (
            <div key={method.title}>
              <h4 className="mb-[0.3em] text-[26px] leading-[1.4] text-strong">
                {method.title}
              </h4>
              <p className="max-w-[27em]">{method.body}</p>
            </div>
          ))}
        </div>
      </Chapter>
      <Chapter title={ui.together}>
        <Paragraphs items={collaboration} />
      </Chapter>
    </>
  )
}
