import english from '../../content/lessons/polymorphism/en.json' with { type: 'json' };
import { expect, inLanguage, plain, test, withPreferences } from '../support/app.ts';

/**
 * The journey reads the code in TypeScript and then in Java, so the quiz explains Java. The
 * journeys of lessons 2.1 and 4.1 end in TypeScript, those of lessons 3.1 and 5.1 in C#, and that
 * of lesson 7.1 in JavaScript.
 */
const quiz = inLanguage(english.quiz, 'java');

for (const motion of ['full', 'off'] as const) {
  test(`a student pays in four ways at one checkout, adds a fifth and finds everything again after a reload, animation ${motion}`, async ({
    page,
    payments,
  }) => {
    await withPreferences(page, { motion });
    // The introduction of a step may use the words of its tasks too.
    const task = (label: string) => page.getByRole('listitem').filter({ hasText: label });

    await test.step('open the lesson from the list of modules', async () => {
      await page.goto('/en');
      await page.getByRole('main').getByRole('link', { name: 'Polymorphism', exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'One checkout, four ways to pay',
      );
      await expect(payments.caption).toHaveText(
        'The checkout asks for 18. Four ways to pay are ready: the card, cash, the phone wallet and the bank transfer.',
      );
    });

    await test.step('pay with each of the four, which all answer in their own way', async () => {
      await payments.pay('Card');
      await expect(payments.caption).toHaveText(
        'The checkout asked the card to pay, without asking what it is. It answered in its own way. The bank approved the payment of 18. The card has 22 left.',
      );
      await expect(payments.till).toContainText('Approved by the bank');
      await expect(payments.wayTo('Card')).toContainText('Asked to pay');
      await payments.pay('Cash');
      await expect(payments.till).toContainText('Handed over 20, 2 back');
      await payments.pay('Phone wallet');
      await expect(payments.till).toContainText('Paid by phone');
      await payments.pay('Bank transfer');
      await expect(payments.till).toContainText('Pending until tomorrow');
      // The cell that changed says so to screen readers.
      await expect(payments.stateOf('Money left')).toContainText(['22', '12', '7', '42']);
      for (const { label } of english.steps.checkout.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('pay until cash and the wallet say no, each in its own words', async () => {
      await payments.next('Each says no in its own way');
      await payments.pay('Cash');
      await expect(payments.caption).toHaveText(
        'The checkout asked the cash to pay, without asking what it is. It answered in its own way. The purse holds only 12, less than the bill. Nothing changed.',
      );
      await expect(payments.till).toContainText('Not enough cash');
      await payments.pay('Phone wallet');
      await expect(payments.till).toContainText('Top up the wallet first');
      for (const { label } of english.steps.refusal.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('predict, then let the instant transfer pay at the same checkout', async () => {
      await payments.next('Make a prediction');
      await expect(payments.wayTo('Card')).toBeVisible();
      await expect(payments.workshop.getByText('Not added yet')).toBeVisible();
      await payments.choose('Works unchanged, and the money arrives at once');
      await payments.press('Pay with the instant transfer');
      await expect(payments.caption).toHaveText(
        'The checkout asked the instant transfer to pay, without asking what it is. It is a kind of bank transfer with its own way to pay, so the way of the ordinary bank transfer did not run. The transfer of 18 arrived at once. The account has 42 left.',
      );
      await expect(page.getByRole('region', { name: 'What happened' })).toContainText(
        'You were right.',
      );
      await expect(payments.wayTo('Instant transfer')).toContainText('Did not run');
      // The payments of the first two steps stay.
      await expect(payments.stateOf('Money left')).toContainText(['22', '12', '7', '42', '42']);
    });

    await test.step('pay with both transfers, and until the instant one says no', async () => {
      await payments.next('Two transfers side by side');
      await payments.pay('Bank transfer');
      await expect(payments.till).toContainText('Pending until tomorrow');
      await payments.pay('Instant transfer', 3);
      await expect(payments.caption).toHaveText(
        'The checkout asked the instant transfer to pay, without asking what it is. It is a kind of bank transfer with its own way to pay, so the way of the ordinary bank transfer did not run. The bank refused the instant transfer: the account has only 6, less than the bill. Nothing changed.',
      );
      await expect(payments.till).toContainText('Refused by the bank');
      for (const { label } of english.steps.experiment.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('read the program that the buttons have written', async () => {
      await page.getByRole('tab', { name: 'Code' }).click();
      await expect(payments.program).toContainText('checkout(card, 18)');
      await expect(payments.program).toContainText('instant = InstantTransfer(60)');
      await expect(payments.program).toContainText('checkout(instant, 18)');
      await page.getByRole('tab', { name: 'State' }).click();
      await payments.next('Give the ideas their names');
      await payments.next('The same idea in code');
      await payments.chooseLanguage('TypeScript');
      await expect(
        page.getByText('class InstantTransfer extends BankTransfer {').first(),
      ).toBeVisible();
      await payments.chooseLanguage('Java');
      await expect(page.getByText('List<PaymentMethod> payments = List.of(').first()).toBeVisible();
    });

    await test.step('go back in time and forward again', async () => {
      await payments.next('Go back in time');
      await payments.press('Back to the start');
      await expect(page.getByText('Step 0 of 12')).toBeVisible();
      await expect(payments.stateOf('Money left')).toHaveText(['40', '30', '25', '60']);
      await payments.press('Next step', 'Next step', 'Next step');
      await expect(payments.stateOf('Money left')).toContainText(['22', '12', '7', '60']);
    });

    await test.step('add a radio station to a player that does not change', async () => {
      await payments.next('The same idea with a media player');
      // Every part is a section that starts with its title.
      const part = (title: string) =>
        page.getByRole('heading', { level: 2, name: title, exact: true }).locator('xpath=..');
      const sentence = (lab: ReturnType<typeof part>, text: string) =>
        lab.getByRole('status').filter({ hasText: text });

      const newKind = part('A new kind');
      await newKind.getByRole('button', { name: 'Add a radio station', exact: true }).click();
      await expect(
        sentence(newKind, 'A radio station joined the playlist. The player did not change.'),
      ).toBeVisible();
      await expect(
        newKind.getByRole('button', { name: 'Radio station', exact: true }),
      ).toBeFocused();
      await newKind
        .getByRole('radio', { name: 'Nothing, because the radio writes its own play' })
        .check();
      await expect(
        newKind.getByText(/^Right\. The player calls play on every item/).first(),
      ).toBeVisible();

      const whose = part('Whose play?');
      await whose.getByRole('button', { name: 'Podcast', exact: true }).click();
      await expect(
        sentence(whose, 'The podcast ran its own play: it continues where you stopped.'),
      ).toBeVisible();
      await whose
        .getByRole('radio', { name: 'The play of Podcast, which continues where you stopped' })
        .check();
    });

    await test.step('answer the quiz and read every explanation', async () => {
      await payments.next('Check yourself');
      for (const [index, { options, correct }] of quiz.entries()) {
        const { label } = options.find(({ id }) => id === correct)!;
        await page
          .getByRole('group', { name: `Question ${index + 1} of 7` })
          .getByRole('radio', { name: plain(label), exact: true })
          .check();
      }
      await payments.press('Check my answers');
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeFocused();
      for (const { feedback } of quiz.flatMap(({ options }) => options)) {
        await expect(page.getByText(plain(feedback)).first()).toBeVisible();
      }
      await expect(page.getByText('9 of 9 steps done')).toBeVisible();
    });

    await test.step('come back later', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeVisible();
      await payments.open('replay');
      await expect(page.getByText('Step 3 of 12')).toBeVisible();
      await expect(payments.stateOf('Money left')).toContainText(['22', '12', '7', '60']);
      await page.goto('/en');
      await page.getByRole('link', { name: 'Continue the lesson' }).click();
      await expect(page).toHaveURL(/\/polymorphism\/replay$/);
    });
  });
}

test('the checkout keeps its progress apart from the vehicle family', async ({
  page,
  payments,
  vehicles,
}) => {
  await withPreferences(page, { motion: 'off' });
  await vehicles.open('family');
  await vehicles.use('The truck', 'Build');
  await payments.open('checkout');
  await payments.pay('Card');
  await expect(payments.stateOf('Money left')).toContainText(['22', '30', '25', '60']);

  await page.reload();
  await expect(payments.stateOf('Money left')).toContainText(['22', '30', '25', '60']);
  await vehicles.open('family');
  await expect(vehicles.stateOf('Wheels')).toHaveText(['6']);
  await payments.open('checkout');
  await payments.press('Start again with the four ways to pay');
  await expect(payments.stateOf('Money left')).toHaveText(['40', '30', '25', '60']);
  await vehicles.open('family');
  await expect(vehicles.stateOf('Wheels')).toHaveText(['6']);
});
