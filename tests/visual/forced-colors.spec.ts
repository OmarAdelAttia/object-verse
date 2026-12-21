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
