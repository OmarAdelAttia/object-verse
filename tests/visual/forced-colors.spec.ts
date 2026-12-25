import { changeOneCar, expect, test, withPreferences } from '../support/app.ts';

// Firefox can replace the colors of a page by those of the system on every platform, as Windows
// does in high contrast. Chromium only pretends to: it answers the media query, nothing more.
test.use({
  browserName: 'firefox',
  viewport: { width: 1360, height: 1180 },
  launchOptions: { firefoxUserPrefs: { 'browser.display.document_color_use': 2 } },
});

test('the workshop is readable in the colors of the system', async ({ page, lesson }) => {
  await withPreferences(page, { motion: 'off' });
  await changeOneCar(page);
  await lesson.press('Previous step');
  expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
  await expect(page).toHaveScreenshot('forced-colors.png');
});

// The vehicle family draws its states with lines: a searched class is outlined, a class without the
// method is dashed, and an object that is not built yet too. These lines have to survive.
test('the vehicle family is readable in the colors of the system', async ({ page, vehicles }) => {
  await withPreferences(page, { motion: 'off' });
  await vehicles.open('experiment');
  await vehicles.use('The car', 'Build');
  await vehicles.use('The motorcycle', 'Build');
  await vehicles.use('The car', 'Load');
  await expect(vehicles.caption).toContainText('neither writes load');
  await expect(vehicles.blueprintOf('Vehicle').locator('xpath=..')).toHaveScreenshot(
    'forced-colors-vehicles.png',
  );
});

// The checkout draws its states with lines too: the way to pay that was asked is outlined, the pay
// that did not run is crossed out beside a dashed mark, and the receipt is dashed until it prints.
test('the checkout is readable in the colors of the system', async ({ page, payments }) => {
  await withPreferences(page, { motion: 'off' });
  await payments.open('experiment');
  await payments.press('Add the instant transfer');
  await payments.pay('Instant transfer');
  await expect(payments.caption).toContainText('arrived at once');
  await expect(payments.till.locator('xpath=..')).toHaveScreenshot('forced-colors-payments.png');
});
