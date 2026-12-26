import { useState } from "react"

import { Chapter } from "@/components/site/chapter"
import { Paragraphs } from "@/components/site/facts"
import { credits, modelCredits } from "@/content/art"
import { contact, profile } from "@/content/site"
import { tally } from "@/content/tally"
import { ui } from "@/content/ui"
import { count, counting } from "@/lib/tally"

export function Contact() {
  return (
    <div className="mt-[clamp(120px,24vh,230px)]">
      <Chapter title={contact.title}>
        <Paragraphs items={contact.body} />
        <a
          href={`mailto:${profile.email}`}
          className="mt-[0.8em] inline-block font-display text-[clamp(32px,5.4cqw,68px)] leading-[1.2] tracking-[-0.01em] break-words text-strong"
        >
          {profile.email}
        </a>
        <div className="mt-[1.2em] flex flex-wrap gap-x-10 gap-y-1.5 text-base leading-11">
          <CopyWechat />
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="font-semibold hover:text-strong"
          >
            GitHub
          </a>
          <span>{profile.location}</span>
        </div>
        <Credits />
      </Chapter>
    </div>
  )
}

// The two ways to write, for those who came for nothing else.
export function DirectContact() {
  return (
    <p className="flex flex-wrap items-baseline gap-x-6 text-base leading-11 font-semibold md:text-lg">
      <span className="font-normal">{ui.direct}</span>
      <a href={`mailto:${profile.email}`} className="hover:text-strong">
        {profile.email}
      </a>
      <CopyWechat />
    </p>
  )
}

function CopyWechat() {
  const [copied, setCopied] = useState(false)
  const offer = ui.wechat(profile.wechat)
  const copy = async () => {
    count(tally.wechat)
    try {
      await navigator.clipboard.writeText(profile.wechat)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // The id is on the button, so it can still be copied by hand.
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="cursor-pointer font-semibold select-text hover:text-strong"
    >
      {/* The longer text keeps its room, so that the button stays put. */}
      <span className="inline-grid text-left *:[grid-area:1/1]">
        <span aria-hidden className="invisible">
          {offer}
        </span>
        <span aria-live="polite">
          {copied ? ui.copied(profile.wechat) : offer}
        </span>
      </span>
    </button>
  )
}

function Credits() {
  return (
    <footer className="mt-[clamp(80px,14vh,140px)] max-w-[46em] text-[13px] leading-[1.8] text-soft">
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      {counting && <p>{ui.counted}</p>}
      {credits.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <p>
        {modelCredits.intro}{" "}
        <CreditLink href={modelCredits.license.href}>
          {modelCredits.license.label}
        </CreditLink>
        {modelCredits.colon}
        {modelCredits.models.map(({ title, author, href }, i) => (
          <span key={href}>
            {i > 0 && ui.and}
            <CreditLink href={href}>{title}</CreditLink>
            {modelCredits.by(author)}
          </span>
        ))}
        {modelCredits.stop}
      </p>
    </footer>
  )
}

function CreditLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="underline underline-offset-2 hover:text-ink"
    >
      {children}
    </a>
  )
}
