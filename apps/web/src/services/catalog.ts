import type { CurriculumModule, LessonOutline } from '@objectverse/educational-content';
import modules from '@content/curriculum/modules.json';

/**
 * The curriculum without its texts: every module and the outline of every lesson. It is one small
 * file for all pages that deal with more than one lesson, and it is loaded with them.
 */
const outlines = import.meta.glob<LessonOutline>('../../../../content/lessons/*/outline.json', {
  eager: true,
  import: 'default',
});

export interface CatalogLesson {
  readonly outline: LessonOutline;
  /** Position of its module in the curriculum, counted from 1. */
  readonly moduleNumber: number;
}

export interface Catalog {
  readonly modules: readonly CurriculumModule[];
  /** Every lesson that learners can open, in teaching order. */
  readonly lessons: readonly CatalogLesson[];
}

export const catalog: Catalog = {
  modules: modules as CurriculumModule[],
  lessons: modules.flatMap((module, index) =>
    module.lessons.map((lesson) => ({ outline: outlineOf(lesson), moduleNumber: index + 1 })),
  ),
};

/**
 * The outline of a lesson. Sessions take it from here and do not import their outline file, so that
 * all outlines arrive in this one file instead of one small file each.
 */
export function outlineOf(lesson: string): LessonOutline {
  const outline = Object.values(outlines).find(({ id }) => id === lesson);
  if (!outline)
    throw new Error(`The curriculum names the lesson "${lesson}", but it has no outline`);
  return outline;
}
