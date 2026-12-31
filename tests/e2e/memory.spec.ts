import english from '../../content/lessons/names-and-objects/en.json' with { type: 'json' };
import { MemoryDriver, expect, inLanguage, plain, test, withPreferences } from '../support/app.ts';

/**
 * The journey reads the code in TypeScript and then in Java, so the quiz explains Java. The
 * journeys of lessons 2.1 and 4.1 end in TypeScript, those of lessons 3.1 and 5.1 in C#, and that
 * of lesson 7.1 in JavaScript.
 */
const quiz = inLanguage(english.quiz, 'java');

for (const motion of ['full', 'off'] as const) {
  test(`a student hangs two labels on one jar, lets a jar go, measures a sample and finds everything again after a reload, animation ${motion}`, async ({
    page,
    memory,
  }) => {
    await withPreferences(page, { motion });
    const task = (label: string) => page.getByRole('listitem').filter({ hasText: label });
    const board = memory.part('Board of the lab');
    const shelf = memory.part('The shelf');

    await test.step('open the lesson from the list of modules', async () => {
      await page.goto('/en');
      await page
        .getByRole('main')
        .getByRole('link', { name: 'Memory and object lifecycle', exact: true })
        .click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('One jar, two labels');
      await expect(memory.caption).toHaveText(
        'The shelf is empty. Today and Backup hang on the board and point to no jar yet.',
      );
    });

    await test.step('hang a label on a new sample, and a second label on the same jar', async () => {
      await memory.through('Today', 'New sample');
      await expect(memory.caption).toHaveText(
        'A new sample stands in jar 1, and Today points to it.',
      );
      await memory.through('Backup', 'Same jar as Today');
      await expect(memory.caption).toHaveText(
        'Backup now points to jar 1, the same jar as Today. No jar was added.',
      );
      await expect(board.getByRole('listitem')).toHaveText([
        'Today points to Jar 1',
        'Backup points to Jar 1',
      ]);
      await expect(shelf.getByRole('group')).toHaveCount(1);
      for (const { label } of english.steps.labels.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('predict, then add a reading through Today', async () => {
      await memory.next('Make a prediction');
      await memory.choose('The reading 12, because both labels point to one jar');
      await memory.press('Add the reading through Today');
      await expect(page.getByRole('region', { name: 'What happened' })).toContainText(
        'You were right.',
      );
      await expect(memory.caption).toHaveText(
        'Through Today, jar 1 got the reading 12. Backup points to the same jar and shows the reading too.',
      );
    });

    await test.step('move a label to a new sample, and the jar stays with the other label', async () => {
      await memory.next('Move a label, keep the jar');
      await memory.through('Backup', 'Add a reading');
      await expect(memory.caption).toHaveText(
        'Through Backup, jar 1 got the reading 9. Today points to the same jar and shows the reading too.',
      );
      await memory.through('Today', 'New sample');
      await expect(memory.caption).toHaveText(
        'Today now points to a new sample in jar 2. Jar 1 did not move. Jar 1 stays on the shelf, because Backup still points to it.',
      );
      await expect(memory.part('Jar 1').getByRole('listitem')).toHaveText(['12', '9']);
      for (const { label } of english.steps.move.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('unhook a label, and the jar that nobody can find goes', async () => {
      await memory.next('A jar that nobody can find, a label for a while');
      await memory.through('Backup', 'Unhook');
      await expect(memory.caption).toHaveText(
        'Backup is unhooked and points to no jar now. No label points to jar 1 any more, so nobody can find it again. It is cleared from the shelf.',
      );
      // The jar that fades out is hidden from screen readers, which hear the caption instead.
      await expect(memory.part('Jar 1')).toHaveCount(0);
      await expect(shelf.getByRole('group')).toHaveCount(1);
    });

    await test.step('measure a sample on a board of its own, and finish the measurement', async () => {
      await memory.through('Today', 'Measure it');
      await expect(memory.caption).toHaveText(
        'The measurement started with a board of its own. Its label Sample points to jar 2, the jar of Today, and the reading 7 went into it.',
      );
      await expect(memory.part('Board of the measurement').getByRole('listitem')).toHaveText([
        'Sample points to Jar 2',
      ]);
      await expect(board).toContainText('Waits for the measurement');
      await memory.through('Backup', 'New sample');
      await expect(memory.caption).toHaveText(
        'The lab waits until the measurement is finished. Nothing changed.',
      );
      await memory.through('Today', 'Finish the measurement');
      await expect(memory.caption).toHaveText(
        'The measurement is finished, and its board went with the label Sample. Jar 2 keeps the reading, because Today still points to it.',
      );
      await expect(memory.part('Board of the measurement')).toHaveCount(0);
      await expect(memory.part('Jar 2').getByRole('listitem')).toHaveText(['7']);
      for (const { label } of english.steps.experiment.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('read the program that the buttons have written', async () => {
      await page.getByRole('tab', { name: 'Code' }).click();
      for (const line of [
        'today = None',
        'today = Sample()',
        'backup = today',
        'today.add(12)',
        'backup.add(9)',
        'backup = None',
        'measure(today)',
      ]) {
        await expect(memory.program).toContainText(line);
      }
      await page.getByRole('tab', { name: 'State' }).click();
      await memory.next('Give the ideas their names');
      await memory.next('The same idea in code');
      await memory.chooseLanguage('TypeScript');
      await expect(page.getByText('export class Sample {').first()).toBeVisible();
      await memory.chooseLanguage('Java');
      await expect(page.getByText('Sample today = new Sample();').first()).toBeVisible();
    });

    await test.step('go back in time and forward again', async () => {
      await memory.next('Go back in time');
      await memory.press('Back to the start');
      await expect(page.getByText('Step 0 of 9')).toBeVisible();
      await expect(shelf).toContainText('No sample yet');
      await memory.press('Next step');
      await expect(board.getByRole('listitem').first()).toHaveText('Today points to Jar 1');
    });

    await test.step('correct a shared document through the link, and change a copy', async () => {
      await memory.next('The same idea with a shared document');
      const part = (title: string) =>
        page.getByRole('heading', { level: 2, name: title, exact: true }).locator('xpath=..');
      const link = part('A link to the document');
      const correct = link.getByRole('button', {
        name: 'Correct the spelling through the link',
        exact: true,
      });
      await correct.click();
      // The button stays after a press. Safari does not focus a clicked button, so the keyboard test
      // proves that the focus stays as well.
      await expect(correct).toBeVisible();
      await expect(
        link.getByRole('status').filter({
          hasText: 'You corrected the shared document itself through the link',
        }),
      ).toBeVisible();
      await link
        .getByRole('radio', {
          name: 'The corrected word, because the link leads to the same document',
        })
        .check();
      await expect(link.getByText(/^Right\. A link is a second way/).first()).toBeVisible();

      const copy = part('A copy of the document');
      // The second part shows the same document, which the first part corrected.
      await expect(copy.getByText('Hello', { exact: true })).toBeVisible();
      await copy.getByRole('button', { name: 'Make a copy and change it', exact: true }).click();
      await expect(
        copy.getByRole('status').filter({ hasText: 'Your copy is a document of its own.' }),
      ).toBeVisible();
      await copy.getByRole('radio', { name: 'Its own text, untouched by your change' }).check();
      await expect(page.getByRole('heading', { level: 2, name: 'The rule' })).toBeVisible();
    });

    await test.step('answer the quiz and read every explanation', async () => {
      await memory.next('Check yourself');
      for (const [index, { options, correct }] of quiz.entries()) {
        const { label } = options.find(({ id }) => id === correct)!;
        await page
          .getByRole('group', { name: `Question ${index + 1} of 7` })
          .getByRole('radio', { name: plain(label), exact: true })
          .check();
      }
      await memory.press('Check my answers');
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeFocused();
      for (const { feedback } of quiz.flatMap(({ options }) => options)) {
        await expect(page.getByText(plain(feedback)).first()).toBeVisible();
      }
      await expect(page.getByText('9 of 9 steps done')).toBeVisible();
    });

    await test.step('come back later', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeVisible();
      await memory.open('replay');
      await expect(page.getByText('Step 1 of 9')).toBeVisible();
      await page.goto('/en');
      await page.getByRole('link', { name: 'Continue the lesson' }).click();
      await expect(page).toHaveURL(/\/names-and-objects\/replay$/);
    });
  });
}

test('the research laboratory keeps its progress apart from the assembly laboratory', async ({
  page,
  memory,
  assembly,
}) => {
  await withPreferences(page, { motion: 'off' });
  await assembly.open('parts');
  await assembly.press('Build the house');
  await memory.open('labels');
  await memory.through('Today', 'New sample');
  await page.reload();
  await expect(memory.part('Board of the lab').getByRole('listitem').first()).toHaveText(
    'Today points to Jar 1',
  );
  await memory.press('Start again with an empty shelf');
  await expect(memory.part('The shelf')).toContainText('No sample yet');
  await assembly.open('parts');
  await expect(assembly.part('The plot')).toContainText('Made by the house');
});

test('Developer mode says in Arabic what TypeScript does with a name that refers to null', async ({
  page,
}) => {
  await withPreferences(page, {
    motion: 'off',
    mode: 'developer',
    programmingLanguage: 'typescript',
  });
  const memory = new MemoryDriver(page, 'ar');
  await memory.open('experiment', 'ar');
  await memory.through('today', 'today.add(12)');
  await expect(memory.caption).toHaveText(
    'today يشير إلى null، فلا يوجد Sample يُعمل عليه. لن يقبل مترجم TypeScript هذا السطر. لم يتغيّر شيء.',
  );
});
