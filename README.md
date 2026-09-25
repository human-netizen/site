# niloy.is-a.dev

My portfolio: a static Astro site. Motion is CSS (scroll-driven animations and view transitions), plus one 1.5 KB script for the copy button, the nav indicator, pointer glows and the graph tooltip. Everything is readable without JavaScript.

Live at **[niloy.is-a.dev](https://niloy.is-a.dev)**

## Run it

```bash
npm install
npm run dev          # localhost:4321
npm run build        # -> dist/
npm run preview      # serve dist/
npm run check        # astro check (types and templates)
npm test             # Playwright + axe against the built site (run `npm run build` first)
```

Needs Node 22.12 or newer. Tests use your installed Chrome locally; CI installs Playwright's Chromium.

## Where things live

```
src/
├─ content/site.ts            identity, placements, education, skills, background
├─ content/projects/*.md      one file per project; featured ones get a case-study page
├─ content.config.ts          schema for the projects collection
├─ data/codeforces.json       Codeforces figures and rating history (generated)
├─ assets/                    portrait and project images, optimised by astro:assets
├─ components/                Header, Hero, Projects, ProjectPanel, Contests, RatingGraph, About, Contact, Footer; ui/ holds Frame and Odometer
├─ pages/                     index, work/[slug] case studies, 404
├─ scripts/main.ts            copy button, nav indicator, pointer glow, graph tooltip
├─ pages/cf-points.json.ts    per-contest data for the graph tooltip, fetched on first hover
└─ styles/global.css          tokens and shared styles
public/                       résumé PDF, favicons, og.png, robots.txt
scripts/                      data and asset generators (below)
tests/site.spec.ts            the release checks
```

## Updating content

- **Codeforces figures:** `npm run cf:refresh` fetches the Codeforces API and rewrites `src/data/codeforces.json`. A weekly GitHub Action does the same and commits when a figure changes, which triggers a Vercel deploy. Builds never call the API.
- **Projects:** edit or add a Markdown file in `src/content/projects/`. Set `featured: true` for a card with an image and a case-study page; the Markdown body is the case study.
- **Résumé:** replace `public/niloy-das-resume.pdf`.
- **Share image and favicons:** `npm run og` and `npm run icons` regenerate `public/og.png` and the favicon set.

## Design

The concept is a contest room. Sections are labelled like problems (A · Work, B · Contests…), the palette is the Codeforces rating ladder (Specialist cyan is the accent because it is my current rank), and each project and the rating graph use the rank colours. Display type is Martian Mono set wide; its width axis (75–112.5%) is what the name, the email and the project titles stretch and compress. Archivo for text. Both are self-hosted through Fontsource.

Motion rules: nothing starts hidden waiting for a script; scroll-linked motion is tied to scroll position, so it can't get stuck; everything sits inside `prefers-reduced-motion: no-preference`, and browsers without scroll-driven animations (Firefox today) get the finished static design. The native cursor is never replaced.

## Checks

`npm test` covers: content present with JavaScript off and with reduced motion, nothing animating under reduced motion, nothing stuck hidden after scrolling, stacked panels never covering a focused link, unique view-transition names, first-load JS ≤ 4 KB gzipped, no horizontal overflow from 320px to 1920px, keyboard order and the skip link, no text under 12px, axe with no serious violations, alt text, the copy button, and the head tags for search and sharing. CI also runs `astro check` and checks external links with lychee.
