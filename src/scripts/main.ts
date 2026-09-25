// Progressive enhancements. The page is complete without this file.
export {};

const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

// ── Copy email ──────────────────────────────────────────────
// The button ships hidden and appears only when the Clipboard API exists,
// so the mailto link is always the baseline.
const copy = document.querySelector<HTMLButtonElement>('[data-copy]');
const copyLabel = copy?.querySelector<HTMLElement>('[data-copy-label]');
const copyStatus = document.querySelector<HTMLElement>('[data-copy-status]');

if (copy && copyLabel && copyStatus && navigator.clipboard) {
  copy.hidden = false;
  let timer: number | undefined;
  copy.addEventListener('click', async () => {
    const text = copy.dataset.copy ?? '';
    try {
      await navigator.clipboard.writeText(text);
      copyLabel.textContent = 'Copied';
      copy.classList.add('is-copied');
      copyStatus.textContent = 'Email address copied to the clipboard.';
    } catch {
      copyStatus.textContent = `Couldn’t copy. The address is ${text}.`;
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      copyLabel.textContent = 'Copy address';
      copy.classList.remove('is-copied');
      copyStatus.textContent = '';
    }, 3000);
  });
}

// ── Current section in the nav ──────────────────────────────
const nav = document.querySelector<HTMLElement>('[data-nav]');
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav] a[data-section]')];
const sections = navLinks
  .map((a) => document.getElementById(a.dataset.section!))
  .filter((s): s is HTMLElement => s !== null);

if (nav && sections.length) {
  let current: string | null = null;
  const place = () => {
    const link = navLinks.find((a) => a.dataset.section === current);
    navLinks.forEach((a) => (a === link ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    nav.style.setProperty('--o', link ? '1' : '0');
    if (link) {
      nav.style.setProperty('--x', `${link.offsetLeft}px`);
      nav.style.setProperty('--w', `${link.offsetWidth}px`);
    }
  };
  const visible = new Set<string>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id);
      current = sections.find((s) => visible.has(s.id))?.id ?? null;
      place();
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => io.observe(s));
  addEventListener('resize', place);
}

// ── Pointer glow ────────────────────────────────────────────
// Surfaces marked data-glow get a soft light that follows the pointer, and the
// hero's graph paper lights up around it. The native cursor is untouched.
if (finePointer) {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  let frame = 0;
  let last: PointerEvent | null = null;

  const paint = () => {
    frame = 0;
    if (!last) return;
    const target = (last.target as Element | null)?.closest?.<HTMLElement>('[data-glow]');
    if (target) {
      const r = target.getBoundingClientRect();
      target.style.setProperty('--gx', `${last.clientX - r.left}px`);
      target.style.setProperty('--gy', `${last.clientY - r.top}px`);
    }
    if (hero) {
      const r = hero.getBoundingClientRect();
      if (last.clientY < r.bottom) {
        hero.style.setProperty('--mx', `${last.clientX - r.left}px`);
        hero.style.setProperty('--my', `${last.clientY - r.top}px`);
      }
    }
  };

  addEventListener(
    'pointermove',
    (e) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(paint);
    },
    { passive: true },
  );
}

// ── Rating graph probe ──────────────────────────────────────
// Per-contest details load on first hover from a static JSON file.
const graph = document.querySelector<HTMLElement>('[data-graph]');

if (graph && finePointer) {
  type Point = [t: number, rating: number, old: number, rank: number, contest: string];
  const plot = graph.querySelector<HTMLElement>('.plot')!;
  const probe = graph.querySelector<HTMLElement>('.probe')!;
  const dot = probe.querySelector<HTMLElement>('.probe-dot')!;
  const contest = probe.querySelector<HTMLElement>('.tip-contest')!;
  const detail = probe.querySelector<HTMLElement>('.tip-detail')!;
  const [t0, t1, lo, hi] = ['t0', 't1', 'lo', 'hi'].map((k) => Number(graph.dataset[k]));
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let points: Point[] | null = null;
  let loading: Promise<void> | null = null;
  let inside = false;

  const load = () =>
    (loading ??= fetch('/cf-points.json')
      .then((r) => r.json())
      .then((p: Point[]) => void (points = p))
      .catch(() => void (loading = null)));

  const show = (clientX: number) => {
    if (!points || !inside) return;
    const r = plot.getBoundingClientRect();
    const t = t0 + ((clientX - r.left) / r.width) * (t1 - t0);
    let a = 0;
    let b = points.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      points[m][0] < t ? (a = m) : (b = m);
    }
    const [pt, rating, old, rank, name] = t - points[a][0] < points[b][0] - t ? points[a] : points[b];
    const x = (pt - t0) / (t1 - t0);
    const d = new Date(pt);
    const delta = rating - old;
    probe.hidden = false;
    probe.style.left = `${x * 100}%`;
    probe.classList.toggle('flip', x > 0.55);
    dot.style.top = `${((hi - rating) / (hi - lo)) * 100}%`;
    contest.textContent = name;
    detail.textContent = `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()} · rank ${rank.toLocaleString('en-US')} · ${delta >= 0 ? '+' : '−'}${Math.abs(delta)} → ${rating}`;
  };

  plot.addEventListener('pointerenter', (e) => {
    inside = true;
    void load().then(() => show(e.clientX));
  });
  plot.addEventListener('pointermove', (e) => show(e.clientX));
  plot.addEventListener('pointerleave', () => {
    inside = false;
    probe.hidden = true;
  });
}
