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
| `App.jsx` | Root — loader, hero, story popup, page assembly |
| `components/LenisProvider.jsx` | Singleton Lenis instance + GSAP ScrollTrigger bridge. Exports `useLenis()`, `useGsapReveal()`, `getLenis()` |
| `components/OrbMenu.jsx` | Fixed bottom-right 3D nav orb (R3F Canvas + GSAP popup) |
| `components/Work.jsx` | Work experience section — multi-step overlay flow (Moneyview) |
| `components/useWorkflow.jsx` | `useWorkFlow()` hook — state machine (closed → transitioning → categories → detail) for Work overlay |
| `components/Projects.jsx` | Projects section — currently heading + "More coming soon", no project cards |
| `components/Frames.jsx` | Photo gallery (`src/photos/`) with fullscreen viewer and likes |
| `components/LocationBox.jsx` | Location box in the hero, bottom-left (hidden on mobile) |
| `api/visitors.js`, `api/likes.js` | Upstash Redis handlers. Written to live at project-root `/api/`, but currently in `src/api/` |
| `components/Writing.jsx` | Writing section with month-bar visualization |
| `components/PrimaDiagram.jsx` | Pure SVG architecture diagram for the PRIMA product |
| `components/Footer.jsx` | Footer with contact links |

### Key patterns

**Scroll locking in overlays:** When the Work overlay opens, `lenis.stop()` is called. Scrollable overlay panels use `data-lenis-prevent` attribute so Lenis releases native scroll to those elements. Closing calls `lenis.start()`.

**GSAP reveal:** Elements with className `rv` (opacity:0 in CSS) are animated in on scroll via `useGsapReveal()` in `LenisProvider.jsx`. Dynamic/conditional content must NOT use `rv` (it would stay invisible when conditionally rendered after scroll position has passed).

**Cursor pill:** `data-cursor="Label"` on any element shows a floating label pill following the mouse.

**Fonts:** Three custom font families — `Array` (display/headings, from `/fonts/`), `Nippo` (body, from `/fonts/`), `Space Mono` (Google Fonts, labels/meta). CSS is injected as a template literal in `App.jsx`. Known issue: the Nippo `@font-face` rules point to `.woff2` files that don't exist; only `Nippo-Light.otf` is in `public/fonts/`.

**Visitor count:** `useViews()` in `App.jsx` POSTs to `/api/visitors`; if that fails it falls back to a localStorage count seeded at 1247. Likes in `Frames.jsx` use `/api/likes` with a localStorage fallback.

### Work overlay state machine

```
closed → [open()] → transitioning → [transitionDone()] → categories → [select(cat)] → detail
                                         ↑                                  ↑
                                    [back()]  ←─────────────────────────────┘
                                    [close()] closes from any step back to closed
```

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
