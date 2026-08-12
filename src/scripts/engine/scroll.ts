import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitLines, splitCharsPreserving } from './split';

/* ── Eyebrow labels: width 0 → auto ─────────────────────────── */

export function initLabels() {
  document.querySelectorAll<HTMLElement>('[data-reveal-label]').forEach((el) => {
    gsap.fromTo(
      el,
      { width: 0, opacity: 0 },
      {
        width: 'auto',
        opacity: 1,
        duration: 0.7,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      },
    );
  });
}

/* ── Masked line reveals for headings and copy ───────────────── */

export function initTextReveals() {
  document.querySelectorAll<HTMLElement>('[data-reveal-lines]').forEach((el) => {
    const lines = splitLines(el);
    if (!lines.length) return;
    gsap.to(lines, {
      yPercent: 0,
      duration: 0.75,
      stagger: 0.09,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
}

/* ── Generic fade/rise, staggered across a group ─────────────── */

export function initFadeUps() {
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    const items = Array.from(group.children) as HTMLElement[];
    if (!items.length) return;
    gsap.fromTo(
      items,
      { y: 26, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.9,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: group, start: 'top 85%', once: true },
      },
    );
  });
}

/* ── Character scrub: pale → full as the block crosses the fold ─ */

export function initCharScrub() {
  document.querySelectorAll<HTMLElement>('[data-scrub-chars]').forEach((el) => {
    const chars = splitCharsPreserving(el);
    if (!chars.length) return;
    gsap.fromTo(
      chars,
      { color: '#3a444d' },
      {
        color: '#e7edf2',
        duration: 0.5,
        stagger: 0.1,
        ease: 'power1.out',
        scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 28%', scrub: 1 },
      },
    );
  });
}

/* ── Slot-machine counters ───────────────────────────────────── */

function buildCounter(el: HTMLElement) {
  const value = el.dataset.count ?? el.textContent?.trim() ?? '';
  if (el.querySelector('.number-wrap')) return null;

  el.textContent = '';
  const wrap = document.createElement('span');
  wrap.className = 'number-wrap';
  el.appendChild(wrap);

  for (const ch of value) {
    const mask = document.createElement('span');
    mask.className = 'digit-mask';
    if (/\d/.test(ch)) {
      const track = document.createElement('span');
      track.className = 'digit-track';
      for (let i = 0; i <= 9; i++) {
        const s = document.createElement('span');
        s.textContent = String(i);
        track.appendChild(s);
      }
      mask.appendChild(track);
      mask.dataset.target = ch;
    } else {
      mask.textContent = ch;
      // Separators are narrower than digits.
      mask.style.width = 'auto';
    }
    wrap.appendChild(mask);
  }
  return wrap;
}

export function initCounters() {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const wrap = buildCounter(el);
    if (!wrap) return;

    const masks = Array.from(wrap.querySelectorAll<HTMLElement>('.digit-mask[data-target]'));

    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () => {
        masks.forEach((mask, i) => {
          const track = mask.querySelector<HTMLElement>('.digit-track');
          if (!track) return;
          const h = mask.offsetHeight;
          const digit = parseInt(mask.dataset.target ?? '0', 10);
          gsap.set(track, { y: h * 9 });
          gsap.to(track, {
            y: -digit * h,
            duration: 1.4,
            ease: 'expo.out',
            delay: i * 0.06,
          });
        });
      },
    });
  });
}

/* ── Contest-per-year bars ───────────────────────────────────── */

export function initBars() {
  document.querySelectorAll<HTMLElement>('[data-bars]').forEach((group) => {
    const bars = Array.from(group.querySelectorAll<HTMLElement>('[data-bar]'));
    if (!bars.length) return;
    gsap.fromTo(
      bars,
      { scaleY: 0 },
      {
        scaleY: 1,
        transformOrigin: 'bottom center',
        duration: 1,
        stagger: 0.06,
        ease: 'expo.out',
        scrollTrigger: { trigger: group, start: 'top 85%', once: true },
      },
    );
  });
}

/* ── Horizontal work rail ────────────────────────────────────── */

export function initRail() {
  const section = document.querySelector<HTMLElement>('[data-rail-section]');
  const track = document.querySelector<HTMLElement>('[data-rail-track]');
  const viewport = document.querySelector<HTMLElement>('[data-rail-viewport]');
  if (!section || !track || !viewport) return;

  const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

  const tween = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${distance()}`,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
      anticipatePin: 1,
    },
  });

  // Cards animate in against the horizontal tween rather than the page.
  const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-rail-card]'));
  cards.forEach((card, i) => {
    gsap.fromTo(
      card,
      { y: 40, autoAlpha: 0, scale: 0.92 },
      {
        y: 0,
        autoAlpha: 1,
        scale: 1,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: card,
          containerAnimation: i < 2 ? undefined : tween,
          start: i < 2 ? 'top 90%' : 'left 95%',
          once: true,
        },
      },
    );
  });
}

/** Vertical stack fallback for the rail below the desktop breakpoint. */
export function initRailStatic() {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-rail-card]'));
  cards.forEach((card) => {
    gsap.fromTo(
      card,
      { y: 30, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      },
    );
  });
}
