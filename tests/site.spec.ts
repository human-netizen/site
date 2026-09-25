import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const cf = JSON.parse(readFileSync(new URL('../src/data/codeforces.json', import.meta.url), 'utf8'));

const pages = ['/', '/work/studyloop/', '/work/hexacraft/', '/work/codechamp/', '/404'];
const widths = [320, 375, 390, 768, 899, 900, 901, 1024, 1280, 1440, 1920];

async function expectFigures(page: Page) {
  await expect(page.getByRole('heading', { level: 1, name: 'Niloy Das' })).toBeVisible();
  const totals = page.locator('#contests dl');
  await expect(totals).toContainText(cf.solved.toLocaleString('en-US'));
  await expect(totals).toContainText(String(cf.contests));
  await expect(totals).toContainText(String(cf.maxRating));
  await expect(page.locator('#contests table.placements tbody tr')).toHaveCount(6);
}

test('home page shows its content without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expectFigures(page);
  await context.close();
});

test('home page shows its content with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expectFigures(page);
});

test('the H1 accessible name is the full name', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveAccessibleName('Niloy Das');
});

for (const width of widths) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of pages) {
      await page.goto(path);
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(scroll, `${path} at ${width}px`).toBe(client);
    }
  });
}

test('the nav stays visible after resizing across breakpoints', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  for (const width of [720, 1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  }
});

test('Tab reaches every link and button in order', async ({ page }) => {
  await page.goto('/');
  const expected = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('a[href], button:not([hidden]), summary')]
      .filter((el) => el.getClientRects().length > 0 || el.classList.contains('skip'))
      .map((el) => el.outerHTML),
  );
  const reached: string[] = [];
  for (let i = 0; i < expected.length + 5; i++) {
    await page.keyboard.press('Tab');
    const html = await page.evaluate(() => (document.activeElement === document.body ? null : document.activeElement!.outerHTML));
    if (!html || reached.includes(html)) break;
    reached.push(html);
  }
  expect(reached).toEqual(expected);
});

test('the skip link moves focus into main', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('no text is smaller than 12px', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of pages) {
      await page.goto(path);
      const tooSmall = await page.evaluate(() => {
        const out: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const el = node.parentElement!;
          if (!node.textContent!.trim() || el.closest('.visually-hidden, script, style')) continue;
          if (el.getClientRects().length === 0) continue;
          const size = parseFloat(getComputedStyle(el).fontSize);
          if (size < 12) out.push(`${size}px: ${node.textContent!.trim().slice(0, 40)}`);
        }
        return out;
      });
      expect(tooSmall, `${path} at ${width}px`).toEqual([]);
    }
  }
});

for (const path of pages) {
  // Contrast is judged on the settled design: with reduced motion nothing is mid-fade.
  test(`axe finds no serious issues on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });
}

test('every image has alt text', async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    const missing = await page.locator('img:not([alt])').count();
    expect(missing, path).toBe(0);
  }
});

test('the copy button copies the address and announces it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  // Chrome only allows clipboard writes from the focused page.
  await page.bringToFront();
  const button = page.locator('button[data-copy]');
  await expect(button).toHaveText('Copy address');
  await button.click();
  await expect(button).toHaveText('Copied');
  await expect(page.getByRole('status')).toHaveText('Email address copied to the clipboard.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('niloyokasd@gmail.com');
});

test('head tags for search and sharing are present', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://niloy.is-a.dev/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://niloy.is-a.dev/og.png');
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld['@type']).toBe('Person');
  for (const file of ['/robots.txt', '/sitemap-index.xml', '/favicon.ico', '/favicon.svg', '/og.png', '/niloy-das-resume.pdf']) {
    expect((await request.get(file)).status(), file).toBe(200);
  }
});

test('reduced motion leaves nothing animating', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of pages) {
    await page.goto(path);
    await page.mouse.wheel(0, 3000);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
    expect(running, path).toBe(0);
  }
});

test('nothing stays hidden once it has scrolled into view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const count = await page.locator('.reveal, .reveal-mask, .enter, tbody tr').count();
  const stuck: string[] = [];
  for (let i = 0; i < count; i++) {
    const el = page.locator('.reveal, .reveal-mask, .enter, tbody tr').nth(i);
    await el.evaluate((node) => {
      const r = node.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: 'instant' });
    });
    await page.waitForTimeout(50);
    const state = await el.evaluate((node) => {
      document.getAnimations().forEach((a) => a.timeline instanceof DocumentTimeline && a.finish());
      const cs = getComputedStyle(node);
      return { opacity: cs.opacity, clip: cs.clipPath, text: node.textContent!.trim().slice(0, 30) };
    });
    if (state.opacity !== '1' || state.clip !== 'none') stuck.push(`${state.text} (opacity ${state.opacity}, clip ${state.clip})`);
  }
  expect(stuck).toEqual([]);
});

test('stacked project panels never cover a focused link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('#work-title').scrollIntoViewIfNeeded();
  const links = page.locator('#work .deck a');
  const n = await links.count();
  await links.first().focus();
  for (let i = 0; i < n; i++) {
    // Focus scrolls smoothly; wait for it to settle before hit-testing.
    await expect(page.locator(':focus')).toBeInViewport({ ratio: 0.95 });
    await page.waitForTimeout(150);
    const covered = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return hit && (el === hit || el.contains(hit)) ? null : `${el.textContent!.trim()} is covered by ${hit?.className}`;
    });
    expect(covered).toBeNull();
    await page.keyboard.press('Tab');
  }
});

test('view-transition names are unique on each page', async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    const dupes = await page.evaluate(() => {
      const names = [...document.querySelectorAll<HTMLElement>('*')]
        .map((el) => getComputedStyle(el).viewTransitionName)
        .filter((n) => n && n !== 'none');
      return names.filter((n, i) => names.indexOf(n) !== i);
    });
    expect(dupes, path).toEqual([]);
  }
});

test('first-load JavaScript stays under 4 KB gzipped', async () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const scripts = [...html.matchAll(/src="\/_astro\/([^"]+\.js)"/g)].map((m) => m[1]);
  const all = new Set([...scripts, ...readdirSync(new URL('../dist/_astro/', import.meta.url)).filter((f) => html.includes(f) && f.endsWith('.js'))]);
  const bytes = [...all].reduce((sum, f) => sum + gzipSync(readFileSync(new URL(`../dist/_astro/${f}`, import.meta.url))).length, 0);
  expect(all.size).toBeGreaterThan(0);
  expect(bytes).toBeLessThanOrEqual(4096);
});
