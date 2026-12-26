import {
  PROGRAMMING_LANGUAGE_IDS,
  type ProgrammingLanguageId,
} from '@objectverse/language-adapters';
import { describe, expect, it } from 'vitest';
import { inLanguage } from '../src/index.ts';

/** A text with one variant for each offered language, as content writes a text that varies. */
const variants = (text: (language: ProgrammingLanguageId) => string) =>
  Object.fromEntries(PROGRAMMING_LANGUAGE_IDS.map((language) => [language, text(language)]));

describe('a content value in one programming language', () => {
  const value = {
    title: 'Each class writes `pay`',
    steps: [{ text: variants((language) => `In ${language}, \`pay\``) }, 'Shared `pay`'],
    cups: 3,
  };

  it('keeps the variant of the language and every shared text', () => {
    expect(inLanguage(value, 'python')).toEqual({
      title: 'Each class writes `pay`',
      steps: [{ text: 'In python, `pay`' }, 'Shared `pay`'],
      cups: 3,
    });
  });

  it('spells the shared texts for the language and keeps each variant as it is written', () => {
    expect(inLanguage(value, 'java', (text) => text.toUpperCase())).toEqual({
      title: 'EACH CLASS WRITES `PAY`',
      steps: [{ text: 'In java, `pay`' }, 'SHARED `PAY`'],
      cups: 3,
    });
  });
});
