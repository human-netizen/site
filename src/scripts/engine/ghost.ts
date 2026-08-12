import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * GHOST / FLIP ENGINE
 *
 * Every element that appears to "fly" from the hero into the sidebar exists
 * twice: a real node in the sidebar, and an invisible ghost laid out at hero
 * scale. We measure both boxes, start the real node at its ghost's position
 * and size, then scrub it back to its own as the hero scrolls past.
 *
 * Nothing is ever cloned or re-parented mid-flight — the element you see at
 * the end is the element that was there all along, which is what keeps the
 * sidebar interactive the moment it lands.
 *
 * Pairs are declared in markup:
 *     <div data-ghost-real="logo">      in the sidebar
 *     <div data-ghost="logo">           in the hero
 */

type Mode = 'box' | 'scale';

interface Pair {
  real: HTMLElement;
  ghost: HTMLElement;
  mode: Mode;
  rReal: DOMRect;
  rGhost: DOMRect;
}

let tweens: gsap.core.Tween[] = [];

function measure(): Pair[] {
  const pairs: Pair[] = [];

  document.querySelectorAll<HTMLElement>('[data-ghost-real]').forEach((real) => {
    const key = real.dataset.ghostReal;
    const ghost = document.querySelector<HTMLElement>(`[data-ghost="${key}"]`);
    if (!ghost) return;

    // Phase 1 is measurement only — no writes, so no layout thrash and every
    // rect is read against the same clean layout.
    pairs.push({
      real,
      ghost,
      mode: (real.dataset.ghostMode as Mode) || 'scale',
      rReal: real.getBoundingClientRect(),
      rGhost: ghost.getBoundingClientRect(),
    });
  });

  return pairs;
}

function apply(p: Pair, trigger: Element) {
  const { real, rReal, rGhost, mode } = p;
  if (!rReal.width || !rGhost.width) return;

  const dx = Math.round(rGhost.left - rReal.left);
  const dy = Math.round(rGhost.top - rReal.top);

  // Scale mode is deliberately UNIFORM, taken from the width ratio alone.
  // Every scale-mode pair is text, and a separate scaleY stretches glyphs the
  // moment the ghost's box has a different aspect than the real one — which
  // it always does, since padding and line boxes never scale in step.
  const s = rGhost.width / rReal.width;

  const from: gsap.TweenVars =
    mode === 'box'
      ? {
          x: dx,
          y: dy,
          width: rGhost.width,
          height: rGhost.height,
          transformOrigin: 'top left',
        }
      : {
          x: dx,
          y: dy,
          scaleX: s,
          scaleY: s,
          transformOrigin: 'top left',
        };

  const to: gsap.TweenVars = {
    x: 0,
    y: 0,
    ...(mode === 'box'
      ? { width: rReal.width, height: rReal.height }
      : { scaleX: 1, scaleY: 1 }),
    ease: 'power1.inOut',
    force3D: false, // sub-pixel text stays sharp
    immediateRender: true,
    scrollTrigger: {
      trigger,
      start: 'top top',
      // Finish well before the hero ends. The sidebar should be settled and
      // usable for the rest of the scroll, not still arriving.
      end: '45% top',
      scrub: 1,
    },
  };

  tweens.push(gsap.fromTo(real, from, to));
}

export function initGhosts() {
  const trigger = document.querySelector('[data-hero]');
  if (!trigger) return;

  // Phase 1: read everything. Phase 2: write everything.
  const pairs = measure();
  pairs.forEach((p) => apply(p, trigger));
}

export function destroyGhosts() {
  tweens.forEach((t) => {
    t.scrollTrigger?.kill();
    t.kill();
  });
  tweens = [];
  document
    .querySelectorAll<HTMLElement>('[data-ghost-real]')
    .forEach((el) => gsap.set(el, { clearProps: 'all' }));
}

export function rebuildGhosts() {
  destroyGhosts();
  requestAnimationFrame(() => {
    initGhosts();
    ScrollTrigger.refresh();
  });
}
