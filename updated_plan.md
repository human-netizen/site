# Portfolio overhaul plan

| | |
|---|---|
| Site | https://niloy.is-a.dev (Vercel). The live HTML is byte-identical to a fresh build of `main` @ `e9d9a0a`. |
| Audit date | 2026-09-24 |
| Evidence | Screenshots and the scripts that produced them are in [docs/audit-2026-09-24/](docs/audit-2026-09-24/). That folder is local-only because `docs/` is listed in `.git/info/exclude`. |

## Status (2026-09-25)

Phases 2 to 5 are implemented in the working tree (not committed). Phase 1 was skipped because the rebuild replaces everything it patched. Your §11 answers are applied, with these results from checking the sources:

- KRIUPC 2024 shows 13th of 47 on its standings page, so the site says 13th. Your résumé still says 3rd.
- CGum has three contributors, not two.
- Team counts for every placement come from the linked standings pages.

Still open: deleting the old engine, components and `public/img/` files (see the final message), a cited-answer screenshot for StudyLoop, and the Lighthouse run.

## How to read this

- **Section 1** is the summary. **Sections 3–4** list what is broken and what reads as AI slop, each with evidence and file references. **Section 5** describes the target design. **Sections 6–8** are the add / remove / update lists. **Section 9** is the phased build plan, **Section 10** is the release checklist, and **Section 11** lists the questions only you can answer.
- **Priority:** **P0** means broken or misleading on the live site today. **P1** is a major UX, accessibility or performance problem. **P2** is polish.
- **Verified** means reproduced in headless Chrome 153 against a production build, or checked against the Codeforces or GitHub APIs on 2026-09-24. Anything I could not verify is labelled as such. Appendix A lists every check and its result.
- One claim from my code reading was **disproved** at runtime and is not in this plan: the timeline's curved connectors line up exactly with the cards.

---

## 1. Summary

### What is good
- One typed content file ([src/content/site.ts](src/content/site.ts)) feeds every component.
- The palette idea is genuinely yours: the Codeforces rating ladder, with cyan for your current rank (Specialist) and blue for your peak (Expert).
- **The data is accurate.** Every Codeforces figure matches the API today: 1428 current, 1735 peak, 292 rated contests, 1,648 solved, hardest 2700, and the per-year counts. All 16 outbound links resolve.
- The projects are real, and two have become much stronger than the site shows (StudyLoop and HexaCraft, see P0-9).
- Astro static output on Vercel. Hashed assets are already cached as immutable, HTML is served with brotli, and layout shift is fine (CLS 0.014 on a throttled phone).

### What is wrong, at the root
1. **The design is a rebuild of someone else's site.** [docs/heynesh-teardown.html](docs/heynesh-teardown.html) is a "build spec … enough detail to reconstruct" heynesh.com, the portfolio of Nenad Popadic, a Webflow developer. The site implements that spec almost section by section:
   - the hero that collapses into a sidebar through a ghost/FLIP engine, with a 200vh runway
   - the tech marquee. The code comment calls it "the equivalent of the reference site's client-logo strip" ([Sidebar.astro:4-5](src/components/Sidebar.astro#L4-L5)).
   - the pinned horizontal work rail, with "dim the field, light the target" hover ([Work.astro:220](src/components/Work.astro#L220))
   - the character-scrub sentence, slot-machine counters, eyebrow pills whose width animates from 0 to auto, and glass panels blurred at 15px
   - the same Lenis settings (duration 0.4 and the same easing function)
   - `.claude/settings.json` still whitelists fetching heynesh.com.
2. **The copy was AI-drafted, and it reads that way.** [PROFILE.md](PROFILE.md) marks the hero heading, kicker, blurb, tagline, the five trait words and the project blurbs as "✍️ PROPOSED". They shipped nearly verbatim, and the site contains 18 em dashes.
3. **The motion engine breaks the basics.** About 47% of the source is animation and pointer effects: 2,179 of 4,625 non-blank lines. A WebGL fluid simulation, its canvas fallback and a custom cursor account for 1,431 of those lines. Verified results:
   - For reduced-motion users and without JavaScript, all 12 numbers and years are blank.
   - The navigation is invisible and unfocusable when the page loads.
   - Keyboard Tab skips 27 controls, including all six project cards.
   - Phones get a 527px-wide page on a 390px screen.
   - A window snapped to half-screen, or exactly 900px wide, renders a broken layout.
   - The contact email breaks mid-word.
   - Most secondary text is 9–11px at 1440×900.
4. **The strongest evidence is missing or undersold.**
   - StudyLoop now has a live demo, 32 migrations and 93 backend test classes. The card links none of that and shows an empty form.
   - HexaCraft's defining feature (hexagonal-prism voxels) isn't mentioned.
   - There is no résumé, no About paragraph and no leadership section.
   - The page never shows your full name (apart from the footer ©) or your job title. `identity.role` is never rendered.

### Recommendation
- **Now (a few hours):** ship the Phase 1 hotfixes in §9. The broken version is what recruiters see today.
- **Then:** replace the choreography with a fast, content-first build. Keep Astro, the data, the palette and the dark theme. Delete the engine along with `gsap` and `lenis`. Make one meaningful element the signature: **your real Codeforces rating graph, drawn in the ladder colours.** Lead with StudyLoop as a case study, add a résumé, and rewrite the copy in your own words (rules in Appendix D).

---

## 2. Keep

- [src/content/site.ts](src/content/site.ts) as the single source of truth. Its shape changes in §8, and projects later move to a content collection.
- The ladder palette tokens in [src/styles/tokens.css:34-47](src/styles/tokens.css#L34-L47), and the dark ground and ink scale (with the one contrast fix in §5.5).
- The verified data: the `cf` block, `placements` with their standings links, and `timeline` facts.
- Archivo and Martian Mono through Fontsource. Only their roles change (§5.4).
- The portrait (a good cutout), the real StudyLoop, CodeChamp and HexaCraft screenshots (to be replaced with better ones, §5.8), and the idea of an honest status chip.
- Vercel hosting and the `site` value in [astro.config.mjs](astro.config.mjs).

---

## 3. Broken or misleading today (verified)

### 3.1 P0 overview

| ID | Problem | Who it hurts | Evidence |
|---|---|---|---|
| P0-1 | Stats, figures and timeline years are blank; screen readers hear "0123456789…" | reduced-motion users, no-JS visitors, link previews and crawlers that don't run JS, screen-reader users | [09](docs/audit-2026-09-24/09-reduced-motion-blank-figures.png), [10](docs/audit-2026-09-24/10-nojs-portrait-over-content.png) |
| P0-2 | Nav, social links, email and tagline are invisible and unfocusable at page load (desktop) | every desktop visitor | [01](docs/audit-2026-09-24/01-desktop-scroll0-no-nav.png) |
| P0-3 | 27 controls unreachable by Tab; the skip link doesn't move focus; focus scrolls the rail sideways | keyboard and screen-reader users | Tab log, Appendix A |
| P0-4 | Hero headline hidden about 1.9s on slow phones, which don't even play the intro | mobile visitors | timing, Appendix A |
| P0-5 | Phone document is 527px wide on a 390px screen | mobile visitors | measurement, Appendix A |
| P0-6 | Layout breaks at exactly 900px and after resizing across 900px | anyone who snaps a window to half-screen | [12](docs/audit-2026-09-24/12-exactly-900px-broken.png), [13](docs/audit-2026-09-24/13-resized-1440-to-720-broken.png) |
| P0-7 | The email splits mid-word in Contact; the heading wraps to 5 lines | everyone, at the point of contact | [07](docs/audit-2026-09-24/07-desktop-contact-email-break.png) |
| P0-8 | Wrong domain in the site data, Astro-logo favicon, no canonical, no share image, no robots or sitemap | search and link sharing (LinkedIn, X) | curl checks, Appendix A |
| P0-9 | Projects undersold or misrepresented; two fake "screenshots" | recruiters | [05](docs/audit-2026-09-24/05-desktop-work-start.png), [06](docs/audit-2026-09-24/06-desktop-work-mid-placeholders.png), [14](docs/audit-2026-09-24/14-gymrunner-card-crop.png) |
| P0-10 | Hero CTAs misaligned by 12px at rest, overlapping mid-scroll | desktop visitors | [01](docs/audit-2026-09-24/01-desktop-scroll0-no-nav.png), [02](docs/audit-2026-09-24/02-desktop-hero25-ctas-overlap.png) |

### 3.2 P0 details

**P0-1: numbers and years blank without the animation path**
- **Evidence:**
  - The shipped HTML has 12 empty elements, e.g. `<dd data-count="1648"></dd>`: sidebar stats, Record figures, timeline years.
  - With `prefers-reduced-motion: reduce`, all 12 render as `""`. With JS off, the same.
  - When the counters do build, the DOM text of "1648" becomes `0123456789` four times, and screen readers read it.
- **Cause:** the value lives only in `data-count`. [main.ts:117-122](src/scripts/main.ts#L117-L122) returns early for reduced motion without calling `initCounters()` ([main.ts:138](src/scripts/main.ts#L138)). Markup: [Sidebar.astro:33](src/components/Sidebar.astro#L33), [Record.astro:42-45](src/components/Record.astro#L42-L45), [Timeline.astro:24](src/components/Timeline.astro#L24).
- **Fix:** render the formatted number as text (`{cf.solved.toLocaleString('en-US')}`) and drop the slot counter. The README's claim that "the page renders without JavaScript" is false until this is fixed.

**P0-2: navigation hidden at page load (desktop)**
- **Evidence:**
  - At scroll 0 these are all `visibility:hidden`: menu, socials, tagline, credential, marquee and email.
  - They fade in only between 30% and 50% of the 1,800px hero runway.
- **Cause:** [heroScroll.ts:131-138](src/scripts/engine/heroScroll.ts#L131-L138) tweens every `[data-late]` from `autoAlpha: 0`. The attributes are at [Sidebar.astro:16](src/components/Sidebar.astro#L16), [26](src/components/Sidebar.astro#L26), [44](src/components/Sidebar.astro#L44), [53](src/components/Sidebar.astro#L53), [64](src/components/Sidebar.astro#L64) and [70](src/components/Sidebar.astro#L70).
- **Fix:** the nav must be visible and focusable from the first paint. In the rebuild it becomes a plain header.

**P0-3: keyboard access**
- **Tab from the top of the page** reaches 9 stops: skip link → NILOY → Hire me → See the work → dragoonSlayer → email → GitHub → Codeforces → LinkedIn → end.
- **Never reached (27 controls):**
  - 5 nav links, 3 sidebar socials and the copy-email button
  - 6 placement links
  - 6 project cards
  - 6 "Read more" toggles
- **Cause:** decorative reveals start from `autoAlpha: 0`, which is `visibility:hidden`, and so unfocusable until the element scrolls into view:
  - [scroll.ts:41-58](src/scripts/engine/scroll.ts#L41-L58) (placements, skills)
  - [scroll.ts:190-209](src/scripts/engine/scroll.ts#L190-L209) (cards 3–6 stay hidden until the horizontal tween reaches them)
  - [threads.ts:118-133](src/scripts/engine/threads.ts#L118-L133) (timeline cards)
  - [heroScroll.ts:131-138](src/scripts/engine/heroScroll.ts#L131-L138)
- **Skip link:** Enter scrolls to `#work`, but focus stays on the link, and the next Tab goes back to NILOY at the top. [main.ts:49-61](src/scripts/main.ts#L49-L61) calls `preventDefault()` and never moves focus. The link also says "Skip to work" instead of skipping to the main content ([Base.astro:59](src/layouts/Base.astro#L59)).
- **Work rail:**
  - At the start of the pinned rail, cards 4–6 are hidden, so Tab jumps from card 3 straight to the contact email.
  - When the cards are visible, tabbing to card 5 scrolls `.work-inner` sideways by 1,051px, because `overflow:hidden` is still programmatically scrollable ([Work.astro:78](src/components/Work.astro#L78)). That desyncs it from the GSAP transform.
- **Fix:**
  - Never use `visibility:hidden` for decoration.
  - For in-page links, move focus to the target (`tabindex="-1"` plus `focus({preventScroll:true})`).
  - Remove the horizontal rail.

**P0-4: hero headline hidden until JS boots, on phones too**
- **Evidence:** on a phone with the "slow 4G" profile (150ms RTT, 1.6 Mbps), the stylesheet applies at 943ms, fonts load at 1,731ms, and the module boots and the H1 appears at 2,845ms. That is about 1.9s of a styled page with no headline.
- **Cause:**
  - [tokens.css:331-334](src/styles/tokens.css#L331-L334) hides every `[data-intro]` at all widths.
  - It's revealed only after the module loads and `document.fonts.ready` resolves ([main.ts:163-181](src/scripts/main.ts#L163-L181)).
  - On phones, `boot()` then just calls `skipIntro()` ([main.ts:153-155](src/scripts/main.ts#L153-L155)).
  - A 5-second failsafe in [Base.astro:53-55](src/layouts/Base.astro#L53-L55) is the only backstop.
- **Fix:** hide nothing that JavaScript must reveal. As a hotfix, scope the rule to `@media (min-width: 901px) and (prefers-reduced-motion: no-preference)`.

**P0-5: phone page wider than the screen**
- **Evidence:** at 390×844, `scrollWidth` is 527 against a `clientWidth` of 390, so the page can be dragged sideways.
  - Hiding `.glow` brings it to 425.
  - Hiding `.glow` and `.portrait` brings it to 390.
- **Cause:** [Hero.astro:355](src/components/Hero.astro#L355) sets `--portrait-size: 118vw`, and the glow's `::before` is `scale(1.7)` of that ([Hero.astro:130-143](src/components/Hero.astro#L130-L143)). `body { overflow-x: clip }` doesn't contain it.
- **Fix:** hotfix with `@media (max-width: 900px) { .hero { overflow: clip; } }`. `clip` keeps `position: sticky` working, unlike `hidden`. In the rebuild, show a crisp small portrait on phones instead of a 72 KB image at 22% opacity with a 22px blur.

**P0-6: breakpoint and resize**
- **Exactly 900px:**
  - CSS treats 900px as mobile (`max-width: 900px`), but JS treats it as desktop (`innerWidth >= 900`, [main.ts:24-25](src/scripts/main.ts#L24-L25)).
  - Result: nav and socials hidden, desktop scroll effects applied to the mobile layout, and a giant blurred portrait over the headline ([12](docs/audit-2026-09-24/12-exactly-900px-broken.png)).
  - At 899px everything is fine.
- **Resize 1440 → 720 (window snapped to half-screen):**
  - The FLIP transforms stay applied: the wordmark is at `scale 2.98`, and "Hire me" and the stats card float over the headline.
  - The nav stays hidden, and a pin-spacer remains ([13](docs/audit-2026-09-24/13-resized-1440-to-720-broken.png)).
  - The resize handler only rebuilds when the result is still desktop ([main.ts:189-207](src/scripts/main.ts#L189-L207)).
- **Fix:** use one media query shared by CSS and JS (`matchMedia('(min-width: 901px)')`). If GSAP stays, create everything inside `gsap.matchMedia()` so it is torn down automatically. The rebuild removes the problem.

**P0-7: Contact breaks the email**
- **Evidence:** at 1440px the address renders as "niloyokasd@gma / il.com", and "Open to backend and systems roles." wraps to 5 lines.
- **Cause:** `.cta-block { max-width: 30ch }` ([Contact.astro:87-89](src/components/Contact.astro#L87-L89)) is measured in the 15px body font, about 250px. The email is set in 23px mono and is wider than that, and `overflow-wrap: anywhere` ([Contact.astro:119](src/components/Contact.astro#L119)) lets it break inside the word.
- **Fix:** remove the block's max-width (limit the heading instead), and set `overflow-wrap: normal` on `.mail`.

**P0-8: metadata and brand assets**
- `meta.url` is `https://niloydas.dev` ([site.ts:292](src/content/site.ts#L292)). That domain does not resolve. The live site is `niloy.is-a.dev` ([astro.config.mjs](astro.config.mjs)), and `meta.url` isn't used anyway.
- `/favicon.ico` and `/favicon.svg` are Astro's default logos, and they are served live. The page declares a data-URI icon ([Base.astro:27-30](src/layouts/Base.astro#L27-L30)), which crawlers generally don't use, so the Astro logo is what shows up elsewhere.
- `twitter:card` is `summary_large_image` with no image, and there is no `og:image`, `og:url` or canonical ([Base.astro:22-25](src/layouts/Base.astro#L22-L25)). LinkedIn and X previews therefore have no image.
- `/robots.txt` and `/sitemap.xml` return 404 on the live site.
- **Fix:** §6, "SEO & sharing".

**P0-9: projects undersold or misrepresented** (checked against the GitHub API today)

| Project | What the site shows | What is true now | Action |
|---|---|---|---|
| StudyLoop | An empty "Your courses" form. Links GitHub only. Status chip "In progress". | Live at https://studyloop-psi.vercel.app (200). Repo pushed 2026-09-18. It has 32 Flyway migrations (including chunk embeddings, full-text and trigram search) and 93 backend `*Test.java` classes. A `retrieval/` package covers reranking, HyDE, query expansion and intent classification. Chat has a `ConfidenceGate`, citations and a stream service. There are also quizzes, flashcards, study guides, Docker plus `docker-compose`, and CI. | Make it the lead case study. Link the demo. Use a screenshot of a cited answer. **PROFILE.md §3.1 is out of date**: those features now exist. Confirm the details before publishing (§11). |
| HexaCraft | "Voxel sandbox … chunked world rendering, inventory, crafting recipes and a full tool set." The image reads as Minecraft at eye level, with a Steve-like avatar. | README: "the voxels are **hexagonal prisms**, not cubes", plus day/night, weather, mobs, a drivable vehicle, and a Phong/Gouraud lighting toggle in hand-written GLSL. It has 10 captioned screenshots (`docs/img/hex-geometry.png` shows the hex tiling at a glance). | Rewrite the blurb around the hex prisms. Use `hex-geometry.png` or `hero.png`. |
| GymRunner | Blurb: "A Flutter fitness application, built for iOS, Android and desktop targets." The image is light-theme text cropped mid-sentence ([14](docs/audit-2026-09-24/14-gymrunner-card-crop.png)). | README: "An offline-first Flutter workout tracker — build programs, run them set by set with a rest timer, and keep your whole training history on-device." It has `docs/demo.gif`. | Use the README description and a frame from the demo GIF. Move it to "More projects". |
| CGum | A fake generated "chat" screenshot ([public/img/work-05.svg](public/img/work-05.svg)). Listed under "Six things I built". | A two-person project in a collaborator's repo (`Faysal-star/CGum`) with no README (the API returns 404). | Label it as team work and state your part, or drop it. Real screenshot or none. |
| CF Problem Navigator | A fake generated screenshot with invented problem IDs inside macOS window chrome ([public/img/work-06.svg](public/img/work-06.svg)). | The repo README calls it "Codeforces Problem Manager" (JavaFX). | Align the name. Real screenshot or none. |
| CodeChamp | The href uses `laravel-project` ([site.ts:183](src/content/site.ts#L183)), which now redirects to `human-netizen/CodeChamp`. The screenshot is the marketing hero. | Created 2024-04-30. The README lists the articles, battles and C++ judge. | Update the URL. Screenshot the battle or verdict screen. Add the year. |

The fake SVGs were generated by [scripts/gen-placeholders.mjs](scripts/gen-placeholders.mjs), whose header says "Replace with real screenshots when they exist."

**P0-10: hero CTAs misaligned**
- **Evidence:** at rest, "Hire me" has `top=528` and "See the work" has `top=540`. At 25% of the hero they overlap diagonally.
- **Cause:** box-mode FLIP animates `width` and `height` ([ghost.ts:68-76](src/scripts/engine/ghost.ts#L68-L76)). That changes the first CTA's layout height and pushes the second one down after its offset was already measured.
- **Fix:** the rebuild removes the morph. As a hotfix, give `.g-cta` the same height as `.cta`.

### 3.3 P1: major UX, accessibility and performance

| ID | Problem | Evidence and cause | Fix |
|---|---|---|---|
| P1-1 | Text is too small, and zoom barely helps | At 1440×900, measured: nav, labels and chips 9.07px; project and timeline blurbs 10.94px; hero blurb 13.25px; body 14.98px. Cause: `vw`-locked scale in [tokens.css:68-74](src/styles/tokens.css#L68-L74). On large screens Ctrl+ changes almost nothing until the rem floor kicks in. | rem-based scale (§5.4) |
| P1-2 | Contrast fails WCAG AA | `--ink-3` (#5f6c78) is 3.64:1 on the page background and 3.22:1 on panels ([tokens.css:24](src/styles/tokens.css#L24)). It is used for the **placement ranks (your actual results)**, team names, years, labels, tagline, stat labels and footer. The char-scrub start colour #3a444d is 1.97:1 ([scroll.ts:68](src/scripts/engine/scroll.ts#L68)). **[docs/palette.md](docs/palette.md)'s suggested fix #6b7885 also fails** (4.34:1 and 3.84:1). | `--ink-3: #808c98`, which passes on all four surfaces (§5.5) |
| P1-3 | The fluid simulation and custom cursor get in the way | The WebGL canvas sits at `z-index: 900` **over** the content ([fluid.ts:183](src/scripts/engine/fluid.ts#L183)). A mouse sweep covers the "Verified totals" figures ([08](docs/audit-2026-09-24/08-desktop-fluid-over-figures.png)). The solver runs every frame even when the pointer is idle ([fluid.ts:1021-1039](src/scripts/engine/fluid.ts#L1021-L1039)), which costs laptop battery. Clicking anywhere sprays a burst. The native cursor is hidden on every element ([tokens.css:259-262](src/styles/tokens.css#L259-L262)) and replaced by a ring that lags the pointer. | Delete (§7) |
| P1-4 | Scroll cost on desktop | The hero is 200vh ([Hero.astro:104](src/components/Hero.astro#L104)). From about 24% to 55% of it the main column is empty ([03](docs/audit-2026-09-24/03-desktop-hero50-empty-main.png)). Then a 1,056px pinned horizontal rail. | Normal document flow |
| P1-5 | Without JS, the portrait covers content | The portrait stays `position:fixed; z-index:1` over every section ([10](docs/audit-2026-09-24/10-nojs-portrait-over-content.png)). Only the reduced-motion CSS parks it ([Hero.astro:342-350](src/components/Hero.astro#L342-L350)). | Static portrait in the hero |
| P1-6 | Screen-reader naming | The H1's accessible name is `"1,648 Problems.Then I StartedBuilding."`, with words run together. The bar chart has no text alternative and reads as "19 18 9 19 8 20 …". Card links are named only "StudyLoop on GitHub", because `aria-label` ([Work.astro:22](src/components/Work.astro#L22)) hides the blurb and status. Visible "GH / CF / IN" versus names "GitHub…" fails WCAG 2.5.3 (label in name). The copy button gives colour-only feedback with no live region ([main.ts:86-101](src/scripts/main.ts#L86-L101)). Six toggles all read "READ MORE +". | §5.6 components |
| P1-7 | Payload | 173 KB JS (62 KB gzipped) for a static page. About 4.0 MB of unused source images in `public/` is deployed and publicly served: `bg.png` 1.8 MB, `codechamp.png` 1.9 MB, `hexacraft.jpeg`, `gymrunner.jpeg`, `studyloop.png`. Also `work-01…04.svg`. Phones download a 72 KB portrait to show it at 22% opacity. | §5.9 budget |
| P1-8 | Information architecture | Your full name appears only in the footer ©, and the role never appears (`identity.role` is unused, [site.ts:51](src/content/site.ts#L51)). "Hire me" lands on the **Stack** grid, because Contact starts with skills ([Contact.astro:6-22](src/components/Contact.astro#L6-L22)). There's no résumé and no About text. "Home" duplicates the wordmark link. On phones the whole first screen is the sidebar stack, and the headline starts below it ([11](docs/audit-2026-09-24/11-phone-first-screen.png)). | §5.2 page structure |

### 3.4 P2: polish

- **Placements hierarchy:** 66th (ICPC) is pinned first and coloured cyan, while your best result (3rd, KRIUPC) is grey ([Record.astro:4-8](src/components/Record.astro#L4-L8), [224](src/components/Record.astro#L224)). Use one consistent sort and add context (team count, what the contest is).
- **Missing headings:** "Contest placements", "Verified totals", "Rated contests per year" and "Stack" are `div`s or `span`s, not headings. The footer sits inside the Contact `section`, so it isn't a `contentinfo` landmark.
- **Arrows:**
  - An external-link arrow "↗" sits on a `mailto:` link ([Contact.astro:30](src/components/Contact.astro#L30)).
  - The "↗" in the Codeforces handle link isn't `aria-hidden` ([Record.astro:48](src/components/Record.astro#L48)).
- **Inconsistent behaviour and formatting:**
  - The same email copies in the sidebar but opens mail in Contact.
  - The same number is written "1,648" in the hero and "1648" in the stats.
- **Hover affordances:**
  - Timeline cards lift on hover though they aren't links ([Timeline.astro:107-110](src/components/Timeline.astro#L107-L110)).
  - Work cards dim their neighbours to 45%.
- **Stale values:**
  - "available now" is hardcoded ([Contact.astro:26](src/components/Contact.astro#L26)).
  - `©` year is computed at build time.
- **No `color-scheme: dark`** declaration.
- **The shipped inline script** carries a 20-line comment to every visitor, and that comment is stale: it says `main.ts` boots behind `window.load`, but it boots on `DOMContentLoaded` ([Base.astro:33-46](src/layouts/Base.astro#L33-L46) vs [main.ts:171-181](src/scripts/main.ts#L171-L181)).

---

## 4. The AI slop, and what replaces it

### 4.1 Design patterns

| Pattern | Where | Why it reads as template or AI | Replace with |
|---|---|---|---|
| Hero collapses into sidebar (ghost/FLIP) over a 200vh runway | [ghost.ts](src/scripts/engine/ghost.ts), [heroScroll.ts](src/scripts/engine/heroScroll.ts), ghosts in [Hero.astro:58-85](src/components/Hero.astro#L58-L85), [Sidebar.astro](src/components/Sidebar.astro) | heynesh.com's signature move. Costs a screen of empty scroll, hides the nav, and breaks on resize. | A static header; hero content present at first paint |
| Pinned horizontal work rail | [scroll.ts:167-210](src/scripts/engine/scroll.ts#L167-L210), [Work.astro](src/components/Work.astro) | Common awards-site trope. Its reveals keep cards hidden from keyboard users; cards 4–6 are still hidden when the rail pins. | A responsive grid: 3 featured projects plus a compact list |
| WebGL fluid "smoke" plus canvas fallback | [fluid.ts](src/scripts/engine/fluid.ts) (973 lines), [smoke.ts](src/scripts/engine/smoke.ts) (323 lines) | The most-copied "cool portfolio" effect (a port of Pavel Dobryakov's simulation). It paints over your content. | Nothing |
| Custom lagging ring cursor | [cursor.ts](src/scripts/engine/cursor.ts), [tokens.css:249-327](src/styles/tokens.css#L249-L327) | Hides the real pointer and makes clicking and text selection less precise. | The native cursor |
| Character-scrub sentence | [scroll.ts:62-78](src/scripts/engine/scroll.ts#L62-L78) | heynesh's "What You Get" effect, applied to a six-word aphorism. Starts at 1.97:1 contrast. | Nothing |
| Slot-machine counters | [scroll.ts:82-142](src/scripts/engine/scroll.ts#L82-L142) | Motion on numbers that should simply be read. Breaks no-JS and screen readers. | Static numbers with `font-variant-numeric: tabular-nums` |
| Eyebrow pills with glowing dots | `.label` in [tokens.css:177-201](src/styles/tokens.css#L177-L201), `.kdot`, `.cred-dot`, `.menu-dot` | Stock AI landing-page pattern | Plain section headings |
| Glassmorphism panels | [Sidebar.astro:109-120](src/components/Sidebar.astro#L109-L120), [Timeline.astro:97-106](src/components/Timeline.astro#L97-L106) | Template look. The blur sits over a flat background, so it costs GPU time and shows nothing. | Solid surfaces with hairline borders |
| Tech marquee | [Sidebar.astro:4-9](src/components/Sidebar.astro#L4-L9), [64-68](src/components/Sidebar.astro#L64-L68) | A re-skinned "client-logo strip". Duplicates the skills list. | Nothing |
| Trait words | [Hero.astro:4](src/components/Hero.astro#L4) | Self-applied adjectives (AI-proposed in PROFILE.md §4.3) | Nothing. Let the evidence speak. |
| Blur-in and blur-out text | Headline enters from `blur(12px)` ([intro.ts:56](src/scripts/engine/intro.ts#L56)) and exits to `blur(14px)` ([heroScroll.ts:110](src/scripts/engine/heroScroll.ts#L110)). Portrait blurs to 90px. | Trendy, expensive, and less legible | None, or opacity/translate under 300ms |
| Zig-zag timeline, curved connectors, "Read more" disclosures | [Timeline.astro](src/components/Timeline.astro), [threads.ts](src/scripts/engine/threads.ts) | Template timeline. The blurb and detail repeat each other. | A compact dated list |
| Hover lift and "spotlight" dimming | [Work.astro:220-238](src/components/Work.astro#L220-L238), [Timeline.astro:107-110](src/components/Timeline.astro#L107-L110) | False affordances | Hover states on links only |
| Fake UI "screenshots" | `work-05.svg`, `work-06.svg` | Looks like real UI but isn't | Real screenshots or no image |
| Chip soup | 38 skill chips ([Contact.astro:8-21](src/components/Contact.astro#L8-L21)) plus tag chips | Keyword-stuffing look. Several skills (ASP.NET Core, SQL Server, Razor, C#) have no project on the page. | 4 short evidenced lines (§5.6) |
| "Hire me" / "See the work" pair | [Sidebar.astro:75-80](src/components/Sidebar.astro#L75-L80) | Template CTA pair | "Email me" plus "Résumé (PDF)" |
| `vw`-locked type and radii | [tokens.css:56-74](src/styles/tokens.css#L56-L74) | Taken from the teardown spec, which targets 1024–2000px wide Webflow layouts | rem scale (§5.4) |
| Heavy mono headlines with negative tracking | `.heading` and `.h2` in every component | "Hacker template" look, and hard to read at size | Archivo for headings; mono only for data |

### 4.2 Copy

Rewrite everything in your own voice. The "Direction" column lists facts you can use, not finished copy. Items marked ✍️ need information only you have.

| Where | Current | Problem | Direction |
|---|---|---|---|
| Hero H1 ([site.ts:57](src/content/site.ts#L57)) | "1,648 Problems. / Then I Started / Building." | A slogan formula. It doesn't say who you are or what you do, and duplicates the stat underneath it. | H1 = "Niloy Das". Role line: backend engineer (Java, Spring Boot, PostgreSQL), competitive programmer since 2018. |
| Kicker ([site.ts:55](src/content/site.ts#L55)) | "ICPC Asia Dhaka Regionalist, 2025." | "Regionalist" is community jargon that most recruiters won't parse | Proof strip: "ICPC Asia Dhaka Regional 2025, onsite (66th)" |
| Blurb ([site.ts:65-66](src/content/site.ts#L65-L66)) | "Backend systems, built with the same discipline as a contest problem: get it correct, then get it fast." | Abstract, a colon reveal, nothing checkable | ✍️ One or two sentences: what you build, and what you want next. Facts: B.Sc. CSE KUET (Jun 2026); StudyLoop, Spring Boot plus React, live demo, 93 backend test classes. |
| Tagline ([site.ts:68](src/content/site.ts#L68)) | "…now pointed at production systems." | Implies production experience that the site doesn't show | Delete |
| Traits ([Hero.astro:4](src/components/Hero.astro#L4)) | Relentless / Fast / Precise / Curious / Pragmatic | Self-description adjectives | Delete |
| Record H2 ([Record.astro:14](src/components/Record.astro#L14)) | "Eight years of showing up." | Aphorism | "Competitive programming" |
| Record sub ([Record.astro:16](src/components/Record.astro#L16)) | "Ratings move. Consistency does not." | Punchy contrast closer | Facts: current 1428 (Specialist), peak 1735 (Expert, 20 Oct 2024), source "Codeforces API, updated <date>" |
| Panel label ([Record.astro:40](src/components/Record.astro#L40)) | "Verified totals" | Self-certification | "Totals", plus a source line |
| Work H2 ([Work.astro:9](src/components/Work.astro#L9)) | "Six things I built." | Hardcoded count, and one project is team work | "Projects" |
| StudyLoop ([site.ts:170-171](src/content/site.ts#L170-L171)) | "…reads your actual lecture notes — hybrid retrieval…" | "your actual", an em dash, and it undersells the current state | ✍️ From the repo: what it does, what's live, how it's tested. Link the demo. |
| CodeChamp | "…head-to-head — with a working online judge…" | Em dash, and "working" is filler | 1-v-1 battles on Codeforces problems; a small judge compiles and grades C++; Laravel, MySQL; 2024 |
| HexaCraft ([site.ts:189-190](src/content/site.ts#L189-L190)) | "…chunked world rendering, inventory, crafting recipes and a full tool set." | Misses what makes it distinctive | Voxels are hexagonal prisms. C++ and OpenGL 3.3 with hand-written GLSL; procedural terrain, day/night, weather, mobs, lighting toggle. |
| GymRunner ([site.ts:198](src/content/site.ts#L198)) | "A Flutter fitness application, built for iOS, Android and desktop targets." | Filler | Use the README sentence |
| CGum ([site.ts:207-208](src/content/site.ts#L207-L208)) | "…— real-time chat, community feed, Firebase throughout." | Em dash, and it hides the team | ✍️ "Team of two. My part: …" |
| Timeline H2 ([Timeline.astro:8](src/components/Timeline.astro#L8)) | "From a first contest to a first system." | "From X to Y" formula | "Background" |
| Timeline details ([site.ts:226-275](src/content/site.ts#L226-L275)) | "I had no idea what I was doing and it still went better than expected", "Eight years later I have not stopped.", "…"problems as homework" to "problems as the point" feel natural.", "…stopped only solving problems and started shipping things", "the most ambitious thing I have attempted, and the one still in progress." | Stock narrative beats, and each blurb and its detail say the same thing twice | One factual line per year, with no disclosure |
| Contact ([Contact.astro:25-26](src/components/Contact.astro#L25-L26)) | "Open to backend and systems roles." / "available now" | Vague, and "available now" goes stale | ✍️ Role types, remote or relocation, start month, time zone (UTC+6) |
| Meta description ([site.ts:290-291](src/content/site.ts#L290-L291)) | "ICPC Asia Dhaka Regionalist. … — now building backend systems." | Jargon and an em dash | Name, role, two proofs, what's on the page |
| Whole page | 18 em dashes in visible copy | A classic AI tell when dense | Two at most |

### 4.3 Code and repo

- **Narrative comments.** 661 comment lines, 14% of the source. By file: [intro.ts](src/scripts/engine/intro.ts) 40%, [heroScroll.ts](src/scripts/engine/heroScroll.ts) 36%, [cursor.ts](src/scripts/engine/cursor.ts) 36%, [smoke.ts](src/scripts/engine/smoke.ts) 33%. They have three problems:
  - They narrate history: "Was 27vw, which clipped the Y…" ([Hero.astro:225-228](src/components/Hero.astro#L225-L228)), "At 300vh the score ended…" ([Hero.astro:96-103](src/components/Hero.astro#L96-L103)), "measured on this machine, headed Edge returns…" ([fluid.ts:1068-1072](src/scripts/engine/fluid.ts#L1068-L1072)).
  - They talk about you in the third person: "his current rank color" ([tokens.css:3-4](src/styles/tokens.css#L3-L4)), "he looks off the page" ([Hero.astro:153-156](src/components/Hero.astro#L153-L156)), "what Niloy actually has" ([Sidebar.astro:5](src/components/Sidebar.astro#L5)).
  - They cite "the reference site".
  - **Rule:** a comment states current intent in at most two lines; history belongs in commit messages.
- **Stale or contradicting comments:**
  - [Base.astro:33-46](src/layouts/Base.astro#L33-L46) (the boot order), and it ships to users.
  - [smoke.ts:6](src/scripts/engine/smoke.ts#L6) says "under the content", but the canvas is at z-index 900 over it ([smoke.ts:139](src/scripts/engine/smoke.ts#L139)).
  - [tokens.css:28-31](src/styles/tokens.css#L28-L31) describes a past bug.
- **Dead code:**
  - [split.ts](src/scripts/engine/split.ts): `splitWords` (51-56), `revertSplits` (103-106), and the `data-keep` branch.
  - [threads.ts:135](src/scripts/engine/threads.ts#L135): `threadsBuilt`.
  - [site.ts](src/content/site.ts): `Stat.suffix`, `identity.role`, `cf.rating`, `cf.rank`, `cf.maxRank`, `cf.submissions`, `cf.since` and `meta.url`.
  - [Work.astro:43](src/components/Work.astro#L43): the `.art-mark` fallback (never reached).
  - [Work.astro:216-218](src/components/Work.astro#L216-L218): an overridden rule.
  - The `is-idle` class in [cursor.ts:44](src/scripts/engine/cursor.ts#L44).
  - Unused tokens: `--accent-2`, `--warm`, `--cf-newbie`, `--cf-pupil`, `--cf-cm`, `--cf-gm`, `--dur-mid`, `--t-h1`.
- **Duplicated literals:** 7 `rgb()` copies of tokens (listed in [docs/palette.md](docs/palette.md)), plus the hex values in [scroll.ts:68-70](src/scripts/engine/scroll.ts#L68-L70).
- **Unused assets:**
  - `public/img/work-01…04.svg`
  - the source PNG and JPEG files in `public/img/` (about 4.0 MB, all deployed)
  - Astro's default `public/favicon.svg` and `public/favicon.ico`
  - [scripts/gen-placeholders.mjs](scripts/gen-placeholders.mjs), the fake-screenshot generator
  - the empty `public/fonts/`
- **README inaccuracies:**
  - "The page renders without JavaScript" (P0-1).
  - The engine list omits `heroScroll`, `threads`, `fluid`, `smoke` and `cursor`.
- **Stale reference notes:** [PROFILE.md](PROFILE.md) §3.1 (StudyLoop) and §4.4 (GymRunner) are outdated. Refresh them so future edits don't reintroduce wrong claims. PROFILE.md also contains your phone number and is kept out of git only by `.git/info/exclude`; never `git add -f` it.

---

## 5. Target design

### 5.1 Principles
1. **Everything is visible at first paint**, with or without JS, at any width, with any motion setting. JS may enhance; it never gates content.
2. **Answer four questions in five seconds:** who (Niloy Das), what (backend engineer), proof (ICPC, Codeforces, StudyLoop), and what next (email, résumé).
3. **Every claim carries a number, a date or a link.**
4. **One signature element with meaning:** the rating graph in ladder colours. It finally shows visitors why the palette is cyan.
5. **Readable:** body text at least 16px, secondary at least 14px, labels at least 12px; WCAG AA contrast everywhere.
6. **Fast:** the budget is in §5.9.

### 5.2 Page structure

1. **Header** (sticky, about 60px): "Niloy Das" linking to the top; Work · Competitive programming · About · Contact; and a **Résumé** button. On phones: name, plus a short inline nav or a native `<details>` menu.
2. **Hero:**
   - `<h1>Niloy Das</h1>`
   - a role line
   - ✍️ one or two sentences in your own words
   - primary CTA "Email me" (a `mailto:` link) and secondary "Résumé (PDF)"
   - text links to GitHub, LinkedIn and Codeforces
   - a crisp static portrait (not blurred, not fixed) with alt text "Niloy Das"
   - **Proof strip:** ICPC Asia Dhaka Regional 2025 (onsite, 66th) · 3rd, Khulna Regional IUPC 2024 · 1,648 problems and 292 rated contests on Codeforces · B.Sc. CSE, KUET (2026)
3. **Featured work:** StudyLoop (large), HexaCraft, CodeChamp. Each shows role, dates, status, stack, 2–3 specific bullets, and links (Live · Code · Case study).
4. **More projects:** GymRunner, CGum (team), Codeforces Problem Manager, and optionally notebook-gen (the LaTeX ICPC team-notebook generator; on-brand). One row each.
5. **Competitive programming:**
   - the rating graph (§5.6)
   - a placements table: rank · contest · year · team · teams in contest ✍️ · standings link
   - one line explaining IUPC and ICPC regionals for readers outside Bangladesh
6. **About:**
   - ✍️ a short first-person paragraph
   - leadership, per PROFILE.md (✍️ confirm): President, SGIPC (Sep 2025–present); General Secretary, SGIPC KUET chapter; volunteer, DREAM Blood Donation Society (Dec 2023–present)
   - education: KUET B.Sc. CSE (Mar 2022–Jun 2026); Notre Dame College, HSC (2020)
   - the condensed timeline
7. **Skills:** four evidenced lines (§5.6).
8. **Contact:**
   - ✍️ what you're looking for
   - email as `mailto:`, plus a copy button with visible "Copied" feedback and `aria-live`
   - résumé
   - links
   - "Sylhet, Bangladesh (UTC+6)"
9. **Footer** (outside `<main>`): © name · "Updated <build date>".
10. **Case-study pages:** `/work/studyloop`, `/work/hexacraft`, `/work/codechamp`.

### 5.3 Layout and navigation
- Centred container, max width about 1120px; text measure 60–72ch.
- **No sidebar.** The 21vw rail forces tiny type, takes width from content, and is the core of the rebuild of someone else's site.
- Breakpoints are rem-based (for example `40rem` and `64rem`). Any JS uses the **same** query strings through `matchMedia`.
- Use native anchor links with `scroll-margin-top` to clear the sticky header. Smooth scrolling comes only from CSS, only under `prefers-reduced-motion: no-preference`, with no library.
- The skip link reads "Skip to content", targets `<main id="main">`, and works natively.
- An optional active-section indicator uses `IntersectionObserver` and sets `aria-current="true"`.

### 5.4 Typography
- **Archivo Variable** for headings and body. **Martian Mono** only for numbers, code, the graph and small labels.
- Scale (rem-based, so zoom works):

| Token | Size | Use |
|---|---|---|
| `--t-label` | `0.75rem` (12px), tracking ≤ 0.06em | table headers, small labels |
| `--t-small` | `0.875rem` (14px) | meta, captions |
| `--t-body` | `1.0625rem` (17px), line-height 1.6 | body |
| `--t-h3` | `1.25rem` | card titles |
| `--t-h2` | `clamp(1.75rem, 1.2rem + 1.6vw, 2.5rem)` | section headings |
| `--t-h1` | `clamp(2.25rem, 1.5rem + 3vw, 3.75rem)` | name |

- Letter-spacing no tighter than −0.02em on headings, and none on mono.

### 5.5 Colour

| Token | Now | Change |
|---|---|---|
| `--ink-3` | #5f6c78 (3.64:1 on the background, 3.22:1 on panels) | **#808c98**: 5.71 on `--ground`, 5.48 on `--ground-2`, 5.06 on `--panel`, 4.68 on `--raised` |
| `--accent-2` (Expert blue) | declared, never painted | Use it for the "peak" annotation and the Expert band in the graph; otherwise delete it |
| `--cf-*` ladder | mostly unused | All used as the graph's rank bands |
| `--warm` | only for the hero glow | Delete along with the glow |
| Alpha literals | 7 `rgb()` copies | `color-mix(in srgb, var(--accent) 14%, transparent)` |
| `:root` | no `color-scheme` | `color-scheme: dark` |

### 5.6 Components
- **Buttons:** at least 44px tall; the primary is an accent fill with `--on-accent` text; the secondary is outlined. A 2px accent focus ring with offset (keep [tokens.css:162-166](src/styles/tokens.css#L162-L166)).
- **Project card:**
  - a real 16:10 image with alt text
  - `h3` holding the only main link (a stretched link through `::after`, so the text stays selectable and screen readers hear the content)
  - a meta line: role · period · status
  - one summary sentence and 2–3 bullets
  - the stack as plain text: "Spring Boot · PostgreSQL · React"
  - a links row: Live, Code, Case study
- **Placements:** a real `<table>` with `<caption>`, `th scope="col"`, and a consistent sort.
- **Rating graph:**
  - An inline SVG generated at build time from `user.rating`.
  - Horizontal bands per rank use the `--cf-*` tokens. Codeforces thresholds: Pupil 1200, Specialist 1400, Expert 1600, Candidate Master 1900.
  - Annotate the peak (1735, 20 Oct 2024) and the current rating (1428).
  - Include `<title>` and `<desc>`, a caption "Source: Codeforces API, updated <date>", and a data table in a `<details>` element for screen readers.
- **Stats:** a `<dl>` with pre-rendered numbers and tabular figures.
- **Skills:** four lines, each backed by a project on the page:
  - **Backend:** Java, Spring Boot, Spring Security (JWT), JPA/Hibernate, Flyway, REST.
  - **Data:** PostgreSQL (full-text, trigram, pgvector ✍️ confirm), MySQL, Firebase.
  - **Testing and delivery:** JUnit 5, MockMvc, Docker, GitHub Actions.
  - **Also:** C++ (contests, OpenGL/GLSL), PHP/Laravel, Flutter/Dart, Android (Java), JavaFX.
  - ✍️ Drop anything you wouldn't want to be interviewed on.
- **Copy-email:** a `<button>` whose text changes to "Copied"; a `role="status"` live region; on failure, select the text and fall back to `mailto:`.

### 5.7 Motion policy
- Default: **no JavaScript animation.**
- Allowed, only inside `@media (prefers-reduced-motion: no-preference)`:
  - hover and focus transitions of 150–200ms
  - an optional one-time draw of the rating line (`stroke-dashoffset`, CSS only)
  - optional section entrances via `animation-timeline: view()` inside `@supports`, which never start from `visibility:hidden`
- Not allowed: smooth-scroll libraries, pinning, horizontal scroll-jacking, custom cursors, canvas or WebGL effects, blur transitions, text splitting.

### 5.8 Images
- Move images into `src/assets/` and render them with `astro:assets` (`<Picture>`) for AVIF/WebP, `srcset` and intrinsic sizes. That makes [scripts/gen-bg.mjs](scripts/gen-bg.mjs) unnecessary.
- **Portrait:** static on every width, about 160px on phones next to or above the name. Mirroring is fine. ✍️ Optional: a front-facing photo.
- **Project images:** 16:10 compositions from sources at 1600px or wider. Phone apps go in a device frame on a solid background, never cropped.
  - StudyLoop: a cited answer.
  - CodeChamp: the battle or verdict view.
  - HexaCraft: `docs/img/hex-geometry.png` from its repo.
  - GymRunner: a frame of `docs/demo.gif`.
- **OG image:** 1200×630 PNG with your name, role and two facts, at `public/og.png` (or generated at build).

### 5.9 Performance budget (home page, mobile, slow 4G)

| Metric | Budget | Today |
|---|---|---|
| JS (gzipped) | ≤ 5 KB | 62 KB |
| CSS (gzipped) | ≤ 15 KB | 10 KB |
| Fonts | 2 woff2, latin subsets, preloaded | 2–3 woff2, not preloaded |
| Headline visible | ≤ 1.2 s | 2.85 s |
| CLS | ≤ 0.05 | 0.014 ✓ |
| Deploy size | < 1.5 MB | 4.8 MB |
| Lighthouse (mobile) | ≥ 95 in all four categories | not measured |

---

## 6. Add

In priority order:

1. **Résumé PDF** at `/niloy-das-resume.pdf`, linked from the header, hero and contact. ✍️ PROFILE.md noted the CV's skills list lagged reality, so reconcile the two first.
2. **StudyLoop case study plus live demo link.** Cover the problem, your role, and an architecture diagram:
   - upload → extract → chunk → embed → store
   - question → expansion and HyDE → full-text, trigram and vector search → rerank → confidence gate → grounded answer with page citations → stream
   - then key decisions, testing (93 test classes, CI), what's next, and links.
   - ✍️ Confirm every component against the code before publishing.
3. **HexaCraft and CodeChamp case studies:** shorter, image-led.
4. **Codeforces data pipeline:**
   - `scripts/cf-refresh.mjs` fetches `user.info`, `user.rating` and `user.status`.
   - It writes `src/data/codeforces.json` with a `fetchedAt` date, and the JSON is committed.
   - The build reads the JSON, so builds never depend on Codeforces being up.
   - Optional: a weekly GitHub Action runs the script and commits, which triggers a Vercel deploy.
5. **Rating graph** (§5.6) and **placements context** (✍️ teams per contest).
6. **About, leadership and education** (§5.2 item 6).
7. **SEO and sharing:**
   - `<link rel="canonical">`, `og:url`, `og:image` with its width, height and alt, and `twitter:title`, `twitter:description` and `twitter:image`
   - JSON-LD `Person`: name, url, jobTitle, alumniOf KUET, and `sameAs` for GitHub, LinkedIn and Codeforces
   - `npx astro add sitemap` and `public/robots.txt`
   - a real favicon set: SVG, 32px ICO and a 180px `apple-touch-icon`
8. **A 404 page** (`src/pages/404.astro`).
9. **Accessible copy-email** (§5.6).
10. **Automated checks in CI:**
    - Playwright smoke tests for desktop, phone, reduced motion and JS disabled, with `@axe-core/playwright`
    - Lighthouse CI budgets
    - a link checker (for example lychee)
    - `astro check`
11. Optional: privacy-friendly analytics (Vercel Web Analytics), to see whether visitors open the résumé.
12. Optional: security headers in `vercel.json` (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`). The live site currently sends only HSTS.

---

## 7. Remove

| Remove | Path | Note |
|---|---|---|
| Fluid simulation, smoke fallback, cursor | [fluid.ts](src/scripts/engine/fluid.ts), [smoke.ts](src/scripts/engine/smoke.ts), [cursor.ts](src/scripts/engine/cursor.ts), cursor CSS [tokens.css:249-327](src/styles/tokens.css#L249-L327) | 1,431 lines |
| Choreography engine | [ghost.ts](src/scripts/engine/ghost.ts), [heroScroll.ts](src/scripts/engine/heroScroll.ts), [intro.ts](src/scripts/engine/intro.ts), [threads.ts](src/scripts/engine/threads.ts), [split.ts](src/scripts/engine/split.ts), [scroll.ts](src/scripts/engine/scroll.ts) | 748 lines |
| Dependencies | `gsap`, `lenis` in [package.json](package.json) | `npm uninstall gsap lenis` |
| Sidebar | [Sidebar.astro](src/components/Sidebar.astro) | Replaced by `Header.astro` |
| Hero machinery | ghosts, traits, 200vh runway, fixed portrait and glow ([Hero.astro](src/components/Hero.astro)) | Rewrite |
| No-JS scaffolding | the inline script and 5s failsafe ([Base.astro:32-56](src/layouts/Base.astro#L32-L56)), `[data-intro]` rules ([tokens.css:329-340](src/styles/tokens.css#L329-L340)), `.line-mask` and counter CSS | Nothing is hidden any more, so none of this is needed |
| Marquee, trait list, char-scrub, label width animation | [Sidebar.astro:64-68](src/components/Sidebar.astro#L64-L68), [Hero.astro:87-89](src/components/Hero.astro#L87-L89), [scroll.ts](src/scripts/engine/scroll.ts) | |
| Timeline threads and alternating layout | [Timeline.astro](src/components/Timeline.astro), [threads.ts](src/scripts/engine/threads.ts) | |
| Fake images | `public/img/work-01.svg` … `work-06.svg`, [scripts/gen-placeholders.mjs](scripts/gen-placeholders.mjs) | |
| Source images from `public/` | `bg.png`, `codechamp.png`, `gymrunner.jpeg`, `hexacraft.jpeg`, `studyloop.png` | Move to `src/assets/`, or keep outside the repo |
| Astro default favicons | `public/favicon.svg`, `public/favicon.ico` | Replace |
| Empty folder | `public/fonts/` | |
| Narrative comments | all files (§4.3) | Rewrite or delete |
| AI copy | §4.2 | Rewrite |

## 8. Update

| File | Change |
|---|---|
| [src/content/site.ts](src/content/site.ts) | Render `identity.role`. Fix `meta.url` (see §11). Add `resumeUrl`, `availability`, `education`, `leadership` and `timezone`. New `Project` shape: `slug, title, summary, role, period, status, stack[], highlights[], links {code, live, caseStudy, video}, image {src, alt}, featured`, where `status` is one of `live`, `active`, `complete` or `archived`. CodeChamp link → `https://github.com/human-netizen/CodeChamp`. Skills per §5.6. Read CF figures from `src/data/codeforces.json`. |
| [src/layouts/Base.astro](src/layouts/Base.astro) | Head tags per §6.7, favicon links, font preloads, JSON-LD, no inline script. `<a class="skip" href="#main">Skip to content</a>`. |
| [src/pages/index.astro](src/pages/index.astro) | New composition: Header, Hero, FeaturedWork, MoreProjects, CompetitiveProgramming, About, Skills, Contact, Footer |
| [Record.astro](src/components/Record.astro) | Becomes `CompetitiveProgramming.astro`: graph, totals `<dl>`, placements `<table>` |
| [Work.astro](src/components/Work.astro) | Becomes a grid of `ProjectCard.astro` plus a `MoreProjects.astro` list |
| [Timeline.astro](src/components/Timeline.astro) | Becomes `About.astro`: paragraph, leadership, education, dated list |
| [Contact.astro](src/components/Contact.astro) | Skills move out. Fix widths (P0-7). Accessible copy button. Footer moves outside `<main>`. |
| [src/styles/tokens.css](src/styles/tokens.css) | Type scale §5.4; `--ink-3: #808c98`; `color-scheme: dark`; `scroll-margin-top`; delete cursor and intro rules; `color-mix()` for alpha |
| [src/scripts/main.ts](src/scripts/main.ts) | ≤ 40 lines: copy-email, and optionally active-section tracking |
| [README.md](README.md) | Describe what is actually there, how CF data is refreshed, and how to run the tests |
| [astro.config.mjs](astro.config.mjs) | Sitemap integration; `site` = the chosen domain |
| [package.json](package.json) | Remove `gsap` and `lenis`. Add `@astrojs/sitemap`, and Playwright and axe as dev dependencies. Scripts: `check`, `test`, `cf:refresh`. |
| [PROFILE.md](PROFILE.md) | Refresh StudyLoop, GymRunner and HexaCraft facts |
| [docs/palette.md](docs/palette.md) | Correct the `--ink-3` recommendation (#6b7885 fails; use #808c98) |

---

## 9. Phased plan

### Phase 0: decisions and inputs (you)
- Answer §11, supply the résumé PDF and screenshots, and write the ✍️ copy in your own voice following Appendix D.
- **Done when:** every ✍️ item in this document has an answer.

### Phase 1: hotfix the live site (a few hours; ship now)
Throwaway work, but the live site is broken for keyboard, reduced-motion and phone users today.

1. **Turn off pointer effects.** Delete `initFluid()` and `initCursor()` and their imports ([main.ts:9-10](src/scripts/main.ts#L9-L10), [127](src/scripts/main.ts#L127), [131](src/scripts/main.ts#L131)).
2. **Numbers as text.**
   - [Sidebar.astro:33](src/components/Sidebar.astro#L33): `<span class="stat-n">{Number(s.value).toLocaleString('en-US')}</span>`
   - [Record.astro:42-45](src/components/Record.astro#L42-L45): `<dd>{cf.solved.toLocaleString('en-US')}</dd>`, and so on
   - [Timeline.astro:24](src/components/Timeline.astro#L24): `<span class="yy">{entry.year.slice(2)}</span>`
   - Delete the `initCounters()` call ([main.ts:138](src/scripts/main.ts#L138)).
3. **Nav visible at load.** Delete the `[data-late]` tween ([heroScroll.ts:131-138](src/scripts/engine/heroScroll.ts#L131-L138)).
4. **No hidden reveals.**
   - Delete every call to `initFadeUps()`, `initTimelineCards()`, `initLabels()` and `initCharScrub()`. `initTimelineCards()` is also called in the reduced-motion branch at [main.ts:120](src/scripts/main.ts#L120).
   - Stop the rail: remove the `initRail()` call, and delete the reveal inside `initRailStatic()`.
   - Let the cards wrap into a grid ([Work.astro:71-106](src/components/Work.astro#L71-L106)):
     ```css
     .work-inner { padding-right: var(--edge); }
     .track { --gap: clamp(0.8rem, 1.4vw, 1.6rem); gap: var(--gap); flex-wrap: wrap; width: auto; }
     .card  { width: calc((100% - 2 * var(--gap)) / 3); }
     ```
5. **Headline visible on phones.** Wrap [tokens.css:331-334](src/styles/tokens.css#L331-L334):
   ```css
   @media (min-width: 901px) and (prefers-reduced-motion: no-preference) {
     [data-intro] { opacity: 0; visibility: hidden; }
   }
   ```
6. **Phone overflow.** Add `@media (max-width: 900px) { .hero { overflow: clip; } }` to [Hero.astro](src/components/Hero.astro).
7. **One breakpoint.**
   - In [main.ts:24-25](src/scripts/main.ts#L24-L25): `const desktopMQ = matchMedia('(min-width: 901px)'); const isDesktop = () => desktopMQ.matches;`
   - Stopgap until Phase 2: `desktopMQ.addEventListener('change', () => location.reload());`
   - If Phase 2 is more than a couple of weeks away, move the setup into `gsap.matchMedia()` instead.
8. **Skip link and anchors.**
   - Add `id="main"` to `<main>` ([index.astro:13](src/pages/index.astro#L13)), and change the skip link to `href="#main"` with the text "Skip to content".
   - In `initAnchors` ([main.ts:49-61](src/scripts/main.ts#L49-L61)), after scrolling, run: `target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); history.replaceState(null, '', id);`
9. **Contact.** Delete `max-width: 30ch` from `.cta-block`. Add `.h2 { max-width: 20ch; }`, and change `.mail` to `overflow-wrap: normal` ([Contact.astro:87-120](src/components/Contact.astro#L87-L120)).
10. **Content.**
    - Fix `meta.url`.
    - CodeChamp URL.
    - HexaCraft and GymRunner blurbs from their READMEs.
    - Remove the `img` values pointing at `work-05.svg` and `work-06.svg`.
    - Delete the traits.
    - "Six things I built." → "Projects".
    - Lower the em-dash count.
11. **Contrast and size.**
    - `--ink-3: #808c98`.
    - Raise the floors: `--t-micro: clamp(0.75rem, 0.63vw, 0.8125rem)` and `--t-small: clamp(0.875rem, 0.76vw, 0.9375rem)`.
    - Check that the sidebar still fits at 1280 and 1440.
12. **Assets and head.**
    - Replace `public/favicon.svg` with the "N" mark (currently the data URI) and generate a matching `favicon.ico`.
    - Add canonical, `og:url` and `og:image`.
    - Add `public/robots.txt`.
    - Move the unused PNG and JPEG sources out of `public/`, and change the portrait's `<img src>` from `/img/bg.png` to `/img/bg.webp` ([Hero.astro:34](src/components/Hero.astro#L34)).

**Done when:** re-running the harness (Appendix A) shows:
- all 12 numbers present under reduced motion and with JS off
- Tab reaches every link
- `scrollWidth === clientWidth` at 390px
- 900px and a 1440→720 resize render correctly
- the email sits on one line

### Phase 2: strip the engine (half a day, on a branch)
- Delete everything in §7. `main.ts` drops to 40 lines or fewer, and the `data-*` animation hooks come out of the markup.
- **Done when:**
  - `npm run build` and `astro check` pass
  - the home page JS is ≤ 5 KB gzipped
  - `gsap` and `lenis` are no longer in `package.json`
- Ship Phase 2 together with Phase 3: without the engine, the old sidebar layout has no reason to exist.

### Phase 3: rebuild layout and components (2–3 days)
- `Header`, `Hero`, `ProjectCard`, `FeaturedWork`, `MoreProjects`, `CompetitiveProgramming` (graph plus table), `About`, `Skills`, `Contact`, `Footer`.
- Rewrite the tokens (§5.4, §5.5) and switch images to `astro:assets` (§5.8).
- **Done when:** the §10 checklist passes on the home page.

### Phase 4: content and case studies (2–4 days, mostly writing)
- Add a `projects` collection: Markdown in `src/content/projects/`, defined in `src/content.config.ts` (see the Astro content-collections guide linked in `CLAUDE.md`). Render it through `src/pages/work/[slug].astro`.
- Write StudyLoop first, then HexaCraft and CodeChamp. Add the screenshots, the résumé and the CF data pipeline (§6.4).
- **Done when:**
  - every project claim is backed by the linked repo or demo on the launch date
  - Codeforces figures show an "as of" date
  - the copy passes Appendix D

### Phase 5: hardening and tests (1 day)
- SEO and sharing (§6.7), the 404 page, Playwright with axe, Lighthouse CI and the link checker in GitHub Actions.
- **Done when:** CI is green and the Lighthouse budgets in §5.9 hold.

### Phase 6: launch
- Decide the domain (§11). If you move, add a 301 from the old domain in Vercel.
- Point your LinkedIn, GitHub profile README and Codeforces profile at the site, and re-run the audit.

---

## 10. Release checklist

- [ ] **JS disabled**, at 1440×900 and 390×844: every number, year, link and image is visible, and nothing overlaps.
- [ ] **`prefers-reduced-motion: reduce`:** nothing moves on scroll, and every number is present.
- [ ] **Keyboard:**
  - Tab from the top visits every link and button in DOM order.
  - Focus is always visible and on-screen.
  - The skip link moves focus into `<main>`.
- [ ] **Widths** 320, 375, 390, 768, 899, 900, 901, 1024, 1280, 1440 and 1920, plus a live resize 1440 → 720 → 1440: no overlap, the nav is visible, and `scrollWidth === clientWidth`.
- [ ] **Text sizes:** body ≥ 16px, secondary ≥ 14px, labels ≥ 12px at every width. Browser zoom at 200% doubles the text.
- [ ] **Contrast:** all text ≥ 4.5:1 (≥ 3:1 for text of 24px, or 18.66px bold, and larger).
- [ ] **Accessibility:**
  - axe-core reports 0 serious or critical violations.
  - The H1's accessible name is "Niloy Das".
  - The graph has a text alternative.
  - Link names include their visible text.
- [ ] **Lighthouse (mobile):** ≥ 95 in Performance, Accessibility, Best Practices and SEO. Headline visible ≤ 1.2s on slow 4G, CLS ≤ 0.05.
- [ ] **Payload:** home page JS ≤ 5 KB gzipped, deploy < 1.5 MB, no unused files in `public/`.
- [ ] **Head:**
  - title, description, canonical, `og:*` (image 1200×630) and `twitter:*` are present
  - JSON-LD validates
  - `/robots.txt`, `/sitemap-index.xml`, `/favicon.ico` (your mark) and `/404` are all correct
- [ ] **Links:** every outbound link returns 200, checked in CI.
- [ ] **Content:**
  - every project claim is verifiable today
  - team work is labelled with your part
  - there is no placeholder art
  - the copy passes Appendix D

---

## 11. Questions only you can answer

1. **Target:** which roles (backend SWE, new-grad), where (on-site in Bangladesh, remote, relocation), and when can you start? This feeds the hero, contact and meta description.
2. **Résumé:** send the current PDF. Should the site and the résumé list exactly the same skills?
3. **StudyLoop:**
   - Can visitors use the live demo? Is there a demo account, and are LLM API costs or rate limits a concern?
   - Which features are solid, and which are experimental?
   - Any numbers you're comfortable publishing (documents processed, latency, cost per answer)?
4. **HexaCraft:** are all the textures your own or permissively licensed now? PROFILE.md flagged a Minecraft resource pack in the earlier version. Can you record a 20–30 second clip?
5. **CodeChamp:** solo or team? Is there a deployment or a video?
6. **CGum:** what was your part, and how should your collaborator be credited? Is there a real screenshot?
7. **"CF Problem Navigator" or "Codeforces Problem Manager"?** Is there a real screenshot?
8. **Placements:** how many teams were in each contest? Credit teammates by name?
9. **Leadership:** confirm the SGIPC President and General Secretary roles and dates and the DREAM volunteering. What did you actually run (sessions, contests, member counts)?
10. **Domain:** stay on `niloy.is-a.dev`, or register `niloydas.dev` (currently unregistered or unresolved) and redirect?
11. **Photo:** keep this profile shot, looking away and mirrored, or use a front-facing one?
12. **Motion:** is "almost none" (only an optional one-time rating-line draw) acceptable?
13. **Theme:** dark only (recommended for now), or dark plus light?

---

## Appendix A: evidence log

All runs used the production build (`astro build`) served locally, in headless Chrome 153 driven through the DevTools protocol. Screenshots are in [docs/audit-2026-09-24/](docs/audit-2026-09-24/), and the scripts are in [docs/audit-2026-09-24/harness/](docs/audit-2026-09-24/harness/).

| # | Check | Result |
|---|---|---|
| 1 | `astro build` | OK. JS 173,482 B (61,951 B gzipped), CSS 34,443 B (9,954 B gzipped), HTML 36,705 B. Deploy 4.8 MB, of which about 4.0 MB is unused images. |
| 2 | `astro check` | 0 errors, 0 warnings, 0 hints |
| 3 | Shipped HTML | 12 empty `data-count` elements. H1 text lines have no separating whitespace. A stale inline comment ships to users. |
| 4 | Desktop 1440×900, scroll 0 | All `[data-late]` are `hidden`. Measured sizes: nav, labels and chips 9.07px; blurbs 10.94px; hero blurb 13.25px; body 14.98px. CTAs at `top` 528 and 540. See 01. |
| 5 | Tab walk from the top | 9 stops, 27 controls skipped (P0-3) |
| 6 | Skip link | After Enter, focus stays on the skip link; the next Tab goes to NILOY at the top |
| 7 | Hero at 25% and 50% | The main column is empty and the CTAs overlap. See 02 and 03. |
| 8 | Work rail | Cards 4–6 are `hidden` at the pin start, and Tab jumps from card 3 to the email. When the cards are visible, focusing card 5 sets `.work-inner.scrollLeft = 1051`. |
| 9 | Timeline connectors | Aligned to 0px. **Not a problem** (my code-reading suspicion was wrong). |
| 10 | Pointer effects | Canvas at `z-index 900`, 1440×900; `html.has-cursor`, `body` cursor `none`. Smoke over the figures, see 08. |
| 11 | Reduced motion | All 12 numbers are `""`. See 09. |
| 12 | JS disabled | Numbers blank; portrait `position: fixed; z-index: 1` over the content at scrollY 4500. See 10. |
| 13 | Phone 390×844, DPR 2 | `scrollWidth` 527 vs `clientWidth` 390. Hiding the glow gives 425; hiding the glow and portrait gives 390. The first screen is the sidebar stack. See 11. |
| 14 | Phone, slow 4G | CSS applied at 943ms, fonts at 1,731ms, JS boot and H1 visible at 2,845ms |
| 15 | Phone, slow 4G, 4× CPU | CLS 0.014 |
| 16 | Exactly 900px | Nav and socials `hidden`, a pin-spacer present, desktop scroll effects on the mobile layout. See 12. 899px is fine. |
| 17 | Resize 1440 → 720 | Wordmark `matrix(2.9758 …)`; the CTA and stats card displaced over the hero; nav hidden. See 13. |
| 18 | Accessibility tree | H1 `"1,648 Problems.Then I StartedBuilding."`; card link `"StudyLoop on GitHub"`; sidebar social `"GitHub"` with visible text "GH"; copy button `"niloyokasd@gmail.com copy"`; summary `"READ MORE +"` |
| 19 | Contrast (computed) | See §5.5 and P1-2 |
| 20 | Outbound links (16) | All 200. `laravel-project` redirects to `CodeChamp`. `niloydas.dev` doesn't resolve. |
| 21 | Live site | Vercel. HTML identical to the local build. `robots.txt` and `sitemap.xml` return 404. `/favicon.ico` is the Astro logo. `/img/bg.png` (1.8 MB) and `/img/codechamp.png` (1.9 MB) are publicly served. Only the HSTS security header is sent. |

**Re-running the harness** (Node 22 or newer):
```sh
npx astro build --outDir <tmp>/build
node docs/audit-2026-09-24/harness/serve.mjs <tmp>/build 4799          # terminal 1
chrome --headless=new --remote-debugging-port=9333 --user-data-dir=<tmp>/profile   # terminal 2
node docs/audit-2026-09-24/harness/audit.mjs desktop    # or: reduced | phone | nojs | slow
node docs/audit-2026-09-24/harness/audit2.mjs nojs      # or: slow | railfocus
node docs/audit-2026-09-24/harness/audit3.mjs           # 900px and resize
node docs/audit-2026-09-24/harness/audit4.mjs           # accessibility names, CLS
node docs/audit-2026-09-24/harness/mobile-overflow.mjs  # phone overflow culprit
```

**Not verified:**
- real iOS or Safari devices (Chrome emulation only)
- real screen-reader speech (inferred from Chrome's accessibility tree and DOM text)
- Lighthouse scores
- StudyLoop behaviour (inferred from file paths and commit messages, not by running it)
- the leadership roles (from PROFILE.md, which cites your CV and LinkedIn)
- each placement rank on its standings page (the links resolve; the ranks come from your CV)

## Appendix B: verified data snapshot (2026-09-24)

- **Codeforces `dragoonSlayer`:**
  - rating 1428 (Specialist); max 1735 (Expert), reached 2024-10-20
  - 292 rated contests. Per year: 2018 19 · 2019 9 · 2020 8 · 2021 14 · 2022 60 · 2023 60 · 2024 64 · 2025 46 · 2026 12. This matches `cf.perYear` exactly.
  - first rated contest 2018-02-24 (Round 466, 1386); last rated 2026-04-28 (Round 1095, 1428)
  - 4,122 submissions; 1,648 distinct problems solved by contest and index (1,630 by unique name, since Div. 1 and Div. 2 mirrors count twice)
  - hardest solved: rating 2700 (827E "Rusty String"). Main language C++ (17, 20, 23).
- **GitHub:**
  - `STUDYLOOP`: created 2026-07-17, pushed 2026-09-18, live demo at `studyloop-psi.vercel.app`
  - `hexacraft`: commits from 2026-04-09 to 2026-08-15
  - `CodeChamp` (formerly `laravel-project`): created 2024-04-30
  - `gymrunner`: created 2026-01-17, README plus demo GIF
  - `CFHELPER`: created 2023-10-30, README title "Codeforces Problem Manager"
  - `Faysal-star/CGum`: created 2024-05-17, no README
  - The site's timeline order (HexaCraft from April, then StudyLoop from July) is consistent with these dates.

## Appendix C: file inventory and verdicts

| File | Non-blank lines | Verdict |
|---|---:|---|
| `src/content/site.ts` | 275 | Keep; restructure (§8) |
| `src/layouts/Base.astro` | 75 | Rewrite the head; drop the inline script |
| `src/pages/index.astro` | 29 | Update the composition |
| `src/components/Sidebar.astro` | 372 | Delete (→ `Header.astro`) |
| `src/components/Hero.astro` | 359 | Rewrite |
| `src/components/Record.astro` | 259 | Rewrite as `CompetitiveProgramming.astro` |
| `src/components/Work.astro` | 241 | Rewrite as `ProjectCard` plus a grid |
| `src/components/Timeline.astro` | 200 | Replace with `About.astro` |
| `src/components/Contact.astro` | 145 | Rewrite |
| `src/styles/tokens.css` | 314 | Rewrite the tokens; delete the cursor and intro rules |
| `src/scripts/main.ts` | 177 | Reduce to 40 lines or fewer |
| `src/scripts/engine/*.ts` (9 files) | 2,179 | Delete |
| `public/img/work-0[1-6].svg` | n/a | Delete |
| `public/img/*.png`, `*.jpeg` | n/a | Move out of `public/` |
| `public/favicon.*` | n/a | Replace |
| `scripts/gen-placeholders.mjs` | n/a | Delete |
| `scripts/gen-bg.mjs` | n/a | Delete once `astro:assets` is in use |
| `README.md` | n/a | Rewrite |

## Appendix D: copy rules (anti-slop checklist)

1. Lead with facts: numbers, dates, links. If a sentence has none of these, ask whether it needs to exist.
2. No adjectives about yourself ("relentless", "passionate", "pragmatic").
3. No aphorisms. No "X moves. Y does not." No "From X to Y" headings. No "not just X, but Y".
4. No colon reveals ("…a contest problem: get it correct…").
5. At most two em dashes on the whole page. Use full stops.
6. First person, plain verbs: built, wrote, shipped, placed, ran, tested.
7. For team work, say the team size and your part.
8. Label status with dates ("in development since July 2026 · live demo").
9. Banned words: journey, showing up, crafting, seamless, discipline, "pointed at", "actual", "working" (as filler).
10. Read it aloud. If it sounds like a slogan or a LinkedIn post, cut it.
