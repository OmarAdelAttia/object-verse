import english from '../../content/lessons/object-relationships/en.json' with { type: 'json' };
import { expect, inLanguage, plain, test, withPreferences } from '../support/app.ts';

/**
 * The journey reads the code in TypeScript and then in JavaScript, so the quiz explains JavaScript.
 * The journeys of lessons 2.1 and 4.1 end in TypeScript, those of lessons 3.1 and 5.1 in C#, and
 * those of lessons 6.1 and 8.1 in Java.
 */
const quiz = inLanguage(english.quiz, 'javascript');

for (const motion of ['full', 'off'] as const) {
  test(`a student builds a house and a team, removes both and finds everything again after a reload, animation ${motion}`, async ({
    page,
    assembly,
  }) => {
    await withPreferences(page, { motion });
    const task = (label: string) => page.getByRole('listitem').filter({ hasText: label });
    const plot = assembly.part('The plot');
    const team = assembly.part('The team');

    await test.step('open the lesson from the list of modules', async () => {
      await page.goto('/en');
      await page
        .getByRole('main')
        .getByRole('link', { name: 'Object relationships', exact: true })
        .click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'A house with rooms, a team with players',
      );
      await expect(assembly.caption).toHaveText(
        'Mia, Sam, and Lea are on the bench. There is no house and no team yet.',
      );
    });

    await test.step('build the house with its rooms and put the team together', async () => {
      await assembly.press('Build the house');
      await expect(assembly.caption).toHaveText(
        'The house was built, and it made its three rooms itself: the kitchen, the living room, and the bedroom. Nothing else has them.',
      );
      await expect(plot).toContainText('Made by the house');
      await assembly.press('Put the team together');
      await expect(assembly.caption).toHaveText(
        'The team was put together from Mia, Sam, and Lea, who were there before it.',
      );
      await expect(team.getByText('In the team')).toHaveCount(3);
      for (const { label } of english.steps.parts.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('demolish the house, whose rooms go, and dissolve the team, whose players stay', async () => {
      await assembly.next('What is left when the whole goes?');
      await assembly.press('Demolish the house');
      await expect(assembly.caption).toHaveText(
        'The house was demolished. Its rooms went with it, because nothing else had them.',
      );
      await expect(plot).toContainText('No house yet');
      // The house that fades out is hidden from screen readers, which hear the caption instead.
      await expect(plot.getByRole('list', { name: 'The house' })).toHaveCount(0);
      await assembly.press('Dissolve the team');
      await expect(assembly.caption).toHaveText(
        'The team was dissolved. Mia, Sam, and Lea are still here and can play in another team.',
      );
      await expect(team.getByText('Still here')).toHaveCount(3);
      for (const { label } of english.steps.remove.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('predict, then dissolve a team that Sam has left', async () => {
      await assembly.next('Make a prediction');
      await assembly.choose('Sam, Mia and Lea are all still there');
      // The button completes the work before the event: the house and the team, without Sam.
      await assembly.press('Dissolve the team without Sam');
      await expect(plot).toContainText('Made by the house');
      await expect(page.getByRole('region', { name: 'What happened' })).toContainText(
        'You were right.',
      );
      await expect(assembly.caption).toHaveText(
        'The team was dissolved. Mia and Lea are still here and can play in another team.',
      );
    });

    await test.step('the house keeps its kitchen, and a player leaves the team', async () => {
      await assembly.next('Who may take a part?');
      await assembly.press('Take the kitchen out');
      await expect(assembly.caption).toHaveText(
        'The house keeps its rooms. It offers no way to take the kitchen out.',
      );
      await expect(plot).toContainText('Kept by the house');
      await assembly.press('Put the team together', 'Sam leaves');
      await expect(assembly.caption).toHaveText(
        'Sam left the team and is still on the bench. The team plays on with Mia and Lea.',
      );
      await expect(page.getByRole('button', { name: 'Sam joins', exact: true })).toBeVisible();
      for (const { label } of english.steps.experiment.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('read the program that the buttons have written', async () => {
      await page.getByRole('tab', { name: 'Code' }).click();
      await expect(assembly.program).toContainText('house = House()');
      await expect(assembly.program).toContainText('team = Team([mia, sam, lea])');
      await expect(assembly.program).toContainText(
        'house.take_room("kitchen")  # raises AttributeError',
      );
      await expect(assembly.program).toContainText('team.remove(sam)');
      await page.getByRole('tab', { name: 'State' }).click();
      await assembly.next('Give the ideas their names');
      await assembly.next('The same idea in code');
      await assembly.chooseLanguage('TypeScript');
      await expect(page.getByText('export class House {').first()).toBeVisible();
      await assembly.chooseLanguage('JavaScript');
      await expect(page.getByText('constructor(players) {').first()).toBeVisible();
      await expect(page.getByText('readonly #rooms')).toHaveCount(0);
    });

    await test.step('go back in time and forward again', async () => {
      await assembly.next('Go back in time');
      await assembly.press('Back to the start');
      await expect(page.getByText('Step 0 of 11')).toBeVisible();
      await expect(plot).toContainText('No house yet');
      await assembly.press('Next step');
      await expect(plot).toContainText('Made by the house');
    });

    await test.step('recycle a book, whose pages go, and close a library, whose books stay', async () => {
      await assembly.next('The same idea with a book and a library');
      const part = (title: string) =>
        page.getByRole('heading', { level: 2, name: title, exact: true }).locator('xpath=..');
      const pages = part('Pages of a book');
      const recycle = pages.getByRole('button', { name: 'Recycle the novel', exact: true });
      await recycle.click();
      await expect(
        pages.getByRole('status').filter({
          hasText: 'The novel was recycled. Its pages went with it, because nothing else had them.',
        }),
      ).toBeVisible();
      await expect(recycle).toBeEnabled();
      await pages
        .getByRole('radio', { name: 'They go with it, because only the novel had them' })
        .check();
      await expect(pages.getByText(/^Right\. The novel made its pages/).first()).toBeVisible();

      // The second part shows the same library, without the novel.
      const books = part('Books of a library');
      await expect(books.getByText('The novel', { exact: true })).toHaveCount(0);
      await books.getByRole('button', { name: 'Close the library', exact: true }).click();
      await expect(
        books.getByRole('status').filter({
          hasText: 'The library closed. The atlas is still there and can go to another library.',
        }),
      ).toBeVisible();
      await expect(pages.getByText('Still here', { exact: true })).toHaveCount(1);
      await books
        .getByRole('radio', { name: 'It is still there and can go to another library' })
        .check();
    });

    await test.step('answer the quiz and read every explanation', async () => {
      await assembly.next('Check yourself');
      for (const [index, { options, correct }] of quiz.entries()) {
        const { label } = options.find(({ id }) => id === correct)!;
        await page
          .getByRole('group', { name: `Question ${index + 1} of 7` })
          .getByRole('radio', { name: plain(label), exact: true })
          .check();
      }
      await assembly.press('Check my answers');
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeFocused();
      for (const { feedback } of quiz.flatMap(({ options }) => options)) {
        await expect(page.getByText(plain(feedback)).first()).toBeVisible();
      }
      await expect(page.getByText('9 of 9 steps done')).toBeVisible();
    });

    await test.step('come back later', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeVisible();
      await assembly.open('replay');
      await expect(page.getByText('Step 1 of 11')).toBeVisible();
      await page.goto('/en');
      await page.getByRole('link', { name: 'Continue the lesson' }).click();
      await expect(page).toHaveURL(/\/object-relationships\/replay$/);
    });
  });
}

test('the laboratory keeps its progress apart from the checkout', async ({
  page,
  assembly,
  payments,
}) => {
  await withPreferences(page, { motion: 'off' });
  await payments.open('checkout');
  await payments.pay('Card');
  await assembly.open('parts');
  await assembly.press('Build the house');
  await page.reload();
  await expect(assembly.part('The plot')).toContainText('Made by the house');
  await payments.open('checkout');
  await expect(payments.stateOf('Money left')).toContainText(['22', '30', '25', '60']);
  await assembly.open('parts');
  await assembly.press('Start again with an empty plot and the three players');
  await expect(assembly.part('The plot')).toContainText('No house yet');
  await payments.open('checkout');
  await expect(payments.stateOf('Money left')).toContainText(['22', '30', '25', '60']);
});
