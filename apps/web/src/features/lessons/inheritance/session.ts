import type { LessonOutline } from '@objectverse/educational-content';
import {
  VEHICLE_RULES,
  VehicleEngine,
  isVehicleCommand,
  type VehicleCommand,
  type VehicleOutcome,
  type VehiclesState,
  type VehicleStep,
} from '@objectverse/simulation-engine';
import outline from '@content/lessons/inheritance/outline.json';
import { createLessonSession, type LessonSimulation } from '@/stores/createLessonSession.ts';

const { topSpeed, step, motorcycleStep } = VEHICLE_RULES;

export const vehicleSimulation: LessonSimulation<VehiclesState, VehicleCommand, VehicleOutcome> = {
  outline: outline as LessonOutline,
  engine: new VehicleEngine(),
  isCommand: isVehicleCommand,
  tasksAchievedBy,
  // The family is built, a call is found in Vehicle, one in the motorcycle itself, one runs two
  // methods with super, and one finds no method at all.
  exampleRun: [
    { type: 'build', target: 'car' },
    { type: 'build', target: 'motorcycle' },
    { type: 'build', target: 'truck' },
    { type: 'accelerate', target: 'car' },
    { type: 'honk', target: 'car' },
    { type: 'accelerate', target: 'motorcycle' },
    { type: 'honk', target: 'truck' },
    { type: 'load', target: 'truck' },
    { type: 'load', target: 'car' },
  ],
  prediction: {
    setup: [{ type: 'build', target: 'motorcycle' }],
    // Each answer must lead to a different speed. Below the top speed even the wrong answer that
    // adds both steps would still show, so 10, 20 and 30 km/h more stay apart.
    isReady: ({ motorcycle }) =>
      motorcycle !== null && motorcycle.speed + step + motorcycleStep <= topSpeed,
    event: { type: 'accelerate', target: 'motorcycle' },
  },
};

/**
 * Building counts once for each object. A call counts when it found its method, also at the top
 * speed, because the tasks are about where a call ends. Loading the car or the motorcycle counts
 * when no class has `load`, which is what the experiment shows.
 */
export function tasksAchievedBy({ command, outcome }: VehicleStep): readonly string[] {
  if (!command || !outcome) return [];
  const { type, target } = command;
  if (outcome.type === 'build') return outcome.status === 'accepted' ? [`build-${target}`] : [];
  if (outcome.status === 'refused') {
    return outcome.reason === 'no-such-method' ? ['load-other'] : [];
  }
  switch (type) {
    case 'accelerate':
      return target === 'car' ? ['accelerate-car'] : [];
    case 'honk':
      return target === 'motorcycle' ? [] : [`honk-${target}`];
    case 'load':
      return ['load-truck'];
    default:
      return [];
  }
}

export const useVehicleSession = createLessonSession(vehicleSimulation);
