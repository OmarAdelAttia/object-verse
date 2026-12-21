import { expect, test as base, type Locator, type Page } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import arabicBank from '../../apps/web/src/locales/ar/encapsulation.json' with { type: 'json' };
import arabic from '../../apps/web/src/locales/ar/ui.json' with { type: 'json' };
import englishBank from '../../apps/web/src/locales/en/encapsulation.json' with { type: 'json' };
import english from '../../apps/web/src/locales/en/ui.json' with { type: 'json' };
import arabicBankLesson from '../../content/lessons/encapsulation/ar.json' with { type: 'json' };
import englishBankLesson from '../../content/lessons/encapsulation/en.json' with { type: 'json' };

export { expect };

export const LESSON = 'learn/classes-and-objects';
export const BANK_LESSON = 'learn/encapsulation';

const lessons = resolve(import.meta.dirname, '../../content/lessons');

/** The address of every step of every lesson, without the language. */
export const LESSON_PAGES: readonly string[] = readdirSync(lessons).flatMap((lesson) => {
  const outline = JSON.parse(readFileSync(resolve(lessons, lesson, 'outline.json'), 'utf8')) as {
    readonly steps: readonly { readonly id: string }[];
  };
  return outline.steps.map(({ id }) => `learn/${lesson}/${id}`);
});

/** The file with the page of the car lesson. Tests hold it back or lose it. */
export const LESSON_CHUNK = /ClassesAndObjectsLesson-.*\.js/;

const TEXTS = { en: english, ar: arabic };

const BANK_TEXTS = {
  en: { workbench: englishBankLesson.workbench.title, amount: englishBank.controls.amount },
  ar: { workbench: arabicBankLesson.workbench.title, amount: arabicBank.controls.amount },
};

/** The preferences a test starts with, as a returning visitor would have them. */
interface SavedPreferences {
  readonly theme?: 'system' | 'light' | 'dark';
  readonly motion?: 'system' | 'full' | 'reduced' | 'off';
  readonly textSize?: 'normal' | 'large' | 'extra-large';
  readonly mode?: 'realLife' | 'developer';
  readonly programmingLanguage?: 'python' | 'typescript';
}

interface Fixtures {
  /** Every test fails on a script error, a blocked resource or a request to another server. */
  readonly cleanRun: undefined;
  /** For a test that breaks the page on purpose. */
  readonly expectsProblems: boolean;
  readonly lesson: LessonDriver;
  readonly bank: BankDriver;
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
});

/** Saves preferences before the page starts. It does not overwrite what the page saves later. */
export async function withPreferences(page: Page, preferences: SavedPreferences): Promise<void> {
  await page.addInitScript((saved) => {
    const key = 'objectverse.preferences';
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(saved));
  }, preferences);
}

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
  /** The workbench of the lesson: the car workshop, or the bank. */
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
