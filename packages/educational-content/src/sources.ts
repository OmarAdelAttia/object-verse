import {
  PROGRAMMING_LANGUAGE_IDS,
  type ProgrammingLanguageId,
} from '@objectverse/language-adapters';
import { inLanguage } from './languages.ts';
import type { LessonFile, Reference } from './lesson-schema.ts';

type Citing = Pick<LessonFile['concepts'][number], 'sources'>;

/**
 * The sources at the end of the concepts for a learner of one programming language (ADR 0025):
 * those that a concept cites in this language, and those that no concept cites, unless their
 * `languages` leave this one out. They keep their order. The claim-to-source table keeps them all.
 */
export function sourcesFor<Source extends Pick<Reference, 'id' | 'languages'>>(
  concepts: readonly Citing[],
  references: readonly Source[],
  language: ProgrammingLanguageId,
): Source[] {
  const citedIn = (wanted: ProgrammingLanguageId): string[] =>
    concepts.flatMap(({ sources }) => inLanguage(sources, wanted));
  const own = new Set(citedIn(language));
  const cited = new Set(PROGRAMMING_LANGUAGE_IDS.flatMap(citedIn));
  return references.filter(({ id, languages = PROGRAMMING_LANGUAGE_IDS }) =>
    cited.has(id) ? own.has(id) : languages.includes(language),
  );
}
