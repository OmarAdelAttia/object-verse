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

test('a state table that is too wide can be scrolled with the keyboard', async ({
  page,
  lesson,
  browserName,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await lesson.open('build');
  for (let cars = 0; cars < 4; cars++) await lesson.press('Build a car');
  const table = page.getByRole('region', { name: 'State of every car at this step' });
  await tabTo(page, table, keyFor(browserName));
  expect(await hasVisibleFocus(table)).toBe(true);
  // One press at a time, because Safari ignores presses that are faster than a person.
  await expect(async () => {
    await page.keyboard.press('ArrowRight');
    const lastColumn = table.getByRole('columnheader', { name: 'Car D' });
    await expect(lastColumn).toBeInViewport({ ratio: 0.95, timeout: 400 });
  }).toPass();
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
