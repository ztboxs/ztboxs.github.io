import { timeline } from "@/content/site"

export function Timeline() {
  return (
    <ul>
      {timeline.map((entry) => (
        <li
          key={`${entry.period}-${entry.title}`}
          className="two-columns items-baseline py-5"
        >
          <p className="font-display text-[clamp(20px,2.1cqw,26px)] leading-[1.4] text-soft">
            {entry.period}
          </p>
          <div>
            <h3 className="text-[clamp(26px,3.5cqw,44px)] leading-tight text-balance">
              {entry.title}
            </h3>
            <p className="text-soft">{entry.note}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
