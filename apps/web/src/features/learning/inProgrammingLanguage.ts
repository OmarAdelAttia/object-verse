import { inLanguage, sourcesFor } from '@objectverse/educational-content';
import {
  spellCodeInText,
  type CodeNames,
  type LanguageAdapter,
} from '@objectverse/language-adapters';
import type { LessonData, LessonSource, LessonStep } from '@/services/content.ts';

/**
 * Keeps the texts of one programming language (ADR 0022), and the sources that go with them (ADR
 * 0025). A text that all languages share spells the names of `names` in its code as the language
 * does, such as `Pay` in C# (ADR 0027). The open step stays one of `steps`.
 *
 * It lives beside the lesson page and not in the loader, so that the start page, which loads the
 * loader, does not load it too.
 */
export function inProgrammingLanguage(
  source: LessonSource,
  adapter: LanguageAdapter,
  names: CodeNames,
): LessonData {
  const language = adapter.id;
  const spell = (text: string) => spellCodeInText(text, adapter, names);
  const resolve = ({ outline, texts }: LessonSource['step']): LessonStep => ({
    outline,
    texts: inLanguage(texts, language, spell),
  });
  const step = resolve(source.step);
  const steps = source.steps.map((other) => (other === source.step ? step : resolve(other)));
  return {
    ...source,
    lesson: inLanguage(source.lesson, language, spell),
    references: sourcesFor(source.lesson.concepts, source.references, language),
    steps,
    step,
  };
}
