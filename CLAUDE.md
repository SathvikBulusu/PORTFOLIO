# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (Vite, localhost:5173)
npm run build    # Production build
npm run preview  # Preview production build
```

No linter or test runner is configured.

## Stack

React 18 + Vite SPA. Key libraries:
- **Three.js / @react-three/fiber / @react-three/drei** — 3D orb navigation menu
- **GSAP + @gsap/react** — all animations (scroll reveals, transitions, orb entrance)
- **Lenis** — smooth scroll, integrated with GSAP's ticker

## Architecture

The app is a single-page portfolio with a scroll-based layout. All sections are rendered in `App.jsx` and separated into section components.

### Component map

| File | Role |
|------|------|
| `App.jsx` | Root — loader, hero, global CSS, page assembly |
| `components/LenisProvider.jsx` | Singleton Lenis instance + GSAP ScrollTrigger bridge. Exports `useLenis()`, `useGsapReveal()`, `getLenis()` |
| `components/OrbMenu.jsx` | Fixed bottom-right 3D nav orb (R3F Canvas + GSAP popup) |
| `components/Work.jsx` | Moneyview section, scroll only: a sticky stage where a box loads and opens (GSAP scrub), then Prima, then `BuildsWheel` |
| `components/BuildsWheel.jsx` | Curved wheel of names that turns on scroll; the name at the pointer has its story open beside it (AI Agents and Analytics) |
| `components/RootStage.jsx` | Front page canvas: WHY? made of dots, roots that grow down on scroll past four questions, and the gem they end in |
| `components/scroll.js` | `scrub()`, `ramp()` and `usePlain()` helpers for the scroll stages |
| `components/Skills.jsx` | 3D cylinder of skill words |
| `components/Projects.jsx` | Projects section: Mirror, whose name and reflection lock together on scroll |
| `components/Frames.jsx` | Photo gallery (`src/photos/`) with parallax and an optional like button, no lightbox |
| `components/LocationBox.jsx` | Location box in the hero, bottom-left (hidden on mobile) |
| `api/visitors.js`, `api/likes.js` | Vercel functions at the project root, using the Redis client in `api/_redis.js` (database variables are prefixed `august_stone_`; previews count under separate keys) |
| `components/Writing.jsx` | Writing list by month; a post becomes a link once it has a real `href` |
| `components/PrimaDiagram.jsx` | Pure SVG architecture diagram for the PRIMA product |
| `components/Footer.jsx` | Footer with contact links |

### Sketch of the next design

`sketches/` holds standalone pages for the next version of the site. They run on the dev server (`/sketches/journey.html`). `vite.config.js` also builds them for Vercel previews and local builds, but leaves them out when `VERCEL_ENV` is `production`.

| File | Role |
|------|------|
| `sketches/journey.html`, `journey.js` | The walk: Sathvik tells the story in the first person while Musu, the snow leopard, walks it on scroll. The leopard never speaks. Order: hello, what inspires them with the Axelrod quote, Moneyview, five data scenes in three areas, a wordless close-up, Mirror, the leap, how Sathvik builds in four steps (`#craft`, at dusk, spoken as subtitles in `#sub`), contact links. `?test` exposes `window.J` for checks |
| `sketches/work.html`, `jobs.js` | Longer project page, and the short project list both pages use (`JOBS`, with the numbers shown, and `AREAS`), plus `CRAFT`, the four steps (Need, Strategy, Planning, Implementation) and their subtitle lines; no skills, the resume has those. Only use numbers Sathvik has given or that are in the resume. Lead with impact, never with how slow a first version was |
| `sketches/leopard3d/leopard.js`, `life.js` | The leopard's body, fur and poses; ears, eyes, breathing and other small movements |
| `sketches/leopard3d/world.js`, `glass.js` | Mountains, forest and lake; the light falloff across the frame that keeps words readable (`flag()`, no blur), dissolves between shots, glow and sharpness |
| `sketches/leopard3d/climb.js` | The climb shown while scrolling back: how Musu got up to the ridge. `STEPS` are the nine things Musu stands on (ground, log, rock, two boughs, rock, leaning pine, rock, ridge), `WHEN2` and `SKIES` the light from night to the story's sunrise, `SHOTS` the camera by place in the story |
| `sketches/tools/sculpt_leopard.py` | Generates `leopard.bin` and `leopard.json` |

Words sit directly in the scene: no boxes, panes, cards, haze or blur behind text, and nothing over the lake's reflections. The background only goes soft in the close-ups that have no words (`SOFT`), and Musu stays sharp in them. `flag()` in `glass.js` only limits how bright or dark the scene gets towards the words, and it leaves Musu alone (the leopard is drawn with alpha 0). When a scene or its light changes, measure text contrast against the real pixels (4.5 for small text, 3 for large), including the name and menu.

Musu must read as a snow leopard, not a house cat: one white coat with black marks (no sand or brown), athletic but with a full winter coat, one soft line from the ears down the neck to the hips and from the chin to a low chest (no cut-off head, no defined neck), a full belly, long legs, wide paws, a short, deep, blunt muzzle with the nose low (`MZ` .94: at 1.18 it was a wolf, at .81 a house cat; `DR`), a broad dark leather nose (`noseat()` in Python and the same formula in the skin shader of `leopard.js`: change both), dark streaks and freckles on the snout, clear grey-green eyes with a crisp pupil and a thin dark ring, never yellow or hazy, almond shaped with a pointed inner corner, small cupped ears set wide, a thick tail almost as long as the body (`sculpt_leopard.py` prints body/shoulder and tail/body; keep them near 1.61 and 0.82; `GROW` in `leopard.js` sets the overall size), open rosettes. The fur is long and uneven and gathers in tufts (`gather()`), so the outline is soft; muscles only steer the hair direction (`GUIDE`) and never show as shapes, and the shoulder flows into the neck. The look is a predator's: pale eyes under a low, heavy brow that cuts the top of the eye, dark rims, a steady stare and rare, quick blinks. The eyes move first and the head follows (`life.js`); avoid anything that makes the leopard look sleepy or like a pet.

Musu must never stop in mid-air: `follow()` in `journey.js` always picks a bank. The leopard only ever walks forward, and gathers speed and brakes like a heavy body. After movement changes, stop the scroll at several points across the leap.

Menu links, Back and Forward never walk the leopard through the whole story: `hop()` in `journey.js` is a film cut (words go quiet, the camera pulls wide, letterbox bars close in, one shot dissolves into the next) and Back from another page returns to the exact spot that was left.

Scrolling back is never a reverse walk and never a cut: it is the climb that explains how Musu reached the ridge. After a little more than half a screen, `cross()` dissolves into `climb.js`, seen from the other side: Musu starts on the forest floor at night, leaps from log to rock to trees to rock while the morning comes, and the last leap lands on the ridge at "Hey, I am Sathvik", where the camera comes round into the opening shot and Musu sits. World x runs from about -75 up to 0, and 0 is exactly where Musu sits in the opening, so the change back to the story is not seen. `climbAt(s)` gives the place for each part of the story, never one in a gap, and a leap always finishes even when the scroll stops. A very fast scroll dissolves ahead, but the last leap is always seen. Scrolling down again dissolves back into the story's own scene at that spot; a smaller step back only brings the words back. The world stays natural, never science fiction. Trees are drawn only around Musu and have fewer boughs far away (`sight()`), because full trees everywhere made frames slow. Check text contrast in both directions, and keep Musu white in every light. Reduced motion stays in the story's scenes. Desktop always has thin film bars, and the long walks and the four steps get the full letterbox (`BARS`); phones only get bars in those moments. The look comes from `grade()` in `glass.js` (teal shadows, amber lights, vignette, grain), one strong light per scene and a cloud bank with a strip of light (`MOOD`), and `TURN` picks which mountains stand behind each scene. A screen under 480px high uses the `low` layout in `build()`.

When a computer cannot keep up, `ease()` thins the fur first, then lowers sharpness. Before blaming the walk for slow frames, run an empty page and the previous version as controls, and close other tabs showing the walk.

### Key patterns

**Theme:** getting to the root of things (games, tech, business, good products). The front page opens on a question, not a name, and gives away little about work; his name stays small in the corner.

**Scroll, not clicks:** content must never sit behind a click, popup or overlay. Reveal it on scroll. Only real links, the optional photo like and the touch menu respond to clicks.

**Scroll stages:** a tall section with a `position:sticky` screen inside, driven by `scrub(trigger, draw)`. Every stage needs a plain version, used when `usePlain()` is true (reduced motion or a very short screen), and its words must exist as real text, not only on a canvas. Mark dark sections with `data-dark` so the orb label turns light.

**GSAP reveal:** Elements with className `rv` (opacity:0 in CSS) are animated in on scroll via `useGsapReveal()` in `LenisProvider.jsx`. Dynamic/conditional content must NOT use `rv` (it would stay invisible when conditionally rendered after scroll position has passed).

**Cursor pill:** `data-cursor="Label"` on any element shows a floating label pill following the mouse.

**Fonts:** Three custom font families — `Array` (display/headings, from `/fonts/`), `Nippo` (body, from `/fonts/`), `Space Mono` (Google Fonts, labels/meta). CSS is injected as a template literal in `App.jsx`. Nippo has one file, `Nippo-Light.otf`, used for all body text.

**Visitor count:** `useViews()` in `App.jsx` calls `/api/visitors`. A browser counts once as a visitor and once per tab session as a visit. If the call fails, no number is shown; never add a made-up fallback. `npm run dev` does not serve `/api`, so the count is hidden locally. Likes in `Frames.jsx` use `/api/likes` with a localStorage fallback. Vercel Web Analytics loads from `index.html`.

## Working rules

- After every change, plan, decision or branch, update the Notion page "AT23 Portfolio: Context, Plan and Change Log" (under PROHUB → My Portfolio Website). Add a change log row with date, change, files, branch/commit and how it was checked, and keep the plan and open questions current.
- Keep this file in step with the code when components are added, renamed or removed.

### Branching and deployment

Vercel is connected to the GitHub repo, so pushing to GitHub can deploy. Treat `main` as the live site.

- Never commit directly to `main`. Every change starts on its own branch from `main`: `feat/<name>`, `fix/<name>` or `chore/<name>`.
- One branch on its own: build and test it there, show before/after screenshots, then merge to `main` once Sathvik approves.
- Two or more branches going out together: merge them into a temporary `testing` branch cut from the latest `main`, then build and check them together. Fix problems on the original branch and merge again. Once approved, merge `testing` into `main` and delete it.
- Before any merge to `main`: `npm run build` passes, the page is checked at desktop and mobile sizes, and the Vercel preview is checked if the branch was pushed.
- Ask Sathvik before pushing or merging to `main`.

### Before/after screenshots

- For every visual change, capture the affected section before (from `main`) and after (from the branch), at the same size and scroll position, on desktop and mobile. Show both to Sathvik.
- Save them in `screenshots/<branch-name>/` as `<section>-<desktop|mobile>-<before|after>`. The folder is local only; do not commit it.
