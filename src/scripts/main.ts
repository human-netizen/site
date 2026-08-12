import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { playIntro, skipIntro } from './engine/intro';
import { initGhosts, rebuildGhosts } from './engine/ghost';
import { initHeroScroll, prepareHeroExit } from './engine/heroScroll';
import { buildThreads, rebuildThreads, initTimelineCards } from './engine/threads';
import { initFluid } from './engine/fluid';
import { initCursor } from './engine/cursor';
import {
  initLabels,
  initTextReveals,
  initFadeUps,
  initCharScrub,
  initCounters,
  initBars,
  initRail,
  initRailStatic,
} from './engine/scroll';

gsap.registerPlugin(ScrollTrigger);

const DESKTOP = 900;
const isDesktop = () => window.innerWidth >= DESKTOP;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Smooth scroll ───────────────────────────────────────────── */

let lenis: Lenis | null = null;

function initLenis() {
  if (reduced()) return;

  lenis = new Lenis({
    // Deliberately short. Long durations read as floaty; this stays responsive.
    duration: 0.4,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ── Anchor links routed through Lenis ───────────────────────── */

function initAnchors() {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target as HTMLElement, { offset: 0 });
      else target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
    });
  });
}

/* ── Active nav link tracking ────────────────────────────────── */

function initNavState() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  if (!links.length) return;

  links.forEach((link) => {
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const section = document.querySelector(id);
    if (!section) return;

    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: ({ isActive }) => link.classList.toggle('is-active', isActive),
    });
  });
}

/* ── Copy-to-clipboard on the email row ──────────────────────── */

function initClipboard() {
  document.querySelectorAll<HTMLElement>('[data-copy]').forEach((el) => {
    el.addEventListener('click', async () => {
      const value = el.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        el.classList.add('is-copied');
        window.setTimeout(() => el.classList.remove('is-copied'), 1600);
      } catch {
        // Clipboard can be blocked by permissions; the address is visible
        // on the page regardless, so there is nothing to recover from.
      }
    });
  });
}

/* ── Boot ────────────────────────────────────────────────────── */

function boot() {
  // The inline head script already dropped .no-js before first paint. This
  // stamp tells its failsafe that the module did in fact arrive, and re-drops
  // the class in case that failsafe fired first on a very slow load.
  document.documentElement.setAttribute('data-booted', '');
  document.documentElement.classList.remove('no-js');

  initLenis();
  initAnchors();
  initClipboard();
  initNavState();

  if (reduced()) {
    skipIntro();
    initRailStatic();
    initTimelineCards();
    return;
  }

  // Arms itself on the first mouse or pen movement; costs one idle listener on
  // touch-only devices. Deliberately not behind a pointer media query — see
  // the note in fluid.ts. Falls back to the canvas-2D trail without WebGL2.
  initFluid();
  // Same arming gate, and deliberately after the fluid: both are pointer
  // decoration, and reduced-motion users have already returned above with the
  // native arrow left intact.
  initCursor();

  // Scroll-linked work runs at every width.
  initLabels();
  initTextReveals();
  initFadeUps();
  initCharScrub();
  initCounters();
  initBars();
  initTimelineCards();

  if (isDesktop()) {
    // Split the hero paragraphs before anything measures them, so the intro
    // and the exit tween operate on the same line boxes.
    prepareHeroExit();
    playIntro();
    initGhosts();
    initHeroScroll();
    initRail();
    // Threads measure card positions, so they go last — after the rail has
    // pinned and the layout has settled.
    buildThreads();
  } else {
    skipIntro();
    initRailStatic();
  }

  ScrollTrigger.refresh();
}

/* Wait for fonts before measuring — a fallback face has different metrics,
   which would put every FLIP ghost and every split line in the wrong place. */
function ready() {
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(boot));
  } else {
    requestAnimationFrame(boot);
  }
}

/* DOM-ready, not window.load. Now that [data-intro] stays hidden until the
   intro runs, gating on load would hold the hero blank until the 1254px
   portrait finished downloading. Fonts are the only thing measurement
   actually depends on, and ready() already waits for those. This module is
   type=module, so it executes after parsing — readyState is past 'loading'
   in the normal case and boot starts immediately. */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', ready, { once: true });
} else {
  ready();
}

/* Images that land after boot (the portrait, the work cards) change section
   heights underneath triggers that have already measured. */
window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

/* ── Resize ──────────────────────────────────────────────────── */

let lastWidth = window.innerWidth;
let resizeTimer: number;

window.addEventListener(
  'resize',
  () => {
    if (window.innerWidth === lastWidth) return; // ignore mobile URL-bar resizes
    lastWidth = window.innerWidth;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (isDesktop() && !reduced()) {
        rebuildGhosts();
        rebuildThreads();
      }
      ScrollTrigger.refresh();
    }, 150);
  },
  { passive: true },
);
