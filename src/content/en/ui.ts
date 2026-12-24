// The English of ../ui.ts. Both must have the same shape (scripts/english.mjs).

export const ui = {
  lang: "en",
  other: { label: "中文", lang: "zh-CN", home: "/" },

  comma: ", ",
  and: ", ",
  gap: " ",

  start: "Play the game",
  leave: "Leave",
  read: "Reading mode",
  readAll: "Just read it all",
  fold: "Fold away, see the view",
  hint: "Drag to look around, scroll or pinch to zoom, click a glowing lantern to open its door",
  loading: (percent: number) => `The castle is walking over, ${percent}%`,
  toIsland: "Back to the island",
  toTop: "Back to the start",
  sections: "Sections",
  where: "Where to go",
  castleDoor: "The castle door",
  door: (name: string, label: string) => `The ${name} door, to ${label}`,
  shutDoor: "Close this door and go back to the island",
  otherDoors: "Other doors",
  space: "Space",

  period: "When",
  role: "Role",
  stage: "How far it got",
  glance: "Projects at a glance",
  unfold: "Read the whole story",
  foldUp: "Fold away",
  methods: "How I work",
  together: "Working with others",

  direct: "Write to me",
  wechat: (id: string) => `WeChat ${id}, click to copy`,
  copied: (id: string) => `Copied ${id}`,

  material: {
    open: "See the real thing",
    ready: (count: number) => `${count} to see`,
    pending: "to come",
    close: "Close",
    kinds: { image: "Picture", video: "Video" },
    prefix: /^To come( \(optional\))?: /,
    absent: (label: string) => `${label}: not here yet`,
    missing: (name: string, video: boolean, note?: string) =>
      `Still to come: ${video ? "a video" : "a screenshot"} of ${name}.${note ? ` ${note}.` : ""}`,
    caption: (label: string, note?: string) =>
      note ? `${label}. ${note}` : label,
  },
}

export const head = {
  title: "Allen, technical lead",
  description:
    "Allen, Shanghai. Technical lead, full-stack developer and AI product builder, with experience in independent products and early-stage startups.",
  shareTitle: "Allen, technical lead",
  shareText:
    "From a product idea to a system that works. Technical lead, full-stack developer and AI product builder, based in Shanghai.",
  shareAlt: "A walking castle on a small island in a lake.",
  locale: "en_US",
}
