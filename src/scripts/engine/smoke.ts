import { gsap } from 'gsap';

/**
 * SMOKE CURSOR
 *
 * A full-viewport canvas under the content that trails vapour from the pointer.
 * Puffs inherit a fraction of the pointer's velocity, drift upward, expand,
 * rotate and dissolve — so a fast sweep leaves a dense billow and a still
 * pointer keeps a slow wisp alive.
 *
 * Five decisions worth knowing, three of them the difference between smoke and
 * a string of glowing beads:
 *
 * 1. Emission is interpolated ALONG the segment the pointer covered this frame,
 *    not dropped at its current position. A mouse at 60Hz moving quickly jumps
 *    40-plus px per event; spawning every puff at the endpoint clumps them and
 *    leaves holes between. Walking them across the segment is what makes the
 *    trail continuous.
 *
 * 2. Density comes from overlap, not from opacity. Each puff is large and very
 *    faint (~4% at its core); a dozen overlapping is what builds a visible
 *    mass. Turn any single one up and it stops being vapour and starts being a
 *    dot.
 *
 * 3. Additive blending ('lighter'). On a #0a0c0e ground, cyan composited
 *    additively reads as luminous vapour. Real smoke is subtractive, but there
 *    is nothing here for it to subtract from.
 *
 * 4. The canvas renders at 60% scale and is stretched back up by CSS. The layer
 *    is nothing but soft gradients, so the upscale is invisible, and it cuts
 *    fill cost — the one thing that actually threatens frame rate here — to
 *    roughly a third.
 *
 * 5. It runs on gsap.ticker, the same loop that already drives Lenis. A second
 *    requestAnimationFrame would interleave with that one and the smoke would
 *    lag the scroll by a frame.
 *
 * Colour comes out of --accent at init, so a Codeforces rank change moves the
 * smoke with the rest of the palette.
 */

const MAX = 230; // hard ceiling on live particles
const EMIT_STEP = 3.5; // px of pointer travel that buys one puff
const EMIT_BUDGET = 16; // puffs per frame, so a teleport cannot flood the pool
const IDLE_RATE = 13; // puffs per second while the pointer sits still
const LIFE_MIN = 1.1;
const LIFE_MAX = 2.3;
const R_MIN = 22; // birth radius, px
const R_VAR = 26;
const ALPHA = 0.11; // peak per-particle alpha — deliberately near-invisible
const RES = 0.6; // canvas backing scale
const SPRITE = 128;

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number; // birth radius
  grow: number; // radius multiplier over full life
  rot: number;
  spin: number;
  age: number;
  life: number;
  sprite: number;
  seed: number; // phase offset into the turbulence field
}

type RGB = [number, number, number];

let started = false;

/** `#26c9c0` → `[38, 201, 192]`. Falls back to Specialist cyan. */
function toRgb(value: string): RGB {
  const hex = value.trim().replace('#', '');
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return [38, 201, 192];
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

const mix = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];

/**
 * Five overlapping lobes at random offsets, so the puff has an irregular edge
 * instead of the perfect disc a single gradient gives. Particles pick a sprite
 * and a rotation at birth, which is enough variety to hide the repetition.
 *
 * The falloff is very gradual on purpose — a tight gradient produces a core
 * with a visible boundary, which is what makes particle systems look like
 * particles.
 */
function buildSprite([r, g, b]: RGB): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const ctx = c.getContext('2d')!;

  for (let i = 0; i < 5; i++) {
    const rad = SPRITE * (0.26 + Math.random() * 0.2);
    const cx = SPRITE / 2 + (Math.random() - 0.5) * SPRITE * 0.22;
    const cy = SPRITE / 2 + (Math.random() - 0.5) * SPRITE * 0.22;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.30)`);
    grad.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, 0.15)`);
    grad.addColorStop(0.62, `rgba(${r}, ${g}, ${b}, 0.05)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, SPRITE, SPRITE);
  }

  return c;
}

/**
 * Builds the canvas, sprites and ticker, and returns the function that feeds
 * pointer positions in. Called lazily on the first real pointer event — see
 * initSmoke below for why this is not gated on a media query.
 */
function createEngine(startX: number, startY: number): ((x: number, y: number) => void) | null {
  const root = getComputedStyle(document.documentElement);
  const accent = toRgb(root.getPropertyValue('--accent') || '#26c9c0');
  const ink = toRgb(root.getPropertyValue('--ink-2') || '#9aa8b4');

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    // Above the content (which tops out at z-index 3) but under the skip link.
    zIndex: '900',
    pointerEvents: 'none',
  });

  const c2d = canvas.getContext('2d', { alpha: true });
  if (!c2d) return null;
  const ctx = c2d;
  document.body.appendChild(canvas);

  // Mostly a cool grey pulled toward the accent, with one pure-cyan sprite for
  // the occasional bright wisp. Pure accent across the board reads as neon
  // sparkles; the desaturated majority is what makes it read as vapour.
  const smoke = mix(ink, accent, 0.45);
  const sprites = [
    buildSprite(smoke),
    buildSprite(smoke),
    buildSprite(accent),
    buildSprite(mix(ink, accent, 0.2)),
  ];

  let w = 0;
  let h = 0;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.round(w * RES));
    canvas.height = Math.max(1, Math.round(h * RES));
    // Draw in CSS pixels; the backing store does the downscale.
    ctx.setTransform(RES, 0, 0, RES, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* ── Pointer ─────────────────────────────────────────────────── */

  // Both positions seed to the arming event, so the opening frame does not
  // emit a trail all the way from the origin.
  let px = startX;
  let py = startY;
  let lastX = startX;
  let lastY = startY;
  let vx = 0;
  let vy = 0;
  let travel = 0; // px of unspent travel, drained by EMIT_STEP
  let idle = 0; // seconds of unspent idle time
  let inside = true;

  function update(x: number, y: number) {
    px = x;
    py = y;
    inside = true;
  }

  // Leaving the document stops emission; the live particles still finish.
  // Deliberately NOT hooked to window blur — focus and pointer position are
  // unrelated. A background window still has the cursor sitting over it, and
  // killing emission on blur meant the trail died whenever anything else took
  // focus and did not come back until the mouse moved again.
  document.addEventListener('pointerleave', () => (inside = false));

  /* ── Particle pool ───────────────────────────────────────────── */

  const pool: Puff[] = [];
  let live = 0;

  function emit(x: number, y: number, scale: number) {
    if (live >= MAX) return;

    const p: Puff = pool[live] ?? ({} as Puff);
    pool[live] = p;
    live++;

    // Born a little off-axis so the column has width from the first frame.
    p.x = x + (Math.random() - 0.5) * 14;
    p.y = y + (Math.random() - 0.5) * 14;
    // A fifth of the pointer's speed, which is enough to make the trail lean
    // into the direction of travel without flinging particles off screen.
    p.vx = vx * 0.2 + (Math.random() - 0.5) * 30;
    p.vy = vy * 0.2 + (Math.random() - 0.5) * 30;
    p.r = (R_MIN + Math.random() * R_VAR) * scale;
    p.grow = 2 + Math.random() * 1.3;
    p.rot = Math.random() * Math.PI * 2;
    p.spin = (Math.random() - 0.5) * 1.4;
    p.age = 0;
    p.life = LIFE_MIN + Math.random() * (LIFE_MAX - LIFE_MIN);
    p.sprite = (Math.random() * sprites.length) | 0;
    p.seed = Math.random() * 100;
  }

  /* ── Frame ───────────────────────────────────────────────────── */

  let elapsed = 0;

  function frame(_time: number, delta: number) {
    // lagSmoothing is off globally, so a backgrounded tab hands back a delta of
    // several seconds. Clamped, or every live particle dies in one step.
    const dt = Math.min(delta / 1000, 1 / 30);
    elapsed += dt;

    // Pointer velocity in px/s, smoothed so a single jittery event does not
    // spike the whole trail.
    const dx = px - lastX;
    const dy = py - lastY;
    if (dt > 0) {
      vx += (dx / dt - vx) * 0.25;
      vy += (dy / dt - vy) * 0.25;
    }

    if (inside) {
      const dist = Math.hypot(dx, dy);
      travel += dist;

      // Spread this frame's puffs evenly across the segment just travelled.
      // This is the whole difference between a trail and a row of clumps.
      const n = Math.min(Math.floor(travel / EMIT_STEP), EMIT_BUDGET);
      for (let k = 1; k <= n; k++) {
        const f = k / n;
        emit(lastX + dx * f, lastY + dy * f, 1);
      }
      travel -= n * EMIT_STEP;
      // A pointer that teleported (alt-tab, second monitor) leaves more travel
      // banked than the budget can spend. Drop it rather than trickling it out.
      if (travel > EMIT_STEP * EMIT_BUDGET) travel = 0;

      // A slow wisp while the pointer rests, so it never goes fully dead.
      idle += dt;
      const step = 1 / IDLE_RATE;
      while (idle >= step) {
        idle -= step;
        emit(px, py, 0.7);
      }
    }

    lastX = px;
    lastY = py;

    ctx.clearRect(0, 0, w, h);
    if (!live) return;

    ctx.globalCompositeOperation = 'lighter';

    // Backwards, so a dead particle can be swapped with the last live one and
    // parked at the tail for emit() to reuse — every object stays in exactly
    // one slot. Reversing the draw order costs nothing: 'lighter' is
    // commutative, so the frame composites identically either way.
    for (let i = live - 1; i >= 0; i--) {
      const p = pool[i];
      p.age += dt;

      if (p.age >= p.life) {
        live--;
        pool[i] = pool[live];
        pool[live] = p;
        continue;
      }

      const t = p.age / p.life;

      // Two sine bands at different frequencies standing in for curl noise.
      // Cheap, and at this scale nobody can tell the difference.
      p.vx += Math.sin(p.y * 0.012 + elapsed * 1.4 + p.seed) * 34 * dt;
      p.vy += Math.cos(p.x * 0.011 + elapsed * 1.1 + p.seed) * 22 * dt;
      p.vy -= 26 * dt; // buoyancy

      // Exponential drag, so the inherited velocity bleeds off smoothly
      // regardless of frame rate.
      const drag = Math.exp(-2.2 * dt);
      p.vx *= drag;
      p.vy *= drag;

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;

      // Quick in, long out — the shape of something dissipating.
      const fade = t < 0.18 ? t / 0.18 : (1 - t) / 0.82;
      const r = p.r * (1 + (p.grow - 1) * t);

      ctx.globalAlpha = fade * ALPHA;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(sprites[p.sprite], -r, -r, r * 2, r * 2);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  gsap.ticker.add(frame);
  return update;
}

/**
 * Arms on the first non-touch pointer event, and builds nothing until then.
 *
 * The obvious gate is `(hover: hover) and (pointer: fine)`, and it is wrong.
 * On a Windows touchscreen laptop the browser reports the TOUCHSCREEN as the
 * primary pointer — measured on this machine, headed Edge returns
 * `hover: none`, `pointer: coarse`, and `any-pointer: fine` false as well,
 * with a mouse plainly attached. Every media query says there is no mouse, so
 * the effect never initialised at all.
 *
 * A pointermove carrying pointerType 'mouse' or 'pen' is ground truth: if one
 * arrives, the device has a pointer that hovers, whatever the queries claim.
 * Touch is still filtered out — smoke that only appears where a finger has
 * already been is noise — so a phone attaches one idle listener and allocates
 * nothing else.
 */
export function initSmoke() {
  if (started) return;
  started = true;

  let update: ((x: number, y: number) => void) | null = null;
  let dead = false;

  window.addEventListener(
    'pointermove',
    (e) => {
      if (dead || e.pointerType === 'touch') return;
      if (update) {
        update(e.clientX, e.clientY);
        return;
      }
      update = createEngine(e.clientX, e.clientY);
      // No 2D context available: stop listening rather than retrying forever.
      if (!update) dead = true;
    },
    { passive: true },
  );
}
