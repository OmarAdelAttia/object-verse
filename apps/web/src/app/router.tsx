import type { LessonOutline } from '@objectverse/educational-content';
import type { i18n as I18n } from 'i18next';
import type { ComponentType } from 'react';
import { redirect, type LoaderFunctionArgs, type RouteObject } from 'react-router';
import { lessonToOpen, stepToOpen } from '@/domain/lessonSteps.ts';
import type { CodeExamples } from '@/features/code/createCodeExamples.ts';
import { activateLocale, loadDictionary } from '@/i18n/i18n.ts';
import {
  DEFAULT_LOCALE,
  LOCALES,
  isAvailableLocale,
  isLocale,
  negotiateLocale,
} from '@/i18n/locales.ts';
import { loadCatalog, loadCurriculum, loadLesson } from '@/services/content.ts';
import { progressRepository } from '@/services/progressRepository.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { AppShell } from './AppShell.tsx';
import { FatalErrorPage, LoadingPage, NotFoundPage, RouteErrorPage } from './StatusPages.tsx';

/** One page for each lesson. The folder of a lesson has the same name as its content. */
const lessonPages = import.meta.glob<{ default: ComponentType }>(
  '../features/lessons/*/*Lesson.tsx',
);

/** The code of each lesson, found the same way. */
const lessonExamples = import.meta.glob<{ examples: CodeExamples }>(
  '../features/lessons/*/examples.ts',
);

/**
 * Fetches the code of a lesson in the chosen language, so that the page opens with it. If that
 * fails, the lesson opens all the same, and says so where the code would stand.
 */
async function loadCode(lesson: string): Promise<void> {
  const loadExamples = lessonExamples[`../features/lessons/${lesson}/examples.ts`];
  if (!loadExamples) throw new Error(`The lesson "${lesson}" has no examples.ts`);
  const { examples } = await loadExamples();
  await examples.load(usePreferences.getState().programmingLanguage).catch(() => undefined);
}

const preferredLocale = () =>
  usePreferences.getState().locale ?? negotiateLocale(navigator.languages);

export function createRoutes(i18n: I18n): RouteObject[] {
  const localeLoader = async ({ params, request }: LoaderFunctionArgs) => {
    const { pathname } = new URL(request.url);
    const { locale } = params;
    if (isAvailableLocale(locale)) {
      await activateLocale(i18n, locale);
      document.documentElement.lang = locale;
      document.documentElement.dir = LOCALES[locale].direction;
      return null;
    }
    if (isLocale(locale)) {
      const english = pathname.replace(`/${locale}`, `/${DEFAULT_LOCALE}`);
      return redirect(`${english}?requested=${locale}`);
    }
    // An address without a language, such as /roadmap, opens in the visitor's language.
    return redirect(`/${preferredLocale()}${pathname}`);
  };

  return [
    {
      path: '/',
      loader: () => redirect(`/${preferredLocale()}`),
      ErrorBoundary: FatalErrorPage,
      HydrateFallback: LoadingPage,
    },
    {
      path: '/:locale',
      loader: localeLoader,
      Component: AppShell,
      ErrorBoundary: FatalErrorPage,
      HydrateFallback: LoadingPage,
      children: [
        {
          ErrorBoundary: RouteErrorPage,
          children: [
            {
              index: true,
              loader: curriculumLoader,
              lazy: async () => ({
                Component: (await import('@/features/landing/LandingPage.tsx')).LandingPage,
              }),
            },
            {
              path: 'roadmap',
              loader: curriculumLoader,
              lazy: async () => ({
                Component: (await import('@/features/roadmap/RoadmapPage.tsx')).RoadmapPage,
              }),
            },
            ...lessonRoutes(i18n),
            { path: '*', Component: NotFoundPage },
          ],
        },
      ],
    },
  ];
}

const curriculumLoader = ({ params }: LoaderFunctionArgs) => loadCurriculum(String(params.locale));

/** The address of a lesson at the step where the learner stopped, or at its first step. */
const lessonAddress = (locale: string, outline: LessonOutline) =>
  `/${locale}/learn/${outline.id}/${stepToOpen(outline, progressRepository.load(outline.id))}`;

/**
 * Every lesson is a chunk of its own, with its simulation and its words. Its code comes in one chunk
 * for each programming language, and only the chosen one is fetched.
 */
const lessonRoutes = (i18n: I18n): RouteObject[] => [
  {
    // The lesson that was open last, or the first one for a new visitor.
    path: 'learn',
    Component: LoadingPage,
    loader: async ({ params }) => {
      const { lessons } = await loadCatalog();
      const outline = lessonToOpen(lessons, usePreferences.getState().lastLesson);
      if (!outline) throw new Response('No lesson yet', { status: 404 });
      return redirect(lessonAddress(String(params.locale), outline));
    },
  },
  ...Object.entries(lessonPages).flatMap(([path, loadPage]): RouteObject[] => {
    const id = path.split('/').at(-2) ?? '';
    return [
      {
        path: `learn/${id}`,
        Component: LoadingPage,
        loader: async ({ params }) => {
          const { lessons } = await loadCatalog();
          const lesson = lessons.find(({ outline }) => outline.id === id);
          if (!lesson) throw new Response(`No lesson "${id}"`, { status: 404 });
          return redirect(lessonAddress(String(params.locale), lesson.outline));
        },
      },
      {
        path: `learn/${id}/:step`,
        loader: async ({ params }) => {
          const locale = String(params.locale);
          const [data] = await Promise.all([
            loadLesson(id, String(params.step), locale),
            loadDictionary(i18n, locale, id),
            loadCode(id),
          ]);
          return data;
        },
        lazy: async () => ({ Component: (await loadPage()).default }),
      },
    ];
  }),
];
