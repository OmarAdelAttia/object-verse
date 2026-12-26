import type { Page } from '@playwright/test';
import english from '../../content/lessons/classes-and-objects/en.json' with { type: 'json' };
import {
  expect,
  inLanguage,
  LESSON_GROUPS,
  openPage,
  plain,
  test,
  withPreferences,
} from '../support/app.ts';

/** The journey chooses TypeScript before the quiz, so the quiz explains TypeScript. */
const quiz = inLanguage(english.quiz, 'typescript');

const TWO_CARS = ['Build a car', 'Build a car'] as const;

for (const motion of ['full', 'off'] as const) {
  test(`a student works through the lesson and finds everything again after a reload, animation ${motion}`, async ({
    page,
    lesson,
  }) => {
    await withPreferences(page, { motion });

    await test.step('predict on the start page', async () => {
      await page.goto('/en');
      const experiment = page.getByRole('region', { name: 'The two-car experiment' });
      await experiment.getByRole('button', { name: 'Start too' }).click();
      await expect(experiment.getByText('Car B stayed off.')).toBeVisible();
      await experiment.getByRole('link', { name: 'Start the first lesson' }).click();
    });

    await test.step('see the blueprint, then build two cars', async () => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Start with a drawing');
      await expect(page.getByRole('img', { name: /^Line drawing of a car/ })).toBeVisible();
      await lesson.next('Build two cars');
      await lesson.press(...TWO_CARS);
      await expect(lesson.stateOf('Speed')).toHaveText(['0 km/h', '0 km/h']);
      await expect(lesson.stateOf('Fuel')).toHaveText(['10 of 10', '10 of 10']);
      await lesson.choose('Developer');
      await expect(lesson.stateOf('Identity')).toHaveText(['object #1', 'object #2']);
      await lesson.choose('Real life');
    });

    await test.step('predict, then see that only one car starts', async () => {
      await lesson.next('Make a prediction');
      await lesson.choose('Stay off');
      await lesson.press('Start Car A and see');
      await expect(lesson.stateOf('Engine')).toContainText(['On', 'Off']);
    });

    await test.step('change the speed and the color of one car', async () => {
      await lesson.next('Change one car');
      await lesson.press('Accelerate', 'Accelerate', 'Brake', 'Paint blue');
      await expect(lesson.stateOf('Speed')).toContainText(['10 km/h', '0 km/h']);
      await expect(lesson.stateOf('Color')).toContainText(['Blue', 'Red']);
      await lesson.press('Refuel');
      await expect(lesson.caption).toHaveText(/^Refused: Car A has to stand still for that\./);
    });

    await test.step('read the program that the actions have written', async () => {
      await page.getByRole('tab', { name: 'Code' }).click();
      await expect(lesson.program).toContainText('car_a.accelerate()');
      await page.getByRole('tab', { name: 'State' }).click();
      await lesson.next('Give the ideas their names');
      await lesson.next('The same idea in code');
      await lesson.chooseLanguage('TypeScript');
      await expect(page.getByText('accelerate(): boolean {').first()).toBeVisible();
    });

    await test.step('go back in time and forward again', async () => {
      await lesson.next('Go back in time');
      await lesson.press('Back to the start');
      await expect(page.getByText('Step 0 of 8')).toBeVisible();
      await lesson.press('Next step', 'Next step', 'Next step');
      await expect(lesson.stateOf('Engine')).toContainText(['On', 'Off']);
    });

    await test.step('apply the idea to phones', async () => {
      await lesson.next('The same idea with phones');
      await page.getByRole('radio', { name: 'Phone A' }).first().check();
      await page.getByRole('radio', { name: 'Phone A' }).last().check();
      await expect(page.getByText('Ringing', { exact: true })).toHaveCount(2);
    });

    await test.step('answer the quiz and read every explanation', async () => {
      await lesson.next('Check yourself');
      for (const [index, { options, correct }] of quiz.entries()) {
        const { label } = options.find(({ id }) => id === correct)!;
        await page
          .getByRole('group', { name: `Question ${index + 1} of 6` })
          .getByRole('radio', { name: label, exact: true })
          .check();
      }
      await lesson.press('Check my answers');
      await expect(page.getByRole('heading', { name: '6 of 6 correct' })).toBeFocused();
      for (const { feedback } of quiz.flatMap(({ options }) => options)) {
        await expect(page.getByText(plain(feedback)).first()).toBeVisible();
      }
      await expect(page.getByText('9 of 9 steps done')).toBeVisible();
    });

    await test.step('come back later', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: '6 of 6 correct' })).toBeVisible();
      await lesson.open('replay');
      await expect(page.getByText('Step 3 of 8')).toBeVisible();
      await expect(lesson.stateOf('Engine')).toContainText(['On', 'Off']);
      await page.goto('/en');
      await page.getByRole('link', { name: 'Continue the lesson' }).click();
      await expect(page).toHaveURL(/\/replay$/);
    });
  });
}

test('on a phone, the explanation of the prediction and both cars are in view', async ({
  page,
  lesson,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await lesson.open('predict');
  await lesson.choose('Start too');
  await lesson.press('Start Car A and see');
  await expect(page.getByRole('region', { name: 'What happened' })).toBeInViewport({ ratio: 1 });
  const cars = lesson.workshop.getByRole('img', { name: /^Red car seen from the side/ });
  await expect(cars).toHaveCount(2);
  for (const car of await cars.all()) await expect(car).toBeInViewport({ ratio: 1 });
});

test('a car that is taken back fades out without breaking the security policy', async ({
  page,
  lesson,
}) => {
  // The fixture fails the test on the error that the browser reports for a blocked style.
  await withPreferences(page, { motion: 'full' });
  await lesson.open('build');
  await lesson.press(...TWO_CARS);
  await expect(lesson.workshop.getByRole('img', { name: /seen from the side/ })).toHaveCount(2);
  await lesson.press('Previous step');
  await expect(lesson.workshop.getByRole('img', { name: /seen from the side/ })).toHaveCount(1);
  await expect(lesson.workshop.getByRole('radio', { name: 'Car A' })).toBeVisible();
});

test('every boundary of the car rules explains itself', async ({ lesson }) => {
  await lesson.open('experiment');
  const refusal = async (action: string, reason: string) => {
    await lesson.press(action);
    await expect(lesson.caption).toHaveText(new RegExp(`^Refused: .*${reason}`));
  };
  await lesson.press('Build a car');
  await refusal('Accelerate', 'cannot accelerate while its engine is off');
  await refusal('Brake', 'already standing still');
  await refusal('Switch off', 'already off');
  await refusal('Refuel', 'already full');
  await refusal('Paint red', 'already has that color');

  await lesson.press('Start engine');
  await refusal('Start engine', 'already running');
  for (let speed = 10; speed <= 60; speed += 10) await lesson.press('Accelerate');
  await refusal('Accelerate', 'top speed of 60 km/h');
  await refusal('Switch off', 'has to stand still');
  await expect(lesson.stateOf('Fuel')).toHaveText(['4 of 10']);

  // Four more units of fuel, with room to accelerate.
  await lesson.press('Brake', 'Brake', 'Brake', 'Brake');
  await lesson.press('Accelerate', 'Accelerate', 'Accelerate', 'Accelerate');
  await lesson.press('Brake');
  await refusal('Accelerate', 'without fuel');
  await lesson.press('Brake', 'Brake', 'Brake', 'Brake', 'Brake');
  await expect(lesson.stateOf('Speed')).toContainText(['0 km/h']);
  await lesson.press('Refuel', 'Switch off');
  await expect(lesson.stateOf('Fuel')).toHaveText(['10 of 10']);
  await expect(lesson.stateOf('Engine')).toContainText(['Off']);
});

test('the recording plays and can be paused', async ({ page, lesson }) => {
  await lesson.open('replay');
  await lesson.press('Load an example run');
  await page.getByLabel('Playback speed').selectOption({ label: '2×' });
  await lesson.press('Play');
  await expect(page.getByText('Step 2 of 7')).toBeVisible();
  await lesson.press('Pause');
  const position = await page.getByText(/^Step \d of 7$/).textContent();
  await page.waitForTimeout(1500);
  await expect(page.getByText(position!)).toBeVisible();
});

test('full screen shows the whole workshop', async ({ page, lesson }) => {
  await lesson.open('build');
  await lesson.press('Full screen');
  await expect(page.getByRole('button', { name: 'Leave full screen' })).toBeVisible();
  await lesson.press('Build a car');
  await expect(lesson.caption).toBeInViewport();
  await lesson.press('Leave full screen');
  await expect(page.getByRole('button', { name: 'Full screen' })).toBeVisible();
});

/**
 * Lesson texts mark code with backticks and important words with two stars. A mark on the page
 * means that it showed a lesson text without `RichText`. Programs may contain both signs.
 */
const shownMarks = (page: Page) =>
  page.evaluate(() => {
    const MARKS = /`|\*\*/;
    const found: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? '';
      if (MARKS.test(text) && !node.parentElement?.closest('pre, code, script, style')) {
        found.push(`${node.parentElement?.tagName} "${text.trim().slice(0, 60)}"`);
      }
    }
    // Texts that are not on the page itself, such as the title of the tab.
    const meta = document.querySelector('meta[name="description"]')?.getAttribute('content');
    const labels = [...document.querySelectorAll('[aria-label]')].map(
      (element) => `aria-label "${element.getAttribute('aria-label') ?? ''}"`,
    );
    for (const text of [`title "${document.title}"`, `description "${meta ?? ''}"`, ...labels]) {
      if (MARKS.test(text)) found.push(text.slice(0, 80));
    }
    return found;
  });

test.describe('every lesson shows the marks of its texts as code and bold', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'The texts do not depend on it.');

  for (const locale of ['en', 'ar'] as const) {
    for (const mode of ['realLife', 'developer'] as const) {
      for (const { name, pages } of LESSON_GROUPS) {
        test(`${name}, ${locale}, ${mode}`, async ({ page }) => {
          await withPreferences(page, { motion: 'off', mode });
          for (const path of pages) {
            await openPage(page, `/${locale}/${path}`);
            expect.soft(await shownMarks(page), path).toEqual([]);
          }
        });
      }
    }
  }
});
