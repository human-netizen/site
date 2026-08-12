/**
 * Optimises the hero portrait.
 *
 * `public/img/bg.png` stays the source of truth — drop a new cutout there and
 * re-run `npm run img:bg`. This writes WebP derivatives next to it; the PNG
 * remains as the <picture> fallback and is never modified.
 *
 * The source is a ~1.8MB 24-bit PNG with alpha. At the size it actually
 * renders (~88vh square) that is roughly 9x more bytes than needed, and it is
 * the hero's LCP element, so it is worth the pass.
 */
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'public/img/bg.png');

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;

const variants = [
  { out: 'public/img/bg.webp', width: 1254, quality: 82 },
  { out: 'public/img/bg-sm.webp', width: 760, quality: 80 },
];

const before = (await stat(src)).size;
console.log(`source  bg.png        ${kb(before).padStart(8)}`);

for (const { out, width, quality } of variants) {
  const dest = resolve(root, out);
  await mkdir(dirname(dest), { recursive: true });

  await sharp(src)
    // `fit: inside` keeps the square aspect and never upscales past the source.
    .resize({ width, withoutEnlargement: true })
    // effort 6 is the sweet spot: noticeably smaller than the default 4,
    // without the multi-second cost of 6+ on a photographic cutout.
    .webp({ quality, effort: 6, alphaQuality: 90 })
    .toFile(dest);

  const after = (await stat(dest)).size;
  const saved = Math.round((1 - after / before) * 100);
  console.log(`wrote   ${out.replace('public/img/', '').padEnd(14)}${kb(after).padStart(8)}  (-${saved}%)`);
}
