import { test, expect } from '@playwright/test';

/* The showcase on GitHub Pages. Build it first: php tools/showcase/build.php */
const HOME = '/vitaliq/';
const pretendCard = (page) => page.route('**/film/probe.js', (route) => route.fulfill({ contentType: 'text/javascript', body: "postMessage('Test card')" }));
const seek = (page, chapter) => page.evaluate((i) => {
  const film = document.querySelector('[data-film]');
  window.scrollTo({ top: film.offsetTop + (i / 8) * (film.offsetHeight - window.innerHeight), behavior: 'instant' });
}, chapter);
const settled = (page, chapter) => expect.poll(() => page.evaluate(() => window.filmState().t), { timeout: 45_000 }).toBeCloseTo(chapter, 1);

/** Anything that should not happen: script errors, missing files, refusals by the policy, requests to other sites. */
function listen(page) {
  const faults = [];
  page.on('pageerror', (e) => faults.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) faults.push(`${r.status()} ${r.url()}`); });
  page.on('request', (r) => { const u = new URL(r.url()); if (/^http/.test(u.protocol) && (u.host !== '127.0.0.1:8130' || !u.pathname.startsWith(HOME))) faults.push(`outside ${HOME}: ${r.url()}`); });
  return faults;
}

test('plays the film under /vitaliq/, and offers the code and the demo', async ({ page }, info) => {
  test.setTimeout(270_000);
  await pretendCard(page);
  if (info.project.name === 'desktop') await page.setViewportSize({ width: 1010, height: 560 });
  const faults = listen(page);
  await page.goto(HOME);
  await expect(page.locator('#open')).toContainText('The full app needs PHP and MariaDB');
  await expect(page.locator('.set__canvas canvas')).toHaveCount(1, { timeout: 90_000 });
  await seek(page, 4); await settled(page, 4);
  await seek(page, 8); await settled(page, 8);
  await expect(page.locator('#begin').getByRole('link', { name: 'View the code' })).toBeInViewport();
  await expect(page.locator('#begin').getByRole('link', { name: 'Watch the demo' })).toBeInViewport();
  await expect(page.locator('#begin')).toContainText('Showcase of a demonstration system');
  await seek(page, 0); await settled(page, 0);
  expect(faults).toEqual([]);
});

test('has no dead links, no forms and nothing that needs the application', async ({ page, request }) => {
  await page.goto(HOME);
  await expect(page.locator('form, input, select, textarea')).toHaveCount(0);
  for (const gone of ['Take a test', 'Track a test', 'Sign in', 'Create an account', 'Verify a report']) {
    await expect(page.getByRole('link', { name: gone, includeHidden: true })).toHaveCount(0);
  }
  const links = await page.locator('a').evaluateAll((all) => [...new Set(all.map((a) => a.href))]);
  for (const link of links) {
    const url = new URL(link);
    if (url.protocol === 'tel:') continue;
    if (url.origin === 'http://127.0.0.1:8130') {
      expect((await request.get(url.origin + url.pathname)).status(), link).toBe(200);
      if (url.hash) await expect(page.locator(url.hash), link).toHaveCount(1);
    } else {
      expect(url.href, 'Other sites: only the repository and the WHO').toMatch(/^https:\/\/(github\.com\/obstinix\/vitaliq|data\.who\.int)/);
    }
  }
  const text = await page.content();
  expect(text).not.toMatch(/@vitaliq\.example|csrf|password/i);
  for (const path of ['.env', 'index.php', 'assets/js/app.js', 'assets/js/sw.js', 'demo-logins.txt']) {
    expect((await request.get(HOME + path)).status(), path).toBe(404);
  }
});

test('tours the four environments, and labels fixed figures as sample data', async ({ page }) => {
  await page.goto(`${HOME}#tour`);
  const tour = page.locator('#tour');
  await tour.scrollIntoViewIfNeeded();
  await expect(tour).toContainText('filled with sample data');
  for (const name of ['Labs', 'Intelligence', 'Control', 'Care']) {
    const stop = tour.getByRole('button', { name, exact: true });
    await stop.click();
    await expect(stop).toHaveAttribute('aria-current', 'true');
    const screen = page.locator(`#tour-${name.toLowerCase()} img`);
    await expect(screen).toBeInViewport({ ratio: 0.2 });
    await expect.poll(() => screen.evaluate((img) => img.naturalWidth)).toBeGreaterThan(700);
  }
  await expect(page.locator('#map .fine')).toHaveText(/Fixed sample data/);
  await expect(page.locator('.shot-note')).toHaveCount(2);
  await expect(page.locator('.intel__map figcaption')).toContainText('sample data');
});

test('the menu opens, closes and leads to a place on the page', async ({ page }) => {
  await page.goto(HOME);
  await page.locator('[data-drawer-open]').click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu.getByRole('link', { name: 'Watch the demo' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await page.locator('[data-drawer-open]').click();
  await menu.getByRole('link', { name: 'Short tour' }).click();
  await expect(page.locator('#tour-title')).toBeInViewport({ timeout: 15_000 });
});

test('shows one settled picture for each chapter with reduced motion', async ({ page }) => {
  await pretendCard(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const faults = listen(page);
  await page.goto(HOME);
  await seek(page, 2.4);
  await expect.poll(() => page.evaluate(() => window.filmState().t)).toBe(2);
  await expect(page.locator('#assigned h2')).toHaveCSS('opacity', '1');
  await expect(page.locator('html')).not.toHaveClass(/has-cursor/);
  expect(faults).toEqual([]);
});

test('without WebGL every chapter is a section with its still', async ({ page }) => {
  const faults = listen(page);
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : real.call(this, kind, ...rest); };
  });
  await page.goto(HOME);
  await expect(page.locator('html')).toHaveClass(/flat/);
  for (const chapter of await page.locator('[data-ch]').all()) {
    await chapter.scrollIntoViewIfNeeded();
    await expect(chapter.getByRole('heading')).toBeVisible();
    const still = chapter.locator('.ch__still img');
    if (await still.count()) await expect.poll(() => still.evaluate((img) => img.naturalWidth)).toBeGreaterThan(300);
  }
  await expect(page.locator('#begin').getByRole('link', { name: 'View the code' })).toBeVisible();
  expect(faults).toEqual([]);
});

test('without scripts the story, the tour and the menu still work', async ({ browser }, info) => {
  const page = await (await browser.newContext({ viewport: info.project.use.viewport, javaScriptEnabled: false })).newPage();
  await page.goto(`http://127.0.0.1:8130${HOME}`);
  await expect(page.locator('#begin').getByRole('link', { name: 'Watch the demo' })).toBeVisible();
  await expect(page.locator('#tour-control img')).toBeAttached();
  await page.locator('[data-drawer-open]').click();
  await expect(page.locator('#site-menu').getByRole('link', { name: 'About this page' })).toBeVisible();
});

test('fits every width from 320 to 1920', async ({ page }) => {
  await page.goto(HOME);
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), String(width)).toBeLessThanOrEqual(0);
  }
});
