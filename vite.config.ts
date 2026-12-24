import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

import { head as chinese, ui as chineseUi } from "./src/content/ui.ts"
import { head as english, ui as englishUi } from "./src/content/en/ui.ts"

const content = resolve(import.meta.dirname, "src/content")

// The title and what chat apps show, in the language being built.
const page = (words: Record<string, string>): Plugin => ({
  name: "page-words",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => html.replace(/\{\{(\w+)\}\}/g, (_, key) => words[key]),
  },
})

// The site is built twice: in Chinese for /, and with `--mode en` in English
// for /en/, where every file in src/content gives way to the one of the same
// name in src/content/en. Models, sounds and pictures are shared.
export default defineConfig(({ mode, command }) => {
  const en = mode === "en"
  const building = command === "build"
  return {
    base: en && building ? "/en/" : "/",
    publicDir: en && building ? false : "public",
    build: en ? { outDir: "dist/en" } : {},
    plugins: [
      react(),
      tailwindcss(),
      page(
        en
          ? { ...english, lang: englishUi.lang, path: "en/" }
          : { ...chinese, lang: chineseUi.lang, path: "" }
      ),
    ],
    resolve: {
      alias: [
        ...(en
          ? [
              {
                find: /^@\/content\/(art|site|story|story-later|ui|voiced)$/,
                replacement: `${content}/en/$1`,
              },
            ]
          : []),
        { find: "@", replacement: resolve(import.meta.dirname, "src") },
      ],
    },
  }
})
