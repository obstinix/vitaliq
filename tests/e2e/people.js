import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { expect } from '@playwright/test';

const file = process.env.E2E_LOGINS;
if (!file) throw new Error('Set E2E_LOGINS to a file holding the output of bin/seed.php and bin/seed-platform.php.');
const accounts = Object.fromEntries([...readFileSync(file, 'utf8').matchAll(/([\w.+-]+)@([\w.-]+)\s+(\S+)/g)].map((m) => [m[1], { email: `${m[1]}@${m[2]}`, password: m[3] }]));

const sessions = new Map();

export async function as(browser, name, testInfo) {
  const account = accounts[name];
  if (!account) throw new Error(`No demo account "${name}" in E2E_LOGINS.`);
  const { viewport, hasTouch, baseURL } = testInfo.project.use;
  const context = await browser.newContext({ viewport, hasTouch, baseURL, storageState: sessions.get(name) });
  const page = await context.newPage();
  watch(page);
  if (sessions.has(name)) return page;
  await page.goto('/login');
  await page.getByLabel('Email').fill(account.email);
  await page.getByLabel('Password').fill(account.password);
  await page.locator('main').getByRole('button', { name: 'Sign in' }).click();
  await expect(page).not.toHaveURL(/\/login/);
  sessions.set(name, await context.storageState());
  return page;
}

export function watch(page) {
  page.on('pageerror', (error) => { throw error; });
  page.on('response', (r) => { if (r.status() >= 500) throw new Error(`${r.status()} from ${r.url()}`); });
}

export async function newPatient(browser, testInfo) {
  const { viewport, hasTouch, baseURL } = testInfo.project.use;
  const page = await (await browser.newContext({ viewport, hasTouch, baseURL })).newPage();
  const person = stranger();
  const password = `Journey ${randomUUID()}`;
  watch(page);
  await page.goto('/register');
  await page.locator('[name="full_name"]').fill(person.name);
  await page.locator('[name="date_of_birth"]').fill(person.birth);
  await page.locator('[name="email"]').fill(`journey.${person.mobile}@example.com`);
  await page.locator('[name="mobile"]').fill(person.mobile);
  await page.locator('[name="password"]').fill(password);
  await page.locator('[name="password_confirmation"]').fill(password);
  await page.locator('[name="consent"]').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/patient$/);
  return page;
}

export const tomorrow = () => new Date(Date.now() + 36 * 3600e3).toISOString().slice(0, 10);
const unique = () => String(Date.now()).slice(-8) + Math.floor(Math.random() * 90 + 10);

export const stranger = () => ({ name: 'Journey Test Patient', mobile: '9' + unique().slice(-9), birth: '1990-04-12' });
export const tubeCode = () => 'DM' + unique().slice(-8);

export async function fillTestDetails(page) {
  await page.locator('label:has([value="rapid_antigen"])').click();
  await page.locator('[name="reason"]').selectOption('travel');
  await page.locator('[name="exposure"]').selectOption('no');
  await page.locator('label:has([value="centre"])').click();
  await page.locator('[name="city"]').fill('Bengaluru');
  await page.locator('[name="state_code"]').selectOption('KA');
  await page.locator('[name="pincode"]').fill('560001');
  await page.locator('[name="preferred_date"]').fill(tomorrow());
  await page.locator('[name="preferred_slot"]').selectOption('morning');
  await page.locator('[name="consent"]').check();
}
