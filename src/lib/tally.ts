import { tally } from "@/content/tally"

// Counts visits and what is opened, with Umami. It keeps no cookie and isn't
// told who anyone is: never pass on anything a visitor typed or is called.

// Names the site in Umami. Anyone can read it in the page; it isn't a secret.
const WEBSITE = "4f2df323-ea3f-452e-b935-b2c1c55d8354"

// Only the real site counts, not a preview or a copy.
export const counting = location.hostname === "ztboxs.github.io"

type Umami = { track: (name: string) => void }
const umami = () => (window as { umami?: Umami }).umami

// Each thing once per visit to the page, so that the numbers stay few and mean
// people, not clicks. What happens before the script is there waits for it.
const counted = new Set<string>()
export function count(name: string) {
  if (!counting || counted.has(name)) return
  counted.add(name)
  umami()?.track(name)
}

export function startCounting() {
  if (!counting) return
  const script = document.createElement("script")
  script.src = "https://cloud.umami.is/script.js"
  script.dataset.websiteId = WEBSITE
  // An open door is in the hash and counted by name.
  script.dataset.excludeHash = "true"
  script.onload = () => counted.forEach((name) => umami()?.track(name))
  document.head.append(script)

  document.addEventListener(
    "click",
    ({ target }) => {
      const link = (target as Element).closest?.<HTMLAnchorElement>("a[href]")
      if (link?.protocol === "mailto:") count(tally.mail)
      else if (link && link.host !== location.host) count(tally.link(link.host))
    },
    true
  )
}
