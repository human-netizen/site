import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

const instances: SplitText[] = [];

/**
 * Split an element into lines, each wrapped in an overflow:hidden mask.
 * Returns the line elements, pre-set to yPercent:100 when `hide` is true.
 *
 * The mask wrapper is what makes a reveal read as crisp rather than as a
 * fade — the line slides out from behind a hard edge.
 */
export function splitLines(el: Element | null, hide = true): HTMLElement[] {
  if (!el) return [];

  let lines: HTMLElement[];

  if (el.hasAttribute('data-split')) {
    // Already split by an earlier pass. Hand back the same line boxes rather
    // than returning nothing — two callers legitimately want these (the hero
    // exit prepares them, the intro then reveals them), and returning [] made
    // the second caller silently animate an empty set.
    lines = Array.from(el.querySelectorAll<HTMLElement>('.line'));
  } else {
    const split = new SplitText(el, { type: 'lines', linesClass: 'line' });
    instances.push(split);
    el.setAttribute('data-split', '');

    split.lines.forEach((line) => {
      const parent = line.parentElement;
      if (parent?.classList.contains('line-mask')) return;
      const mask = document.createElement('div');
      mask.className = 'line-mask';
      line.parentNode?.insertBefore(mask, line);
      mask.appendChild(line);
    });

    lines = split.lines as HTMLElement[];
  }

  if (hide) gsap.set(lines, { yPercent: 100 });
  // autoAlpha, not visibility: [data-intro] hides with BOTH opacity:0 and
  // visibility:hidden, so clearing only visibility leaves the element fully
  // transparent and the caller sees nothing.
  gsap.set(el, { autoAlpha: 1 });

  return lines;
}

/** Split into words without masks — used for the button hover swap. */
export function splitWords(el: Element | null): HTMLElement[] {
  if (!el) return [];
  const split = new SplitText(el, { type: 'words', wordsClass: 'word' });
  instances.push(split);
  return split.words as HTMLElement[];
}

/**
 * Character split that preserves any element carrying `data-keep`.
 * SplitText would shred inline icons; this walks the tree instead.
 */
export function splitCharsPreserving(el: Element | null): HTMLElement[] {
  if (!el || el.hasAttribute('data-split')) return [];
  el.setAttribute('data-split', '');

  const out: HTMLElement[] = [];

  const walk = (node: Node, into: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      for (const ch of node.textContent ?? '') {
        const span = document.createElement('span');
        span.className = 'ch';
        span.textContent = ch;
        // Keep spaces from collapsing once each glyph is its own inline-block.
        if (ch === ' ') span.style.whiteSpace = 'pre';
        into.appendChild(span);
        out.push(span);
      }
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const elNode = node as HTMLElement;

    if (elNode.hasAttribute('data-keep') || elNode.tagName === 'BR' || elNode.tagName === 'IMG') {
      into.appendChild(elNode.cloneNode(true));
      return;
    }

    const shell = elNode.cloneNode(false);
    elNode.childNodes.forEach((child) => walk(child, shell));
    if (shell.childNodes.length) into.appendChild(shell);
  };

  const frag = document.createDocumentFragment();
  Array.from(el.childNodes).forEach((n) => walk(n, frag));
  el.textContent = '';
  el.appendChild(frag);

  return out;
}

export function revertSplits() {
  instances.forEach((s) => s.revert());
  instances.length = 0;
}
