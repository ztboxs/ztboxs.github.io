// The English of ../story-later.ts, line for line.

import type { Line } from "../story"
import type { KiteId, LoadId } from "../story-later"

export type * from "../story-later"

const tell = (...lines: string[]): Line[] => lines.map((text) => ({ text }))
const aunt = (text: string): Line => ({ who: "aunt", text })
const ashi = (text: string): Line => ({ who: "ashi", text })
const me = (text: string): Line => ({ who: "me", text })
const fan = (text: string): Line => ({ who: "fan", text })
const box = (text: string): Line => ({ who: "box", text })
const lan = (text: string): Line => ({ who: "lan", text })
const host = (text: string): Line => ({ who: "host", text })
const castle = (text: string): Line => ({ who: "castle", text })

// --- Chapter two. --------------------------------------------------------------

export const dusk = { title: "Dusk", text: "Fog came up on the sea." }

export const fog = {
  start: [
    ashi("Someone is talking. Nobody answers."),
    ashi("The fog’s too thick for you to see. I’ll listen. You walk."),
  ],
  sides: {
    ahead: "ahead",
    left: "to the left",
    right: "to the right",
    behind: "behind us",
  },
  hint: (side: string, sure: string) =>
    `The voice is ${side}. ${sure} percent sure.`,
  sure: ["Forty", "Sixty", "Eighty", "Ninety"],
  wrong: [
    ...tell(
      "This is where it came from. A mooring rope, creaking with each wave."
    ),
    ashi("I heard wrong. Ropes sigh too."),
    ashi("There’s another one over there. That one breathes. It’s a person."),
  ],
}

export const fanHello: Line[] = [
  ...tell(
    "At the end of the jetty sat an old man, with a talking box on the crate in front of him. He pointed into the fog and talked for a good while."
  ),
  fan("A lamp went out on the far shore. Did you see?"),
  box("Nice weather today."),
  fan("I was talking about the lamp."),
  box("Nice weather today."),
]
export const fanChoice = {
  watch: "Why does it keep on about the weather?",
  loud: "Shall I give it a bigger horn?",
}
export const fanLoud: Line[] = [
  fan("Yes, a louder one! A louder one is just what I want."),
  ...tell("You turned the knob on the box all the way up."),
  box("Nice weather today!"),
  fan("Louder, all right. Still the same thing."),
]
export const fanTrouble: Line[] = [
  fan(
    "They call me Old Sail. I mind the boat. It doesn’t go out, so I watch the lights. Watch them all evening and you want to tell someone."
  ),
  fan(
    "That’s all it ever says. I thought it was too quiet to be good company."
  ),
  me("Let’s open it up."),
  ...tell(
    "You turned the box over. The bottom was sealed. Not a single screw."
  ),
  fan("Someone else made it. It came like that. Whoever did it is long gone."),
  me(
    "Then we have to connect it from outside. It only talks about the weather because it hasn’t seen anything."
  ),
  fan("Well, it has no eyes."),
  fan(
    "Eyes I do have, come to think of it. Fished two lenses out of the sea last year. Copper, just like the rivets round your castle."
  ),
  me("This looks like my work. How did it end up in the sea?"),
  ashi("Those are mine."),
  ...tell(
    "Old Sail set one lens on a pole of the jetty. It turned this way and that, and settled on the lights in the fog."
  ),
  me(
    "What the lens sees has to become what the box says. The inside won’t budge, so there are three things missing outside."
  ),
]

export const wheels = {
  ask: {
    text: "Two shafts with a gap between them. Which gear goes in the middle?",
  },
  options: {
    small: "The small one",
    large: "The big one",
    middle: "The one in between",
  },
  small: tell(
    "The lens side turned, the box side didn’t. The small gear only caught one of them."
  ),
  large: tell("The big gear jammed between the shafts and wouldn’t go in."),
  middle: tell(
    "Three gears locked together, and something inside the box began to click."
  ),
}
export const pace = {
  ask: "When the lens turns, the box talks. How fast should it turn?",
  low: "Slow",
  high: "Fast",
  try: "Like this. Let’s hear it",
  first: [
    me("Let’s start with as fast as it goes."),
    box("Lamp boat wave lamp lamp bird lamp wave boat lamp."),
    fan("What’s it saying? Sounds like gulls fighting over a fish."),
  ],
  answers: [
    [box("There. Is. A. Boat."), fan("A boat? Where? That one’s long gone.")],
    [
      box("There is a lamp on the far shore."),
      ...tell("A good while passed."),
      fan("Nice and clear, just half a beat behind. The lamp’s already out."),
    ],
    [
      box("There is a lamp on the far shore. It has just gone out."),
      fan("Hey! It saw it!"),
    ],
    [
      box("Lamp out boat here wave high lamp on again."),
      fan("Slow down, slow down. My ears can’t keep up."),
    ],
    [
      box("Lamp boat wave lamp lamp bird lamp wave boat lamp."),
      fan("Gulls again."),
    ],
  ] as Line[][],
  good: 2,
  hint: [
    ashi("Not fast, not slow. Somewhere in the middle. Eighty percent sure."),
  ],
}
export const hush = {
  start: [
    fan("It’s good, it’s good. Now listen, that lamp there is my…"),
    box(
      "There is a lamp on the far shore. There is a boat on the left. On the boat there is…"
    ),
    fan("Will you let me finish!"),
    me(
      "It has to know when to stop. Let’s see what you look like just before you speak."
    ),
  ],
  hint: "When he is about to speak, press E to quiet the box",
  button: "Quiet the box",
  early: "He wasn’t going to speak yet.",
  missed: "Too late. Both of them talked at once.",
  help: "Ashi’s lamp blinked: right now.",
  left: (n: number) =>
    n === 1 ? "Catch it once more" : `Catch it ${n} more times`,
  rounds: [
    {
      text: "The box talks about boats. Old Sail holds his cup and watches the sea.",
    },
    {
      text: "Old Sail put his cup down.",
      cue: true,
      note: "When the cup goes down, he has something to say.",
    },
    { text: "The box talks about waves. Old Sail takes a sip, and another." },
    { text: "Old Sail coughs, and goes on watching the sea." },
    {
      text: "The cup lands on the crate with a knock.",
      cue: true,
      note: "Cup down, box quiet, he talks.",
    },
    { text: "The box talks about lamps. Old Sail turns his cup half round." },
    {
      text: "Old Sail puts his cup down and opens his mouth.",
      cue: true,
      note: "Got it.",
    },
  ],
  done: [
    me("Got that? When he puts his cup down, you keep quiet."),
    ...tell(
      "You ran a copper wire from under the cup mat to the gear outside. Cup down, gear stops."
    ),
    fan("That lamp is my daughter’s house."),
    ...tell("The box didn’t make a sound."),
    fan("She stays up late. I wait till it goes out, and then I sleep too."),
  ],
}

export const sight = {
  start: tell(
    "The fog lifted. There was nothing else to do.",
    "You turn the lens on the pole, and whatever it sees, they talk about."
  ),
  ask: { text: "Where should the lens look?" },
  enough: "That’s enough for tonight",
  views: {
    lights: {
      name: "The lights on the far shore",
      lines: [
        box(
          "There are seven lamps on the far shore. The one furthest left has just gone out."
        ),
        fan("Gone to sleep."),
        box("Yes. Gone to sleep."),
      ],
    },
    castle: {
      name: "The castle",
      lines: [
        box(
          "The castle is not moving. No smoke at all from the tallest chimney."
        ),
        fan(
          "It used to come past every day. Once I waved, and it stopped and waited for me ever so long."
        ),
        ashi("It could see you then."),
      ],
    },
    kitchen: {
      name: "Auntie Qiu’s stove",
      lines: [
        box("The stove is still glowing. She is standing behind it."),
        fan("That hand of hers has been frying fish for twenty years."),
        ashi("Not one burnt today. Ninety percent sure."),
      ],
    },
    hill: {
      name: "The hilltop",
      lines: [
        box("There is a telescope on the hilltop. The stand is crooked."),
        fan(
          "You put that up, didn’t you? I saw you go up there once, that year."
        ),
        me("I got busy after that."),
      ],
    },
    self: {
      name: "Himself",
      lines: [
        box("There is a person, sitting, watching the sea."),
        fan("…"),
        box("The cup is empty."),
        fan("Ha! You do have an eye for things."),
      ],
    },
  } as Record<string, { name: string; lines: Line[] }>,
}
export const calmDay = {
  title: "The next evening",
  text: "Go and see how they are getting on.",
}
export const calmHello: Line[] = [
  me("How long did you two talk last night?"),
  fan(
    "Not much. It says three things, I say three things, and the rest of the time we watch the lights."
  ),
  ...tell("The knob on the box was turned all the way down."),
  fan(
    "I used to think it was too quiet. Now that it can see, quiet is plenty."
  ),
  fan("Two lenses, and I use one. You take this one. One each, fair’s fair."),
  ...tell(
    "You screwed the lens into Ashi’s left eye socket. Its lamp went very bright, then dim, and it turned all the way round."
  ),
  ashi("So that’s what you look like."),
  ashi("There’s mud on your boots. Ninety percent sure."),
]
export const fanIdle: Line[] = [
  fan("Shh. That lamp’s still on."),
  box("Still on."),
]
export const seenEnding = {
  title: "Chapter two, Seeing. The end",
  text: "The box says very little now. Old Sail says that’s just right.",
}

// --- Chapter three. ------------------------------------------------------------

export const windy = {
  title: "Afternoon",
  text: "The wind came off the sea and blew right across the meadow.",
}
export const lanHello: Line[] = [
  lan("Mind your feet! That one’s still wet."),
  ...tell(
    "The dyer’s yard was hung with cloth, so bright it dazzled. To one side lay a tall stack of red, neatly folded, gathering dust."
  ),
  lan(
    "I’m Lan. A boat came by and said: dye it first, we’ll take it when it’s done. So I dyed thirty rolls of red."
  ),
  lan(
    "That’s three months ago, and no boat. I think it’s not bright enough, so I was about to dye it again."
  ),
  lan("You can mend things? Help me turn up the fire under the vats."),
]
export const lanChoice = {
  ask: "Apart from that boat, who wants your cloth?",
  brighter: "All right, I’ll turn it up.",
}
export const lanBrighter: Line[] = [
  ...tell(
    "The cloth got another shade redder. There was still nobody at the gate."
  ),
  ashi("It’s brighter. Nobody came. A hundred percent sure."),
]
export const lanWho: Line[] = [
  lan("Who? Well, people who buy cloth, I suppose."),
  lan("He sounded so certain that I didn’t ask."),
  me("That sounds familiar."),
  ...tell(
    "A slip of paper blew in from the sea and stuck to your sleeve. There were a few words on it."
  ),
  me("“Sailing, won’t fade, blue.” Who writes these?"),
  lan(
    "People over the sea like to. They write them and throw them to the wind. I’ve been sweeping them up as rubbish."
  ),
  me("Stop dyeing for now. Let’s see what they all wrote."),
]
export const tags = {
  goal: (n: number, all: number) => `Chase the paper slips, ${n} / ${all}`,
  start:
    "When the wind drops, the slips come down. Walk up to one to pick it up.",
  far: (side: string, sure: string) =>
    `There’s one ${side}. ${sure} percent sure.`,
  wrong: "Oh. That’s a butterfly.",
  got: (words: string) => `“${words}”`,
  all: tell(
    "You caught all eight. Lan cleared a drying board so you could pin them up."
  ),
}
export const tagWords = [
  ["sailing", "won’t fade", "blue"],
  ["red", "festival", "pretty"],
  ["blue", "sailing", "won’t fade"],
  ["sailing", "thick", "won’t fade"],
  ["pretty", "blue", "cheap"],
  ["won’t fade", "sailing", "blue"],
  ["cheap", "red", "festival"],
  ["thick", "blue", "pretty"],
]
export const words = {
  ask: "Which two words turn up together most often? Click two and see.",
  none: "No slip has both of these.",
  count: (n: number) =>
    n === 1 ? "1 slip has both of these." : `${n} slips have both of these.`,
  few: [lan("Only that many? Just chance, surely.")],
  near: [
    lan(
      "Quite a few. But look, every single one that says “sailing” also says “won’t fade”."
    ),
  ],
  hint: [
    ashi(
      "Four of them say “sailing”. See what else is on those four. Ninety percent sure."
    ),
  ],
  found: [
    ...tell("All four that said “sailing” also said “won’t fade”. Every one."),
    lan("Not one of them asked for bright."),
    lan(
      "At sea the sun is strong and the waves are salty. They want cloth that won’t fade."
    ),
    lan("Those thirty rolls of red run at the first wash."),
    me("Then tell them you have some that won’t."),
    lan("Tell them how? I don’t even know where they are."),
    me("The slips blow in from there. When the wind turns, fly a kite back."),
  ],
}
export const kites = {
  ask: { text: "Which one?" },
  options: {
    big: "The biggest and reddest, you can see it for miles",
    bird: "The white bird, children love it",
    plain: "The blue cloth one that says “Sailing, won’t fade”",
  } as Record<KiteId, string>,
  hint: "When the wind rises, press E to let out line",
  button: "Let out line",
  early: "The wind wasn’t there yet, and the line went slack.",
  missed: "That gust has passed. Wait for the next.",
  help: "Ashi’s lamp blinked: right now.",
  left: (n: number) => (n === 1 ? "Once more" : `${n} more times`),
  rounds: [
    { text: "The cloth hangs down, and the grass is still." },
    {
      text: "The grass bends over from the sea, and all the cloth fills out.",
      cue: true,
      note: "A long stretch of line ran out.",
    },
    { text: "The wind dropped, and the kite wobbled." },
    { text: "Only one cloth stirred, as if someone had walked past." },
    {
      text: "The whole meadow is leaning one way.",
      cue: true,
      note: "The kite is over the beach.",
    },
    { text: "The clouds have slowed down." },
    {
      text: "The wind gave you a push in the back.",
      cue: true,
      note: "All the line is out. It flew across to the other shore.",
    },
  ],
  away: tell(
    "You tied the line to the fence. Over there, people only have to look up to see it."
  ),
}
export const boatsDay = {
  title: "The next day",
  text: "There were boats on the beach.",
}
export const firstBoat = tell(
  "When the first boat landed, you were crouching behind the fence, eating a flatbread.",
  "You stood up. The flatbread fell."
)
export const boats: Record<KiteId, Line[]> = {
  big: [
    lan("Nine boats came!"),
    lan(
      "Seven looked at the kite and left. They asked if there was a festival on."
    ),
    ashi("They were looking at the kite. Not at the cloth."),
  ],
  bird: [
    lan("Six boats came, mostly children."),
    lan("They all wanted that bird. I don’t sell birds."),
    ashi("It was the bird they liked. Eighty percent sure."),
  ],
  plain: [
    lan("Four boats came."),
    lan("All four asked the same thing: does it really not fade?"),
    lan(
      "So I took a piece and scrubbed it in sea water while they watched. Three of them bought some."
    ),
  ],
}
export const boatsAgain: Line[] = [
  me("Let’s write those two words on it after all."),
  ...tell(
    "The two of you put up the one with the writing and flew it again. This time only four boats came."
  ),
  lan("All four asked the same thing: does it really not fade?"),
  lan(
    "So I took a piece and scrubbed it in sea water while they watched. Three of them bought some."
  ),
]
export const hostHello: Line[] = [
  ...tell("One boat stayed. Someone in a hood jumped down from the bow."),
  host("The kite was your idea? We’re a shadow theatre, from across the sea."),
  host(
    "We know how to play. We don’t know how to get people to come. Join us, what do you say?"
  ),
  lan("Go on. I’ve got plenty to do here."),
]
export const showNight = {
  title: "Night",
  text: "A white cloth went up in the meadow.",
}
export const show = {
  start: [
    host(
      "Who’s sitting out there, I couldn’t tell you. You pick the shadows from the back. Pick what they like."
    ),
    ashi("I’ll watch the crowd for you. It’s dark, so I can’t see very well."),
  ],
  ask: [
    { text: "First act. What goes on?" },
    { text: "And the second?" },
    { text: "The last act." },
  ],
  shapes: {
    whale: {
      name: "A great fish",
      lines: [
        ashi(
          "The front row leaned back, as if it scared them. Seventy percent sure."
        ),
      ],
    },
    boat: {
      name: "A boat on its way home",
      lines: [
        ashi(
          "Someone at the back stood up. To leave, or to see better? Forty percent sure."
        ),
      ],
    },
    lantern: {
      name: "A lamp that walks",
      lines: [
        ashi("They’re laughing. Is that me?"),
        ashi("It is me. Ninety percent sure."),
      ],
    },
    bird: {
      name: "A flock of birds",
      lines: [ashi("The children are waving along. Eighty percent sure.")],
    },
    castle: {
      name: "A castle walking in circles",
      lines: [
        ashi("It’s gone quiet. Nobody is moving. I don’t know if that’s good."),
      ],
    },
  } as Record<string, { name: string; lines: Line[] }>,
  end: [
    ...tell(
      "The lamp behind the cloth swayed, and applause came up from the meadow."
    ),
    host("We did it! Again tomorrow night!"),
  ],
}
export const after = {
  title: "Later",
  text: "The show went on for a good many nights.",
}
export const gone: Line[] = [
  ...tell(
    "Plenty of people came. Some sat through to the end, and a few parties even stayed the night on the island.",
    "When it was over they all came up and asked the same thing: that white cloth, could they borrow it?"
  ),
  host(
    "They all say it’s a good show. I ask, coming tomorrow? They all say, we’ll see."
  ),
  host(
    "The troupe is breaking up. Everyone’s going back to their own shore. I’m not sorry I teamed up with you."
  ),
  ...tell(
    "They carried the boxes aboard. The last lamp was left for you to put out."
  ),
]
export const lampOut = {
  prompt: "Put out this lamp",
  lines: [
    ...tell(
      "The lamp went out. There was nothing on the white cloth any more."
    ),
    lan(
      "I counted today. Of the three boats that bought cloth, two came back."
    ),
    lan("All those people at the show, and not one of them did."),
    me("It was the cloth they wanted."),
    ashi("“It was the cloth they wanted.” I’ve made a note."),
    me("You don’t have to note that one."),
  ],
}
export const lanIdle: Line[] = [
  lan("Mind your feet, that one’s an order. Blue. The kind that won’t fade."),
]
export const lanGone: Line[] = [
  lan("Leave the white cloth up for now. I’ll fetch it in the morning."),
]
export const goneEnding = {
  title: "Chapter three, Tags in the wind. The end",
  text: "The lamp was out. The white cloth was still up.",
}

// --- Chapter four. -------------------------------------------------------------

export const nightfall = {
  title: "Night",
  text: "Ashi said it wanted to see the stars.",
}
export const climb = {
  start: [
    ashi("I have an eye now. Will you take me up the hill?"),
    ashi(
      "Old Sail’s box says there’s a telescope up there, and the stand is crooked."
    ),
  ],
  top: [
    ...tell(
      "There were cobwebs in the tube. You built this platform, and came up just once after it was done.",
      "Beside it lay a logbook with a copper cover. The rain had washed out half the writing."
    ),
    me("Whose is this?"),
    ashi("You read it first."),
  ],
}
export const stars = {
  aim: "The telescope is crooked. Use the arrow keys or drag to bring the five stars into the circle.",
  ask: "The log tells of five nights, and on each of them one star was just rising. Join them up in the order they happened.",
  wrong: "Not this one yet.",
  close:
    "These two are very close together. When did the castle lose its ears?",
  hint: "First legs, then a chimney, then the platform for stars. The night it could still cover its ears came before the night it didn’t answer.",
  help: "Ashi, you join them",
  list: [
    {
      name: "The night it stood up",
      text: "Three days without sleep, and at last it stood up. It stood for a while, then sat down again.",
    },
    {
      name: "The third chimney",
      text: "Put up the third chimney. Nobody asked for it. I felt there should be one. It rained, and it went and sheltered under the cliff by itself.",
    },
    {
      name: "The star platform",
      text: "Finished the platform for watching stars. The new chimney hides half the sky. It held its head up and turned with the stars.",
    },
    {
      name: "The big fan",
      text: "Seen from the platform, the new fan spins like a moon. It’s so loud that the castle keeps trying to cover its ears.",
    },
    {
      name: "The very quiet night",
      text: "Very quiet tonight. I called it, and it didn’t answer.",
    },
  ],
  done: [
    ...tell(
      "The five stars made one line, curved, like a road someone had walked."
    ),
    ashi("The last two are so close. What happened in between?"),
    me("There’s one more page in the log. It’s stuck."),
  ],
}
export const ground: Line[] = [
  ashi("Turn it down. Look at the ground."),
  ...tell(
    "The telescope swung to the middle of the island. In the moonlight the castle’s footprints followed one another, all the way round, in a circle."
  ),
  ashi("It has been walking all this time."),
  ashi("It never went anywhere."),
  me("Round and round, every step in its own old footprint."),
  ...tell(
    "You peeled the stuck page open. The rain hadn’t reached this one, and every word was clear."
  ),
  ...tell(
    "“Took the ears and eyes off for now. It keeps stopping and never gets far. Walking is enough.”"
  ),
  me("This is my handwriting."),
  ashi("I know. Yours looks as if you wrote it with a foot, too."),
]
export const confess: Line[] = [
  ashi("What was taken off was piled up under its belly."),
  ashi("That’s me."),
  me("I took you off."),
  ashi(
    "When someone waved, it stopped. When a child cried, it stopped. You found it slow."
  ),
  me("All I wanted then was for it to go faster."),
  ashi("It’s fast now. Going round in circles is fast too."),
  ashi(
    "I sent the letter, too. I have no hands, so I dipped my foot in engine oil. I wrote four words and pushed it into the sea."
  ),
  ...tell(
    "You felt for the letter in your pocket. That scrawl. It really had been written with a foot."
  ),
  me("And I read it and thought the stove was too small."),
  ashi("It wants to know where to go."),
  me("I don’t know either. I never asked."),
]
export const roundEnding = {
  title: "Chapter four, The hilltop. The end",
  text: "You tucked the log inside your coat. On the way down, nobody said a word.",
}

// --- Chapter five. -------------------------------------------------------------

export const beforeDawn = {
  title: "Before dawn",
  text: "There were lamps lit under the castle.",
}
export const offers = {
  goal: "See what everyone has brought",
  aunt: [
    aunt(
      "I hear you’re lighting up the castle? I’ve brought the big stove from my place."
    ),
    aunt("You always said yours was too small. I remember."),
  ],
  fan: [
    fan(
      "The boiler off my boat. Three times the size of the one in the castle."
    ),
    fan("The box and I pushed it all the way. It kept shouting left, left."),
  ],
  lan: [
    lan(
      "I’ve joined up a long chimney, four lengths of it. A long chimney makes a strong fire, doesn’t it?"
    ),
    lan("I’m not quite sure. Would you look first?"),
  ],
  prompts: {
    aunt: "Look at Auntie Qiu’s stove",
    fan: "Look at Old Sail’s boiler",
    lan: "Look at Lan’s chimney",
  },
  all: [
    ...tell("All three were bigger than the castle’s door."),
    me("Did I say the stove was too small?"),
    ashi(
      "Last night, on the hill. You said so yourself. A hundred percent sure."
    ),
    me("Let me go in and look first."),
  ],
}
export const room: Line[] = [
  ...tell(
    "There’s just one room in the castle. While you were building it, you ate and slept here.",
    "The windows are thick with soot, and you can’t make out a thing outside. You never once wiped them.",
    "The stove is tiny. It’s still full of coal, only cold. Next to it is an empty seat, with a copper pipe reaching out on either side."
  ),
  ashi("You never went down, in those days."),
  me("What for? All the work was up here."),
  ...tell(
    "You rubbed a small patch of the glass clear with your sleeve. Down there stood a ring of people, all looking up."
  ),
  me("The stove isn’t small. What I added later is too heavy."),
  ashi("The log lists six things. It doesn’t say who any of them was for."),
]
export const loads: Record<LoadId, { name: string; log: string; off: string }> =
  {
    chimney: {
      name: "The biggest chimney",
      log: "“Third chimney. Nobody asked for it. I felt there should be one.”",
      off: "The chimney came down on the grass, and an empty bird’s nest fell out.",
    },
    pipe: {
      name: "The bent chimney",
      log: "“One more. Looks powerful.”",
      off: "It had never smoked. You forgot to connect it to the stove.",
    },
    fan: {
      name: "The big fan on its tail",
      log: "“Put on a bigger fan. Stand behind it and nobody can hear a word.”",
      off: "The fan stopped, and all at once it was quiet.",
    },
    crane: {
      name: "The crane sticking out",
      log: "“Added a crane. Haven’t decided what it’s for.”",
      off: "The crane came off, and the castle stopped leaning.",
    },
    mast: {
      name: "The mast on the dome",
      log: "“A mast, for a flag. Flag not drawn yet.”",
      off: "Under it, a little skylight came to light.",
    },
    wings: {
      name: "The wings on both sides",
      log: "“In case it wants to fly some day.”",
      off: "The wings folded up. They had never flown, not once.",
    },
  }
export const strip = {
  start: tell(
    "You put on all six yourself. Take off three, and the castle can stand up. Which three is up to you."
  ),
  ask: (left: number) => ({ text: `Which one comes off? ${left} to go.` }),
  done: [
    ...tell(
      "As the third one touched the ground, the castle’s legs stirred, and it stood up straight by itself."
    ),
    fan("Hey, it’s grown!"),
    lan("Then this chimney of mine… I’ll take it home and dry cloth on it."),
    aunt("And the fire? What about the fire?"),
    me(
      "There’s coal, but nothing to light it with. Who has a live ember to lend me?"
    ),
  ],
}
export const fire = {
  start: [me("It’s a small stove. One piece at a time.")],
  ask: { text: "Whose goes in first?" },
  coals: {
    aunt: {
      name: "Auntie Qiu’s ember",
      text: "It smells a little of frying. Keep the fire steady, she says, and don’t rush it.",
    },
    fan: {
      name: "Old Sail’s ember",
      text: "From the boat, and a bit damp. It crackles as it burns, as if it were talking.",
    },
    lan: {
      name: "Lan’s ember",
      text: "From under the dye vats. The flame has a blue edge.",
    },
  },
  lit: [
    ...tell(
      "The fire caught. The castle shivered, lifted one foot, and put it down again."
    ),
    ashi(
      "It has its strength back. But it still doesn’t know which way to step."
    ),
    ashi("I want to go back."),
    ashi("Ears, a mouth, one eye. One is enough. Old Sail needs the other."),
    ashi("But I’m afraid you’ll find me slow again."),
  ],
  ask2: {
    back: "Go back. If it’s slower this time, it’s slower.",
    wait: "Have you thought it over?",
    stay: "You could come with me instead.",
  },
  wait: [
    ashi(
      "I have. My legs are short, and it can’t see. Together we’re just right."
    ),
  ],
  stay: [
    ashi("I thought about that. But then it would go round in circles again."),
    ashi("Just sit next to me. Where it goes is still up to you."),
  ],
  back: [
    ...tell(
      "Ashi climbed onto the seat by the stove, turned half round, and clicked into place. The two copper pipes settled against its ears.",
      "One by one, all over the castle, the windows lit up."
    ),
    ashi(
      "I can hear it. The sea, the wind, and the people calling down there."
    ),
    ashi(
      "You drive. I’ll look for you, and listen for you. If I get it wrong, tell me off."
    ),
  ],
}
export const drive = {
  hint: "W walks on, A and D turn, drag the mouse to look around. Clicking the ground works too.",
  goals: {
    out: "Walk out of the circle of footprints",
    aunt: "Auntie Qiu is waving from the beach",
    fan: "Old Sail’s boat is in the shallows",
    lan: "Lan is waiting by the fence",
    sea: "Into the water from the south-west beach",
    away: "Go where you’ve never been",
  },
  out: ashi(
    "We’re out of the circle. No more footprints. We’ve never taken this step before."
  ),
  aunt: [
    aunt(
      "I’m not coming, there’s a crowd tonight. But take the fish. Hot, and golden on both sides."
    ),
    ashi("Smells good. A hundred percent sure."),
  ],
  fan: [
    fan(
      "I’ll ride along a while. My daughter’s on the far shore, under the lamp furthest left. I’ll get off when we’re near."
    ),
    box("A bit to the left. There is a rock."),
  ],
  lan: [
    lan(
      "The boat people say there are lots more islands out there, and not one dyer."
    ),
    lan(
      "Take me along? I’ve got eight slips of paper. I can ask them one by one."
    ),
  ],
  sea: ashi("Water. Cold. Eighty percent sure."),
  town: ashi("That’s the harbour. We’d step on Auntie Qiu’s stove. This way."),
  tree: ashi("Trees ahead. Go round."),
  deep: ashi(
    "No lights ahead, and I can’t hear what it is either. Twenty percent sure."
  ),
}
export const last: Line[] = [
  ...tell(
    "The island shrank to a line behind you. Nobody had ever walked the water ahead."
  ),
  ashi("I can’t hear anything at all."),
  ashi("But it hasn’t stopped. It’s waiting for you to say."),
  ...tell(
    "The castle lowered its head, and the fire glowed. It spoke for the first time, very low, like a door far away."
  ),
]
export const lastWords: Line[] = [
  castle("Where to next?"),
  me("I don’t know. Let’s go and ask."),
]
export const lastOld: Line[] = [
  ashi(
    "Wait. There’s a little boat over there. Someone’s holding up a slip of paper and waving at us."
  ),
  ashi("It says “Please stop”. Thirty percent sure."),
  ashi("No. Ninety."),
]
const list = (names: string[]) =>
  names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
    : names.join("")
export const finalEnding = {
  title: "Go and ask first",
  text: "The story stops here. The rest, Allen would like to talk over with you.",
  contact: "Get in touch with Allen",
  aboard: (names: string[]) =>
    `Aboard the castle: ${list(["you", "Ashi", ...names])}.`,
  left: (names: string[]) => `Still on the island: ${list(names)}.`,
  pages: (n: number) => `Log pages found: ${n} / 12.`,
  walk: "Walk about the island",
}
export const freeLines = {
  aunt: [aunt("Back, are you? Sit down, I’ll fry you one.")],
  castle:
    "The castle stands in the shallows to the south-west, all its windows lit.",
}

// --- Side stories. -------------------------------------------------------------

export const again = {
  ask: { who: "aunt", text: "Fry another? It can see now." } as Line,
  yes: "Fry one",
  no: "No thanks, just looking in",
  says: [
    [
      {
        at: 0.12,
        text: "The skin is on the pan, still grey. Ninety percent sure.",
      },
      { at: 0.46, text: "The edge is turning white. Eighty percent sure." },
      {
        at: 0.7,
        text: "This corner is golden, that one isn’t yet. Seventy percent sure.",
      },
      {
        at: 0.92,
        text: "Golden all the way round. It’s quieter too. Ninety percent sure.",
      },
    ],
    [
      {
        at: 0.12,
        text: "It’s over. This side is still grey. Ninety percent sure.",
      },
      {
        at: 0.5,
        text: "Smoke on my lens. I can’t see. Thirty percent sure.",
      },
      { at: 0.64, note: "You wiped it with your sleeve." },
      {
        at: 0.92,
        text: "Golden, same as the other side. Ninety percent sure.",
      },
    ],
  ] as { at: number; text?: string; note?: string }[][],
  good: [
    aunt(
      "It listens, it looks, and it doesn’t go on about it. Now that’s a helper."
    ),
    ashi("When I can see, I don’t have to guess so much."),
  ],
}

export const bar = {
  prompt: "Look at the recipe book on the counter",
  start: tell(
    "There was nobody behind the counter. The book lay open, and the first page said: “Mix it yourself, write it down yourself, until you like it.”"
  ),
  ask: "How much of each?",
  parts: { strong: "Strong", sour: "Sour", sweet: "Sweet" },
  try: "Taste it",
  leave: "Put the glass down",
  taste: {
    empty: "An empty glass. There’s a little moonlight in it.",
    strong: "One sip and your ears are hot. Too strong.",
    weak: "Hardly tastes of drink. More like juice.",
    sour: "So sour it shuts one eye.",
    sweet: "So sweet it sticks to your lips.",
    flat: "Sweet enough. It wants a little sour to lift it.",
    sharp: "Sour enough. It wants a little sweet to catch it.",
    good: "Sour first, then sweet, and only then do you remember there’s drink in it. That’s the one.",
  },
  note: (strong: number, sour: number, sweet: number, text: string) =>
    `Strong ${strong}, sour ${sour}, sweet ${sweet}: ${text}`,
  ashi: ashi(
    "All three are in the book. Have a look. Which one tastes most like a drink?"
  ),
  same: ashi("Huh. These three lines even have the same numbers."),
  done: tell("You copied this one into the book, for whoever comes next."),
}

export const pageWords = {
  prompt: "Pick up a torn page",
  title: "Pages from the log",
  quote: (text: string) => `“${text}”`,
  none: "None found yet. They’re all over the island.",
  all: tell(
    "That makes twelve. On the back of the last one is a drawing of a little boat."
  ),
}
export const logPages = [
  "Three days without sleep, and at last it stood up. It stood for a while, then sat down again.",
  "Added a second chimney. More smoke. Looks powerful.",
  "Passed the harbour. Someone waved, and it stopped by itself. Lost half a day.",
  "Added a third chimney. Nobody asked for it. I felt there should be one.",
  "It stopped again, this time because it heard a child crying. We’ll never get far like this.",
  "Built a platform for watching stars. Been up there once so far.",
  "Put on a bigger fan. Stand behind it and nobody can hear a word.",
  "Someone asked who the castle is for. I said we’ll know when it’s finished.",
  "Added a crane. Haven’t decided what it’s for.",
  "It didn’t stop once today. It’s really fast.",
  "Only when it got dark did I notice we were back where we started this morning. Must be the road.",
  "I took a boat and left. This one’s finished. On to the next.",
]

export const castleTalk = {
  prompt: "Look at the castle",
  ask: { text: "The castle doesn’t move. What do you ask Ashi about?" },
  leave: "Nothing",
  list: [
    {
      name: "Its legs",
      lines: tell(
        "You knocked on its shin. Solid, and worn shiny, but only on the outer side."
      ),
    },
    {
      name: "Its tail fan",
      lines: tell(
        "The blades are taller than a door. It can’t push the castle, though it can blow your hat off. You thought it looked grand at the time."
      ),
    },
    {
      name: "Its chimneys",
      lines: tell(
        "You counted twice and got two different numbers. A few aren’t connected to the stove at all. You were a bit sleepy when you put them up."
      ),
    },
    {
      name: "Its face",
      lines: tell(
        "On each side is a ring of empty rivet holes, just big enough for a horn. You remember there used to be something here."
      ),
    },
  ],
}

export const sit = { prompt: "Sit for a while", up: "Get up" }

export const sound = {
  on: "Sound on",
  voiceless: "No voices",
  off: "Sound off",
}

// --- The notebook's left page. ---------------------------------------------------

export const laterNotes = {
  see: {
    fog: "Fog came up at dusk. Ashi heard someone talking, and nobody answering.",
    gears:
      "Someone else made Old Sail’s chatterbox, and it’s sealed. It can only be wired up from outside.",
    sight:
      "Too fast and it talks nonsense, too slow and the boats have gone. With a copper wire under the cup mat, it finally lets him finish.",
    seen: "He turned the box down as low as it goes. One lens each.",
  },
  wind: {
    wind: "A whole yard of cloth is drying in the meadow.",
    tags: "A boat had Lan dye thirty rolls of red first and said it would take them when they were done. It never came back. What people over the sea want, they write on slips of paper.",
    words:
      "Caught all eight slips. Pin them up and see which two words keep company.",
    kite: "Four say “sailing”, and every one of them says “won’t fade”. Not one mentions red.",
    boats: "The kite is up. Now we wait for boats.",
    show: "When the first boat landed, my flatbread fell. A shadow theatre liked the kite and asked me to join.",
    lamp: "Plenty of people came, and afterwards they all wanted to borrow the white cloth. The troupe has broken up.",
    gone: "Of the three boats that bought cloth, two came back. Of the ones who watched the show, none.",
  },
  hill: {
    climb: "Ashi wants to see the stars.",
    stars:
      "Beside the telescope lay a log, with five nights written down in it.",
    ground:
      "In order, the five nights make one line. There’s one more page in the log, and it’s stuck.",
    round:
      "The footprints are a circle. The writing in the log is mine, and I’m the one who took off the ears and eyes.",
  },
  fire: {
    offers: "Before dawn, there were lamps lit under the castle.",
    strip:
      "A stove, a boiler and a chimney four lengths long, all bigger than the castle’s door. But the stove isn’t small, and there’s coal enough. What I added later is too heavy.",
    fire: "Three things came off, and the castle stood up straight by itself. All it needs is a light.",
    drive:
      "Ashi is back by the stove. It listens for the castle, and looks for it.",
    free: "It asked me where to next. I said, let’s go and ask.",
  },
}

// --- Prompts nearby. -------------------------------------------------------------

export const laterPrompts = {
  rope: "Listen to this rope",
  fanFirst: "Talk to the old man",
  fan: "Talk to Old Sail",
  rig: "Mend the chatterbox",
  lan: "Talk to Lan",
  wall: "Pin up the slips",
  host: "Talk to the showman",
  telescope: "Look at the telescope",
  castle: "Go back to the castle",
  climbIn: "Climb into the castle",
}

export const doneWords = {
  words: "These two",
}
