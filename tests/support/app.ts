import { expect, test as base, type Locator, type Page } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import arabicCoffee from '../../apps/web/src/locales/ar/abstraction.json' with { type: 'json' };
import arabicBank from '../../apps/web/src/locales/ar/encapsulation.json' with { type: 'json' };
import arabicVehicles from '../../apps/web/src/locales/ar/inheritance.json' with { type: 'json' };
import arabicMemory from '../../apps/web/src/locales/ar/names-and-objects.json' with { type: 'json' };
import arabicAssembly from '../../apps/web/src/locales/ar/object-relationships.json' with { type: 'json' };
import arabicPayments from '../../apps/web/src/locales/ar/polymorphism.json' with { type: 'json' };
import arabic from '../../apps/web/src/locales/ar/ui.json' with { type: 'json' };
import englishCoffee from '../../apps/web/src/locales/en/abstraction.json' with { type: 'json' };
import englishBank from '../../apps/web/src/locales/en/encapsulation.json' with { type: 'json' };
import englishVehicles from '../../apps/web/src/locales/en/inheritance.json' with { type: 'json' };
import englishMemory from '../../apps/web/src/locales/en/names-and-objects.json' with { type: 'json' };
import englishAssembly from '../../apps/web/src/locales/en/object-relationships.json' with { type: 'json' };
import englishPayments from '../../apps/web/src/locales/en/polymorphism.json' with { type: 'json' };
import english from '../../apps/web/src/locales/en/ui.json' with { type: 'json' };
import arabicCoffeeLesson from '../../content/lessons/abstraction/ar.json' with { type: 'json' };
import arabicBankLesson from '../../content/lessons/encapsulation/ar.json' with { type: 'json' };
import arabicVehicleLesson from '../../content/lessons/inheritance/ar.json' with { type: 'json' };
import arabicPaymentLesson from '../../content/lessons/polymorphism/ar.json' with { type: 'json' };
import arabicAssemblyLesson from '../../content/lessons/object-relationships/ar.json' with { type: 'json' };
import englishAssemblyLesson from '../../content/lessons/object-relationships/en.json' with { type: 'json' };
import arabicMemoryLesson from '../../content/lessons/names-and-objects/ar.json' with { type: 'json' };
import englishMemoryLesson from '../../content/lessons/names-and-objects/en.json' with { type: 'json' };
import englishCoffeeLesson from '../../content/lessons/abstraction/en.json' with { type: 'json' };
import englishBankLesson from '../../content/lessons/encapsulation/en.json' with { type: 'json' };
import englishVehicleLesson from '../../content/lessons/inheritance/en.json' with { type: 'json' };
import englishPaymentLesson from '../../content/lessons/polymorphism/en.json' with { type: 'json' };
import { inLanguage } from '../../packages/educational-content/src/languages.ts';
import {
  spellCodeInText,
  type CodeNames,
} from '../../packages/language-adapters/src/code-names.ts';
import type { ProgrammingLanguageId } from '../../packages/language-adapters/src/language-adapter.ts';
import { getLanguageAdapter } from '../../packages/language-adapters/src/registry.ts';

export { expect };

/** Keeps the texts of one programming language, as the page of a lesson does (ADR 0022). */
export { inLanguage };

/**
 * What a learner who chose a language reads: its own texts, and the shared texts with the names in
 * their code spelled as that language writes them, `Balance` and `base` in C# (ADR 0027).
 */
export function readIn<Value>(value: Value, language: ProgrammingLanguageId, names: CodeNames) {
  const adapter = getLanguageAdapter(language);
  return inLanguage(value, language, (text) => spellCodeInText(text, adapter, names));
}

export const LESSON = 'learn/classes-and-objects';
export const BANK_LESSON = 'learn/encapsulation';
export const COFFEE_LESSON = 'learn/abstraction';
export const VEHICLE_LESSON = 'learn/inheritance';
export const PAYMENT_LESSON = 'learn/polymorphism';
export const ASSEMBLY_LESSON = 'learn/object-relationships';
export const MEMORY_LESSON = 'learn/names-and-objects';

const lessons = resolve(import.meta.dirname, '../../content/lessons');

export interface PageGroup {
  readonly name: string;
  /** Addresses without the language. */
  readonly pages: readonly string[];
}

/** The pages around the lessons: start, roadmap, and an address that does not exist. */
const SHELL: PageGroup = { name: 'the shell', pages: ['', 'roadmap', 'nowhere'] };

/** The address of every step of each lesson, one group for each lesson. */
export const LESSON_GROUPS: readonly PageGroup[] = readdirSync(lessons).map((lesson) => {
  const outline = JSON.parse(readFileSync(resolve(lessons, lesson, 'outline.json'), 'utf8')) as {
    readonly steps: readonly { readonly id: string }[];
  };
  return { name: lesson, pages: outline.steps.map(({ id }) => `learn/${lesson}/${id}`) };
});

/**
 * Every page, in groups that do not grow when a lesson is added. One test that visited all pages
 * grew by nine pages with each lesson, and reached its time limit on a runner of GitHub when there
 * were three lessons.
 */
export const PAGE_GROUPS: readonly PageGroup[] = [SHELL, ...LESSON_GROUPS];

/** The file with the page of the car lesson. Tests hold it back or lose it. */
export const LESSON_CHUNK = /ClassesAndObjectsLesson-.*\.js/;

const TEXTS = { en: english, ar: arabic };

const BANK_TEXTS = {
  en: { workbench: englishBankLesson.workbench.title, amount: englishBank.controls.amount },
  ar: { workbench: arabicBankLesson.workbench.title, amount: arabicBank.controls.amount },
};

const COFFEE_TEXTS = {
  en: {
    workbench: englishCoffeeLesson.workbench.title,
    seeInside: englishCoffee.controls.seeInside,
  },
  ar: { workbench: arabicCoffeeLesson.workbench.title, seeInside: arabicCoffee.controls.seeInside },
};

const VEHICLE_TEXTS = {
  en: { workbench: englishVehicleLesson.workbench.title, blueprint: englishVehicles.card.label },
  ar: { workbench: arabicVehicleLesson.workbench.title, blueprint: arabicVehicles.card.label },
};

/** The words of the checkout, with the bill in the button that pays. */
const paymentTexts = (lesson: typeof englishPaymentLesson, words: typeof englishPayments) => ({
  workbench: lesson.workbench.title,
  till: words.checkout.label,
  handOver: words.controls.handOver,
  pay: words.controls.pay.replace('{bill}', '18'),
});

const PAYMENT_TEXTS = {
  en: paymentTexts(englishPaymentLesson, englishPayments),
  ar: paymentTexts(arabicPaymentLesson, arabicPayments),
};

/** The preferences a test starts with, as a returning visitor would have them. */
interface SavedPreferences {
  readonly theme?: 'system' | 'light' | 'dark';
  readonly motion?: 'system' | 'full' | 'reduced' | 'off';
  readonly textSize?: 'normal' | 'large' | 'extra-large';
  readonly mode?: 'realLife' | 'developer';
  readonly programmingLanguage?: ProgrammingLanguageId;
}

interface Fixtures {
  /** Every test fails on a script error, a blocked resource or a request to another server. */
  readonly cleanRun: undefined;
  /** For a test that breaks the page on purpose. */
  readonly expectsProblems: boolean;
  readonly lesson: LessonDriver;
  readonly bank: BankDriver;
  readonly coffee: CoffeeDriver;
  readonly vehicles: VehicleDriver;
  readonly payments: PaymentDriver;
  readonly assembly: AssemblyDriver;
  readonly memory: MemoryDriver;
}

export const test = base.extend<Fixtures>({
  expectsProblems: [false, { option: true }],
  cleanRun: [
    async ({ page, baseURL, expectsProblems }, use) => {
      const problems: string[] = [];
      page.on('pageerror', ({ message }) => problems.push(message));
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(message.text());
      });
      page.on('request', (request) => {
        const url = request.url();
        if (!url.startsWith(baseURL ?? '') && !url.startsWith('data:')) {
          problems.push(`Request to ${url}`);
        }
      });
      await use(undefined);
      if (!expectsProblems) expect(problems).toEqual([]);
    },
    { auto: true },
  ],
  lesson: async ({ page }, use) => {
    await use(new LessonDriver(page));
  },
  bank: async ({ page }, use) => {
    await use(new BankDriver(page));
  },
  coffee: async ({ page }, use) => {
    await use(new CoffeeDriver(page));
  },
  vehicles: async ({ page }, use) => {
    await use(new VehicleDriver(page));
  },
  payments: async ({ page }, use) => {
    await use(new PaymentDriver(page));
  },
  assembly: async ({ page }, use) => {
    await use(new AssemblyDriver(page));
  },
  memory: async ({ page }, use) => {
    await use(new MemoryDriver(page));
  },
});

/** Saves preferences before the page starts. It does not overwrite what the page saves later. */
export async function withPreferences(page: Page, preferences: SavedPreferences): Promise<void> {
  await page.addInitScript((saved) => {
    const key = 'objectverse.preferences';
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(saved));
  }, preferences);
}

/** A lesson text as the page shows it: without the marks for code and emphasis. */
export const plain = (text: string): string => text.replaceAll(/[`*]/g, '');

export async function openPage(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

/** Builds two cars, starts Car A and makes it faster. */
export async function changeOneCar(page: Page, locale: keyof typeof TEXTS = 'en'): Promise<void> {
  await openPage(page, `/${locale}/${LESSON}/experiment`);
  const { build, start, accelerate } = TEXTS[locale].actions;
  for (const name of [build, build, start, accelerate, accelerate]) {
    await page.getByRole('button', { name, exact: true }).click();
  }
}

/** Speaks the language of the lesson, so that the tests read like its instructions. */
export class LessonDriver {
  readonly page: Page;
  readonly path: string;
  /** The workbench of the lesson: the car workshop, the bank or the coffee machines. */
  readonly workshop: Locator;
  readonly caption: Locator;
  readonly program: Locator;

  constructor(page: Page, path = LESSON, workbench = 'Car workshop') {
    this.page = page;
    this.path = path;
    this.workshop = page.getByRole('region', { name: workbench, exact: true });
    this.caption = this.workshop.getByRole('status');
    this.program = page.getByRole('region', { name: 'The program so far' });
  }

  async open(step: string, locale = 'en'): Promise<void> {
    await openPage(this.page, `/${locale}/${this.path}/${step}`);
  }

  async press(...names: readonly string[]): Promise<void> {
    for (const name of names) {
      await this.page.getByRole('button', { name, exact: true }).click();
    }
  }

  async choose(option: string): Promise<void> {
    await this.page.getByRole('radio', { name: option, exact: true }).check();
  }

  /** Chooses in the first list of programming languages. Every list shows the same choice. */
  async chooseLanguage(language: string): Promise<void> {
    await this.page
      .getByRole('combobox', { name: 'Programming language' })
      .first()
      .selectOption({ label: language });
  }

  async next(title: string): Promise<void> {
    await this.page.getByRole('link', { name: /^Next: / }).click();
    await expect(this.page.getByRole('heading', { level: 1, name: title })).toBeFocused();
  }

  /** The cells of one attribute in the state table, one for each object. */
  stateOf(attribute: string): Locator {
    return this.workshop.getByRole('row', { name: new RegExp(`^${attribute}`) }).getByRole('cell');
  }
}

/** The bank of the encapsulation lesson: one field for the amount, and buttons for each object. */
export class BankDriver extends LessonDriver {
  readonly amount: Locator;

  constructor(page: Page, locale: keyof typeof BANK_TEXTS = 'en') {
    super(page, BANK_LESSON, BANK_TEXTS[locale].workbench);
    this.amount = this.workshop.getByRole('textbox', { name: BANK_TEXTS[locale].amount });
  }

  /** The buttons of one object. Its picture is a group with the same name, without buttons. */
  controlsOf(object: string): Locator {
    return this.workshop
      .getByRole('group', { name: object, exact: true })
      .filter({ has: this.page.getByRole('button') });
  }

  /** Types an amount and presses a button of one object, as a person would. */
  async ask(object: string, action: string, amount: string): Promise<void> {
    await this.amount.fill(amount);
    await this.controlsOf(object).getByRole('button', { name: action, exact: true }).click();
  }
}

/** The coffee machines of the abstraction lesson: the same buttons for both machines. */
export class CoffeeDriver extends LessonDriver {
  /** The button that makes both housings transparent, and closes them again. */
  readonly seeInside: Locator;

  constructor(page: Page, locale: keyof typeof COFFEE_TEXTS = 'en') {
    super(page, COFFEE_LESSON, COFFEE_TEXTS[locale].workbench);
    this.seeInside = this.workshop.getByRole('button', { name: COFFEE_TEXTS[locale].seeInside });
  }

  /** The buttons of one machine. Its picture is a group with the same name, without buttons. */
  controlsOf(machine: string): Locator {
    return this.workshop
      .getByRole('group', { name: machine, exact: true })
      .filter({ has: this.page.getByRole('button') });
  }

  /** The picture of one machine, with its gauge and the plate of its steps. */
  pictureOf(machine: string): Locator {
    return this.workshop
      .getByRole('group', { name: machine, exact: true })
      .filter({ hasNot: this.page.getByRole('button') });
  }

  /** Presses a button of one machine, as often as asked. */
  async use(machine: string, button: string, times = 1): Promise<void> {
    for (let time = 0; time < times; time++) {
      await this.controlsOf(machine).getByRole('button', { name: button, exact: true }).click();
    }
  }
}

/** The vehicle family of the inheritance lesson: a blueprint for each class, an object below it. */
export class VehicleDriver extends LessonDriver {
  readonly #blueprint: string;

  constructor(page: Page, locale: keyof typeof VEHICLE_TEXTS = 'en') {
    super(page, VEHICLE_LESSON, VEHICLE_TEXTS[locale].workbench);
    this.#blueprint = VEHICLE_TEXTS[locale].blueprint;
  }

  /** The buttons of one object. Its picture is a group with the same name, without buttons. */
  controlsOf(object: string): Locator {
    return this.workshop
      .getByRole('group', { name: object, exact: true })
      .filter({ has: this.page.getByRole('button') });
  }

  /** The object below its blueprint: its drawing, its fields and what the latest call did. */
  bayOf(object: string): Locator {
    return this.workshop
      .getByRole('group', { name: object, exact: true })
      .filter({ hasNot: this.page.getByRole('button') });
  }

  /** The blueprint of one class, such as `Vehicle`, in Real life mode. */
  blueprintOf(owner: string): Locator {
    return this.workshop.getByRole('group', {
      name: this.#blueprint.replace('{name}', owner),
      exact: true,
    });
  }

  /** Presses a button of one object, as often as asked. */
  async use(object: string, button: string, times = 1): Promise<void> {
    for (let time = 0; time < times; time++) {
      await this.controlsOf(object).getByRole('button', { name: button, exact: true }).click();
    }
  }
}

/** The checkout of the polymorphism lesson: one button pays with whatever the learner hands over. */
export class PaymentDriver extends LessonDriver {
  readonly #texts: ReturnType<typeof paymentTexts>;
  /** The checkout above the ways to pay, with its receipt. */
  readonly till: Locator;

  constructor(page: Page, locale: keyof typeof PAYMENT_TEXTS = 'en') {
    super(page, PAYMENT_LESSON, PAYMENT_TEXTS[locale].workbench);
    this.#texts = PAYMENT_TEXTS[locale];
    this.till = this.workshop.getByRole('group', { name: this.#texts.till, exact: true });
  }

  /** A way to pay below the checkout, named by its kind in Real life mode. */
  wayTo(kind: string): Locator {
    return this.workshop.getByRole('group', { name: kind, exact: true });
  }

  /** Hands a way to pay to the checkout and pays, as often as asked. */
  async pay(kind: string, times = 1): Promise<void> {
    await this.page
      .getByRole('group', { name: this.#texts.handOver, exact: true })
      .getByRole('radio', { name: kind, exact: true })
      .check();
    for (let time = 0; time < times; time++) {
      await this.page.getByRole('button', { name: this.#texts.pay, exact: true }).click();
    }
  }
}

const ASSEMBLY_TEXTS = {
  en: { workbench: englishAssemblyLesson.workbench.title, plot: englishAssembly.stage.plot },
  ar: { workbench: arabicAssemblyLesson.workbench.title, plot: arabicAssembly.stage.plot },
};

/** Speaks the language of the assembly laboratory: a plot with the house, a team and its bench. */
export class AssemblyDriver extends LessonDriver {
  /**
   * The whole picture with its frame. A container query cannot style its own container, so the
   * columns are a layout of their own inside the frame, and the frame is two levels above a part.
   */
  readonly stage: Locator;

  constructor(page: Page, locale: keyof typeof ASSEMBLY_TEXTS = 'en') {
    super(page, ASSEMBLY_LESSON, ASSEMBLY_TEXTS[locale].workbench);
    this.stage = this.part(ASSEMBLY_TEXTS[locale].plot).locator('xpath=../..');
  }

  /**
   * The plot or the team, by the name that the picture gives it. Its buttons below carry the same
   * name, so the part of the picture, which comes first, is meant.
   */
  part(name: string): Locator {
    return this.workshop.getByRole('group', { name, exact: true }).first();
  }
}

const MEMORY_TEXTS = {
  en: { workbench: englishMemoryLesson.workbench.title, boards: englishMemory.stage.boards },
  ar: { workbench: arabicMemoryLesson.workbench.title, boards: arabicMemory.stage.boards },
};

/** Speaks the language of the research laboratory: labels on boards that point to jars on a shelf. */
export class MemoryDriver extends LessonDriver {
  /** The whole picture with its frame, two levels above the boards, as in the assembly laboratory. */
  readonly stage: Locator;

  constructor(page: Page, locale: keyof typeof MEMORY_TEXTS = 'en') {
    super(page, MEMORY_LESSON, MEMORY_TEXTS[locale].workbench);
    this.stage = this.part(MEMORY_TEXTS[locale].boards).locator('xpath=../..');
  }

  /** A board, the shelf or a jar, by the name that the picture gives it. */
  part(name: string): Locator {
    return this.workshop.getByRole('group', { name, exact: true });
  }

  /** Presses buttons of one label, which are the same for each label: `Today`, or `today` in code. */
  async through(label: string, ...buttons: readonly string[]): Promise<void> {
    const group = this.workshop.getByRole('group', { name: label, exact: true });
    for (const name of buttons) await group.getByRole('button', { name, exact: true }).click();
  }
}
