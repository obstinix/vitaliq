import { test, expect } from '@playwright/test';
import { as, fillTestDetails, newPatient, stranger, tubeCode, watch } from './people.js';

const main = (page) => page.locator('main');
const press = (page, name) => main(page).getByRole('button', { name }).first().click();

test('a guest requests a test and tracks it', async ({ page }) => {
  watch(page);
  const person = stranger();
  await page.goto('/');
  // The first screen has no buttons of its own; the menu offers this from the first moment.
  await page.locator('[data-drawer-open]').click();
  await page.locator('#site-menu').getByRole('link', { name: 'Take a test' }).click();
  await page.locator('[name="full_name"]').fill(person.name);
  await page.locator('[name="date_of_birth"]').fill(person.birth);
  await page.locator('[name="mobile"]').fill(person.mobile);
  await fillTestDetails(page);
  await press(page, 'Submit request');
  await expect(main(page)).toContainText(/VQ-\d{6}-\w{5}/);
  const reference = (await main(page).innerText()).match(/VQ-\d{6}-\w{5}/)[0];

  await page.goto('/track');
  await page.locator('[name="reference"]').fill(reference);
  await page.locator('[name="mobile"]').fill(person.mobile);
  await page.locator('[name="date_of_birth"]').fill('1990-04-13');
  await press(page, 'Find my request');
  await expect(main(page), 'A wrong date of birth shows nothing').not.toContainText('Submitted');
  await page.locator('[name="date_of_birth"]').fill(person.birth);
  await press(page, 'Find my request');
  await expect(main(page)).toContainText(reference);
  await expect(main(page)).toContainText('Submitted');
});

test('a sample goes from assignment to a verified result the patient can read', async ({ browser }, info) => {
  const patient = await newPatient(browser, info);
  await patient.goto('/patient/requests/new');
  await fillTestDetails(patient);
  await press(patient, 'Submit request');
  await expect(patient).toHaveURL(/\/patient\/requests\/\d+/);
  const reference = (await main(patient).innerText()).match(/VQ-\d{6}-\w{5}/)[0];

  const admin = await as(browser, 'admin', info);
  await admin.goto(`/admin/requests?status=submitted&reference=${reference}`);
  await main(admin).getByRole('link', { name: reference }).click();
  const requestUrl = admin.url();
  const ramesh = await admin.locator('[name="phlebotomist_id"] option', { hasText: 'Ramesh' }).getAttribute('value');
  await admin.locator('[name="phlebotomist_id"]').selectOption(ramesh);
  await press(admin, 'Assign');
  await expect(main(admin)).toContainText('Phlebotomist assigned');

  const phlebotomist = await as(browser, 'ramesh.kumar', info);
  await phlebotomist.goto(`/staff/tasks/${requestUrl.match(/requests\/(\d+)/)[1]}`);
  await phlebotomist.locator('[name="specimen"]').selectOption({ index: 1 });
  await phlebotomist.locator('[name="barcode"]').fill(tubeCode());
  await press(phlebotomist, 'Confirm sample collected');
  await patient.goto('/patient/requests');
  await expect(main(patient).locator('tr', { hasText: reference })).toContainText('Sample collected');

  // The laboratory opens an order for the same person, found by the request's reference.
  const lab = await as(browser, 'arvind.rao', info);
  await lab.goto(`/lab/orders/new?q=${reference}`);
  await main(lab).locator('label:has([name="patient_id"])').first().click();
  await main(lab).locator('label', { hasText: 'Platelet count' }).click();
  await press(lab, 'Create order');
  await expect(lab).toHaveURL(/\/lab\/orders\/\d+/);
  const orderUrl = lab.url();
  const order = (await main(lab).innerText()).match(/LO-\d{6}-\d+/)[0];

  await main(lab).locator('a.ref[href*="/lab/samples/"]').first().click();
  for (let step = 0; step < 6; step++) { // collected, in transit, received, in analysis
    if (/In analysis/.test(await main(lab).locator('.app-head').innerText())) break;
    await main(lab).locator('form[action$="/move"] .btn--primary').first().click();
    await lab.waitForLoadState();
  }
  await lab.goto(orderUrl);
  await main(lab).getByLabel(/Result for Platelet/).fill('240');
  await press(lab, 'Save');
  await expect(main(lab)).toContainText('a colleague verifies it');
  await expect(main(lab).getByRole('button', { name: 'Verify' }), 'Nobody verifies their own result').toHaveCount(0);

  await patient.goto('/patient/requests');
  await expect(main(patient), 'Nothing is shown before release').not.toContainText(order);

  await admin.goto(new URL(orderUrl).pathname);
  await press(admin, 'Verify');
  await press(admin, 'Release to patient');
  await patient.goto('/patient/requests');
  await main(patient).getByRole('link', { name: order }).click();
  await expect(main(patient)).toContainText('240');
});

test('an officer filters surveillance data and exports a report', async ({ browser }, info) => {
  const officer = await as(browser, 'farah.siddiqui', info);
  await officer.goto('/surveillance');
  await officer.locator('[name="disease"]').selectOption({ index: 1 });
  await officer.locator('[name="days"]').selectOption('90');
  await officer.locator('[name="state"]').selectOption('KL');
  await press(officer, 'Show');
  await expect(officer).toHaveURL(/state=KL/);
  await expect(officer.locator('[name="state"]')).toHaveValue('KL');

  await officer.goto('/surveillance/reports');
  await officer.locator('[name="days"]').selectOption('90');
  for (const [button, start] of [['Download CSV', null], ['Download PDF', '%PDF-']]) {
    const [download] = await Promise.all([officer.waitForEvent('download'), press(officer, button)]);
    const chunks = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString('latin1');
    expect(body.length).toBeGreaterThan(200);
    if (start) expect(body.startsWith(start)).toBe(true);
    else expect(body.trim().split('\n').length, 'The CSV has rows').toBeGreaterThan(2);
  }
});

test('an administrator removes a permission and it takes effect', async ({ browser }, info) => {
  const admin = await as(browser, 'admin', info);
  const lab = await as(browser, 'arvind.rao', info);
  await lab.goto('/lab/inventory');
  await expect(main(lab).locator('h1')).toHaveText('Inventory');

  await admin.goto('/admin/users?q=arvind');
  const href = await main(admin).locator('tr', { hasText: 'arvind.rao' }).getByRole('link', { name: 'Permissions for' }).getAttribute('href');
  const set = async (value) => {
    await admin.goto(href);
    await admin.locator('[name="perm[lab.inventory]"]').selectOption(value);
    await press(admin, 'Save');
  };
  try {
    await set('deny');
    const refused = await lab.goto('/lab/inventory');
    expect(refused.status()).toBe(403);
    await lab.goto('/lab');
    await expect(lab.locator('.vq-nav a[href$="/lab/inventory"]'), 'The menu no longer offers it').toHaveCount(0);
  } finally {
    await set('inherit');
  }
  expect((await lab.goto('/lab/inventory')).status()).toBe(200);
});

test('the menu on a dashboard can be reached: a sidebar on a desktop, a drawer on a phone', async ({ browser }, info) => {
  for (const [name, path] of [['admin', '/admin'], ['arvind.rao', '/lab']]) {
    const page = await as(browser, name, info);
    await page.goto(path);
    if (info.project.name === 'desktop') {
      await expect(page.locator('.vq-nav')).toBeVisible();
      continue;
    }
    await page.locator('[data-drawer-open]').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  }
});
