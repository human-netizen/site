import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * CURVED TIMELINE CONNECTORS
 *
 * Cards alternate left/right. Between each consecutive pair we draw a cubic
 * bezier that leaves the lower edge of one card and arrives at the upper edge
 * of the next, with a dot at each end. Paths are measured from real element
 * positions, so they survive reflow — and are rebuilt on resize.
 *
 * Each path draws itself as its own card scrolls in, via stroke-dashoffset.
 */

let built = false;

const NS = 'http://www.w3.org/2000/svg';

function el<K extends keyof SVGElementTagNameMap>(name: K): SVGElementTagNameMap[K] {
  return document.createElementNS(NS, name);
}

export function buildThreads() {
  const wrap = document.querySelector<HTMLElement>('[data-timeline]');
  const svg = document.querySelector<SVGSVGElement>('[data-threads]');
  if (!wrap || !svg) return;
  if (window.innerWidth < 901) return;

  svg.innerHTML = '';

  const wrapBox = wrap.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${wrapBox.width} ${wrapBox.height}`);

  const entries = Array.from(wrap.querySelectorAll<HTMLElement>('[data-entry]'));
  const cards = entries.map((e) => e.querySelector<HTMLElement>('[data-card]')!).filter(Boolean);

  for (let i = 0; i < cards.length - 1; i++) {
    const a = cards[i].getBoundingClientRect();
    const b = cards[i + 1].getBoundingClientRect();

    // Local coordinates within the timeline wrapper.
    const ax = a.left - wrapBox.left + (entries[i].classList.contains('is-right') ? 0 : a.width);
    const ay = a.bottom - wrapBox.top;
    const bx = b.left - wrapBox.left + (entries[i + 1].classList.contains('is-right') ? 0 : b.width);
    const by = b.top - wrapBox.top;

    // Control points pulled vertically, so the curve leaves and arrives
    // roughly perpendicular to the card edges — reads as a drawn thread
    // rather than a diagonal line.
    const lift = Math.max(40, (by - ay) * 0.55);
    const d = `M ${ax} ${ay} C ${ax} ${ay + lift}, ${bx} ${by - lift}, ${bx} ${by}`;

    // Colors go through .style, not setAttribute — var() does not reliably
    // resolve inside SVG presentation attributes, and a silent failure here
    // means invisible threads.
    const path = el('path');
    path.setAttribute('d', d);
    path.style.fill = 'none';
    path.style.stroke = 'var(--accent)';
    path.style.strokeWidth = '1.5';
    path.style.strokeOpacity = '0.55';
    path.style.strokeLinecap = 'round';
    svg.appendChild(path);

    const dotA = el('circle');
    dotA.setAttribute('cx', String(ax));
    dotA.setAttribute('cy', String(ay));
    dotA.setAttribute('r', '5');
    dotA.style.fill = 'var(--accent)';

    const dotB = el('circle');
    dotB.setAttribute('cx', String(bx));
    dotB.setAttribute('cy', String(by));
    dotB.setAttribute('r', '5');
    dotB.style.fill = 'var(--ground)';
    dotB.style.stroke = 'var(--accent)';
    dotB.style.strokeWidth = '2';

    svg.appendChild(dotA);
    svg.appendChild(dotB);

    // Draw the path as the destination card arrives.
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set([dotA, dotB], { scale: 0, transformOrigin: 'center' });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: entries[i + 1],
        start: 'top 88%',
        once: true,
      },
    });
    tl.to(dotA, { scale: 1, duration: 0.3, ease: 'back.out(2)' })
      .to(path, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, '-=0.1')
      .to(dotB, { scale: 1, duration: 0.35, ease: 'back.out(2)' }, '-=0.25');
  }

  built = true;
}

export function rebuildThreads() {
  const svg = document.querySelector<SVGSVGElement>('[data-threads]');
  if (!svg) return;

  // Kill only the triggers this module owns.
  ScrollTrigger.getAll().forEach((t) => {
    const trg = t.vars.trigger as HTMLElement | undefined;
    if (trg?.hasAttribute?.('data-entry')) t.kill();
  });

  svg.innerHTML = '';
  built = false;
  buildThreads();
}

/** Cards rise in regardless of whether the threads are drawn. */
export function initTimelineCards() {
  document.querySelectorAll<HTMLElement>('[data-card]').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 34, autoAlpha: 0, scale: 0.96 },
      {
        y: 0,
        autoAlpha: 1,
        scale: 1,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: card, start: 'top 88%', once: true },
      },
    );
  });
}

export const threadsBuilt = () => built;
