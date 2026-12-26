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
  noIsland:
    "3D graphics are switched off in this browser, so the island and the game can’t be shown. Search your browser’s settings for “graphics acceleration” or “hardware acceleration”, turn it on, restart the browser and come back.",
  brokenIsland:
    "The island didn’t open. The connection may have dropped. Reload the page to try again.",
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

  counted:
    "This site uses Umami to count where visits come from, the devices used and what is clicked. It sets no cookies and records no names, contact details or anything typed.",

  direct: "Write to me",
  wechat: (id: string) => `WeChat ${id}, click to copy`,
  copied: (id: string) => `Copied ${id}`,

  material: {
    close: "Close",
    play: (name: string, length: string) =>
      `Play the video of ${name}, ${length}`,
    enlarge: "Enlarge",
    shrink: "Make smaller",
    chapters: "Chapters",
    elsewhere: "Watch on YouTube",
    blocked: "The video is on YouTube, which some networks can’t reach.",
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
