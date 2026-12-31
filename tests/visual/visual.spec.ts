import type { Locator, Page } from '@playwright/test';
import {
  BankDriver,
  changeOneCar,
  CoffeeDriver,
  expect,
  LESSON,
  LESSON_CHUNK,
  openPage,
  PaymentDriver,
  AssemblyDriver,
  MemoryDriver,
  test,
  VehicleDriver,
  withPreferences,
} from '../support/app.ts';

const WIDTHS = { phone: 390, tablet: 768, desktop: 1440 } as const;
type Size = keyof typeof WIDTHS;

const setSize = (page: Page, size: Size) =>
  page.setViewportSize({ width: WIDTHS[size], height: size === 'desktop' ? 900 : 844 });

test.describe('pages', () => {
  for (const size of ['phone', 'tablet', 'desktop'] as const) {
    test(`in a ${size} window`, async ({ page }) => {
      await setSize(page, size);
      await withPreferences(page, { theme: 'light', motion: 'off' });
      await openPage(page, '/en');
      await expect(page).toHaveScreenshot(`start-${size}.png`, { fullPage: true });
      await openPage(page, '/en/roadmap');
      await expect(page).toHaveScreenshot(`roadmap-${size}.png`, { fullPage: true });
      await openPage(page, `/en/${LESSON}/blueprint`);
      await expect(page).toHaveScreenshot(`blueprint-${size}.png`, { fullPage: true });
      await changeOneCar(page);
      await expect(page).toHaveScreenshot(`changed-state-${size}.png`, { fullPage: true });
    });
  }

  for (const size of ['phone', 'desktop'] as const) {
    test(`in dark Arabic in a ${size} window`, async ({ page }) => {
      await setSize(page, size);
      await withPreferences(page, { theme: 'dark', motion: 'off' });
      await openPage(page, '/ar');
      await expect(page).toHaveScreenshot(`start-ar-dark-${size}.png`, { fullPage: true });
      await changeOneCar(page, 'ar');
      await expect(page).toHaveScreenshot(`changed-state-ar-dark-${size}.png`, { fullPage: true });
      await openPage(page, `/ar/${LESSON}/concepts`);
      await expect(page).toHaveScreenshot(`concepts-ar-dark-${size}.png`, { fullPage: true });
    });
  }

  // The cash box below zero, then a request that the cash machine refuses at its second check.
  for (const size of ['phone', 'tablet', 'desktop'] as const) {
    test(`the bank in a ${size} window`, async ({ page, bank }) => {
      await setSize(page, size);
      await withPreferences(page, { theme: 'light', motion: 'off' });
      await bank.open('experiment');
      await bank.ask('Cash box', 'Take out', '1200');
      await bank.ask('Cash machine', 'Take out', '600');
      await expect(page).toHaveScreenshot(`bank-${size}.png`, { fullPage: true });
    });
  }

  for (const size of ['phone', 'desktop'] as const) {
    test(`the bank in dark Arabic in a ${size} window`, async ({ page }) => {
      const bank = new BankDriver(page, 'ar');
      await setSize(page, size);
      await withPreferences(page, { theme: 'dark', motion: 'off' });
      await bank.open('experiment', 'ar');
      await bank.ask('صندوق النقود', 'اسحب', '1200');
      await bank.ask('الصرّاف الآلي', 'اسحب', '600');
      await expect(page).toHaveScreenshot(`bank-ar-dark-${size}.png`, { fullPage: true });
    });
  }

  // Behind open housings: a coffee from the bean machine, then the steps of the bean machine
  // tried on the capsule machine, which stops at the first one.
  for (const size of ['phone', 'tablet', 'desktop'] as const) {
    test(`the coffee machines in a ${size} window`, async ({ page, coffee }) => {
      await setSize(page, size);
      await withPreferences(page, { theme: 'light', motion: 'off' });
      await coffee.open('experiment');
      await coffee.seeInside.click();
      await coffee.use('Bean machine', 'Brew');
      await coffee.use('Capsule machine', 'By hand');
      await expect(page).toHaveScreenshot(`coffee-${size}.png`, { fullPage: true });
    });
  }

  // A bean machine that is asked once more than its tank allows.
  for (const size of ['phone', 'desktop'] as const) {
    test(`the coffee machines in dark Arabic in a ${size} window`, async ({ page }) => {
      const coffee = new CoffeeDriver(page, 'ar');
      await setSize(page, size);
      await withPreferences(page, { theme: 'dark', motion: 'off' });
      await coffee.open('experiment', 'ar');
      await coffee.seeInside.click();
      await coffee.use('آلة الحبوب', 'حضّر', 4);
      await expect(page).toHaveScreenshot(`coffee-ar-dark-${size}.png`, { fullPage: true });
    });
  }

  // The whole family is built, the truck carries a crate, and its horn calls the one of Vehicle.
  for (const size of ['phone', 'tablet', 'desktop'] as const) {
    test(`the vehicle family in a ${size} window`, async ({ page, vehicles }) => {
      await setSize(page, size);
      await withPreferences(page, { theme: 'light', motion: 'off' });
      await vehicles.open('experiment');
      for (const object of ['The car', 'The motorcycle', 'The truck']) {
        await vehicles.use(object, 'Build');
      }
      await vehicles.use('The car', 'Accelerate');
      await vehicles.use('The truck', 'Load');
      await vehicles.use('The truck', 'Honk');
      await expect(page).toHaveScreenshot(`vehicles-${size}.png`, { fullPage: true });
    });
  }

  // A call that no class answers: the car asked to load a crate.
  for (const size of ['phone', 'desktop'] as const) {
    test(`the vehicle family in dark Arabic in a ${size} window`, async ({ page }) => {
      const vehicles = new VehicleDriver(page, 'ar');
      await setSize(page, size);
      await withPreferences(page, { theme: 'dark', motion: 'off' });
      await vehicles.open('experiment', 'ar');
      await vehicles.use('السيارة', 'ابنِ');
      await vehicles.use('الشاحنة', 'ابنِ');
      await vehicles.use('السيارة', 'حمِّل');
      await expect(page).toHaveScreenshot(`vehicles-ar-dark-${size}.png`, { fullPage: true });
    });
  }

  // Three vehicles do not fit side by side on a small phone, so each one gets a table of its own.
  // In Arabic their columns still fit 390 pixels.
  test('the state of three vehicles in dark Arabic on a small phone', async ({ page }) => {
    const vehicles = new VehicleDriver(page, 'ar');
    await page.setViewportSize({ width: 320, height: 640 });
    await withPreferences(page, { theme: 'dark', motion: 'off' });
    await vehicles.open('experiment', 'ar');
    for (const object of ['السيارة', 'الدرّاجة النارية', 'الشاحنة']) {
      await vehicles.use(object, 'ابنِ');
    }
    await vehicles.use('الشاحنة', 'حمِّل');
    const state = page.getByRole('region', { name: 'المركبات في هذه الخطوة', exact: true });
    await expect(state.getByRole('table')).toHaveCount(3);
    await expect(state).toHaveScreenshot('vehicles-state-ar-dark-320.png');
  });

  // The card has paid, and the instant transfer was added and paid in its own way.
  for (const size of ['phone', 'tablet', 'desktop'] as const) {
    test(`the checkout in a ${size} window`, async ({ page, payments }) => {
      await setSize(page, size);
      await withPreferences(page, { theme: 'light', motion: 'off' });
      await payments.open('experiment');
      await payments.pay('Card');
      await payments.press('Add the instant transfer');
      await payments.pay('Instant transfer');
      await expect(payments.till).toContainText('Arrived at once');
      await expect(page).toHaveScreenshot(`payments-${size}.png`, { fullPage: true });
    });
  }

  // A way to pay that says no: cash is short on its second turn.
  for (const size of ['phone', 'desktop'] as const) {
    test(`the checkout in dark Arabic in a ${size} window`, async ({ page }) => {
      const payments = new PaymentDriver(page, 'ar');
      await setSize(page, size);
      await withPreferences(page, { theme: 'dark', motion: 'off' });
      await payments.open('refusal', 'ar');
      await payments.pay('نقود', 2);
      await expect(payments.till).toContainText('النقود لا تكفي');
      await expect(page).toHaveScreenshot(`payments-ar-dark-${size}.png`, { fullPage: true });
    });
  }

  // Five ways to pay get a table each on a small phone, as the vehicles do.
  // The house kept its kitchen, and Sam left the team, who is still on the bench.
  for (const size of ['phone', 'desktop'] as const) {
    test(`the assembly laboratory in a ${size} window`, async ({ page, assembly }) => {
      await setSize(page, size);
      await withPreferences(page, { theme: 'light', motion: 'off' });
      await assembly.open('experiment');
      await assembly.press(
        'Build the house',
        'Put the team together',
        'Take the kitchen out',
        'Sam leaves',
      );
      await expect(page).toHaveScreenshot(`assembly-${size}.png`, { fullPage: true });
    });
  }

  test('the assembly laboratory in dark Arabic on a phone', async ({ page }) => {
    const assembly = new AssemblyDriver(page, 'ar');
    await setSize(page, 'phone');
    await withPreferences(page, { theme: 'dark', motion: 'off' });
    await assembly.open('remove', 'ar');
    await assembly.press('ابنِ البيت', 'كوّن الفريق', 'اهدم البيت', 'حُلَّ الفريق');
    await expect(page).toHaveScreenshot('assembly-ar-dark-phone.png', { fullPage: true });
  });

  // Two labels on one jar with two readings, Today on a new jar, and a measurement on top of the lab.
  for (const size of ['phone', 'desktop'] as const) {
    test(`the research laboratory in a ${size} window`, async ({ page, memory }) => {
      await setSize(page, size);
      await withPreferences(page, { theme: 'light', motion: 'off' });
      await memory.open('experiment');
      await memory.through('Today', 'New sample');
      await memory.through('Backup', 'Same jar as Today', 'Add a reading');
      await memory.through('Today', 'New sample', 'Measure it');
      await expect(memory.part('Board of the measurement')).toBeVisible();
      await expect(page).toHaveScreenshot(`memory-${size}.png`, { fullPage: true });
    });
  }

  // From right to left, the arrows run along the left side of the stacked boards and jars.
  test('the research laboratory in dark Arabic on a phone', async ({ page }) => {
    const memory = new MemoryDriver(page, 'ar');
    await setSize(page, 'phone');
    await withPreferences(page, { theme: 'dark', motion: 'off' });
    await memory.open('move', 'ar');
    await memory.through('اليوم', 'عيّنة جديدة');
    await memory.through('احتياط', 'إلى قارورة اليوم', 'أضف قراءة');
    await memory.through('اليوم', 'عيّنة جديدة');
    await expect(memory.part('القارورة 2')).toBeVisible();
    await expect(page).toHaveScreenshot('memory-ar-dark-phone.png', { fullPage: true });
  });

  test('the state of five ways to pay in dark Arabic on a small phone', async ({ page }) => {
    const payments = new PaymentDriver(page, 'ar');
    await page.setViewportSize({ width: 320, height: 640 });
    await withPreferences(page, { theme: 'dark', motion: 'off' });
    await payments.open('experiment', 'ar');
    await payments.press('أضف التحويل الفوري');
    await payments.pay('تحويل فوري');
    const state = page.getByRole('region', { name: 'وسائل الدفع في هذه الخطوة', exact: true });
    await expect(state.getByRole('table')).toHaveCount(5);
    await expect(state).toHaveScreenshot('payments-state-ar-dark-320.png');
  });
});

test.describe('states', () => {
  // Tall enough to show the whole workshop, which otherwise scrolls inside its column.
  test.use({ viewport: { width: 1360, height: 1180 } });

  test('a refused action', async ({ page, lesson }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await changeOneCar(page);
    await lesson.press('Refuel');
    await expect(lesson.workshop).toHaveScreenshot('refused.png');
  });

  test('speed without movement', async ({ page, lesson }) => {
    await withPreferences(page, { theme: 'light', motion: 'reduced' });
    await changeOneCar(page);
    await expect(lesson.workshop).toHaveScreenshot('reduced-motion.png');
  });

  test('developer mode with the program so far', async ({ page, lesson }) => {
    await withPreferences(page, { theme: 'dark', motion: 'off' });
    await changeOneCar(page);
    await lesson.choose('Developer');
    await page.getByRole('tab', { name: 'Code' }).click();
    await expect(lesson.workshop).toHaveScreenshot('developer.png');
  });

  test('the code and its highlighted part', async ({ page, lesson }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await lesson.open('code');
    await lesson.press('Accelerate');
    await expect(page).toHaveScreenshot('code.png', { fullPage: true });
  });

  test('the class in JavaScript', async ({ page, lesson }) => {
    await withPreferences(page, {
      theme: 'light',
      motion: 'off',
      programmingLanguage: 'javascript',
    });
    await lesson.open('code');
    await lesson.press('Accelerate');
    await expect(page.getByRole('region', { name: 'The class: car.js' })).toHaveScreenshot(
      'code-javascript.png',
    );
  });

  // Java declares the type of every field and method, and writes the class in a file named after it.
  test('the class in Java', async ({ page, lesson }) => {
    await withPreferences(page, {
      theme: 'light',
      motion: 'off',
      programmingLanguage: 'java',
    });
    await lesson.open('code');
    await lesson.press('Accelerate');
    await expect(page.getByRole('region', { name: 'The class: Car.java' })).toHaveScreenshot(
      'code-java.png',
    );
  });

  // C# writes its methods and properties with a capital letter, and the class in the folder of its
  // namespace.
  test('the class in C#', async ({ page, lesson }) => {
    await withPreferences(page, {
      theme: 'light',
      motion: 'off',
      programmingLanguage: 'csharp',
    });
    await lesson.open('code');
    await lesson.press('Accelerate');
    await expect(page.getByRole('region', { name: 'The class: Car.cs' })).toHaveScreenshot(
      'code-csharp.png',
    );
  });

  test.describe('when the code of a language does not arrive', () => {
    // Chromium reports the failed download in the console.
    test.use({ expectsProblems: true });

    test('the note under the list', async ({ page, lesson }) => {
      await withPreferences(page, { theme: 'light', motion: 'off' });
      await page.route('**/assets/*.js', async (route) => {
        const response = await route.fetch();
        const isTypeScriptCar = (await response.text()).includes('static readonly maxSpeed = 60;');
        await (isTypeScriptCar ? route.abort() : route.fulfill({ response }));
      });
      await lesson.open('code');
      await lesson.chooseLanguage('TypeScript');
      const note = page.getByText(
        'The code in TypeScript could not be loaded. The lesson still shows Python.',
      );
      await expect(note.first()).toBeVisible();
      const list = await page.getByRole('combobox', { name: 'Programming language' }).boundingBox();
      const box = await note.first().locator('..').boundingBox();
      if (!list || !box) throw new Error('The list or the note has no place on the page');
      const [left, top] = [Math.min(list.x, box.x) - 8, list.y - 8];
      const clip = {
        x: left,
        y: top,
        width: Math.max(list.x + list.width, box.x + box.width) + 8 - left,
        height: box.y + box.height + 8 - top,
      };
      await expect(page).toHaveScreenshot('code-not-arrived.png', { clip });
    });
  });

  test('quiz feedback', async ({ page, lesson }) => {
    await setSize(page, 'phone');
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await lesson.open('quiz');
    await lesson.choose('The card design');
    await lesson.choose('Yes, nothing distinguishes them');
    await lesson.press('Check my answers', 'Check now');
    await expect(page).toHaveScreenshot('quiz-feedback.png', { fullPage: true });
  });

  test('the focus indicators', async ({ page }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await changeOneCar(page);
    const picture = async (target: Locator, name: string, frame = target) => {
      // The ring appears only after a key press, as for a keyboard user.
      await page.keyboard.press('Shift');
      await target.focus();
      await expect(frame).toHaveScreenshot(`focus-${name}.png`);
    };
    const actions = page.getByRole('group', { name: 'Actions for Car A' });
    await picture(actions.getByRole('button', { name: 'Brake' }), 'button', actions);
    await picture(actions.getByRole('button', { name: 'Paint green' }), 'paint', actions);
    const cars = page.getByRole('radiogroup', { name: 'Choose the car to work on' });
    await picture(page.getByRole('radio', { name: 'Car A' }), 'car', cars);
    const modes = page.getByRole('group', { name: 'Explanation' });
    await picture(page.getByRole('radio', { name: 'Real life' }), 'mode', modes);
  });

  test('a balance that cannot be written, in developer mode', async ({ page, bank }) => {
    // The program and the class make the bank taller than the workshop.
    await page.setViewportSize({ width: 1360, height: 1700 });
    await withPreferences(page, { theme: 'dark', motion: 'off', mode: 'developer' });
    await bank.open('experiment');
    await bank.ask('Cash box', 'box.withdraw(1200)', '1200');
    await bank.ask('Cash machine', 'account.balance = 75', '75');
    await expect(bank.workshop).toHaveScreenshot('bank-developer.png');
  });

  test('a meter that breaks its rule, and one that is repaired', async ({ page, bank }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await bank.open('transfer');
    const meters = page.getByRole('group', { name: 'Buttons of the meter' });
    await meters.first().getByRole('button', { name: 'Set credit to 100' }).click();
    await bank.choose('Set credit');
    await bank.choose('Remove set credit, so that only top up and use change the credit');
    await meters.last().getByRole('button', { name: 'Use 5' }).click();
    await expect(page).toHaveScreenshot('meter.png', { fullPage: true });
  });

  // The end state of the bean machine after "By hand" (storyboard 11). The pictures of the pages
  // show the capsule machine after it.
  test('the steps of the bean machine called from outside, in developer mode', async ({
    page,
    coffee,
  }) => {
    // The program and the class make the machines taller than the workshop.
    await page.setViewportSize({ width: 1360, height: 1700 });
    await withPreferences(page, { theme: 'dark', motion: 'off', mode: 'developer' });
    await coffee.open('experiment');
    await coffee.seeInside.click();
    await coffee.use('Capsule machine', 'capsules.brew()');
    await coffee.use('Bean machine', 'By hand');
    // The caption grows, which would leave the pointer resting on another button.
    await page.mouse.move(0, 0);
    await expect(coffee.workshop).toHaveScreenshot('coffee-developer.png');
  });

  test('a bulb that keeps the promise of the switch, and one that breaks it', async ({
    page,
    coffee,
  }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await coffee.open('transfer');
    const switches = page.getByRole('button', { name: 'Switch', exact: true });
    await page.getByRole('button', { name: 'LED bulb', exact: true }).first().click();
    await switches.first().click();
    await page.getByRole('button', { name: 'Smart bulb', exact: true }).click();
    await switches.last().click();
    await expect(page).toHaveScreenshot('switch.png', { fullPage: true });
  });

  // The own accelerate of the motorcycle runs, and the one of Vehicle is crossed out.
  test('the vehicle family in developer mode', async ({ page, vehicles }) => {
    // The blueprints in code make the family taller than the workshop.
    await page.setViewportSize({ width: 1360, height: 2200 });
    await withPreferences(page, { theme: 'dark', motion: 'off', mode: 'developer' });
    await vehicles.open('experiment');
    await vehicles.use('The motorcycle', 'Motorcycle()');
    await vehicles.use('The truck', 'Truck()');
    await vehicles.use('The motorcycle', 'motorcycle.accelerate()');
    await page.mouse.move(0, 0);
    await expect(vehicles.workshop).toHaveScreenshot('vehicles-developer.png');
  });

  // The own pay of the instant transfer runs, and the one of the bank transfer is crossed out.
  test('the checkout in developer mode', async ({ page, payments }) => {
    // The code panel, open first in this mode, makes the workshop taller than the window.
    await page.setViewportSize({ width: 1360, height: 2200 });
    await withPreferences(page, {
      theme: 'dark',
      motion: 'off',
      mode: 'developer',
      programmingLanguage: 'typescript',
    });
    await payments.open('experiment');
    await payments.press('new InstantTransfer(60)', 'checkout(instant, 18)');
    await page.mouse.move(0, 0);
    await expect(payments.workshop).toHaveScreenshot('payments-developer.png');
  });

  test('a radio station in the playlist, and a podcast that plays its own way', async ({
    page,
    payments,
  }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await payments.open('transfer');
    await payments.press('Add a radio station');
    await page.getByRole('button', { name: 'Podcast', exact: true }).last().click();
    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot('player.png', { fullPage: true });
  });

  test('the assembly laboratory in developer mode', async ({ page, assembly }) => {
    await page.setViewportSize({ width: 1360, height: 2200 });
    await withPreferences(page, {
      theme: 'dark',
      motion: 'off',
      mode: 'developer',
      programmingLanguage: 'typescript',
    });
    await assembly.open('experiment');
    await assembly.press(
      'house = new House()',
      'team = new Team([mia, sam, lea])',
      'team.remove(sam)',
    );
    await page.mouse.move(0, 0);
    await expect(assembly.workshop).toHaveScreenshot('assembly-developer.png');
  });

  test('the research laboratory in developer mode', async ({ page, memory }) => {
    await page.setViewportSize({ width: 1360, height: 2200 });
    await withPreferences(page, {
      theme: 'dark',
      motion: 'off',
      mode: 'developer',
      programmingLanguage: 'typescript',
    });
    await memory.open('experiment');
    await memory.through('today', 'today = new Sample()', 'today.add(12)');
    await memory.through('backup', 'backup = today');
    await memory.through('today', 'today = new Sample()', 'measure(today)');
    await expect(memory.part('Frame of measure')).toBeVisible();
    await page.mouse.move(0, 0);
    await expect(memory.workshop).toHaveScreenshot('memory-developer.png');
  });

  // The refusal changes no state, only how the label looks: its color and its border are the change.
  test('a label that points to no jar is asked for a reading', async ({ page, memory }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await memory.open('experiment');
    await memory.through('Backup', 'Add a reading');
    await expect(memory.caption).toContainText('there is no sample to work with');
    await expect(memory.stage).toHaveScreenshot('refused-reading.png');
  });

  test('a corrected document and a changed copy', async ({ page, memory }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await memory.open('transfer');
    await memory.press('Correct the spelling through the link', 'Make a copy and change it');
    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot('documents.png', { fullPage: true });
  });

  test('a recycled book and a closed library', async ({ page, assembly }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await assembly.open('transfer');
    await assembly.press('Recycle the novel', 'Close the library');
    await expect(page).toHaveScreenshot('library.png', { fullPage: true });
  });

  // The refusal changes no state, only how the kitchen looks: its color and its mark are the change.
  test('the house keeps its kitchen', async ({ page, assembly }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await assembly.open('experiment');
    await assembly.press('Build the house', 'Put the team together', 'Take the kitchen out');
    await expect(assembly.part('The plot')).toContainText('Kept by the house');
    await expect(assembly.stage).toHaveScreenshot('kept-kitchen.png');
  });

  test('a new fare in Ticket, and a call that climbs two levels', async ({ page, vehicles }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await vehicles.open('transfer');
    await page.getByRole('button', { name: '14', exact: true }).click();
    await page.getByRole('button', { name: 'Student ticket', exact: true }).click();
    await expect(page).toHaveScreenshot('tickets.png', { fullPage: true });
  });

  test('the display settings', async ({ page, lesson }) => {
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await openPage(page, '/en/roadmap');
    await lesson.press('Display');
    await expect(page.getByRole('dialog')).toHaveScreenshot('settings.png');
  });
});

test.describe('loading', () => {
  test.beforeEach(({ page }) => withPreferences(page, { theme: 'light', motion: 'off' }));

  test('the first page', async ({ page }) => {
    await page.route('**/*.js', () => undefined);
    await page.goto('/en', { waitUntil: 'commit' });
    await expect(page.locator('#splash')).toHaveCSS('opacity', '1');
    await expect(page).toHaveScreenshot('loading-first.png');
  });

  test('the next page', async ({ page }) => {
    await setSize(page, 'phone');
    await openPage(page, '/en/roadmap');
    await page.route(LESSON_CHUNK, () => undefined);
    await page.getByRole('link', { name: 'Learn', exact: true }).click();
    await expect(page.getByText('Loading the page…')).toBeVisible();
    await expect(page).toHaveScreenshot('loading-next.png');
  });
});

test.describe('failure', () => {
  test.use({ expectsProblems: true });

  test('a page that cannot be loaded', async ({ page }) => {
    await page.route(LESSON_CHUNK, (route) => route.abort());
    await withPreferences(page, { theme: 'light', motion: 'off' });
    await page.goto(`/en/${LESSON}/build`);
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveScreenshot('page-error.png');
  });
});

/** Stops every animation at one moment, so that each run draws exactly the same frame. */
const freezeAt = (page: Page, milliseconds: number) =>
  page.evaluate((time) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = time;
    }
  }, milliseconds);

test.describe('storyboard', () => {
  test.beforeEach(({ page }) => withPreferences(page, { theme: 'light', motion: 'full' }));

  test('the blueprint is drawn', async ({ page, lesson }) => {
    await lesson.open('blueprint');
    const drawing = page.getByRole('img', { name: /^Line drawing of a car/ });
    for (const time of [400, 1000, 1700, 2500, 3000]) {
      await freezeAt(page, time);
      await expect(drawing).toHaveScreenshot(`blueprint-${time}ms.png`, { animations: 'allow' });
    }
  });

  test('a car is assembled', async ({ page, lesson }) => {
    await lesson.open('build');
    await lesson.press('Build a car');
    const car = page.getByRole('img', { name: /^Red car seen from the side/ });
    for (const time of [300, 600, 900, 1100, 1400]) {
      await freezeAt(page, time);
      await expect(car).toHaveScreenshot(`assembly-${time}ms.png`, { animations: 'allow' });
    }
  });

  test('the cash machine checks a request and refuses it', async ({ page, bank }) => {
    await bank.open('experiment');
    await bank.ask('Cash machine', 'Take out', '600');
    const machine = bank.workshop
      .getByRole('group', { name: 'Cash machine', exact: true })
      .filter({ hasNot: page.getByRole('button') });
    // The slip is drawn with the step, so every animation of the step exists from here on.
    await expect(machine.getByText('Take out 600')).toBeVisible();
    for (const time of [300, 700, 1100, 1500, 2000]) {
      await freezeAt(page, time);
      await expect(machine).toHaveScreenshot(`cash-machine-${time}ms.png`, { animations: 'allow' });
    }
  });

  test('the bean machine brews a coffee behind its open housing', async ({ page, coffee }) => {
    await coffee.open('machines');
    await coffee.seeInside.click();
    await coffee.use('Bean machine', 'Brew');
    const machine = coffee.pictureOf('Bean machine');
    // The screen is drawn with the step, so every animation of the step exists from here on.
    await expect(machine.getByText('Your coffee')).toBeAttached();
    for (const time of [200, 700, 1000, 1500, 2000]) {
      await freezeAt(page, time);
      await expect(machine).toHaveScreenshot(`coffee-machine-${time}ms.png`, {
        animations: 'allow',
      });
    }
  });

  // Storyboard 13: the constructor of Truck starts, hands over to Vehicle, and then adds the bed.
  test('the truck is built in two parts', async ({ page, vehicles }) => {
    await page.setViewportSize({ width: 1360, height: 1400 });
    await vehicles.open('family');
    await vehicles.use('The truck', 'Build');
    const family = vehicles.blueprintOf('Vehicle').locator('xpath=..');
    // The readings are drawn with the step, so every animation of the step exists from here on.
    await expect(vehicles.bayOf('The truck').getByText('Crates: 0 of 3')).toBeAttached();
    for (const time of [200, 500, 800, 1100, 1400]) {
      await freezeAt(page, time);
      await expect(family).toHaveScreenshot(`truck-built-${time}ms.png`, { animations: 'allow' });
    }
  });

  // Storyboard 14: the call of the car looks in Car, climbs to Vehicle, and the car honks.
  test('a call climbs from Car to Vehicle', async ({ page, vehicles }) => {
    await page.setViewportSize({ width: 1360, height: 1400 });
    await vehicles.open('shared');
    await vehicles.use('The car', 'Build');
    await vehicles.use('The car', 'Honk');
    const family = vehicles.blueprintOf('Vehicle').locator('xpath=..');
    await expect(vehicles.bayOf('The car').getByRole('listitem')).toBeAttached();
    for (const time of [200, 500, 800, 1100, 1500]) {
      await freezeAt(page, time);
      await expect(family).toHaveScreenshot(`car-honk-${time}ms.png`, { animations: 'allow' });
    }
  });

  // Storyboard 18: the checkout asks, the instant transfer runs its own pay, the money arrives, and
  // the receipt prints. The pay of the bank transfer is crossed out.
  test('the instant transfer pays in its own way', async ({ page, payments }) => {
    await payments.open('experiment');
    await payments.press('Add the instant transfer');
    await payments.pay('Instant transfer');
    const stage = payments.till.locator('xpath=..');
    // The receipt is drawn with the step, so every animation of the step exists from here on.
    await expect(payments.till.getByText('Arrived at once')).toBeAttached();
    for (const time of [150, 450, 750, 1050, 1500]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`instant-pays-${time}ms.png`, { animations: 'allow' });
    }
  });
  test('the house is demolished, and its rooms go with it', async ({ page, assembly }) => {
    await assembly.open('remove');
    await assembly.press('Build the house', 'Put the team together', 'Demolish the house');
    const { stage } = assembly;
    await expect(stage.getByText('Nothing reaches it')).toBeAttached();
    for (const time of [150, 450, 750, 1200]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`demolish-${time}ms.png`, { animations: 'allow' });
    }
  });

  test('the team is dissolved, and the players stay', async ({ page, assembly }) => {
    await assembly.open('remove');
    await assembly.press('Put the team together', 'Dissolve the team');
    const { stage } = assembly;
    await expect(stage.getByText('Still here').first()).toBeAttached();
    for (const time of [150, 450, 1200]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`dissolve-${time}ms.png`, { animations: 'allow' });
    }
  });
});

// Storyboards 25 to 27 of the research laboratory. Each picture shows the stage with its arrows.
test.describe('storyboard of the research laboratory', () => {
  test.beforeEach(({ page }) => withPreferences(page, { theme: 'light', motion: 'full' }));
  // Storyboard 26: the new jar arrives, then the arrow of Today is drawn, and the old jar, which no
  // label reaches any more, turns dashed and fades.
  test('a label moves to a new jar, and the jar that nobody can find goes', async ({
    page,
    memory,
  }) => {
    await memory.open('move');
    await memory.through('Today', 'New sample');
    await expect(memory.part('Jar 1')).toBeVisible();
    await memory.through('Today', 'New sample');
    const { stage } = memory;
    await expect(stage.getByText('No label points here')).toBeAttached();
    for (const time of [150, 450, 750, 1200]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`memory-move-${time}ms.png`, { animations: 'allow' });
    }
  });

  // Storyboard 25: the reading arrives in the jar, then both labels that point to it light up.
  test('a reading added through one label shows through both', async ({ page, memory }) => {
    await memory.open('labels');
    await memory.through('Today', 'New sample');
    await memory.through('Backup', 'Same jar as Today');
    await expect(memory.part('Jar 1')).toBeVisible();
    await memory.through('Today', 'Add a reading');
    const { stage } = memory;
    await expect(memory.part('Jar 1').getByRole('listitem')).toHaveText(['12']);
    for (const time of [300, 600]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`memory-reading-${time}ms.png`, {
        animations: 'allow',
      });
    }
  });

  // Storyboard 27: the board of the measurement is laid on top, the arrow of its label is drawn,
  // and then the reading arrives. On return, the board turns dashed and fades.
  test('a measurement lays a board on top, and the board goes when it returns', async ({
    page,
    memory,
  }) => {
    await memory.open('experiment');
    await memory.through('Today', 'New sample');
    await expect(memory.part('Jar 1')).toBeVisible();
    await memory.through('Today', 'Measure it');
    const { stage } = memory;
    await expect(memory.part('Board of the measurement')).toBeAttached();
    for (const time of [150, 450, 750]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`measure-${time}ms.png`, { animations: 'allow' });
    }
    await memory.through('Today', 'Finish the measurement');
    await expect(memory.part('Board of the measurement')).toHaveCount(0);
    for (const time of [300, 750]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`measure-return-${time}ms.png`, {
        animations: 'allow',
      });
    }
  });
});

// With reduced movement, every lamp stays empty until its turn, as it does with full movement. The
// first frame comes before the first turn, the second while the second lamp lights up.
test.describe('storyboard with reduced movement', () => {
  test.beforeEach(({ page }) => withPreferences(page, { theme: 'light', motion: 'reduced' }));

  test('the cash machine checks in the same order', async ({ page, bank }) => {
    await bank.open('experiment');
    await bank.ask('Cash machine', 'Take out', '600');
    const machine = bank.workshop
      .getByRole('group', { name: 'Cash machine', exact: true })
      .filter({ hasNot: page.getByRole('button') });
    await expect(machine.getByText('Take out 600')).toBeVisible();
    for (const time of [300, 800]) {
      await freezeAt(page, time);
      await expect(machine).toHaveScreenshot(`cash-machine-reduced-${time}ms.png`, {
        animations: 'allow',
      });
    }
  });

  test('the bean machine runs its steps in the same order', async ({ page, coffee }) => {
    await coffee.open('machines');
    await coffee.seeInside.click();
    await coffee.use('Bean machine', 'Brew');
    const machine = coffee.pictureOf('Bean machine');
    await expect(machine.getByText('Your coffee')).toBeAttached();
    for (const time of [200, 800]) {
      await freezeAt(page, time);
      await expect(machine).toHaveScreenshot(`coffee-machine-reduced-${time}ms.png`, {
        animations: 'allow',
      });
    }
  });

  test('a call climbs from Car to Vehicle in the same order', async ({ page, vehicles }) => {
    await page.setViewportSize({ width: 1360, height: 1400 });
    await vehicles.open('shared');
    await vehicles.use('The car', 'Build');
    await vehicles.use('The car', 'Honk');
    const family = vehicles.blueprintOf('Vehicle').locator('xpath=..');
    await expect(vehicles.bayOf('The car').getByRole('listitem')).toBeAttached();
    for (const time of [500, 1100]) {
      await freezeAt(page, time);
      await expect(family).toHaveScreenshot(`car-honk-reduced-${time}ms.png`, {
        animations: 'allow',
      });
    }
  });

  test('the instant transfer pays in the same order', async ({ page, payments }) => {
    await payments.open('experiment');
    await payments.press('Add the instant transfer');
    await payments.pay('Instant transfer');
    const stage = payments.till.locator('xpath=..');
    await expect(payments.till.getByText('Arrived at once')).toBeAttached();
    for (const time of [450, 1050]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`instant-pays-reduced-${time}ms.png`, {
        animations: 'allow',
      });
    }
  });

  test('the house is demolished in the same order', async ({ page, assembly }) => {
    await assembly.open('remove');
    await assembly.press('Build the house', 'Demolish the house');
    const { stage } = assembly;
    await expect(stage.getByText('Nothing reaches it')).toBeAttached();
    for (const time of [450, 1200]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`demolish-reduced-${time}ms.png`, {
        animations: 'allow',
      });
    }
  });

  test('a measurement runs in the same order', async ({ page, memory }) => {
    await memory.open('experiment');
    await memory.through('Today', 'New sample');
    await expect(memory.part('Jar 1')).toBeVisible();
    await memory.through('Today', 'Measure it');
    const { stage } = memory;
    await expect(memory.part('Board of the measurement')).toBeAttached();
    for (const time of [450, 750]) {
      await freezeAt(page, time);
      await expect(stage).toHaveScreenshot(`measure-reduced-${time}ms.png`, {
        animations: 'allow',
      });
    }
  });
});
