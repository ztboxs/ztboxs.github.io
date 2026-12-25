# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Source of 艾伦's personal website, served at https://ztboxs.github.io. It is a single-page Vite + React 19 + TypeScript app in Simplified Chinese, with an English version at `/en/`, aimed at startup founders, potential partners and hiring managers. The old Hexo blog output that used to live here was removed on 2026-10-21 and only survives in git history.

## Commands

- `npm run dev` starts the dev server, `npm run dev:en` the English one.
- `npm run build` checks the fonts and that both languages match, typechecks (`tsc -b`) and builds the Chinese site into `dist/` and the English one into `dist/en/`.
- `npm run fonts` cuts the Chinese fonts down to the characters the site uses. Run it after changing any words; the build stops with a message if a character is missing.
- `/?game` opens the game straight away; on the dev server `/?game&at=-13,11` starts it at that x,z.
- `npm run lint` runs ESLint. `npm run format` runs Prettier (with the Tailwind class sorter).
- `npx shadcn@latest add <component>` adds a shadcn/ui component into `src/components/ui/`.

There are no tests yet.

## Deployment

`.github/workflows/deploy.yml` lints, builds and publishes `dist/` to GitHub Pages on every push to `master`. The repo's Pages source must be set to "GitHub Actions" (Settings, Pages). Do not commit `dist/`. Never publish or push on the owner's behalf without being asked.

## Two languages

- The site is built twice from the same components. With `--mode en`, `vite.config.ts` swaps each file of `src/content/` for the one of the same name in `src/content/en/`, so a visitor downloads one language only. Models, sounds, voices and pictures are shared and need absolute paths; links within the site use `import.meta.env.BASE_URL`.
- Every word sits in `src/content/`: buttons and labels for screen readers in `ui.ts` (its `head` fills `index.html`), the rest as before. Don't write Chinese words or Chinese punctuation in components.
- Change both languages together. `scripts/english.mjs` stops the build when keys, line counts, speakers, numbers or ids differ, or when Chinese is left in the English. It can't judge the translation. The English may claim nothing that the Chinese doesn't; the content rules below hold for both. 艾伦 is Allen there.
- `LanguageLink` leads to the same door, page or game in the other language. A saved game holds no words, so progress carries over. Visitors are never redirected by their browser's language.
- English is set in Source Serif 4 and IM Fell English (`:root:lang(en)` in `src/index.css`) and never fetches the Chinese typefaces. Its labels are longer: look at narrow windows too.

## Design concept: 艾伦的移动城堡

The site is themed on Studio Ghibli's Howl's Moving Castle, and the theme has to live in how the site works and looks, not in pictures stuck onto it. The owner rejected film stills, painted keepsakes beside headings, character art and cards with coloured bars, borders, underlines or pills: they read as fan posters on a wall. The one idea taken from the film is its door, which opens onto four different places. Order comes from type size, white space and one flat ground per place. Keep the credits at the end of the contact section (`credits` in `src/content/art.ts`).

The site has two modes (`mode` in `src/stores/world-store.ts`). With a mouse, WebGL2 and no reduced motion it opens on the island; otherwise (phones and tablets always), or after "阅读模式", it shows the reading page described below. The island opens with a page beside it: "开始游戏" starts the game, "收起，看全景" folds the page away to the plain view, where "开始游戏" sits at the top right. Phones and tablets have no game button. An open door is in the address (`/#contact`) and such an address opens it. Both modes show the same words through `DoorPage` (`src/components/sections/door-page.tsx`), which lays itself out by its container's width.

- **Island (free exploration)**: `src/components/explore/explore-view.tsx` lazy-loads `src/components/world/world-scene.tsx`, a cel-shaded island the visitor orbits freely (drei `CameraControls` in `camera-rig.tsx`). Each door is a place with a lantern hotspot (`hotspots.tsx`, cameras in `places.ts`): harbour 港口, meadow 原野, lookout 星夜 (turns the island to night), and the walking castle itself for 炉火. Choosing one flies the camera there and opens `PlacePanel`, which renders that door's section components (side panel on wide screens, bottom sheet on phones) on the same flat ground as the reading page. The place names are drawn into one fixed `labels` element in `world-scene.tsx`; without it drei mounts them twice and React throws when leaving the island. Shared paint lives in `toon.ts` (`paintedToon`) and `parts.tsx` (`paint`); hand-written shaders read the shared `night` and `tint` uniforms from `daylight.tsx`. Postprocessing is `@react-three/postprocessing`.
- **Walking castle**: `castle.tsx` loads a model downloaded from [CadNav](https://www.cadnav.com/3d-models/model-41184.html) on 2026-12-24: `public/models/castle.glb` (450k triangles, 13 MB) or, on phones and tablets, `castle-lite.glb` (210k, 5.6 MB). It may be used as part of this site but not redistributed on its own, and cadnav.com must stay credited (`credits` in `src/content/art.ts`). `weathered.ts` paints it with smooth light instead of the island's cel bands. Its vertex colours are data, not colour: openness to the sky, edge wear and a random number per part, ray-traced offline and used for soot, worn edges and rust. The material named `window` becomes `paint.glass`, which glows after dark. The tail fan and each leg's thigh and shin are separate nodes with their origin on the joint, and `castle.tsx` animates them. The original archive and the pipeline (`bake2.py` rebuilds the author's layered materials, `build3.py` writes the raw GLB, `refine.mjs` culls, simplifies and shades) are in `.asset-drafts/cadnav/`, local only. Textures in the archive that carry stock-site watermarks are swapped for CC0 ones from Poly Haven; never use the originals.
- **Trees**: `trees.tsx` plants trees and bushes from Quaternius' [Stylized Nature MegaKit](https://quaternius.com/packs/stylizednaturemegakit.html) (CC0), packed into `public/models/trees.glb` by `trees.mjs` (in `.asset-drafts/trees/`, local only). Leaf vertex colours are data: openness to the sky and a random number per clump. The `groves` list says where they stand. Keep the side facing the opening shot to bushes so nothing hides the castle's legs.
- **Game 《绕圈的城堡》**: "开始游戏" or `/?game` turns the island into a game (`src/components/game/`). Leaving it always loads the page again, because the light and weather are shared with the island. The whole story is built: prologue, five chapters, the drive at the end, side stories, notebook, saving and sound. `game-scene.tsx` reuses the island's pieces with shorter grass and finer flowers. `solids.tsx` holds what can be stood on or bumped into, taken from the same models and `terrain-shape.ts`, plus an unseen wall where the water gets deep. `player.tsx` walks with Rapier's character controller at a fixed 60 steps a second. Don't swap in `ecctrl`: it pushes once per drawn frame and crashed the physics below 30 fps. Looking up past level keeps the camera where it is and tips only the view, because orbiting any lower would put it in the ground. People on the island are 1.1 units tall. The apprentice (`public/models/apprentice.glb`) is built by `hero.mjs` in `.asset-drafts/hero/` (local only) from three CC0 Quaternius packs; 秋姨 (`aunt.glb`) by `aunt.mjs` beside it, and 老帆, 阿蓝 and the 班主 (`fan.glb`, `lan.glb`, `host.glb`) by `people.mjs`. Characters and story are original: nothing from the film. The story draws on the owner's product work, told through made-up people: the visitor built the castle, took its ears and eyes off to make it faster, and never asked whom it was for. Never tie it to a real company, person or number, and keep out anything private. Lines are plain and a little funny; nobody states the moral.
  - **Story**: every word is in `src/content/story.ts` (prologue, chapter one) and `story-later.ts` (the rest); `chapters.ts` and `later.ts` tell it as plain async functions (`tell`, `ask`, `until` from `script.ts`), one per `step`. A saved game (version 2, older ones are migrated) is only the step, a position and a few choices (bag, kite, what came off the castle, who is aboard, log pages, sound; `src/stores/game-store.ts`), so each step must be able to start again from its beginning. Leaving calls `endRun`, after which nothing that was being waited for happens.
  - **Chapter list** (`chapter-list.tsx`, button 选章节): `startAt` saves a chapter's first step (`from` in `chapters`) and its spot (`starts` in `places.ts`), then loads the page again. `seen` in the save lists every step really played, so going back doesn't empty the notebook and jumping ahead doesn't fill it. A step's note appears on arriving at that step, so it may only tell what has happened by then.
  - **Before the story** (`notices.tsx`): `Preface` says once that the story is made up and that the real work is on the notebook's right page; `told` in the save remembers it, and clearing all progress shows it again. `Recap` says where things were after half an hour away. Only the window opened last may write the save; the others show `Elsewhere`. Where the browser refuses storage (`kept`), the game still runs and says that progress won't last; when saving begins to fail halfway, `Unkept` says so once (`warned`).
  - **Keys**: Tab is left to the browser, so everything can be reached by keyboard; the notebook is J. Panels that appear put the focus on their first button. Anything timed uses `stopwatch` from `script.ts`, which stands still while the visitor is reading.
  - **Where people stand** is only in `whereabouts.ts`, used for drawing them, talking to them and not walking through them.
  - **Boats** float with `keepDry` (`town.tsx`): the lake is one flat sheet, and an unseen lid in the hull, drawn before the water, keeps it out.
  - **Solid ground**: the quay and jetty are downloaded with the town, so the walker is held still until `stage.solid`. Whoever still ends up in the lake is put back on dry land; keep both when touching `player.tsx`. The unseen wall along the quay stands on the outside of the kerb (`QUAY_EDGE`), so that no ledge is left behind it to get trapped on; starting spots stay on the street side of the kerb, and `offKerb` brings back saves made on it.
  - **Per-frame state** (castle, camera shots, 阿拾's lamp, the pan) lives in `stage.ts`, outside React. `director.tsx` moves the castle and finds what is within reach; `places.ts` says where things are, measured from the stove (`atStall`) and the stopped castle.
  - **Shared helpers** for scenes (camera shots, fades, watching for the right moment) are in `scenes.ts`. What can be done where is an `Offer`: story offers in `chapters.ts` and `later.ts`, side stories in `asides.ts`; the story wins when both are in reach. `plays.tsx` holds the panels for the hands-on parts, `sets.tsx` the props of each chapter, `people.tsx` the islanders, `drive.ts` the castle once the visitor steers it.
  - **The castle comes apart**: `castle.glb` and `castle-lite.glb` have six separate nodes (`LOOSE` in `castle.tsx`) that chapter five takes off. `split.mjs` in `.asset-drafts/cadnav/split/` made them; run it again after rebuilding the castle.
  - **Time of day** follows the step (`skyAt` in `stage.ts`): dusk, night, fog and gusts are uniforms and props of the island's own `Daylight` and sky, and stay at zero outside the game.
  - **Sound**: `sound.ts` plays the files in `public/sounds/`, mixed by `sounds.mjs` (`.asset-drafts/sounds/`, local only) from CC0 recordings and synthesis. It starts only after the first key or click. The switch goes from everything, to no voices (`voice` in the save), to silence.
  - **Voices**: everyone but the visitor speaks; the visitor and the telling stay silent. `speak` in `sound.ts` plays `public/voices/<name>.m4a`, fetched when the line comes up, and turns the background down meanwhile. The name comes from the speaker and the words (`src/content/voice.ts`), so a changed line falls silent (or chirps) until it is recorded again; `voiced.ts` in each language lists what exists and is written by `pack.py`. The clips were made with VoxCPM2 from described voices, one reference per character and language in `.asset-drafts/voices/ref/` (local only). To record again, in that folder: `lines.mjs [en]`, `say.py zh|en 1` (about nine lines a minute), `check.py`, `bad.py` for what was misheard, `pack.py`. The key is read from its own place and must never come into the repo.
  - **阿拾, the stove and the parts** are modelled in code by `things.mjs` (`.asset-drafts/things/`, local only) into `public/models/things.glb`, and the later chapters' props by `more.mjs` into `more.glb`. Meshes sit on a child node so that the named nodes stay on their joints. 阿拾 walks in the apprentice's footprints.
  - **Rules of play**: no failing, no timers, no combat, and it must work without sound. 阿拾 can be wrong and always says how sure it is; the player decides. After two burnt fish it offers to help.
  - **Notebook** (`notebook.tsx`): the left page is the made-up story, the right page shows the site's own section components, word for word, and is open from the start. Never put invented facts on the right.
- **Harbour town**: `town.tsx` places a street of five houses along a stone quay, a jetty, a ship and a rowing boat, and the lone cottage in the meadow. The models were downloaded from Sketchfab on 2026-12-24 under CC BY 4.0, so every author must stay credited (`modelCredits` in `src/content/art.ts`). `town.mjs` gives them one size, one direction (front = +z) and one palette, builds the quay, and `refine.mjs` shades and packs them into `public/models/town.glb` (4.6 MB) and `town-lite.glb` (3 MB, phones); both are in `.asset-drafts/town/` with the originals, local only. They share the castle's `weathered.ts`. Windows are either the `window` material or an emissive map, and light up with `paint.glass`. The street follows `shore` in `terrain-shape.ts`, which also levels the ground; the quay is modelled from the same points, so rebuild the files if they change. House backs must stay outside the castle's sweep (13.5 units from the island's centre).
- **Failed downloads**: GitHub Pages now and then drops a large file halfway. Wrap anything on the island that loads a model or texture in `Arriving` (`arriving.tsx`): it retries three times, then leaves out only that thing, or shows `instead`. What the story can't go on without (the apprentice, the paper slips) has such a stand-in, and so does what blocks the way in the yard (`Standing` in `sets.tsx`). Load one file per `useGLTF` call: a pair is remembered as a pair and can't be fetched again. Without it one failed file blanks the whole page. `FallbackBoundary` (`src/components/site/`) covers the scenes as a whole: a broken island falls back to the reading page, and without WebGL the reading page shows plain gradients (`--view` in `src/index.css`) for its views.
- **Reading page**: `src/components/reading/` holds the page. It starts in a dark room with one door ajar. Pointing at a section shuts the door and opens it onto that section's place; scrolling or clicking walks out through it. Each section then has a stretch of open view that runs out into the flat ground its words are written on. `stage.ts` runs all of this outside React (scroll position, door swing, which view is on screen) and `src/components/light/` paints it in one full-screen shader. Nothing is painted while only plain ground is on screen, so each ground must stay taller than the screen.
- **Doors**: `doors` in `src/content/site.ts` maps each door to a place and a section, in page order (港口→精选项目, 原野→其他经历, 炉火→关于我, 星夜→经历与联系). On the island the castle door's four-colour dial (`/art/door-dial.webp`, `dial-face.tsx`) is also navigation; its quadrants are TL black, TR blue, BR red, BL green, and each door's `angle` must match.
- **Tones**: `data-tone` (`room`, `harbor`, `meadow`, `hearth`, `night`) sets the ground, ink and one strong colour, and shadcn's variables follow it. Use `bg-ground`, `text-ink`, `text-soft`, `text-strong`; don't add colours of your own. `src/components/light/tones.ts` repeats the grounds for the shader, so change both.
- **Real material**: screenshots and recordings never sit in the page. `MaterialViewer` (`src/components/site/material-viewer.tsx`) opens them in a full-screen dialog, and says plainly which ones are still 待补.
- **Type** (Chinese): IM Fell English with Zhuque Fangsong (朱雀仿宋) for headings (`font-display`), Noto Serif SC for text. The originals are in `.asset-drafts/fonts/`, local only; the cut files are in `src/assets/fonts/` and their licences in `public/licenses/`.

### Art pipeline

- The dial was generated by the Codex agent into `.asset-drafts/` (git-ignored). Only curated, converted copies go to `public/`.
- Convert every image to WebP before committing (cut-outs keep alpha). The one exception is `public/share.jpg` (1200 × 630), the picture chat apps show for a shared link. Record new art in `src/content/art.ts` with its real pixel size.
- `public/textures/cloud.png` is drei's cloud sprite, vendored so the scene makes no runtime CDN request.

## Dependency rules

Prefer mature libraries, keep component source under our control, keep one design language, and never add a second library for a job an existing dependency already covers. Do not hand-write a component or behavior that an installed dependency can express correctly.

| Concern | Use | Notes |
| --- | --- | --- |
| UI components | shadcn/ui, `base-nova` style on Base UI (`components.json`) | Add via the shadcn CLI; the source lands in `src/components/ui/` and is ours to edit. Do not add Radix, MUI, etc. |
| Styling | Tailwind CSS v4 with the theme tokens in `src/index.css` | Merge classes with `cn` from `@/lib/utils`. |
| Icons | `lucide-react` only | Lucide v1 has no brand icons, so GitHub uses `FolderGit2Icon`. |
| Animation | `motion` (`motion/react`) | For CSS enter/exit on shadcn primitives, `tw-animate-css` is already in place. |
| State | `zustand` (`src/stores/world-store.ts`) | Mode, open door, intro. Use the `persist` middleware for anything that should survive a reload. |
| 3D | `three` + `@react-three/fiber` + `@react-three/drei` (+ `@react-three/postprocessing`) | Keep the island in `src/components/world/` and lazy-load it. The reading page's backdrop is one plain WebGL shader and doesn't load `three`. `package.json` `overrides` pins drei's `stats-gl` to our `three` so only one copy is installed; keep it when upgrading. |
| Physics | `@react-three/rapier` | Only the game uses it; keep it out of the island's and the reading page's bundles. |
| Layout panels | `react-resizable-panels` via `npx shadcn add resizable` | Not installed now; this is the one to use if panels are needed. |
| Drag and drop | `@dnd-kit/core` + `@dnd-kit/sortable` | Not installed now; this is the one to use if dragging is needed. |

## Layout of the source

- `src/content/site.ts` holds every word on the site plus media slots, `ui.ts` the words of the interface, and `story.ts` and `story-later.ts` every word of the game; `src/content/en/` has the English of each. Change content here, not in components.
- `src/components/sections/` has the hero and one component per section: featured-projects, explorations, about, timeline, contact. `door-page.tsx` picks the ones behind a door.
- `src/components/reading/` holds the reading page; `src/components/light/` paints its backdrop.
- `src/components/game/` holds the game on the island.
- `src/components/world/` holds the island scene; `src/components/explore/` holds the HTML around it (top bar, opening page, dial, place panel).
- `src/content/art.ts` lists every image, its size, and the credits.
- `src/components/site/` holds shared pieces: `Chapter`, `Facts`, `MaterialViewer`, `FallbackBoundary`.
- `src/components/ui/` is shadcn-generated.

## Content rules (confirmed by the owner, do not loosen)

- Simplified Chinese, concrete and restrained. No unbacked claims ("行业领先", "商业闭环已验证" and the like).
- Never invent education, school, age, awards, clients, user counts, revenue, growth, funding amounts or team size. Never fill in months for year-only entries, and never extend open-ended dates ("起").
- Keep these states separate: code exists, tests pass, internal demo, partial external trial, public launch, commercial results.
- Keep personal contribution separate from team results. NomaCook's AI work was co-developed with a teammate. The companion company's seed round is a company milestone, not 艾伦's achievement, and must stay in its own block.
- The AI companion company stays anonymous everywhere (text, images, video, captions, file names, alt text, metadata). No real company or product name, logo, domain or client.
- No phone number, private repo links, internal URLs, credentials, logs or user data. No résumé download unless a confirmed file exists. No contact form without a real backend. No QR code for WeChat.
- Media without a real asset stays a visible `待补` placeholder naming the project, asset type and any anonymisation need. Never generate fake screenshots, testimonials, logos or numbers. Neon AI is text only. When a real asset is added, set `src` and drop the `待补` wording from its label.
- Do not write private background (looking for stable income, disputes at the previous company) into the site.
- Date ranges are written `2025.10 至 2026.07` (no dash characters in copy).
