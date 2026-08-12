# Portfolio — Niloy Das

Astro + GSAP + Lenis. One static page, no framework runtime.

```bash
npm run dev       # localhost:4321
npm run build     # → dist/
npm run preview   # serve dist/
npx astro check   # typecheck
```

## Editing content

**Everything you'll want to change lives in one file: [`src/content/site.ts`](src/content/site.ts).**
Identity, stats, projects, timeline, skills, contest placements. It's typed, so your
editor flags anything missing. No component edits needed for routine updates.

## Structure

```
src/
├─ content/site.ts        ← the only file you normally edit
├─ pages/index.astro
├─ layouts/Base.astro
├─ components/            Sidebar · Hero · Record · Work · Timeline · Contact
├─ styles/tokens.css      palette, type scale, shared primitives
└─ scripts/
   ├─ main.ts             boot, Lenis, anchors, nav state, resize
   └─ engine/
      ├─ split.ts         SplitText helpers + mask wrapping
      ├─ intro.ts         hero entrance timeline
      ├─ ghost.ts         hero → sidebar FLIP morph
      └─ scroll.ts        reveals, counters, bars, rail, spine
```

## Design system

**Palette: the Codeforces rating ladder.** Specialist cyan `#26c9c0` is the primary accent
because it's Niloy's current rank; Expert blue `#4f7cff` is the peak. Committed dark — a
terminal, not a document.

**Type.** Martian Mono Variable for display and data, Archivo Variable for body. Both
self-hosted via Fontsource; no CDN request at runtime.

**Sizing.** Every dimension is `clamp(rem-floor, Nvw, rem-ceiling)`. The layout is
viewport-locked and has no desktop breakpoints — only a single mobile switch at 900px.

## Motion

| Module | What it does |
|---|---|
| `intro.ts` | ~2.6s hero entrance. Wordmark letters climb out of masks, then headline / rail / cards / traits / CTA / paragraphs cascade, each starting near 50% of the previous stage. |
| `ghost.ts` | The signature effect. Sidebar elements are measured against invisible hero-scale "ghosts", start at the ghost's box, then scrub back to their own over the first 45% of the hero. Two-phase read-then-write, so no layout thrash. |
| `scroll.ts` | Label unroll (`width: 0 → auto`), masked line reveals, character scrub, slot-machine counters, contest bars, pinned horizontal work rail, timeline spine draw. |

**Ghost pairs are declared in markup**, not in JS:

```html
<div data-ghost-real="wordmark" data-ghost-mode="box">   <!-- sidebar -->
<div data-ghost="wordmark">                               <!-- hero -->
```

`data-ghost-mode="box"` animates width/height; the default `scale` animates transforms.

## Accessibility & fallbacks

- Elements the intro animates carry `[data-intro]` and are hidden in CSS. If JS never runs,
  a `.no-js` rule reveals them — **the page is never blank without JavaScript.**
- `prefers-reduced-motion` skips the intro, ghost morph and horizontal rail entirely, and
  Lenis is not initialised at all.
- Below 900px the rail stacks vertically, the sidebar becomes a top bar, and the ghost
  engine is disabled rather than reflowed.
- Skip link, visible focus rings, real `<details>` disclosure for timeline popups.

## Known gaps

- **Project screenshots** — cards currently render a generated placeholder. Drop images in
  `public/img/` and add `img:` to the project entries in `site.ts`.
- **GymRunner blurb** is a neutral placeholder.
- **StudyLoop is labelled "In progress"** deliberately.
