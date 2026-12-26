import type {
  CurriculumText,
  Lesson,
  LessonFile,
  Reference,
  StepOutline,
} from '@objectverse/educational-content';
import type { Catalog } from './catalog.ts';

/**
 * Loads content files as separate chunks. Their shape is verified by the content tests, which is
 * why it is safe to assert the types here instead of shipping a validator to every visitor.
 */
const lessons = import.meta.glob(['../../../../content/lessons/*/*.json', '!**/outline.json'], {
  import: 'default',
});
const references = import.meta.glob('../../../../content/references/*.json', {
  import: 'default',
});
const curriculumTexts = import.meta.glob(
  ['../../../../content/curriculum/*.json', '!**/modules.json'],
  { import: 'default' },
);

async function load<Content>(
  files: Record<string, () => Promise<unknown>>,
  name: string,
): Promise<Content> {
  const loader = Object.entries(files).find(([path]) => path.endsWith(`/${name}.json`))?.[1];
  if (!loader) throw new Response(`No content for "${name}"`, { status: 404 });
  return (await loader()) as Content;
}

export const loadCatalog = async (): Promise<Catalog> => (await import('./catalog.ts')).catalog;

export interface CurriculumData extends Catalog {
  readonly texts: CurriculumText;
}

export async function loadCurriculum(locale: string): Promise<CurriculumData> {
  const [texts, catalog] = await Promise.all([
    load<CurriculumText>(curriculumTexts, locale),
    loadCatalog(),
  ]);
  return { ...catalog, texts };
}

export interface LessonStep<Texts = NonNullable<Lesson['steps'][string]>> {
  readonly outline: StepOutline;
  readonly texts: Texts;
}

/** Another lesson that a page links to, with its title in the language of the page. */
export interface LessonLink {
  readonly id: string;
  readonly title: string;
}

/** Everything that a page of a lesson shows in one programming language, except its simulation. */
export interface LessonData {
  readonly lesson: Lesson;
  /** The sources for a learner of the chosen programming language (ADR 0025). */
  readonly references: readonly Reference[];
  readonly moduleNumber: number;
  readonly steps: readonly LessonStep[];
  /** The step that is open. It is one of `steps`. */
  readonly step: LessonStep;
  /** The lessons before and after this one, in teaching order. */
  readonly previousLesson: LessonLink | null;
  readonly nextLesson: LessonLink | null;
}

type StepFile = NonNullable<LessonFile['steps'][string]>;

/**
 * What the page of a lesson reads: its data with the texts for every programming language. The page
 * keeps those of the chosen language with `inProgrammingLanguage`.
 */
export interface LessonSource extends Omit<LessonData, 'lesson' | 'references' | 'steps' | 'step'> {
  readonly lesson: LessonFile;
  /** Every source of the lesson, for every programming language. */
  readonly references: readonly Reference[];
  readonly steps: readonly LessonStep<StepFile>[];
  readonly step: LessonStep<StepFile>;
}

export async function loadLesson(
  id: string,
  stepId: string,
  locale: string,
): Promise<LessonSource> {
  const [lesson, sources, curriculum] = await Promise.all([
    load<LessonFile>(lessons, `${id}/${locale}`),
    load<Reference[]>(references, id),
    loadCurriculum(locale),
  ]);
  const position = curriculum.lessons.findIndex(({ outline }) => outline.id === id);
  const entry = curriculum.lessons[position];
  const steps = (entry?.outline.steps ?? []).flatMap((outline): LessonStep<StepFile>[] => {
    const texts = lesson.steps[outline.id];
    return texts ? [{ outline, texts }] : [];
  });
  const step = steps.find(({ outline }) => outline.id === stepId);
  if (!entry || !step) throw new Response(`No step "${stepId}" in "${id}"`, { status: 404 });
  return {
    lesson,
    references: sources,
    moduleNumber: entry.moduleNumber,
    steps,
    step,
    previousLesson: linkTo(curriculum, position - 1),
    nextLesson: linkTo(curriculum, position + 1),
  };
}

function linkTo({ lessons: open, modules, texts }: CurriculumData, index: number) {
  const other = open[index];
  const home = other && modules[other.moduleNumber - 1];
  const title = home && texts[home.id]?.lessons?.[other.outline.id];
  return other && title ? { id: other.outline.id, title } : null;
}
