// The English words in src/content/en must have the shape of the Chinese ones:
// the same keys, the same number of lines, the same speakers and ids. Runs
// before every build.
import { join } from "node:path"
import { createServer } from "vite"

const root = join(import.meta.dirname, "..")
const vite = await createServer({
  root,
  configFile: false,
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, watch: null, ws: false },
})
const wrong = []
const chinese = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/

// What differs on purpose: the names of the other language, a typeface, the
// address of the licence, and one name that has a second half in Chinese.
const free =
  /^(ui\.(ui\.(lang|comma|and)|ui\.other\..*|head\.locale)|story\.noteHand|art\.modelCredits\.license\.href)$/

function compare(zh, en, at) {
  if (typeof zh !== typeof en || Array.isArray(zh) !== Array.isArray(en))
    return wrong.push(`${at}: missing or of another kind`)
  if (free.test(at)) return
  if (typeof zh === "string") {
    if (chinese.test(en)) wrong.push(`${at}: still Chinese: ${en}`)
    if (!en && zh) wrong.push(`${at}: empty`)
    if (!chinese.test(zh) && zh !== en && /[a-z]/i.test(zh))
      wrong.push(`${at}: "${zh}" became "${en}"`)
  } else if (typeof zh === "function") {
    if (zh.length !== en.length) wrong.push(`${at}: other arguments`)
  } else if (zh && typeof zh === "object" && !(zh instanceof RegExp)) {
    for (const key of new Set([...Object.keys(zh), ...Object.keys(en)]))
      compare(zh[key], en[key], `${at}.${key}`)
  } else if (!(zh instanceof RegExp) && zh !== en)
    wrong.push(`${at}: ${zh} became ${en}`)
}
for (const file of ["art", "site", "story", "story-later", "ui"])
  compare(
    { ...(await vite.ssrLoadModule(`/src/content/${file}.ts`)) },
    { ...(await vite.ssrLoadModule(`/src/content/en/${file}.ts`)) },
    file
  )
await vite.close()
if (wrong.length) {
  console.error(`The English differs from the Chinese:\n${wrong.join("\n")}`)
  process.exit(1)
}
