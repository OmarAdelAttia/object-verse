import type { ProgrammingLanguageId } from '@objectverse/language-adapters';
import { describe, expect, it } from 'vitest';
import { sourceLinks, sourcesFor, type Reference } from '../src/index.ts';

type Source = Pick<Reference, 'id' | 'languages'>;

/** Two concepts: one with a text for all languages, one with a text for each. */
const CONCEPTS = [
  { sources: ['textbook', 'python-tutorial'] },
  {
    sources: {
      python: ['python-reference'],
      typescript: ['typescript-handbook', 'web-guide'],
      javascript: ['web-guide'],
      java: ['java-specification'],
      csharp: ['csharp-reference'],
    },
  },
];

const REFERENCES: Source[] = [
  { id: 'textbook' },
  { id: 'python-reference' },
  { id: 'typescript-handbook' },
  { id: 'web-guide' },
  { id: 'java-specification' },
  { id: 'csharp-reference' },
  { id: 'python-tutorial' },
  { id: 'for-everybody' },
  { id: 'for-python', languages: ['python'] },
  { id: 'for-the-web', languages: ['typescript', 'javascript'] },
];

const idsFor = (language: ProgrammingLanguageId, references = REFERENCES) =>
  sourcesFor(CONCEPTS, references, language).map(({ id }) => id);

describe('the sources of the chosen programming language', () => {
  it.each<[ProgrammingLanguageId, string[]]>([
    ['python', ['textbook', 'python-reference', 'python-tutorial', 'for-everybody', 'for-python']],
    [
      'typescript',
      [
        'textbook',
        'typescript-handbook',
        'web-guide',
        'python-tutorial',
        'for-everybody',
        'for-the-web',
      ],
    ],
    ['javascript', ['textbook', 'web-guide', 'python-tutorial', 'for-everybody', 'for-the-web']],
    ['java', ['textbook', 'java-specification', 'python-tutorial', 'for-everybody']],
    ['csharp', ['textbook', 'csharp-reference', 'python-tutorial', 'for-everybody']],
  ])('are, for a learner of %s, those of the texts they read, in their order', (language, ids) => {
    expect(idsFor(language)).toEqual(ids);
  });

  it('follow the citations of a source that a concept cites, whatever it names', () => {
    const named: Source[] = [{ id: 'python-reference', languages: ['javascript'] }];
    expect(idsFor('javascript', named)).toEqual([]);
    expect(idsFor('python', named)).toEqual(['python-reference']);
  });
});

describe('the links of the sources', () => {
  const source = (
    section: string,
    url: string,
    check: Reference['check'] = 'confirmed',
  ): Pick<Reference, 'organization' | 'title' | 'section' | 'url' | 'check'> => ({
    organization: 'Python Software Foundation',
    title: 'The Python Tutorial: Classes',
    section,
    url,
    check,
  });
  const TUTORIAL = 'https://docs.python.org/3/tutorial/classes.html';

  it('names each link by its page and its section, in the order of the sources', () => {
    const links = sourceLinks([
      source('9.3.3 Instance Objects', `${TUTORIAL}#instance-objects`),
      source('9.3.2 Class Objects', `${TUTORIAL}#class-objects`),
    ]);
    expect(links).toEqual([
      {
        organization: 'Python Software Foundation',
        name: 'The Python Tutorial: Classes, 9.3.3 Instance Objects',
        url: `${TUTORIAL}#instance-objects`,
      },
      {
        organization: 'Python Software Foundation',
        name: 'The Python Tutorial: Classes, 9.3.2 Class Objects',
        url: `${TUTORIAL}#class-objects`,
      },
    ]);
  });

  it('gives two passages of one section one link', () => {
    const inheritance = source('9.5 Inheritance', `${TUTORIAL}#inheritance`);
    expect(sourceLinks([inheritance, inheritance])).toHaveLength(1);
    const elsewhere = source('9.5 Inheritance', `${TUTORIAL}#multiple-inheritance`);
    expect(sourceLinks([inheritance, elsewhere])).toHaveLength(2);
  });

  it('gives no link to a source whose passage nobody has opened yet', () => {
    expect(sourceLinks([source('9.4 Random Remarks', TUTORIAL, 'unconfirmed')])).toEqual([]);
  });
});
