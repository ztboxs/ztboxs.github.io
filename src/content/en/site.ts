// The English of ../site.ts, sentence by sentence. It may say nothing the
// Chinese doesn't: no added dates, numbers or claims.

import type { Exploration, FeaturedProject } from "../site"
import { art } from "./art"

export type * from "../site"

export const profile = {
  name: "Allen",
  location: "Shanghai",
  email: "ztboxs@163.com",
  wechat: "ztboxs",
  github: "https://github.com/ztboxs",
}

export const doors = [
  {
    id: "harbor",
    name: "harbour",
    target: "projects",
    label: "Projects",
    title: "Selected projects",
    angle: 45,
  },
  {
    id: "meadow",
    name: "meadow",
    target: "explorations",
    label: "Other work",
    title: "Other work and experiments",
    angle: 225,
  },
  {
    id: "hearth",
    name: "hearth",
    target: "about",
    label: "About",
    title: "About me",
    angle: 135,
  },
  {
    id: "night",
    name: "night sky",
    target: "contact",
    label: "Contact",
    title: "The road so far",
    angle: 315,
  },
] as const

export const doorAt = (hash: string) =>
  doors.find(({ target }) => `#${target}` === hash)

export const hero = {
  identity: ["Technical lead", "full stack", "AI products"],
  title: ["From a product idea", "to a system that works."],
  intro:
    "I’m Allen, based in Shanghai. I have built independent products and worked in early-stage startups, across product design, apps, backends, AI services and connected devices. I like to understand the users and the problem first, then decide what the first version covers, build it hands-on, and adjust it to how it works in real use.",
  intent:
    "I’m looking for the right AI startup, as technical lead, early core engineer or technical co-founder. Full-time roles with a fixed salary come first.",
}

export const featuredProjects: FeaturedProject[] = [
  {
    id: "nomacook",
    name: "NomaCook",
    subtitle: "Exploring AI help for cooking, with voice and vision",
    period: "Since July 2026",
    role: "Founder of the project, leading product and technology",
    stage: ["Prototyping and iterating on real devices"],
    summary: [
      "NomaCook grew out of my own cooking. I am trying to use voice and vision to give people help that fits what they are doing at that moment, so they stop breaking off to look at the tutorial again.",
      "I am mainly responsible for product definition, interaction and interface design, and app and backend development, and for the overall technical integration and moving the project forward. The AI part is developed together with a teammate, and we worked jointly on connecting those abilities to the cooking flow.",
      "There is a prototype that can be tried on a real phone, and some of the core interactions have test records. Cooking a complete dish, running stably, and being worth using again and again all still need to be proven.",
    ],
    details: [
      {
        kind: "text",
        title: "The problem",
        body: [
          "Even after watching a tutorial, people forget steps while cooking or can’t tell what state the food is in, and have to stop and look at the phone again.",
          "I am trying to combine voice with the phone’s camera to give guidance that fits the cooking at hand, bringing recipe steps, live voice, visual context, timing and the user’s confirmation into one flow.",
        ],
      },
      {
        kind: "list",
        title: "Who does what",
        items: [
          "Product, design, app and backend are mainly mine.",
          "I handle the overall technical integration and keep the project moving.",
          "The AI part is developed by a teammate and me together.",
          "I explored an early hardware prototype. After a pause, testing went on with the PineaCam.",
        ],
      },
      {
        kind: "text",
        title: "Product principle",
        body: [
          "The AI offers observations, suggestions and ways to judge. Whether a step is done is confirmed by the user; what the camera recognises never moves the cooking forward by itself.",
        ],
      },
      {
        kind: "list",
        title: "Actual progress",
        items: [
          "There is a prototype on the phone.",
          "In certain versions, continuous voice questions and answers, interruption, answers that use the picture, step confirmation, timers, private pause of listening and recovery after losing the network have some test records on real devices.",
          "Proactive prompts have been verified in some controlled scenes, including stir-frying and still-frame comparisons with the phone watching a played-back video. Controlled playback is not the same as proof in a real kitchen.",
          "Cooking one complete real dish with it has not passed acceptance yet.",
          "There are still unsolved problems with running stably.",
          "It has not been publicly launched.",
        ],
      },
      {
        kind: "text",
        title: "Looking back",
        body: [
          "After using it myself, I reconsidered whether the current approach is needed, and whether people would keep using it and pay for it. This has made me care more about testing a product’s value in real use, and adjusting what I put in accordingly.",
        ],
      },
    ],
    media: {
      open: "See how it was built",
      label: "From the concept film back to the first prototypes",
      note: [
        "The first 1 minute 12 seconds are a concept film with AI-generated pictures. It doesn’t show the product running.",
        "The rest is real development and testing, newest first. Some tests on real devices were run against cooking videos played on a screen, not while cooking in a kitchen.",
      ],
      picture: art.nomacook,
      alt: "The PineaCam device, its screen showing NomaCook waiting for a dish to be chosen on the phone.",
      film: {
        youtube: "m3iickaa8ts",
        length: "7 min 27 s",
        chapters: [
          { at: 0, label: "Concept film, with AI-generated pictures" },
          { at: 72, label: "PineaCam and phone working together" },
          { at: 137, label: "Testing a countdown from start to end" },
          { at: 191, label: "The camera and its conversation screen" },
          { at: 219, label: "Choosing a dish, connecting, testing the device" },
          { at: 282, label: "Device preview and unboxing" },
          { at: 316, label: "Hardware notes and cooking steps on the phone" },
          { at: 426, label: "Early recipe screens and development board" },
        ],
      },
    },
  },
  {
    id: "companion",
    name: "AI character companion",
    subtitle: "At a startup making AI toys and companion products",
    period: "October 2025 to July 2026",
    role: "CTO",
    stage: [
      "In testing and iteration",
      "tried by some external users",
      "not publicly launched",
    ],
    summary: [
      "The company started with AI toys. Its technology relied mostly on outsourcing, the existing software and hardware were closely tied to suppliers, and the team also had to deliver highly customised projects for business clients on tight schedules.",
      "I began by taking over the technical integration and gradually built up our own technical framework, developing the app, the backend and the admin system, and connecting the hardware with the AI services. The hardware came mainly from suppliers; I was responsible for the software and system integration, and later took part in developing the AI character companion.",
    ],
    details: [
      {
        kind: "text",
        title: "The core of the product",
        body: [
          "Users can talk with an AI character by voice in real time. By recognising the screen, the character can watch along and chat about what the user is watching.",
        ],
      },
      {
        kind: "case",
        title: "A technical case",
        caseTitle: "Connecting the phone’s screen with voice on a device",
        body: [
          "I was responsible for the software integration between the phone, the backend and the hardware protocol: capturing the picture through Android’s screen capture and feeding the frames into a live multimodal session; then, by binding accounts and devices, bringing the phone’s picture into the voice session of the matching device, which plays the AI’s reply.",
          "The work included audio format conversion, playback pacing and interruption, as well as keeping sharing permission, repeated requests and the stopped state in sync.",
        ],
      },
      {
        kind: "list",
        title: "Actual stage",
        items: [
          "The core features of the AI companion could be demonstrated and were tried by some external users.",
          "At that time it was still in testing and iteration and had not been publicly launched.",
          "The cross-device flow between the phone’s screen and voice on the hardware was demonstrated working on real hardware.",
          "That cross-device flow had not been tried by external users.",
        ],
      },
    ],
    companyMilestone: {
      title: "The company’s stage",
      body: "The company completed a seed round with its AI companion product. This is a milestone of the team at company level, shown apart from the individual technical work above.",
    },
    media: {
      open: "See the hardware tests",
      label: "Connecting and testing the hardware",
      note: [
        "It shows connecting the device, the mini program, buttons, indicator lights, the speaker and wiring tests.",
        "The pictures have been anonymised and there is no sound.",
      ],
      picture: art.companion,
      alt: "A hand moving the switch on top of a small white speaker with red and black wires.",
      film: { youtube: "wQrmjIOMD-w", length: "3 min 04 s" },
    },
  },
  {
    id: "hashtagswall",
    name: "HashtagsWall",
    subtitle: "Finding what is popular on Instagram, and help with creating",
    period: "Since March 2025",
    role: "Founder and independent developer",
    stage: [
      "Overseas users have signed up and used it",
      "no steady paying users yet",
    ],
    summary: [
      "HashtagsWall is a content marketing product for overseas markets that I developed on my own as a student. It collects and organises content around Instagram hashtags, so users can browse pictures and videos, and get AI analysis, breakdowns and ideas based on specific posts.",
      "I moved the product forward on my own and tried advertising overseas. It gained sign-ups and use from overseas users, but no steady paying users yet. It also gave me the chance to join a startup in the field.",
    ],
    details: [
      {
        kind: "text",
        title: "Background",
        body: [
          "It helps creators who address overseas markets find recent popular topics and hashtags on Instagram, and look for a way in around that content. Gaining more organic reach through hashtags is the product’s aim, not a proven growth result.",
        ],
      },
      {
        kind: "list",
        title: "What it does",
        items: [
          "Collects and organises content around Instagram hashtags automatically.",
          "Shows pictures, videos, text and engagement together.",
          "Offers AI analysis, breakdowns and summaries of the chosen content.",
          "Suggests directions, related hashtags and copy.",
          "Connects finding content with working out ideas.",
        ],
      },
      {
        kind: "list",
        title: "Actual results",
        items: [
          "Overseas users have signed up and used it.",
          "There are no steady paying users yet.",
          "It caught the attention of a startup in the field, which then invited me to join Neon AI as a partner.",
        ],
      },
    ],
    visit: { label: "Visit the website", href: "https://hashtagswall.top/" },
  },
]

export const explorations: Exploration[] = [
  {
    id: "neon-ai",
    name: "Neon AI",
    subtitle: "Digital-human marketing videos for overseas users",
    period: "2025",
    role: "Partner, development for overseas business",
    status: "No longer in operation",
    body: [
      "Neon AI generated marketing videos with digital humans for overseas users. I took part in product development and in exploring the overseas business as a partner.",
      "It began with my own content marketing product for overseas markets, after which I was invited to join the team and work on the product together. The project has since stopped.",
    ],
  },
  {
    id: "sipssober",
    name: "SipsSober",
    subtitle: "Exploring a tool for cocktail recipes and notes",
    period: "2025",
    status: "Personal project",
    body: [
      "Built around the everyday needs of people who like cocktails: browsing recipes, making them step by step and keeping a record of drinks, to explore the whole path from getting to know a drink, to trying to make it, to noting how it was. AI assistance remains a direction to explore.",
    ],
    media: {
      open: "See the design board",
      label: "Project board from 2025",
      note: [
        "It shows interface designs and the technical plan, not screenshots of released features. The board is in Chinese.",
      ],
      picture: art.sipssober,
      alt: "A dark purple project board with two interface designs, the background of the project, the technical plan and a chart of tastes.",
    },
  },
]

export const about = {
  paragraphs: [
    "I’m Allen, based in Shanghai.",
    "My experience runs from software development to independent products and early-stage startups. I have worked on content marketing for overseas markets, AI companionship and software systems for smart hardware, and have pursued product ideas of my own.",
    "I like to start from specific users and situations: understand the problem first, then decide which flow the first version most needs to complete. I take part in product design and build it hands-on, get to a version that can be tried as soon as possible, and adjust it to how it works in real use.",
    "Along the way I follow up on how the parts connect across devices and on problems in use. Finished code or passing tests is not where delivery ends for me. Working in startups has also gradually taught me this: my own experience is where problems are found, but whether a product deserves continued effort has to be answered by real users, by what they use and choose.",
  ],
}

export const workMethods = [
  {
    title: "Understand users and the problem first",
    body: "Start from what users are doing, what gets in their way and how they solve it now, and only then decide what help the product should give.",
  },
  {
    title: "Narrow the first version",
    body: "Settle the one flow the first version most needs to complete, and separate what comes first from what can wait.",
  },
  {
    title: "Use it myself, follow up on specifics",
    body: "Check how the parts connect across devices through real use and logs, and keep apart what is built, what runs and what it is like to use.",
  },
  {
    title: "Adjust effort to feedback",
    body: "Check whether a feature is useful, whether it adds work for the user, and whether there is a reason to keep using it. Trying it myself does not replace proof from external users.",
  },
]

export const collaboration = [
  "When opinions differ, I usually begin by getting everyone’s reasons and concerns out in the open, then weigh them against the problem that most needs solving, the cost of building and the schedule. If talking is not enough to decide, we run a small test with a clear scope and let the result help us go on.",
  "I am glad to take on technical integration and keep things moving, and I care about being clear on each other’s responsibilities and dependencies. In projects built together, I keep my own contribution apart from the team’s results, and respect the work teammates have already done.",
]

export const timeline = [
  {
    period: "Since March 2025",
    title: "HashtagsWall",
    note: "Independent product development",
  },
  {
    period: "2025",
    title: "Neon AI",
    note: "Partner, development for overseas business. No longer in operation",
  },
  { period: "2025", title: "SipsSober", note: "Personal project" },
  {
    period: "October 2025 to July 2026",
    title: "A startup making AI toys and companion products",
    note: "CTO",
  },
  {
    period: "Since July 2026",
    title: "NomaCook",
    note: "Founder of the project, product and technology",
  },
]

export const contact = {
  title: "Let’s talk about your team and the problem you are solving.",
  body: [
    "I hope to join an AI startup that builds its business around real user needs and has a certain financial footing, to take on development and take part in product discussions and decisions.",
    "The job title can be flexible. Clear responsibilities, down-to-earth teamwork and a sustainable way of working matter more. For now, full-time roles with a fixed salary come first for me.",
  ],
}
