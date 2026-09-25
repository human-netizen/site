// Renders the 1200x630 share image to public/og.png with Playwright.
// Run: npm run og   (uses the installed Chrome; set PW_CHANNEL= to use Playwright's Chromium)
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const font = async (path) => (await readFile(resolve(root, 'node_modules', path))).toString('base64');
const archivo = await font('@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2');
const martian = await font('@fontsource-variable/martian-mono/files/martian-mono-latin-standard-normal.woff2');
const portrait = (
  await sharp(resolve(root, 'src/assets/portrait.png')).resize(640, 640).flop().webp({ quality: 90 }).toBuffer()
).toString('base64');
const cf = JSON.parse(await readFile(resolve(root, 'src/data/codeforces.json'), 'utf8'));

// Mirrors the site's hero: wide mono name, rim-lit portrait, graph paper, proof numbers.
const html = `<!doctype html><html><head><style>
@font-face { font-family: Archivo; src: url(data:font/woff2;base64,${archivo}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: Martian; src: url(data:font/woff2;base64,${martian}) format('woff2'); font-weight: 100 900; font-stretch: 75% 112.5%; }
* { margin: 0; box-sizing: border-box; }
body { position: relative; width: 1200px; height: 630px; background: #0a0c0e; color: #e7edf2; font-family: Archivo; overflow: hidden; }
.paper { position: absolute; inset: 0; background-image: linear-gradient(to right, rgba(231,237,242,.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(231,237,242,.07) 1px, transparent 1px); background-size: 48px 48px; -webkit-mask-image: radial-gradient(ellipse 80% 80% at 20% 30%, #000 20%, transparent 75%); }
.rim { position: absolute; right: -40px; bottom: 0; width: 640px; height: 640px; background: radial-gradient(38% 34% at 50% 32%, rgba(240,160,75,.34), transparent 72%), radial-gradient(45% 40% at 62% 58%, rgba(38,201,192,.2), transparent 75%); filter: blur(20px); }
.photo { position: absolute; right: -40px; bottom: 0; width: 640px; height: 640px; -webkit-mask-image: linear-gradient(to bottom, #000 80%, transparent); }
.text { position: absolute; left: 72px; top: 64px; bottom: 56px; display: flex; flex-direction: column; }
.rank { font-family: Martian; font-size: 20px; letter-spacing: .04em; color: #9aa8b4; }
.rank b { color: #26c9c0; } .rank i { font-style: normal; color: #7d9dff; font-weight: 700; }
h1 { margin-top: 18px; font-family: Martian; font-weight: 800; font-stretch: 112.5%; font-size: 128px; line-height: .86; letter-spacing: -.04em; }
h1 span { display: block; } h1 span + span { color: #26c9c0; }
.role { margin-top: 26px; font-size: 25px; color: #9aa8b4; } .role b { color: #e7edf2; font-weight: 600; }
.proof { margin-top: auto; display: flex; gap: 40px; }
.proof div { display: grid; gap: 4px; } .proof strong { font-family: Martian; font-size: 40px; font-weight: 700; letter-spacing: -.03em; }
.proof strong small { font-size: 20px; color: #808c98; font-weight: 500; } .proof span { font-size: 18px; color: #9aa8b4; }
.url { position: absolute; right: 40px; top: 44px; font-family: Martian; font-size: 20px; color: #9aa8b4; padding: 8px 16px; border: 1px solid rgba(231,237,242,.2); border-radius: 999px; background: rgba(15,18,21,.8); }
</style></head><body>
<div class="paper"></div>
<div class="rim"></div>
<img class="photo" src="data:image/webp;base64,${portrait}" alt="">
<p class="url">niloy.is-a.dev</p>
<div class="text">
  <p class="rank"><b>SPECIALIST ${cf.rating}</b> · MAX <i>${cf.maxRating} EXPERT</i></p>
  <h1><span>NILOY</span><span>DAS</span></h1>
  <p class="role"><b>Backend engineer.</b> Java · Spring Boot · PostgreSQL</p>
  <div class="proof">
    <div><strong>66th<small>/313</small></strong><span>ICPC Dhaka Regional ’25</span></div>
    <div><strong>${cf.maxRating}</strong><span>Codeforces max</span></div>
    <div><strong>${cf.solved.toLocaleString('en-US')}</strong><span>Problems solved</span></div>
  </div>
</div>
</body></html>`;

const channel = process.env.PW_CHANNEL ?? 'chrome';
const browser = await chromium.launch(channel ? { channel } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: resolve(root, 'public/og.png') });
await browser.close();
console.log('Wrote public/og.png');
