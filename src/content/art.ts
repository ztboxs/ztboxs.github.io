// Every image the site shows, with its real pixel size. All of them are fan
// art painted in the style of Howl's Moving Castle; the site shows no film
// stills. The landscape is the hero's backdrop, the only full-bleed painting.

export type Art = { src: string; width: number; height: number }

export const art = {
  castle: { src: "/art/castle.webp", width: 1000, height: 1161 },
  landscape: { src: "/art/landscape.webp", width: 1672, height: 941 },
  calcifer: { src: "/art/calcifer.webp", width: 640, height: 585 },
  dial: { src: "/art/door-dial.webp", width: 512, height: 512 },
  paper: { src: "/art/paper.webp", width: 512, height: 512 },
} satisfies Record<string, Art>

// Small keepsakes from the film that decorate the page, one per heading plus
// the letter by the contact card and the scarecrow in the footer.
export const ornaments = {
  sailboat: { src: "/ornaments/sailboat.webp", width: 319, height: 400 },
  wildflowers: { src: "/ornaments/wildflowers.webp", width: 382, height: 400 },
  teacup: { src: "/ornaments/teacup.webp", width: 366, height: 400 },
  hat: { src: "/ornaments/hat.webp", width: 400, height: 242 },
  fallingStar: { src: "/ornaments/falling-star.webp", width: 345, height: 400 },
  scarecrow: { src: "/ornaments/scarecrow.webp", width: 348, height: 400 },
  letter: { src: "/ornaments/letter.webp", width: 400, height: 296 },
} satisfies Record<string, Art>

export const credits = [
  "《哈尔的移动城堡》© 2004 Studio Ghibli · NDDMT。",
  "城堡、卡西法、门上的转盘和各处小插图是致敬这部电影的 AI 同人绘制，并非官方作品。",
  "岛上城堡的 3D 模型来自 cadnav.com，本站做了减面、重做材质和动画，部分贴图来自 Poly Haven。",
  "岛上的树和灌木来自 Quaternius 的 Stylized Nature MegaKit（CC0）。",
  "本站与吉卜力工作室没有任何关联。",
]

// Harbour town and boats, used under CC BY 4.0, which asks for the author, a
// link and a note of what was changed.
export const modelCredits = {
  intro:
    "港口小镇的房屋、栈桥和船来自以下 Sketchfab 作者，本站做了改色、减面和拼接，授权为",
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
