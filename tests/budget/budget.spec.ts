import { extname } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test, withPreferences } from '../support/app.ts';

/**
 * Compressed KiB, from the performance section of PROJECT_SPEC.md. Only the scripts of the start
 * page have a stricter limit of our own. The specification allows 200, and the room in between is
 * for features that we do not know yet.
 */
const BUDGET = { startScripts: 170, startTotal: 1024, lessonScripts: 150, lessonImages: 500 };

type Kind = 'scripts' | 'styles' | 'fonts' | 'images';
type Downloads = Readonly<Record<'total' | Kind, number>>;

const KINDS: Readonly<Partial<Record<string, Kind>>> = {
  '.js': 'scripts',
  '.css': 'styles',
  '.woff2': 'fonts',
  '.svg': 'images',
};

/** Adds up what really travels over the network, as a visitor with an empty cache receives it. */
function recordDownloads(page: Page): () => Promise<Downloads> {
  const finished: Promise<[url: string, bytes: number]>[] = [];
  page.on('requestfinished', (request) => {
    finished.push(
      request.sizes().then(({ responseBodySize }) => [request.url(), responseBodySize] as const),
    );
  });
  return async () => {
    const sum = { total: 0, scripts: 0, styles: 0, fonts: 0, images: 0 };
    for (const [url, bytes] of await Promise.all(finished)) {
      const kind = KINDS[extname(new URL(url).pathname)];
      sum.total += bytes / 1024;
      // The HTML counts only towards the total.
      if (kind) sum[kind] += bytes / 1024;
    }
    return sum;
  };
}

const print = (page: string, { total, scripts, styles, fonts, images }: Downloads) =>
  console.log(
    `${page}: ${total.toFixed(1)} KiB in total, scripts ${scripts.toFixed(1)}, ` +
      `styles ${styles.toFixed(1)}, fonts ${fonts.toFixed(1)}, images ${images.toFixed(1)}`,
  );

test('an open lesson asks for animation frames only while a car is driving', async ({
  page,
  lesson,
}) => {
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window);
    let requested = 0;
    window.requestAnimationFrame = (callback) => {
      requested++;
      return request(callback);
    };
    Object.defineProperty(window, 'requestedFrames', { get: () => requested });
  });
  const requestedFrames = () => page.evaluate(() => Number(Reflect.get(window, 'requestedFrames')));
  const framesInHalfASecond = async () => {
    const before = await requestedFrames();
    await page.waitForTimeout(500);
    return (await requestedFrames()) - before;
  };
  await withPreferences(page, { motion: 'full' });
  await lesson.open('build');
  await lesson.press('Build a car', 'Start engine');
  await expect.poll(framesInHalfASecond).toBe(0);
  await lesson.press('Accelerate');
  expect(await framesInHalfASecond()).toBeGreaterThan(10);
  await lesson.press('Pause movement');
  await expect.poll(framesInHalfASecond).toBe(0);
});

/** Every open lesson, with the link on the start page that leads to it and its first step. */
const LESSONS = [
  // The header takes a new visitor to the first lesson.
  { name: 'Classes and objects', link: 'header a[href="/{locale}/learn"]', firstStep: 'blueprint' },
  // The list of modules on the start page links every lesson that is open.
  {
    name: 'Encapsulation',
    link: 'main a[href="/{locale}/learn/encapsulation"]',
    firstStep: 'machines',
  },
  {
    name: 'Abstraction',
    link: 'main a[href="/{locale}/learn/abstraction"]',
    firstStep: 'machines',
  },
  {
    name: 'Inheritance',
    link: 'main a[href="/{locale}/learn/inheritance"]',
    firstStep: 'family',
  },
  {
    name: 'Polymorphism',
    link: 'main a[href="/{locale}/learn/polymorphism"]',
    firstStep: 'checkout',
  },
  {
    name: 'Object relationships',
    link: 'main a[href="/{locale}/learn/object-relationships"]',
    firstStep: 'parts',
  },
  {
    name: 'Names and objects',
    link: 'main a[href="/{locale}/learn/names-and-objects"]',
    firstStep: 'labels',
  },
];

for (const locale of ['en', 'ar']) {
  for (const { name, link, firstStep } of LESSONS) {
    test(`the start page and the lesson ${name} stay inside their budgets, ${locale}`, async ({
      page,
    }) => {
      const downloads = recordDownloads(page);
      await page.goto(`/${locale}`, { waitUntil: 'networkidle' });
      const start = await downloads();
      print(`Start page (${locale})`, start);
      expect.soft(start.scripts).toBeLessThanOrEqual(BUDGET.startScripts);
      expect.soft(start.total).toBeLessThanOrEqual(BUDGET.startTotal);

      await page.locator(link.replace('{locale}', locale)).click();
      await page.waitForURL((url) => url.pathname.endsWith(`/${firstStep}`));
      await page.waitForLoadState('networkidle');
      const after = await downloads();
      const lesson: Downloads = {
        total: after.total - start.total,
        scripts: after.scripts - start.scripts,
        styles: after.styles - start.styles,
        fonts: after.fonts - start.fonts,
        images: after.images - start.images,
      };
      print(`${name}, in addition (${locale})`, lesson);
      expect.soft(lesson.scripts).toBeLessThanOrEqual(BUDGET.lessonScripts);
      expect.soft(lesson.images).toBeLessThanOrEqual(BUDGET.lessonImages);
    });
  }
}
