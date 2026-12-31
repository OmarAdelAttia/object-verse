import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import {
  expect,
  LESSON,
  LESSON_CHUNK,
  LESSON_GROUPS,
  MemoryDriver,
  openPage,
  PAGE_GROUPS,
  PaymentDriver,
  test,
  VehicleDriver,
  withPreferences,
} from '../support/app.ts';

// Automated checks find only a part of all barriers. The manual checklists in
// docs/accessibility cover the rest, so a green run here is not a claim of conformance.

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/** An empty workshop is the easy case, so pages are measured with cars in it. */
async function buildTwoCars(page: Page): Promise<void> {
  await openPage(page, `/en/${LESSON}/build`);
  const build = page.getByRole('button', { name: 'Build a car' });
  await build.click();
  await build.click();
}

async function violations(page: Page): Promise<string[]> {
  const { violations: found } = await new AxeBuilder({ page }).withTags(RULES).analyze();
  return found.flatMap(({ id, nodes }) => nodes.map(({ target }) => `${id}: ${target.join(' ')}`));
}

/**
 * Texts and controls that reach beyond the edge of the page or of a frame that cuts them off.
 * Content inside an area that can be scrolled, such as a program, is fine.
 */
const cutOffContent = (page: Page) =>
  page.evaluate(() => {
    const selector =
      'a, button, input, select, label, legend, summary, p, h1, h2, h3, li, dt, dd, th, td, samp';
    const edgeOf = (element: Element): DOMRect | null => {
      for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        const { overflowX } = getComputedStyle(parent);
        if (overflowX === 'auto' || overflowX === 'scroll') return null;
        if (overflowX !== 'visible') return parent.getBoundingClientRect();
      }
      return new DOMRect(0, 0, document.documentElement.clientWidth);
    };
    const tolerance = 1;
    return [...document.querySelectorAll(selector)]
      .filter((element) => {
        const box = element.getBoundingClientRect();
        const edge = edgeOf(element);
        // Texts that are meant for screen readers only are hidden with a clip path.
        const isHidden =
          element.closest('.visuallyHidden') ?? getComputedStyle(element).clipPath !== 'none';
        if (!edge || isHidden) return false;
        const overflowsItself =
          element.clientWidth > 0 && element.scrollWidth > element.clientWidth + tolerance;
        return (
          overflowsItself || box.left < edge.left - tolerance || box.right > edge.right + tolerance
        );
      })
      .map((element) => `${element.tagName} "${element.textContent.trim().slice(0, 40)}"`);
  });

test.describe('axe finds no problem', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'The rules do not depend on it.');

  for (const { locale, theme } of [
    { locale: 'en', theme: 'light' },
    { locale: 'en', theme: 'dark' },
    { locale: 'ar', theme: 'light' },
    { locale: 'ar', theme: 'dark' },
  ] as const) {
    for (const { name, pages } of PAGE_GROUPS) {
      test(`on the pages of ${name} in ${locale}, ${theme}`, async ({ page }) => {
        await withPreferences(page, { theme, motion: 'off' });
        for (const path of pages) {
          await openPage(page, `/${locale}/${path}`);
          expect.soft(await violations(page), path || 'start page').toEqual([]);
        }
      });
    }
  }

  for (const theme of ['light', 'dark'] as const) {
    test(`in states that only appear after an action, ${theme}`, async ({ page, lesson }) => {
      await withPreferences(page, { theme, motion: 'off' });
      await openPage(page, '/en');
      await lesson.press('Start too');
      expect.soft(await violations(page), 'answered prediction').toEqual([]);

      await lesson.press('Display');
      expect.soft(await violations(page), 'settings dialog').toEqual([]);
      await lesson.press('Close');

      await lesson.open('predict');
      await lesson.choose('Stay off');
      await lesson.press('Start Car A and see');
      expect.soft(await violations(page), 'revealed prediction').toEqual([]);

      await lesson.open('experiment');
      await lesson.press('Accelerate');
      expect.soft(await violations(page), 'two cars').toEqual([]);
      await lesson.press('Refuel');
      expect.soft(await violations(page), 'refused action').toEqual([]);
      await page.getByRole('tab', { name: 'Transcript' }).click();
      expect.soft(await violations(page), 'transcript').toEqual([]);
      await lesson.choose('Developer');
      await page.getByRole('tab', { name: 'Code' }).click();
      expect.soft(await violations(page), 'developer mode').toEqual([]);

      await lesson.open('transfer');
      await page.getByRole('radio', { name: 'Both phones' }).first().check();
      await page.getByRole('radio', { name: 'Phone A' }).last().check();
      expect.soft(await violations(page), 'phones').toEqual([]);

      await lesson.open('quiz');
      await page.getByRole('radio', { name: 'The library' }).check();
      await lesson.press('Check my answers', 'Check now');
      expect.soft(await violations(page), 'quiz result').toEqual([]);
    });
  }

  for (const theme of ['light', 'dark'] as const) {
    test(`in states of the bank that only appear after an action, ${theme}`, async ({
      page,
      bank,
    }) => {
      await withPreferences(page, { theme, motion: 'off' });
      await bank.open('write');
      await bank.ask('Cash box', 'Write as balance', '1000');
      expect.soft(await violations(page), 'overwritten cash box').toEqual([]);
      await bank.ask('Cash machine', 'Write as balance', '1000');
      expect.soft(await violations(page), 'refused write').toEqual([]);

      await bank.open('predict');
      await bank.choose('Refuses, and the balance stays 100');
      await bank.press('Ask for 150 and see');
      expect.soft(await violations(page), 'revealed prediction').toEqual([]);

      await bank.open('experiment');
      await bank.ask('Cash machine', 'Take out', '600');
      expect.soft(await violations(page), 'failed check').toEqual([]);
      await bank.ask('Cash box', 'Take out', '5000');
      expect.soft(await violations(page), 'cash box below zero').toEqual([]);
      await bank.ask('Cash machine', 'Pay in', '12.5');
      expect.soft(await violations(page), 'amount that cannot be read').toEqual([]);
      await bank.choose('Developer');
      expect.soft(await violations(page), 'developer mode, code').toEqual([]);
      await page.getByRole('tab', { name: 'State' }).click();
      expect.soft(await violations(page), 'developer mode, state').toEqual([]);
      await bank.choose('Real life');

      await bank.open('transfer');
      const meters = page.getByRole('group', { name: 'Buttons of the meter' });
      await meters.first().getByRole('button', { name: 'Set credit to 100' }).click();
      await bank.choose('Set credit');
      await bank.choose('Give the credit a private name');
      expect.soft(await violations(page), 'meters').toEqual([]);

      await bank.open('quiz');
      await page.getByRole('radio', { name: 'Nothing', exact: true }).check();
      await bank.press('Check my answers', 'Check now');
      expect.soft(await violations(page), 'quiz result').toEqual([]);
    });
  }

  for (const theme of ['light', 'dark'] as const) {
    test(`in states of the coffee machines that only appear after an action, ${theme}`, async ({
      page,
      coffee,
    }) => {
      await withPreferences(page, { theme, motion: 'off' });
      await coffee.open('inside');
      await coffee.seeInside.click();
      expect.soft(await violations(page), 'open housings').toEqual([]);
      await coffee.use('Bean machine', 'By hand');
      await expect(coffee.caption).toContainText('did the three steps of the bean machine');
      expect.soft(await violations(page), 'steps by hand').toEqual([]);

      await coffee.open('predict');
      await coffee.choose(
        'Stop at the first step, because the capsule machine has no step called grind',
      );
      await coffee.press('Try it on the capsule machine');
      await expect(coffee.caption).toContainText('has no step called grind');
      expect.soft(await violations(page), 'missing step').toEqual([]);

      await coffee.open('experiment');
      await coffee.use('Capsule machine', 'Brew', 4);
      await expect(coffee.caption).toContainText('because its tank is empty');
      expect.soft(await violations(page), 'empty tank').toEqual([]);
      await coffee.use('Capsule machine', 'Fill');
      await expect(coffee.caption).toContainText('was filled');
      expect.soft(await violations(page), 'filled tank').toEqual([]);
      await coffee.choose('Developer');
      expect.soft(await violations(page), 'developer mode, code').toEqual([]);
      await page.getByRole('tab', { name: 'State' }).click();
      expect.soft(await violations(page), 'developer mode, state').toEqual([]);
      await coffee.choose('Real life');

      await coffee.open('transfer');
      await page.getByRole('button', { name: 'Switch', exact: true }).first().click();
      await page.getByRole('button', { name: 'Smart bulb', exact: true }).click();
      await page.getByRole('button', { name: 'Switch', exact: true }).last().click();
      await expect(page.getByText('It breaks the promise of the switch.')).toBeVisible();
      expect.soft(await violations(page), 'light switches').toEqual([]);

      await coffee.open('quiz');
      await page.getByRole('group', { name: 'Question 1 of 7' }).getByRole('radio').first().check();
      await coffee.press('Check my answers', 'Check now');
      expect.soft(await violations(page), 'quiz result').toEqual([]);
    });
  }

  for (const theme of ['light', 'dark'] as const) {
    test(`in states of the vehicle family that only appear after an action, ${theme}`, async ({
      page,
      vehicles,
    }) => {
      await withPreferences(page, { theme, motion: 'off' });
      await vehicles.open('experiment');
      for (const object of ['The car', 'The motorcycle', 'The truck']) {
        await vehicles.use(object, 'Build');
      }
      await vehicles.use('The truck', 'Honk');
      await expect(vehicles.caption).toContainText('The truck honked: beep, then toot.');
      expect.soft(await violations(page), 'a call with super').toEqual([]);
      await vehicles.use('The car', 'Load');
      await expect(vehicles.caption).toContainText('neither writes load');
      expect.soft(await violations(page), 'no such method').toEqual([]);
      await vehicles.use('The truck', 'Load', 4);
      await expect(vehicles.caption).toContainText('The bed of the truck is full');
      expect.soft(await violations(page), 'a full bed').toEqual([]);
      await vehicles.use('The motorcycle', 'Accelerate', 4);
      await expect(vehicles.caption).toContainText('stays at its top speed');
      expect.soft(await violations(page), 'top speed').toEqual([]);
      await vehicles.choose('Developer');
      expect.soft(await violations(page), 'developer mode, code').toEqual([]);
      await page.getByRole('tab', { name: 'State' }).click();
      expect.soft(await violations(page), 'developer mode, state').toEqual([]);
      await vehicles.choose('Real life');

      await vehicles.open('predict');
      await vehicles.choose('By 30 km/h, because both run one after the other');
      await vehicles.press('Try it with the motorcycle');
      await expect(page.getByRole('region', { name: 'What happened' })).toBeVisible();
      expect.soft(await violations(page), 'prediction').toEqual([]);

      await vehicles.open('transfer');
      await page.getByRole('button', { name: '14', exact: true }).click();
      await page.getByRole('button', { name: 'Student ticket', exact: true }).click();
      await expect(page.getByText('Not here')).toBeVisible();
      expect.soft(await violations(page), 'tickets').toEqual([]);

      await vehicles.open('quiz');
      await page.getByRole('group', { name: 'Question 1 of 7' }).getByRole('radio').first().check();
      await vehicles.press('Check my answers', 'Check now');
      expect.soft(await violations(page), 'quiz result').toEqual([]);
    });

    test(`in states of the assembly laboratory that only appear after an action, ${theme}`, async ({
      page,
      assembly,
    }) => {
      await withPreferences(page, { theme, motion: 'off' });
      await assembly.open('experiment');
      await assembly.press('Build the house', 'Put the team together');
      expect.soft(await violations(page), 'a house and a team').toEqual([]);
      await assembly.press('Take the kitchen out');
      await expect(assembly.part('The plot')).toContainText('Kept by the house');
      expect.soft(await violations(page), 'a kept room').toEqual([]);
      await assembly.press('Sam leaves');
      expect.soft(await violations(page), 'a player who left').toEqual([]);
      await assembly.press('Demolish the house', 'Dissolve the team');
      await expect(assembly.part('The team')).toContainText('Still here');
      expect.soft(await violations(page), 'both wholes removed').toEqual([]);
      await assembly.choose('Developer');
      await assembly.press('house = House()', 'team = Team([mia, sam, lea])');
      expect.soft(await violations(page), 'developer mode, state').toEqual([]);
      await page.getByRole('tab', { name: 'Code' }).click();
      expect.soft(await violations(page), 'developer mode, code').toEqual([]);
      await assembly.choose('Real life');

      await assembly.open('transfer');
      await assembly.press('Recycle the novel', 'Close the library');
      expect.soft(await violations(page), 'book and library').toEqual([]);
    });

    test(`in states of the research laboratory that only appear after an action, ${theme}`, async ({
      page,
      memory,
    }) => {
      await withPreferences(page, { theme, motion: 'off' });
      await memory.open('experiment');
      await memory.through('Today', 'Add a reading');
      await expect(memory.caption).toContainText('there is no sample to work with');
      expect.soft(await violations(page), 'a refused reading').toEqual([]);
      await memory.through('Today', 'New sample', 'Add a reading');
      await memory.through('Backup', 'Same jar as Today', 'Add a reading');
      expect.soft(await violations(page), 'two labels on one jar').toEqual([]);
      await memory.through('Today', 'Measure it');
      await memory.through('Backup', 'Unhook');
      await expect(memory.caption).toContainText('The lab waits');
      expect.soft(await violations(page), 'a measurement, and a lab that waits').toEqual([]);
      await memory.through('Today', 'Finish the measurement', 'New sample');
      await memory.through('Backup', 'Unhook');
      await expect(memory.caption).toContainText('It is cleared from the shelf');
      expect.soft(await violations(page), 'a jar that nobody can find').toEqual([]);
      await memory.choose('Developer');
      await page.getByRole('tab', { name: 'Code' }).click();
      expect.soft(await violations(page), 'developer mode, code').toEqual([]);
      await page.getByRole('tab', { name: 'State' }).click();
      expect.soft(await violations(page), 'developer mode, state').toEqual([]);
      await memory.choose('Real life');

      await memory.open('transfer');
      await memory.press('Correct the spelling through the link', 'Make a copy and change it');
      expect.soft(await violations(page), 'link and copy').toEqual([]);
    });

    test(`in states of the checkout that only appear after an action, ${theme}`, async ({
      page,
      payments,
    }) => {
      await withPreferences(page, { theme, motion: 'off' });
      await payments.open('experiment');
      await payments.pay('Card', 3);
      await expect(payments.till).toContainText('Declined by the bank');
      expect.soft(await violations(page), 'a refusal').toEqual([]);
      await payments.press('Add the instant transfer');
      await expect(payments.wayTo('Instant transfer')).toContainText('New');
      expect.soft(await violations(page), 'a new way to pay').toEqual([]);
      await payments.pay('Instant transfer');
      await expect(payments.wayTo('Instant transfer')).toContainText('Did not run');
      expect.soft(await violations(page), 'an override').toEqual([]);
      await payments.choose('Developer');
      expect.soft(await violations(page), 'developer mode, code').toEqual([]);
      await page.getByRole('tab', { name: 'State' }).click();
      expect.soft(await violations(page), 'developer mode, state').toEqual([]);
      await payments.choose('Real life');

      await payments.open('predict');
      await payments.choose(
        'Works unchanged, but the money is pending like that of any bank transfer',
      );
      await payments.press('Pay with the instant transfer');
      await expect(page.getByRole('region', { name: 'What happened' })).toBeVisible();
      expect.soft(await violations(page), 'prediction').toEqual([]);

      await payments.open('transfer');
      await payments.press('Add a radio station');
      await page.getByRole('button', { name: 'Podcast', exact: true }).last().click();
      await expect(page.getByText('Did not run').first()).toBeVisible();
      expect.soft(await violations(page), 'media player').toEqual([]);

      await payments.open('quiz');
      await page.getByRole('group', { name: 'Question 1 of 7' }).getByRole('radio').first().check();
      await payments.press('Check my answers', 'Check now');
      expect.soft(await violations(page), 'quiz result').toEqual([]);
    });

    test(`in the state of three vehicles on a phone, with a table each, ${theme}`, async ({
      page,
      vehicles,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await withPreferences(page, { theme, motion: 'off' });
      await vehicles.open('experiment');
      for (const object of ['The car', 'The motorcycle', 'The truck']) {
        await vehicles.use(object, 'Build');
      }
      await vehicles.use('The truck', 'Load');
      const state = page.getByRole('region', { name: 'The vehicles at this step' });
      await expect(state.getByRole('table')).toHaveCount(3);
      expect.soft(await violations(page), 'real life').toEqual([]);
      await vehicles.choose('Developer');
      await page.getByRole('tab', { name: 'State' }).click();
      await expect(state.getByRole('table')).toHaveCount(3);
      expect.soft(await violations(page), 'developer mode').toEqual([]);
    });
  }

  test.describe('when something fails', () => {
    test.use({ expectsProblems: true });

    for (const colorScheme of ['light', 'dark'] as const) {
      test(`to load or to save, ${colorScheme}`, async ({ page, lesson }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.addInitScript(() => {
          Storage.prototype.setItem = () => {
            throw new DOMException('Full', 'QuotaExceededError');
          };
        });
        await page.route(LESSON_CHUNK, (route) => route.abort());
        await lesson.open('build');
        await expect(page.getByRole('alert')).toBeVisible();
        expect.soft(await violations(page), 'error page').toEqual([]);

        await page.unrouteAll();
        await lesson.press('Reload the page', 'Build a car');
        await expect(page.getByText(/does not let the page store anything/)).toBeVisible();
        expect.soft(await violations(page), 'lesson that is not saved').toEqual([]);
      });
    }
  });
});

test.describe('the page adapts', () => {
  test.use({ bypassCSP: true });

  // Developer mode shows code on buttons and in cards. Code is longer than the words of Real life
  // and has no spaces to break at (backlog B-50). The pages around the lessons show no code.
  const MODES = [
    { mode: 'realLife', label: 'real life', groups: PAGE_GROUPS },
    { mode: 'developer', label: 'developer', groups: LESSON_GROUPS },
  ] as const;

  for (const locale of ['en', 'ar'] as const) {
    for (const { mode, label, groups } of MODES) {
      for (const { name, pages } of groups) {
        const where = `${name}, ${locale}, ${label}`;

        test(`to 320 pixels without cutting anything off, ${where}`, async ({ page }) => {
          await page.setViewportSize({ width: 320, height: 640 });
          await withPreferences(page, { motion: 'off', mode });
          await buildTwoCars(page);
          for (const path of pages) {
            await openPage(page, `/${locale}/${path}`);
            expect.soft(await cutOffContent(page), path || 'start page').toEqual([]);
          }
        });

        test(`to text twice the usual size on a phone, ${where}`, async ({ page }) => {
          await page.setViewportSize({ width: 390, height: 844 });
          await withPreferences(page, { motion: 'off', mode });
          await buildTwoCars(page);
          for (const path of pages) {
            await openPage(page, `/${locale}/${path}`);
            await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
            expect.soft(await cutOffContent(page), path || 'start page').toEqual([]);
          }
        });

        test(`to wider text spacing and extra large text, ${where}`, async ({ page }) => {
          await page.setViewportSize({ width: 390, height: 844 });
          await withPreferences(page, { motion: 'off', textSize: 'extra-large', mode });
          await buildTwoCars(page);
          for (const path of pages) {
            await openPage(page, `/${locale}/${path}`);
            // The values of WCAG 2.2, success criterion 1.4.12.
            await page.addStyleTag({
              content: `
              * { line-height: 1.5 !important; letter-spacing: 0.12em !important;
                  word-spacing: 0.16em !important; }
              p { margin-block-end: 2em !important; }`,
            });
            expect.soft(await cutOffContent(page), path || 'start page').toEqual([]);
          }
        });
      }
    }
  }

  // The messages of the compilers of Java and C# are the longest outputs that a program shows, and
  // the other tests read the code in Python. Lesson 5.1 shows one on its code step, before any answer.
  for (const [language, name] of [
    ['java', 'Java'],
    ['csharp', 'C#'],
  ] as const) {
    for (const locale of ['en', 'ar'] as const) {
      test(`to 320 pixels with the code of every lesson in ${name}, ${locale}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await withPreferences(page, { motion: 'off', programmingLanguage: language });
        for (const { pages } of LESSON_GROUPS) {
          for (const path of pages.filter((step) => step.endsWith('/code'))) {
            await openPage(page, `/${locale}/${path}`);
            // The code of a language arrives after the page.
            await expect(page.locator('samp').first()).toBeVisible();
            expect.soft(await cutOffContent(page), path).toEqual([]);
          }
        }
      });
    }
  }

  // Content in an area that can be scrolled counts as fine above. Three objects side by side did
  // not fit on a phone (backlog B-49), so these tests measure the area of the state table itself.
  const THREE_VEHICLES = {
    en: {
      names: ['The car', 'The motorcycle', 'The truck'],
      build: 'Build',
      state: 'The vehicles at this step',
    },
    ar: {
      names: ['السيارة', 'الدرّاجة النارية', 'الشاحنة'],
      build: 'ابنِ',
      state: 'المركبات في هذه الخطوة',
    },
  } as const;

  /** How many pixels of the state table would have to be scrolled into view. */
  const hiddenWidthOf = (state: Locator) =>
    state.evaluate((area) => area.scrollWidth - area.clientWidth);

  for (const locale of ['en', 'ar'] as const) {
    const { names, build, state } = THREE_VEHICLES[locale];
    for (const { width, textSize, label } of [
      { width: 320, textSize: 'normal', label: '320 pixels' },
      { width: 390, textSize: 'extra-large', label: 'extra large text on a phone' },
    ] as const) {
      test(`to ${label} with three vehicles, without scrolling their state, ${locale}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 640 });
        await withPreferences(page, { motion: 'off', textSize });
        const vehicles = new VehicleDriver(page, locale);
        await vehicles.open('experiment', locale);
        for (const name of names) await vehicles.use(name, build);
        const area = page.getByRole('region', { name: state, exact: true });
        for (const name of names) {
          await expect(area.getByRole('table', { name, exact: true })).toBeVisible();
        }
        expect(await hiddenWidthOf(area)).toBeLessThanOrEqual(1);
        expect.soft(await cutOffContent(page)).toEqual([]);
      });
    }
  }

  const FIVE_WAYS = {
    en: {
      names: ['The card', 'Cash', 'The phone wallet', 'The bank transfer', 'The instant transfer'],
      add: 'Add the instant transfer',
      state: 'The ways to pay at this step',
    },
    ar: {
      names: ['البطاقة', 'النقود', 'محفظة الهاتف', 'التحويل البنكي', 'التحويل الفوري'],
      add: 'أضف التحويل الفوري',
      state: 'وسائل الدفع في هذه الخطوة',
    },
  } as const;

  for (const locale of ['en', 'ar'] as const) {
    const { names, add, state } = FIVE_WAYS[locale];
    for (const { width, textSize, label } of [
      { width: 320, textSize: 'normal', label: '320 pixels' },
      { width: 390, textSize: 'extra-large', label: 'extra large text on a phone' },
    ] as const) {
      test(`to ${label} with five ways to pay, without scrolling their state, ${locale}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 640 });
        await withPreferences(page, { motion: 'off', textSize });
        const payments = new PaymentDriver(page, locale);
        await payments.open('experiment', locale);
        await payments.press(add);
        const area = page.getByRole('region', { name: state, exact: true });
        for (const name of names) {
          await expect(area.getByRole('table', { name, exact: true })).toBeVisible();
        }
        expect(await hiddenWidthOf(area)).toBeLessThanOrEqual(1);
        expect.soft(await cutOffContent(page)).toEqual([]);
      });
    }
  }

  // A measurement adds a board, and two jars hold readings: the fullest the laboratory gets. The
  // buttons of each label come in the same order: new, same jar, unhook, reading, measure.
  const LABELS = {
    en: { realLife: ['Today', 'Backup'], developer: ['today', 'backup'] },
    ar: { realLife: ['اليوم', 'احتياط'], developer: ['today', 'backup'] },
  } as const;

  for (const locale of ['en', 'ar'] as const) {
    for (const mode of ['realLife', 'developer'] as const) {
      for (const { width, textSize, label } of [
        { width: 320, textSize: 'normal', label: '320 pixels' },
        { width: 390, textSize: 'extra-large', label: 'extra large text on a phone' },
      ] as const) {
        test(`to ${label} with a measurement and two jars, ${locale}, ${mode}`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 640 });
          await withPreferences(page, {
            motion: 'off',
            textSize,
            mode,
            programmingLanguage: 'typescript',
          });
          const memory = new MemoryDriver(page, locale);
          await memory.open('experiment', locale);
          const press = (name: 0 | 1, button: number) =>
            memory.workshop
              .getByRole('group', { name: LABELS[locale][mode][name], exact: true })
              .getByRole('button')
              .nth(button)
              .click();
          for (const [name, button] of [
            [0, 0],
            [1, 1],
            [0, 3],
            [1, 3],
            [0, 0],
            [0, 4],
          ] as const) {
            await press(name, button);
          }
          await expect(memory.caption).toContainText('7');
          expect.soft(await cutOffContent(page)).toEqual([]);
        });
      }
    }
  }

  test('to 320 pixels with four cars, each with a state table of its own', async ({
    page,
    lesson,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await lesson.open('build');
    for (let cars = 0; cars < 4; cars++) await lesson.press('Build a car');
    const area = page.getByRole('region', { name: 'State of every car at this step' });
    await expect(area.getByRole('table')).toHaveCount(4);
    await expect(area.getByRole('table', { name: 'Car D', exact: true })).toBeVisible();
    expect(await hiddenWidthOf(area)).toBeLessThanOrEqual(1);
    // Nothing has to be scrolled, so the area is no stop for the keyboard.
    await expect(area).not.toHaveAttribute('tabindex');
  });
});

test('changes are announced without moving the focus', async ({ page, lesson }) => {
  await withPreferences(page, { motion: 'off' });
  await lesson.open('experiment');
  await lesson.press('Build a car', 'Build a car');
  await page.getByRole('button', { name: 'Start engine' }).press('Enter');
  await expect(lesson.caption).toHaveText('The engine of Car A started. Car B did not change.');
  await expect(page.getByRole('button', { name: 'Start engine' })).toBeFocused();
});
