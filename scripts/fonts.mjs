// The site's two Chinese typefaces are cut down to the characters it uses, so
// visitors fetch a few hundred kilobytes instead of several megabytes.
//
//   npm run fonts            cut the fonts again (after changing any copy)
//   node scripts/fonts.mjs --check   fail if a character is missing (runs
//                            before every build)
//
// The originals are not in the repository. Put them in .asset-drafts/fonts/:
//   ZhuqueFangsong-Regular.ttf  github.com/TrionesType/zhuque, release v0.212
//   NotoSerifSC.ttf             github.com/google/fonts, ofl/notoserifsc
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dirname, "..")
const originals = join(root, ".asset-drafts/fonts")
const out = join(root, "src/assets/fonts")
const list = join(out, "characters.txt")

const used = new Set()
for (let code = 0x20; code < 0x7f; code++) used.add(String.fromCodePoint(code))
for (const file of readdirSync(join(root, "src"), { recursive: true })) {
  // The English words need no Chinese typeface.
  if (!/\.tsx?$/.test(file) || /^content.en\b/.test(file)) continue
  for (const char of readFileSync(join(root, "src", file), "utf8"))
    if (char > "\u007f") used.add(char)
}

if (process.argv.includes("--check")) {
  const have = new Set(readFileSync(list, "utf8"))
  const missing = [...used].filter((char) => !have.has(char))
  if (missing.length) {
    console.error(`Fonts lack: ${missing.join("")}\nRun "npm run fonts".`)
    process.exit(1)
  }
} else {
  const { default: subset } = await import("subset-font")
  const text = [...used].sort().join("")
  const cut = async (from, to, wght) => {
    const font = await subset(readFileSync(join(originals, from)), text, {
      targetFormat: "woff2",
      ...(wght && { variationAxes: { wght } }),
    })
    writeFileSync(join(out, to), font)
    console.log(to, Math.round(font.length / 1024), "KB")
  }
  await Promise.all([
    cut("ZhuqueFangsong-Regular.ttf", "zhuque-fangsong.woff2"),
    cut("NotoSerifSC.ttf", "noto-serif-sc-400.woff2", 400),
    cut("NotoSerifSC.ttf", "noto-serif-sc-600.woff2", 600),
  ])
  writeFileSync(list, text)
}
