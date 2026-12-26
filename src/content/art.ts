// The door dial is the one painted image the site shows, and real pictures of
// the work wait in the material viewer. Everything else on screen is either the 3D island or painted by code (components/light).

export type Art = { src: string; width: number; height: number }

export const art = {
  dial: { src: "/art/door-dial.webp", width: 512, height: 512 },
  // Shown by chat apps for a shared link; named in index.html.
  share: { src: "/share.jpg", width: 1200, height: 630 },
  // The covers of the two films and the board of SipsSober, in the material
  // viewer.
  nomacook: { src: "/art/nomacook-cover.webp", width: 1080, height: 1080 },
  companion: { src: "/art/companion-cover.webp", width: 1080, height: 1080 },
  sipssober: { src: "/art/sipssober-board.webp", width: 2560, height: 1471 },
} satisfies Record<string, Art>

export const credits = [
  "《哈尔的移动城堡》© 2004 Studio Ghibli · NDDMT。",
  "岛上的四色门转盘是致敬这部电影的 AI 同人绘制，并非官方作品。",
  "岛上城堡的 3D 模型来自 cadnav.com，本站做了减面、重做材质和动画，部分贴图来自 Poly Haven。",
  "岛上的树和灌木来自 Quaternius 的 Stylized Nature MegaKit（CC0）。",
  "游戏里的人物、服装和动作来自 Quaternius 的 Universal Base Characters、Modular Character Outfits 和 Universal Animation Library（CC0），本站做了拼接和改形。",
  "游戏里的阿拾、灶台、零件和各章的道具由本站建模，贴图来自 Poly Haven（CC0）。",
  "游戏里的声音一部分由本站合成，一部分来自 OpenGameArt 上的 50 RPG sound effects（Kenney）、Beach Ocean Waves（jasinski）和 Solo Seagull Sound Effects（CC0）。人物的说话声由 VoxCPM2 按文字描述生成，没有模仿真人。",
  "本站与吉卜力工作室没有任何关联。",
]

// Harbour town and boats, used under CC BY 4.0, which asks for the author, a
// link and a note of what was changed.
export const modelCredits = {
  intro:
    "港口小镇的房屋、栈桥和船来自以下 Sketchfab 作者，本站做了改色、减面和拼接，授权为",
  colon: "：",
  by: (author: string) => `（${author}）`,
  stop: "。",
  license: {
    label: "CC BY 4.0",
    href: "https://creativecommons.org/licenses/by/4.0/deed.zh-hans",
  },
  models: [
    [
      "(FREE) Anime House",
      "LowPolyBoy",
      "free-anime-house-d4740edd01a1436bbc3e2e4ec91f153e",
    ],
    [
      "Medieval Half Timbered House",
      "digital_lance",
      "medieval-half-timbered-house-55df021409ac4fd28e908932e7574624",
    ],
    [
      "Stilized house",
      "D.Milekhin",
      "stilized-house-191a15100a9a487fa39540a208bed857",
    ],
    [
      "Stylized House",
      "Matthew Theobald",
      "stylized-house-a89396566b6f43f7a1796ff8cf45c1b7",
    ],
    [
      "Angers Shop 1",
      "Lost Gecko",
      "angers-shop-1-france-ec891e10fe26403aa072173bb89861bb",
    ],
    [
      "Rustic Wooden Dock",
      "Evan16",
      "rustic-wooden-dock-a2d3be37c4184bc79480912a625a50f1",
    ],
    ["Ship 07", "agt14032013", "ship-07-aa84647ea9944776bd798aebb1522d95"],
    ["Old Boat", "donnichols", "old-boat-a9ce4ca0cac14f448c72bb94ad193437"],
  ].map(([title, author, slug]) => ({
    title,
    author,
    href: `https://sketchfab.com/3d-models/${slug}`,
  })),
}
