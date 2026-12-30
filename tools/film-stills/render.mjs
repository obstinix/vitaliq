/*
 * Renders the picture each chapter of the film shows when there is no WebGL or
 * no JavaScript. Run it after changing the scene:
 *
 *   node tools/film-stills/render.mjs http://127.0.0.1:8000 [folder]
 *
 * It borrows Playwright from tests/e2e and uses the installed Chrome, on a
 * computer with a graphics card. The map chapter has no picture: the page draws
 * it from the data. State levels are cleared here, so that no still shows
 * figures that will go out of date.
 */
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const { chromium } = createRequire(new URL('../../tests/e2e/', import.meta.url))('@playwright/test');
const [base = 'http://127.0.0.1:8000', folder = fileURLToPath(new URL('../../public/assets/img/film/', import.meta.url))] = process.argv.slice(2);
const SHOTS = [
  { suffix: '', width: 1600, height: 900, scale: 1 },
  { suffix: '-tall', width: 390, height: 844, scale: 2, crop: 450 },
];

mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] });
let total = 0;
for (const { suffix, width, height, scale, crop = height } of SHOTS) {
  // bypassCSP concerns this browser only: it lets the script add a style and encode pictures in the page.
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: 'reduce', bypassCSP: true, serviceWorkers: 'block' });
  await page.route(`${base}/`, async (route) => {
    const response = await route.fetch(), body = await response.text();
    await route.fulfill({ response, body: body.replace(/(id="film-tiles">)([^<]+)/, (_, tag, json) => tag + JSON.stringify(JSON.parse(json).map(([code, row, column]) => [code, row, column, 0]))) });
  });
  await page.goto(`${base}/`);
  await page.waitForFunction(() => window.filmState?.().ready || document.documentElement.classList.contains('flat'), null, { timeout: 30_000 });
  if (await page.evaluate(() => document.documentElement.classList.contains('flat'))) throw new Error('This browser has no graphics card to draw the scene with.');
  await page.addStyleTag({ content: '.bar, .bar *, .ch, .film-rail, .glow, .lens, .set::after { opacity: 0 !important; visibility: hidden !important; }' });
  const chapters = await page.locator('[data-ch]').evaluateAll((all) => all.map((c) => c.id));
  for (const [i, id] of chapters.entries()) {
    if (id === 'map') continue;
    await page.evaluate((k) => { const film = document.querySelector('[data-film]'); scrollTo({ top: film.offsetTop + k * (film.offsetHeight - innerHeight), behavior: 'instant' }); }, i / (chapters.length - 1));
    await page.waitForTimeout(500);
    const png = (await page.screenshot({ clip: { x: 0, y: 0, width, height: crop } })).toString('base64');
    const webp = Buffer.from(await page.evaluate(async (data) => {
      const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height; canvas.getContext('2d').drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', 0.8).split(',')[1];
    }, png), 'base64');
    writeFileSync(join(folder, `${id}${suffix}.webp`), webp); total += webp.length;
  }
  await page.close();
}
await browser.close();
console.log(`Stills written: ${Math.round(total / 1024)} KB`);
