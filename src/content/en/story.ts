// The English of ../story.ts, line for line: the game counts on both having the
// same lines, spoken by the same people. After changing a spoken line, record
// it again (.asset-drafts/voices).

import type {
  Chapter,
  Clue,
  Line,
  PartId,
  Question,
  Skill,
  Speaker,
  Step,
} from "../story"
import {
  finalEnding,
  goneEnding,
  laterNotes,
  roundEnding,
  seenEnding,
} from "./story-later"

export type * from "../story"

export const speakers: Record<Speaker, string> = {
  aunt: "Auntie Qiu",
  ashi: "Ashi",
  me: "You",
  fan: "Old Sail",
  box: "Chatterbox",
  lan: "Lan",
  host: "Showman",
  castle: "The castle",
}

const tell = (...lines: string[]): Line[] => lines.map((text) => ({ text }))
const aunt = (text: string): Line => ({ who: "aunt", text })
const ashi = (text: string): Line => ({ who: "ashi", text })
const me = (text: string): Line => ({ who: "me", text })

export const title = "The Castle That Walked in Circles"

export const preface = {
  text: [
    "This is a made-up story with some of Allen’s experience of building products worked into it. People and events have been changed for the telling.",
    "What really happened is on the right-hand page of the notebook.",
  ],
  start: "Begin the story",
}
export const unkept =
  "This browser won’t let the page save anything. Close the page and this run is gone, and you can’t jump to other chapters."
export const recap = {
  last: "Where you left off",
  next: "What’s next",
  close: "Got it",
}
export const elsewhere = {
  text: "This game is being played in another window, and the latest progress is over there.",
  here: "Play here instead",
}

export const steps = [
  "arrive",
  "pile",
  "called",
  "parts",
  "cook",
  "second",
  "third",
  "done",
  "fog",
  "gears",
  "sight",
  "seen",
  "wind",
  "tags",
  "words",
  "kite",
  "boats",
  "show",
  "lamp",
  "gone",
  "climb",
  "stars",
  "ground",
  "round",
  "offers",
  "strip",
  "fire",
  "drive",
  "free",
] as const

export const goals: Record<Step, string> = {
  arrive: "Go ashore and see the castle",
  pile: "See what fell under the castle",
  called: "Someone in the street is calling you",
  parts: "Bring Auntie Qiu three parts from under the castle",
  cook: "Back at the stove, fry a fish for Auntie Qiu",
  second: "Ask Auntie Qiu how it’s going",
  third: "Look in on Auntie Qiu again",
  done: "Next: Chapter two, Seeing",
  fog: "Follow the voice in the fog",
  gears: "Mend Old Sail’s chatterbox at the end of the jetty",
  sight: "Watch the lights with Old Sail on the jetty",
  seen: "Next: Chapter three, Tags in the wind",
  wind: "Find the yard with the cloth, in the meadow",
  tags: "Chase the paper slips in the wind",
  words: "Pin the slips to Lan’s board",
  kite: "Find Lan and fly a kite",
  boats: "Ask Lan how many boats came",
  show: "Go to the white cloth in the meadow",
  lamp: "One lamp is still lit on the stage",
  gone: "Next: Chapter four, The hilltop",
  climb: "Take Ashi up the hill to the telescope",
  stars: "Look at the stars through the telescope",
  ground: "Turn the telescope to the ground",
  round: "Next: Chapter five, Lighting the fire",
  offers: "See what everyone has brought",
  strip: "Take three things off the castle",
  fire: "Climb into the castle and light the fire",
  drive: "Drive the castle south-west, into the water",
  free: "Wander as you like",
}
export const chapterEnds: Partial<Record<Step, Step>> = {
  done: "fog",
  seen: "wind",
  gone: "climb",
  round: "offers",
}

export const prompts = {
  ashi: "Set the lamp upright",
  aunt: "Talk to Auntie Qiu",
  part: (name: string) => `Pick up the ${name}`,
  note: "Note it down",
  next: "Go on",
  goal: "Look there",
}

export const controls =
  "Walk with W A S D, hold Shift to run, drag the mouse to look around, drag up to look up. Or click the ground to walk there."

// --- Prologue. -----------------------------------------------------------------

export const arrive = tell(
  "You built this castle. The day it first stood up on its own, you were happy all night.",
  "Then you took a boat and left, to build something else.",
  "A few days ago a letter came floating over the sea, in a scrawl that might have been written with a foot: “Castle broken. Please come.”",
  "Probably the stove, you thought. Too small."
)

export const stopped: Line[] = [
  ...tell("The castle stopped. The smoke broke off, and bits fell from it."),
  me("Told you. The stove."),
]

export const found: Line[] = [
  ...tell(
    "In the scrap heap lay a lamp, flickering.",
    "You set it upright. It got up by itself, on two legs just like the castle’s.",
    "It had no ears, no mouth and no eyes, only a few empty copper sockets. They looked familiar. You didn’t dwell on it."
  ),
  me("Can you understand me?"),
]
export const foundAfter = tell(
  "The lamp blinked once.",
  "You put your hand on its tin side and asked again. It blinked once more. So it listens through the shaking.",
  "One blink for yes, two for no. You named it Ashi, which is more or less “the one I picked up”."
)

export const questions: Question[] = [
  {
    id: "legs",
    text: "Is it a broken leg?",
    yes: false,
    after:
      "Two blinks. All four legs were fine. You had welded them well, back then.",
    opens: ["parts"],
  },
  {
    id: "fire",
    text: "Is the stove too small to move it?",
    yes: false,
    after:
      "Two blinks. You weren’t having that and asked again. Still two. The stove was full of coal, too.",
    opens: ["itself"],
  },
  {
    id: "someone",
    text: "Did someone make it stop?",
    yes: false,
    after: "Two blinks. There were no other footprints around.",
    opens: ["itself"],
  },
  {
    id: "parts",
    text: "Is any part of it broken, then?",
    yes: false,
    after: "Two blinks, and very sure of them.",
    opens: ["itself"],
  },
  {
    id: "itself",
    text: "Did it stop by itself?",
    yes: true,
    after: "One blink.",
    opens: ["tired", "where"],
  },
  {
    id: "tired",
    text: "Is it tired?",
    yes: false,
    after: "Two blinks.",
  },
  {
    id: "where",
    text: "Does it not know where to go?",
    yes: true,
    after: "The lamp lit up, and stayed lit for a long time.",
  },
]
export const firstQuestions = ["fire", "legs", "someone"]
export const answered: Line[] = [
  ...tell(
    "No part was broken, and the stove wasn’t too small. It just didn’t know where to go."
  ),
  me("How do I mend that? I only know how to mend things."),
  ...tell(
    "Someone shouted from down the street: “Castle builder! Back at last! Come over here!”"
  ),
]

// --- Chapter one. --------------------------------------------------------------

export const auntHello: Line[] = [
  aunt(
    "Gone all this time! Well, good timing. New menu, and I burn eight fish out of ten."
  ),
  aunt(
    "The recipe’s too small, I keep misreading it. Make me a big one and stand it there."
  ),
]
export const auntChoice = {
  make: "Sure, I’ll make you a big one.",
  watch: "Cook one first. I’ll watch.",
}
export const auntBoard: Line[] = [
  ...tell(
    "You were quick. You made one on the spot from a ship’s plank, with letters as big as your hand."
  ),
  aunt("Now that I can read!"),
  ...tell("She cooked a fish. It burned anyway."),
  aunt("Funny. I could read every word."),
  me("Maybe do another one. This time I’ll watch."),
]
export const auntWatch: Line[] = [
  aunt("What’s there to see in frying a fish? Fine, watch."),
]

export const watching = {
  hint: "Watch for what trips her up, and press E to note it down",
  nothing: "She was doing fine just then.",
  help: "Ashi’s lamp blinked, as if to say: right now.",
  left: (n: number) => `${n} more to spot`,
}
export const clues: Record<Clue, { shows: string; note: string }> = {
  hands: {
    shows:
      "She looks at the recipe, does one step, looks again. The wind turns the page, and both her hands are full.",
    note: "One look, one step. With her hands full, she can’t turn the page.",
  },
  back: {
    shows:
      "She turns to find her place in the recipe, with her back to the pan.",
    note: "While she looks for her place, nobody minds the pan.",
  },
  late: {
    shows:
      "The pan went quiet a while ago. Only when she smells it does she spin round.",
    note: "The sound had changed long before she turned back. Too late.",
  },
}
export const calm = {
  start: "She slides the fish into the pan, and the oil roars up.",
  middle: "She shakes the pan, and the fish moves.",
  end: "She scrapes out the burnt fish and starts another.",
}

export const understood: Line[] = [
  me("I know this one. I cooked at a friend’s place not long ago."),
  me(
    "I watched the tutorial three times, and at the stove it was all gone. I kept hunting for my place, like reciting poems at school."
  ),
  aunt("And then?"),
  me("Then we ordered takeaway."),
]
export const plans = {
  bigger: "So, an even bigger recipe?",
  helper: "I’ll make you a helper that listens to the pan and speaks up.",
}
export const biggerPlan: Line[] = [
  aunt("However big it is, I still have to turn round."),
  ...tell("Ashi blinked twice."),
]
export const helperPlan: Line[] = [
  aunt("A helper? That lamp? It hasn’t even got ears."),
  me("There’s a heap of copper bits under the castle. I’ll go and dig."),
  aunt(
    "Then have it mind the time for me too. When I’m busy I forget how long the fish has been in."
  ),
  ...tell(
    "It had to hear, it had to speak, and it had to tell the time. The more you thought about it, the keener you got. Your sleeves were already rolled up.",
    "The tool bag has only three pockets."
  ),
]

export const parts: Record<PartId, { name: string; found: string }> = {
  horn: {
    name: "copper horns",
    found:
      "A pair of copper horns. Hold a hand over the mouth and you can feel the waves.",
  },
  mouth: {
    name: "speaking tube",
    found:
      "A length of speaking tube. Talk into one end, and it comes out clear at the other.",
  },
  clock: {
    name: "old clock",
    found: "An old clock. Wound up, it still keeps good time.",
  },
  mirror: {
    name: "mirror",
    found: "A mirror. It shows what’s behind you, if someone looks into it.",
  },
  plank: {
    name: "big plank",
    found: "A big plank. Enough for an even bigger recipe.",
  },
  chime: {
    name: "wind chime",
    found: "A wind chime. It rings with the wind, whatever the pan is doing.",
  },
}
export const needed: PartId[] = ["horn", "mouth", "clock"]
export const bagFull =
  "The tool bag has only three pockets and they’re full. Click something in it to put it back."
export const bagWords = {
  name: "Tool bag",
  empty: "Empty",
  back: "Put back",
}
export const missing: Line[] = [
  ...tell(
    "You lay the parts by the stove and hold them up to Ashi one by one."
  ),
]
export const missingWhat: Record<string, string> = {
  horn: "It has no ears yet. It can’t hear what the pan is doing.",
  mouth: "It can hear, but it can’t say so. It still needs a mouth.",
  clock:
    "It doesn’t know how long it’s been. It still needs something that tells the time.",
}
export const fitting: Line[] = [
  ...tell(
    "You screwed the copper horns into the sockets on both sides, fitted the speaking tube under the lamp and pushed the old clock into its belly.",
    "The lamp flickered a few times."
  ),
  ashi("Hello?"),
  ashi("The sea. It’s so loud."),
  aunt("Oh my, it talks!"),
  ashi("Turn it over."),
  ashi("Someone said turn it over. Turn it over."),
  ashi("Someone said turn it over again. Turn it over."),
  me("That’s you."),
  ...tell(
    "You put a casing round it to keep its own voice out. The first was too small, and soon too hot to touch.",
    "The second was too big for the stove. The third had a wire trailing behind, but it would do."
  ),
  aunt("You cook. Let’s see if it’s any good."),
]

export const cooking = {
  hint: "With the pan in your hands you can’t turn pages. Listen to Ashi, and look for yourself: bubbles, edges, smoke.",
  flip: "Turn it over",
  serve: "Take it out",
  lean: "Hold to lean in",
  sides: ["First side", "Second side"],
  says: [
    [
      {
        at: 0.12,
        text: "The fish is in. It’s very loud. No hurry. Ninety percent sure.",
      },
      { at: 0.42, text: "I hear water boiling. Ninety percent sure." },
      {
        at: 0.54,
        note: "There’s no water in the pan. It’s the kettle on the boat next door.",
      },
      {
        at: 0.86,
        text: "It’s getting quieter, as if it’s drying out. Seventy percent sure.",
      },
      { at: 1.14, text: "Almost no sound now. Sixty percent sure." },
    ],
    [
      {
        at: 0.1,
        text: "It’s loud again. This side has just started. Ninety percent sure.",
      },
      { at: 0.4, text: "It’s quieter. Forty percent sure." },
      { at: 0.52, note: "A sea wind had come up and covered the sound." },
      {
        at: 0.88,
        text: "The same sound as just before we turned it. Eighty percent sure.",
      },
      { at: 1.14, text: "Almost no sound now. Sixty percent sure." },
    ],
  ] as { at: number; text?: string; note?: string }[][],
  early: "The skin still sticks to the pan. Not yet.",
  burnt: tell(
    "Burnt. Auntie Qiu scrapes the pan clean and hands you another fish."
  ),
  offer: "How about I count this time, and call you when it’s ready?",
  help: {
    yes: "All right, you call.",
    skip: "Ashi, you cook it.",
    no: "Let me try once more.",
  },
  now: "Right now.",
  skipped: tell("Ashi called, Auntie Qiu turned. The fish was done."),
}
export const cooked: Line[] = [
  ...tell("Golden on both sides, with a crisp skin."),
  me("It worked! See? With this, it works!"),
  aunt("Not bad. Leave it with me, then. There’s a crowd tonight."),
  ashi(
    "I can listen. I can read recipes. I can tell the time. I can do it all."
  ),
  me("And I could add…"),
  aunt("That’ll do, that’ll do."),
]

export const nextDay = {
  title: "The next morning",
  text: "You spent the whole night thinking what else to add to it.",
}
export const secondHello: Line[] = [
  aunt("There you are. It’s good, it’s good, but."),
  me("How many times did you use it last night?"),
  aunt("Well. Twice."),
  ashi("I said forty-one things."),
  aunt(
    "It talks too much, that’s all. The oil’s hot, it says so. The water boils, it says so. It reads the recipe from top to bottom. How am I to know which bit to listen to?"
  ),
  me("But I made all of that specially."),
  aunt("I know, dear. I know."),
]
export const skills: Record<Skill, string> = {
  listen: "Listen to the pan",
  read: "Read the recipe",
  time: "Call the time",
}
export const tuning = {
  ask: "Ashi can do three things. Which ones stay?",
  on: "on",
  off: "off",
  try: "Like this. Fry one and see",
  answers: {
    "listen,read,time": "Still all talking at once, same as last night.",
    "listen,time":
      "It says the pan’s gone quiet. I can hear that myself. Wasted worry.",
    "read,time": "I know this recipe by heart, and it’s still reading.",
    "listen,read": "All that talk, and is it time or isn’t it?",
    listen: "I can hear the pan. It’s the time I forget when I’m busy.",
    read: "Lovely reading. The fish is burnt again.",
    "": "Everything off? Then it’s just a lamp.",
  } as Record<string, string>,
  hint: "Ashi: “Every time, she asks me the same thing: is it time yet?”",
}
export const tuned: Line[] = [
  ...tell(
    "Ashi didn’t make a sound. After a while it said one thing: “Time.”",
    "She turned the fish without even looking up."
  ),
  aunt("Just like that. Nothing else. Just like that."),
]
export const thirdDay = {
  title: "A few days later",
  text: "There was something new by the stove.",
}
export const thirdHello: Line[] = [
  ...tell(
    "A little shelf stood by the stove. She had nailed it up herself, and the old clock sat on it. Next to the clock was a handwritten note."
  ),
  aunt(
    "I copied out one bit of the recipe and stuck it here. One look and I’ve got it."
  ),
  me("Just this one piece of paper?"),
  ashi("We lost to a piece of paper. A hundred percent sure."),
  aunt("Not one burnt last night."),
  aunt(
    "Take the ears and the mouth back, I don’t need them. The clock stays. When I’m busy I forget the time."
  ),
  ashi("She doesn’t want me listening any more."),
  me("Mm."),
  ashi("What about these ears, then?"),
  me("Keep them. They’re already on."),
]
// Written on that note.
export const noteHand = '33px "IM Fell English"'
export const stoveNote = [
  "Hot pan, then fish",
  "Skin side down",
  "Clock says so: flip",
]
export const endings: Partial<Record<Step, { title: string; text: string }>> = {
  done: {
    title: "Chapter one, Listening. The end",
    text: "Ashi heard the sea, and someone out past the harbour talking to nobody.",
  },
  seen: seenEnding,
  gone: goneEnding,
  round: roundEnding,
  free: finalEnding,
}
export const endWords = {
  next: "Go on",
  walk: "Walk about the island first",
  book: "Open the notebook",
}
export const auntEarly: Line[] = [
  aunt("Well, well, the castle builder’s back."),
  aunt("See to that thing first. I’m in no hurry, the fish is burnt anyway."),
]
export const idle: Line[] = [
  aunt("The clock’s right on time, and the note’s still up. Off you go."),
]
export const auntBusy: Line[] = [
  aunt("Got all the parts? It has to hear, talk and tell the time."),
]

// --- The notebook. ---------------------------------------------------------------

export const book = {
  open: "Notebook",
  left: "In the game",
  right: "What Allen really did",
  later: "This page is still empty. It gets written when you get there.",
  close: "Close the notebook",
}
export const picker = {
  open: "Chapters",
  title: "Start from which chapter?",
  now: "You are in this one",
  been: "Played",
  new: "Not played yet",
  sure: "Click again to start from this chapter",
  lost: "Starts over: the tool bag, the kite you flew, what came off the castle, and who came aboard.",
  kept: "Stays: the notebook, the log pages you found, and the sound setting. Progress is kept in this computer’s browser.",
  again: "Clear all progress and start over",
  againSure: "Click again to clear everything",
  close: "Close the chapter list",
}
export const chapters: Chapter[] = [
  {
    id: "prologue",
    name: "Prologue: The jetty",
    from: "arrive",
    real: "about",
    notes: {
      arrive: "Someone wrote that the castle is broken. Probably the stove.",
      pile: "Halfway along, the castle stopped by itself.",
      called:
        "Picked up Ashi in the scrap heap. It says no part is broken and the stove isn’t too small. Not the stove, of all things.",
    },
  },
  {
    id: "listen",
    name: "Chapter one: Listening",
    from: "called",
    real: "nomacook",
    notes: {
      parts:
        "Auntie Qiu wanted a bigger recipe. I watched her cook. Just like me the other day: one look, one step forgotten.",
      cook: "Gave Ashi ears and a mouth. It heard itself talk and got into conversation. Three casings later, it stopped.",
      second:
        "The fish worked! Ashi is staying with her to help. What else could I add?",
      third:
        "She used it twice and says it talks too much. In the end only calling the time stayed.",
      done: "She nailed up a shelf for the clock and stuck a handwritten note beside it. We lost to a piece of paper.",
    },
  },
  {
    id: "see",
    name: "Chapter two: Seeing",
    from: "fog",
    real: "companion",
    notes: laterNotes.see,
  },
  {
    id: "wind",
    name: "Chapter three: Tags in the wind",
    from: "wind",
    real: "growth",
    notes: laterNotes.wind,
  },
  {
    id: "hill",
    name: "Chapter four: The hilltop",
    from: "climb",
    real: "road",
    notes: laterNotes.hill,
  },
  {
    id: "fire",
    name: "Chapter five: Lighting the fire",
    from: "offers",
    real: "contact",
    notes: laterNotes.fire,
  },
]
