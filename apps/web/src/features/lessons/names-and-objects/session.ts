import {
  MemoryEngine,
  isMemoryCommand,
  type MemoryCommand,
  type MemoryOutcome,
  type MemoryState,
  type MemoryStep,
} from '@objectverse/simulation-engine';
import {
  createLessonSession,
  type LessonSession,
  type LessonSimulation,
} from '@/stores/createLessonSession.ts';
import { outlineOf } from '@/services/catalog.ts';

const NEW_TODAY: MemoryCommand = { type: 'create', name: 'today' };
const BACKUP_IS_TODAY: MemoryCommand = { type: 'alias', name: 'backup', sameAs: 'today' };
const RETURN: MemoryCommand = { type: 'return' };

export const memorySimulation: LessonSimulation<MemoryState, MemoryCommand, MemoryOutcome> = {
  outline: outlineOf('names-and-objects'),
  engine: new MemoryEngine(),
  isCommand: isMemoryCommand,
  tasksAchievedBy,
  // A sample gets a second label and a reading through each, Today moves to a new sample, Backup
  // lets go of the first, which nothing reaches any more, and the new sample is measured.
  exampleRun: [
    NEW_TODAY,
    BACKUP_IS_TODAY,
    { type: 'add', name: 'today' },
    { type: 'add', name: 'backup' },
    NEW_TODAY,
    { type: 'release', name: 'backup' },
    { type: 'call', name: 'today' },
    RETURN,
  ],
  prediction: {
    setup: [NEW_TODAY, BACKUP_IS_TODAY],
    // The question is about one sample with two labels, and nothing may wait for a measurement.
    isReady: ({ names, measuring }) =>
      names.today !== null && names.today === names.backup && measuring === null,
    // Learners keep what they did: a running measurement is finished, and only what is missing of
    // the two labels on one sample is added.
    prepare: ({ names, measuring }) => [
      ...(measuring ? [RETURN] : []),
      ...(names.today === null ? [NEW_TODAY] : []),
      ...(names.today === null || names.backup !== names.today ? [BACKUP_IS_TODAY] : []),
    ],
    event: { type: 'add', name: 'today' },
  },
};

/**
 * The first step asks for a new sample and a second label on it, the next for a reading and a label
 * that moves to a new sample, the experiment for a label that lets go of its sample and for a
 * measurement. A request that changes nothing fulfils no task.
 */
export function tasksAchievedBy({ outcome }: MemoryStep): readonly string[] {
  if (!outcome || outcome.status === 'refused') return [];
  switch (outcome.type) {
    case 'create':
      return outcome.before === null ? ['new-sample'] : ['new-sample', 'move-label'];
    case 'alias':
      return outcome.sample !== null && outcome.sample !== outcome.before ? ['second-label'] : [];
    case 'release':
      return outcome.before === null ? [] : ['drop-label'];
    case 'add':
      return ['add-reading'];
    case 'call':
      return ['measure'];
    case 'return':
      return [];
  }
}

export type MemorySession = LessonSession<MemoryState, MemoryCommand, MemoryOutcome>;

export const useMemorySession = createLessonSession(memorySimulation);
