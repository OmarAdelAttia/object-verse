import type { Page } from '@playwright/test';
import english from '../../content/lessons/classes-and-objects/en.json' with { type: 'json' };
import { LessonDriver, expect, test } from '../support/app.ts';

/** The radio button of the right answer to a quiz question, counted from 0. */
const rightAnswer = (page: Page, question: number) => {
  const { options, correct } = english.quiz[question]!;
  const { label } = options.find(({ id }) => id === correct)!;
  return page
    .getByRole('group', { name: `Question ${question + 1} of ${english.quiz.length}` })
    .getByRole('radio', { name: label, exact: true });
};

test('two tabs of one lesson show what happens in the other and lose nothing', async ({
  context,
  page,
  lesson,
}) => {
  const otherPage = await context.newPage();
  const problems: string[] = [];
  otherPage.on('pageerror', ({ message }) => problems.push(message));
  otherPage.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  const other = new LessonDriver(otherPage);

  await test.step('a car built in one tab appears in the other', async () => {
    await lesson.open('build');
    await other.open('build');
    await lesson.press('Build a car');
    await expect(other.stateOf('Speed')).toHaveText(['0 km/h']);
  });

  await test.step('answers given in both tabs are kept', async () => {
    await lesson.open('quiz');
    await other.open('quiz');
    await rightAnswer(page, 0).check();
    await rightAnswer(otherPage, 1).check();
    await expect(rightAnswer(otherPage, 0)).toBeChecked();
    await expect(rightAnswer(page, 1)).toBeChecked();
    await page.reload();
    for (const question of [0, 1]) await expect(rightAnswer(page, question)).toBeChecked();
  });

  await test.step('starting over in one tab starts over in the other', async () => {
    await lesson.press('Start the lesson over');
    await lesson.press('Clear and start over');
    await expect(rightAnswer(otherPage, 0)).not.toBeChecked();
    await expect(rightAnswer(otherPage, 1)).not.toBeChecked();
    await other.open('build');
    await expect(other.workshop.getByRole('img', { name: /seen from the side/ })).toHaveCount(0);
  });

  expect(problems).toEqual([]);
});
