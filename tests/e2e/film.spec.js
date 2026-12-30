import { test, expect } from '@playwright/test';

/*
 * The homepage's film. A test machine rarely has a graphics card, and without
 * one the site rightly shows stills. "The film" tests therefore hide that the
 * renderer is software, and make the window small so it can keep up.
 */
const pretendCard = (page) => page.route('**/film/probe.js', (route) => route.fulfill({ contentType: 'text/javascript', body: "postMessage('Test card')" }));
const seek = (page, chapter) => page.evaluate((i) => {
  const film = document.querySelector('[data-film]');
  window.scrollTo({ top: film.offsetTop + (i / 8) * (film.offsetHeight - window.innerHeight), behavior: 'instant' });
}, chapter);
const settled = (page, chapter) => expect.poll(() => page.evaluate(() => window.filmState().t), { timeout: 45_000 }).toBeCloseTo(chapter, 1);
const shown = async (page, id) => Number(await page.locator(`#${id} > :is(h1, h2)`).evaluate((el) => getComputedStyle(el).opacity));

/** Collects anything that should never happen on the way. */
function listen(page) {
  const faults = [];
  page.on('pageerror', (e) => faults.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) faults.push(`${r.status()} ${r.url()}`); });
  return faults;
}

test.describe('the film', () => {
  test.setTimeout(270_000); // drawn by the processor in CI, where one pass takes a minute and a half
  test.use({ serviceWorkers: 'block' }); // it would answer for probe.js before the test can
  test.beforeEach(async ({ page }, info) => {
    await pretendCard(page);
    await page.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => console.error(`Refused by the security policy: ${e.violatedDirective} ${e.blockedURI}`)));
    if (info.project.name === 'desktop') await page.setViewportSize({ width: 1010, height: 560 });
  });

  test('plays from start to end and back, with actions only at the end', async ({ page }) => {
    const faults = listen(page);
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('#open .btn')).toHaveCount(0);
    const actions = page.locator('.bar__cta');
    await expect(actions).toBeHidden();
    await expect(page.locator('.set__canvas canvas')).toHaveCount(1, { timeout: 90_000 });

    await seek(page, 3); await settled(page, 3);
    expect(await shown(page, 'collected')).toBeGreaterThan(0.9);
    expect(await shown(page, 'open')).toBeLessThan(0.05);
    await expect(actions).toBeHidden();

    await seek(page, 8); await settled(page, 8);
    await expect(page.locator('#begin').getByRole('link', { name: 'Take a test' })).toBeInViewport();
    await expect(page.locator('#begin').getByRole('link', { name: 'Track a test' })).toBeInViewport();
    await expect(page.locator('#begin').getByRole('link', { name: 'Sign in' })).toBeInViewport();
    await expect(actions.getByRole('link', { name: 'Take a test' })).toBeVisible();

    await seek(page, 0); await settled(page, 0);
    expect(await shown(page, 'open')).toBeGreaterThan(0.9);
    await expect(actions, 'Going back hides them again').toBeHidden();
    expect(faults).toEqual([]);
  });

  test('shows the opening still until the scene is drawn', async ({ page }) => {
    let draw;
    const held = new Promise((release) => { draw = release; });
    await page.route('**/film/scene.js*', async (route) => { await held; await route.continue(); });
    await page.goto('/', { waitUntil: 'commit' });
    const still = page.locator('.set__poster');
    await expect.poll(() => still.locator('img').evaluate((img) => img.naturalWidth)).toBe(1600);
    await expect(still).toHaveCSS('opacity', '1');
    await seek(page, 3); await settled(page, 3);
    await expect(still, 'It belongs to the opening only').toHaveCSS('opacity', '0');
    await seek(page, 0); await settled(page, 0);
    await expect(still).toHaveCSS('opacity', '1');
    draw();
    await expect(page.locator('.set__canvas canvas')).toHaveCount(1, { timeout: 90_000 });
    await expect(still, 'The film has taken over').toHaveCSS('visibility', 'hidden');
  });

  test('can be skipped, and reached by keyboard', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveText('Skip the story');
    await page.keyboard.press('Enter');
    await settled(page, 8);
    await expect(page.locator(':focus')).toHaveText('Take a test');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/test\/new$/);
  });

  // Many frames have to be drawn here, and CI has no graphics card: a small picture, already at its lowest sharpness.
  test.describe('on a slow page', () => {
    test.use({ deviceScaleFactor: 0.75 });
    test('is not given up when the browser slows a page nobody is using', async ({ page }) => {
      // Makes every frame look slow, as when a window is covered. The paper chapter rests, so real frames stay quick.
      await page.addInitScript(() => {
        const now = Date.now; let from = 0;
        Date.now = () => { const t = now(); return window.slowFrames ? (from ||= t) + (t - from) * 25 : t; };
      });
      await page.setViewportSize({ width: 360, height: 300 });
      await page.goto('/');
      await expect(page.locator('.set__canvas canvas')).toHaveCount(1, { timeout: 90_000 });
      await seek(page, 6); await settled(page, 6);
      await page.waitForTimeout(700); // the last scroll is over
      const frames = (n) => page.evaluate((count) => new Promise((done) => { const next = () => (count-- > 0 ? requestAnimationFrame(next) : done()); next(); }), n);
      const before = await page.evaluate(() => { window.slowFrames = true; return window.filmState().ratio; });
      await frames(300);
      await expect(page.locator('html')).not.toHaveClass(/flat/);
      expect(await page.evaluate(() => window.filmState().ratio), 'The picture stays as sharp').toBe(before);

      await page.evaluate(() => new Promise((done) => {
        let i = 0;
        const next = () => {
          if (i++ > 900 || document.documentElement.classList.contains('flat')) { done(); return; }
          window.scrollBy({ top: i % 2 ? 2 : -2, behavior: 'instant' });
          requestAnimationFrame(next);
        };
        next();
      }));
      await expect(page.locator('html'), 'A device that is slow while in use does get the stills').toHaveClass(/flat/);
    });
  });

  test('cuts between stills with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await seek(page, 2.4);
    await expect.poll(() => page.evaluate(() => window.filmState().t)).toBe(2);
    expect(await shown(page, 'assigned')).toBe(1);
    await page.mouse.move(200, 200);
    await expect(page.locator('html')).not.toHaveClass(/has-cursor/);
  });
});

test('without WebGL every chapter reads as a section, with its picture', async ({ page }) => {
  const faults = listen(page);
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : real.call(this, kind, ...rest); };
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/flat/);
  await expect(page.locator('.set__poster')).toBeHidden();
  for (const chapter of await page.locator('[data-ch]').all()) {
    await chapter.scrollIntoViewIfNeeded();
    await expect(chapter.getByRole('heading')).toBeVisible();
    const still = chapter.locator('.ch__still img');
    if (await still.count()) await expect.poll(() => still.evaluate((img) => img.naturalWidth)).toBeGreaterThan(300);
    else await expect(chapter.locator('.ch__tiles li')).toHaveCount(36);
  }
  await expect(page.locator('.bar__cta').getByRole('link', { name: 'Take a test' })).toBeAttached();
  expect(faults).toEqual([]);
});

test('without scripts the story and every link are still there', async ({ browser }, info) => {
  const { viewport, baseURL } = info.project.use;
  const page = await (await browser.newContext({ viewport, baseURL, javaScriptEnabled: false })).newPage();
  await page.goto('/');
  await expect(page.locator('#begin').getByRole('link', { name: 'Take a test' })).toBeVisible();
  await page.locator('[data-drawer-open]').click();
  await expect(page.locator('#site-menu').getByRole('link', { name: 'Symptoms' })).toBeVisible();
});

test('the menu holds every public destination from the first moment', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-drawer-open]').click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  for (const name of ['Take a test', 'Track a test', 'Verify a report', 'Sign in', 'Care', 'Labs', 'Intelligence', 'Control', 'COVID-19', 'Symptoms', 'Prevention', 'About tests', 'Questions', 'Announcements', 'Community', 'Statistics', 'Developers', 'Create an account', 'Contact and help', 'Your information']) {
    await expect(menu.getByRole('link', { name, exact: true })).toBeVisible();
  }
  await expect(menu.getByRole('link', { name: /112/ })).toHaveAttribute('href', 'tel:112');
  await expect(menu.getByLabel('Language')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(page.locator('[data-drawer-open]')).toBeFocused();
});
