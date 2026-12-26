import type { ProgrammingLanguageId } from '@objectverse/language-adapters';
import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';
import type { CodeExamples, LanguageCode } from './createCodeExamples.ts';

/** What became of the language that the visitor chose. */
export type ChosenCodeState = 'shown' | 'loading' | 'failed';

/** The code that a lesson shows, and the language that the visitor chose. */
export interface ShownCode {
  /** The language of the code on the page, and of the texts about it. */
  readonly language: ProgrammingLanguageId;
  /** The code in that language. Missing only while no language has arrived yet. */
  readonly code: LanguageCode | undefined;
  /** It differs from `language` while its code is on its way or did not arrive. */
  readonly chosen: ProgrammingLanguageId;
  readonly state: ChosenCodeState;
  /** Asks again for the code of the chosen language, after it did not arrive. */
  readonly retry: () => void;
}

export const ShownCodeContext = createContext<ShownCode | null>(null);

/** The code of the lesson. Only a lesson has one, so elsewhere this is `null`. */
export const useShownCode = (): ShownCode | null => use(ShownCodeContext);

/**
 * Shows the chosen language as soon as its code has arrived, and until then the language before.
 * The visitor or another tab may choose a language whose code this page has not fetched yet.
 */
export function useCodeToShow(examples: CodeExamples, chosen: ProgrammingLanguageId): ShownCode {
  // The last language whose code arrived while it was chosen. The route fetches the chosen
  // language before the first render, so it is usually there from the start.
  const [arrived, setArrived] = useState(() => (examples.loaded(chosen) ? chosen : null));
  const [failed, setFailed] = useState<ProgrammingLanguageId | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Another choice starts another attempt, so an earlier failure says nothing about it.
  const [previousChoice, setPreviousChoice] = useState(chosen);
  if (previousChoice !== chosen) {
    setPreviousChoice(chosen);
    setFailed(null);
  }

  useEffect(() => {
    let isCurrent = true;
    examples.load(chosen).then(
      () => {
        if (isCurrent) setArrived(chosen);
      },
      () => {
        if (isCurrent) setFailed(chosen);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [examples, chosen, attempt]);

  const retry = useCallback(() => {
    setFailed(null);
    setAttempt((count) => count + 1);
  }, []);

  const language = examples.loaded(chosen) ? chosen : (arrived ?? chosen);
  const code = examples.loaded(language);
  const state: ChosenCodeState =
    code && language === chosen ? 'shown' : failed === chosen ? 'failed' : 'loading';
  return useMemo(
    () => ({ language, code, chosen, state, retry }),
    [language, code, chosen, state, retry],
  );
}
