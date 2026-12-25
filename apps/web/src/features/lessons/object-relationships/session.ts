import type { LessonOutline } from '@objectverse/educational-content';
import {
  AssemblyEngine,
  isAssemblyCommand,
  type AssemblyCommand,
  type AssemblyOutcome,
  type AssemblyState,
  type AssemblyStep,
} from '@objectverse/simulation-engine';
import outline from '@content/lessons/object-relationships/outline.json';
import {
  createLessonSession,
  type LessonSession,
  type LessonSimulation,
} from '@/stores/createLessonSession.ts';

const BUILD: AssemblyCommand = { type: 'build' };
const FORM: AssemblyCommand = { type: 'form' };
const SAM_LEAVES: AssemblyCommand = { type: 'leave', player: 'sam' };

export const assemblySimulation: LessonSimulation<AssemblyState, AssemblyCommand, AssemblyOutcome> =
  {
    outline: outline as LessonOutline,
    engine: new AssemblyEngine(),
    isCommand: isAssemblyCommand,
    tasksAchievedBy,
    // Both wholes are put up, the house keeps its kitchen, Sam leaves and comes back, and then both
    // wholes go: the rooms with the house, while the players stay.
    exampleRun: [
      BUILD,
      FORM,
      { type: 'take', room: 'kitchen' },
      SAM_LEAVES,
      { type: 'join', player: 'sam' },
      { type: 'demolish' },
      { type: 'dissolve' },
    ],
    prediction: {
      setup: [BUILD, FORM, SAM_LEAVES],
      // The question is about a team without Sam, so the team must stand and Sam be on the bench.
      isReady: ({ house, team }) =>
        house !== null && team !== null && !team.players.includes('sam'),
      // Learners arrive with whatever they built. Completing it keeps their work, where a fresh start
      // would throw it away.
      prepare: ({ house, team }) => [
        ...(house ? [] : [BUILD]),
        ...(team ? [] : [FORM]),
        ...(!team || team.players.includes('sam') ? [SAM_LEAVES] : []),
      ],
      event: { type: 'dissolve' },
    },
  };

/**
 * The first step asks for both wholes, the second for both removals. The experiment asks for the
 * refusal of the house and for a player who leaves. A request that changes nothing counts only when
 * it is the refusal of the house, because that is what the task is about.
 */
export function tasksAchievedBy({ outcome }: AssemblyStep): readonly string[] {
  if (!outcome) return [];
  if (outcome.type === 'take') return outcome.reason === 'kept-by-house' ? ['take-room'] : [];
  if (outcome.status === 'refused') return [];
  switch (outcome.type) {
    case 'build':
      return ['build-house'];
    case 'form':
      return ['form-team'];
    case 'demolish':
      return ['demolish-house'];
    case 'dissolve':
      return ['dissolve-team'];
    case 'leave':
      return ['leave-team'];
    case 'join':
      return [];
  }
}

export type AssemblySession = LessonSession<AssemblyState, AssemblyCommand, AssemblyOutcome>;

export const useAssemblySession = createLessonSession(assemblySimulation);
