import type { ExecutedCode } from '@objectverse/simulation-engine';
import { createContext, use, type ComponentType, type Context } from 'react';
import { useStore, type StoreApi } from 'zustand';
import type { CodeExamples } from '@/features/code/createCodeExamples.ts';
import { ShownCodeContext, type ShownCode } from '@/features/code/shownCode.ts';
import type { SharedSession } from '@/stores/createLessonSession.ts';

export type ReadonlyStore<State> = Pick<
  StoreApi<State>,
  'getState' | 'getInitialState' | 'subscribe'
>;

export interface TransferPictureProps {
  /** Id of a part of the transfer step. */
  readonly part: string;
  readonly answer: string | null;
}

/** The parts that differ between lessons. The page around them is the same for all. */
export interface LessonParts {
  readonly session: ReadonlyStore<SharedSession>;
  /** The class and the programs of the lesson. The page fetches the chosen language only. */
  readonly examples: CodeExamples;
  /** The picture of the current step. */
  readonly Stage: ComponentType<{ readonly isPaused: boolean }>;
  /** What the learner can do with the chosen object. */
  readonly Controls: ComponentType;
  /** The values of every object, as a table. */
  readonly ObjectState: ComponentType;
  /** Illustrates a part of the transfer step and may react to the answer. */
  readonly TransferPicture: ComponentType<TransferPictureProps>;
}

export interface RecordedStep {
  readonly index: number;
  /** `null` only for step 0, where nothing has been tried yet. */
  readonly status: 'accepted' | 'refused' | null;
  readonly code: ExecutedCode;
}

/** The recording of a simulation, as far as the page has to understand it. */
export interface Recording {
  readonly steps: readonly RecordedStep[];
  readonly current: RecordedStep;
  /** Tells a step in the language of the page, one string per sentence. */
  readonly narrate: (index: number) => readonly string[];
  /** Whether the picture moves by itself right now. */
  readonly isLively: boolean;
}

export const LessonContext = createContext<LessonParts | null>(null);
export const RecordingContext = createContext<Recording | null>(null);

export const useLesson = (): LessonParts => useRequired(LessonContext);
export const useRecording = (): Recording => useRequired(RecordingContext);
/** The code in the language that the lesson shows, and what became of the chosen one. */
export const useLessonCode = (): ShownCode => useRequired(ShownCodeContext);

/** Reads the part of the session that every lesson has. */
export const useSession = <Value>(select: (session: SharedSession) => Value): Value =>
  useStore(useLesson().session, select);

function useRequired<Value>(context: Context<Value | null>): Value {
  const value = use(context);
  if (value === null) throw new Error('This component works only inside of <Lesson>');
  return value;
}
