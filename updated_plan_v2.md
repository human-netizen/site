# Portfolio plan v2: bring the character back

2026-09-25. Follows [updated_plan.md](updated_plan.md) (v1), which is now built in the working tree.

## Status (2026-09-25)

Built in the working tree (not committed), with these decisions: the factual headline (option 1), pointer glow plus a graph-paper grid in the hero that lights up around the pointer (option A), `NILOY DAS` in capitals, stacked sticky panels, the solve heatmap (later removed at your request, along with the hardest-problem line), and problem-index labels. Deviations from the plan below:

- **More projects** has no pointer-following thumbnail (M11): only one of the three has a screenshot. Rows stretch their titles and turn their arrow on hover instead.
- **"DAS"** is solid Specialist cyan, not outlined: outlined text fails the automated contrast check.
- The **StudyLoop** panel uses the real course-workspace screen; the sign-in page moved into the case study.

Measured: 31/31 Playwright tests pass; first-load JS 1.5 KB gzipped; LCP 0.96 s on a slow-4G phone (the portrait), 0.38 s on desktop; CLS 0. Not yet done: Lighthouse, a real iPhone and Android, a VoiceOver pass.

## 1. Why v1 looks boring

v1 fixed real problems: wrong facts, content hidden until JavaScript ran, a 62 KB animation engine, a sidebar that ate the page, and slogans. But it also threw out the three things that gave the site its identity, and replaced them with nothing:

| What the old site had | What v1 did | Effect |
|---|---|---|
| A large rim-lit cutout portrait bleeding off the right edge, with a warm glow (the best visual asset you have) | Shrank it to a 320px circle on desktop and 176px on phones | The photo became an avatar. The hero has no focal point. |
| Heavy Martian Mono display type (`NILOY` at ~90px) | Archivo everywhere, H1 capped at 64px, all headings the same weight | No contrast in scale. Nothing is loud, so nothing is memorable. |
| Motion on load, on scroll and on hover | Removed all of it, including hover feedback | The page reads like a document, not a site. |
| Depth: glow, layered panels | Flat `#0a0c0e`, hairline borders | No light, no texture, no layering. |
| Big project images in a rail | 16:10 cards inside a 70rem container | The work looks small. |
| — | Every section is the same: centred container, H2, content | No rhythm. No full-bleed moment, no asymmetry. |

v1's motion rule ("no JavaScript animation") was the wrong fix. The problem was never motion. It was motion that **hid content**, **fought the reader** (scroll-jacking, a fake cursor, a 200vh runway) and **cost 62 KB**. v2 brings motion back with rules that prevent those three failures.

### What v2 keeps from v1 (non-negotiable)
- Every fact as corrected (KRIUPC 13th of 47, team counts, CGum team of three, etc.).
- All content in the HTML and visible at first paint, with or without JS. **No element ever starts hidden and waits for a script.**
- `prefers-reduced-motion: reduce` gets the final, static state of everything.
- The native cursor. No scroll-jacking. Native scrolling.
- The content collections, case-study pages, Codeforces pipeline, security headers, sitemap and the 26 Playwright tests.
- WCAG AA contrast, keyboard access, the 12px text floor.

## 2. What good portfolios do in 2026 (research)

- **Awwwards juror notes** on 2026's award winners ([hontran.dev](https://www.hontran.dev/blog/best-award-winning-websites-2026)): the winners use motion heavily but with restraint. By-Kin's transitions "never call attention to themselves yet make the whole thing feel like a single continuous surface". Mat Voyce's kinetic type stretches and snaps letters, but "animation never blocks reading". Uncommon Studio shows that "performance discipline keeps a heavily art-directed page snappy". What the judges call gimmicky: effects bolted on, hard cuts between states, frame drops. What they call good: choreographed transitions, about 60fps on a mid-range phone, and `prefers-reduced-motion` support.
- **Developer portfolios** ([Colorlib's 21](https://colorlib.com/wp/developer-portfolios/), [Awwwards portfolio category](https://www.awwwards.com/websites/portfolio/)): the memorable ones have **one strong hero image or treatment**, **split or asymmetric layouts**, **hover effects that reward pointing** and **individual project pages**. [Brittany Chiang's site](https://brittanychiang.com/) is the most-copied engineer portfolio because of small touches: a soft glow that follows the pointer and list rows that light up on hover. The native cursor stays.
- **The platform caught up.** CSS scroll-driven animations (`animation-timeline: view()`) now run in Chrome, Edge and Safari 26. Firefox still has them behind a flag, so Firefox users get the static version ([cssawwwards guide](https://cssawwwards.com/blog/css-scroll-driven-animations-guide-2026), [Cyd Stumpel](https://cydstumpel.nl/start-using-scroll-driven-animations-today/)). Cross-document view transitions (`@view-transition { navigation: auto; }`) animate page-to-page navigation in a static site with **zero JS** ([Astro docs](https://docs.astro.build/en/guides/view-transitions/), [CSS-Tricks](https://css-tricks.com/cross-document-view-transitions-part-1/)). So most of what GSAP, ScrollTrigger and Lenis did for the old site can now be plain CSS, running off the main thread.

**Takeaway:** go bold on type, image and motion, but make every movement mean something, keep it off the main thread, and never block reading.

## 3. The concept: the contest room

Your story is eight years of competitive programming turning into backend engineering. The old site said this in slogans. v2 says it **through the design system**, borrowing the visual language of a contest judge:

| Contest idea | Where it shows up |
|---|---|
| **Problem indices A, B, C, D** | Section labels: `A · Work`, `B · Contests`, `C · About`, `D · Contact` (mono, in the accent colour). They replace v1's plain headings and the old glowing eyebrow pills. |
| **The rating ladder** | The palette (already). v2 goes further: the hero shows your current rank in its colour, the graph bands tint as the line crosses them, and hover glows use the rank colours. |
| **The scoreboard** | Placements become a scoreboard: large mono ranks, rows that flip in like a standings refresh. |
| **Verdicts** | Small touches only: the copy button says `Copied`, and the 404 page says **"Wrong answer on test 404"**. |
| **Monospace with a width axis** | Martian Mono has a width axis (75–112.5%) we don't use yet. Display type sets wide and stretches or compresses with scroll and hover. This is the site's kinetic signature, and it costs no extra library. |

One idea carried through, instead of effects bolted on.

## 4. Design system changes

### 4.1 Typography

| Role | v1 | v2 |
|---|---|---|
| Display (name, section titles, big numbers, email) | Archivo 700, max 64px | **Martian Mono 800, `font-stretch` 112.5%**, tracking −0.02em. Name: `clamp(4rem, 3rem + 9vw, 10.5rem)`. Section titles: `clamp(2.5rem, 1.5rem + 4vw, 5rem)`. |
| Body, long headings | Archivo | Archivo (unchanged) |
| Labels, data, graph | Martian Mono | Martian Mono 500, width 100% |

Load `@fontsource-variable/martian-mono/standard.css` (weight **and** width axes, 38 KB latin) instead of `wght.css` (23 KB). That's +15 KB, and it pays for the whole kinetic-type system. Archivo stays on the weight-only file (its width file is 90 KB).

**Scale contrast is the point:** the name should be about 10× the body size on desktop. v1 was 3.8×.

### 4.2 Colour, light and texture

Keep the palette and tokens. Add depth:

- **Rim light.** A radial glow behind the portrait: warm amber (`#f0a04b` at 18%, matching the light already in the photo) blending into Specialist cyan at 10%. This is the only warm colour on the site, and it lives only in the hero.
- **Graph paper.** A 1px grid (`--line` at 40% opacity, 48px cells) behind the hero, fading out with a radial mask. It foreshadows the rating graph.
- **Grain.** A static SVG `feTurbulence` noise overlay at 4% opacity over the whole page (inline data URI, about 400 bytes). It stops large dark areas looking flat. Static only, never animated.
- **Surfaces.** Cards get a 1px gradient border (`--line-strong` to transparent) and `--raised` fill. No backdrop blur except on the floating header, where there's actually something behind it.
- **Pointer glow.** On hover, a 400px radial gradient in the accent colour at 8% follows the pointer inside cards (§6, M7).

### 4.3 Layout

- Break the container. The hero and the Work section go **full-bleed**. Text columns stay at 60–72ch.
- **Asymmetric hero:** text on the left 55%, portrait on the right 50%, overlapping in the middle.
- **About** becomes two columns: a sticky display heading on the left, content scrolling on the right.
- Section spacing rises from `clamp(4rem…7rem)` to `clamp(6rem, 4rem + 6vw, 10rem)`. Large type needs air.

## 5. Section by section

### 5.1 Header: floating pill

```
            ┌──────────────────────────────────────────────────────┐
            │ ND   A Work  B Contests  C About  D Contact  [Résumé] │
            └──────────────────────────────────────────────────────┘
```
- Centred, floating 16px from the top, rounded, `--raised` at 70% with `backdrop-filter: blur(12px)` (it floats over the portrait and screenshots, so the blur shows something).
- Transparent with no border over the hero. It gains its fill and border over the first 80px of scroll, using a CSS `scroll()` timeline with no JS.
- **Active-section indicator:** a pill-shaped highlight slides behind the current link. A small `IntersectionObserver` script sets `aria-current`; CSS animates the pill.
- Phones: the same pill, with a compact `ND` mark, a menu button (native `<details>` or a popover) and Résumé.

### 5.2 Hero: full viewport, portrait-led

Desktop (1440px):
```
┌───────────────────────────────────────────────────────────────────────┐
│ ░ graph-paper grid, fading ░         ( floating header )              │
│                                                       ▒▒▒▓▓▓▓▒▒       │
│  SPECIALIST 1428 · MAX 1735 (EXPERT)                ▒▓▓████████▓▒     │
│                                                    ▒▓████████████▓    │
│  NILOY                                             ▓██ portrait ███   │
│  DAS                                               ████████████████   │
│                                                  ████████████████████ │
│  Backend engineer. Java, Spring Boot,            ████████████████████ │
│  PostgreSQL. Eight years of contests.            ████████████████████ │
│                                                  ████████████████████ │
│  [ Email me → ]  [ Résumé ]   GitHub  LinkedIn  Codeforces            │
├──────────────┬───────────────┬───────────────┬────────────────────────┤
│ 66th / 313   │ 1735 max      │ 1,648         │ B.Sc. CSE              │
│ ICPC Dhaka ’25│ Codeforces   │ problems solved│ KUET, 2026            │
└──────────────┴───────────────┴───────────────┴────────────────────────┘
```
- `min-height: 100svh`. The portrait is the cutout at **up to 720px tall**, anchored bottom-right and bleeding off the edge, with the amber/cyan rim light behind it. Serve it with `<Picture>` widths `[480, 720, 960, 1254]`, AVIF, `fetchpriority="high"`. The portrait or the name will be the LCP element.
- `NILOY` / `DAS` on two lines at display size. The rank line above uses the rank colours (Specialist cyan, Expert blue).
- **Proof strip** across the bottom edge: four cells with large mono numbers and small labels. It replaces v1's bordered list.
- ✍️ **Headline copy** (pick or write your own; §9 Q1):
  1. "Backend engineer. Java, Spring Boot, PostgreSQL. Eight years of contests."
  2. "I build backend systems in Java and Spring Boot, and I've spent eight years in contest rooms."
  3. "Backend engineer and ICPC regionalist."

Phone (390px):
```
┌───────────────────────────┐
│ ( ND            ☰  Résumé)│
│        ▒▓▓██████▓▒        │
│      ▒▓████████████▓      │
│      ▓█  portrait  ██     │  portrait: 90vw, rim light,
│     ████████████████      │  fades into the page at its base
│  NILOY ███████████████    │  name overlaps the fade
│  DAS                      │
│  SPECIALIST 1428          │
│  Backend engineer. …      │
│  [ Email me → ][ Résumé ] │
│  ┌──────────┬──────────┐  │
│  │ 66th/313 │ 1735 max │  │  proof strip as a 2×2 grid
│  ├──────────┼──────────┤  │
│  │ 1,648    │ KUET ’26 │  │
│  └──────────┴──────────┘  │
└───────────────────────────┘
```
The phone gets a **big** portrait (about 90% of the width), not a 176px circle. A bottom mask fades it into the background so the name can sit over it.

### 5.3 A · Work: stacked panels

```
 A · WORK
 SELECTED
 PROJECTS
┌─────────────────────────────────────────────────────────────────┐ ← sticky, top: 96px
│  ┌───────────────────────────────┐   StudyLoop                  │
│  │                               │   Solo · Jul 2026–now · Live │
│  │   screenshot in browser frame │   Summary …                  │
│  │   (parallax inside the frame) │   • highlight                │
│  │                               │   • highlight                │
│  └───────────────────────────────┘   Java · Spring Boot · pgvec │
│                                      [Case study →] Live  Code  │
└─────────────────────────────────────────────────────────────────┘
  ┌───────────────────────────────────────────────────────────────┐ ← next panel slides
  │  HexaCraft …                                                  │   up over the last;
                                                                      the last scales to
                                                                      0.94 and dims
```
- Each featured project is a **large panel** (about 80vh, full container width, image about 60%). Panels use `position: sticky` with staggered `top` offsets, so each one slides over the previous as you scroll. The covered panel scales to 0.94 and dims to 50%, driven by a CSS `view()` timeline. Native scroll, no pinning, no JS. Tab order stays top to bottom.
- Images sit in a thin **browser frame** (three dots and the URL in mono): `studyloop-psi.vercel.app`, `github.com/…/hexacraft`. Inside the frame the screenshot drifts about 6% against the scroll.
- Each panel has an accent glow in its own colour: StudyLoop Specialist cyan, HexaCraft Pupil green (terrain), CodeChamp Expert blue.
- Only on screens at least 48rem wide and 44rem tall. Smaller screens get normal stacked cards (still with large images) so tall panels never get cut off.
- **More projects:** a hover-list. Rows with a large mono title, year and stack. On hover (pointer devices only), a small thumbnail follows the pointer and the row indents 8px. With no hover (touch), it's a plain list.
- **Card → case study:** a cross-document view transition. The card image morphs into the case study's hero image and the title morphs into its H1 (`view-transition-name: project-img-<slug>` / `project-title-<slug>`). Zero JS. Browsers without support navigate normally.

### 5.4 B · Contests: the scoreboard

```
 B · CONTESTS
 EIGHT YEARS,
 292 CONTESTS
┌───────────────────────────────────────────────────────────────────────┐
│ Expert    ─────────────────────────────────●peak 1735────────────────│
│ Specialist                         ╱╲╱╲╱╲╱  ╲╱╲╱╲      ╱╲             │  line draws as
│ Pupil                          ╱╲╱╱          ╲╱  ╲╱╲╱╲╱  ●now 1428   │  you scroll
│ Newbie  ╲╱─╲╱────╲╱─────╲╱╲╱╲╱                                        │
│        2018   2019   2020   2021   2022   2023   2024   2025   2026   │
└───────────────────────────────────────────────────────────────────────┘
 ┌ tooltip on hover ─────────────────────┐
 │ <contest name>                         │
 │ <date> · rank <n> · <±delta> → <rating>│
 └────────────────────────────────────────┘

 1428        1735        292         1,648          ← digits roll into place
 current     max         contests    solved

 ▪▪▫▪▪▪▫▫▪▪▪▪▪▪▫▪▪▪▪▪▪▪▪▪▪▪▫▪▪▪▪▪▪▪▪▪▪▪▪▫▪▪  (solves per week, 2018–2026)

 RANK  CONTEST                                  YEAR  TEAM
 66th  ICPC Asia Dhaka Regional (onsite)   /313  2025  kuet_evangelion   ↗
 12th  BUET CSE Fest IUPC                  /114  2024  Bruteforce_Knights ↗
 …
```
- **Rating graph, full width and taller** (about 420px on desktop). The line **draws itself as the section scrolls into view** (`stroke-dashoffset` on a `view()` timeline). The peak and current markers pop in when the line reaches them. The rank bands brighten slightly as the line enters them.
- **Tooltips** on hover (pointer devices): contest name, date, rank and rating change. This needs the pipeline to store `contestName`, `rank`, `oldRating` and `newRating`; `user.rating` already returns them, and [scripts/cf-refresh.mjs](scripts/cf-refresh.mjs) currently drops them. About 1 KB of JS for the hit-testing. Keyboard and screen-reader users keep the data table.
- **Odometer numbers.** Each digit is a column of 0–9 that rolls to its value as the stats scroll into view, on a `view()` timeline so it can never get stuck. Screen readers read a visually hidden copy of the real number; the digit columns are `aria-hidden`.
- **Solve heatmap** (optional, §9 Q5): one cell per week from 2018 to 2026, shaded by the number of problems first solved that week, using the ladder colours. It shows the eight years at a glance. Needs `firstAcceptedAt` per problem from `user.status` (already fetched). Rendered as a static SVG at build time.
- **Placements as a scoreboard.** Big mono ranks (`66th`) and "of 313" in `--ink-3`. Rows flip in with a staggered `rotateX` from −8° when they enter, and highlight on hover. Still a real `<table>`.

### 5.5 C · About

- Two columns. Left: a **sticky** display heading (`C · ABOUT` / `NILOY DAS`) and a small monochrome crop of the portrait. Right: the paragraph, then Education, Leadership and Skills.
- **Timeline** (education and leadership) as a vertical line that **fills with the accent colour as you scroll** (a `scaleY` on a `view()` timeline). Dots light up as the fill passes them. It's the restrained version of the old curved-thread timeline, with no connectors and no alternating sides.
- **Skills** in four groups, each in a card with a large mono group name. No chips.

### 5.6 D · Contact and footer

```
 D · CONTACT

 niloyokasd@gmail.com          ← display size, stretches wider on hover
 [ Copy address ]  Résumé  GitHub  LinkedIn  Codeforces
 Sylhet, Bangladesh · UTC+6 · available now

──────────────────────────────────────────────────────────────
 N I L O Y   D A S                    ← giant wordmark, cropped by the
                                        bottom edge, --ink at 6%
 © 2026 · Codeforces figures as of 25 Sep 2026
```
- The email is the biggest link on the page. On hover or focus, its `font-stretch` goes from 100% to 112.5% over 400ms.
- The copy button morphs to `Copied ✓`, and the check draws in as a stroke animation.
- The footer wordmark gives the page a definite end, like the hero gives it a definite start.

### 5.7 Case study pages
- A hero image in the browser frame (the morph target of the view transition), then a two-column body: a sticky meta sidebar (role, dates, stack, links) and the prose.
- Section headings in display type. Images reveal with a `clip-path` inset on a `view()` timeline.
- "Next project →" at the bottom, with a large image preview and its own view transition.

### 5.8 404
"Wrong answer on test 404", in display type, with the verdict in Codeforces red (`#ff3333` at a contrast-checked tint). Link: "Back to the problem set →".

## 6. Motion system

### 6.1 Rules
1. **Never hide content waiting for a trigger.** Entrance animations are either CSS keyframes that run on load (they work with JS off) or **scroll-driven**, so an element's state is a function of its scroll position and can never get stuck invisible. No `IntersectionObserver` reveals of hidden content.
2. **Compositor-only properties:** `transform`, `opacity`, `clip-path`. Two named exceptions: `stroke-dashoffset` on the graph line and `font-stretch` on the name, the email and section titles (one element at a time, each small).
3. **Every animation lives inside `@media (prefers-reduced-motion: no-preference)`**, and scroll-driven ones also inside `@supports (animation-timeline: view())`. Everything outside those blocks is the finished, static design. It must look designed, not broken.
4. **Durations:** micro 150ms · UI 300ms · entrance 600–900ms · the hero sequence is 1.2s in total, and the name is readable from 0ms (it rises from a mask; it doesn't fade in from nothing).
5. **Easing:** `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)` for entrances; `--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)` for morphs. No bounce, no blur.
6. **Pointer effects only on `(hover: hover) and (pointer: fine)`.**
7. **60fps on a mid-range phone** (DevTools 4× CPU throttle) during scroll, with no long tasks over 50ms.

### 6.2 Inventory

| # | Moment | Trigger | How | JS |
|---|---|---|---|---|
| M1 | Hero name rises out of a mask, line by line, then settles from `font-stretch` 100% to 112.5% | load | CSS keyframes. Lines wrapped at build time in Astro; no runtime text splitting | 0 |
| M2 | Portrait wipes up (`clip-path`), rim light fades in behind it | load | CSS keyframes, 150ms delay | 0 |
| M3 | Proof strip digits roll to their values | load | CSS keyframes | 0 |
| M4 | While scrolling out of the hero: portrait drifts up 10% and scales to 1.05; the name compresses to `font-stretch` 75% | scroll | `view()` timeline, `exit` range | 0 |
| M5 | Header gains fill and border | scroll 0–80px | `scroll()` timeline | 0 |
| M6 | Active nav pill slides to the current section | scroll | IntersectionObserver sets `aria-current`; CSS transition | ~0.5 KB |
| M7 | Pointer glow inside cards and panels | pointermove | Sets `--x`/`--y` custom properties; CSS radial gradient | ~0.3 KB |
| M8 | Section labels and titles rise from a mask | scroll | `view()` timeline, `entry 0–40%` | 0 |
| M9 | Work panels stack; the covered panel scales to 0.94 and dims | scroll | `position: sticky` plus a `view()` timeline | 0 |
| M10 | Screenshot parallax inside browser frames | scroll | `view()` timeline, `translateY` ±6% | 0 |
| M11 | More-projects thumbnail follows the pointer | pointermove | Transform on one `<img>` | ~0.4 KB |
| M12 | Card → case study morph | navigation | `@view-transition { navigation: auto }` plus `view-transition-name` | 0 |
| M13 | Rating line draws; markers pop | scroll | `view()` timeline on `stroke-dashoffset` | 0 |
| M14 | Graph tooltip | pointermove | Nearest-point lookup over 292 points | ~1 KB |
| M15 | Stats odometers | scroll | `view()` timeline | 0 |
| M16 | Scoreboard rows flip in | scroll | `view()` timeline, staggered with `animation-range` | 0 |
| M17 | Timeline line fills; dots light | scroll | `view()` timeline | 0 |
| M18 | Email stretches on hover | hover/focus | `font-stretch` transition | 0 |
| M19 | Link underline sweeps; button arrow nudges 3px | hover/focus | CSS transitions | 0 |
| M20 | Copied ✓ check draws | click | CSS on a state class set by the existing script | 0 |

**Total new JS: about 2.2 KB gzipped,** plus the existing 355-byte copy script, loaded as one module. The old engine was 62 KB.

### 6.3 Still banned, and why
- **Replacing the native cursor** (the old ring cursor): it makes clicking and selecting text less precise. The pointer glow (M7) gives the "the page reacts to me" feeling without that cost.
- **Scroll-jacking** (Lenis, pinned horizontal rails, 200vh runways): it fights the reader's own input and breaks keyboard and anchor navigation.
- **Content that starts invisible and waits for JS:** this is what made the old site blank for no-JS, slow and keyboard users.
- **Blur transitions on text, preloaders, slogans, trait words.**

## 7. Decision: the fluid effect

You added the WebGL fluid yourself (`ccd3fd9 add fluid and custom cursor`), so it matters to you. The old problems were that it painted **over** content, was 1,100 lines loaded on every visit, and ran everywhere. Options:

| Option | What | Cost | Recommendation |
|---|---|---|---|
| **A. Pointer glow only** | M7 in cards, plus a larger soft glow in the hero that trails the pointer with CSS easing | ~0.3 KB | **Recommended.** Gives about 80% of the feeling for almost nothing. |
| **B. Fluid, hero only** | The existing solver, drawn **behind** the portrait and text inside the hero only, in rank colours. Loaded with a dynamic `import()` after `requestIdleCallback`, only on `(pointer: fine)` desktops with `prefers-reduced-motion: no-preference`. Paused when the hero is off screen or the tab is hidden. | ~12 KB gzipped, loaded lazily. First load unchanged. | Fine if you really want it. The rules above make it safe. |
| **C. None** | — | 0 | — |

The custom ring cursor stays out whichever you choose (§6.3).

## 8. Performance and accessibility budget

| Metric | v1 today | v2 budget |
|---|---|---|
| JS on first load (gzipped) | 0.35 KB | **≤ 4 KB** (option B's fluid is a lazy extra ≤ 12 KB, off the critical path) |
| CSS (gzipped) | 4.6 KB | ≤ 18 KB |
| Fonts | 58 KB (2 files) | ≤ 75 KB (Archivo wght 35 KB + Martian Mono wdth+wght 38 KB) |
| LCP, phone, slow 4G | 0.95 s | ≤ 1.5 s (the portrait is bigger now; AVIF at 480w ≈ 25 KB) |
| CLS | 0 | ≤ 0.05 |
| INP | — | ≤ 100 ms |
| Scroll frame rate, 4× CPU throttle | — | no dropped frames in DevTools during a full-page scroll |
| Lighthouse mobile | not run | Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100 |
| Deploy size | 2.2 MB | ≤ 3 MB |

## 9. Decisions only you can make

1. **Headline:** option 1, 2 or 3 from §5.2, or your own words?
2. **Hero effect:** A (pointer glow, recommended), B (fluid behind the hero, lazy) or C (none)?
3. **Name:** `NILOY DAS` in uppercase wide mono (like the old site), or `Niloy Das` in mixed case?
4. **Work:** stacked sticky panels (recommended), or large alternating left/right rows (calmer)?
5. **Solve heatmap** in Contests: yes or no?
6. **Problem-index labels** (`A · Work`) or plain numbers (`01 — Work`)?

## 10. Build plan

Work on a branch, `redesign-v2`. **Commit the v1 working tree to `main` first:** it's all still uncommitted, and it's the baseline to diff and roll back against. While you're at it, delete the old files v1 retired (they're still in the tree: `src/scripts/engine/`, `Sidebar.astro`, `Record.astro`, `Timeline.astro`, `Work.astro`, `src/styles/tokens.css`, `public/img/`). If you choose option B, the fluid solver can be recovered from git history.

| Phase | Work | Files | Estimate |
|---|---|---|---|
| **0. Baseline** | Commit v1; delete the old files; answer §9 | — | 15 min |
| **1. Foundation** | Martian Mono `standard.css`; display tokens; section spacing; motion tokens (`--ease-*`, `--dur-*`); grain overlay; the `@media`/`@supports` scaffolding; `@view-transition` | [global.css](src/styles/global.css), [Base.astro](src/layouts/Base.astro) | 0.5 day |
| **2. Hero** (the largest single improvement; can ship alone) | Full-viewport asymmetric hero; large portrait with rim light and graph paper; display name; rank line; proof strip; M1–M5; floating header with M5/M6 | [Hero.astro](src/components/Hero.astro), [Header.astro](src/components/Header.astro), `src/scripts/nav.ts` | 1 day |
| **3. Work** | Stacked panels; browser frames; per-project accent; hover-list for more projects; M7–M12; case-study hero and "next project" | [Projects.astro](src/components/Projects.astro), [ProjectCard.astro](src/components/ProjectCard.astro), [work/[slug].astro](src/pages/work/[slug].astro), `src/scripts/pointer.ts` | 1 day |
| **4. Contests** | Pipeline: keep `contestName`/`rank`/`oldRating`/`newRating`, and add weekly solve counts; taller graph with M13 and M14; odometers; scoreboard; optional heatmap | [cf-refresh.mjs](scripts/cf-refresh.mjs), [RatingGraph.astro](src/components/RatingGraph.astro), [Contests.astro](src/components/Contests.astro), `src/scripts/graph.ts` | 1–1.5 days |
| **5. About, Contact, footer, 404** | Sticky two-column About; filling timeline; big email; wordmark footer; verdict 404 | [About.astro](src/components/About.astro), [Contact.astro](src/components/Contact.astro), [Footer.astro](src/components/Footer.astro), [404.astro](src/pages/404.astro) | 0.5 day |
| **6. Harden** | Regenerate the OG image to match; new tests (below); Lighthouse; real iPhone and Android; Firefox (static fallback) check; VoiceOver pass | [tests/site.spec.ts](tests/site.spec.ts), [gen-og.mjs](scripts/gen-og.mjs) | 0.5–1 day |

Show the hero (phase 2) before building the rest. If the direction is wrong, it's cheapest to change there.

### Tests to add
- **Reduced motion is truly static:** after load, `document.getAnimations()` has no running animations, and a screenshot matches a reduced-motion baseline.
- **Nothing gets stuck hidden:** with motion on, scroll through the page step by step. Every heading, paragraph and image in the viewport has a computed opacity of 1 and no clip once its entrance range is complete.
- **Firefox fallback:** a Playwright Firefox project where scroll-driven animations are unsupported. All content is visible and the layout matches the static design.
- **Sticky panels:** Tab moves through the Work panels in DOM order, and the focused element is never covered by the next panel (check that its bounding rectangle is on top with `elementFromPoint`).
- **View transitions:** each `view-transition-name` is unique per page, and navigating from a card to its case study and back works with transitions on and off.
- **Budgets:** the first-load JS total is ≤ 4 KB gzipped, and the hero LCP element is the portrait or the name.
- Keep all 26 existing tests.

## Sources
- [10 Best Award-Winning Websites of 2026 (Judged by a Juror), hontran.dev](https://www.hontran.dev/blog/best-award-winning-websites-2026)
- [Awwwards: best portfolio websites](https://www.awwwards.com/websites/portfolio/) · [Awwwards: developer sites](https://www.awwwards.com/websites/developer/)
- [21 Best Developer Portfolio Websites (2026), Colorlib](https://colorlib.com/wp/developer-portfolios/)
- [Brittany Chiang](https://brittanychiang.com/)
- [CSS Scroll-Driven Animations guide (2026), cssawwwards](https://cssawwwards.com/blog/css-scroll-driven-animations-guide-2026) · [Start using scroll-driven animations today, Cyd Stumpel](https://cydstumpel.nl/start-using-scroll-driven-animations-today/)
- [View transitions, Astro docs](https://docs.astro.build/en/guides/view-transitions/) · [Cross-document view transitions: the gotchas, CSS-Tricks](https://css-tricks.com/cross-document-view-transitions-part-1/)
