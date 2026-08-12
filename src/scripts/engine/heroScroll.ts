import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitLines } from './split';

/**
 * HERO SCROLL SCORE
 *
 * Everything here is scrubbed against the hero's own scroll range, expressed
 * as percentages of the hero rather than pixels — so the choreography holds
 * at any viewport height.
 *
 *   0–50%   portrait dissolves (blur 0 → 90px, opacity 1 → 0.22)
 *   0–45%   the warm key light behind it fades out
 *   3–12%   kicker + blurb slide out behind their masks
 *   5–18%   the trait line drops away
 *   10–24%  headline lifts and blurs out
 *   26–50%  rail chrome materialises, panel by panel
 *   30–50%  rail furniture with no hero counterpart fades up — the nav is
 *           part of this now, so it never appears over the cover
 *   48%     portrait drops behind the page content
 *
 * The ghost/FLIP tweens (ghost.ts) run over 0–45% alongside this. Note that
 * the panel CONTENTS are never faded here — they are the FLIP subjects, and
 * hiding them would leave the hero with nothing to fly.
 *
 * 50% IS THE HARD EDGE. The hero is 200vh around a 100svh sticky child, so at
 * 50% the child unpins and Record starts entering from the bottom. A beat that
 * runs past that mark is no longer playing over the hero — it is playing over
 * the next section, against a cover that has already left. Equally, a score
 * that ENDS well before it leaves the content column empty for the remainder,
 * which is the dead scroll this timing was rebalanced to remove. Both edits
 * travel together: change the runway in Hero.astro and these move with it.
 */
export function initHeroScroll() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return;

  const st = (start: string, end: string) => ({
    trigger: hero,
    start: `${start} top`,
    end: `${end} top`,
    scrub: 1,
  });

  /* ── Portrait dissolve — the dominant move in the hero ── */
  const portrait = document.querySelector<HTMLElement>('[data-portrait]');
  if (portrait) {
    gsap.fromTo(
      portrait,
      { filter: 'blur(0px)', opacity: 1 },
      {
        filter: 'blur(90px)',
        // The portrait is fixed, so this residual is what sits behind the
        // whole page afterwards. Low enough that the work and timeline
        // panels stay clean, high enough to still read as a presence.
        opacity: 0.22,
        ease: 'none',
        scrollTrigger: st('top', '50%'),
      },
    );

    // The portrait is position:fixed, so once the hero is done its blurred
    // residue would otherwise float on top of every section below. -1 puts it
    // behind in-flow content but still above the page background. Fires just
    // under the 50% edge, so the swap is spent while the cover is still the
    // only thing on screen rather than mid-way into Record.
    ScrollTrigger.create({
      trigger: hero,
      start: '48% top',
      onEnter: () => gsap.set(portrait, { zIndex: -1 }),
      onLeaveBack: () => gsap.set(portrait, { zIndex: 1 }),
    });
  }

  /* ── Key light goes first, so no warm haze lingers over the page ── */
  const glow = document.querySelector<HTMLElement>('[data-glow]');
  if (glow) {
    gsap.to(glow, { opacity: 0, ease: 'none', scrollTrigger: st('top', '45%') });
  }

  /* ── Paragraphs exit upward behind their line masks ── */
  document.querySelectorAll<HTMLElement>('[data-hero-exit]').forEach((el, i) => {
    const lines = el.querySelectorAll<HTMLElement>('.line');
    const targets = lines.length ? lines : [el];
    gsap.to(targets, {
      yPercent: -110,
      ease: 'none',
      scrollTrigger: st(`${3 + i}%`, `${12 + i}%`),
    });
  });

  /* ── The trait line drops out of the bottom edge ── */
  const traits = document.querySelector<HTMLElement>('[data-traits]');
  if (traits) {
    gsap.to(traits, {
      opacity: 0,
      y: '2.5rem',
      ease: 'power1.in',
      scrollTrigger: st('5%', '18%'),
    });
  }

  /* ── Headline lifts away ── */
  const heading = document.querySelector<HTMLElement>('[data-hero-heading]');
  if (heading) {
    gsap.to(heading, {
      opacity: 0,
      y: '-14vh',
      scale: 0.92,
      filter: 'blur(14px)',
      ease: 'power1.in',
      scrollTrigger: st('10%', '24%'),
    });
  }

  /* ── The rail assembles around its arriving contents ──
     Only the glass materialises: --chrome drives the ::before that carries
     background, border and backdrop-filter. The contents are already there,
     mid-flight, which is what makes the rail look built rather than faded. */
  const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-panel]'));
  panels.forEach((panel, i) => {
    const start = 26 + i * 3;
    gsap.fromTo(
      panel,
      { '--chrome': 0 },
      { '--chrome': 1, ease: 'none', scrollTrigger: st(`${start}%`, `${start + 6}%`) },
    );
  });

  /* ── Furniture with no hero counterpart arrives with the glass ── */
  const late = Array.from(document.querySelectorAll<HTMLElement>('[data-late]'));
  if (late.length) {
    gsap.fromTo(
      late,
      { autoAlpha: 0 },
      { autoAlpha: 1, stagger: 0.15, ease: 'none', scrollTrigger: st('30%', '50%') },
    );
  }
}

/** Prepare the split lines the exit animation needs. */
export function prepareHeroExit() {
  document.querySelectorAll<HTMLElement>('[data-hero-exit]').forEach((el) => {
    if (!el.hasAttribute('data-split')) splitLines(el, false);
  });
}
