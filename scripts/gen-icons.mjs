// Writes the favicon set into public/: favicon.svg, favicon.ico (32px) and
// apple-touch-icon.png (180px). The mark is drawn with paths, not text, so it
// renders the same everywhere without a font.
// Run: npm run icons
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const pub = resolve(dirname(fileURLToPath(import.meta.url)), '../public');
const ground = '#0a0c0e';
const accent = '#26c9c0';

const mark = (radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="${radius}" fill="${ground}"/>
  <path d="M9 24V8h3.6L20 18.2V8h3v16h-3.6L12 13.8V24z" fill="${accent}"/>
</svg>
`;

await writeFile(resolve(pub, 'favicon.svg'), mark(7));

// iOS rounds the corners itself, so the touch icon is a full square.
await sharp(Buffer.from(mark(0)), { density: 1200 }).resize(180, 180).png().toFile(resolve(pub, 'apple-touch-icon.png'));

// An ICO file whose single image is a 32px PNG, which every current browser accepts.
const png = await sharp(Buffer.from(mark(7)), { density: 300 }).resize(32, 32).png().toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // image count
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt8(0, 8); // palette size
header.writeUInt8(0, 9); // reserved
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14); // image size
header.writeUInt32LE(22, 18); // image offset
await writeFile(resolve(pub, 'favicon.ico'), Buffer.concat([header, png]));

console.log('Wrote favicon.svg, favicon.ico and apple-touch-icon.png');
