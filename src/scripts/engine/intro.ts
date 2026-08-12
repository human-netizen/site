import { gsap } from 'gsap';
import { splitLines } from './split';

/**
 * Hero entrance. One timeline, ~2.4s.
 *
 * The cascade follows the layout's own reading order — the wordmark, then
 * down the left copy column, then the proof strip along the bottom — with
 * each stage starting partway through the previous one so it reads as a
 * single movement rather than a queue.
 *
 * The nav is deliberately absent: it is rail furniture now, faded in with the
 * glass by heroScroll rather than flown out of the hero.
 *
 * IMPORTANT: elements carrying [data-ghost-real] are FLIP subjects. ghost.ts
 * owns their transform for the whole hero scroll, so this timeline may only
 * touch opacity and filter on them. Animating x/y/scale here would be undone
 * the moment initGhosts() applies its own from-state, and the two would fight
 * for the rest of the scrub.
 *
 * Every animated element carries [data-intro] (hidden by CSS), so if this
 * never runs the CSS fallback in tokens.css reveals the page instead.
 */
export function playIntro(): gsap.core.Timeline {
  const q = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
  const qq = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s));

  // FLIP subjects — live in the rail, start at hero scale. Opacity only.
  const wordmark = q('[data-ghost-real="wordmark"]');
  const railStats = qq('[data-ghost-real^="stat-"]');
  const ctas = qq('[data-ghost-real^="cta-"]');

  // Rail furniture with no hero counterpart is NOT handled here — heroScroll
  // fades it in with the glass, so it never shows up floating in the hero.

  // Hero-only copy — not ghosted, free to move.
  const kicker = q('[data-hero-kicker]');
  const blurbEl = q('[data-hero-blurb]');
  const headingEl = q('[data-hero-heading]');
  const traits = qq('[data-hero-trait]');

  // Split before measuring so the timeline animates real line boxes. This
  // also flips the containers to autoAlpha:1 — without it the headline stays
  // at opacity:0 from [data-intro] and no per-line tween can rescue it.
  const headingLines = splitLines(headingEl, false);
  const kickerLines = splitLines(kicker);
  const blurbLines = splitLines(blurbEl);

  // Opacity only. A filter here would be applied in the element's own
  // coordinate space and then multiplied by the FLIP's scale, so a modest
  // blur(24px) would land as a smear at a factor that changes with viewport.
  if (wordmark) gsap.set(wordmark, { autoAlpha: 0 });
  if (railStats.length) gsap.set(railStats, { autoAlpha: 0 });
  if (ctas.length) gsap.set(ctas, { autoAlpha: 0 });
  if (headingLines.length) {
    gsap.set(headingLines, { autoAlpha: 0, yPercent: 40, filter: 'blur(12px)' });
  }
  if (traits.length) gsap.set(traits, { autoAlpha: 0, y: 8 });

  const tl = gsap.timeline({ delay: 0.15, defaults: { ease: 'power2.out' } });

  // 1 — wordmark, top left, at hero scale
  if (wordmark) {
    tl.to(wordmark, { autoAlpha: 1, duration: 1 }, 0);
  }

  // 2 — the eyebrow, masked
  if (kickerLines.length) tl.to(kickerLines, { yPercent: 0, duration: 0.7 }, 0.3);

  // 3 — headline, per line, blur + rise
  if (headingLines.length) {
    tl.to(
      headingLines,
      { autoAlpha: 1, yPercent: 0, filter: 'blur(0px)', duration: 1, stagger: 0.09 },
      0.45,
    );
  }

  // 4 — supporting paragraph, masked
  if (blurbLines.length) tl.to(blurbLines, { yPercent: 0, duration: 0.7, stagger: 0.07 }, 0.9);

  // 5 — calls to action
  if (ctas.length) {
    tl.to(ctas, { autoAlpha: 1, duration: 0.6, stagger: 0.08 }, 1.05);
  }

  // 6 — the proof strip along the bottom
  if (railStats.length) {
    tl.to(railStats, { autoAlpha: 1, duration: 0.7, stagger: 0.12 }, 1.2);
  }
  if (traits.length) {
    tl.to(traits, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.05 }, 1.4);
  }

  return tl;
}

/** No-motion path: make everything visible immediately. */
export function skipIntro() {
  const show = (s: string) =>
    document.querySelectorAll<HTMLElement>(s).forEach((el) => {
      el.style.opacity = '1';
      el.style.visibility = 'visible';
    });

  show('[data-intro]');
  show('[data-late]');
  show('[data-ghost-real]');
}
