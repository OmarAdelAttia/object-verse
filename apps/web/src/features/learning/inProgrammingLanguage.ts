import { inLanguage, sourcesFor } from '@objectverse/educational-content';
import type { ProgrammingLanguageId } from '@objectverse/language-adapters';
import type { LessonData, LessonSource, LessonStep } from '@/services/content.ts';

/**
 * Keeps the texts of one programming language (ADR 0022), and the sources that go with them (ADR
 * 0025). The open step stays one of `steps`.
 *
 * It lives beside the lesson page and not in the loader, so that the start page, which loads the
 * loader, does not load it too.
 */
export function inProgrammingLanguage(
  source: LessonSource,
  language: ProgrammingLanguageId,
): LessonData {
  const resolve = ({ outline, texts }: LessonSource['step']): LessonStep => ({
    outline,
    texts: inLanguage(texts, language),
  });
  const step = resolve(source.step);
  const steps = source.steps.map((other) => (other === source.step ? step : resolve(other)));
  return {
    ...source,
    lesson: inLanguage(source.lesson, language),
    references: sourcesFor(source.lesson.concepts, source.references, language),
    steps,
    step,
  };
}
