import type { Page } from '@playwright/test';
import { expect, openPage, test, withPreferences } from '../support/app.ts';

const background = () => getComputedStyle(document.body).backgroundColor;
const runningAnimations = () =>
  document.getAnimations().filter(({ playState }) => playState === 'running').length;

test('the theme follows the device until the visitor chooses one', async ({ page, lesson }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en');
  const light = await page.evaluate(background);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => page.evaluate(background)).not.toBe(light);

  await lesson.press('Display');
  await page
    .getByRole('group', { name: 'Theme' })
    .getByRole('radio', { name: 'Light', exact: true })
    .check();
  await expect.poll(() => page.evaluate(background)).toBe(light);
  await page.reload();
  expect(await page.evaluate(background)).toBe(light);
});

test.describe('before the app has loaded', () => {
  test.use({ expectsProblems: true });

  for (const [saved, device, expected] of [
    ['dark', 'light', 'dark'],
    ['light', 'dark', 'light'],
    ['system', 'dark', 'dark'],
  ] as const) {
    test(`the theme "${saved}" is ${expected} on a ${device} device`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: device });
      await withPreferences(page, { theme: saved });
      // Without the app, only the small script in the page can have set the colors. If it did not,
      // visitors would see a flash of the wrong theme.
      await page.route('**/*.js', (route) => route.abort());
      await page.goto('/en');
      await expect(page.locator('html')).toHaveAttribute('data-theme', expected);
      await expect(page.locator('html')).toHaveCSS('color-scheme', expected);
    });
  }
});

test('a slow connection shows the logo first and then answers every click', async ({ page }) => {
  // After the click, scripts wait until the answer has been seen. With a fixed delay alone, WebKit on
  // a runner of GitHub missed the answer twice in one run, probably because the test then depended
  // on the speed of the machine.
  const arrival = Promise.withResolvers<undefined>();
  let isHeld = false;
  await page.route('**/*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (isHeld) await arrival.promise;
    await route.continue();
  });
  await page.goto('/en', { waitUntil: 'commit' });
  const logo = page.locator('#splash');
  await expect(logo).toHaveCSS('opacity', '1');
  await expect(logo).toHaveText(/ObjectVerse/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(logo).toBeHidden();

  isHeld = true;
  await page.getByRole('link', { name: 'Learn', exact: true }).click();
  const answer = page.getByText('Loading the page…');
  try {
    await expect(answer).toBeVisible();
  } finally {
    arrival.resolve(undefined);
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Start with a drawing');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(answer).toHaveCount(0);
});

test('changing language, theme or code language keeps the simulation', async ({ page, lesson }) => {
  await lesson.open('experiment');
  await lesson.press('Build a car', 'Build a car', 'Start engine', 'Accelerate', 'Previous step');
  await lesson.press('Display');
  await lesson.choose('Dark');
  await lesson.press('Close');
  await lesson.choose('Developer');
  await lesson.chooseLanguage('JavaScript');
  await expect(lesson.stateOf('engineOn')).toContainText(['true', 'false']);
  await expect(page.getByText('Step 3 of 4')).toBeVisible();

  await page.getByRole('link', { name: 'العربية' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'غيّر سيارة واحدة' })).toBeVisible();
  await expect(page.getByRole('row', { name: /^engineOn/ }).getByRole('cell')).toContainText([
    'true',
    'false',
  ]);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('a lesson downloads the code of the chosen programming language only', async ({
  page,
  lesson,
}) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') scripts.push(response.text());
  });
  const downloaded = async () => (await Promise.all(scripts)).join('\n');
  // A line that only the class of each language has.
  const classOf = {
    python: 'MAX_SPEED = 60',
    typescript: 'static readonly maxSpeed = 60;',
    javascript: 'static maxSpeed = 60;',
  };

  await lesson.open('code');
  await expect(page.getByRole('region', { name: 'The class: car.py' })).toBeVisible();
  let code = await downloaded();
  expect(code).toContain(classOf.python);
  expect(code).not.toContain(classOf.typescript);
  expect(code).not.toContain(classOf.javascript);

  await lesson.chooseLanguage('JavaScript');
  await expect(page.getByRole('region', { name: 'The class: car.js' })).toBeVisible();
  code = await downloaded();
  expect(code).toContain(classOf.javascript);
  expect(code).not.toContain(classOf.typescript);
});

test.describe('when the connection drops', () => {
  // Chromium reports the failed download in the console.
  test.use({ expectsProblems: true });

  test('code that does not arrive is reported, and arrives when the visitor asks again', async ({
    page,
    lesson,
  }) => {
    // The connection drops while the visitor chooses JavaScript.
    let isOffline = true;
    await page.route('**/assets/*.js', async (route) => {
      const response = await route.fetch();
      const isJavaScriptCar = (await response.text()).includes('static maxSpeed = 60;');
      await (isOffline && isJavaScriptCar ? route.abort() : route.fulfill({ response }));
    });
    await lesson.open('code');
    await lesson.chooseLanguage('JavaScript');
    await expect(
      page
        .getByText('The code in JavaScript could not be loaded. The lesson still shows Python.')
        .first(),
    ).toBeVisible();
    await expect(page.getByRole('region', { name: 'The class: car.py' })).toBeVisible();

    isOffline = false;
    await page.getByRole('button', { name: 'Try again' }).first().click();
    await expect(page.getByRole('region', { name: 'The class: car.js' })).toBeVisible();
    await expect(page.getByText(/could not be loaded/)).toHaveCount(0);
  });
});

test('Arabic reads from right to left, and code from left to right', async ({ page, lesson }) => {
  await lesson.open('code', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const heading = await page.getByRole('heading', { level: 1 }).boundingBox();
  const workshop = await page.getByRole('region', { name: 'ورشة السيارات' }).boundingBox();
  // The text comes first, so in a right-to-left layout it stands to the right of the workshop.
  expect(heading!.x).toBeGreaterThan(workshop!.x);
  const directions = await page
    .locator('pre')
    .evaluateAll((blocks) => blocks.map((block) => getComputedStyle(block).direction));
  expect(new Set(directions)).toEqual(new Set(['ltr']));
  await expect(page).toHaveTitle(/ObjectVerse$/);
});

test('a planned language opens the English page and says so', async ({ page }) => {
  await page.goto('/ja/roadmap');
  await expect(page).toHaveURL(/\/en\/roadmap/);
  await expect(page.getByText(/^日本語 is planned but not available yet/)).toBeVisible();
});

test.describe('movement', () => {
  // Before each picture, Playwright adds an empty style sheet in WebKit. The security policy would
  // block it and report an error that is not ours. All other tests run with the policy.
  test.use({ bypassCSP: true });

  /** Takes two pictures of Car A and says whether they are the same. */
  async function isStandingStill(page: Page): Promise<boolean> {
    const car = page.getByRole('img', { name: /^Red car seen from the side/ });
    const before = await car.screenshot();
    await page.waitForTimeout(350);
    return before.equals(await car.screenshot());
  }

  test('a driving car moves until the visitor pauses it', async ({ page, lesson }) => {
    await withPreferences(page, { motion: 'full' });
    await lesson.open('experiment');
    await lesson.press('Build a car', 'Start engine', 'Accelerate', 'Accelerate');
    expect(await isStandingStill(page)).toBe(false);
    await lesson.press('Pause movement');
    await expect.poll(() => isStandingStill(page)).toBe(true);
  });

  test('everything that moves on the start page can be paused', async ({ page }) => {
    await withPreferences(page, { motion: 'full' });
    await openPage(page, '/en');
    await page.getByRole('button', { name: 'Stay off' }).click();
    await page.getByRole('button', { name: 'Start engine' }).click();
    await page.getByRole('button', { name: 'Accelerate' }).click();
    // One button for each of the two demonstrations.
    const pause = page.getByRole('button', { name: 'Pause movement' });
    await expect(pause).toHaveCount(2);
    await pause.first().click();
    await pause.click();
    await expect.poll(() => page.evaluate(runningAnimations)).toBe(0);
    const driving = page.getByRole('img', {
      name: 'Red car seen from the side. Engine on, 10 km/h.',
    });
    const before = await driving.screenshot();
    await page.waitForTimeout(350);
    expect(before.equals(await driving.screenshot())).toBe(true);
  });

  test('nothing moves when animation is off, and the lesson still works', async ({
    page,
    lesson,
  }) => {
    await withPreferences(page, { motion: 'off' });
    await lesson.open('blueprint');
    expect(await page.evaluate(runningAnimations)).toBe(0);
    await lesson.next('Build two cars');
    await lesson.press('Build a car', 'Start engine', 'Accelerate');
    expect(await page.evaluate(runningAnimations)).toBe(0);
    expect(await isStandingStill(page)).toBe(true);
    await expect(page.getByRole('button', { name: 'Pause movement' })).toHaveCount(0);
    await expect(lesson.stateOf('Speed')).toContainText(['10 km/h']);
  });

  test('the device setting for reduced motion is respected', async ({ page, lesson }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await lesson.open('build');
    await lesson.press('Build a car', 'Start engine', 'Accelerate');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
    await expect.poll(() => isStandingStill(page)).toBe(true);
  });
});

test('the lesson works when the browser blocks storage', async ({ page, lesson }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
  });
  await lesson.open('build');
  await lesson.press('Build a car', 'Start engine');
  await expect(lesson.stateOf('Engine')).toContainText(['On']);
  await expect(page.getByText(/does not let the page store anything/)).toBeVisible();
  await lesson.next('Make a prediction');
  await expect(lesson.stateOf('Engine')).toContainText(['On']);
});

test('the browser history works like on any website', async ({ page, lesson }) => {
  await lesson.open('blueprint');
  await lesson.next('Build two cars');
  await lesson.next('Make a prediction');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Build two cars' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: 'Make a prediction' })).toBeVisible();
});
