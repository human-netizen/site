# niloy.is-a.dev

My portfolio. One static page — Astro, GSAP, Lenis, no framework runtime.

Live at **[niloy.is-a.dev](https://niloy.is-a.dev)**

## Run it

```bash
npm install
npm run dev       # localhost:4321
npm run build     # → dist/
npm run preview   # serve dist/
```

Needs Node 22.12 or newer.

## Structure

Everything on the page comes out of one typed file — identity, Codeforces
figures, projects, timeline, contest placements. The components read from it, so
nothing is written into markup twice.

```
src/
├─ content/site.ts        all page content
├─ pages/index.astro
├─ layouts/Base.astro
├─ components/            Sidebar · Hero · Record · Work · Timeline · Contact
├─ styles/tokens.css      palette, type scale, shared primitives
└─ scripts/
   ├─ main.ts             boot, Lenis, nav state, resize
   └─ engine/             split · intro · ghost · scroll
```

## Why it looks like this

The palette is the Codeforces rating ladder. Specialist cyan `#26c9c0` is the
accent because it's my current rank; Expert blue `#4f7cff` is my peak. Dark by
choice — I wanted a terminal, not a document.

Martian Mono for display and data, Archivo for body, both self-hosted through
Fontsource so there's no CDN request at runtime. Every dimension is a `clamp()`,
which leaves the layout viewport-locked with no desktop breakpoints — just one
switch at 900px for mobile.

## Motion

The hero plays a ~2.6s entrance on load. As you scroll it, the sidebar's
elements start at hero scale and morph back into the rail: each is measured
against an invisible ghost sitting in the hero grid, then scrubbed home. Nothing
is cloned or re-parented mid-flight, so the sidebar is interactive the moment it
lands. Below the fold the sections reveal on scroll — masked lines, counters
that roll into place, contest bars, and a work rail that pins and runs sideways.

None of it is load-bearing. The page renders without JavaScript, and
`prefers-reduced-motion` skips the intro, the morph and the horizontal rail
outright — Lenis never initialises at all.
