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

Vite with two plain pages, no framework:
- **Three.js**: the leopard, the world and the climb
- **Lenis**: smooth scroll, **GSAP**: its ticker and easing
- `fflate` (shipped with Three.js) unpacks the leopard in browsers without `DecompressionStream`

## Architecture

The live site is the walk: `index.html` (the story) and `work.html` (the longer page about the work). `vite.config.js` builds only these two. The old React site is still in `src/App.jsx`, `src/components/` and `src/photos/`, but nothing loads or builds it. `sketches/` holds early drafts, also not built.

| File | Role |
|------|------|
| `index.html`, `src/walk/journey.js` | The walk: Sathvik tells the story in the first person while Musu, the snow leopard, walks it on scroll. The leopard never speaks. Order: hello, what inspires them with the Axelrod quote, Moneyview, five data scenes in three areas, a wordless close-up, Mirror, the leap, how Sathvik builds in four steps (`#craft`, at dusk, spoken as subtitles in `#sub`), contact links. `?test` exposes `window.J` for checks |
| `work.html`, `src/walk/jobs.js` | Longer project page, and the short project list the walk uses (`JOBS`, with the numbers shown, and `AREAS`), plus `CRAFT`, the four steps (Need, Strategy, Planning, Implementation) and their subtitle lines; no skills, the resume has those. Only use numbers Sathvik has given or that are in the resume. Lead with impact, never with how slow a first version was |
| `src/walk/leopard.js`, `life.js` | The leopard's body, fur and poses; ears, eyes, breathing and other small movements |
| `src/walk/world.js`, `glass.js` | Mountains, forest and lake; the light falloff across the frame that keeps words readable (`flag()`, no blur), dissolves between shots, glow and sharpness. `vale` turns the low sky to mist during the climb |
| `src/walk/climb.js` | The climb shown while scrolling back: how Musu got up to the ridge. `STEPS` are the nine things Musu stands on (ground, log, rock, two boughs, rock, leaning pine, rock, ridge), `WHEN2` and `SKIES` the light from night to the story's sunrise, `SHOTS` the camera by place in the story |
| `src/walk/views.js` | The view count, used by both pages |
| `src/walk/tools/sculpt_leopard.py`, `pack_leopard.py` | Generate `leopard.json`, `body.bin`, `fur.bin` and `fur-more.bin` |
| `api/visitors.js` | Vercel function that reads the page views from Vercel Analytics. `api/_redis.js` and `api/likes.js` belong to the old site |
| `public/` | `favicon.ico`, `icon-180.png`, `icon-192.png` (Musu's real 3D face, never a drawing: it looked like a cartoon tiger), `preview.jpg` (1200x630, shown when the link is shared) and `resume.pdf` |

**Loading:** phones fetch `body.bin` and `fur.bin` (3.7 MB); computers also fetch `fur-more.bin` (7.2 MB in all). `fur.bin` holds the first 42% of the hairs, the same share as `PHONE` in `leopard.js` and `SHARE` in `pack_leopard.py`: change both together. If loading takes over half a second, the first words show at once on a sunrise gradient (`openWith()`, `greeted`) and only Musu forms from dots afterwards.

**Views:** `views.js` fills every `.views` with "N views". It only shows while the pointer is on the name (a tap on a phone, where it appears under the menu). The number is the page views of the live site in Vercel Analytics, read by `api/visitors.js` with `ANALYTICS_TOKEN` (a Vercel access token in the project's environment variables, server only), when the page opens and again on each hover. If the call fails nothing is shown; never add a made-up fallback. `npm run dev` does not serve `/api`, so the count is hidden locally. Vercel Web Analytics loads from both pages. When the opening changes, take `preview.jpg` again. The link description is "Hey, I’m Sathvik. I build AI products end to end." on both pages, nothing more.

**Open to work:** the one button (`.hire`) is in the menu and on `work.html`. It leads to the contact page of the walk, which says it too. On phones it takes the place of Contact. Mirror says "Work in progress" (`.wip`) until Sathvik says it is done.

**Phones, words and Musu never overlap:** words have the top, Musu the rest. `HEAD` and `HEAD2` in `journey.js` hold how far down the screen Musu's ears are at each place (the same share on every phone), and `clear()` lowers the camera and steps back when a text reaches further down. Measure them again when `CAM` or `SHOTS` change. Check at 360x600, 360x640, 412x780 and 390x664, because a phone's browser bars make the screen shorter than its size on paper.

**The climb is an easter egg:** the last page tells people to scroll back up, as a film subtitle in the lower bar (`#up`, `ending` in `journey.js`). It is hidden with reduced motion, which has no climb.

Words sit directly in the scene: no boxes, panes, cards, haze or blur behind text, and nothing over the lake's reflections. The background only goes soft in the close-ups that have no words (`SOFT`), and Musu stays sharp in them. `flag()` in `glass.js` only limits how bright or dark the scene gets towards the words, and it leaves Musu alone (the leopard is drawn with alpha 0). When a scene or its light changes, measure text contrast against the real pixels (4.5 for small text, 3 for large), including the name and menu.

Musu must read as a snow leopard, not a house cat: one white coat with black marks (no sand or brown), athletic but with a full winter coat, one soft line from the ears down the neck to the hips and from the chin to a low chest (no cut-off head, no defined neck), a full belly, long legs, wide paws, a short, deep, blunt muzzle with the nose low (`MZ` .94: at 1.18 it was a wolf, at .81 a house cat; `DR`), a broad dark leather nose (`noseat()` in Python and the same formula in the skin shader of `leopard.js`: change both), dark streaks and freckles on the snout, clear grey-green eyes with a crisp pupil and a thin dark ring, never yellow or hazy, almond shaped with a pointed inner corner, small cupped ears set wide, a thick tail almost as long as the body (`sculpt_leopard.py` prints body/shoulder and tail/body; keep them near 1.61 and 0.82; `GROW` in `leopard.js` sets the overall size), open rosettes. The fur is long and uneven and gathers in tufts (`gather()`), so the outline is soft; muscles only steer the hair direction (`GUIDE`) and never show as shapes, and the shoulder flows into the neck. The look is a predator's: pale eyes under a low, heavy brow that cuts the top of the eye, dark rims, a steady stare and rare, quick blinks. The eyes move first and the head follows (`life.js`); avoid anything that makes the leopard look sleepy or like a pet.

Musu must never stop in mid-air: `follow()` in `journey.js` always picks a bank. The leopard only ever walks forward, and gathers speed and brakes like a heavy body. After movement changes, stop the scroll at several points across the leap.

Menu links, Back and Forward never walk the leopard through the whole story: `hop()` in `journey.js` is a film cut (words go quiet, the camera pulls wide, letterbox bars close in, one shot dissolves into the next) and Back from another page returns to the exact spot that was left.

Scrolling back is never a reverse walk and never a cut: it is the climb that explains how Musu reached the ridge. After a little more than half a screen, `cross()` dissolves into `climb.js`, seen from the other side: Musu starts on the forest floor at night, leaps from log to rock to trees to rock while the morning comes, and the last leap lands on the ridge at "Hey, I’m Sathvik", where the camera comes round into the opening shot and Musu sits. World x runs from about -75 up to 0, and 0 is exactly where Musu sits in the opening, so the change back to the story is not seen. `climbAt(s)` gives the place for each part of the story, never one in a gap, and a leap always finishes even when the scroll stops. A very fast scroll dissolves ahead, but the last leap is always seen. Scrolling down again dissolves back into the story's own scene at that spot; a smaller step back only brings the words back. The world stays natural, never science fiction. Trees are drawn only around Musu and have fewer boughs far away (`sight()`), because full trees everywhere made frames slow. Check text contrast in both directions, and keep Musu white in every light. Reduced motion stays in the story's scenes. Desktop always has thin film bars, and the long walks and the four steps get the full letterbox (`BARS`); phones only get bars in those moments. The look comes from `grade()` in `glass.js` (teal shadows, amber lights, vignette, grain), one strong light per scene and a cloud bank with a strip of light (`MOOD`), and `TURN` picks which mountains stand behind each scene. A screen under 480px high uses the `low` layout in `build()`.

When a computer cannot keep up, `ease()` thins the fur first, then lowers sharpness. Before blaming the walk for slow frames, run an empty page and the previous version as controls, and close other tabs showing the walk.

### Key patterns

**Scroll, not clicks:** content must never sit behind a click, popup or overlay. Reveal it on scroll. Only real links respond to clicks.

**Fonts:** two families only, Newsreader (display) and Hanken Grotesk (small text), loaded in the head of both pages.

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
