// 游戏《绕圈的城堡》里的全部文字。故事是虚构的；手账右页的真实经历直接取自
// site.ts，不在这里另写。改了字以后要跑一次 npm run fonts。

import {
  finalEnding,
  goneEnding,
  laterNotes,
  roundEnding,
  seenEnding,
} from "./story-later"

export type Speaker = "aunt" | "ashi" | "me" | "fan" | "box" | "lan" | "host"
// 没有说话人的是旁白。
export type Line = { who?: Speaker; text: string }

export const speakers: Record<Speaker, string> = {
  aunt: "秋姨",
  ashi: "阿拾",
  me: "你",
  fan: "老帆",
  box: "话匣子",
  lan: "阿蓝",
  host: "班主",
}

const tell = (...lines: string[]): Line[] => lines.map((text) => ({ text }))
const aunt = (text: string): Line => ({ who: "aunt", text })
const ashi = (text: string): Line => ({ who: "ashi", text })
const me = (text: string): Line => ({ who: "me", text })

export const title = "绕圈的城堡"

// --- 故事走到哪一步，眼下该做什么。 -------------------------------------------

export const steps = [
  "arrive",
  "pile",
  "called",
  "parts",
  "cook",
  "second",
  "third",
  "done",
  // 第二章 看见。
  "fog",
  "gears",
  "sight",
  "seen",
  // 第三章 风里的标签。
  "wind",
  "tags",
  "words",
  "kite",
  "boats",
  "show",
  "lamp",
  "gone",
  // 第四章 山顶。
  "climb",
  "stars",
  "ground",
  "round",
  // 第五章 点火。
  "offers",
  "strip",
  "fire",
  "drive",
  "free",
] as const
export type Step = (typeof steps)[number]

export const goals: Record<Step, string> = {
  arrive: "上岸，去找城堡",
  pile: "去城堡底下看看掉了什么",
  called: "街上有人在喊你",
  parts: "从城堡底下带三样零件给秋姨",
  cook: "回灶台边，替秋姨煎一条鱼",
  second: "去问问秋姨用得怎么样",
  third: "再去看看秋姨",
  done: "接着走：第二章 看见",
  fog: "雾里有人说话，跟着声音找",
  gears: "栈桥尽头，去修老帆的话匣子",
  sight: "回栈桥尽头，陪老帆看灯",
  seen: "接着走：第三章 风里的标签",
  wind: "去原野，找晾布的院子",
  tags: "去追风里的纸片",
  words: "把纸片钉到阿蓝的木板上",
  kite: "找阿蓝，放一只风筝",
  boats: "问问阿蓝，来了几条船",
  show: "去原野上的白布那儿",
  lamp: "戏台上还有一盏灯亮着",
  gone: "接着走：第四章 山顶",
  climb: "带阿拾上山，去找望远镜",
  stars: "用望远镜看星星",
  ground: "把望远镜转向地面",
  round: "接着走：第五章 点火",
  offers: "看看大家带了什么来",
  strip: "回城堡跟前，拆掉三样东西",
  fire: "爬进城堡，生火",
  drive: "开着城堡，往西南边下海",
  free: "随便走走",
}
// 一章讲完停一停，下一章从这里开始。
export const chapterEnds: Partial<Record<Step, Step>> = {
  done: "fog",
  seen: "wind",
  gone: "climb",
  round: "offers",
}

export const prompts = {
  ashi: "扶起这盏灯",
  aunt: "和秋姨说话",
  part: (name: string) => `捡起${name}`,
  note: "记下来",
  next: "继续",
  goal: "看过去",
}

export const controls =
  "按 W A S D 走路，按住 Shift 跑，拖动鼠标看四周，往上拖就能抬头。点一下地面，也会走过去。"

// --- 序章 码头。 ---------------------------------------------------------------

export const arrive = tell(
  "你划了一夜的船，天亮时靠了岸。",
  "你是修理匠，刚出师。口袋里有一封信，没有署名，字歪歪扭扭的，像用脚写的：「城堡坏了，请来。」"
)

export const stopped = tell(
  "城堡停下了。烟断了，有东西从它身上掉下来。",
  "它好像在等什么。"
)

export const found: Line[] = [
  ...tell(
    "废铁堆里有一盏灯，忽明忽暗。",
    "你把它扶正。它自己站了起来，两条腿和城堡的一模一样。",
    "它没有耳朵，没有嘴，也没有眼睛，只剩几个空的铜口。"
  ),
  me("你能听懂我说话吗？"),
]
export const foundAfter = tell(
  "灯亮了一下。",
  "你把手贴在它的铁皮上再问一遍，它又亮了一下。原来它是靠震动听的。",
  "亮一下是「对」，亮两下是「不对」。你给它起了个名字，叫阿拾。"
)

// 第一个谜：只能问「对」或「不对」的问题。`opens` 是问完以后才想到的问题。
export type Question = {
  id: string
  text: string
  yes: boolean
  after: string
  opens?: string[]
}
export const questions: Question[] = [
  {
    id: "legs",
    text: "是腿坏了吗？",
    yes: false,
    after: "亮了两下。你绕着看了一圈，四条腿都好好的。",
    opens: ["parts"],
  },
  {
    id: "fire",
    text: "是炉子太小，走不动了？",
    yes: false,
    after: "亮了两下。炉膛里还有一大堆没烧完的炭。",
    opens: ["itself"],
  },
  {
    id: "someone",
    text: "是有人让它停的？",
    yes: false,
    after: "亮了两下。附近没有别人的脚印。",
    opens: ["itself"],
  },
  {
    id: "parts",
    text: "那有哪个零件坏了吗？",
    yes: false,
    after: "亮了两下，亮得很肯定。",
    opens: ["itself"],
  },
  {
    id: "itself",
    text: "是它自己停下的？",
    yes: true,
    after: "亮了一下。",
    opens: ["tired", "where"],
  },
  {
    id: "tired",
    text: "它走累了？",
    yes: false,
    after: "亮了两下。",
  },
  {
    id: "where",
    text: "它不知道该往哪走？",
    yes: true,
    after: "灯亮了，亮了很久。",
  },
]
export const firstQuestions = ["legs", "fire", "someone"]
export const answered: Line[] = [
  ...tell("没有哪个零件是坏的。它只是不知道该去哪。"),
  me("那得先弄明白，这岛上谁用得着它。"),
  ...tell("街那头有人在喊：「修东西的！你来得正好！」"),
]

// --- 第一章 听见。 -------------------------------------------------------------

export const auntHello: Line[] = [
  aunt("你就是修东西的吧？我这儿换了新菜单，煎鱼十条糊八条。"),
  aunt("菜谱字太小，我老看错。你给我做块大的，立在那儿。"),
]
export const auntChoice = {
  make: "好，我给你做块大的。",
  watch: "你先做一条，我看看。",
}
export const auntBoard: Line[] = [
  ...tell("你用船上的木板做了一块，字写得有巴掌大。"),
  aunt("这下看得清了！"),
  ...tell("她做了一条。还是糊了。"),
  aunt("怪了，字我都看清了呀。"),
  me("你再做一条，这回我在旁边看着。"),
]
export const auntWatch: Line[] = [aunt("行，那你看着。")]

export const watching = {
  hint: "看她哪里不顺手，看到就按 E 记下来",
  nothing: "这会儿她做得挺顺。",
  help: "阿拾的灯亮了一下，像是在说：就是现在。",
  left: (n: number) => `还有 ${n} 处没看出来`,
}
// 她做菜时的三个破绽，按出现的先后。
export type Clue = "hands" | "back" | "late"
export const clues: Record<Clue, { shows: string; note: string }> = {
  hands: {
    shows: "她一手端锅，一手拿铲。菜谱被风翻了一页，她腾不出手去按。",
    note: "两只手都占着，翻不了菜谱。",
  },
  back: {
    shows: "她扭过头去看菜谱，背对着锅。",
    note: "一回头看菜谱，锅就没人管。",
  },
  late: {
    shows: "锅里的响声早就变小了。她闻到味，才猛地转回来。",
    note: "响声早就变了，她转回来已经晚了。",
  },
}
export const calm = {
  start: "她把鱼滑进锅里，油一下子响起来。",
  middle: "她晃了晃锅，鱼动了。",
  end: "她把糊掉的鱼铲出来，换了一条。",
}

export const understood: Line[] = [
  me("字大字小都一样。你的手占着，眼睛也只有一双。"),
  aunt("可不是嘛，我又没长三只手。"),
]
export const plans = {
  bigger: "那把菜谱再做大一点？",
  helper: "给你找个帮手，替你听着锅，会开口说。",
}
export const biggerPlan: Line[] = [
  aunt("再大我也得回头看啊。"),
  ...tell("阿拾亮了两下。"),
]
export const helperPlan: Line[] = [
  aunt("帮手？就这盏灯？它连耳朵都没有。"),
  me("耳朵和嘴，城堡底下应该找得到。"),
  aunt("那让它顺便替我看着时候。鱼要煎多久，我一忙就忘。"),
  ...tell("要能听，要能说，还要会算时间。你的工具袋只有三格。"),
]

export type PartId = "horn" | "mouth" | "clock" | "mirror" | "plank" | "chime"
export const parts: Record<PartId, { name: string; found: string }> = {
  horn: { name: "铜喇叭", found: "一对铜喇叭。把手放在口上，能感到海浪声。" },
  mouth: { name: "传声筒", found: "一截传声筒。对着一头说话，另一头很清楚。" },
  clock: { name: "旧钟", found: "一只旧钟。上了弦，还走得很准。" },
  mirror: { name: "镜子", found: "一面镜子。照得见身后，可是得有人去看它。" },
  plank: { name: "大木板", found: "一块大木板。够做一块更大的菜谱。" },
  chime: { name: "风铃", found: "一串风铃。有风就响，不管锅里怎么样。" },
}
export const needed: PartId[] = ["horn", "mouth", "clock"]
export const bagFull =
  "工具袋只有三格，已经满了。点一下袋子里的东西，可以放回去。"
export const bagWords = { name: "工具袋", empty: "空", back: "放回去" }
export const missing: Line[] = [
  ...tell("你把零件摆在灶台边，一样样往阿拾身上比。"),
]
export const missingWhat: Record<string, string> = {
  horn: "它还没有耳朵，听不见锅里的动静。",
  mouth: "它听见了也说不出来，还缺一张嘴。",
  clock: "它不知道过了多久，还缺一样会算时间的东西。",
}
export const fitting: Line[] = [
  ...tell(
    "你把铜喇叭拧进两边的铜口，传声筒装在灯下面，旧钟塞进它肚子里。",
    "灯闪了好几下。"
  ),
  ashi("……喂。"),
  ashi("海的声音，好大。"),
  aunt("哎哟，会说话！"),
  aunt("你来煎，我看看它灵不灵。"),
]

// 换你来煎。`at` 是这一面下锅后过了几成熟。
export const cooking = {
  hint: "你端着锅，翻不了菜谱。听阿拾说，也自己看：油泡、鱼边、烟。",
  flip: "翻面",
  serve: "起锅",
  lean: "按住凑近看",
  sides: ["第一面", "第二面"],
  says: [
    [
      { at: 0.12, text: "鱼下锅了。响声很大，不用急。九成把握。" },
      { at: 0.42, text: "我听到水开了。九成把握。" },
      { at: 0.54, note: "锅里没有水。是隔壁船上的水壶。" },
      { at: 0.86, text: "响声小了，像是快干了。七成把握。" },
      { at: 1.14, text: "快没声音了。六成把握。" },
    ],
    [
      { at: 0.1, text: "又响起来了。这一面刚开始。九成把握。" },
      { at: 0.4, text: "响声小了。四成把握。" },
      { at: 0.52, note: "起了一阵海风，把声音盖过去了。" },
      { at: 0.88, text: "和刚才翻面之前一样的声音。八成把握。" },
      { at: 1.14, text: "快没声音了。六成把握。" },
    ],
  ] as { at: number; text?: string; note?: string }[][],
  early: "鱼皮还粘在锅上，没到时候。",
  burnt: tell("糊了。秋姨把锅刮干净，又递给你一条。"),
  offer: "要不这次我来数，到时候我喊你。",
  help: {
    yes: "好，你来喊。",
    skip: "阿拾，你来煎吧。",
    no: "我自己再试一次。",
  },
  now: "就现在。",
  skipped: tell("阿拾喊一声，秋姨翻一下。鱼煎好了。"),
}
export const cooked: Line[] = [
  ...tell("两面都是黄的，皮是脆的。"),
  aunt("成了！这小东西留在我这儿吧，今晚客人多。"),
  ashi("我会听，会念菜谱，会报时。我都会。"),
  ...tell("阿拾的灯亮得比什么时候都稳。"),
]

export const nextDay = {
  title: "隔天早上",
  text: "修完不算完。去看看她用没用。",
}
export const secondHello: Line[] = [
  aunt("来啦。好是好。"),
  me("昨晚用了几次？"),
  aunt("……两次。"),
  ashi("我说了四十一句话。"),
  aunt(
    "就是话太多。油热了它说，水开了它说，菜谱从头念到尾。我哪记得住听哪句。"
  ),
]
export type Skill = "listen" | "read" | "time"
export const skills: Record<Skill, string> = {
  listen: "听响声",
  read: "念菜谱",
  time: "报时",
}
export const tuning = {
  ask: "阿拾会三件事。留哪几样？",
  on: "开着",
  off: "关了",
  try: "就这样，煎一条试试",
  // 按留下的功能，看她怎么说。
  answers: {
    "listen,read,time": "还是七嘴八舌的，和昨晚一样。",
    "listen,time": "它说响声小了，我自己也听得见。白操一份心。",
    "read,time": "这菜谱我都会背了，它还在念。",
    "listen,read": "说了半天，到底到没到时候？",
    listen: "声音我听得见，我就是一忙忘了时候。",
    read: "念得挺好。可鱼又糊了。",
    "": "全关了？那不就是一盏灯嘛。",
  } as Record<string, string>,
  hint: "阿拾：「她每次都问我同一句：到时候没有。」",
}
export const tuned: Line[] = [
  ...tell(
    "阿拾一声不响。过了一会儿，它说了一句：「到了。」",
    "她翻了面，头都没抬。"
  ),
  aunt("就这样。别的都不要，就这样。"),
]
export const thirdDay = { title: "第三天", text: "灶台边多了点东西。" }
export const thirdHello: Line[] = [
  ...tell("灶边立了个小架子，是她自己钉的，上面只放着那只旧钟。"),
  aunt("耳朵和嘴你拿回去吧，我用不上。钟我留下了。"),
  aunt("昨晚一条都没糊。"),
  ashi("她不要我听着了。"),
  ashi("可是她留下了钟。"),
  me("你会那么多，她只用得上一样。那一样就够了。"),
  ashi("那别的呢？"),
  me("留着。总有人用得上。"),
]
export const endings: Partial<Record<Step, { title: string; text: string }>> = {
  done: {
    title: "第一章 听见，完",
    text: "阿拾听见了海，也听见码头外有人在自言自语。",
  },
  seen: seenEnding,
  gone: goneEnding,
  round: roundEnding,
  free: finalEnding,
}
export const endWords = {
  next: "接着走",
  walk: "先在岛上走走",
  book: "翻开手账",
}
export const auntEarly: Line[] = [
  aunt("城堡又过来啦。你是新来的？"),
  aunt("先去看看它吧，我这儿不急，反正鱼也糊了。"),
]
export const idle: Line[] = [aunt("钟准得很。你忙你的去。")]
export const auntBusy: Line[] = [aunt("零件找齐了吗？要能听、能说、会算时间。")]

// --- 手账。左页是故事，右页是真事。 ---------------------------------------------

export const book = {
  open: "手账",
  left: "游戏里",
  right: "艾伦真实做过的",
  later: "这一页还空着。走到那里再写。",
  close: "合上手账",
}
export const picker = {
  open: "选章节",
  title: "从哪一章开始？",
  now: "现在在这一章",
  been: "走到过",
  new: "还没走到",
  sure: "再点一次，从这一章开始",
  kept: "进度存在这台电脑的浏览器里。换章节不会丢掉手账和捡到的日志残页。",
  again: "清空所有进度，从头再玩",
  againSure: "再点一次，全部清空",
  close: "关上章节列表",
}
export type Chapter = {
  id: string
  name: string
  // 从选章节进来时，从哪一步开始。
  from: Step
  // 右页放哪一段真实经历。
  real: "about" | "nomacook" | "companion" | "growth" | "road" | "contact"
  // 走到哪一步，左页就多哪一条。
  notes: Partial<Record<Step, string>>
}
export const chapters: Chapter[] = [
  {
    id: "prologue",
    name: "序章 码头",
    from: "arrive",
    real: "about",
    notes: {
      arrive: "有人写信说城堡坏了。没有署名。",
      pile: "城堡走到一半，自己停下了。",
      called:
        "废铁堆里捡到阿拾。它说没有哪个零件是坏的，城堡只是不知道该去哪。",
    },
  },
  {
    id: "listen",
    name: "第一章 听见",
    from: "called",
    real: "nomacook",
    notes: {
      parts: "秋姨要一块更大的菜谱板。看她做了一次，才知道她是腾不出手。",
      cook: "给阿拾装上了耳朵和嘴。它会听错，所以翻不翻面还得我来定。",
      second: "鱼煎成了。阿拾留在她那儿帮忙。",
      third: "她只用了两次。它话太多了，只留下报时。",
      done: "她给钟钉了个架子。东西做得全，不等于人家用得上。",
    },
  },
  {
    id: "see",
    name: "第二章 看见",
    from: "fog",
    real: "companion",
    notes: laterNotes.see,
  },
  {
    id: "wind",
    name: "第三章 风里的标签",
    from: "wind",
    real: "growth",
    notes: laterNotes.wind,
  },
  {
    id: "hill",
    name: "第四章 山顶",
    from: "climb",
    real: "road",
    notes: laterNotes.hill,
  },
  {
    id: "fire",
    name: "第五章 点火",
    from: "offers",
    real: "contact",
    notes: laterNotes.fire,
  },
]
