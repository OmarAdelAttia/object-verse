import type { Locator, Page } from '@playwright/test';
import english from '../../content/lessons/classes-and-objects/en.json' with { type: 'json' };
import { expect, test, withPreferences } from '../support/app.ts';

// Safari moves to links and buttons with Option+Tab unless a system setting is changed.
const keyFor = (browserName: string) => (browserName === 'webkit' ? 'Alt+Tab' : 'Tab');

/** Presses Tab until the target has the focus. Fails if the keyboard cannot reach it. */
async function tabTo(page: Page, target: Locator, key: string): Promise<void> {
  await expect(target).toBeVisible();
  for (let presses = 0; presses < 80; presses++) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press(key);
  }
  await expect(target).toBeFocused();
}

/** True if the focused element shows an outline that stands out from its surroundings. */
const hasVisibleFocus = (target: Locator) =>
  target.evaluate((element) => {
    const candidates = [element, ...[element.nextElementSibling, element.parentElement]];
    return candidates.some((candidate) => {
      if (!candidate) return false;
      const { outlineStyle, outlineWidth } = getComputedStyle(candidate);
      return outlineStyle !== 'none' && Number.parseFloat(outlineWidth) >= 2;
    });
  });

test('the lesson can be completed with the keyboard alone', async ({
  page,
  lesson,
  browserName,
}) => {
  const tab = keyFor(browserName);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const pressButton = async (name: string) => {
    await tabTo(page, button(name), tab);
    expect(await hasVisibleFocus(button(name)), `focus on "${name}"`).toBe(true);
    await page.keyboard.press('Enter');
  };
  const goNext = async (title: string) => {
    await tabTo(page, page.getByRole('link', { name: /^Next: / }), tab);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeFocused();
  };
  const choose = async (option: Locator) => {
    const group = await option.getAttribute('name');
    // A group of radio buttons is one stop. The arrow keys move inside it.
    const isInside = () =>
      page.evaluate((name) => document.activeElement?.getAttribute('name') === name, group);
    for (let presses = 0; presses < 80 && !(await isInside()); presses++) {
      await page.keyboard.press(tab);
    }
    await page.keyboard.press('Space');
    for (let presses = 0; presses < 5 && !(await option.isChecked()); presses++) {
      await page.keyboard.press('ArrowDown');
    }
    await expect(option).toBeChecked();
  };

  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press(tab);
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await pressButton('Stay off');
  await tabTo(page, page.getByRole('link', { name: 'Start the first lesson' }).first(), tab);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Start with a drawing');

  await goNext('Build two cars');
  await pressButton('Build a car');
  await page.keyboard.press('Enter');
  await expect(lesson.stateOf('Engine')).toHaveCount(2);

  await goNext('Make a prediction');
  await choose(page.getByRole('radio', { name: 'Stay off' }));
  await pressButton('Start Car A and see');
  // The button is gone. The next key press continues at the explanation that replaced it.
  await expect(page.getByRole('region', { name: 'What happened' })).toBeFocused();

  await goNext('Change one car');
  await pressButton('Accelerate');
  await pressButton('Paint blue');
  await tabTo(page, button('Refuel'), `Shift+${tab}`);
  await page.keyboard.press('Enter');
  await expect(page.getByText('Find an action that is refused')).toContainText('(done)');
  await expect(lesson.stateOf('Color')).toContainText(['Blue', 'Red']);

  await goNext('Give the ideas their names');
  await goNext('The same idea in code');
  await goNext('Go back in time');
  await pressButton('Previous step');
  await pressButton('Next step');
  await tabTo(page, page.getByRole('slider', { name: 'Timeline' }), tab);
  await page.keyboard.press('Home');
  await expect(page.getByText('Step 0 of 6')).toBeVisible();

  await goNext('The same idea with phones');
  await choose(page.getByRole('radio', { name: 'Phone A' }).first());
  await choose(page.getByRole('radio', { name: 'Phone A' }).last());

  await goNext('Check yourself');
  for (const [index, { options }] of english.quiz.entries()) {
    const question = page.getByRole('group', { name: `Question ${index + 1} of 6` });
    await choose(question.getByRole('radio', { name: options[1]!.label, exact: true }));
  }
  await pressButton('Check my answers');
  await expect(page.getByRole('heading', { name: /of 6 correct$/ })).toBeFocused();
  await expect(page.getByText('9 of 9 steps done')).toBeVisible();
});

test('the bank can be used with the keyboard alone', async ({ page, bank, browserName }) => {
  const tab = keyFor(browserName);
  const takeOut = bank
    .controlsOf('Cash machine')
    .getByRole('button', { name: 'Take out', exact: true });
  const typeAmount = async (amount: string) => {
    await tabTo(page, bank.amount, `Shift+${tab}`);
    expect(await hasVisibleFocus(bank.amount), 'focus on the amount').toBe(true);
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type(amount);
  };
  await withPreferences(page, { motion: 'off' });
  await bank.open('experiment');

  await typeAmount('30');
  await tabTo(page, takeOut, tab);
  expect(await hasVisibleFocus(takeOut), 'focus on "Take out"').toBe(true);
  await page.keyboard.press('Enter');
  await expect(bank.caption).toContainText('The cash machine paid out 30.');
  await expect(takeOut).toBeFocused();

  // An amount that cannot be read sends the focus back to the field, which explains why.
  await typeAmount('12.5');
  await tabTo(page, takeOut, tab);
  await page.keyboard.press('Enter');
  await expect(bank.amount).toBeFocused();
  await expect(bank.amount).toHaveAccessibleDescription(
    'Enter a whole number from -1,000,000 to 1,000,000.',
  );
  await expect(bank.stateOf('Balance')).toContainText(['100', '70']);

  const quickAmount = bank.workshop.getByRole('button', { name: '600', exact: true });
  await tabTo(page, quickAmount, tab);
  await page.keyboard.press('Space');
  await expect(bank.amount).toHaveValue('600');
  await expect(quickAmount).toHaveAttribute('aria-pressed', 'true');
});

test('the coffee machines and the light switch can be used with the keyboard alone', async ({
  page,
  coffee,
  browserName,
}) => {
  const tab = keyFor(browserName);
  await withPreferences(page, { motion: 'off' });
  await coffee.open('experiment');

  const brew = coffee.controlsOf('Bean machine').getByRole('button', { name: 'Brew', exact: true });
  await tabTo(page, brew, tab);
  expect(await hasVisibleFocus(brew), 'focus on "Brew"').toBe(true);
  await page.keyboard.press('Enter');
  await expect(coffee.caption).toHaveText(
    'The bean machine made a cup of coffee. Water for 2 more cups is left.',
  );
  await expect(brew).toBeFocused();

  // The view is a toggle. Space opens both housings, and the focus stays where it was.
  await tabTo(page, coffee.seeInside, `Shift+${tab}`);
  expect(await hasVisibleFocus(coffee.seeInside), 'focus on "See inside"').toBe(true);
  await page.keyboard.press('Space');
  await expect(coffee.seeInside).toHaveAttribute('aria-pressed', 'true');
  await expect(coffee.seeInside).toBeFocused();

  // The lamps and keys inside are pictures, so the next stop is a button again.
  const byHand = coffee
    .controlsOf('Capsule machine')
    .getByRole('button', { name: 'By hand', exact: true });
  await tabTo(page, byHand, tab);
  await page.keyboard.press('Enter');
  await expect(coffee.caption).toContainText('has no step called grind');
  await expect(byHand).toBeFocused();

  await coffee.open('transfer');
  const lightSwitch = page.getByRole('button', { name: 'Switch', exact: true }).first();
  await tabTo(page, lightSwitch, tab);
  expect(await hasVisibleFocus(lightSwitch), 'focus on the switch').toBe(true);
  await page.keyboard.press('Space');
  await expect(lightSwitch).toHaveAttribute('aria-pressed', 'true');
  await expect(lightSwitch).toBeFocused();
  await expect(
    page.getByRole('status').filter({ hasText: 'and the filament bulb gives light.' }),
  ).toBeVisible();
});

test('the vehicle family and the tickets can be used with the keyboard alone', async ({
  page,
  vehicles,
  browserName,
}) => {
  const tab = keyFor(browserName);
  await withPreferences(page, { motion: 'off' });
  await vehicles.open('family');

  const build = vehicles
    .controlsOf('The truck')
    .getByRole('button', { name: 'Build', exact: true });
  await tabTo(page, build, tab);
  expect(await hasVisibleFocus(build), 'focus on "Build"').toBe(true);
  await page.keyboard.press('Enter');
  await expect(vehicles.caption).toContainText('The truck was built.');
  // The button is gone. Its group holds the focus, and the next stop is the first method.
  await expect(vehicles.controlsOf('The truck')).toBeFocused();
  await page.keyboard.press(tab);
  const accelerate = vehicles
    .controlsOf('The truck')
    .getByRole('button', { name: 'Accelerate', exact: true });
  await expect(accelerate).toBeFocused();
  expect(await hasVisibleFocus(accelerate), 'focus on "Accelerate"').toBe(true);

  const honk = vehicles.controlsOf('The truck').getByRole('button', { name: 'Honk', exact: true });
  await tabTo(page, honk, tab);
  await page.keyboard.press('Space');
  await expect(vehicles.caption).toContainText('The truck honked: beep, then toot.');
  await expect(honk).toBeFocused();

  await vehicles.open('transfer');
  const fare = page.getByRole('button', { name: '12', exact: true });
  await tabTo(page, fare, tab);
  expect(await hasVisibleFocus(fare), 'focus on a fare').toBe(true);
  await page.keyboard.press('Space');
  await expect(fare).toHaveAttribute('aria-pressed', 'true');
  await expect(fare).toBeFocused();
  await expect(
    page.getByRole('status').filter({ hasText: 'The fare in Ticket is now 12.' }),
  ).toBeVisible();
});

test('the checkout and the media player can be used with the keyboard alone', async ({
  page,
  payments,
  browserName,
}) => {
  const tab = keyFor(browserName);
  await withPreferences(page, { motion: 'off' });
  await payments.open('experiment');

  // The ways to pay are one group of radio buttons: Tab reaches the chosen one, arrows choose.
  const card = page.getByRole('radio', { name: 'Card', exact: true });
  await tabTo(page, card, tab);
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: 'Cash', exact: true })).toBeChecked();
  const pay = page.getByRole('button', { name: 'Pay 18', exact: true });
  await tabTo(page, pay, tab);
  expect(await hasVisibleFocus(pay), 'focus on "Pay 18"').toBe(true);
  await page.keyboard.press('Enter');
  await expect(payments.caption).toContainText('Cash handed over 20 and got 2 back.');
  await expect(pay).toBeFocused();

  const add = page.getByRole('button', { name: 'Add the instant transfer', exact: true });
  await tabTo(page, add, tab);
  await page.keyboard.press('Enter');
  await expect(payments.caption).toContainText('The shop added the instant transfer');
  // The button is gone, and the focus waits on paying with what was added.
  await expect(pay).toBeFocused();
  expect(await hasVisibleFocus(pay), 'focus on "Pay 18" after adding').toBe(true);
  await page.keyboard.press('Space');
  await expect(payments.caption).toContainText('The transfer of 18 arrived at once.');

  await payments.open('transfer');
  const addRadio = page.getByRole('button', { name: 'Add a radio station', exact: true });
  await tabTo(page, addRadio, tab);
  await page.keyboard.press('Enter');
  const [radio] = await page.getByRole('button', { name: 'Radio station', exact: true }).all();
  await expect(radio!).toBeFocused();
  expect(await hasVisibleFocus(radio!), 'focus on "Radio station"').toBe(true);
  await page.keyboard.press('Space');
  await expect(radio!).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('status').filter({ hasText: 'The radio station ran its own play' }),
  ).toBeVisible();
});

test('the display settings keep the focus inside and return it afterwards', async ({
  page,
  browserName,
}) => {
  const tab = keyFor(browserName);
  await withPreferences(page, { motion: 'off' });
  await page.goto('/en/roadmap');
  const opener = page.getByRole('button', { name: 'Display' });
  await tabTo(page, opener, tab);
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Display settings' });
  await expect(dialog).toBeVisible();
  for (let presses = 0; presses < 12; presses++) {
    await page.keyboard.press(tab);
    const isOnThePage = await page.evaluate(
      () => document.activeElement !== document.body && !document.activeElement?.closest('dialog'),
    );
    expect(isOnThePage).toBe(false);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the house, the team and the library can be used with the keyboard alone', async ({
  page,
  assembly,
  browserName,
}) => {
  const tab = keyFor(browserName);
  await withPreferences(page, { motion: 'off' });
  await assembly.open('parts');

  // Each whole has one button that builds it and removes it again, so the focus never gets lost.
  const house = page.getByRole('button', { name: 'Build the house', exact: true });
  await tabTo(page, house, tab);
  expect(await hasVisibleFocus(house), 'focus on "Build the house"').toBe(true);
  await page.keyboard.press('Enter');
  await expect(assembly.caption).toContainText('The house was built');
  await expect(page.getByRole('button', { name: 'Demolish the house', exact: true })).toBeFocused();

  const team = page.getByRole('button', { name: 'Put the team together', exact: true });
  await tabTo(page, team, tab);
  await page.keyboard.press('Space');
  await expect(assembly.caption).toContainText('The team was put together');
  const leaves = page.getByRole('button', { name: 'Sam leaves', exact: true });
  await tabTo(page, leaves, tab);
  await page.keyboard.press('Enter');
  await expect(assembly.caption).toContainText('Sam left the team');
  const joins = page.getByRole('button', { name: 'Sam joins', exact: true });
  await expect(joins).toBeFocused();
  expect(await hasVisibleFocus(joins), 'focus on "Sam joins"').toBe(true);

  // The buttons of the library stay after a press, so the focus does not fall to the page.
  await assembly.open('transfer');
  const recycle = page.getByRole('button', { name: 'Recycle the novel', exact: true });
  await tabTo(page, recycle, tab);
  await page.keyboard.press('Enter');
  await expect(page.getByText(/^The novel was recycled\. Its pages went with it/)).toBeVisible();
  await expect(recycle).toBeFocused();
  const close = page.getByRole('button', { name: 'Close the library', exact: true });
  await tabTo(page, close, tab);
  await page.keyboard.press('Space');
  await expect(page.getByText(/^The library closed\. The atlas is still there/)).toBeVisible();
  await expect(close).toBeFocused();
});

test('labels, a measurement and the documents work with the keyboard alone', async ({
  page,
  memory,
  browserName,
}) => {
  const tab = keyFor(browserName);
  await withPreferences(page, { motion: 'off' });
  await memory.open('experiment');
  const today = memory.workshop.getByRole('group', { name: 'Today', exact: true });
  const button = (name: string) => today.getByRole('button', { name, exact: true });

  // Every label keeps its five buttons, so the focus stays where the learner pressed.
  await tabTo(page, button('New sample'), tab);
  expect(await hasVisibleFocus(button('New sample')), 'focus on "New sample"').toBe(true);
  await page.keyboard.press('Enter');
  await expect(memory.caption).toContainText('A new sample stands in jar 1');
  await expect(button('New sample')).toBeFocused();

  // The button that starts the measurement finishes it, in the same place.
  await tabTo(page, button('Measure it'), tab);
  await page.keyboard.press('Space');
  await expect(memory.caption).toContainText('The measurement started');
  await expect(button('Finish the measurement')).toBeFocused();
  expect(await hasVisibleFocus(button('Finish the measurement')), 'focus on "Finish"').toBe(true);
  await page.keyboard.press('Enter');
  await expect(memory.caption).toContainText('The measurement is finished');
  await expect(button('Measure it')).toBeFocused();

  // The buttons of the documents stay after a press, so the focus does not fall to the page.
  await memory.open('transfer');
  const correct = page.getByRole('button', {
    name: 'Correct the spelling through the link',
    exact: true,
  });
  await tabTo(page, correct, tab);
  await page.keyboard.press('Enter');
  await expect(page.getByText(/^You corrected the shared document itself/)).toBeVisible();
  await expect(correct).toBeFocused();
});
