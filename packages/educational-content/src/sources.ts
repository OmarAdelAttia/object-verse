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

/**
 * The name of a source in that list: its page and its section. Several sections of one page are
 * often sources of one lesson, and their links are told apart by their names alone (WCAG 2.4.4).
 */
export const sourceName = ({ title, section }: Pick<Reference, 'title' | 'section'>): string =>
  `${title}, ${section}`;

/** A link of the list at the end of the concepts. */
export interface SourceLink {
  readonly organization: string;
  readonly name: string;
  readonly url: string;
}

/**
 * The links of that list: one for each section that these sources quote, in their order. Sources
 * that quote several passages of one section share its link, and the claim-to-source table keeps
 * each passage. A source whose passage nobody has opened yet proves nothing, so it has no link.
 */
export function sourceLinks(
  sources: readonly Pick<Reference, 'organization' | 'title' | 'section' | 'url' | 'check'>[],
): SourceLink[] {
  const links = new Map<string, SourceLink>();
  for (const source of sources) {
    const link = { organization: source.organization, name: sourceName(source), url: source.url };
    const key = `${link.url} ${link.name}`;
    if (source.check === 'confirmed' && !links.has(key)) links.set(key, link);
  }
  return [...links.values()];
}
