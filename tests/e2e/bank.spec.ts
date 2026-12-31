import manifest from '../../content/code-examples/encapsulation/manifest.json' with { type: 'json' };
import english from '../../content/lessons/encapsulation/en.json' with { type: 'json' };
import { expect, plain, readIn, test, withPreferences } from '../support/app.ts';

/**
 * The journey reads the code in TypeScript and then in C#, so the quiz explains C#, with the names
 * of the code spelled as C# writes them. The journeys of lessons 2.1 and 4.1 end in TypeScript,
 * that of lesson 5.1 in C# as well, those of lessons 6.1 and 8.1 in Java, and that of lesson 7.1 in
 * JavaScript.
 */
const quiz = readIn(english.quiz, 'csharp', manifest.names);

for (const motion of ['full', 'off'] as const) {
  test(`a student tries to break the rules of the bank and finds everything again after a reload, animation ${motion}`, async ({
    page,
    bank,
  }) => {
    await withPreferences(page, { motion });

    await test.step('open the lesson from the list of modules', async () => {
      await page.goto('/en');
      await page
        .getByRole('main')
        .getByRole('link', { name: 'Encapsulation', exact: true })
        .click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Two places for money');
      await expect(bank.stateOf('Balance')).toHaveText(['100', '100']);
      await expect(bank.workshop.getByText('Keeps its rules')).toHaveCount(2);
    });

    await test.step('write a new balance into both objects', async () => {
      await bank.next('Write a new balance');
      await bank.ask('Cash box', 'Write as balance', '1000');
      await expect(bank.caption).toContainText(
        'The balance of the cash box was overwritten, from 100 to 1,000.',
      );
      await expect(bank.stateOf('The list adds up to')).toContainText(['100, not 1,000', '100']);
      await bank.ask('Cash machine', 'Write as balance', '1000');
      await expect(bank.caption).toContainText(
        'Refused: nobody can write the balance of the cash machine. It stays 100.',
      );
      await expect(bank.stateOf('Balance')).toContainText(['1,000', '100']);
    });

    await test.step('predict, then see the cash machine refuse 150', async () => {
      await bank.next('Make a prediction');
      await bank.choose('Refuses, and the balance stays 100');
      await bank.press('Ask for 150 and see');
      await expect(bank.caption).toContainText(
        'Refused: the cash machine holds only 100, which does not cover 150.',
      );
      await expect(page.getByRole('region', { name: 'What happened' })).toContainText(
        'You were right.',
      );
    });

    await test.step('try to break the rules of the cash machine', async () => {
      await bank.next('Try to break the rules');
      await bank.ask('Cash machine', 'Pay in', '50');
      await bank.ask('Cash machine', 'Take out', '30');
      await expect(bank.stateOf('Balance')).toContainText(['1,000', '120']);
      await expect(bank.stateOf('List of changes')).toContainText(['100', '100, +50, -30']);
      await bank.ask('Cash machine', 'Take out', '600');
      await expect(bank.caption).toContainText('pays at most 500 at once, and 600 is more');
      await bank.ask('Cash machine', 'Pay in', '0');
      await expect(bank.caption).toContainText('only takes amounts above 0, and 0 is not');
      await bank.ask('Cash box', 'Take out', '5000');
      await expect(bank.workshop.getByText('Below zero', { exact: true })).toBeVisible();
      for (const { label } of english.steps.experiment.tasks) {
        await expect(page.getByText(label)).toContainText('(done)');
      }
    });

    await test.step('read the program that the requests have written', async () => {
      await page.getByRole('tab', { name: 'Code' }).click();
      await expect(bank.program).toContainText('box.balance = 1000');
      await expect(bank.program).toContainText('account.withdraw(30)');
      await page.getByRole('tab', { name: 'State' }).click();
      await bank.next('Give the ideas their names');
      await bank.next('The same idea in code');
      await bank.chooseLanguage('TypeScript');
      await expect(page.getByText('get balance(): number {').first()).toBeVisible();
      await bank.chooseLanguage('C#');
      await expect(
        page.getByText('public int Balance { get; private set; }').first(),
      ).toBeVisible();
    });

    await test.step('go back in time and forward again', async () => {
      await bank.next('Go back in time');
      await bank.press('Back to the start');
      await expect(page.getByText('Step 0 of 8')).toBeVisible();
      await bank.press('Next step', 'Next step', 'Next step');
      await expect(bank.stateOf('Balance')).toContainText(['1,000', '100']);
    });

    await test.step('find the weak spot of a meter and repair it', async () => {
      await bank.next('The same idea with a meter');
      const meters = page.getByRole('group', { name: 'Buttons of the meter' });
      await meters.first().getByRole('button', { name: 'Set credit to 100' }).click();
      await expect(page.getByText('The rule is broken: 100 ≠ 20 − 0')).toBeVisible();
      await bank.choose('Set credit');
      await bank.choose('Remove set credit, so that only top up and use change the credit');
      await expect(meters.last().getByRole('button', { name: 'Set credit to 100' })).toHaveCount(0);
      await meters.last().getByRole('button', { name: 'Use 5' }).click();
      await expect(page.getByText('The rule holds: 15 = 20 − 5')).toBeVisible();
    });

    await test.step('answer the quiz and read every explanation', async () => {
      await bank.next('Check yourself');
      for (const [index, { options, correct }] of quiz.entries()) {
        const { label } = options.find(({ id }) => id === correct)!;
        await page
          .getByRole('group', { name: `Question ${index + 1} of 7` })
          .getByRole('radio', { name: plain(label), exact: true })
          .check();
      }
      await bank.press('Check my answers');
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeFocused();
      for (const { feedback } of quiz.flatMap(({ options }) => options)) {
        await expect(page.getByText(plain(feedback)).first()).toBeVisible();
      }
      await expect(page.getByText('9 of 9 steps done')).toBeVisible();
    });

    await test.step('come back later', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeVisible();
      await bank.open('replay');
      await expect(page.getByText('Step 3 of 8')).toBeVisible();
      await expect(bank.stateOf('Balance')).toContainText(['1,000', '100']);
      await page.goto('/en');
      await page.getByRole('link', { name: 'Continue the lesson' }).click();
      await expect(page).toHaveURL(/\/encapsulation\/replay$/);
    });
  });
}

test('the progress of one lesson leaves the other lesson as it was', async ({
  page,
  lesson,
  bank,
}) => {
  await withPreferences(page, { motion: 'off' });
  await lesson.open('build');
  await lesson.press('Build a car');
  await bank.open('experiment');
  await bank.ask('Cash machine', 'Take out', '30');
  await expect(bank.stateOf('Balance')).toContainText(['100', '70']);

  await page.reload();
  await expect(bank.stateOf('Balance')).toContainText(['100', '70']);
  await lesson.open('build');
  await expect(lesson.stateOf('Engine')).toHaveCount(1);
  await page.getByRole('link', { name: 'Learn', exact: true }).click();
  await expect(page).toHaveURL(/\/classes-and-objects\/build$/);
});
