import manifest from '../../content/code-examples/inheritance/manifest.json' with { type: 'json' };
import english from '../../content/lessons/inheritance/en.json' with { type: 'json' };
import { expect, plain, readIn, test, withPreferences } from '../support/app.ts';

/**
 * The journey reads the code in TypeScript and then in C#, so the quiz and the tickets explain C#,
 * which writes `base` for `super` and its methods with a capital letter. The journeys of lessons
 * 2.1 and 4.1 end in TypeScript, that of lesson 3.1 in C# as well, those of lessons 6.1 and 8.1 in
 * Java, and that of lesson 7.1 in JavaScript.
 */
const quiz = readIn(english.quiz, 'csharp', manifest.names);

for (const motion of ['full', 'off'] as const) {
  test(`a student builds a vehicle family, follows each call and finds everything again after a reload, animation ${motion}`, async ({
    page,
    vehicles,
  }) => {
    await withPreferences(page, { motion });
    // The introduction of a step may use the words of its tasks too.
    const task = (label: string) => page.getByRole('listitem').filter({ hasText: label });

    await test.step('open the lesson from the list of modules', async () => {
      await page.goto('/en');
      await page.getByRole('main').getByRole('link', { name: 'Inheritance', exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'One family, three vehicles',
      );
      await expect(vehicles.caption).toHaveText(
        'The blueprints are ready: Vehicle, and below it Car, Motorcycle and Truck. Nothing is built yet.',
      );
    });

    await test.step('build the three vehicles from their blueprints', async () => {
      await vehicles.use('The car', 'Build');
      await expect(vehicles.caption).toHaveText(
        'The car was built. Car handed 4 wheels to Vehicle, and Vehicle set them and a speed of 0.',
      );
      // Building replaces the button with the methods, and the focus waits on the group.
      await expect(vehicles.controlsOf('The car')).toBeFocused();
      await vehicles.use('The motorcycle', 'Build');
      await vehicles.use('The truck', 'Build');
      await expect(vehicles.caption).toHaveText(
        'The truck was built. Truck handed 6 wheels to Vehicle, and Vehicle set them and a speed of 0. Then Truck added an empty cargo bed.',
      );
      await expect(vehicles.stateOf('Wheels')).toHaveText(['4', '2', '6']);
      await expect(vehicles.bayOf('The truck')).toContainText('Crates: 0 of 3');
      for (const { label } of english.steps.family.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('let the car use what Vehicle writes once for all', async () => {
      await vehicles.next('Written once, used by all');
      await vehicles.use('The car', 'Accelerate');
      await expect(vehicles.caption).toHaveText(
        'Car writes no accelerate, so the call moved up to Vehicle and ran its accelerate. The car went from 0 to 10 km/h.',
      );
      await expect(vehicles.blueprintOf('Car')).toContainText('Not here');
      await vehicles.use('The car', 'Honk');
      await expect(vehicles.caption).toContainText('The car honked: beep.');
      await expect(vehicles.bayOf('The car').getByRole('listitem')).toHaveText([
        /^Vehicle says beep/,
      ]);
      for (const { label } of english.steps.shared.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('predict, then see that the own method of the motorcycle runs', async () => {
      await vehicles.next('Make a prediction');
      await vehicles.choose('By 20 km/h, with its own instructions');
      await vehicles.press('Try it with the motorcycle');
      await expect(vehicles.caption).toHaveText(
        'Motorcycle writes accelerate itself, so its own accelerate ran. The accelerate of Vehicle did not run. The motorcycle went from 0 to 20 km/h.',
      );
      await expect(page.getByRole('region', { name: 'What happened' })).toContainText(
        'You were right.',
      );
      await expect(vehicles.blueprintOf('Vehicle')).toContainText('Did not run');
      // The cell that changed says so to screen readers.
      await expect(vehicles.stateOf('Speed')).toContainText(['10 km/h', '20 km/h', '0 km/h']);
    });

    await test.step('extend the horn of the truck, load it, and try to load the car', async () => {
      await vehicles.next('Change one thing, add another');
      await vehicles.use('The truck', 'Honk');
      await expect(vehicles.caption).toHaveText(
        'Truck writes honk itself. Its honk first called the honk of Vehicle with super. The truck honked: beep, then toot.',
      );
      await expect(vehicles.bayOf('The truck').getByRole('listitem')).toHaveText([
        /^Vehicle says beep/,
        /^Truck says toot/,
      ]);
      await vehicles.use('The truck', 'Load');
      await expect(vehicles.caption).toHaveText(
        'Truck writes load itself, so its own load ran. The truck has one more crate: 1 of 3.',
      );
      await vehicles.use('The car', 'Load');
      await expect(vehicles.caption).toHaveText(
        'The call looked in Car and then in Vehicle, and neither writes load. The program stops with an error. Nothing changed.',
      );
      await expect(vehicles.bayOf('The car')).toContainText('Not found');
      await expect(vehicles.stateOf('Crates')).toHaveText([
        'No cargo bed',
        'No cargo bed',
        '1 of 3',
      ]);
      for (const { label } of english.steps.experiment.tasks) {
        await expect(task(label)).toContainText('(done)');
      }
    });

    await test.step('read the program that the buttons have written', async () => {
      await page.getByRole('tab', { name: 'Code' }).click();
      await expect(vehicles.program).toContainText('truck = Truck()');
      await expect(vehicles.program).toContainText('truck.honk()');
      await expect(vehicles.program).toContainText('car.load()');
      await expect(vehicles.program).toContainText('# raises AttributeError');
      await page.getByRole('tab', { name: 'State' }).click();
      await vehicles.next('Give the ideas their names');
      await vehicles.next('The same idea in code');
      await vehicles.chooseLanguage('TypeScript');
      await expect(page.getByText('class Truck extends Vehicle {').first()).toBeVisible();
      await vehicles.chooseLanguage('C#');
      // C# shows one class at a time, Vehicle first, with its properties that only read.
      await expect(page.getByText('public int Wheels => _wheels;').first()).toBeVisible();
    });

    await test.step('go back in time and forward again', async () => {
      await vehicles.next('Go back in time');
      await vehicles.press('Back to the start');
      await expect(page.getByText('Step 0 of 9')).toBeVisible();
      await expect(vehicles.workshop.getByText('Not built yet')).toHaveCount(3);
      await vehicles.press('Next step', 'Next step', 'Next step');
      await expect(vehicles.stateOf('Speed')).toHaveText(['0 km/h', '0 km/h', '0 km/h']);
    });

    await test.step('change the fare in Ticket, then follow a call two levels up', async () => {
      await vehicles.next('The same idea with tickets');
      // Every part is a section that starts with its title.
      const part = (title: string) =>
        page.getByRole('heading', { level: 2, name: title, exact: true }).locator('xpath=..');
      const sentence = (lab: ReturnType<typeof part>, text: string) =>
        lab.getByRole('status').filter({ hasText: text });

      const fare = part('A new fare');
      await fare.getByRole('button', { name: '12', exact: true }).click();
      await expect(
        sentence(fare, 'Prices: Ticket 12, reduced ticket 6, student ticket 6, free ticket 0.'),
      ).toBeVisible();
      await fare
        .getByRole('radio', {
          name: 'The prices of Ticket, the reduced ticket and the student ticket',
        })
        .check();
      await expect(
        fare.getByText(/^Right\. The reduced ticket asks Ticket with base/).first(),
      ).toBeVisible();

      const levels = part('Two levels up');
      await levels.getByRole('button', { name: 'Student ticket', exact: true }).click();
      await expect(
        sentence(levels, 'Student ticket writes no Price, so the call moved up to Reduced ticket.'),
      ).toBeVisible();
      await expect(levels.getByText('Not here')).toBeVisible();
      await levels
        .getByRole('radio', {
          name: 'The price of the reduced ticket, which asks Ticket for the fare with base',
        })
        .check();
    });

    await test.step('answer the quiz and read every explanation', async () => {
      await vehicles.next('Check yourself');
      for (const [index, { options, correct }] of quiz.entries()) {
        const { label } = options.find(({ id }) => id === correct)!;
        await page
          .getByRole('group', { name: `Question ${index + 1} of 7` })
          .getByRole('radio', { name: plain(label), exact: true })
          .check();
      }
      await vehicles.press('Check my answers');
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeFocused();
      for (const { feedback } of quiz.flatMap(({ options }) => options)) {
        await expect(page.getByText(plain(feedback)).first()).toBeVisible();
      }
      await expect(page.getByText('9 of 9 steps done')).toBeVisible();
    });

    await test.step('come back later', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: '7 of 7 correct' })).toBeVisible();
      await vehicles.open('replay');
      await expect(page.getByText('Step 3 of 9')).toBeVisible();
      await expect(vehicles.stateOf('Wheels')).toHaveText(['4', '2', '6']);
      await page.goto('/en');
      await page.getByRole('link', { name: 'Continue the lesson' }).click();
      await expect(page).toHaveURL(/\/inheritance\/replay$/);
    });
  });
}

test('the vehicle family keeps its progress apart from the coffee machines', async ({
  page,
  coffee,
  vehicles,
}) => {
  await withPreferences(page, { motion: 'off' });
  await coffee.open('machines');
  await coffee.use('Bean machine', 'Brew');
  await vehicles.open('family');
  await vehicles.use('The truck', 'Build');
  await expect(vehicles.stateOf('Wheels')).toHaveText(['6']);

  await page.reload();
  await expect(vehicles.stateOf('Wheels')).toHaveText(['6']);
  await coffee.open('machines');
  await expect(coffee.stateOf('Water')).toContainText(['2 cups', '3 cups']);
  await vehicles.open('family');
  await vehicles.press('Start again with an empty garage');
  await expect(vehicles.workshop.getByText('Not built yet')).toHaveCount(3);
  await coffee.open('machines');
  await expect(coffee.stateOf('Water')).toContainText(['2 cups', '3 cups']);
});
