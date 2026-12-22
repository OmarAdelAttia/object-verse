import type { LessonOutline } from '@objectverse/educational-content';
import {
  CoffeeEngine,
  isCoffeeCommand,
  type CoffeeCommand,
  type CoffeeOutcome,
  type CoffeeState,
  type CoffeeStep,
} from '@objectverse/simulation-engine';
import outline from '@content/lessons/abstraction/outline.json';
import { createLessonSession, type LessonSimulation } from '@/stores/createLessonSession.ts';

export const coffeeSimulation: LessonSimulation<CoffeeState, CoffeeCommand, CoffeeOutcome> = {
  outline: outline as LessonOutline,
  engine: new CoffeeEngine(),
  isCommand: isCoffeeCommand,
  tasksAchievedBy,
  // A cup from each machine with the same button, the steps by hand on both machines, and a tank
  // that runs empty and is filled again.
  exampleRun: [
    { type: 'brew', target: 'beans' },
    { type: 'brew', target: 'capsules' },
    { type: 'by-hand', target: 'beans' },
    { type: 'by-hand', target: 'capsules' },
    { type: 'brew', target: 'beans' },
    { type: 'brew', target: 'beans' },
    { type: 'fill', target: 'beans' },
  ],
  prediction: {
    setup: [],
    // The capsule machine refuses the steps of the bean machine whatever its tank holds.
    isReady: () => true,
    event: { type: 'by-hand', target: 'capsules' },
  },
};

/**
 * A task about an empty tank counts when a machine says no, because that is the promise the
 * experiment checks. Filling counts only for a tank that was empty.
 */
export function tasksAchievedBy({ command, outcome }: CoffeeStep): readonly string[] {
  if (!command || !outcome) return [];
  const { type, target } = command;
  if (outcome.status === 'refused') {
    return outcome.reason === 'no-water' ? [`empty-${target}`] : [];
  }
  if (type === 'fill') return outcome.from === 0 ? ['refill'] : [];
  if (type === 'by-hand') return target === 'beans' ? ['by-hand-beans'] : [];
  return [`brew-${target}`];
}

export const useCoffeeSession = createLessonSession(coffeeSimulation);
