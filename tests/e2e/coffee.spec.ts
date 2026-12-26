import english from '../../content/lessons/abstraction/en.json' with { type: 'json' };
import { expect, inLanguage, plain, test, withPreferences } from '../support/app.ts';

/** The journey chooses TypeScript before the quiz, so the quiz explains TypeScript. */
const quiz = inLanguage(english.quiz, 'typescript');

for (const motion of ['full', 'off'] as const) {
  test(`a student uses two coffee machines through one contract and finds everything again after a reload, animation ${motion}`, async ({
    page,
    coffee,
  }) => {
    await withPreferences(page, { motion });

    await test.step('open the lesson from the list of modules', async () => {
      await page.goto('/en');
      await page.getByRole('main').getByRole('link', { name: 'Abstraction', exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Two machines, one button');
      await expect(coffee.stateOf('Water')).toHaveText(['3 cups', '3 cups']);
      await expect(coffee.caption).toHaveText(
        'Both machines start with a full tank: water for 3 cups each.',
      );
    });

    await test.step('make a coffee with each machine through the same button', async () => {
      await coffee.use('Bean machine', 'Brew');
      await expect(coffee.caption).toHaveText(
        'The bean machine made a cup of coffee. Water for 2 more cups is left.',
      );
      await coffee.use('Capsule machine', 'Brew');
      await expect(coffee.caption).toHaveText(
        'The capsule machine made a cup of coffee. Water for 2 more cups is left.',
      );
      await expect(coffee.stateOf('Water')).toContainText(['2 cups', '2 cups']);
      for (const { label } of english.steps.machines.tasks) {
        await expect(page.getByText(label)).toContainText('(done)');
      }
    });

    await test.step('look inside and do the steps of the bean machine by hand', async () => {
      await coffee.next('Look inside');
      // Closed housings hide their windows from everybody, so a screen reader finds none.
      const inside = coffee.workshop.getByRole('group', { name: 'Inside the bean machine' });
      await expect(inside).toHaveCount(0);
      await coffee.seeInside.click();
      await expect(coffee.seeInside).toHaveAttribute('aria-pressed', 'true');
      await expect(inside).toBeVisible();
      // The view is no request: it writes nothing into the program and records no step.
      await expect(coffee.caption).toHaveText(
        'The capsule machine made a cup of coffee. Water for 2 more cups is left.',
      );
      await coffee.use('Bean machine', 'By hand');
      await expect(coffee.caption).toHaveText(
        'The program did the three steps of the bean machine itself: grind, heat and pump. ' +
          'The bean machine made a cup of coffee. Water for 1 more cup is left.',
      );
      await expect(coffee.stateOf('Water')).toContainText(['1 cup', '2 cups']);
      await expect(page.getByText(english.steps.inside.tasks[0]!.label)).toContainText('(done)');
    });

    await test.step('predict, then see the steps of the bean machine fail on the other', async () => {
      await coffee.next('Make a prediction');
      await coffee.choose(
        'Stop at the first step, because the capsule machine has no step called grind',
      );
      await coffee.press('Try it on the capsule machine');
      await expect(coffee.caption).toHaveText(
        'The program stopped at its first line: the capsule machine has no step called grind. Nothing changed.',
      );
      await expect(page.getByRole('region', { name: 'What happened' })).toContainText(
        'You were right.',
      );
      await expect(coffee.stateOf('Water')).toHaveText(['1 cup', '2 cups']);
    });

    await test.step('test the promise until both tanks are empty, then fill one', async () => {
      await coffee.next('Test the promise');
      await coffee.use('Bean machine', 'Brew', 2);
      await expect(coffee.caption).toHaveText(
        'The bean machine made no coffee, because its tank is empty.',
      );
      await expect(coffee.pictureOf('Bean machine')).toContainText('The tank is empty');
      await coffee.use('Capsule machine', 'Brew', 3);
      await expect(coffee.caption).toHaveText(
        'The capsule machine made no coffee, because its tank is empty.',
      );
      await expect(coffee.stateOf('Water')).toHaveText(['none', 'none']);
      await coffee.use('Bean machine', 'Fill');
      await expect(coffee.caption).toHaveText(
        'The tank of the bean machine was filled. It holds water for 3 cups again.',
      );
      await coffee.use('Bean machine', 'Fill');
      await expect(coffee.caption).toHaveText(
        'The tank of the bean machine was full already. Nothing changed.',
      );
      await expect(coffee.stateOf('Water')).toHaveText(['3 cups', 'none']);
      for (const { label } of english.steps.experiment.tasks) {
        await expect(page.getByText(label)).toContainText('(done)');
      }
    });

    await test.step('read the program that the buttons have written', async () => {
      await page.getByRole('tab', { name: 'Code' }).click();
      await expect(coffee.program).toContainText('capsules.brew()');
      await expect(coffee.program).toContainText('beans.pump()');
      await expect(coffee.program).toContainText('capsules.grind()');
      await expect(coffee.program).toContainText('# raises AttributeError');
      await page.getByRole('tab', { name: 'State' }).click();
      await coffee.next('Give the ideas their names');
      await coffee.next('The same idea in code');
      await coffee.chooseLanguage('TypeScript');
      await expect(page.getByText('export interface CoffeeMachine {').first()).toBeVisible();
    });

    await test.step('go back in time and forward again', async () => {
      await coffee.next('Go back in time');
      await coffee.press('Back to the start');
      await expect(page.getByText('Step 0 of 11')).toBeVisible();
      await coffee.press('Next step', 'Next step', 'Next step');
      await expect(coffee.stateOf('Water')).toContainText(['1 cup', '2 cups']);
    });

    await test.step('change the bulb behind a switch, then try one that breaks the promise', async () => {
      await coffee.next('The same idea with a light switch');
      // Every part is a section that starts with its title.
      const part = (title: string) =>
        page.getByRole('heading', { level: 2, name: title, exact: true }).locator('xpath=..');
      const sentence = (lab: ReturnType<typeof part>, text: string) =>
        lab.getByRole('status').filter({ hasText: text });

      const swap = part('Change the bulb');
      await expect(swap.getByRole('button', { name: 'Smart bulb' })).toHaveCount(0);
      await swap.getByRole('button', { name: 'Switch', exact: true }).click();
      await expect(sentence(swap, 'and the filament bulb gives light.')).toBeVisible();
      await swap.getByRole('button', { name: 'LED bulb', exact: true }).click();
      await expect(sentence(swap, 'The light is off.')).toBeVisible();
      await swap.getByRole('button', { name: 'Switch', exact: true }).click();
      await expect(sentence(swap, 'and the LED bulb gives light.')).toBeVisible();
      await swap
        .getByRole('radio', { name: 'Nothing: the switch still turns the light on and off' })
        .check();

      const promise = part('A bulb that breaks the promise');
      await promise.getByRole('button', { name: 'Smart bulb', exact: true }).click();
      await promise.getByRole('button', { name: 'Switch', exact: true }).click();
      await expect(sentence(promise, 'It breaks the promise of the switch.')).toBeVisible();
      await expect(promise.getByRole('button', { name: 'Switch', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await promise.getByRole('radio', { name: /^The bulb breaks the promise/ }).check();
      await expect(page.getByText('A different inside is fine.').first()).toBeVisible();
    });

    await test.step('answer the quiz and read every explanation', async () => {
      await coffee.next('Check yourself');
      for (const [index, { options, correct }] of quiz.entries()) {
        const { label } = options.find(({ id }) => id === correct)!;
        await page
          .getByRole('group', { name: `Question ${index + 1} of 7` })
          .getByRole('radio', { name: label, exact: true })
          .check();
      }
      await coffee.press('Check my answers');
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeFocused();
      for (const { feedback } of quiz.flatMap(({ options }) => options)) {
        await expect(page.getByText(plain(feedback)).first()).toBeVisible();
      }
      await expect(page.getByText('9 of 9 steps done')).toBeVisible();
    });

    await test.step('come back later', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeVisible();
      await coffee.open('replay');
      await expect(page.getByText('Step 3 of 11')).toBeVisible();
      await expect(coffee.stateOf('Water')).toContainText(['1 cup', '2 cups']);
      await page.goto('/en');
      await page.getByRole('link', { name: 'Continue the lesson' }).click();
      await expect(page).toHaveURL(/\/abstraction\/replay$/);
    });
  });
}

test('the coffee machines keep their progress apart from the bank', async ({
  page,
  bank,
  coffee,
}) => {
  await withPreferences(page, { motion: 'off' });
  await bank.open('experiment');
  await bank.ask('Cash machine', 'Take out', '30');
  await coffee.open('machines');
  await coffee.use('Bean machine', 'Brew');
  await expect(coffee.stateOf('Water')).toContainText(['2 cups', '3 cups']);

  await page.reload();
  await expect(coffee.stateOf('Water')).toContainText(['2 cups', '3 cups']);
  await bank.open('experiment');
  await expect(bank.stateOf('Balance')).toContainText(['100', '70']);
  await coffee.open('machines');
  await coffee.press('Start again with full tanks');
  await expect(coffee.stateOf('Water')).toHaveText(['3 cups', '3 cups']);
  await bank.open('experiment');
  await expect(bank.stateOf('Balance')).toContainText(['100', '70']);
});
