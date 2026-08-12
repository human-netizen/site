/* ─────────────────────────────────────────────────────────────
   CUSTOM CURSOR — hollow ring, lagging, stretched by velocity

   A ring rather than a disc, because the fluid simulation emits dye
   at the pointer: anything solid sitting there covers the brightest
   part of the sim. Hollow lets the billows show through the middle.

   The ring lags the pointer and squashes along its direction of
   travel, so a flick reads as a droplet and a stop settles back to a
   circle — the same deformation the fluid is doing, one element and
   no filters.
   ───────────────────────────────────────────────────────────── */

import { gsap } from 'gsap';

/* ── Dials ───────────────────────────────────────────────────── */

// Catch-up per 60Hz frame. Lower drags a longer tail behind the pointer.
const EASE = 0.22;
// Ring speed, in px per 60Hz frame, that produces the full stretch. Measured
// against real travel: a slow drift sits near 4, ordinary movement around 12,
// a hard flick past 60. 32 keeps a drift round and saturates only on a flick.
const STRETCH_REF = 32;
// Peak elongation: 0.7 reaches 1.7x along travel and 0.65x across it.
const STRETCH_MAX = 0.7;
// Below this the direction vector is noise, so hold the last angle rather
// than letting the ring spin on the spot.
const TURN_MIN = 0.6;

// Nearly every interactive thing on this site is already an anchor or a
// button, so the generic selector covers .card-link, .social, .menu-link,
// .cta, .mark and the rest without naming any of them.
const LINK = 'a, button, [role="button"], summary';
const TEXT = 'p, li, h1, h2, h3, h4, dd, dt, blockquote, figcaption';

type State = 'idle' | 'link' | 'copy' | 'text';

let started = false;

/* ── Engine ──────────────────────────────────────────────────── */

function createCursor(startX: number, startY: number) {
  const root = document.createElement('div');
  root.className = 'cursor is-idle';
  root.setAttribute('aria-hidden', 'true');

  const ring = document.createElement('span');
  ring.className = 'cursor-ring';

  root.append(ring);
  document.body.appendChild(root);

  let px = startX;
  let py = startY;
  let rx = startX;
  let ry = startY;
  let angle = 0;
  let state: State = 'idle';

  // Placed before the fade-in so it does not arrive from the top-left corner.
  root.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
  requestAnimationFrame(() => root.classList.add('is-on'));

  // Only now, with the ring actually on screen. Setting this any earlier —
  // in the stylesheet, say — would leave a touch-only device or a failed
  // script with no pointer at all.
  document.documentElement.classList.add('has-cursor');

  function setState(next: State) {
    if (next === state) return;
    root.classList.remove(`is-${state}`);
    state = next;
    root.classList.add(`is-${state}`);
  }

  function frame(_time: number, deltaMs: number) {
    // lagSmoothing is off globally, so a backgrounded tab hands back a delta
    // measured in seconds. Clamp it, or the ring teleports on return and
    // reports an enormous false velocity on the way.
    const frames = Math.min(deltaMs / (1000 / 60), 3);
    const k = 1 - Math.pow(1 - EASE, frames);

    const dx = (px - rx) * k;
    const dy = (py - ry) * k;
    rx += dx;
    ry += dy;

    // Measured from the ring's own step, not the pointer's, so the stretch
    // decays as it catches up instead of collapsing the instant the mouse
    // stops moving.
    const speed = Math.hypot(dx, dy) / frames;
    if (speed > TURN_MIN) angle = (Math.atan2(dy, dx) * 180) / Math.PI;

    // Flat and upright while held on a target: there the ring is settling onto
    // a shape rather than travelling. The angle has to go too, not just the
    // stretch — rotation is invisible on a circle but a tilted pill or a
    // leaning text caret reads as plainly broken. Snapping it is unnoticeable
    // because the ring is still round at the moment the state changes.
    const idle = state === 'idle';
    const s = idle ? Math.min(speed / STRETCH_REF, 1) * STRETCH_MAX : 0;
    const spin = idle ? angle : 0;

    root.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    ring.style.transform = `translate(-50%, -50%) rotate(${spin}deg) scale(${1 + s}, ${1 - s * 0.5})`;
  }

  gsap.ticker.add(frame);

  document.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType === 'touch') return;
      root.classList.add('is-on');

      const target = e.target;
      if (!(target instanceof Element)) return;

      // Order is priority. The email row carries both data-copy and a button
      // role, and "copy" is the more specific thing to tell someone.
      if (target.closest('[data-copy]')) setState('copy');
      else if (target.closest(LINK)) setState('link');
      else if (target.closest(TEXT)) setState('text');
      else setState('idle');
    },
    { passive: true },
  );

  // A null relatedTarget means the pointer left the document. Without this
  // the ring stays frozen against whichever edge it went out through.
  document.addEventListener(
    'pointerout',
    (e) => {
      if (!e.relatedTarget) root.classList.remove('is-on');
    },
    { passive: true },
  );

  return (x: number, y: number) => {
    px = x;
    py = y;
  };
}

/**
 * Arms on the first non-touch pointer event and allocates nothing until then
 * — the same gate as the fluid, and for the same reason: pointer media
 * queries lie on Windows touchscreen laptops, where every one of them claims
 * there is no mouse attached. See the note in fluid.ts.
 */
export function initCursor() {
  if (started) return;
  started = true;

  let update: ((x: number, y: number) => void) | null = null;

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      if (!update) update = createCursor(e.clientX, e.clientY);
      update(e.clientX, e.clientY);
    },
    { passive: true },
  );
}
