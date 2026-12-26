import type { ExecutedCode, Timeline, TimelineStep } from '@objectverse/simulation-engine';
import { useMemo, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { CodeArrivalAnnouncer } from '@/features/code/CodeArrival.tsx';
import type { CodeExamples } from '@/features/code/createCodeExamples.ts';
import { ShownCodeContext, useCodeToShow } from '@/features/code/shownCode.ts';
import { ShownLanguageContext } from '@/hooks/useLanguageAdapter.ts';
import type { LessonSession } from '@/stores/createLessonSession.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { LessonPage } from './LessonPage.tsx';
import {
  LessonContext,
  RecordingContext,
  type LessonParts,
  type ReadonlyStore,
  type RecordedStep,
  type Recording,
} from './lessonContext.ts';

interface Simulation<State, Command, Outcome> {
  readonly session: ReadonlyStore<LessonSession<State, Command, Outcome>>;
  /** The program behind a step, and the part of the class that it runs. */
  readonly codeOf: (step: TimelineStep<State, Command, Outcome>) => ExecutedCode;
  readonly narrate: (step: TimelineStep<State, Command, Outcome>) => readonly string[];
  /** Whether the picture moves by itself in a state. Visitors can then stop it. */
  readonly isLively?: (state: State) => boolean;
}

type LessonProps<State, Command, Outcome> = Omit<LessonParts, 'session'> &
  Simulation<State, Command, Outcome>;

interface WithStatus {
  readonly status: 'accepted' | 'refused';
}

/**
 * The page of a lesson. A lesson hands over what only it can know: how its simulation looks, what
 * it says and which code it runs. Steps, timeline, transcript, code, questions and progress work
 * the same everywhere and are written once.
 */
export function Lesson<State, Command, Outcome extends WithStatus>({
  codeOf,
  narrate,
  isLively,
  ...parts
}: LessonProps<State, Command, Outcome>) {
  return (
    <LessonContext value={parts}>
      <CodeProvider examples={parts.examples}>
        <RecordingProvider
          session={parts.session}
          codeOf={codeOf}
          narrate={narrate}
          {...(isLively && { isLively })}
        >
          <LessonPage />
        </RecordingProvider>
      </CodeProvider>
    </LessonContext>
  );
}

/**
 * Shows a newly chosen programming language once its code has arrived, with the texts about it,
 * and until then the language before. The route fetches the chosen language before the page opens.
 */
function CodeProvider({
  examples,
  children,
}: {
  readonly examples: CodeExamples;
  readonly children: ReactNode;
}) {
  const chosen = usePreferences((state) => state.programmingLanguage);
  const shown = useCodeToShow(examples, chosen);
  return (
    <ShownLanguageContext value={shown.language}>
      <ShownCodeContext value={shown}>
        {children}
        <CodeArrivalAnnouncer />
      </ShownCodeContext>
    </ShownLanguageContext>
  );
}

type RecordingProviderProps<State, Command, Outcome> = Simulation<State, Command, Outcome> & {
  readonly children: ReactNode;
};

/** Keeps the page from rendering again with every step. Only the parts that show the step do. */
function RecordingProvider<State, Command, Outcome extends WithStatus>({
  session,
  codeOf,
  narrate,
  isLively,
  children,
}: RecordingProviderProps<State, Command, Outcome>) {
  const timeline = useStore(session, (state) => state.timeline);
  const recorded = useMemo(() => describe(timeline, codeOf), [timeline, codeOf]);

  return (
    <RecordingContext
      value={{
        ...recorded,
        narrate: (index) => timeline.steps.slice(index, index + 1).flatMap(narrate),
        isLively: isLively?.(timeline.current.state) ?? false,
      }}
    >
      {children}
    </RecordingContext>
  );
}

/** Translates a recording of one simulation into what the page knows about every simulation. */
function describe<State, Command, Outcome extends WithStatus>(
  { steps, current }: Timeline<State, Command, Outcome>,
  codeOf: Simulation<State, Command, Outcome>['codeOf'],
): Pick<Recording, 'steps' | 'current'> {
  const translate = (step: TimelineStep<State, Command, Outcome>): RecordedStep => ({
    index: step.index,
    status: step.outcome?.status ?? null,
    code: codeOf(step),
  });
  return { steps: steps.map(translate), current: translate(current) };
}
